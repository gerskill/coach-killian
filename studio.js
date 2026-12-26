(() => {
  const pages = { today: 'Ma journée', add: 'Journal', recipes: 'Cuisine', train: 'Séance', progress: 'Mes progrès', coach: 'Mon coach', settings: 'Réglages' };
  const modules = { dailyLab: 'Forme et hydratation', trainHome: 'Séance du jour', nutritionLab: 'Planification nutrition', weekChart: 'Graphique sur 7 jours' };
  const activePage = () => $('.view.active').id.slice(5);
  function preferences() {
    $('#level').value = S.plus.level || 'regular';
    $('#moduleChoices').innerHTML = Object.entries(modules).map(([id, label]) =>
      `<label class="check-row"><input type="checkbox" data-module="${id}" ${S.plus.hidden?.includes(id) ? '' : 'checked'}> ${label}</label>`).join('');
  }
  $('#level').onchange = event => {
    S.plus.level = event.target.value;
    save();
    toast('Niveau enregistré');
  };
  $('#moduleChoices').onchange = () => {
    S.plus.hidden = $$('[data-module]:not(:checked)').map(input => input.dataset.module);
    save();
  };
  $('#openNutrition').onclick = () => $('#nutritionLab').scrollIntoView({ block: 'start' });
  function dashboard() {
    const latest = S.weights.filter(item => item.date <= curDate).sort((left, right) => right.date.localeCompare(left.date))[0];
    const start = Number(S.profile.startW);
    const goal = Number(S.profile.goalW);
    const weight = Number(latest?.kg || start);
    const percent = start === goal ? 100 : Math.max(0, Math.min(100, (weight - start) / (goal - start) * 100));
    const days = weekData(curDate);
    const sessions = S.workouts.filter(item => item.date >= days[0].k && item.date <= curDate).length;
    const guidance = S.plus.level === 'beginner' ? 'Commence par noter un repas et ta première pesée. Pour préparer ta séance, touche Séance.' :
      S.plus.level === 'advanced' ? `${sessions} séance(s) · ${days.filter(item => item.kcal).length}/7 jours renseignés · ${Math.round(percent)} % du parcours` : '';
    $('#trajectory').innerHTML = `<button class="journey" data-goto="progress">
      <span><small>${latest ? 'Dernière pesée' : 'Poids de départ'}</small><strong>${weight.toLocaleString('fr-CH')} <em>kg</em></strong></span>
      <span class="journey-track"><span><i style="width:${percent}%"></i></span></span>
      <span><small>Objectif ↗</small><strong>${goal} <em>kg</em></strong></span>
      ${guidance ? '<span class="guidance">' + guidance + '</span>' : ''}
    </button>`;
    $('#openNutrition').hidden = !!S.plus.hidden?.includes('nutritionLab');
    for (const id of Object.keys(modules)) {
      const element = $('#' + id);
      (id === 'weekChart' ? element.closest('.card') : element).hidden = !!S.plus.hidden?.includes(id);
    }
  }
  window.refreshStudio = view => {
    if (view !== activePage()) return;
    $('#pageTitle').textContent = pages[view];
    for (const tab of $$('.tab')) tab.setAttribute('aria-current', String(tab.dataset.view === view));
    if (view === 'settings') preferences();
    if (view === 'today') dashboard();
    if (view === 'today' || view === 'progress') window.renderInsights();
    if (view === 'today') window.renderNutrition();
    if (view === 'train') window.renderTraining();
    if (view === 'coach') window.renderCoach();
  };
  const status = $('#releaseStatus');
  let worker, checking = false, requested = false;
  const initialController = navigator.serviceWorker?.controller;
  function offer(candidate) {
    worker = candidate;
    $('#releaseNotice').hidden = false;
    status.textContent = 'Nouvelle version prête.';
    $('#checkRelease').textContent = 'Actualiser maintenant';
  }
  function observe(candidate) {
    if (!candidate) return;
    const update = () => {
      if (candidate.state === 'installed' && navigator.serviceWorker.controller) offer(candidate);
      if (candidate.state === 'activated' && !initialController) status.textContent = 'Version installée.';
      if (candidate.state === 'redundant' && !worker) status.textContent = 'Installation interrompue. Réessaie en ligne.';
    };
    candidate.onstatechange = update;
    update();
  }
  async function check() {
    if (checking || !$('#releaseNotice').hidden) return;
    if (!navigator.serviceWorker || location.protocol === 'file:') {
      status.textContent = 'Ouvre la version en ligne pour les mises à jour.';
      return;
    }
    checking = true;
    status.textContent = 'Recherche en cours…';
    try {
      const registration = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
      registration.onupdatefound = () => observe(registration.installing);
      if (registration.installing) observe(registration.installing);
      else if (!registration.waiting) await registration.update();
      if (registration.waiting) offer(registration.waiting);
      else if (registration.installing) status.textContent = 'Téléchargement en cours…';
      else if ($('#releaseNotice').hidden) status.textContent = 'Application à jour.';
    } catch {
      status.textContent = 'Vérification impossible. Réessaie avec une connexion.';
    } finally { checking = false; }
  }
  function install() {
    if (!worker || worker.state === 'activated' || worker.state === 'redundant') return location.reload();
    requested = true;
    worker.postMessage('install-release');
  }
  $('#checkRelease').onclick = () => $('#releaseNotice').hidden ? check() : install();
  $('#installRelease').onclick = install;
  navigator.serviceWorker?.addEventListener('controllerchange', () => {
    if (requested) location.reload();
    else if (initialController) offer(null);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') check();
  });
  window.addEventListener('online', check);
  window.addEventListener('load', check);
  window.refreshStudio(activePage());
})();
