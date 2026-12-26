// Le cycle guidé partage le journal, la synchro et le minuteur de l’application.
window.FullBody = (() => {
  'use strict';
  const LIMIT = 90 * 60;
  const DAYS = 42;
  const SET_REST = 90;
  const moves = [
    { names: ['Goblet squat', 'Squat bulgare'], sets: 3, reps: '8–12', cue: 'Garde les pieds stables et descends avec contrôle.' },
    { names: ['Développé couché haltères', 'Développé incliné haltères'], sets: 3, reps: '8–12', cue: 'Sur banc, garde les omoplates stables et contrôle la descente.' },
    { names: ['Rowing haltère un bras', 'Rowing barre buste penché'], sets: 3, reps: '8–12', cue: 'Tire les coudes vers les hanches sans tourner le buste.' },
    { names: ['Soulevé roumain haltères', 'Hip thrust barre'], sets: 2, reps: '8–12', cue: 'Genoux souples, recule les hanches et garde les haltères près des jambes. Remonte sans cambrer.' },
    { names: ['Élévations latérales', 'Développé épaules haltères assis'], sets: 2, reps: '10–15', cue: 'Utilise une charge légère et évite de prendre de l’élan.' },
    { names: ['Dead bug', 'Crunch'], sets: 2, reps: '8–12', cue: 'Sur le dos, genoux à 90°, tends lentement le bras et la jambe opposés sans creuser le bas du dos. Alterne.' }
  ];
  const alternatives = ['Pied arrière sur un banc, descends sans perdre l’équilibre.', 'Incline légèrement le banc, sans décoller le dos.',
    'Buste incliné et dos stable, tire la barre vers le ventre sans élan.', 'Haut du dos sur le banc, pousse dans les talons et arrête-toi en position neutre.',
    'Dossier relevé, monte les haltères sans cambrer.', 'Sur le dos, décolle légèrement les épaules en expirant, sans tirer sur la nuque.'];
  const prep = [
    ['Marche rapide ou vélo', 'Augmente progressivement le rythme, sans t’essouffler fortement.', 300, 30],
    ['Mobilité des épaules', 'Cercles de bras puis rapproche doucement les omoplates.', 60, 30],
    ['Mobilité des hanches', 'Alterne squats sans charge et flexions de hanches lentes.', 60, 30]
  ];
  const data = () => S.plus.training?.guided || {};
  function store() {
    const training = S.plus.training ||= {};
    return training.guided ||= {};
  }
  const exercises = (choices = []) => moves.map((move, i) => {
    const alt = choices[i] === 1;
    const name = move.names[Number(alt)];
    const side = ['Squat bulgare', 'Rowing haltère un bras', 'Dead bug'].includes(name);
    return { name, sets: move.sets, reps: move.reps + (side ? ' par côté' : ''), rest: SET_REST,
      cue: alt ? alternatives[i] : move.cue, body: i === 5, seconds: side ? 120 : 60 };
  });
  function timeline(items) {
    const steps = prep.map(([name, cue, seconds, pause]) => ({ name, cue, seconds, pause, kind: 'warm' }));
    items.forEach((item, i) => {
      if (!item.body) steps.push({ name: item.name, cue: '6 à 8 répétitions faciles, à vide ou très léger. ' + item.cue,
        seconds: item.seconds, pause: SET_REST, kind: 'approach', i });
      for (let set = 1; set <= item.sets; set++) {
        const change = set === item.sets;
        steps.push({ name: item.name, cue: item.cue, kind: 'work', i, set, seconds: item.seconds,
          pause: !change ? item.rest : i === items.length - 1 ? 0 : 150, change });
      }
    });
    return steps;
  }
  const duration = items => timeline(items).reduce((sum, step) => sum + step.seconds + step.pause, 0);
  const week = (start, day) => Math.min(6, Math.max(1, Math.floor(daysBetween(start, day) / 7) + 1));
  function schedule(today = todayKey()) {
    const { block, draft } = data();
    const start = block?.start || draft?.date;
    const last = workoutDays().filter(day => day <= today).at(-1);
    const next = last && daysBetween(last, today) < 2 ? addDays(last, 2) : today;
    const dates = new Set(S.workouts.filter(w => block && w.guidedId === block.id && w.date <= today).map(w => w.date));
    return { start, next, dates, number: block?.number || 1, week: start ? week(start, today) : 1,
      review: !!start && daysBetween(start, today) >= DAYS && !draft, items: exercises(block?.choices) };
  }
  // Compare deux séances complètes sur le même exercice, sans confondre kg et répétitions.
  function comparison(item, workouts) {
    const samples = [];
    for (const w of workouts.slice().sort(byWDate)) {
      const sets = w.ex.find(e => e.name === item.name)?.sets;
      if (sets?.length !== item.sets || !sets.every(s => +s.r > 0 && (item.body || +s.w > 0))) continue;
      if (!item.body && !sets.every(s => +s.w === +sets[0].w)) continue;
      samples.push({ day: w.date, weight: item.body ? 0 : +sets[0].w, reps: sets.reduce((sum, s) => sum + Number(s.r), 0) });
    }
    const a = samples[0], b = samples.at(-1);
    if (!a || a.day === b.day) return { improved: false, text: 'Données insuffisantes' };
    const improved = b.weight >= a.weight && b.reps >= a.reps && (b.weight > a.weight || b.reps > a.reps);
    const label = s => (item.body ? '' : nb(s.weight) + ' kg · ') + s.reps + ' reps';
    return { improved, text: label(a) + ' → ' + label(b) };
  }
  function report() {
    const block = data().block;
    const sessions = S.workouts.filter(w => w.guidedId === block.id && w.date >= block.start && w.date < addDays(block.start, DAYS));
    return exercises(block.choices).map((item,i) => {
      const result = comparison(item, sessions);
      const pick = block.choices[i] === 1 ? 1 : 0;
      return { ...result, name: item.name, choice: result.improved ? 1 - pick : pick, alternative: moves[i].names[1 - pick] };
    });
  }
  const btn = (action, label, cls = 'ghost') => `<button type="button" class="btn block ${cls}" data-fb="${action}">${esc(label)}</button>`;
  const labelDate = day => parseKey(day).toLocaleDateString('fr-CH', { weekday:'short', day:'numeric', month:'short' });
  function calendar(today, plan) {
    const monday = weekStart(today);
    const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
    const done = new Set(workoutDays());
    return `<div class="th-week">${days.map((day, i) => {
      const planned = day >= plan.next && daysBetween(plan.next, day) % 2 === 0 && (!plan.start || daysBetween(plan.start, day) < DAYS);
      const status = done.has(day) ? 'done' : planned ? 'planned' : 'rest';
      const hint = done.has(day) ? 'Séance faite' : planned ? 'Full body prévu' : day < today ? 'Aucune séance enregistrée' : 'Repos';
      return `<div class="wd ${status}${day === today ? ' today' : ''}" aria-label="${labelDate(day)} · ${hint}"><span class="d">${WD_LETTERS[i]} ${parseKey(day).getDate()}</span><span class="m">${done.has(day) ? '✓' : planned ? '●' : '–'}</span></div>`;
    }).join('')}</div>`;
  }
  function home(el) {
    const today = todayKey(), plan = schedule(today);
    const title = data().draft ? 'Reprendre ma séance' : plan.review ? 'Voir le bilan des 6 semaines' :
      plan.next === today ? 'Voir ma séance' : 'Voir le programme';
    el.innerHTML = `<div class="card-head"><h2>Full body</h2><strong>Semaine ${plan.week}/6</strong></div>
      <p class="hint">${data().draft ? 'Séance en cours' : plan.review ? 'Cycle terminé' : plan.next === today ? 'Entraînement prévu aujourd’hui' : 'Récupération · prochaine séance le ' + labelDate(plan.next)}</p>
      ${calendar(today, plan)}<p class="hint">● Prévu &nbsp; ✓ Fait &nbsp; – Libre</p>
      <button type="button" class="btn block" data-goto="train">${title}</button>`;
  }
  function reviewCard() {
    const results = report();
    return `<h2>Bilan des 6 semaines</h2>
      <p class="hint">Première et dernière séances complètes comparables, à charge constante dans chaque exercice. Le total des répétitions ou la charge doit augmenter sans baisse de l’autre. Pour les abdos, seules les répétitions comptent.</p>
      ${results.map(r => `<div class="fb-item"><b>${esc(r.name)}</b><small>${esc(r.text)}</small>
      ${r.improved ? `<strong>Variante proposée · ${esc(r.alternative)}</strong>` : 'Exercice conservé'}</div>`).join('')}
      <p class="hint">Le prochain cycle commencera à ta prochaine séance. Vérifie ton matériel avant de choisir.</p>
      ${results.some(r => r.improved) ? btn('rotate', 'Adopter les variantes proposées', 'success') : ''}
      ${btn('repeat', 'Repartir avec les mêmes exercices')}`;
  }
  function overview(plan) {
    const today = todayKey();
    const next = plan.next === today ? 'Aujourd’hui' : labelDate(plan.next);
    return `<div class="card-head"><h2>Full body · 6 semaines</h2><strong>S${plan.week}/6</strong></div>
      <p class="hint">Cycle ${plan.number} · ${plan.dates.size} / 21 séances · un jour sur deux</p>
      <div class="fb-summary"><b>≈ ${hmin(duration(plan.items))}</b><span>Échauffement et pauses inclus<br>Limite de 1 h 30</span></div>
      <p>${plan.start ? 'Bilan le ' + labelDate(addDays(plan.start, DAYS)) : 'Le cycle commence à la première séance.'}</p>
      ${calendar(today, plan)}
      ${plan.next === today ? btn('start','Commencer l’échauffement','success') : `<p class="fb-notice">Repos · prochaine séance le ${next}</p>`}
      <p class="hint">Note la charge et les répétitions de chaque série pour le bilan. Même séance pendant six semaines. Garde environ 2 répétitions en réserve. Augmente les répétitions avant la charge, en conservant une technique stable.</p>
      <details><summary>Échauffement guidé · ${mmss(prep.reduce((n,x) => n+x[2]+x[3],0))}</summary>
      ${prep.map(([name,,sec,rest]) => `<p>${name} · ${mmss(sec)} puis ${rest} s de repos</p>`).join('')}
      <p>Avant chaque mouvement chargé, fais une série légère puis récupère 1 min 30.</p></details>
      <h3>Les 6 exercices</h3><p>1 min 30 de repos entre chaque série, y compris après la série légère.</p>
      ${plan.items.map((item,i) => {
        const last = lastPerf(item.name);
        return `<div class="fb-item"><b>${i+1}. ${esc(item.name)}</b>
          <span>${item.sets} × ${item.reps} · repos ${mmss(item.rest)}</span>
          ${last ? `<small>Dernière séance · ${esc(last.sets.map(setTxt).join(' · '))}</small>` : ''}
          ${exByName(item.name) ? btn('info-'+i,'Technique','ghost small') : `<small>${esc(item.cue)}</small>`}</div>`;
      }).join('')}
      <p class="hint">Prévois 2 min 30 entre les exercices, changement de matériel compris. Les pauses se lancent à la validation de chaque étape.</p>`;
  }
  const elapsed = draft => Math.max(0, Math.floor((Date.now() - draft.started) / 1000));
  const remaining = draft => Math.max(0, LIMIT - elapsed(draft));
  // Respecte aussi le réglage en reprenant une séance créée en v27.
  const pauseAfter = step => step.kind === 'approach' || (step.kind === 'work' && !step.change) ? SET_REST : step.pause;
  const label = step => step.kind === 'warm' ? 'Échauffement' : step.kind === 'approach' ? 'Série légère' : 'Série ' + step.set;
  const recorded = draft => draft.steps.filter(s => s.done && s.kind === 'work');
  function active(draft) {
    const left = remaining(draft), step = draft.steps[draft.pos];
    const count = recorded(draft).length;
    const header = `<div class="card-head"><h2>Full body · S${draft.week}/6</h2><span>${count} / 15 séries</span></div>
      <div class="fb-summary"><span>Temps restant sur 1 h 30</span><b id="fb-left">${mmss(left)}</b></div>
      <progress aria-label="Étapes réalisées" max="${draft.steps.length}" value="${draft.pos}"></progress>`;
    const done = !left || !step;
    let content = '';
    if (done) {
      content = `<h3>${!left ? '1 h 30 atteinte · fin de séance' : 'Séance terminée'}</h3>
        <p>${count ? 'Enregistre les séries réalisées dans ton historique.' : 'Aucune série de travail validée.'}</p>`;
    } else {
      const work = step.kind === 'work', item = draft.items[step.i];
      const previous = work ? lastPerf(step.name)?.sets[step.set-1] : null;
      const restLabel = step.change ? 'Changement d’exercice' : work ? 'Repos' : 'Pause d’échauffement';
      const next = draft.steps[draft.pos+1];
      content = `<p class="fb-kicker">${work ? 'Exercice ' + (step.i+1) + '/6 · ' : ''}${label(step)}${work ? ' sur ' + item.sets : ''}</p>
        <h3>${esc(step.name)}</h3><p class="hint">${esc(step.cue)}</p>
        ${item && exByName(step.name) ? btn('info-'+step.i, 'Voir le mouvement', 'ghost small') : ''}
        ${work ? `<p><b>${esc(item.reps)} répétitions</b> · garde 2 en réserve</p>
          ${previous ? `<p class="hint">Dernière fois · ${esc(setTxt(previous))}</p>` : ''}
          <div class="fb-fields">${!item.body ? `<label>${/haltère/i.test(item.name) ? 'Kg par haltère' : 'Charge (kg)'}<input data-fb-field="w" type="number" min="0" max="1500" step="0.01" inputmode="decimal" placeholder="${esc(previous?.w || 'Facultatif')}" value="${esc(step.w || '')}"></label>` : ''}
          <label>Reps${item.reps.includes('côté') ? ' par côté' : ''}<input type="number" min="1" max="500" required step="1" inputmode="numeric" data-fb-field="r" value="${esc(step.r || '')}" placeholder="${esc(previous?.r || 'Reps')}"></label></div>` :
          btn('time', 'Chronométrer · ' + mmss(step.seconds))}
        ${btn('done', work ? 'Valider la série' : 'Étape terminée', 'success')}
        <p class="hint">${next ? restLabel + ' · ' + mmss(pauseAfter(step)) + ' puis ' + esc(next.name) : 'Dernière série · aucune pause ensuite'}</p>
        ${btn('skip','Passer cette étape','ghost small')}`;
    }
    return header + content +
      (draft.pos && left ? btn('back','Revenir à l’étape précédente','ghost small') : '') +
      (count ? btn('finish', done ? 'Enregistrer la séance' : 'Terminer plus tôt', done ? 'success' : 'ghost') : '') +
      btn('cancel', 'Abandonner la séance', 'ghost small');
  }
  let clock;
  function tick() {
    const draft = data().draft;
    if (!draft) { clearInterval(clock); return; }
    const left = remaining(draft);
    const el = $('#fb-left');
    if (el) el.textContent = mmss(left);
    if (!left) {
      clearInterval(clock);
      if (S.rest?.guided) stopRest();
      render();
      toast('1 h 30 atteinte. Termine et sauvegarde tes séries.');
    }
  }
  function render() {
    const root = $('#fullBody');
    if (!root) return;
    clearInterval(clock);
    const plan = schedule(), draft = data().draft;
    root.innerHTML = draft ? active(draft) : plan.review ? reviewCard() : overview(plan);
    if (draft && remaining(draft)) clock = setInterval(tick, 1000);
    root.onclick = click;
    root.oninput = event => {
      const key = event.target.dataset.fbField;
      if (draft && ['w','r'].includes(key)) {
        draft.steps[draft.pos][key] = event.target.value;
        save();
      }
    };
    $('#otherTraining').hidden = !!draft;
    if (draft) $('#otherTraining').open = false;
    renderSessSticky();
  }
  function timer(sec, text, kind) {
    const left = remaining(data().draft);
    if (left > 0) startRest(Math.min(sec, left), text, false, kind);
  }
  function begin() {
    const today = todayKey(), plan = schedule(today);
    if (plan.next !== today || plan.review || data().draft) return;
    if (S.draft?.t0 || S.plus.training?.draft) {
      toast('Une séance est en cours dans Autres programmes. Termine-la d’abord.');
      return;
    }
    const items = plan.items;
    store().draft = { date: today, started: Date.now(), week: plan.week, items, steps: timeline(items), pos: 0 };
    timer(prep[0][2], prep[0][0], 'effort');
  }
  function advance(draft, skip) {
    const step = draft.steps[draft.pos];
    if (!step || !remaining(draft)) return false;
    if (!skip && step.kind === 'work') {
      const bad = $('#fullBody input:invalid');
      if (bad) { bad.reportValidity(); return false; }
      if (!Number.isInteger(+step.r) || +step.r < 1 || +step.r > 500 ||
        (step.w && (!Number.isFinite(+step.w) || +step.w < 0 || +step.w > 1500))) {
        toast('Vérifie les répétitions et la charge.'); return false;
      }
    }
    step.done = !skip;
    draft.pos++;
    if (S.rest?.guided) stopRest();
    if (!skip && pauseAfter(step)) {
      const next = draft.steps[draft.pos];
      const kind = step.kind !== 'work' ? 'Échauffement' : step.change ? 'Changement' : 'Repos';
      timer(pauseAfter(step), kind + ' · ' + next.name, 'pause');
    }
    return true;
  }
  function finish(draft) {
    const rows = recorded(draft);
    if (!rows.length) return false;
    if (remaining(draft) && draft.pos < draft.steps.length &&
        !confirm('Terminer maintenant ? Seules les séries validées seront enregistrées.')) return false;
    const ex = draft.items.map((item,i) => ({ name: item.name, sets: rows.filter(row => row.i === i)
      .map(row => ({ w: row.w ? +row.w : '', r: +row.r })) })).filter(e => e.sets.length);
    const state = store();
    const block = state.block ||= { number: 1, choices: moves.map(() => 0) };
    if (!block.start) { block.start = draft.date; block.id = uid(); }
    S.workouts.push({ id: uid(), type: 'Lab', labTitle: 'Full body · Cycle ' + block.number + ' · S' + draft.week,
      date: draft.date, t: new Date(draft.started).toTimeString().slice(0,8), guidedId: block.id, week: draft.week,
      cycle: block.number, sec: Math.max(1, Math.min(LIMIT, elapsed(draft))), ex, pr: detectPRs(ex) });
    delete state.draft;
    if (S.rest?.guided) stopRest();
    save();
    snapCardAlbum(computeCard());
    publishCard().catch(() => {});
    toast('Séance enregistrée · ' + rows.length + ' séries');
    return true;
  }
  function click(event) {
    const button = event.target.closest('[data-fb]');
    if (!button) return;
    const action = button.dataset.fb, draft = data().draft;
    if (action.startsWith('info-')) {
      const item = (draft?.items || schedule().items)[Number(action.slice(5))];
      return openExercise(exByName(item.name).id);
    }
    if (action === 'start') begin();
    else if (action === 'rotate' || action === 'repeat') {
      if (!schedule().review) return;
      const old = data().block;
      store().block = { number: old.number+1, choices: action === 'rotate' ? report().map(r => r.choice) : old.choices };
    } else if (!draft) return;
    else if (action === 'time') {
      const step = draft.steps[draft.pos];
      if (step && remaining(draft)) timer(step.seconds, step.name, 'effort');
      return;
    } else if (action === 'done' || action === 'skip') {
      if (!advance(draft, action === 'skip')) return;
    } else if (action === 'back' && draft.pos && remaining(draft)) {
      draft.steps[--draft.pos].done = false;
      if (S.rest?.guided) stopRest();
    } else if (action === 'finish') {
      if (!finish(draft)) return;
    } else if (action === 'cancel') {
      if (!confirm('Abandonner cette séance et effacer les séries en cours ?')) return;
      delete store().draft;
      if (S.rest?.guided) stopRest();
    } else return;
    save();
    if (action === 'finish') renderTrain();
    else render();
    renderTrainHome($('#trainHome'));
    if (['rotate','repeat'].includes(action)) renderExLib();
    if (['finish','rotate','repeat'].includes(action)) renderToday();
    $('#fullBody').scrollIntoView({ block: 'start' });
  }
  return { render, home, schedule, duration, timeline, exercises, comparison, report, remaining, data };
})();
