(function () {
  'use strict';

  const plans = {
    full: ['Full Body', ['A', 'Développé couché haltères', 'Rowing haltère un bras', 'Goblet squat', 'Soulevé de terre roumain'],
      ['B', 'Squat barre', 'Tractions prise neutre', 'Développé militaire barre', 'Hip thrust barre']],
    ppl: ['Push / Pull / Legs', ['Push', 'Développé couché barre', 'Développé incliné haltères', 'Élévations latérales', 'Barre au front'],
      ['Pull', 'Tractions prise large', 'Rowing barre buste penché', 'Curl marteau'],
      ['Legs', 'Squat barre', 'Soulevé de terre roumain', 'Squat bulgare', 'Mollets debout']],
    upper: ['Upper / Lower', ['Haut', 'Développé couché haltères', 'Rowing haltère un bras', 'Développé militaire barre', 'Curl haltères'],
      ['Bas', 'Goblet squat', 'Hip thrust barre', 'Soulevé de terre roumain', 'Mollets debout']],
    custom: ['Sur mesure', ['Séance 1']]
  };
  const variants = [
    ['Pompes', 'chest'], ['Pompes serrées', 'triceps'], ['Squat libre', 'quadriceps'],
    ['Pont fessier', 'glutes'], ['Mollets debout', 'calves'], ['Crunch', 'abdominals'],
    ['Superman', 'lower back'], ['Pompes en V', 'shoulders'], ['Flexion des ischios au sol', 'hamstrings'],
    ['Tirage vertical poulie', 'lats', 'Machine'], ['Rowing poulie', 'middle back', 'Machine'],
    ['Presse à cuisses', 'quadriceps', 'Machine'], ['Leg curl', 'hamstrings', 'Machine'],
    ['Presse pectorale', 'chest', 'Machine'], ['Extension triceps poulie', 'triceps', 'Machine'],
    ['Curl poulie', 'biceps', 'Machine'], ['Soulevé roumain haltères', 'hamstrings', 'Haltères'],
    ['Haussements d’épaules', 'traps', 'Haltères'], ['Flexion des poignets', 'forearms', 'Haltères']
  ];
  function equipment(id) {
    if (/Pullup|Hanging/.test(id)) return 'Barre de traction';
    if (/Dips/.test(id)) return 'Barres parallèles';
    if (/Dumbbell|Hammer|Lateral|Goblet/.test(id)) return 'Haltères';
    return 'Barre';
  }
  const library = [
    ...EXERCISES.filter(item => item.id !== 'Plank').map(item => ({ ...item, gear: equipment(item.id) })),
    ...variants.map(([name, muscle, gear = 'Sans matériel']) => ({ name, prim: [muscle], gear }))
  ];
  const find = name => library.find(item => item.name === name);
  const gears = ['Tout', ...new Set(library.map(item => item.gear))];
  const modes = { normal: 'Classique', pair: 'Superset → suivant', drop: 'Drop set' };
  const rules = { double: 'Reps puis charge', weight: 'Charge à reps fixes', reps: 'Répétitions seules' };
  const front = {
    chest: 'M50 40Q33 33 24 44L28 56Q38 62 50 55Z',
    abdominals: 'M50 58L36 61L38 89L50 99Z',
    biceps: 'M23 49Q11 53 12 77Q23 74 25 60Z',
    quadriceps: 'M30 94Q19 114 31 144L40 149Q48 136 49 106Z'
  };
  const back = {
    traps: 'M50 26L29 36L50 51Z',
    'middle back': 'M50 52L30 38L32 54L50 66Z',
    lats: 'M25 44L32 54L45 64L36 83L29 63Z',
    'lower back': 'M50 67L45 65L36 84L50 90Z',
    triceps: front.biceps,
    glutes: 'M50 91L35 84Q23 95 27 108Q41 116 50 107Z',
    hamstrings: 'M27 110Q24 130 32 149L40 147L49 110Q38 116 27 110Z',
    calves: 'M32 150Q24 163 34 183L39 182Q47 158 40 150Z'
  };
  const common = {
    shoulders: 'M32 35Q13 34 15 57L24 48Z',
    forearms: 'M12 78Q5 83 4 106L10 108L21 75Z'
  };
  let muscle = 'chest', gear = 'Tout', expanded = false, editing = -1;
  const bound = new WeakSet();
  const options = (values, selected) => Object.entries(values).map(([value, label]) =>
    `<option value="${esc(value)}"${String(selected) === value ? ' selected' : ''}>${esc(label)}</option>`).join('');
  const list = values => Object.fromEntries(values.map(value => [value, value]));
  const button = (action, label, index = '', cls = '') =>
    `<button type="button" class="${cls}" data-tl="${action}" data-index="${esc(index)}">${esc(label)}</button>`;
  const select = (label, key, values, current) =>
    `<label>${label}<select data-field="${key}">${options(values, current)}</select></label>`;
  const numbers = (label, key, current, min, max) =>
    select(label, key, list(Array.from({ length: max - min + 1 }, (_, index) => min + index)), current);
  function exercise(name) {
    return { name, sets: S.plus.level === 'beginner' ? 2 : 3, reps: 10, mode: 'normal' };
  }
  function state() {
    const data = S.plus.training ||= {};
    if (!Object.hasOwn(plans, data.plan)) data.plan = 'full';
    data.programs ||= {};
    const program = data.programs[data.plan] ||= {
      days: plans[data.plan].slice(1).map(([title, ...names]) => ({ title, items: names.filter(find).map(exercise) })),
      day: 0, week: 1, length: 5, cycle: 1, rir: S.plus.level === 'advanced' ? 1 : 2, rule: 'double', step: 2.5
    };
    const day = program.days[program.day];
    return { data, program, day, light: program.week === program.length };
  }
  function anatomy(items) {
    const active = new Set(items.flatMap(item => find(item.name)?.prim || []));
    const figure = (parts, offset) => `<g transform="translate(${offset} 0)">
      <ellipse cx="50" cy="14" rx="11" ry="13"/>
      ${[false, true].map(mirror => `<g transform="${mirror ? 'translate(100 0) scale(-1 1)' : ''}">
      <path d="M50 22H44L43 30L23 37L13 55L4 110L3 120L10 114L27 60L34 83L26 107L31 154L34 184L28 191H40L44 143L50 111Z"/>
      ${Object.entries({ ...common, ...parts }).map(([key, path]) =>
        `<path d="${path}" data-tl="muscle" data-index="${key}" class="${key === muscle ? 'tl-focus' : active.has(key) ? 'tl-active' : ''}"><title>${esc(MUSCLES_FR[key])}</title></path>`).join('')}</g>`).join('')}</g>`;
    const choices = library.filter(item => item.prim.includes(muscle) && (gear === 'Tout' || item.gear === gear)
      && !items.some(row => row.name === item.name));
    return `<div class="tl-map"><svg viewBox="0 0 216 195" aria-label="Muscles de face et de dos">${figure(front, 0)}${figure(back, 116)}</svg>
      <div>${select('Muscle ciblé', 'muscle', MUSCLES_FR, muscle)}${select('Matériel principal', 'gear', list(gears), gear)}
      <p class="hint">Turquoise : cible<br>Bleu : déjà prévu</p></div></div>
      <div class="tl-row">${choices.map(item => button('choose', (editing < 0 ? '+ ' : '↔ ') + item.name, item.name)).join('') ||
        '<small>Aucun autre exercice. Change de matériel ou de muscle.</small>'}</div>`;
  }
  function recommendation(item, program, light) {
    let previous;
    for (const workout of S.workouts) {
      if (workout.deload || (previous && previous.time > workout.date + workout.t)) continue;
      const sets = workout.ex.find(entry => entry.name === item.name)?.sets.filter(set => +set.r > 0 && !set.drop);
      if (sets?.length) previous = { time: workout.date + workout.t, sets };
    }
    const sets = previous?.sets;
    const target = light ? Math.max(4, program.rir) : program.rir;
    const goal = Math.max(1, item.reps - (program.rule === 'double' ? 2 : 0));
    let reps = program.rule === 'double' ? goal : item.reps;
    let load = +(sets?.[0]?.w || 0);
    let reason = 'Calibre ta charge';
    if (light) {
      load *= 0.9;
      reason = 'Deload · séries réduites';
    } else if (sets?.length) {
      const min = Math.min(...sets.map(set => +set.r));
      const hard = sets.some(set => set.rir != null && +set.rir < target);
      const ready = sets.length >= item.sets && sets.every(set => +set.w === load && set.rir != null && +set.rir >= target);
      reason = 'Consolide à effort constant';
      if (hard || min < goal) {
        load *= 0.95;
        reps = Math.max(1, Math.min(reps, min));
        reason = 'Allège pour garder ta réserve';
      } else if (ready && program.rule === 'reps') {
        reps = Math.min(100, min + 1);
        reason = 'Ajoute une répétition';
      } else if (ready && min >= item.reps && load) {
        load += program.step;
        reason = 'Palier validé';
      } else if (program.rule === 'double') {
        reps = Math.min(item.reps, min + Number(ready));
      }
    }
    return { target, reps, load: Math.round(load * 100) / 100, reason };
  }
  function editor(program, day, light) {
    const items = day.items;
    const selected = items[editing];
    return `<div class="tl-grid">
      ${select('Programme', 'plan', Object.fromEntries(Object.entries(plans).map(([key, value]) => [key, value[0]])), S.plus.training.plan)}
      ${select('Séance libre', 'day', dayOptions(program), program.day)}</div>
      <div class="tl-row"><label>Nom<input maxlength="36" data-field="title" value="${esc(day.title)}"></label>
      ${program.days.length < 7 ? button('addDay', '+ Jour') : ''}${program.days.length > 1 ? button('removeDay', 'Retirer le jour') : ''}</div>
      <details><summary>Cycle ${program.cycle} · S${program.week}/${program.length} · ${light ? 'Deload' : 'RIR ' + program.rir}</summary>
      <div class="tl-grid">${numbers('Durée (sem.)', 'length', program.length, 2, 12)}${numbers('Semaine', 'week', program.week, 1, program.length)}
      ${select('Progression', 'rule', rules, program.rule)}${select('Palier (kg)', 'step', list([0.5, 1, 1.25, 2, 2.5, 5]), program.step)}
      ${numbers('RIR cible', 'rir', program.rir, 0, 5)}${button('advance', light ? 'Cycle suivant' : 'Semaine suivante')}</div>
      <p class="hint">Avance manuellement après ta semaine. Dernière semaine : moitié des séries (arrondi supérieur), charge indicative −10 %, sans intensification.</p></details>
      ${items.map((item, index) => {
        const tip = recommendation(item, program, light);
        return `<article data-item="${index}"><div class="tl-row"><strong>${index + 1}. ${esc(item.name)}</strong>
          ${find(item.name)?.id ? button('info', 'Fiche', index) : ''}${index ? button('up', '↑ Monter', index) : ''}</div>
          <small>${esc(tip.reason)} · ${tip.load ? tip.load + ' kg × ' : ''}${tip.reps} reps · RIR ${tip.target}</small>
          ${editing === index ? `<div class="tl-grid">${numbers('Séries', 'sets', item.sets, 1, 8)}${numbers('Reps cibles', 'reps', item.reps, 1, 40)}</div>
          ${select('Technique', 'mode', modes, item.mode)}
          <div class="tl-row">${button('edit', 'Terminé', index)}${button('remove', 'Retirer', index)}</div>
          <strong>Remplacer par</strong>${anatomy(items)}` :
          `<div class="tl-row"><span>${light ? Math.ceil(item.sets / 2) : item.sets} × ${item.reps} · ${light ? 'Deload' : modes[item.mode]}</span>${button('edit', 'Modifier / remplacer', index)}</div>`}</article>`;
      }).join('')}
      ${!selected ? `<details data-map ${!items.length ? 'open' : ''}><summary>Carte musculaire · Ajouter</summary>${anatomy(items)}</details>` : ''}
      ${items.length ? button('start', 'Démarrer cette séance', '', 'tl-main') : ''}`;
  }
  function dayOptions(program) {
    return Object.fromEntries(program.days.map((day, index) => [index, day.title]));
  }
  function start(program, day, light) {
    const rows = [];
    const items = day.items;
    for (let index = 0; index < items.length; index++) {
      const item = items[index];
      const pair = !light && item.mode === 'pair';
      const next = items[index + 1];
      if (pair && (!next || next.mode !== 'normal' || next.sets !== item.sets)) {
        toast('Superset : prévois ensuite un exercice classique avec autant de séries.');
        return;
      }
      const block = (pair ? [item, next] : [item]).map(entry => ({ ...entry, ...recommendation(entry, program, light) }));
      const count = light ? Math.ceil(item.sets / 2) : item.sets;
      for (let round = 1; round <= count; round++) {
        block.forEach(entry => rows.push({ ...entry, round, pair, w: '', r: '', rir: '' }));
      }
      if (!light && item.mode === 'drop') rows.push({ ...block[0], drop: true, w: '', r: '', rir: '' });
      if (pair) index++;
    }
    S.plus.training.draft = { rows, title: plans[S.plus.training.plan][0] + ' · ' + day.title, light,
      date: curDate, started: Date.now(), cycle: program.cycle, week: program.week };
  }
  function logger(draft) {
    return `<strong>${esc(draft.title)} · ${esc(draft.date)}${draft.light ? ' · Deload' : ''}</strong>
      <p class="hint">Renseigne les séries réalisées. Kg facultatifs. RIR = reps en réserve ; RPE ≈ 10 − RIR. Laisse les lignes ignorées vides.</p>
      ${draft.rows.map((row, index) => `<article data-set="${index}"><strong>${row.drop ? 'Drop · allège sans pause' : (row.pair ? 'Superset · enchaîne · ' : '') + 'Série ' + row.round} · ${esc(row.name)}</strong>
        <div class="tl-log">${['w', 'r', 'rir'].map((key, position) =>
          `<label>${['Kg', 'Reps', 'RIR'][position]}<input data-entry="${key}" type="number" inputmode="${key === 'w' ? 'decimal' : 'numeric'}" min="${key === 'r' ? 1 : 0}" max="${[1500, 500, 10][position]}" step="${key === 'w' ? '0.01' : 1}" value="${esc(row[key])}" placeholder="${esc([row.drop ? '↓' : row.load || '—', row.reps, row.target][position])}"></label>`).join('')}
        <small>RPE <output>${row.rir === '' ? '—' : 10 - row.rir}</output></small></div>${button('rest', 'Repos', index)}</article>`).join('')}
      ${button('finish', 'Enregistrer dans mon historique', '', 'tl-main')}${button('cancel', 'Abandonner la séance')}`;
  }
  function finish(data, program, root) {
    const draft = data.draft;
    const ex = [];
    for (const [index, row] of draft.rows.entries()) {
      if (row.r === '' && row.w === '' && row.rir === '') continue;
      const invalid = root.querySelector('[data-set="' + index + '"] :invalid');
      if (row.r === '' || invalid) {
        toast('Vérifie les répétitions, la charge et le RIR.');
        (invalid || root.querySelector('[data-set="' + index + '"] input[data-entry="r"]')).focus();
        return false;
      }
      let entry = ex.find(item => item.name === row.name);
      if (!entry) {
        entry = { name: row.name, sets: [] };
        ex.push(entry);
      }
      entry.sets.push({ w: row.w === '' ? '' : +row.w, r: +row.r,
        ...(row.rir !== '' ? { rir: +row.rir, rpe: 10 - row.rir } : {}),
        ...(row.drop ? { drop: true } : {}), ...(row.pair ? { superset: true } : {}) });
    }
    if (!ex.length) { toast('Saisis au moins une série.'); return false; }
    S.workouts.push({ id: uid(), date: draft.date, t: new Date().toTimeString().slice(0, 8),
      type: 'Lab', labTitle: draft.title, week: draft.week, cycle: draft.cycle, deload: draft.light,
      ex, pr: detectPRs(ex), sec: Math.max(1, Math.round((Date.now() - draft.started) / 1000)) });
    delete data.draft;
    program.day = (program.day + 1) % program.days.length;
    return true;
  }
  function click(event) {
    const control = event.target.closest('[data-tl]');
    if (!control) return;
    const { data, program, day, light } = state();
    const { tl, index } = control.dataset;
    const items = day.items;
    const position = +index;
    switch (tl) {
      case 'rest': {
        const name = data.draft.rows[position].name;
        return startRest(restFor(name), name);
      }
      case 'toggle': expanded = !expanded; break;
      case 'info': return openExercise(find(items[position].name).id);
      case 'muscle': muscle = index; break;
      case 'edit':
        editing = editing === position ? -1 : position;
        muscle = find(items[position].name).prim[0];
        gear = 'Tout';
        break;
      case 'choose':
        if (!find(index) || items.some(item => item.name === index)) return;
        if (editing < 0) items.push(exercise(index));
        else items[editing].name = index;
        editing = -1;
        break;
      case 'remove': items.splice(position, 1); editing = -1; break;
      case 'up': items.splice(position - 1, 0, items.splice(position, 1)[0]); editing = -1; break;
      case 'addDay':
        program.day = program.days.push({ title: 'Séance ' + (program.days.length + 1), items: [] }) - 1;
        editing = -1;
        break;
      case 'removeDay':
        if (!confirm('Retirer ce jour du programme ?')) return;
        program.days.splice(program.day, 1);
        program.day = 0;
        editing = -1;
        break;
      case 'advance':
        if (light) { program.week = 1; program.cycle++; }
        else program.week++;
        break;
      case 'start': start(program, day, light); editing = -1; break;
      case 'cancel':
        if (!confirm('Effacer les séries en cours du programme ?')) return;
        delete data.draft;
        break;
      case 'finish':
        if (!finish(data, program, event.currentTarget)) return;
        expanded = false;
        snapCardAlbum(computeCard());
        save();
        publishCard().catch(() => {});
        renderTraining();
        renderTrain();
        renderToday();
        toast('Séance enregistrée · ' + day.title);
        return;
      default: return;
    }
    if (!['toggle', 'muscle', 'edit'].includes(tl)) save();
    renderTraining();
  }
  function input(event) {
    const field = event.target;
    if (field.dataset.field === 'title') {
      const { day } = state();
      if (field.value.trim()) {
        day.title = field.value.trim();
        event.currentTarget.querySelector('[data-field="day"]').selectedOptions[0].textContent = day.title;
        save();
      }
      return;
    }
    const key = field.dataset.entry;
    if (!key) return;
    const container = field.closest('[data-set]');
    const row = S.plus.training.draft.rows[container.dataset.set];
    row[key] = field.value;
    if (key === 'rir') container.querySelector('output').textContent = field.value === '' || !field.validity.valid ? '—' : 10 - field.value;
    save();
  }
  function change(event) {
    const key = event.target.dataset.field;
    if (!key) return;
    const value = event.target.value;
    const { data, program, day } = state();
    if (key === 'muscle') muscle = value;
    else if (key === 'gear') gear = value;
    else if (key === 'plan') { data.plan = value; editing = -1; }
    else if (key === 'title') { event.target.value = day.title; return; }
    else if (['sets', 'reps', 'mode'].includes(key)) day.items[editing][key] = key === 'mode' ? value : +value;
    else {
      program[key] = key === 'rule' ? value : +value;
      program.week = Math.min(program.week, program.length);
      if (key === 'day') editing = -1;
    }
    if (!['gear', 'muscle'].includes(key)) save();
    renderTraining();
  }
  function renderTraining() {
    const host = document.getElementById('view-train');
    let root = document.getElementById('trainingLab');
    if (!root && host) {
      root = document.createElement('div');
      root.id = 'trainingLab';
      host.prepend(root);
    }
    if (!root || !S.plus) return;
    if (!bound.has(root)) {
      bound.add(root);
      root.addEventListener('click', click);
      root.addEventListener('input', input);
      root.addEventListener('change', change);
    }
    const { data, program, day, light } = state();
    if (!day.items[editing]) editing = -1;
    const opened = [...root.querySelectorAll('details[open]')].map(detail => detail.hasAttribute('data-map'));
    root.innerHTML = `<div class="card tl-shell"><div class="tl-row"><h2>Mon programme</h2>
      ${button('toggle', expanded ? 'Réduire' : data.draft ? 'Reprendre' : 'Configurer')}</div>
      ${expanded ? data.draft ? logger(data.draft) : editor(program, day, light) :
        `<small>${esc(data.draft?.title || plans[data.plan][0] + ' · ' + day.title)} · ${data.draft ? 'En cours' : day.items.length + ' exercices'} · S${program.week}/${program.length}${light ? ' · Deload' : ''}</small>`}</div>`;
    root.querySelectorAll('details').forEach(detail => {
      if (opened.includes(detail.hasAttribute('data-map'))) detail.open = true;
    });
  }
  window.renderTraining = renderTraining;
})();
