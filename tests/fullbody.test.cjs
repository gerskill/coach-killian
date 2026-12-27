const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
function setup() {
  const nodes = {};
  const querySelector = selector => selector.includes(':invalid') ? null :
    nodes[selector] ||= { querySelector, scrollIntoView() {}, classList: { contains: () => false, remove() {} } };
  const context = vm.createContext({
    window:{}, location:{ hash:'' }, document:{querySelector,body:querySelector('body')}, navigator:{},
    localStorage:{getItem:()=>null}, console, confirm:()=>true, setInterval:()=>1, clearInterval(){},
    now: '2026-12-28', clock: 1234567890
  });
  const run = code => vm.runInContext(code, context);
  run(read('fullbody.js'));
  run(read('app.js').split('/* ---------- Démarrage ---------- */')[0]);
  run(`
    todayKey = () => now; Date.now = () => clock;
    save = renderExLib = renderRest = renderTrain = renderToday = toast = renderSessSticky = snapCardAlbum = () => {};
    publishCard = async () => {};
  `);
  const api = context.window.FullBody;
  api.render();
  const root = nodes['#fullBody'];
  const click = fb => root.onclick({target:{closest:()=>({dataset:{fb}})}});
  const input = (fbField,value) => root.oninput({target:{dataset:{fbField},value}});
  return {context, run, root, click, input, api};
}

test('six semaines, 21 créneaux un jour sur deux, un seul programme, pause après report',()=>{
  const {api, context, run, click} = setup();
  const first = api.schedule().items.map(e=>e.name);
  const days = [];
  for(let n=0;n<42;n++){
    context.now = run("addDays('2026-12-28',"+n+")");
    const plan = api.schedule();
    assert.equal(plan.review,false);
    assert.deepEqual(plan.items.map(e=>e.name),first);
    assert.equal(plan.week,1+Math.floor(n/7));
    if(plan.next===context.now){
      days.push(n);
      run("S.plus.training = {guided:{block:{start:'2026-12-28',number:1,id:'test',choices:[]}}};S.workouts.push({date:now,guidedId:'test',ex:[]})");
    }
  }
  assert.deepEqual(days,Array.from({length:21},(_,i)=>i*2));
  context.now='2027-02-08';
  assert.equal(api.schedule().review,true);
  click('repeat');
  assert.equal(api.schedule().number,2);
  assert.equal(api.schedule().start,undefined);
  context.now='2027-02-10';
  run("S.workouts.push({date:now,ex:[]})");
  assert.equal(api.schedule().next,'2027-02-12');
  click('start');
  assert.equal(api.data().draft,undefined);
});

test('durées et pauses pour toutes les combinaisons, y compris le dernier exercice',()=>{
  const {api} = setup();
  for(let mask=0;mask<64;mask++){
    const items=api.exercises(Array.from({length:6},(_,i)=>(mask>>i)&1));
    const steps=api.timeline(items);
    assert.ok(api.duration(items)<=5400);
    assert.equal(steps.filter(s=>s.kind==='work').length,15);
    assert.equal(steps.filter(s=>s.kind==='approach').length,5);
    assert.equal(steps.filter(s=>s.pause===150).length,5);
    assert.ok(items.every(item=>item.rest===90));
    assert.ok(steps.filter(s=>s.kind==='approach'||(s.kind==='work'&&!s.change)).every(s=>s.pause===90));
    assert.ok(steps.filter(s=>s.kind==='warm').every(s=>s.pause===30));
    assert.equal(steps.at(-1).pause,0);
    assert.ok(steps.slice(0,-1).every(s=>s.pause>0));
  }
  assert.equal(api.duration(api.exercises()),4140);
});

