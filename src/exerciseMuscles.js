// Shared surface regions used by both gym guides and the full exercise library.
// Deep muscles are represented at their approximate overlying surface.
export const regions = {
  chest: {label:'Pectoralis major', parts:['upperChest','chest','lowerChest'], where:'Front of the chest'},
  upperChest: {label:'Pectoralis major, upper region', parts:['upperChest'], where:'Upper front of the chest'},
  lowerChest: {label:'Pectoralis major, lower region', parts:['lowerChest'], where:'Lower front of the chest'},
  frontShoulder: {label:'Anterior deltoid', parts:['frontShoulder'], where:'Front of the shoulder'},
  lateralShoulder: {label:'Lateral deltoid', parts:['lateralShoulder'], where:'Outside of the shoulder'},
  rearShoulder: {label:'Posterior deltoid', parts:['rearShoulder'], where:'Back of the shoulder'},
  shoulders: {label:'Deltoids', parts:['frontShoulder','lateralShoulder','rearShoulder'], where:'Around the shoulders'},
  biceps: {label:'Biceps brachii', parts:['biceps'], where:'Front of the upper arm'},
  brachialis: {label:'Brachialis', parts:['brachialis'], where:'Lower outside of the upper arm'},
  triceps: {label:'Triceps brachii', parts:['triceps'], where:'Back of the upper arm'},
  forearms: {label:'Forearm muscles', parts:['forearmFlexors','forearmExtensors'], where:'Front and back of the forearms'},
  forearmFlexors: {label:'Forearm flexors', parts:['forearmFlexors'], where:'Palm side of the forearms'},
  forearmExtensors: {label:'Forearm extensors', parts:['forearmExtensors'], where:'Back of the forearms'},
  abs: {label:'Rectus abdominis', parts:['abs','lowerAbs'], where:'Front of the abdomen'},
  lowerAbs: {label:'Rectus abdominis, lower region', parts:['lowerAbs'], where:'Lower front of the abdomen'},
  obliques: {label:'Obliques', parts:['obliques'], where:'Sides of the waist'},
  core: {label:'Abdominal stabilizers', parts:['abs','lowerAbs','obliques'], where:'Front and sides of the abdomen'},
  serratus: {label:'Serratus anterior', parts:['serratus'], where:'Sides of the ribs below the armpits'},
  upperBack: {label:'Rhomboids and middle/lower trapezius', parts:['upperBack'], where:'Between the shoulder blades'},
  upperTraps: {label:'Trapezius', parts:['upperTraps','upperBack'], where:'Upper back and base of the neck'},
  lats: {label:'Latissimus dorsi', parts:['lats'], where:'Broad sides of the back'},
  lowerBack: {label:'Erector spinae', parts:['lowerBack'], where:'Along the lower back'},
  back: {label:'Back muscles', parts:['lats','upperBack','lowerBack'], where:'Upper and lower back'},
  rotatorCuff: {label:'Rotator cuff', parts:['rotatorCuff'], where:'Around the back of the shoulder blade'},
  glutes: {label:'Gluteus maximus', parts:['glutes'], where:'Buttocks'},
  abductors: {label:'Hip abductors', parts:['abductors'], where:'Outside of the hips'},
  adductors: {label:'Hip adductors', parts:['adductors'], where:'Inside of the thighs'},
  hipFlexors: {label:'Hip flexors', parts:['hipFlexors'], where:'Front of the hips'},
  quads: {label:'Quadriceps femoris', parts:['quads'], where:'Front of the thighs'},
  hamstrings: {label:'Hamstrings', parts:['hamstrings'], where:'Back of the thighs'},
  calves: {label:'Gastrocnemius and soleus', parts:['gastrocnemius','soleus'], where:'Back of the lower legs'},
  gastrocnemius: {label:'Gastrocnemius', parts:['gastrocnemius'], where:'Upper back of the calves'},
  soleus: {label:'Soleus', parts:['soleus'], where:'Lower and outer calf region'},
  tibialis: {label:'Tibialis anterior', parts:['tibialis'], where:'Front of the shins'},
  neckBack: {label:'Levator scapulae', parts:['neckBack'], where:'Back and sides of the neck'},
  neckFront: {label:'Sternocleidomastoid', parts:['neckFront'], where:'Front and sides of the neck'},
  hands: {label:'Hand stabilizers', parts:['hands'], where:'Hands'},
  feet: {label:'Foot stabilizers', parts:['feet'], where:'Feet'},
  ankles: {label:'Ankle stabilizers', parts:['tibialis','gastrocnemius','soleus'], where:'Muscles around the lower legs'},
};

