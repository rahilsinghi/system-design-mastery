// Content renderer — takes module data and paints it into the DOM

import { getModuleMeta, getNextModule, getPreviousModule } from './modules.js';
import { getModuleProgress, markModuleStarted, markSectionComplete } from './progress.js';
import { renderQuiz } from './quiz.js';
import { navigate } from './router.js';

// ─── Render landing page ───
export function renderLanding(container, moduleList, progressData) {
  const overall = progressData;

  container.innerHTML = `
    <div class="hero">
      <span class="hero__badge">Free & Interactive</span>
      <h1 class="hero__title">Master System Design</h1>
      <p class="hero__subtitle">
        From basics to interview mastery. Story-driven lessons, interactive diagrams,
        code examples, and quizzes — all in your browser.
      </p>
      <div class="hero__stats">
        <div class="hero__stat">
          <span class="hero__stat-value">11</span>
          <span class="hero__stat-label">Modules</span>
        </div>
        <div class="hero__stat">
          <span class="hero__stat-value">~4hrs</span>
          <span class="hero__stat-label">Total</span>
        </div>
        <div class="hero__stat">
          <span class="hero__stat-value">${overall.completed}/${overall.total}</span>
          <span class="hero__stat-label">Completed</span>
        </div>
      </div>
    </div>
    <div class="skill-tree" id="skillTree">
      <h2 class="skill-tree__title">Your Learning Path</h2>
      <div class="skill-tree__grid" id="skillTreeGrid"></div>
    </div>
  `;

  const grid = container.querySelector('#skillTreeGrid');

  moduleList.forEach((mod, idx) => {
    const modProgress = progressData.modules?.[mod.id];
    const status = modProgress?.status || 'not_started';

    // Connector line between nodes
    if (idx > 0) {
      const prevStatus = progressData.modules?.[moduleList[idx - 1].id]?.status || 'not_started';
      const connectorClass = prevStatus === 'completed' ? 'skill-tree__connector-line--completed' :
                            prevStatus === 'in_progress' ? 'skill-tree__connector-line--active' : '';
      const connector = document.createElement('div');
      connector.className = 'skill-tree__connector';
      connector.innerHTML = `<div class="skill-tree__connector-line ${connectorClass}"></div>`;
      grid.appendChild(connector);
    }

    const node = document.createElement('a');
    node.href = `#/module/${mod.id}`;
    node.className = `skill-node skill-node--${status.replace('_', '-')}`;

    const badgeClass = `skill-node__badge--${status.replace('_', '-')}`;
    const badgeText = status === 'completed' ? 'Completed' :
                     status === 'in_progress' ? 'In Progress' :
                     `${mod.estimatedMinutes} min`;

    let quizInfo = '';
    if (modProgress?.bestQuizScore !== null && modProgress?.bestQuizScore !== undefined) {
      quizInfo = ` · Best: ${modProgress.bestQuizScore}/${modProgress.quizTotal}`;
    }

    node.innerHTML = `
      <div class="skill-node__number">${mod.number}</div>
      <div class="skill-node__info">
        <div class="skill-node__title">${mod.title}</div>
        <div class="skill-node__subtitle">${mod.subtitle}</div>
      </div>
      <div class="skill-node__status">
        <span class="skill-node__badge ${badgeClass}">${badgeText}${quizInfo}</span>
      </div>
    `;

    grid.appendChild(node);
  });
}


