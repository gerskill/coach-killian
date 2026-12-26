(() => {
  'use strict';

  const measures = { waist: 'Tour de taille', hips: 'Hanches', arm: 'Bras', thigh: 'Cuisse' };
  const questions = { sleep: 'Qualité du sommeil', energy: 'Énergie', ease: 'Confort musculaire', calm: 'Sérénité' };
  const metrics = { weight: 'Poids', ...measures, volume: 'Volume soulevé', water: 'Hydratation', score: 'Forme' };
  const units = { weight: 'kg', volume: 'kg', water: 'ml', score: '/ 5' };
  const number = value => value.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  const short = date => parseKey(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  const options = (items, current) => Object.entries(items).map(([key, label]) =>
    `<option value="${esc(key)}" ${current === key ? 'selected' : ''}>${esc(label)}</option>`).join('');
  const entry = day => S.plus.wellness?.[day] || {};
  let range = 30, metric = 'weight', selected, month, focusDay;

  function record(day, patch) {
    S.plus.wellness ??= {};
    S.plus.wellness[day] = { ...entry(day), ...patch };
    save();
  }

  function readiness(day) {
    const values = Object.keys(questions).map(key => entry(day)[key]);
    return values.every(value => Number.isInteger(value) && value >= 1 && value <= 5)
      ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  }

  function recoverySummary(day = todayKey()) {
    const score = readiness(day);
    const water = entry(day).water;
    return (score === null ? 'Forme non renseignée' : `Forme ressentie : ${number(score)}/5`) +
      (water > 0 ? ` · Eau : ${number(+water)} ml` : '') +
      (entry(day).hours != null ? ` · Sommeil : ${number(+entry(day).hours)} h` : '');
  }

  function daily(root, day) {
    const values = entry(day);
    root.innerHTML = `<div class="card lab">
      <div class="card-head"><h2>Récupération</h2><small>${esc(dateLabel(day))}</small></div>
      <p aria-live="polite" class="lab-summary"></p>
      <div class="lab-row" role="group" aria-label="Eau en millilitres">
        ${[-250, 250, 500].map(amount => `<button type="button" data-water="${amount}">${amount > 0 ? '+' : '−'}${Math.abs(amount)} ml</button>`).join('')}
      </div>
      <details><summary>${readiness(day) === null ? 'Évaluer' : 'Modifier'} ma forme</summary>
        <form><p class="hint">1 = très faible · 5 = excellent. Moyenne de tes quatre réponses.</p>
        ${Object.entries(questions).map(([key, label]) => `<fieldset><legend>${label}</legend><div class="lab-row">
          ${[1,2,3,4,5].map(value => `<label><input type="radio" name="${key}" value="${value}" required ${values[key] === value ? 'checked' : ''}><span>${value}</span></label>`).join('')}
        </div></fieldset>`).join('')}
        <label>Sommeil en heures (facultatif)<input type="number" name="hours" min="0" max="24" step="0.25" value="${esc(values.hours ?? '')}"></label>
        <label>Stress sur 10 (facultatif)<input type="number" name="stress" min="0" max="10" value="${esc(values.stress ?? '')}"></label>
        <label>Douleur sur 10 (facultatif)<input type="number" name="pain" min="0" max="10" value="${esc(values.pain ?? '')}"></label>
        <label>Zone sensible (facultatif)<input name="area" maxlength="60" value="${esc(values.area ?? '')}"></label>
        <button class="btn" type="submit">Enregistrer mon ressenti</button></form>
      </details></div>`;
    function refresh() {
      root.querySelector('.lab-summary').textContent = recoverySummary(day);
      root.querySelector('[data-water="-250"]').disabled = !(entry(day).water > 0);
    }
    refresh();
    root.onclick = event => {
      const amount = event.target.dataset.water;
      if (!amount) return;
      record(day, { water: Math.max(0, (+entry(day).water || 0) + Number(amount)) });
      refresh();
    };
    root.onsubmit = event => {
      event.preventDefault();
      record(day, Object.fromEntries([...new FormData(event.target)].map(([key, value]) =>
        [key, key === 'area' ? value.trim() : value === '' ? null : Number(value)])));
      root.querySelector('details').open = false;
      root.querySelector('summary').textContent = 'Modifier ma forme';
      refresh();
    };
  }

  function training(start, end) {
    const muscles = new Map(), days = new Map();
    for (const workout of S.workouts || []) {
      if (!(workout.date >= start && workout.date <= end)) continue;
      const totals = days.get(workout.date) || { sessions: 0, sets: 0, volume: 0 };
      totals.sessions++;
      for (const exercise of workout.ex || []) {
        const primary = exByName(exercise.name)?.prim;
        const names = primary?.length ? musclesFr(primary) : ['Autres'];
        for (const set of exercise.sets || []) {
          if (!(+set.r > 0)) continue;
          const load = Math.max(0, +set.w || 0) * set.r;
          totals.sets++;
          totals.volume += load;
          for (const name of names) {
            const group = muscles.get(name) || { sets: 0, volume: 0 };
            group.sets++;
            group.volume += load / names.length;
            muscles.set(name, group);
          }
        }
      }
      days.set(workout.date, totals);
    }
    return { days, muscles };
  }

  function rows(start, end, days) {
    const weights = new Map((S.weights || []).map(item => [item.date, +item.kg]));
    const result = [];
    for (let date = start; date <= end; date = addDays(date, 1)) {
      const values = entry(date);
      result.push({ date, weight: weights.get(date), ...days.get(date), score: readiness(date),
        water: values.water, ...Object.fromEntries(Object.keys(measures).map(key => [key, values[key]])) });
    }
    return result;
  }

  function trend(data, length) {
    const points = data.slice(-length).filter(row => Number.isFinite(row.weight));
    const delta = points.length > 1 ? points.at(-1).weight - points[0].weight : null;
    return `<div><small>Poids · ${length} jours</small><strong>${delta === null ? '—' : (delta > 0 ? '+' : '') + number(delta) + ' kg'}</strong>
      <small>${delta === null ? '2 pesées nécessaires' : short(points[0].date) + ' → ' + short(points.at(-1).date)}</small></div>`;
  }

  function chart(data) {
    const points = data.filter(row => Number.isFinite(row[metric]));
    if (!points.length) return '<p class="hint">Aucune donnée sur cette période.</p>';
    const values = points.map(row => row[metric]);
    const low = Math.min(...values), high = Math.max(...values);
    const coords = points.map(row => [10 + 300 * data.indexOf(row) / (range - 1),
      high === low ? 55 : 98 - 86 * (row[metric] - low) / (high - low)]);
    const index = points.length - 1;
    const labels = points.map(row => short(row.date) + ' · ' + number(row[metric]) + ' ' + (units[metric] || 'cm'));
    return `<output aria-live="polite">${labels[index]}</output>
      <svg viewBox="0 0 320 110" aria-hidden="true">
        <path d="M10 12H310M10 55H310M10 98H310" stroke="var(--line)" stroke-dasharray="3 3"/>
        <polyline points="${coords.join(' ')}" fill="none" stroke="currentColor" stroke-width="2"/>
        ${coords.map(([left, top], position) => `<circle cx="${left}" cy="${top}" r="${position === index ? 5 : 3}" data-label="${labels[position]}" fill="currentColor"/>`).join('')}
      </svg><div class="card-head"><small>${short(data[0].date)}</small><small>${short(data.at(-1).date)}</small></div>
      <input type="range" aria-label="Parcourir les relevés" aria-valuetext="${labels[index]}" min="0" max="${index}" value="${index}" ${index ? '' : 'disabled'}>`;
  }

  function analytics(root, day) {
    const stats = training(addDays(day, 1 - range), day);
    const data = rows(addDays(day, 1 - Math.max(30, range)), day, stats.days);
    const totals = [...stats.days.values()];
    const sum = key => totals.reduce((total, item) => total + item[key], 0);
    const groups = [...stats.muscles].sort((first, second) => second[1].sets - first[1].sets);
    root.innerHTML = `<div class="lab-row lab-trends">${trend(data, 7)}${trend(data, 30)}</div>
      <div class="lab-row"><select aria-label="Indicateur">${options(metrics, metric)}</select>
      ${[7,30,90].map(length => `<button type="button" data-range="${length}" aria-pressed="${range === length}">${length} j</button>`).join('')}</div>
      ${chart(data.slice(-range))}
      <h3>Entraînement · ${range} jours</h3>
      <b>${sum('sessions')} séance(s) · ${sum('sets')} séries · ${number(sum('volume'))} kg</b>
      ${groups.map(([name, group]) => `<div class="lab-muscle"><span>${esc(name)}</span><span>${group.sets} sér. · ${number(group.volume)} kg</span>
        <progress max="${groups[0][1].sets}" value="${group.sets}" aria-label="${esc(name)}"></progress></div>`).join('')}
      <p class="hint">Séries par muscle principal. Volume = charge saisie × répétitions, réparti entre muscles principaux.</p>`;
    root.onchange = event => {
      if (event.target.tagName !== 'SELECT') return;
      metric = event.target.value;
      analytics(root, day);
    };
    root.onclick = event => {
      if (event.target.dataset.range) {
        range = +event.target.dataset.range;
        analytics(root, day);
      }
    };
    root.oninput = event => {
      if (event.target.type !== 'range') return;
      const dots = root.querySelectorAll('circle');
      dots.forEach((dot, index) => dot.setAttribute('r', index === +event.target.value ? 5 : 3));
      const label = dots[event.target.value].dataset.label;
      root.querySelector('output').textContent = label;
      event.target.setAttribute('aria-valuetext', label);
    };
  }

  function exportMonth(data, muscles) {
    const columns = { date: 'Date', weight: 'Poids (kg)', ...measures, sessions: 'Séances', sets: 'Séries',
      volume: 'Volume (kg)', water: 'Eau (ml)', score: 'Forme /5' };
    const lines = [Object.values(columns).map(label => Object.values(measures).includes(label) ? label + ' (cm)' : label),
      ...data.map(row => Object.keys(columns).map(key => key === 'date' || Number.isFinite(row[key]) ? row[key] : '')),
      [], ['Muscle principal', 'Séries', 'Volume réparti (kg)'],
      ...Array.from(muscles, ([name, group]) => [name, group.sets, group.volume])];
    const csv = lines.map(line => line.map(value => typeof value === 'number'
      ? String(Math.round(value * 100) / 100).replace('.', ',') : `"${String(value).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    link.download = 'bilan-' + month + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }

  function calendar(root) {
    const start = month + '-01';
    const next = addDays(start, 32).slice(0, 7) + '-01';
    const end = addDays(next, -1);
    const stats = training(start, end);
    const data = rows(start, end, stats.days);
    const offset = (parseKey(start).getDay() + 6) % 7;
    const active = data.find(row => row.date === focusDay);
    const details = active.sessions ? [active.sessions + ' séance(s)', active.sets + ' séries'] : [];
    for (const [key, label] of Object.entries(metrics)) {
      if (Number.isFinite(active[key])) details.push(label + ' : ' + number(active[key]) + ' ' + (units[key] || 'cm'));
    }
    root.innerHTML = `<div class="card-head"><button data-shift="-1" aria-label="Mois précédent">‹</button>
      <h2>${parseKey(start).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h2>
      <button data-shift="1" aria-label="Mois suivant" ${month >= todayKey().slice(0,7) ? 'disabled' : ''}>›</button></div>
      <div class="lab-grid">${[...'LMMJVSD'].map(letter => '<small>' + letter + '</small>').join('')}
      ${data.map((row, index) => `<button ${index ? '' : 'style="grid-column:' + (offset + 1) + '"'} data-date="${row.date}"
        aria-label="${short(row.date)}${row.sessions ? ', séance' : ''}" aria-pressed="${row === active}" class="${row.sessions ? 'lab-trained' : ''}">${index + 1}</button>`).join('')}</div>
      <small>Point turquoise : séance enregistrée</small>
      <p aria-live="polite">${short(focusDay)} · ${details.join(' · ') || 'Aucun relevé'}</p>
      <button class="btn" data-export>Exporter le bilan mensuel (CSV)</button>`;
    root.onclick = event => {
      const action = event.target.dataset;
      if ('export' in action) return exportMonth(data, stats.muscles);
      if (action.shift) {
        month = (action.shift === '1' ? next : addDays(start, -1)).slice(0,7);
        focusDay = month + '-01';
      } else if (action.date) focusDay = action.date;
      else return;
      calendar(root);
    };
  }

  async function photos(root) {
    if (!root.open) {
      root.lastElementChild.replaceChildren();
      return;
    }
    const box = root.lastElementChild;
    box.textContent = 'Chargement…';
    try {
      const pictures = (await idbAll('photos')).filter(photo => /^data:image\/(jpeg|png|webp);base64,/i.test(photo.img))
        .sort((first, second) => first.date.localeCompare(second.date));
      if (!root.open || !root.isConnected) return;
      const poses = Object.entries(POSES).filter(([key]) => new Set(pictures.filter(photo => photo.pose === key).map(photo => photo.date)).size > 1);
      if (!poses.length) {
        box.textContent = 'Ajoute deux photos de même pose à des dates différentes dans ton suivi physique.';
        return;
      }
      box.innerHTML = `<select aria-label="Pose">${options(Object.fromEntries(poses))}</select>
        <div class="lab-row"><label>Avant<select></select></label><label>Après<select></select></label></div>
        <div class="lab-photo"><img alt="Après"><img alt="Avant"></div>
        <input type="range" min="0" max="100" value="50" aria-label="Part de la photo avant">`;
      const [pose, before, after] = box.querySelectorAll('select');
      const [recent, old] = box.querySelectorAll('img');
      function compare() {
        const list = pictures.filter(photo => photo.pose === pose.value);
        const choices = photos => Object.fromEntries(photos.map(photo => [photo.date, parseKey(photo.date).toLocaleDateString('fr-FR')]));
        before.innerHTML = options(choices(list.slice(0,-1)), before.value);
        after.innerHTML = options(choices(list.filter(photo => photo.date > before.value)), after.value > before.value ? after.value : list.at(-1).date);
        old.src = list.find(photo => photo.date === before.value).img;
        recent.src = list.find(photo => photo.date === after.value).img;
      }
      pose.onchange = before.onchange = after.onchange = compare;
      box.querySelector('input').oninput = event => box.style.setProperty('--split', event.target.value + '%');
      box.style.setProperty('--split', '50%');
      compare();
    } catch {
      box.textContent = 'Photos indisponibles sur cet appareil.';
    }
  }

  function renderInsights() {
    const day = curDate || todayKey();
    const today = document.getElementById('dailyLab');
    if (today) daily(today, day);
    const root = document.getElementById('progressLab');
    if (!root?.closest('.view.active')) return;
    if (selected !== day) {
      selected = focusDay = day;
      month = day.slice(0,7);
    }
    root.innerHTML = `<div class="card lab"><div class="card-head"><h2>Mes tendances</h2><small>Au ${short(day)}</small></div>
      <div class="lab-data"></div>
      <details><summary>Mensurations · ${short(day)}</summary>
        <form><p class="hint">En centimètres. Efface une valeur pour la retirer.</p>
        <div class="lab-fields">${Object.entries(measures).map(([key, label]) => `<label>${label}<input type="number" inputmode="decimal" min="1" max="350" step="0.1" name="${key}" value="${esc(entry(day)[key])}"></label>`).join('')}</div>
        <button class="btn">Enregistrer les mesures</button></form>
      </details><p role="status"></p></div>
      <div class="card lab lab-month"></div>
      <details class="card lab"><summary>Photos · avant / après</summary><div></div></details>`;
    const graph = root.querySelector('.lab-data');
    const agenda = root.querySelector('.lab-month');
    analytics(graph, day);
    calendar(agenda);
    root.querySelector('details.card').ontoggle = event => photos(event.target);
    root.querySelector('form').onsubmit = event => {
      event.preventDefault();
      const patch = {};
      for (const [key, value] of new FormData(event.target)) {
        patch[key] = value ? Number(value) : null;
        if (patch[key] !== entry(day)[key] && value) metric = key;
      }
      record(day, patch);
      analytics(graph, day);
      calendar(agenda);
      root.querySelector('details').open = false;
      root.querySelector('[role=status]').textContent = 'Mensurations enregistrées.';
    };
  }

  Object.assign(window, { renderInsights, recoverySummary });
})();
