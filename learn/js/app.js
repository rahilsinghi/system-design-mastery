// Main application — wires together router, modules, renderer, and progress

import { addRoute, setNotFound, startRouter, navigate } from './router.js';
import { getModuleList, getModuleMeta, getModuleContent } from './modules.js';
import { getProgress, getOverallProgress } from './progress.js';
import { renderLanding, renderModule, renderComingSoon } from './renderer.js';

const mainEl = document.getElementById('main');
const progressBar = document.getElementById('navProgressBar');
const progressText = document.getElementById('navProgressText');

function updateNavProgress() {
  const { percentage } = getOverallProgress(getModuleList().length);
  if (progressBar) progressBar.style.setProperty('--progress', `${percentage}%`);
  if (progressText) progressText.textContent = `${percentage}%`;
}

// ─── Routes ───

// Landing page
addRoute('/', () => {
  const modules = getModuleList();
  const progress = getProgress();
  const overall = getOverallProgress(modules.length);
  renderLanding(mainEl, modules, { ...overall, modules: progress.modules });
  updateNavProgress();
  window.scrollTo(0, 0);
});

// Module page
addRoute('/module/:id', async (params) => {
  const meta = getModuleMeta(params.id);
  if (!meta) {
    renderComingSoon(mainEl, null);
    return;
  }

  // Show loading state
  mainEl.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:center;min-height:60vh;">
      <div style="text-align:center;color:var(--text-muted);">Loading module...</div>
    </div>
  `;

  const content = await getModuleContent(params.id);
  if (!content) {
    renderComingSoon(mainEl, meta);
    updateNavProgress();
    return;
  }

  renderModule(mainEl, content, meta);
  updateNavProgress();
  window.scrollTo(0, 0);
});

// 404
setNotFound(() => {
  renderComingSoon(mainEl, null);
});

// ─── Start ───
startRouter();
updateNavProgress();
