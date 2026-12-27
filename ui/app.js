import {
  MODULES,
  getModuleById,
  scoreQuiz,
  getCourseProgress
} from '../src/curriculum.js';

const STORAGE_KEY = 'btc_academy_completed_v1';

let activeModuleId = MODULES[0].id;
let completedIds = loadCompleted();
let selectedOptionIndex = null;

const chapterListEl = document.getElementById('chapter-list');
const progressLabelEl = document.getElementById('progress-label');
const progressMinutesEl = document.getElementById('progress-minutes');
const progressTrackEl = document.getElementById('progress-track');
const progressFillEl = document.getElementById('progress-fill');
const resetProgressBtn = document.getElementById('reset-progress-btn');

const moduleIdEl = document.getElementById('module-id');
const moduleDurationEl = document.getElementById('module-duration');
const moduleTitleEl = document.getElementById('module-title');
const moduleSummaryEl = document.getElementById('module-summary');
const moduleConceptsEl = document.getElementById('module-concepts');
const moduleSectionsEl = document.getElementById('module-sections');
const moduleLabEl = document.getElementById('module-lab');
const copyLabBtn = document.getElementById('copy-lab-btn');
const quizQuestionEl = document.getElementById('quiz-question');
const quizOptionsEl = document.getElementById('quiz-options');
const quizFeedbackEl = document.getElementById('quiz-feedback');
const checkAnswerBtn = document.getElementById('check-answer-btn');
const markCompleteBtn = document.getElementById('mark-complete-btn');

let copyFeedbackTimer = null;

function loadCompleted() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

function saveCompleted() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(completedIds)));
  } catch {
    // Ignore storage errors in restricted offline contexts.
  }
}

function renderProgress() {
  const progress = getCourseProgress(Array.from(completedIds));
  progressLabelEl.textContent = `${progress.completedCount} / ${progress.totalModules} modules completed (${progress.percent}%)`;
  progressMinutesEl.textContent = `${progress.completedMinutes} / ${progress.totalMinutes} min`;
  progressTrackEl.setAttribute('aria-valuenow', String(progress.percent));
  progressFillEl.style.width = `${progress.percent}%`;
}

function renderSidebar() {
  chapterListEl.textContent = '';
  for (const mod of MODULES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chapter-btn';
    if (mod.id === activeModuleId) {
      btn.classList.add('is-active');
    }

    const top = document.createElement('div');
    top.className = 'chapter-btn-top';

    const label = document.createElement('span');
    label.textContent = `Module ${mod.id}`;

    const status = document.createElement('span');
    if (completedIds.has(mod.id)) {
      const check = document.createElement('span');
      check.className = 'chapter-check';
      check.setAttribute('aria-label', 'Completed');
      check.textContent = '✓';
      status.appendChild(check);
    } else {
      status.textContent = `${mod.durationMinutes} min`;
    }

    top.appendChild(label);
    top.appendChild(status);

    const title = document.createElement('div');
    title.className = 'chapter-btn-title';
    title.textContent = mod.title;

    btn.appendChild(top);
    btn.appendChild(title);

    btn.addEventListener('click', () => {
      activeModuleId = mod.id;
      selectedOptionIndex = null;
      render();
    });

    chapterListEl.appendChild(btn);
  }
}

