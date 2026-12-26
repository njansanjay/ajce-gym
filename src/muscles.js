import {esc} from './components.js';
import {exerciseMuscleProfile} from './exerciseMuscles.js';

// Original visual markers are placed over public/muscle-map.png. The book is a
// terminology reference; its published illustrations are not used here.
const spots={
  chest:[27,25],frontShoulder:[17,20],rearShoulder:[81,20],triceps:[82,30],
  biceps:[17,29],forearms:[10,40],abs:[27,38],obliques:[36,39],
  upperBack:[71,27],lats:[78,32],lowerBack:[71,40],glutes:[71,55],
  quads:[22,63],hamstrings:[77,64],calves:[77,81],gastrocnemius:[77,79],soleus:[77,84],hipFlexors:[26,52]
};
const p=(focus,primary,support,where,main,other=[],note='')=>({focus,primary,support,where,main,other,note});
const profiles={
  chestPress:p('Chest press',['Pectoralis major'],['Triceps brachii','Anterior deltoid'],'Front of the chest; the arms and front shoulders assist.',['chest'],['triceps','frontShoulder']),
  flyReverse:p('Chest fly',['Pectoralis major'],['Anterior deltoid'],'Front of the chest as the arms close.',['chest'],['frontShoulder']),
  'flyReverse:0602':p('Reverse fly',['Posterior deltoid'],['Rhomboids','Middle trapezius'],'Back of the shoulders and between the shoulder blades.',['rearShoulder'],['upperBack']),
  pecDeck:p('Pec deck fly',['Pectoralis major'],['Anterior deltoid'],'Front of the chest as the arm pads come together.',['chest'],['frontShoulder']),
  inclineChest:p('Incline chest press',['Upper pectoralis major'],['Anterior deltoid','Triceps brachii'],'Upper front chest, with the front shoulders and triceps assisting.',['upperChest'],['frontShoulder','triceps']),
  declineChest:p('Decline chest press',['Pectoralis major'],['Triceps brachii','Anterior deltoid'],'Front of the chest, especially the lower chest region.',['lowerChest'],['triceps','frontShoulder']),
  shoulderPress:p('Shoulder press',['Deltoids'],['Triceps brachii','Upper trapezius'],'Outer and front shoulders during the upward press.',['frontShoulder','lateralShoulder'],['triceps','upperTraps']),
  flatBench:p('Flat bench press',['Pectoralis major'],['Triceps brachii','Anterior deltoid'],'Front of the chest, with the triceps and front shoulders assisting.',['chest'],['triceps','frontShoulder']),
  inclineBench:p('Incline bench press',['Upper pectoralis major'],['Anterior deltoid','Triceps brachii'],'Upper front chest and front shoulders.',['upperChest'],['frontShoulder','triceps']),
  declineBench:p('Decline bench press',['Pectoralis major'],['Triceps brachii'],'Front of the chest, especially the lower chest region.',['lowerChest'],['triceps']),
  latPulldown:p('Lat pulldown',['Latissimus dorsi'],['Biceps brachii','Rhomboids'],'Broad sides of the back, with the arms and shoulder blades assisting.',['lats'],['biceps','upperBack']),
  lowRow:p('Seated cable row',['Latissimus dorsi','Rhomboids'],['Biceps brachii','Posterior deltoid'],'Mid-back and sides of the back as the elbows pull behind you.',['upperBack','lats'],['biceps','rearShoulder']),
  plateRow:p('Plate-loaded row',['Latissimus dorsi','Rhomboids'],['Biceps brachii','Posterior deltoid'],'Mid-back and sides of the back.',['upperBack','lats'],['biceps','rearShoulder']),
  tbarRow:p('T-bar row',['Latissimus dorsi','Rhomboids'],['Biceps brachii','Posterior deltoid'],'Mid-back and sides of the back.',['upperBack','lats'],['biceps','rearShoulder']),
  preacherCurl:p('Preacher curl',['Biceps brachii'],['Brachialis','Forearm flexors'],'Front of the upper arm above the elbow.',['biceps'],['brachialis','forearmFlexors']),
  forearm:p('Wrist curl',['Forearm flexors'],['Brachioradialis'],'Front and outer side of the forearm.',['forearmFlexors'],['brachialis']),
  seatedCalf:p('Seated calf raise',['Soleus'],['Gastrocnemius'],'Lower back of the leg; the bent knee emphasizes the soleus.',['soleus'],['gastrocnemius']),
  standingCalf:p('Standing calf raise',['Gastrocnemius'],['Soleus'],'Bulge and lower part of the back of the calf.',['gastrocnemius'],['soleus']),
  lyingLegCurl:p('Lying leg curl',['Hamstrings'],['Gastrocnemius'],'Back of the thigh as the knee bends.',['hamstrings'],['gastrocnemius']),
  legExtension:p('Leg extension',['Quadriceps femoris'],[],'Front of the thigh as the knee straightens.',['quads']),
  hackSquat:p('Hack squat',['Quadriceps femoris'],['Gluteus maximus','Hamstrings'],'Front of the thighs and the buttocks during the drive upward.',['quads'],['glutes','hamstrings']),
  legPress:p('Leg press',['Quadriceps femoris','Gluteus maximus'],['Hamstrings','Gastrocnemius'],'Front of the thighs and buttocks; foot position changes the emphasis.',['quads','glutes'],['hamstrings','gastrocnemius']),
  waistTwister:p('Trunk rotation',['External and internal obliques'],['Rectus abdominis'],'Sides of the waist as the trunk rotates.',['obliques'],['abs']),
  abCrunch:p('Abdominal crunch',['Rectus abdominis'],['Obliques'],'Front of the abdomen as the rib cage curls toward the pelvis.',['abs'],['obliques']),
  hyperextension:p('Back extension',['Erector spinae'],['Gluteus maximus','Hamstrings'],'Along the lower back; the buttocks and back of thighs assist.',['lowerBack'],['glutes','hamstrings']),
  cableFly:p('Cable chest fly',['Pectoralis major'],['Anterior deltoid'],'Front of the chest as the handles come together.',['chest'],['frontShoulder']),
  cableTrainer:p('Cable chest fly',['Pectoralis major'],['Anterior deltoid'],'Front of the chest in this cable fly setup.',['chest'],['frontShoulder'],'Other attachments and pulley heights change the muscles used.'),
  'cableTrainer:0180':p('Cable row',['Latissimus dorsi','Rhomboids'],['Biceps brachii'],'Mid-back and sides of the back in the row setup.',['upperBack','lats'],['biceps']),
  assistedPullup:p('Assisted pull-up',['Latissimus dorsi'],['Biceps brachii','Rhomboids'],'Sides of the back as you pull up.',['lats'],['biceps','upperBack']),
  'assistedPullup:0019':p('Assisted dip',['Triceps brachii'],['Pectoralis major','Anterior deltoid'],'Back of the upper arms, with chest and front shoulders assisting.',['triceps'],['chest','frontShoulder']),
  kneeRaise:p('Knee raise',['Rectus abdominis'],['Hip flexors'],'Front of the abdomen and front of the hips.',['abs'],['hipFlexors'],'For dips on this tower, the triceps and chest become the main working muscles.'),
  smith:p('Smith squat',['Quadriceps femoris','Gluteus maximus'],['Hamstrings'],'Front of the thighs and buttocks in the squat setup.',['quads','glutes'],['hamstrings']),
  'smith:0748':p('Smith bench press',['Pectoralis major'],['Triceps brachii','Anterior deltoid'],'Front of the chest in the bench press setup.',['chest'],['triceps','frontShoulder']),
  treadmill:p('Incline walking',['Quadriceps femoris','Gluteus maximus'],['Hamstrings','Calves'],'Front and back of the legs; incline walking also challenges the heart and lungs.',['quads','glutes'],['hamstrings','calves']),
  elliptical:p('Elliptical walking',['Quadriceps femoris','Gluteus maximus'],['Hamstrings','Calves'],'Front and back of the legs; the movement also challenges the heart and lungs.',['quads','glutes'],['hamstrings','calves']),
  rower:p('Mechanical rowing',['Upper back','Latissimus dorsi'],['Biceps brachii','Quadriceps femoris'],'Back and arms in the pull; leg contribution depends on this station’s design.',['upperBack','lats'],['biceps','quads'],'Ask gym staff to confirm the stroke on this exact rower.'),
  unverified:p('Identification pending',[],[],'This station needs an on-site identification before its working muscles can be stated.',[],[])
};
export const profileFor=(m,e)=>m ? profiles[`${m.family}:${e?.id}`]??profiles[m.family]??profiles.unverified : exerciseMuscleProfile(e);
const chips=items=>items.length?items.map(item=>`<li>${esc(item)}</li>`).join(''):'<li>None listed</li>';
const dots=(profile)=>[...profile.main.map(key=>[key,'primary']),...profile.other.map(key=>[key,'support'])].filter(([key])=>spots[key]).map(([key,type])=>`<span class="muscle-spot ${type}" style="left:${spots[key][0]}%;top:${spots[key][1]}%" aria-hidden="true"></span>`).join('');
export function renderMusclePanel(base, machine, exercise) {
  const profile = profileFor(machine, exercise);
  const hidden = profile.primary.length ? '' : 'hidden';
  return `<section class="muscle-panel ${hidden ? 'pending' : ''}" id="muscle-panel" aria-label="Muscles worked">
    <div class="muscle-copy">
      <span class="eyebrow dark">MUSCLES WORKED</span>
      <h2>Know where it works.</h2>
      <p class="muscle-focus" id="muscle-focus">${esc(profile.focus)}</p>
      <p class="muscle-where" id="muscle-where">${esc(profile.where)}</p>
      <div class="muscle-lists" ${hidden}>
        <div><strong id="muscle-primary-label">${esc(profile.primaryLabel || 'Primary')}</strong><ul id="muscle-primary">${chips(profile.primary)}</ul></div>
        <div><strong id="muscle-support-label">${esc(profile.supportLabel || 'Supporting')}</strong><ul id="muscle-support">${chips(profile.support)}</ul></div>
      </div>
      <p class="muscle-note" id="muscle-note" ${profile.note ? '' : 'hidden'}>${esc(profile.note)}</p>
      <p class="muscle-reference" ${hidden}>${esc(profile.reference || 'Muscle names checked against Strength Training Anatomy, 2nd ed. Colored areas show approximate surface locations, including the surface over deeper muscles.')}</p>
    </div>
    <div class="muscle-visual" ${hidden}>
      <div class="muscle-map">
        <img src="${base}muscle-map.png" width="1199" height="1293" loading="lazy" alt="Front and back muscle illustration">
        <div class="muscle-spots" id="muscle-spots">${dots(profile)}</div>
      </div>
        <div class="anatomy-stage" role="img" aria-label="Rotatable 3D anatomy showing worked muscles" hidden></div>
        <div class="anatomy-controls" role="group" aria-label="Anatomy view" hidden>
          <button type="button" data-view="front">Front</button>
          <button type="button" data-view="back">Back</button>
          <span>Drag to rotate</span>
        </div>
        <p class="anatomy-status" role="status" hidden>Loading 3D muscle map…</p>
      <div class="muscle-legend"><span><i class="primary"></i><span id="muscle-primary-legend">${esc(profile.primaryLabel || 'Primary')}</span></span><span><i class="support"></i><span id="muscle-support-legend">${esc(profile.supportLabel || 'Supporting')}</span></span></div>
    </div>
  </section>`;
}

