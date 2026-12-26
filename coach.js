(() => {
  'use strict';

  const actions = [
    ['Ma prochaine séance', 'Prépare ma prochaine séance de musculation. Demande mon matériel et mon temps disponible, puis détaille échauffement, séries, répétitions et pauses.'],
    ['Plan sur 7 jours', 'Organise mes sept prochains jours autour de mes disponibilités. Alterne séances et récupération et prévois une option si je manque une séance.'],
    ['Technique', 'Demande quel exercice je souhaite améliorer. Explique le placement, le mouvement, trois erreurs courantes et une variante plus simple.'],
    ['Passer un palier', 'Demande mes dernières séries et mon ressenti avant de proposer une progression graduelle sur deux semaines, avec des critères pour alléger.'],
    ['Idées de repas', 'Propose deux repas faciles adaptés à mon objectif. Vérifie mes préférences et allergies avant de donner ingrédients et préparation.'],
    ['Liste de courses', 'Demande mon budget et mes contraintes alimentaires, puis prépare trois jours de menus et une liste de courses par rayon avec quantités.'],
    ['Récupération', 'Interroge-moi sur mon sommeil, ma fatigue et mes éventuelles douleurs. Propose une routine de récupération simple sans poser de diagnostic.'],
    ['Bilan de la semaine', 'Analyse ma régularité cette semaine. Distingue les données absentes des jours de repos. Donne un point fort et une priorité réaliste pour la semaine prochaine.']
  ];
  const levels = { beginner: 'débutant', regular: 'régulier', advanced: 'avancé' };
  const validDay = (day, today) => /^\d{4}-\d{2}-\d{2}$/.test(day) && day <= today && keyOf(parseKey(day)) === day;

  function progress(today) {
    const training = workoutDays().filter(day => validDay(day, today));
    const meals = Object.keys(S.log || {}).filter(day => validDay(day, today) && Array.isArray(S.log[day]) && S.log[day].length);
    const start = weekStart(today);
    const since = days => days.filter(day => day >= start).length;
    const xp = training.length * 30 + meals.length * 10;
    return { training, meals, xp, start, sessions: since(training), logged: since(meals) };
  }

  async function copy(field, status) {
    try {
      await navigator.clipboard.writeText(field.value);
      status.textContent = 'Texte copié.';
    } catch {
      field.focus();
      field.select();
      status.textContent = 'Copie manuellement le texte sélectionné.';
    }
  }

  function preview(index) {
    const [title, task] = actions[index];
    const today = todayKey();
    const stats = progress(today);
    const level = Object.hasOwn(levels, S.plus.level) ? levels[S.plus.level] : levels.beginner;
    const context = [`Niveau : ${level}. Depuis lundi : ${stats.sessions} jour(s) de musculation et ${stats.logged} jour(s) avec repas notés.`];
    if ([0, 1, 2, 3, 6, 7].includes(index)) {
      const last = stats.training.at(-1);
      if (last) context.push(`Dernière séance enregistrée : il y a ${daysBetween(last, today)} jour(s).`);
    }
    if ([4, 5, 7].includes(index) && entries(today).length) {
      const intake = totals(today);
      context.push(`Aujourd’hui, apports notés : ${r0(intake.kcal)} kcal, ${r0(intake.p)} g de protéines, ${r0(intake.g)} g de glucides et ${r0(intake.l)} g de lipides.`);
      if (window.nutritionSummary) context.push(window.nutritionSummary(today));
    }
    if ([6, 7].includes(index) && window.recoverySummary) context.push(window.recoverySummary(today));
    openSheet(`<div id="ckPreview"><h3>${title}</h3>
      <p class="hint">Aperçu modifiable. Seul le texte que tu colles dans la conversation est transmis. Retire toute information sensible.</p>
      <button class="btn ghost small" id="ckContext">Ajouter mon niveau et mes chiffres</button>
      <textarea id="ckText" aria-label="Demande à copier" rows="8"></textarea>
      <button class="btn block" id="ckCopy">Copier la demande</button>
      <p role="status" class="hint" id="ckStatus">Puis ouvre un assistant et colle le texte.</p>
      <div class="ck-grid"><a class="btn ghost" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT ↗</a>
      <a class="btn ghost" href="https://grok.com/" target="_blank" rel="noopener noreferrer">Grok ↗</a></div>
      <button class="btn block ghost" data-close>Fermer</button></div>`);
    const field = $('#ckText');
    field.value = `Réponds en français comme un coach sportif. ${task} Pose les questions nécessaires sans inventer de données.\nMon objectif : `;
    $('#ckContext').onclick = event => {
      field.value = context.join('\n') + '\n\n' + field.value;
      field.scrollTop = 0;
      event.currentTarget.disabled = true;
      $('#ckStatus').textContent = 'Vérifie tes chiffres avant de copier.';
    };
    $('#ckCopy').onclick = () => copy(field, $('#ckStatus'));
  }

  function meter(label, count, target) {
    return `<div class="ck-count"><span>${label}</span><strong>${count} / ${target}${count >= target ? ' ✓' : ''}</strong></div>
      <progress aria-label="${label}" max="${target}" value="${Math.min(count, target)}"></progress>`;
  }

  function monthCard(stats, month) {
    const count = days => days.filter(day => day.startsWith(month)).length;
    const label = parseKey(month + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    return `<h3>${label}</h3>${meter('Entraînement · jours', count(stats.training), 8)}
      ${meter('Journal alimentaire · jours', count(stats.meals), 16)}`;
  }

  const score = value => Number.isInteger(value) && value >= 0 && value <= 7;
  const shortDate = day => parseKey(day).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

  function duo(start) {
    const result = S.plus.coach?.duo?.[start];
    const saved = score(result?.mine) && score(result?.friend);
    const period = `du ${shortDate(start)} au ${shortDate(addDays(start, 6))}`;
    const summary = saved ? `Moi : ${result.mine}/7 · Ami : ${result.friend}/7. ${Math.min(result.mine, result.friend) >= 4 ? 'Défi réussi !' : 'Défi en cours'}` : '';
    const message = `Défi en duo ${period} : chacun vise 4 jours de marche ou de mobilité, à son rythme. Un point par jour. ${summary || 'On compare nos scores dimanche ?'}`;
    return `<h2>Défi en duo</h2><p class="hint">${message}</p>
      <button type="button" class="btn ghost block" data-invite>Partager ${saved ? 'le résultat' : 'l’invitation'}</button>
      <textarea aria-label="Message à copier" readonly hidden>${message}</textarea>
      <p class="hint">Saisie manuelle, sans connexion entre comptes.</p>
      <form class="ck-grid" data-week="${start}">
        <label>Moi · jours<input type="number" name="mine" min="0" max="7" required value="${saved ? result.mine : ''}"></label>
        <label>Mon ami · jours<input type="number" name="friend" min="0" max="7" required value="${saved ? result.friend : ''}"></label>
        <button class="btn">Enregistrer les scores</button>
      </form><div class="hint" role="status"></div>`;
  }

  async function share(section) {
    const field = $('textarea', section);
    if (navigator.share) {
      try {
        await navigator.share({ text: field.value });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    field.hidden = false;
    await copy(field, $('[role="status"]', section));
  }

  function renderCoach() {
    const view = $('#view-coach');
    if (!view) return;
    let root = $('#coachLab', view);
    if (!root) {
      root = document.createElement('div');
      root.id = 'coachLab';
      view.append(root);
    }
    const today = todayKey();
    const stats = progress(today);
    const badges = [
      ['Déclic', stats.training.length, 1],
      ['Assiduité', stats.training.length, 10],
      ['Journal', stats.meals.length, 14]
    ];
    const month = today.slice(0, 7);
    root.innerHTML = `<section class="card">
      <h2>Que veux-tu travailler ?</h2>
      <p class="hint">Prépare ta demande pour ChatGPT ou Grok. Aucun envoi automatique.</p>
      <div class="ck-grid">${actions.map(([title], index) => `<button type="button" class="btn ghost" data-prompt="${index}">${title}</button>`).join('')}</div>
      </section>
      <section class="card ck-rank"><div class="card-head"><h2>Niveau ${1 + Math.floor(stats.xp / 200)}</h2><strong>${stats.xp} XP</strong></div>
      <progress aria-label="Progression du niveau" value="${stats.xp % 200}" max="200"></progress>
      <p class="hint">Encore ${200 - stats.xp % 200} XP avant le prochain niveau. Par jour : +30 XP si tu t’entraînes, +10 XP si tu notes un repas.</p>
      <h3>Badges</h3><div class="ck-badges">${badges.map(([name, count, target]) =>
        `<div class="${count >= target ? 'ck-earned' : ''}"><b>${count >= target ? '✓ ' : ''}${name}</b>${target} j · ${name === 'Journal' ? 'repas' : 'sport'}</div>`).join('')}</div></section>
      <section class="card"><h2>Défis de la semaine</h2><p class="hint">Depuis le ${shortDate(stats.start)} · jours distincts</p>
      ${meter('Musculation', stats.sessions, S.plus.level === 'beginner' ? 2 : 3)}
      ${meter('Repas notés', stats.logged, 5)}</section>
      <section class="card" id="ckDuo">${duo(stats.start)}</section>
      <section class="card"><h2>Réussites mensuelles</h2>${monthCard(stats, month)}
      <details><summary>Mois précédent</summary>${monthCard(stats, addDays(month + '-01', -1).slice(0, 7))}</details></section>`;

    root.onclick = event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-prompt')) preview(Number(button.dataset.prompt));
      if (button.hasAttribute('data-invite')) share($('#ckDuo', root));
    };
    root.onsubmit = event => {
      event.preventDefault();
      const form = event.target;
      const mine = form.elements.mine.valueAsNumber;
      const friend = form.elements.friend.valueAsNumber;
      if (!score(mine) || !score(friend)) return;
      const week = form.dataset.week;
      if (!validDay(week, todayKey()) || weekStart(week) !== week) return;
      const coach = S.plus.coach ||= {};
      (coach.duo ||= {})[week] = { mine, friend };
      save();
      const section = $('#ckDuo', root);
      section.innerHTML = duo(week);
      $('[role="status"]', section).textContent = 'Scores enregistrés.';
    };
  }

  window.renderCoach = renderCoach;
})();