function renderModule() {
  const mod = getModuleById(activeModuleId);
  if (!mod) return;

  moduleIdEl.textContent = `Module ${mod.id}`;
  moduleDurationEl.textContent = `${mod.durationMinutes} min`;
  moduleTitleEl.textContent = mod.title;
  moduleSummaryEl.textContent = mod.summary;

  moduleConceptsEl.textContent = '';
  for (const concept of mod.keyConcepts) {
    const li = document.createElement('li');
    li.textContent = concept;
    moduleConceptsEl.appendChild(li);
  }

  moduleSectionsEl.textContent = '';
  if (Array.isArray(mod.sections)) {
    for (const sec of mod.sections) {
      const card = document.createElement('section');
      card.className = 'chapter-section';

      const heading = document.createElement('h4');
      heading.textContent = sec.heading;
      card.appendChild(heading);

      const body = document.createElement('p');
      body.textContent = sec.body;
      card.appendChild(body);

      if (sec.codeExample) {
        const pre = document.createElement('pre');
        pre.className = 'code-example';
        const code = document.createElement('code');
        code.textContent = sec.codeExample;
        pre.appendChild(code);
        card.appendChild(pre);
      }

      moduleSectionsEl.appendChild(card);
    }
  }

  moduleLabEl.textContent = mod.labCommand;
  quizQuestionEl.textContent = mod.quiz.question;

  quizOptionsEl.textContent = '';
  mod.quiz.options.forEach((opt, idx) => {
    const label = document.createElement('label');
    label.className = 'quiz-option';

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'quiz-option';
    input.value = String(idx);
    input.checked = selectedOptionIndex === idx;
    input.addEventListener('change', () => {
      selectedOptionIndex = idx;
    });

    const span = document.createElement('span');
    span.textContent = opt;

    label.appendChild(input);
    label.appendChild(span);
    quizOptionsEl.appendChild(label);
  });

  markCompleteBtn.textContent = completedIds.has(mod.id) ? 'Completed' : 'Mark Complete';
  copyLabBtn.textContent = 'Copy Lab Command';
  copyLabBtn.classList.remove('is-copied');
  if (copyFeedbackTimer) {
    clearTimeout(copyFeedbackTimer);
    copyFeedbackTimer = null;
  }
  quizFeedbackEl.hidden = true;
  quizFeedbackEl.className = 'quiz-feedback';
  quizFeedbackEl.textContent = '';
}

checkAnswerBtn.addEventListener('click', () => {
  if (selectedOptionIndex === null) {
    quizFeedbackEl.hidden = false;
    quizFeedbackEl.className = 'quiz-feedback is-incorrect';
    quizFeedbackEl.textContent = 'Select an option before checking your answer.';
    return;
  }

  const result = scoreQuiz({ moduleId: activeModuleId, selectedIndex: selectedOptionIndex });
  quizFeedbackEl.hidden = false;
  if (result.correct) {
    quizFeedbackEl.className = 'quiz-feedback is-correct';
    quizFeedbackEl.textContent = `Correct. ${result.explanation}`;
    completedIds.add(activeModuleId);
    saveCompleted();
    renderProgress();
    renderSidebar();
    markCompleteBtn.textContent = 'Completed';
  } else {
    quizFeedbackEl.className = 'quiz-feedback is-incorrect';
    quizFeedbackEl.textContent = `Not quite. ${result.explanation}`;
  }
});

markCompleteBtn.addEventListener('click', () => {
  if (completedIds.has(activeModuleId)) {
    completedIds.delete(activeModuleId);
  } else {
    completedIds.add(activeModuleId);
  }
  saveCompleted();
  renderProgress();
  renderSidebar();
  markCompleteBtn.textContent = completedIds.has(activeModuleId) ? 'Completed' : 'Mark Complete';
});

copyLabBtn.addEventListener('click', async () => {
  const command = moduleLabEl.textContent || '';
  if (!command) return;
  try {
    await navigator.clipboard.writeText(command);
    copyLabBtn.textContent = 'Copied!';
    copyLabBtn.classList.add('is-copied');
    if (copyFeedbackTimer) clearTimeout(copyFeedbackTimer);
    copyFeedbackTimer = setTimeout(() => {
      copyLabBtn.textContent = 'Copy Lab Command';
      copyLabBtn.classList.remove('is-copied');
      copyFeedbackTimer = null;
    }, 1800);
  } catch {
    copyLabBtn.textContent = 'Copy failed';
  }
});

resetProgressBtn.addEventListener('click', () => {
  completedIds.clear();
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted offline contexts.
  }
  renderProgress();
  renderSidebar();
  markCompleteBtn.textContent = 'Mark Complete';
});

const exportSummaryBtn = document.getElementById('export-summary-btn');
if (exportSummaryBtn) {
  exportSummaryBtn.addEventListener('click', () => {
    const progress = getCourseProgress(Array.from(completedIds));
    const lines = [
      '# Bitcoin & Applied Cryptography Academy — Study Summary',
      '',
      `Progress: ${progress.completedCount} / ${progress.totalModules} modules (${progress.percent}%)`,
      `Time completed: ${progress.completedMinutes} / ${progress.totalMinutes} min`,
      '',
      '## Modules',
      ...MODULES.map((m) => `- [${completedIds.has(m.id) ? 'x' : ' '}] Module ${m.id}: ${m.title} (${m.durationMinutes} min)`),
      '',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bitcoin-academy-study-summary.md';
    link.click();
    URL.revokeObjectURL(url);
  });
}

function render() {
  renderProgress();
  renderSidebar();
  renderModule();
}

render();