const aliases = {
  abs:'abs', abdominals:'abs', 'lower abs':'lowerAbs', core:'core', obliques:'obliques',
  quads:'quads', quadriceps:'quads', pectorals:'chest', chest:'chest', 'upper chest':'upperChest',
  delts:'shoulders', deltoids:'shoulders', shoulders:'shoulders', 'rear deltoids':'rearShoulder',
  biceps:'biceps', triceps:'triceps', brachialis:'brachialis', forearms:'forearms',
  'grip muscles':'forearmFlexors', 'wrist flexors':'forearmFlexors', 'wrist extensors':'forearmExtensors', wrists:'forearms',
  lats:'lats', 'latissimus dorsi':'lats', 'upper back':'upperBack', rhomboids:'upperBack',
  back:'back', spine:'lowerBack', 'lower back':'lowerBack', traps:'upperTraps', trapezius:'upperTraps',
  'serratus anterior':'serratus', 'rotator cuff':'rotatorCuff',
  glutes:'glutes', hamstrings:'hamstrings', adductors:'adductors', groin:'adductors', 'inner thighs':'adductors',
  abductors:'abductors', 'hip flexors':'hipFlexors', calves:'calves', soleus:'soleus', shins:'tibialis',
  'levator scapulae':'neckBack', sternocleidomastoid:'neckFront',
  'ankle stabilizers':'ankles', ankles:'ankles', feet:'feet', hands:'hands',
};

export function expandRegions(keys) {
  return [...new Set(keys.flatMap(key => {
    if (!regions[key]) throw new Error('Unknown muscle region: ' + key);
    return regions[key].parts;
  }))];
}

function regionFor(name) {
  const key = aliases[String(name).toLowerCase()];
  if (!key) throw new Error('Unmapped exercise muscle: ' + name);
  return key;
}

export function exerciseMuscleProfile(exercise) {
  const name = exercise.name.toLowerCase();
  const cardio = exercise.target === 'cardiovascular system';
  let main = cardio ? (exercise.secondary || []).map(regionFor) : [regionFor(exercise.target)];
  let other = cardio ? [] : (exercise.secondary || []).map(regionFor);

  if (exercise.target === 'delts') {
    if (/external rotation|internal rotation/.test(name)) main = ['rotatorCuff'];
    else if (/rear|reverse fly|revers fly|reverse pec|bent.over.*(raise|fly)|incline t.raise/.test(name)) main = ['rearShoulder'];
    else if (/lateral to front|front lateral/.test(name)) main = ['frontShoulder','lateralShoulder'];
    else if (/lateral raise|side lying.*raise|upright row|landmine lateral/.test(name)) main = ['lateralShoulder'];
    else if (/front raise|forward raise|front shoulder raise/.test(name)) main = ['frontShoulder'];
    else if (/press/.test(name)) main = ['frontShoulder','lateralShoulder'];
  }
  if (exercise.target === 'pectorals') {
    const pushup = /push.?up/.test(name);
    if (/incline/.test(name)) main = [pushup ? 'lowerChest' : 'upperChest'];
    else if (/decline/.test(name)) main = [pushup ? 'upperChest' : 'lowerChest'];
  }
  if (exercise.target === 'forearms') {
    if (/reverse.*wrist|wrist.*extension/.test(name)) main = ['forearmExtensors'];
    else if (/wrist curl|wrist flexion|finger curl/.test(name)) main = ['forearmFlexors'];
  }
  if (exercise.target === 'calves') {
    if (/seated.*calf|bent.knee.*calf/.test(name)) {
      main = ['soleus'];
      other.push('gastrocnemius');
    } else if (/calf raise/.test(name)) {
      main = ['gastrocnemius'];
      other.push('soleus');
    }
  }
  if (exercise.target === 'abs' && /side bend|side crunch|russian twist/.test(name)) {
    main = ['obliques'];
    other.push('abs');
  }
  if (/hip abduction/.test(name) && exercise.target === 'glutes') main = ['abductors'];

  main = [...new Set(main)];
  other = other.flatMap(key => {
    if (key !== 'shoulders') return [key];
    if (exercise.target === 'delts') return [];
    if (['pectorals','triceps'].includes(exercise.target)) return ['frontShoulder'];
    if (['lats','upper back'].includes(exercise.target)) return ['rearShoulder'];
    return [key];
  });
  const primaryParts = new Set(expandRegions(main));
  other = [...new Set(other)].filter(key => expandRegions([key]).some(part => !primaryParts.has(part)));
  const recovery = /foam roll|roller |stretch|yoga pose|sphinx|upward facing dog/.test(name);
  const note = cardio
    ? 'Cardio trains the cardiovascular system. The model shows the skeletal muscles involved in this movement.'
    : recovery
      ? 'The highlighted areas are being stretched or massaged in this movement.'
      : '';
  return {
    focus:exercise.name,
    primary:main.map(key => regions[key].label),
    support:other.map(key => regions[key].label),
    where:main.map(key => regions[key].where).join(' · ') + '.',
    main, other, note,
    primaryLabel:cardio ? 'Muscles involved' : recovery ? 'Target areas' : 'Primary',
    supportLabel:recovery ? 'Other areas' : 'Supporting',
    reference:'Muscle groups follow this exercise’s catalog entry. Colored areas show approximate surface locations, including the surface over deeper muscles.',
  };
}