test('parcours complet avec chronos automatiques, 15 séries enregistrées, repos le lendemain',()=>{
  const {api,click,input,run,context} = setup();
  click('start');
  assert.equal(run('S.rest.total'),180);
  const draft=api.data().draft;
  for(const step of draft.steps){
    if(step.kind==='work'){
      input('r','10');
      if(step.i<5)input('w','5');
    }
    context.clock+=step.seconds*1000;
    click('done');
    assert.equal(run('S.rest?.total || 0'),step.pause);
    context.clock+=step.pause*1000;
  }
  click('finish');
  assert.equal(run('S.workouts[0].ex.length'),6);
  assert.equal(run('S.workouts[0].ex.flatMap(e=>e.sets).length'),15);
  assert.equal(run('S.workouts[0].sec'), api.duration(api.exercises()));
  assert.equal(api.schedule().next,'2026-12-30');
  assert.equal(api.data().draft,undefined);
  assert.equal(run('S.rest'),null);
  assert.ok(run("localDocs()['studio:training'].guided.block.id"));
});

test('reprise, correction, pause ajustable, arrêt à 90 minutes sans perte des séries validées',()=>{
  const {api,click,input,run,context,root} = setup();
  click('start');
  click('done');run('adjustRest(15)');assert.equal(run('S.rest.total'),45);
  for(let i=0;i<3;i++)click('done');
  click('done');assert.equal(api.data().draft.pos,4);
  input('r','9');click('done');click('back');input('r','10');click('done');
  context.clock+=5400*1000;
  api.render();
  assert.match(root.innerHTML,/1 h 30 atteinte/);
  assert.doesNotMatch(root.innerHTML,/data-fb="done"/);
  click('done');assert.equal(api.data().draft.pos,5);
  click('finish');
  assert.equal(run('S.workouts[0].sec'),5400);
  assert.equal(run('S.workouts[0].ex[0].sets[0].r'),10);
  assert.equal(run('S.workouts[0].ex.length'),1);
});

test('bilan conditionnel, variantes limitées aux progrès comparables du cycle',()=>{
  const {api,context,run,click} = setup();
  run(`S.plus.training = {guided:{block:{start:'2026-12-28',number:1,id:'block',choices:[0,0,0,0,0,0]}}};
    S.workouts = ['2026-12-28','2027-02-06'].map((date,n)=>({date,guidedId:'block',ex:
      window.FullBody.exercises().map((item,i)=>({name:item.name,sets:Array.from({length:item.sets},()=>({
        w: i===3?'':(i===1||i===2?10+n:10),r: i===2?10-n:i===4?10:10+n
      }))}))}));`);
  context.now='2027-02-07';click('rotate');
  assert.equal(api.schedule().number,1);
  context.now='2027-02-08';
  assert.deepEqual(Array.from(api.report(),r=>r.improved),[true,true,false,false,false,true]);
  click('rotate');
  assert.deepEqual(Array.from(api.data().block.choices),[1,1,0,0,0,1]);
  assert.equal(api.schedule().number,2);
  assert.equal(run('S.workouts.length'),2);
});

test('séance v27 reprise avec 90 secondes de pause dès la prochaine série',()=>{
  const {api,click,input,run,root}=setup();
  click('start');
  const steps=api.data().draft.steps;
  steps[3].pause=60;
  steps[4].pause=120;
  for(let i=0;i<4;i++) click('done');
  assert.equal(run('S.rest.total'),90);
  assert.match(root.innerHTML,/Repos · 1:30/);
  input('r','10');click('done');
  assert.equal(run('S.rest.total'),90);
});