// ─── Render module page ───
export function renderModule(container, moduleData, moduleMeta) {
  markModuleStarted(moduleMeta.id);
  const progress = getModuleProgress(moduleMeta.id);

  const prev = getPreviousModule(moduleMeta.id);
  const next = getNextModule(moduleMeta.id);

  // Count non-quiz sections
  const contentSections = moduleData.sections.filter(s => s.type !== 'quiz');
  const completedCount = progress.sectionsCompleted.length;
  const progressPercent = contentSections.length > 0
    ? Math.round((completedCount / contentSections.length) * 100)
    : 0;

  container.innerHTML = `
    <div class="module-layout">
      <aside class="module-sidebar" id="moduleSidebar">
        <div class="sidebar-header">
          <a href="#/" class="sidebar-header__back">← Back to modules</a>
          <div class="sidebar-header__module-num">Module ${moduleMeta.number}</div>
          <div class="sidebar-header__module-title">${moduleMeta.title}</div>
        </div>
        <div class="sidebar-progress">
          <div class="sidebar-progress__bar">
            <div class="sidebar-progress__fill" style="width: ${progressPercent}%"></div>
          </div>
          <div class="sidebar-progress__text">${progressPercent}% complete</div>
        </div>
        <div class="sidebar-sections" id="sidebarSections"></div>
      </aside>
      <div class="sidebar-overlay" id="sidebarOverlay"></div>
      <div class="module-content" id="moduleContent"></div>
    </div>
  `;

  const sidebarSections = container.querySelector('#sidebarSections');
  const contentEl = container.querySelector('#moduleContent');

  // Build sidebar links + content sections
  let sectionIdx = 0;
  moduleData.sections.forEach((section, idx) => {
    // Sidebar link
    const isCompleted = progress.sectionsCompleted.includes(idx);
    const link = document.createElement('div');
    link.className = `sidebar-section-link ${isCompleted ? 'sidebar-section-link--completed' : ''}`;
    link.dataset.index = idx;
    link.innerHTML = `
      <span class="sidebar-section-link__dot"></span>
      <span>${section.title}</span>
    `;
    link.addEventListener('click', () => {
      const target = contentEl.querySelector(`[data-section="${idx}"]`);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    sidebarSections.appendChild(link);

    // Content section
    const sectionEl = document.createElement('div');
    sectionEl.className = 'section';
    sectionEl.dataset.section = idx;

    switch (section.type) {
      case 'story':
      case 'concept':
        sectionEl.innerHTML = `
          <div class="section__label">${section.type === 'story' ? 'Story' : 'Concept'}</div>
          <h2 class="section__title">${section.title}</h2>
          <div class="section__body">${formatContent(section.content)}</div>
          ${section.diagram ? `<div class="diagram-container" id="diagram-${idx}"></div>` : ''}
          ${section.diagramControls ? `<div class="diagram-controls" id="diagram-controls-${idx}"></div>` : ''}
        `;
        break;

      case 'code':
        sectionEl.innerHTML = `
          <div class="section__label">Code Example</div>
          <h2 class="section__title">${section.title}</h2>
          ${section.content ? `<div class="section__body">${formatContent(section.content)}</div>` : ''}
          <div class="code-block">
            <div class="code-block__header">
              <span class="code-block__lang">${section.language || 'code'}</span>
              <button class="code-block__copy" data-code="${encodeURIComponent(section.code)}">Copy</button>
            </div>
            <pre><code class="language-${section.language || 'text'}">${escapeHtml(section.code)}</code></pre>
            ${section.explanation ? `<div class="code-block__explanation">${section.explanation}</div>` : ''}
          </div>
        `;
        break;

      case 'interactive':
        sectionEl.innerHTML = `
          <div class="section__label">Interactive</div>
          <h2 class="section__title">${section.title}</h2>
          ${section.content ? `<div class="section__body">${formatContent(section.content)}</div>` : ''}
          <div class="diagram-container" id="diagram-${idx}"></div>
          <div class="diagram-controls" id="diagram-controls-${idx}"></div>
        `;
        break;

      case 'takeaways':
        sectionEl.innerHTML = `
          <div class="takeaways">
            <div class="takeaways__title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              Key Takeaways
            </div>
            <div class="takeaways__list">
              ${section.items.map(item => `
                <div class="takeaway-item">
                  <svg class="takeaway-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  <span>${item}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `;
        break;

      case 'quiz':
        sectionEl.innerHTML = `
          <div class="section__label">Quiz</div>
          <h2 class="section__title">Test Your Knowledge</h2>
          <div id="quizContainer-${idx}"></div>
        `;
        break;
    }

    contentEl.appendChild(sectionEl);
    sectionIdx++;
  });

  // Navigation between modules
  const navEl = document.createElement('div');
  navEl.className = 'module-nav';
  navEl.innerHTML = `
    ${prev ? `<a href="#/module/${prev.id}" class="module-nav__link module-nav__link--prev">
      <span class="module-nav__direction">← Previous</span>
      <span class="module-nav__title">${prev.title}</span>
    </a>` : '<div></div>'}
    ${next ? `<a href="#/module/${next.id}" class="module-nav__link module-nav__link--next">
      <span class="module-nav__direction">Next →</span>
      <span class="module-nav__title">${next.title}</span>
    </a>` : '<div></div>'}
  `;
  contentEl.appendChild(navEl);

  // Post-render: initialize diagrams, quizzes, copy buttons
  requestAnimationFrame(() => {
    // Initialize diagrams
    moduleData.sections.forEach((section, idx) => {
      if (section.diagram || section.type === 'interactive') {
        const diagramEl = container.querySelector(`#diagram-${idx}`);
        const controlsEl = container.querySelector(`#diagram-controls-${idx}`);
        if (diagramEl && section.diagramInit) {
          section.diagramInit(diagramEl, controlsEl);
        }
      }

      // Initialize quiz
      if (section.type === 'quiz') {
        const quizEl = container.querySelector(`#quizContainer-${idx}`);
        if (quizEl) {
          renderQuiz(quizEl, moduleMeta.id, section.questions, () => {
            if (next) {
              navigate(`/module/${next.id}`);
            } else {
              navigate('/');
            }
          });
        }
      }
    });

    // Copy buttons
    container.querySelectorAll('.code-block__copy').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = decodeURIComponent(btn.dataset.code);
        navigator.clipboard.writeText(code).then(() => {
          btn.textContent = 'Copied!';
          setTimeout(() => btn.textContent = 'Copy', 1500);
        });
      });
    });

    // Syntax highlighting
    if (window.Prism) {
      window.Prism.highlightAllUnder(contentEl);
    }

    // Scrollspy for sidebar
    setupScrollspy(container, moduleData, moduleMeta.id);

    // Mobile sidebar toggle
    const sidebar = container.querySelector('#moduleSidebar');
    const overlay = container.querySelector('#sidebarOverlay');
    const menuBtn = document.querySelector('#menuBtn');

    if (menuBtn) {
      menuBtn.onclick = () => {
        sidebar?.classList.toggle('open');
        overlay?.classList.toggle('open');
      };
    }
    overlay?.addEventListener('click', () => {
      sidebar?.classList.remove('open');
      overlay?.classList.remove('open');
    });
  });
}


