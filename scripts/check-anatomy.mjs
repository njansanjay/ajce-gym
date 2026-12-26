import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {exerciseMuscleProfile, expandRegions} from '../src/exerciseMuscles.js';

const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url),'utf8'));
const [workouts, overrides, groups] = await Promise.all([
  readJson('../public/workouts.json'),
  readJson('../public/workout-review-overrides.json'),
  readJson('../public/workout-groups.json'),
]);
const file = await readFile(new URL('../local-anatomy/supplied-body.glb',import.meta.url));
const jsonLength = file.readUInt32LE(12);
const document = JSON.parse(file.subarray(20,20+jsonLength));
const binary = file.subarray(28+jsonLength);
const names = document.extras.muscleRegions;
assert.equal(document.extras.muscleMaskVersion,3,'Rebuild the current muscle masks.');

function accessor(index) {
  const entry = document.accessors[index];
  const view = document.bufferViews[entry.bufferView];
  const bytes = entry.componentType === 5126 ? 4 : 1;
  const width = entry.type === 'VEC3' ? 3 : 4;
  const stride = view.byteStride || bytes*width;
  const start = (view.byteOffset || 0)+(entry.byteOffset || 0);
  return (vertex,component) => {
    const offset = start+vertex*stride+component*bytes;
    return bytes === 4 ? binary.readFloatLE(offset) : binary.readUInt8(offset);
  };
}

const coverage = names.map(name => ({
  name,
  peak:0,
  gradientSamples:0,
  minimumHeight:Infinity,
  maximumHeight:-Infinity,
}));
for (const mesh of document.meshes) {
  for (const primitive of mesh.primitives) {
    const attributes = primitive.attributes;
    assert.ok(attributes.TEXCOORD_0 !== undefined,'The anatomy texture needs UV coordinates.');
    const position = accessor(attributes.POSITION);
    const id = accessor(attributes._MUSCLE_IDS);
    const weight = accessor(attributes._MUSCLE_WEIGHTS);
    const count = document.accessors[attributes.POSITION].count;
    for (let vertex = 0; vertex < count; vertex++) {
      for (let component = 0; component < 4; component++) {
        const region = coverage[id(vertex,component)];
        const value = weight(vertex,component)/255;
        assert.ok(region,'Invalid muscle-region index in the model.');
        region.peak = Math.max(region.peak,value);
        if (value > 0 && value < 1) region.gradientSamples++;
        if (value >= 0.5) {
          region.minimumHeight = Math.min(region.minimumHeight,position(vertex,1));
          region.maximumHeight = Math.max(region.maximumHeight,position(vertex,1));
        }
      }
    }
  }
}

const groupedIds = groups.flatMap(group => group.ids);
const grouped = new Set(groupedIds);
assert.equal(grouped.size,workouts.length,'Exercise groups must cover the catalog.');
assert.equal(groupedIds.length,workouts.length,'An exercise must belong to exactly one guide.');
const available = new Map(coverage.map(region => [region.name,region]));
for (const raw of workouts) {
  assert.ok(grouped.has(raw.id),raw.id+' is missing its guide.');
  const exercise = {...raw,...overrides[raw.id]};
  const profile = exerciseMuscleProfile(exercise);
  assert.ok(profile.main.length,exercise.id+' has no primary muscle.');
  for (const name of expandRegions([...profile.main,...profile.other])) {
    const region = available.get(name);
    assert.ok(region,exercise.id+' references missing region '+name);
    assert.ok(region.peak >= 0.8,exercise.id+' has an invisible highlight for '+name);
    assert.ok(region.gradientSamples > 30,name+' must have a gradual fade.');
  }
}

// A named region can exist while covering too little anatomy. Keep a separate
// extent check for the broad lower-back fan that the archer pull-up exposed.
const lats = available.get('lats');
assert.ok(lats.minimumHeight <= 1.045,'Lat highlight stops above the lower-back/iliac region.');
assert.ok(lats.maximumHeight >= 1.35,'Lat highlight must reach the posterior axillary region.');
assert.ok(lats.maximumHeight-lats.minimumHeight >= 0.35,'Lat highlight is too short.');
console.log(JSON.stringify({
  exercises:workouts.length,
  guides:groups.length,
  mappedRegions:names.length-1,
  latExtent:[lats.minimumHeight,lats.maximumHeight],
  status:'passed',
},null,2));