test('un seul départ et les mouvements polyarticulaires du jour dans le bon ordre',()=>{
  const {run,api,root,click}=setup();
  assert.equal(root.innerHTML.match(/data-fb="start"/g).length,1);
  assert.ok(root.innerHTML.indexOf('Corde à sauter')<root.innerHTML.indexOf('Goblet squat'));
  assert.doesNotMatch(root.innerHTML,/curl|data-fb-field|séance A/i);
  assert.deepEqual(Array.from(api.exercises(),x=>x.name),['Goblet squat','Développé couché haltères','Rowing haltère un bras','Fentes arrière haltères','Développé épaules debout haltères','Tractions pronation']);
  assert.ok(run("window.FullBody.exercises().every(e=>exByName(e.name))"));
  click('start');
  assert.ok(run("$('#exerciseLibrary').hidden && $('#otherTraining').hidden && $('#workoutHistory').hidden"));
  click('cancel');
  assert.ok(run("!$('#exerciseLibrary').hidden && $('#otherTraining').hidden"));
});

test('recherche des curls, filtres de matériel et fiches uniques',()=>{
  const {run}=setup();
  assert.ok(run("new Set(EXERCISES.map(e=>e.name)).size === EXERCISES.length"));
  assert.ok(run("new Set(EXERCISES.map(e=>e.id)).size === EXERCISES.length"));
  assert.ok(run("EXERCISES.every(e=>e.tech.length>=2 && e.gear)"));
  assert.equal(run("filterExercises('all','curl bayasan')[0].name"),'Curl Bayesian à l’élastique');
  assert.ok(run("filterExercises('curl','').length >= 9"));
  assert.ok(run("filterExercises('home','dips').length >= 2"));
  assert.equal(run("filterExercises('home','poulie').length"),0);
  assert.ok(run("filterExercises('db','curl').some(e=>e.name.includes('Zottman'))"));
  assert.ok(run("filterExercises('band','bayesian').length === 1"));
});

test('ne compare pas tractions assistées et libres pour changer le programme',()=>{
  const {api}=setup();
  const item=api.exercises().at(-1);
  const sample=(date,r,assisted)=>({date,ex:[{name:item.name,sets:[{r,assisted},{r,assisted}]}]});
  const a=sample('2026-12-28',5,false);
  assert.equal(api.comparison(item,[a,sample('2026-12-30',7,true)]).improved,false);
  assert.equal(api.comparison(item,[a,sample('2026-12-30',7,false)]).improved,true);
});

test('les douze photos sont intégrées et disponibles hors ligne pour chaque programme',()=>{
  const {api,run,root}=setup();
  const shell=vm.runInNewContext(read('sw.js')+'\nSHELL',{self:{addEventListener(){}}});
  assert.equal((root.innerHTML.match(/<img /g)||[]).length,12);
  assert.ok(root.innerHTML.includes('Dumbbell_Rear_Lunge/1.jpg'));
  assert.equal(run("EXERCISES.length"),57);
  assert.equal(run("EXERCISES.filter(e=>!e.textOnly).length"),47);
  for(const mode of [0,1]){
    for(const item of api.exercises(Array(6).fill(mode))){
      const e=run('exByName('+JSON.stringify(item.name)+')');
      assert.ok(e && !e.textOnly);
      for(const k of [0,1]){
        const file=run('exImg(exById('+JSON.stringify(e.id)+'),'+k+')');
        assert.ok(shell.includes('./'+file),file);
      }
    }
  }
});
test('fentes illustrées pendant la série légère et chaque série de travail, agrandissement direct',()=>{
  const {api,run,root,click}=setup();
  click('start');
  const d=api.data().draft;
  d.pos=d.steps.findIndex(step=>step.name==='Fentes arrière haltères');
  for(let i=0;i<3;i++){
    api.render();
    for(const frame of [0,1])assert.ok(root.innerHTML.includes('exercises/Dumbbell_Rear_Lunge/'+frame+'.jpg'));
    assert.ok(root.innerHTML.includes('Pas en arrière'));
    run('openExercise=(id,i)=>window.lastPhoto=[id,i]');
    root.onclick({target:{closest:()=>({dataset:{fb:'info-3',frame:'1'}})}});
    assert.deepEqual(Array.from(run('window.lastPhoto')),['DB_Reverse_Lunge',1]);
    if(i<2)click('skip');
  }
});
