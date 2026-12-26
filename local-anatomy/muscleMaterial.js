import {Float32BufferAttribute, MeshPhysicalMaterial} from 'three';

// Pigment is blended through the surface mask. Existing sculpt normals and
// physically based lighting remain responsible for the visible muscle relief.
export function createMuscleMaterial(geometry, regionNames, detail) {
  const ids = geometry.getAttribute('_muscle_ids');
  const weights = geometry.getAttribute('_muscle_weights');
  if (!ids || !weights) throw new Error('The model needs blended muscle masks.');
  const activation = new Float32BufferAttribute(new Float32Array(ids.count * 2), 2);
  geometry.setAttribute('muscleActivation', activation);

  const material = new MeshPhysicalMaterial({
    color:'#e2ded7',
    map:detail,
    bumpMap:detail,
    bumpScale:0.0012,
    roughness:0.66,
    metalness:0,
    specularIntensity:0.32,
    clearcoat:0.015,
    clearcoatRoughness:0.7,
  });
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 muscleActivation;
        varying vec2 vMuscleActivation;
        varying vec3 vAnatomyPosition;
      `)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vMuscleActivation = muscleActivation;
        vAnatomyPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vMuscleActivation;
        varying vec3 vAnatomyPosition;

        float muscleDensity() {
          float mask = clamp(vMuscleActivation.x + vMuscleActivation.y * 0.38, 0.0, 1.0);
          return mask;
        }

        float muscleFiber() {
          vec3 p = vAnatomyPosition;
          float chest = smoothstep(1.29, 1.34, p.y) *
            (1.0 - smoothstep(1.48, 1.53, p.y)) *
            (1.0 - smoothstep(0.19, 0.27, abs(p.x))) *
            smoothstep(0.0, 0.045, p.z);
          float longAxis = abs(p.x) + 0.18 * sin(p.y * 3.6) + p.z * 0.11;
          float chestFan = p.y + 0.52 * abs(p.x) + 0.14 * p.x * p.x;
          float flow = mix(longAxis, chestFan, chest);
          return sin(flow * 620.0 + sin(p.y * 39.0 + p.x * 25.0) * 1.3) * 0.75 +
            sin(flow * 1410.0) * 0.25;
        }

        vec3 muscleNormal(vec3 position, vec3 surfaceNormal, float relief) {
          vec3 dx = dFdx(position);
          vec3 dy = dFdy(position);
          vec3 r1 = cross(dy, surfaceNormal);
          vec3 r2 = cross(surfaceNormal, dx);
          float determinant = dot(dx, r1);
          vec3 gradient = sign(determinant) * (dFdx(relief) * r1 + dFdy(relief) * r2);
          return normalize(abs(determinant) * surfaceNormal - gradient);
        }
      `)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float density = muscleDensity();
        float fiber = muscleFiber();
        float mottling = sin(vAnatomyPosition.y * 73.0 + sin(vAnatomyPosition.x * 92.0)) * 0.5 + 0.5;
        float anatomyValue = sampledDiffuseColor.r;
        // The original anatomy texture supplies the fiber direction, light
        // tendons and dark muscle grooves. Preserve it through the red dye.
        float tendon = smoothstep(0.72, 0.98, anatomyValue);
        vec3 tissue = mix(vec3(0.42, 0.025, 0.018), vec3(0.73, 0.13, 0.043), mottling * 0.25 + 0.48);
        tissue *= mix(0.25, 1.12, pow(anatomyValue, 0.6));
        tissue *= 0.98 + fiber * 0.02;
        diffuseColor.rgb = mix(diffuseColor.rgb, tissue, density * (1.0 - tendon * 0.8));
      `)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = muscleNormal(-vViewPosition, normal, muscleFiber() * muscleDensity() * 0.000025);
      `)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor,0.49,muscleDensity());
      `);
  };
  material.customProgramCacheKey = () => 'anatomical-tissue-v3';

  return {
    material,
    update(primary, supporting) {
      const primaryIds = new Set(regionNames.flatMap((name,index) => primary.has(name) ? [index] : []));
      const supportingIds = new Set(regionNames.flatMap((name,index) => supporting.has(name) && !primary.has(name) ? [index] : []));
      const idArray = ids.array;
      for (let i = 0; i < ids.count; i++) {
        let red = 0;
        let support = 0;
        for (let component = 0; component < 4; component++) {
          const id = idArray[i*4+component];
          const weight = weights.getComponent(i,component);
          if (primaryIds.has(id)) red += weight;
          else if (supportingIds.has(id)) support += weight;
        }
        activation.setXY(i,red,support);
      }
      activation.needsUpdate = true;
    },
  };
}
