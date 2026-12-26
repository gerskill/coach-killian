(() => {
  'use strict';

  const actions = [
    ['Ma prochaine séance', 'Aide-moi à préparer ma séance full body fixe. Je garde les mêmes mouvements pendant six semaines, un jour sur deux, en 90 minutes maximum, échauffement et pauses compris. Respecte la séance polyarticulaire prévue et ses pauses de 90 secondes entre séries. Matériel disponible : banc, haltères, barre de traction, barres de dips et élastique de résistance inconnue.'],
    ['Plan sur 7 jours', 'Organise mes sept prochains jours avec la même séance full body un jour sur deux. Préserve au moins un jour de repos entre deux séances, y compris après un report.'],
    ['Technique', 'Demande quel exercice je souhaite améliorer. Explique le placement, le mouvement, trois erreurs courantes et une variante plus simple.'],
    ['Passer un palier', 'Demande mes dernières séries et mon ressenti avant de proposer une progression graduelle sur deux semaines, avec des critères pour alléger.'],
    ['Idées de repas', 'Propose deux repas faciles adaptés à mon objectif. Vérifie mes préférences et allergies avant de donner ingrédients et préparation.'],
    ['Liste de courses', 'Demande mon budget et mes contraintes alimentaires, puis prépare trois jours de menus et une liste de courses par rayon avec quantités.'],
    ['Récupération', 'Interroge-moi sur mon sommeil, ma fatigue et mes éventuelles douleurs. Propose une routine de récupération simple sans poser de diagnostic.'],
    ['Bilan de la semaine', 'Analyse ma régularité cette semaine. Distingue les données absentes des jours de repos. Donne un point fort et une priorité réaliste pour la semaine prochaine.'],
    ['Bilan personnel', 'Aide-moi à faire le point sur mon humeur, mon sommeil, mes priorités, mon entraînement et mes habitudes. Pose une question à la fois, propose une action réaliste aujourd’hui et ne pose pas de diagnostic.'],
    ['Organiser ma journée', 'Demande mes contraintes et mon énergie du jour. Propose trois priorités au maximum et du temps pour souffler.']
  ];
  const privateAction = ['Arrêt tabac et cannabis', 'Aide-moi à traverser une envie de fumer sans jugement. Demande ce qui déclenche l’envie et propose une action simple maintenant. Encourage un accompagnement professionnel si nécessaire, sans prescrire de traitement.'];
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
    const [title, task] = index === 'private' ? privateAction : actions[index];
    const today = todayKey();
    const stats = progress(today);
    const level = Object.hasOwn(levels, S.plus.level) ? levels[S.plus.level] : levels.beginner;
    const context = [`Niveau : ${level}. Depuis lundi : ${stats.sessions} jour(s) de musculation et ${stats.logged} jour(s) avec repas notés.`];
    if ((index === 0 || index === 1) && window.FullBody) {
      const plan = window.FullBody.schedule(today);
      context.push('Cycle full body, semaine ' + plan.week + '/6. ' + (plan.review ? 'Bilan du cycle à faire.' : 'Prochaine séance : ' + plan.next) +
        ' Exercices : ' + plan.items.map(item => item.name + ' ' + item.sets + ' × ' + item.reps).join(', ') + '.');
    }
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
    openSheet(`<div id="ckPreview"${index === 'private' ? ' data-private-preview' : ''}><h3>${title}</h3>
      <p class="hint">Aperçu modifiable. Seul le texte que tu colles dans la conversation est transmis. Retire toute information sensible.</p>
      <button class="btn ghost small" id="ckContext">Ajouter mon niveau et mes chiffres</button>
      <textarea id="ckText" aria-label="Demande à copier" rows="8"></textarea>
      <button class="btn block" id="ckCopy">Copier la demande</button>
      <p role="status" class="hint" id="ckStatus">Puis ouvre un assistant et colle le texte.</p>
      <div class="ck-grid"><a class="btn ghost" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT ↗</a>
      <a class="btn ghost" href="https://grok.com/" target="_blank" rel="noopener noreferrer">Grok ↗</a></div>
      <button class="btn block ghost" data-close>Fermer</button></div>`);
    const field = $('#ckText');
    field.value = `Réponds en français comme ${index === 'private' || index >= 8 ? 'un assistant personnel bienveillant, sans remplacer un professionnel de santé' : 'un coach sportif'}. ${task} Pose les questions nécessaires sans inventer de données.\nMon objectif : `;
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


  // Données sensibles de bien-être : stockage local séparé (pas dans S / localDocs).
  const PERSONAL_KEY = 'coachKillian.personal.v1';
  const smokeValues = ['unknown', 'none', 'yes'];
  const validScore = (value, min, max) => value === '' || (/^\d+$/.test(String(value)) && Number(value) >= min && Number(value) <= max);
  const validCheckin = row => row && smokeValues.includes(row.tobacco) && smokeValues.includes(row.cannabis)
    && validScore(row.mood, 1, 5) && validScore(row.craving, 0, 10);
  function readPersonal(today) {
    try {
      const raw = JSON.parse(localStorage.getItem(PERSONAL_KEY) || '{}');
      return Object.fromEntries(Object.entries(raw || {}).filter(([day, row]) => validDay(day, today) && validCheckin(row)));
    } catch { return {}; }
  }
  const selectOptions = (options, value) => options.map(([id, label]) =>
    '<option value="' + id + '"' + (String(value) === String(id) ? ' selected' : '') + '>' + label + '</option>').join('');
  const smokeOptions = [['unknown', 'Non renseigné'], ['none', 'Aucun'], ['yes', 'J’ai fumé']];
  const smokeLabel = value => value === 'none' ? 'Aucun' : value === 'yes' ? 'Fumé' : '—';
  const scaleOptions = (min, max) => [['', 'Non renseigné'], ...Array.from({length: max - min + 1}, (_, i) => [String(i + min), String(i + min)])];
  const emptyDay = { tobacco: 'unknown', cannabis: 'unknown', mood: '', craving: '' };
  const moods = ['Très bas', 'Bas', 'Moyen', 'Bien', 'Très bien'];

  function dailyCard(today, stats) {
    const history = readPersonal(today);
    const mood = Number(history[today]?.mood || 0);
    const done = stats.training.includes(today);
    const energy = S.plus.wellness?.[today]?.energy;
    const lowEnergy = energy > 0 && energy <= 2;
    const goal = (mood && mood <= 2) || lowEnergy
      ? 'Prends quelques minutes pour toi. Choisis ensuite une seule chose qui te ferait du bien.'
      : done ? 'Ta séance est enregistrée. Tu peux prendre le temps de récupérer.'
      : stats.training.includes(addDays(today, -1)) ? 'Tu as fait une séance hier. Aujourd’hui, tu peux prévoir un moment de récupération.'
      : 'Une séance ou un repas à préparer ? Choisis ce qui te convient aujourd’hui.';
    const days = Object.keys(history).filter(day => day >= addDays(today, -6) && history[day].mood !== '').sort().reverse();
    return `<section class="card ck-day">
      <div class="card-head"><h2>Ma journée</h2><small>${shortDate(today)}</small></div>
      <p class="ck-focus">${goal}</p>
      <div class="ck-grid">
        <button type="button" class="btn" data-day-view="${done ? 'progress' : 'train'}">${done ? 'Mes progrès' : 'Ma séance'}</button>
        <button type="button" class="btn ghost" data-day-view="add">Noter un repas</button>
      </div>
      <button type="button" class="btn ghost block mt8" data-juice>Jus carotte &amp; betterave · Recette</button>
      <details class="ck-mood">
        <summary>Mon humeur${mood ? ' · ' + moods[mood - 1] : ''}</summary>
        <p class="hint">Facultatif. Sur cet appareil uniquement, hors synchro et sauvegardes.</p>
        <div role="group" aria-label="Humeur du jour" class="ck-scale">
          ${moods.map((label,i) => `<button type="button" data-mood="${i+1}" aria-pressed="${mood === i+1}">${label}</button>`).join('')}
        </div>
        ${days.length ? `<h3>Humeur des 7 derniers jours</h3>${days.map(day => `<div class="ck-count"><span>${shortDate(day)}</span><b>${moods[Number(history[day].mood)-1]}</b></div>`).join('')}` : ''}
        ${mood ? '<button type="button" class="btn ghost small mt8" data-mood="">Retirer mon humeur du jour</button>' : ''}
      </details>
      <div role="status" class="hint" id="ckMoodStatus"></div>
    </section>`;
  }

  function personalCard(today) {
    const history = readPersonal(today);
    const current = history[today] || emptyDay;
    const recentDays = Object.keys(history).filter(day => day >= addDays(today, -6) &&
      (history[day].tobacco !== 'unknown' || history[day].cannabis !== 'unknown' || history[day].craving !== '')).sort().reverse();
    const tobacco = recentDays.filter(day => history[day].tobacco === 'none').length;
    const cannabis = recentDays.filter(day => history[day].cannabis === 'none').length;
    return '<section id="ckPrivate" class="ck-personal"><div class="card-head"><h3>Suivi personnel</h3><button type="button" class="btn ghost small" data-close>Fermer</button></div>' +
      '<p class="hint">Ces informations restent ici. Tu choisis quand consulter ce suivi.</p>' +
      '<div class="ck-grid"><div class="ck-personal-stat"><strong>' + tobacco + '</strong><span>Jours sans tabac</span></div>' +
      '<div class="ck-personal-stat"><strong>' + cannabis + '</strong><span>Jours sans cannabis</span></div></div>' +
      '<p class="hint">Jours déclarés sur les 7 derniers jours, pas une durée continue. Un jour non renseigné ne compte pas.</p>' +
      '<h3>Comment vas-tu aujourd’hui ?</h3><form class="ck-grid" data-personal="checkin">' +
      '<label>Humeur (1 faible · 5 haute)<select name="mood">' + selectOptions(scaleOptions(1, 5), current.mood) + '</select></label>' +
      '<label>Envie de fumer (0 · 10)<select name="craving">' + selectOptions(scaleOptions(0, 10), current.craving) + '</select></label>' +
      '<label>Tabac aujourd’hui<select name="tobacco">' + selectOptions(smokeOptions, current.tobacco) + '</select></label>' +
      '<label>Cannabis aujourd’hui<select name="cannabis">' + selectOptions(smokeOptions, current.cannabis) + '</select></label>' +
      '<button type="submit" class="btn">Enregistrer mon bilan</button></form><p class="hint" id="ckPersonalStatus" role="status"></p>' +
      '<details><summary>Une envie de fumer maintenant ?</summary><ol class="steps"><li>Éloigne-toi du déclencheur et fais une pause.</li><li>Bois un verre d’eau, respire tranquillement et occupe-toi quelques minutes.</li><li>Si possible, appelle une personne de confiance ou fais une courte marche.</li></ol>' +
      '<p class="hint">Une envie ou un écart n’annule pas tes efforts. Si le sevrage est difficile ou si ton humeur se détériore, demande de l’aide à un médecin ou à un professionnel du sevrage. En cas de danger immédiat, contacte les urgences locales.</p>' +
      '<button type="button" class="btn ghost block" data-private-help>Préparer une demande d’aide</button></details>' +
      '<details><summary>Mes 7 derniers jours</summary>' + (recentDays.length ? recentDays.map(day => {
        const row = history[day];
        return '<p class="hint">' + esc(shortDate(day)) + ' · Tabac : ' + smokeLabel(row.tobacco) + ' · Cannabis : ' + smokeLabel(row.cannabis) +
          ' · Humeur : ' + (row.mood === '' ? '—' : Number(row.mood) + '/5') + ' · Envie : ' + (row.craving === '' ? '—' : Number(row.craving) + '/10') + '</p>';
      }).join('') : '<p class="hint">Aucun bilan enregistré.</p>') + '</details>' +
      '<p class="hint">Suivi facultatif, enregistré uniquement dans ce navigateur, non chiffré, non synchronisé et exclu des sauvegardes. Ne remplace pas un suivi médical ou psychologique.</p>' +
      '<button type="button" class="btn ghost small" data-personal-clear>Effacer mes bilans et humeurs</button></section>';
  }

  function savePersonal(patch) {
    const today = todayKey();
    try {
      const history = readPersonal(today);
      const row = { ...emptyDay, ...history[today], ...patch };
      if (!validCheckin(row)) return false;
      history[today] = row;
      localStorage.setItem(PERSONAL_KEY, JSON.stringify(history));
      return true;
    } catch { return false; }
  }

  // Cette fiche n’est créée qu’à la demande, et disparaît à la fermeture.
  function openPrivate() {
    openSheet(personalCard(todayKey()));
    const panel = $('#ckPrivate');
    panel.onsubmit = event => {
      event.preventDefault();
      const fields = event.target.elements;
      const patch = Object.fromEntries(['tobacco', 'cannabis', 'mood', 'craving'].map(key => [key, fields[key].value]));
      if (savePersonal(patch)) {
        closeSheet();
        toast('Bilan enregistré sur cet appareil.');
      } else $('#ckPersonalStatus', panel).textContent = 'Bilan non enregistré. Vérifie les champs ou le stockage.';
    };
    $('[data-private-help]', panel).onclick = () => preview('private');
    $('[data-personal-clear]', panel).onclick = () => {
      if (!confirm('Effacer tous les bilans personnels et les humeurs de cet appareil ?')) return;
      try {
        localStorage.removeItem(PERSONAL_KEY);
        closeSheet();
        toast('Bilans et humeurs effacés.');
      } catch { $('#ckPersonalStatus', panel).textContent = 'Effacement impossible.'; }
    };
  }
  const privateButton = $('#openPrivate');
  if (privateButton) privateButton.onclick = openPrivate;
  document.addEventListener?.('visibilitychange', () => {
    if (document.hidden && $('#sheetBody #ckPrivate, #sheetBody [data-private-preview]')) closeSheet();
  });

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
    root.innerHTML = `${dailyCard(today, stats)}<section class="card">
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
      if (button.hasAttribute('data-mood')) {
        const ok = savePersonal({ mood: button.dataset.mood });
        if (ok) {
          renderCoach();
          $('.ck-mood', root).open = true;
        }
        $('#ckMoodStatus', root).textContent = ok ? (button.dataset.mood ? 'Humeur enregistrée.' : 'Humeur retirée.') : 'Enregistrement impossible.';
      }
      if (button.hasAttribute('data-day-view') || button.hasAttribute('data-juice')) {
        if (curDate !== todayKey()) { curDate = todayKey(); renderToday(); }
        if (button.hasAttribute('data-juice')) openRecipe('jus-carotte-betterave');
        else show(button.dataset.dayView);
      }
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
