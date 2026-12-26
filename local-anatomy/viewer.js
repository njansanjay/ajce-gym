import {
  Box3, DirectionalLight, HemisphereLight, OrthographicCamera,
  Scene, Vector3, WebGLRenderer, TextureLoader, SRGBColorSpace,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {expandRegions} from '../src/exerciseMuscles.js';
import {createMuscleMaterial} from './muscleMaterial.js';
import {bindPointZoom} from './zoomControls.js';

const modelUrl = new URL('./supplied-body.glb', import.meta.url).href;
const detailUrl = new URL('./anatomy-detail.jpg', import.meta.url).href;
const backRegions = new Set(['upperBack', 'upperTraps', 'lowerBack', 'lats', 'rearShoulder', 'rotatorCuff', 'triceps', 'forearmExtensors', 'glutes', 'hamstrings', 'gastrocnemius', 'soleus', 'neckBack']);
let modelPromise;
let detailPromise;
const loadModel = () => modelPromise ??= new GLTFLoader().loadAsync(modelUrl).catch(error => {
  modelPromise = null;
  throw error;
});

export function mountAnatomy(container, initialProfile) {
  const stage = container.querySelector('.anatomy-stage');
  const fallback = container.querySelector('.muscle-map');
  const controlsBar = container.querySelector('.anatomy-controls');
  const status = container.querySelector('.anatomy-status');
  let profile = initialProfile;
  let applyProfile;

  async function load() {
    let renderer;
    let controls;
    let clearZoom;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      const canvas = renderer.domElement;
      canvas.setAttribute('aria-hidden', 'true');

      const scene = new Scene();
      const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 30);
      scene.add(new HemisphereLight(0xf4f2f0, 0x666160, 1.65));
      for (const [position, intensity] of [[[-3, 4, 5], 1.8], [[3, 2, -4], 1.35], [[4, 1, 4], 0.5]]) {
        const light = new DirectionalLight(0xffffff, intensity);
        light.position.set(...position);
        scene.add(light);
      }

      const [source, detail] = await Promise.all([
        loadModel(),
        detailPromise ??= new TextureLoader().loadAsync(detailUrl).then(texture => {
          texture.flipY = false;
          texture.colorSpace = SRGBColorSpace;
          texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
          return texture;
        }),
      ]);
      const original = source.scene;
      const regionNames = source.parser.json.extras?.muscleRegions;
      if (!regionNames) throw new Error('The model needs its muscle-region index.');
      const model = original.clone(true);
      const bounds = new Box3().setFromObject(model);
      const height = bounds.getSize(new Vector3()).y;
      const center = bounds.getCenter(new Vector3());
      scene.add(model);
      const materials = new Set();
      const tissueSurfaces = [];
      model.traverse(object => {
        if (!object.isMesh) return;
        materials.add(object.material.name);
        object.geometry = object.geometry.clone();
        const surface = createMuscleMaterial(object.geometry,regionNames,detail);
        object.material = surface.material;
        tissueSurfaces.push(surface);
      });
      if (!materials.has('chest')) {
        throw new Error('The anatomy model did not include its muscle regions.');
      }

      controls = new OrbitControls(camera, canvas);
      controls.enablePan = false;
      controls.minPolarAngle = Math.PI / 2;
      controls.maxPolarAngle = Math.PI / 2;
      controls.minZoom = 0.85;
      controls.maxZoom = 5;
      controls.target.copy(center);
      const draw = () => renderer.render(scene, camera);
      controls.addEventListener('change', draw);
      clearZoom = bindPointZoom(canvas,camera,controls,draw);

      function showView(back, angle = 0) {
        controls.target.copy(center);
        camera.position.copy(center).add(new Vector3(Math.sin(angle)*4,0,Math.cos(angle)*(back ? -4 : 4)));
        camera.zoom = 1;
        camera.updateProjectionMatrix();
        controls.update();
        draw();
      }

      applyProfile = ({ main, other }) => {
        const primaryParts = new Set(expandRegions(main));
        const supportingParts = new Set(expandRegions(other));
        for (const region of [...primaryParts, ...supportingParts]) {
          if (!materials.has(region)) throw new Error('Model is missing muscle region: ' + region);
        }
        for (const surface of tissueSurfaces) surface.update(primaryParts,supportingParts);
        stage.dataset.primaryRegions = [...primaryParts].join(',');
        stage.dataset.supportingRegions = [...supportingParts].filter(part => !primaryParts.has(part)).join(',');
        if (primaryParts.size === 1 && primaryParts.has('abductors')) {
          showView(true,Math.PI/3);
        } else if (primaryParts.has('lateralShoulder') && [...primaryParts].every(region => ['frontShoulder','lateralShoulder'].includes(region))) {
          showView(false,Math.PI/3);
        } else {
          showView(primaryParts.size > 0 && [...primaryParts].every(region => backRegions.has(region)));
        }
      };
      for (const button of controlsBar.querySelectorAll('button')) {
        button.addEventListener('click', () => showView(button.dataset.view === 'back'));
      }

      const resize = () => {
        const width = stage.clientWidth;
        const heightPx = stage.clientHeight;
        if (!width || !heightPx) return;
        const aspect = width / heightPx;
        const halfHeight = Math.max(height * 0.57, height * 0.38 / aspect);
        camera.left = -halfHeight * aspect;
        camera.right = halfHeight * aspect;
        camera.bottom = -halfHeight;
        camera.top = halfHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(width, heightPx);
        draw();
      };

      stage.append(canvas);
      fallback.hidden = true;
      stage.hidden = false;
      controlsBar.hidden = false;
      status.hidden = true;
      resize();
      applyProfile(profile);
      new ResizeObserver(resize).observe(stage);
    } catch (error) {
      clearZoom?.();
      controls?.dispose();
      renderer?.dispose();
      status.textContent = 'The 3D view could not load. The muscle diagram is shown above.';
      console.warn('3D muscle map unavailable', error);
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    status.hidden = false;
    void load();
  }, { rootMargin: '220px' });
  observer.observe(container);
  return nextProfile => {
    profile = nextProfile;
    applyProfile?.(profile);
  };
}
