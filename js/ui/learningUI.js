/**
 * learningUI.js
 * Manages:
 * 1) 500m Safe Learning Checkpoint Modal (paced reading, SVG infographic,
 *    real-world example, best practices, interactive Knowledge Check with instant feedback).
 * 2) Cybersecurity Knowledge Library (browse & study all unlocked learning cards by level).
 */

import { renderInfographicSVG } from './infographics.js';
import { contentManager } from '../core/contentManager.js';
import { storage } from '../core/storage.js';
import { audio } from '../core/audioManager.js';

export class LearningUI {
  constructor() {
    this.checkpointOverlay = document.getElementById('checkpoint-overlay');
    this.libraryScreen = document.getElementById('library-screen');
    this.currentCard = null;
    this.onCompleteCallback = null;
    this.answered = false;
  }

  /**
   * Opens the Safe Learning Checkpoint modal at every 500m.
   */
  openCheckpoint(card, meta, onComplete) {
    this.currentCard = card;
    this.onCompleteCallback = onComplete;
    this.answered = false;

    // Unlock the card immediately in the Knowledge Library
    storage.unlockCard(card.id, false);

    const kc = card.knowledgeCheck || {
      question: 'Why is applying defense-in-depth important for this topic?',
      options: ['It creates layered safeguards against attacks', 'It slows down security checks', 'It removes the need for updates'],
      correctIndex: 0,
      explanation: 'Layered defenses reduce single points of failure.'
    };

    const practicesHtml = (card.bestPractices || [])
      .map(p => `<li><span class="check-bullet">&#10003;</span> ${this._esc(p)}</li>`)
      .join('');

    const optionsHtml = kc.options
      .map((opt, idx) => `
        <button class="kc-option-btn" data-idx="${idx}">
          <span class="kc-letter">${String.fromCharCode(65 + idx)}</span>
          <span class="kc-text">${this._esc(opt)}</span>
        </button>
      `)
      .join('');

    this.checkpointOverlay.innerHTML = `
      <div class="modal-card learning-modal scrollable">
        <div class="learning-header">
          <div>
            <span class="pill pill-cyan">SAFE CHECKPOINT ${meta.checkpointIndex}/5 &bull; ${this._esc(card.topic)}</span>
            <h2>${this._esc(card.title)}</h2>
            <p class="concept-sub">${this._esc(card.concept)}</p>
          </div>
          <div class="paced-badge">Take your time &mdash; Game Paused</div>
        </div>

        <div class="learning-body">
          <div class="learning-grid">
            <div class="learning-col">
              <div class="info-block">
                <h4>Core Cybersecurity Concept</h4>
                <p>${this._esc(card.explanation)}</p>
              </div>
              <div class="info-block example-block">
                <h4>Real-World Scenario</h4>
                <p>${this._esc(card.realWorldExample)}</p>
              </div>
            </div>
            <div class="learning-col">
              <div class="infographic-frame">
                ${renderInfographicSVG(card.infographic)}
              </div>
              <div class="info-block practices-block">
                <h4>Recommended Best Practices</h4>
                <ul class="practices-list">${practicesHtml}</ul>
              </div>
            </div>
          </div>

          <div class="knowledge-check-box" id="kc-box">
            <div class="kc-header">
              <span class="pill pill-purple">KNOWLEDGE CHECK</span>
              <span class="kc-hint">Answer to earn +100 XP &amp; resume mission</span>
            </div>
            <p class="kc-question">${this._esc(kc.question)}</p>
            <div class="kc-options" id="kc-options">${optionsHtml}</div>
            <div class="kc-feedback hidden" id="kc-feedback"></div>
          </div>
        </div>

        <div class="learning-footer">
          <span class="saved-note">Saved to your Cybersecurity Knowledge Library</span>
          <button id="checkpoint-resume-btn" class="btn btn-primary" disabled>
            ${meta.isFinalCheckpoint ? 'Complete Mission & View Report' : 'Resume Cyber Run'}
          </button>
        </div>
      </div>
    `;

    this.checkpointOverlay.classList.remove('hidden');

    const optButtons = this.checkpointOverlay.querySelectorAll('.kc-option-btn');
    const feedbackEl = this.checkpointOverlay.querySelector('#kc-feedback');
    const resumeBtn = this.checkpointOverlay.querySelector('#checkpoint-resume-btn');

    let isCorrectAnswer = false;

    optButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.answered) return;
        this.answered = true;
        const chosenIdx = Number(btn.dataset.idx);
        isCorrectAnswer = chosenIdx === kc.correctIndex;

        optButtons.forEach((b, i) => {
          b.disabled = true;
          if (i === kc.correctIndex) b.classList.add('correct');
          else if (i === chosenIdx && !isCorrectAnswer) b.classList.add('wrong');
        });

        audio.playSFX(isCorrectAnswer ? 'correct' : 'wrong');
        storage.unlockCard(card.id, true);

