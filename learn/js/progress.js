const STORAGE_KEY = 'sysdesign_progress';
const SCHEMA_VERSION = 1;

function getDefaultProgress() {
  return {
    version: SCHEMA_VERSION,
    startedAt: new Date().toISOString(),
    lastVisit: new Date().toISOString(),
    modules: {}
  };
}

function getDefaultModuleProgress() {
  return {
    status: 'not_started',
    startedAt: null,
    completedAt: null,
    sectionsCompleted: [],
    quizScore: null,
    quizTotal: null,
    bestQuizScore: null
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const data = JSON.parse(raw);
    if (data.version !== SCHEMA_VERSION) return getDefaultProgress();
    return data;
  } catch {
    return getDefaultProgress();
  }
}

function save(data) {
  data.lastVisit = new Date().toISOString();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // localStorage full or unavailable — silently continue
  }
}

export function getProgress() {
  return load();
}

export function getModuleProgress(moduleId) {
  const data = load();
  return data.modules[moduleId] || getDefaultModuleProgress();
}

export function markModuleStarted(moduleId) {
  const data = load();
  if (!data.modules[moduleId]) {
    data.modules[moduleId] = getDefaultModuleProgress();
  }
  if (data.modules[moduleId].status === 'not_started') {
    data.modules[moduleId].status = 'in_progress';
    data.modules[moduleId].startedAt = new Date().toISOString();
  }
  save(data);
}

export function markSectionComplete(moduleId, sectionIndex) {
  const data = load();
  if (!data.modules[moduleId]) {
    data.modules[moduleId] = getDefaultModuleProgress();
    data.modules[moduleId].status = 'in_progress';
    data.modules[moduleId].startedAt = new Date().toISOString();
  }
  const completed = data.modules[moduleId].sectionsCompleted;
  if (!completed.includes(sectionIndex)) {
    completed.push(sectionIndex);
  }
  save(data);
}

export function saveQuizScore(moduleId, score, total) {
  const data = load();
  if (!data.modules[moduleId]) {
    data.modules[moduleId] = getDefaultModuleProgress();
  }
  const mod = data.modules[moduleId];
  mod.quizScore = score;
  mod.quizTotal = total;
  if (mod.bestQuizScore === null || score > mod.bestQuizScore) {
    mod.bestQuizScore = score;
  }
  // Mark complete when quiz is done
  mod.status = 'completed';
  mod.completedAt = new Date().toISOString();
  save(data);
}

export function getOverallProgress(totalModules) {
  const data = load();
  let completed = 0;
  for (const modId in data.modules) {
    if (data.modules[modId].status === 'completed') {
      completed++;
    }
  }
  return {
    completed,
    total: totalModules,
    percentage: totalModules > 0 ? Math.round((completed / totalModules) * 100) : 0
  };
}

export function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
}
