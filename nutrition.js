(() => {
  'use strict';

  const nutrients = {
    fiber: 'Fibres', sugars: 'Sucres', salt: 'Sel', calcium: 'Calcium', iron: 'Fer', potassium: 'Potassium'
  };
  const unit = key => ['fiber', 'sugars', 'salt'].includes(key) ? 'g' : 'mg';
  const valid = value => Number.isFinite(value) && value >= 0;
  const number = value => Number(value.toFixed(2)).toLocaleString('fr-FR');
  const money = value => value.toFixed(2).replace('.', ',') + ' CHF';
  const macros = ['kcal', 'p', 'g', 'l'];
  const macroLine = item => `${Math.round(item.kcal)} kcal · P ${number(item.p)} · G ${number(item.g)} · L ${number(item.l)} g`;

  function nutritionFromOFF(values, factor = 1) {
    const result = {};
    if (!valid(factor)) return result;
    for (const key of Object.keys(nutrients)) {
      const raw = values?.[key + '_100g'];
      if (raw != null && String(raw).trim() && valid(+raw)) {
        result[key] = +raw * factor * (unit(key) === 'mg' ? 1000 : 1);
      }
    }
    return result;
  }

  function ingredient(name, price, fiber, sugars, salt, calcium, iron, potassium) {
    const base = BASE_FOODS.find(food => food.name === name);
    return { ...base, name, price, micro: { fiber, sugars, salt, calcium, iron, potassium } };
  }
  const foods = {
    rice: ingredient('Riz blanc cru', 3, 1.3, 0.1, 0.01, 28, 0.8, 115),
    chicken: ingredient('Blanc de poulet cru', 24, 0, 0, 0.12, 5, 0.4, 334),
    broccoli: ingredient('Brocoli cuit', 5, 3.3, 1.4, 0.1, 40, 0.7, 293),
    salmon: ingredient('Saumon cru', 36, 0, 0, 0.15, 9, 0.3, 363),
    lentils: ingredient('Lentilles cuites', 5, 7.9, 1.8, 0.01, 19, 3.3, 369),
    pasta: ingredient('Pâtes crues', 3, 3.2, 2.7, 0.02, 21, 1.3, 223),
    sauce: ingredient('Sauce tomate', 4, 1.5, 4, 0.8, 14, 0.8, 330),
    tuna: ingredient('Thon au naturel (égoutté)', 19, 0, 0, 1, 11, 1.3, 237),
    oats: ingredient('Flocons d’avoine', 3, 10, 1, 0.01, 54, 4.7, 429),
    skyr: ingredient('Skyr nature', 7, 0, 4, 0.1, 120, 0.1, 150),
    banana: ingredient('Banane', 3, 2.6, 12, 0, 5, 0.3, 358),
    almonds: ingredient('Amandes', 21, 12.5, 4.4, 0.01, 269, 3.7, 733),
    bread: ingredient('Pain complet', 6, 7, 4, 1.1, 107, 2.5, 248),
    peanut: ingredient('Beurre de cacahuète', 12, 6, 9, 0.5, 43, 1.9, 649)
  };
  const meals = [
    ['Poulet grillé, riz & brocoli', { chicken: 150, rice: 80, broccoli: 150 }],
    ['Saumon au four & lentilles', { salmon: 130, lentils: 160, broccoli: 100 }],
    ['Pâtes au thon et à la tomate', { pasta: 90, tuna: 100, sauce: 120 }],
    ['Riz aux lentilles mijotées', { lentils: 180, rice: 65, sauce: 120 }],
    ['Porridge banane & amandes', { oats: 60, banana: 100, almonds: 20 }],
    ['Skyr à la banane', { skyr: 200, banana: 80 }],
    ['Tartines cacahuète & banane', { bread: 70, peanut: 25, banana: 60 }],
    ['Poulet grillé aux brocolis', { chicken: 120, broccoli: 160 }]
  ].map(([name, parts], id) => ({ name, parts, id }));
  const yields = { rice: 2.7, pasta: 2.4, chicken: 0.75, salmon: 0.8 };
  const data = () => S.plus.nutrition ||= {};
  const portionOK = value => Number.isFinite(value) && value >= 0.25 && value <= 4;
  const price = key => valid(data().prices?.[key]) ? data().prices[key] : foods[key].price;

  function portion(meal, size) {
    const result = { name: meal.name, micro: {}, cost: 0, parts: [] };
    for (const [key, grams] of Object.entries(meal.parts)) {
      const food = foods[key], weight = grams * size;
      result.parts.push(`${food.name} ${number(weight)} g`);
      result.cost += price(key) * weight / 1000;
      for (const macro of macros) result[macro] = (result[macro] || 0) + food[macro] * weight / 100;
      for (const [nutrient, value] of Object.entries(food.micro)) {
        result.micro[nutrient] = (result.micro[nutrient] || 0) + value * weight / 100;
      }
    }
    return result;
  }

  function rank(left) {
    const goals = macros.filter(key => S.goals[key] > 0);
    return meals.map(meal => {
      const base = portion(meal, 1);
      let best = { score: Infinity };
      for (let step = 5; step <= 40; step++) {
        const size = step / 20;
        const score = goals.reduce((sum, key) => {
          const delta = (base[key] * size - left[key]) / Math.max(left[key], S.goals[key] * 0.15);
          return sum + delta ** 2 * (delta > 0 ? 2 : 1) * (key === 'kcal' ? 2 : 1);
        }, 0);
        if (score < best.score) best = { meal, size, score };
      }
      return best;
    }).sort((first, second) => first.score - second.score);
  }

  function intake(day) {
    const rows = entries(day);
    const stats = {};
    for (const key of Object.keys(nutrients)) {
      const values = rows.map(entry => {
        if (valid(entry.micro?.[key])) return entry.micro[key];
        const grams = /^(\d+(?:[.,]\d+)?) g$/.exec(entry.qty);
        const food = grams && Object.values(foods).find(item => item.name === entry.name);
        if (food) return food.micro[key] * Number(grams[1].replace(',', '.')) / 100;
      }).filter(valid);
      const amount = values.reduce((sum, value) => sum + value, 0);
      stats[key] = { count: values.length, value: values.length ? number(amount) + ' ' + unit(key) : '—' };
    }
    return stats;
  }

  function nutritionSummary(day = curDate) {
    const stats = intake(day), count = entries(day).length;
    return Object.entries(nutrients).map(([key, label]) =>
      `${label} : ${stats[key].value} (${stats[key].count}/${count})`).join(' · ');
  }

  let tab = 0, selectedDay, lastDate, foodKey = 'rice', raw = 100;
  const button = (action, label, primary = false) =>
    `<button type="button" class="btn small${primary ? '' : ' ghost'}" data-nl="${action}">${label}</button>`;
  const options = (items, selected) => items.map(([value, label]) =>
    `<option value="${value}" ${value === selected ? 'selected' : ''}>${esc(label)}</option>`).join('');
  const field = (key, label, value, min = 0, max = 10000) =>
    `<label>${label}<input type="number" inputmode="decimal" step="any" min="${min}" max="${max}" required data-field="${key}" value="${value}"></label>`;

  function suggestions() {
    const left = remainingToday();
    if (!macros.some(key => left[key] > 0) || (S.goals.kcal > 0 && !left.kcal)) {
      return '<p>Objectif atteint. Retrouve tous les repas dans la semaine.</p>';
    }
    const count = S.plus.level === 'beginner' ? 2 : 3;
    return `<p class="hint">À compléter · ${macroLine(left)}</p>
      <p>Meilleurs choix selon les écarts aux objectifs, avec priorité aux calories et pénalité en cas de dépassement.</p>
      <div class="nl-grid">${rank(left).slice(0, count).map(({ meal, size }, index) => {
        const item = portion(meal, size);
        const excess = macros.filter(key => S.goals[key] > 0 && item[key] - left[key] >= 0.1)
          .map(key => `+${number(item[key] - left[key])} ${key === 'kcal' ? key : key.toUpperCase() + ' (g)'}`);
        return `<article><small>N° ${index + 1} · ${portionLabel(size)} · ≈ ${money(item.cost)}</small>
          <h3>${meal.name}</h3><strong>${macroLine(item)}</strong>
          <p>${item.parts.join(' · ')}</p>${excess.length ? `<p class="nl-over">Au-delà : ${excess.join(' · ')}</p>` : ''}
          <div class="nl-row">${button('log:' + meal.id + ':' + size, '+ Journal', true)}
          ${button('plan:' + meal.id + ':' + size, 'Planifier')}</div></article>`;
      }).join('')}</div>`;
  }

  function plans(day) {
    const list = data().plans?.[day];
    return Array.isArray(list) ? list.filter(row => row && Number.isInteger(row.id) && meals[row.id] && portionOK(row.size)) : [];
  }

  function week() {
    const start = weekStart(curDate);
    const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));
    const basket = {};
    for (const day of days) {
      for (const row of plans(day)) {
        for (const [key, grams] of Object.entries(meals[row.id].parts)) {
          basket[key] = (basket[key] || 0) + grams * row.size;
        }
      }
    }
    const cost = Object.entries(basket).reduce((sum, [key, grams]) => sum + price(key) * grams / 1000, 0);
    const budget = valid(data().budget) ? data().budget : 80;
    return `<div class="nl-week"><div>
      <label>Jour à planifier<select data-field="day">${options(days.map(day =>
        [day, dateLabel(day) + ' · ' + plans(day).length + ' repas']), selectedDay)}</select></label>
      <form data-plan><label>Repas<select name="meal">${options(meals.map(meal => [meal.id, meal.name]), 0)}</select></label>
      <div class="nl-row">${field('size', 'Portions', 1, 0.25, 4)}<button class="btn small">Planifier</button></div></form>
      ${days.map(day => plans(day).map(({ id, size }, index) => `<article><small>${esc(dateLabel(day))} · ${portionLabel(size)}</small>
        <h3>${meals[id].name}</h3><p>${portion(meals[id], size).parts.join(' · ')}</p>
        <div class="nl-row">${day === curDate ? button('log:' + id + ':' + size, '+ Journal', true) : ''}
        ${button('remove:' + day + ':' + index, 'Retirer')}</div></article>`).join('')).join('')}
      <p class="hint">Le bouton Journal apparaît pour la date affichée dans Aujourd’hui.</p></div>
      <div><h3>Courses de la semaine</h3>
      ${field('budget', 'Budget hebdomadaire (CHF)', budget)}
      <p class="${cost > budget ? 'nl-over' : ''}"><b>≈ ${money(cost)}</b> · ${cost > budget ? 'Dépassement' : 'Disponible'} : ${money(Math.abs(budget - cost))}</p>
      <p class="hint">Prix indicatifs modifiables au kilo, pour les poids indiqués. Hors conditionnement.</p>
      ${Object.entries(basket).map(([key, grams]) => `<div class="nl-buy">
        <label><input type="checkbox" data-check="${key}" data-grams="${grams}" ${data().checked?.[start]?.[key] === grams ? 'checked' : ''}>
        <span>${foods[key].name}<br><small>${number(grams)} g · ${money(price(key) * grams / 1000)}</small></span></label>
        ${field('price:' + key, 'CHF/kg', price(key))}</div>`).join('') || 'Planifie un repas pour générer ta liste.'}</div></div>`;
  }

  function tracking() {
    const stats = intake(curDate);
    return `<div class="nl-grid">${Object.entries(nutrients).map(([key, label]) =>
      `<article>${label}<h3>${stats[key].value}</h3><small>${stats[key].count}/${entries().length} entrées</small></article>`).join('')}</div>
      <p class="hint">Sommes partielles, selon les données disponibles. Estimations pour les repas proposés et certains aliments de base pesés. — : donnée absente.</p>`;
  }

  function conversion() {
    const ratio = data().ratios?.[foodKey];
    const factor = valid(ratio) && ratio >= 0.01 && ratio <= 10 ? ratio : yields[foodKey];
    return `<label>Aliment<select data-field="food">${options(Object.keys(yields).map(key =>
      [key, foods[key].name]), foodKey)}</select></label>
      <div class="nl-grid">${field('raw', 'Cru (g)', +raw.toFixed(2), 0, 100000)}
      ${field('ratio', 'Ratio cuit / cru', factor, 0.01, 10)}
      ${field('cooked', 'Cuit (g)', +(raw * factor).toFixed(2), 0, 1000000)}</div>
      <p class="hint">Modifie l’un des deux poids. Ratio indicatif, enregistré par aliment. Pour le mesurer, divise le poids cuit par le poids cru.</p>`;
  }

  function change(event) {
    const input = event.target, key = input.dataset.field;
    if (input.dataset.check) {
      const start = weekStart(curDate);
      const checks = (data().checked ||= {})[start] ||= {};
      const food = input.dataset.check;
      checks[food] = input.checked ? Number(input.dataset.grams) : null;
      save();
      return;
    }
    if (!key || key === 'size' || !input.reportValidity()) return;
    if (key === 'day') selectedDay = input.value;
    else if (key === 'food') foodKey = input.value;
    else if (key === 'raw' || key === 'cooked') return;
    else {
      if (key === 'ratio') (data().ratios ||= {})[foodKey] = input.valueAsNumber;
      else if (key === 'budget') data().budget = input.valueAsNumber;
      else if (key.startsWith('price:')) (data().prices ||= {})[key.slice(6)] = input.valueAsNumber;
      save();
    }
    if (key !== 'day' && key !== 'ratio') renderNutrition();
  }

  function convert(event) {
    const input = event.target, key = input.dataset.field;
    if (!['raw', 'ratio', 'cooked'].includes(key) || !input.validity.valid) return;
    const get = name => event.currentTarget.querySelector('[data-field="' + name + '"]');
    const factor = get('ratio').valueAsNumber;
    if (!get('ratio').validity.valid) return;
    if (key === 'cooked') {
      raw = input.valueAsNumber / factor;
      get('raw').value = +raw.toFixed(2);
    } else {
      if (key === 'raw') raw = input.valueAsNumber;
      get('cooked').value = +(raw * factor).toFixed(2);
    }
  }

  function plan(id, size) {
    if (!meals[id] || !portionOK(size)) return;
    (data().plans ||= {})[selectedDay] = [...plans(selectedDay), { id, size }];
    tab = 1;
    save();
    renderNutrition();
    toast('Repas prévu · ' + dateLabel(selectedDay));
  }

  function click(event) {
    const action = event.target.closest('[data-nl]')?.dataset.nl;
    if (!action) return;
    const [command, key, value] = action.split(':');
    if (command === 'tab') tab = Number(key);
    if (command === 'remove') {
      data().plans[key] = plans(key).filter((row, index) => index !== +value);
      save();
    }
    if (command === 'plan') {
      selectedDay = curDate;
      return plan(+key, +value);
    }
    if (command === 'log') {
      const item = portion(meals[key], +value);
      const entry = addEntry(item, portionLabel(+value));
      if (entry && !entry.micro) {
        entry.micro = item.micro;
        save();
      }
    }
    renderNutrition();
  }

  function renderNutrition() {
    const today = document.getElementById('view-today');
    let root = document.getElementById('nutritionLab');
    if (!root && today) {
      root = document.createElement('div');
      root.id = 'nutritionLab';
      today.append(root);
    }
    if (!root) return;
    if (lastDate !== curDate) selectedDay = lastDate = curDate;
    root.classList.add('card');
    root.innerHTML = `<h2>Atelier nutrition</h2><div class="nl-tabs">
      ${['Compléter', 'Semaine', 'Apports', 'Cru / cuit'].map((label, index) =>
        `<button type="button" data-nl="tab:${index}" aria-pressed="${tab === index}">${label}</button>`).join('')}</div>
      ${[suggestions, week, tracking, conversion][tab]()}`;
    root.onclick = click;
    root.onchange = change;
    root.oninput = convert;
    root.onsubmit = event => {
      event.preventDefault();
      plan(+event.target.elements.meal.value, +event.target.querySelector('[data-field="size"]').value);
    };
  }

  Object.assign(window, { renderNutrition, nutritionSummary, nutritionFromOFF });
})();