        feedbackEl.classList.remove('hidden');
        feedbackEl.className = `kc-feedback ${isCorrectAnswer ? 'feedback-ok' : 'feedback-err'}`;
        feedbackEl.innerHTML = `
          <strong>${isCorrectAnswer ? 'Correct! (+100 Academic XP)' : 'Not quite — Review the Explanation:'}</strong>
          <p>${this._esc(kc.explanation)}</p>
        `;
        resumeBtn.disabled = false;
      });
    });

    resumeBtn.addEventListener('click', () => {
      audio.playSFX('click');
      this.checkpointOverlay.classList.add('hidden');
      if (this.onCompleteCallback) {
        this.onCompleteCallback({
          card,
          isCorrect: isCorrectAnswer,
          isFinalCheckpoint: meta.isFinalCheckpoint
        });
      }
    });
  }

  /**
   * Renders the Cybersecurity Knowledge Library where students revisit unlocked cards.
   */
  renderLibrary(onBack) {
    const unlocked = new Set(storage.profile.unlockedCards || []);
    const completed = new Set(storage.profile.completedCards || []);
    const levels = contentManager.levels;
    let activeLevelFilter = 0; // 0 = All

    const renderContent = () => {
      const filteredCards = activeLevelFilter === 0
        ? contentManager.cards
        : contentManager.cards.filter(c => Number(c.levelId) === activeLevelFilter);

      const filterBtns = `
        <button class="filter-chip ${activeLevelFilter === 0 ? 'active' : ''}" data-lvl="0">All Levels (${contentManager.cards.length})</button>
        ${levels.map(l => `
          <button class="filter-chip ${activeLevelFilter === l.id ? 'active' : ''}" data-lvl="${l.id}">L${l.id}: ${this._esc(l.name)}</button>
        `).join('')}
      `;

      const cardsHtml = filteredCards.map(card => {
        const isUnlocked = unlocked.has(card.id);
        const isDone = completed.has(card.id);
        return `
          <div class="library-card ${isUnlocked ? 'unlocked' : 'locked'}">
            <div class="library-card-top">
              <span class="pill pill-cyan">Level ${card.levelId} &bull; ${this._esc(card.topic)}</span>
              <span class="status-tag ${isDone ? 'done' : (isUnlocked ? 'open' : 'locked')}">
                ${isDone ? 'Completed' : (isUnlocked ? 'Unlocked' : 'Locked')}
              </span>
            </div>
            <h3>${this._esc(card.title)}</h3>
            <p class="muted">${this._esc(card.concept)}</p>
            ${isUnlocked
              ? `<button class="btn btn-secondary btn-sm view-card-btn" data-id="${card.id}">Study Learning Card</button>`
              : `<div class="locked-note">Reach a 500m checkpoint in Level ${card.levelId} to unlock</div>`
            }
          </div>
        `;
      }).join('');

      this.libraryScreen.innerHTML = `
        <div class="panel-shell scrollable">
          <div class="panel-header">
            <div>
              <span class="pill pill-cyan">CYBERSECURITY KNOWLEDGE LIBRARY</span>
              <h2>Field Intelligence Archive</h2>
              <p class="muted">Unlocked ${unlocked.size} of ${contentManager.cards.length} learning cards (${completed.size} knowledge checks completed).</p>
            </div>
            <button id="lib-back-btn" class="btn btn-ghost">Back to Menu</button>
          </div>
          <div class="filter-bar">${filterBtns}</div>
          <div class="library-grid">${cardsHtml}</div>
        </div>
      `;

      this.libraryScreen.querySelector('#lib-back-btn').addEventListener('click', () => {
        audio.playSFX('click');
        onBack();
      });

      this.libraryScreen.querySelectorAll('.filter-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          activeLevelFilter = Number(btn.dataset.lvl);
          renderContent();
        });
      });

      this.libraryScreen.querySelectorAll('.view-card-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const card = contentManager.cards.find(c => c.id === btn.dataset.id);
          if (card) this.openReadOnlyCard(card);
        });
      });
    };

    renderContent();
  }

  openReadOnlyCard(card) {
    const practicesHtml = (card.bestPractices || [])
      .map(p => `<li><span class="check-bullet">&#10003;</span> ${this._esc(p)}</li>`)
      .join('');
    this.checkpointOverlay.innerHTML = `
      <div class="modal-card learning-modal scrollable">
        <div class="learning-header">
          <div>
            <span class="pill pill-cyan">LEVEL ${card.levelId} &bull; ${this._esc(card.topic)}</span>
            <h2>${this._esc(card.title)}</h2>
            <p class="concept-sub">${this._esc(card.concept)}</p>
          </div>
          <button id="close-preview-card" class="btn btn-ghost">Close</button>
        </div>
        <div class="learning-body">
          <div class="learning-grid">
            <div class="learning-col">
              <div class="info-block">
                <h4>Explanation</h4>
                <p>${this._esc(card.explanation)}</p>
              </div>
              <div class="info-block example-block">
                <h4>Real-World Example</h4>
                <p>${this._esc(card.realWorldExample)}</p>
              </div>
            </div>
            <div class="learning-col">
              <div class="infographic-frame">${renderInfographicSVG(card.infographic)}</div>
              <div class="info-block practices-block">
                <h4>Recommended Practices</h4>
                <ul class="practices-list">${practicesHtml}</ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    this.checkpointOverlay.classList.remove('hidden');
    this.checkpointOverlay.querySelector('#close-preview-card').addEventListener('click', () => {
      audio.playSFX('click');
      this.checkpointOverlay.classList.add('hidden');
    });
  }

  _esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
