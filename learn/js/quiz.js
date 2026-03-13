// Quiz engine — renders questions, scores, shows results

import { saveQuizScore } from './progress.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function renderQuiz(container, moduleId, questions, onComplete) {
  let currentIndex = 0;
  let score = 0;
  let answered = false;

  function renderQuestion() {
    const q = questions[currentIndex];
    answered = false;

    container.innerHTML = `
      <div class="quiz">
        <div class="quiz__header">
          <div class="quiz__progress">Question ${currentIndex + 1} of ${questions.length}</div>
          <div class="quiz__progress-bar">
            <div class="quiz__progress-fill" style="width: ${((currentIndex) / questions.length) * 100}%"></div>
          </div>
        </div>
        <div class="quiz-card">
          <div class="quiz-card__question">${q.question}</div>
          <div class="quiz-options" id="quizOptions"></div>
          <div id="quizExplanation"></div>
          <div id="quizNext" style="display:none; text-align:right;">
            <button class="quiz__next-btn" id="nextBtn">
              ${currentIndex < questions.length - 1 ? 'Next Question' : 'See Results'} →
            </button>
          </div>
        </div>
      </div>
    `;

    const optionsContainer = container.querySelector('#quizOptions');
    q.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.innerHTML = `
        <span class="quiz-option__letter">${LETTERS[i]}</span>
        <span>${opt}</span>
      `;
      btn.addEventListener('click', () => handleAnswer(i, q, optionsContainer));
      optionsContainer.appendChild(btn);
    });

    container.querySelector('#nextBtn')?.addEventListener('click', () => {
      currentIndex++;
      if (currentIndex < questions.length) {
        renderQuestion();
      } else {
        renderResults();
      }
    });
  }

  function handleAnswer(selectedIndex, question, optionsContainer) {
    if (answered) return;
    answered = true;

    const buttons = optionsContainer.querySelectorAll('.quiz-option');
    const isCorrect = selectedIndex === question.correct;
    if (isCorrect) score++;

    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (i === question.correct) {
        btn.classList.add('quiz-option--correct');
      } else if (i === selectedIndex && !isCorrect) {
        btn.classList.add('quiz-option--incorrect');
      }
    });

    // Show explanation
    const explanationEl = container.querySelector('#quizExplanation');
    explanationEl.innerHTML = `
      <div class="quiz-explanation">
        <strong>${isCorrect ? 'Correct!' : 'Not quite.'}</strong> ${question.explanation}
      </div>
    `;

    // Show next button
    container.querySelector('#quizNext').style.display = 'block';
  }

  function renderResults() {
    const percentage = Math.round((score / questions.length) * 100);
    const circumference = 2 * Math.PI * 60;
    const offset = circumference - (percentage / 100) * circumference;

    let message, messageColor;
    if (percentage >= 80) {
      message = 'Excellent! You\'ve mastered this module!';
      messageColor = 'var(--green)';
    } else if (percentage >= 60) {
      message = 'Good job! Review the tricky parts.';
      messageColor = 'var(--yellow)';
    } else {
      message = 'Keep learning! Review the module and try again.';
      messageColor = 'var(--red)';
    }

    // Save score
    saveQuizScore(moduleId, score, questions.length);

    container.innerHTML = `
      <div class="quiz-results">
        <div class="quiz-results__score-ring">
          <svg width="140" height="140" viewBox="0 0 140 140">
            <circle class="ring-bg" cx="70" cy="70" r="60" />
            <circle class="ring-fill" cx="70" cy="70" r="60"
              stroke="${percentage >= 80 ? 'var(--green)' : percentage >= 60 ? 'var(--yellow)' : 'var(--red)'}"
              stroke-dasharray="${circumference}"
              stroke-dashoffset="${circumference}"
              style="transition: stroke-dashoffset 1s var(--ease-out) 0.3s;"
            />
          </svg>
          <div class="quiz-results__score-text">
            <span class="quiz-results__score-value" style="color: ${messageColor}">${percentage}%</span>
            <span class="quiz-results__score-label">${score}/${questions.length}</span>
          </div>
        </div>
        <p class="quiz-results__message" style="color: ${messageColor}">${message}</p>
        <p class="quiz-results__detail">You answered ${score} out of ${questions.length} questions correctly.</p>
        <div class="quiz-results__actions">
          <button class="btn btn--secondary" id="retryQuiz">Retry Quiz</button>
          <button class="btn btn--primary" id="continueBtn">Continue →</button>
        </div>
      </div>
    `;

    // Animate the ring
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const ring = container.querySelector('.ring-fill');
        if (ring) ring.style.strokeDashoffset = offset;
      });
    });

    // Confetti for high scores
    if (percentage >= 80) {
      launchConfetti();
    }

    container.querySelector('#retryQuiz')?.addEventListener('click', () => {
      currentIndex = 0;
      score = 0;
      renderQuestion();
    });

    container.querySelector('#continueBtn')?.addEventListener('click', () => {
      if (onComplete) onComplete();
    });
  }

  renderQuestion();
}

function launchConfetti() {
  const container = document.createElement('div');
  container.className = 'confetti-container';
  document.body.appendChild(container);

  const colors = ['#6c63ff', '#34d399', '#fbbf24', '#f87171', '#60a5fa', '#a78bfa', '#f472b6'];

  for (let i = 0; i < 50; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = `${Math.random() * 1}s`;
    piece.style.animationDuration = `${2 + Math.random() * 2}s`;
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    piece.style.width = `${6 + Math.random() * 8}px`;
    piece.style.height = `${6 + Math.random() * 8}px`;
    container.appendChild(piece);
  }

  setTimeout(() => container.remove(), 4000);
}