// ─── Scrollspy ───
function setupScrollspy(container, moduleData, moduleId) {
  const sections = container.querySelectorAll('.section[data-section]');
  const links = container.querySelectorAll('.sidebar-section-link');

  if (!sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const idx = parseInt(entry.target.dataset.section);
      if (entry.isIntersecting) {
        // Update active sidebar link
        links.forEach(l => l.classList.remove('sidebar-section-link--active'));
        const activeLink = container.querySelector(`.sidebar-section-link[data-index="${idx}"]`);
        activeLink?.classList.add('sidebar-section-link--active');

        // Mark section as completed when scrolled into view
        markSectionComplete(moduleId, idx);
      }
    });
  }, { threshold: 0.3, rootMargin: '-80px 0px -40% 0px' });

  sections.forEach(s => observer.observe(s));
}


// ─── Render 404 / coming soon ───
export function renderComingSoon(container, moduleMeta) {
  container.innerHTML = `
    <div style="text-align:center; padding: 120px 24px;">
      <h1 style="font-size: 2.5rem; margin-bottom: 16px;">Coming Soon</h1>
      <p style="color: var(--text-secondary); margin-bottom: 32px;">
        ${moduleMeta ? `Module ${moduleMeta.number}: ${moduleMeta.title} is being crafted.` : 'This page doesn\'t exist yet.'}
      </p>
      <a href="#/" class="btn btn--primary">← Back to Learning Path</a>
    </div>
  `;
}


// ─── Helpers ───
function formatContent(text) {
  // Convert markdown-lite to HTML
  return text
    .replace(/\n\n/g, '</p><p>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    .replace(/^(.+)$/gm, (match) => {
      if (match.startsWith('<')) return match;
      if (match.startsWith('- ')) return `<li>${match.slice(2)}</li>`;
      return match;
    })
    .replace(/((<li>.*<\/li>\s*)+)/g, '<ul>$1</ul>');
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