export function bindMusclePanel(machine, initialExercise) {
  const panel = document.querySelector('#muscle-panel');
  const initialProfile = profileFor(machine, initialExercise);
  let current = initialProfile;
  let updateAnatomy;
  if (initialProfile.main.length) {
    import('../local-anatomy/viewer.js').then(({mountAnatomy}) => {
      updateAnatomy = mountAnatomy(panel.querySelector('.muscle-visual'), current);
    }).catch(error => console.warn('3D muscle map unavailable', error));
  }
  return exercise => {
    current = profileFor(machine, exercise);
    panel.querySelector('#muscle-focus').textContent = current.focus;
    panel.querySelector('#muscle-where').textContent = current.where;
    panel.querySelector('#muscle-primary').innerHTML = chips(current.primary);
    panel.querySelector('#muscle-support').innerHTML = chips(current.support);
    for (const suffix of ['label', 'legend']) {
      panel.querySelector('#muscle-primary-' + suffix).textContent = current.primaryLabel || 'Primary';
      panel.querySelector('#muscle-support-' + suffix).textContent = current.supportLabel || 'Supporting';
    }
    const note = panel.querySelector('#muscle-note');
    note.hidden = !current.note;
    note.textContent = current.note;
    panel.querySelector('#muscle-spots').innerHTML = dots(current);
    updateAnatomy?.(current);
  };
}
