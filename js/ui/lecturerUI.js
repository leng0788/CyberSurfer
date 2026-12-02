/**
 * lecturerUI.js
 * Local Lecturer Mode Content Management Interface:
 * - Add, edit, delete & live-preview Learning Materials
 * - Add, edit, delete Assessment Questions & explanations
 * - Import & export Question Banks as JSON
 * - Configure Difficulty, Checkpoint Frequency, Passing Mark, and Enable/Disable Levels
 * - View locally stored student assessment results & export to CSV
 */

import { storage } from '../core/storage.js';
import { contentManager } from '../core/contentManager.js';
import { audio } from '../core/audioManager.js';

export class LecturerUI {
  constructor(handlers = {}) {
    this.root = document.getElementById('lecturer-screen');
    this.handlers = handlers;
    this.activeTab = 'cards'; // cards | questions | config | results
    this.editingCardId = null;
    this.editingQuestionId = null;
    this.filterLevel = 0;
  }

  render() {
    this.root.innerHTML = `
      <div class="panel-shell scrollable">
        <div class="panel-header">
          <div>
            <span class="pill pill-purple">LECTURER CMS &bull; LOCAL CONTENT MANAGEMENT</span>
            <h2>Lecturer Authoring &amp; Configuration Console</h2>
            <p class="muted">Local browser content-management mode (no central server/auth). Edits persist immediately to <code>localStorage</code> without altering core code.</p>
          </div>
          <div class="header-actions">
            <button id="lec-reset-btn" class="btn btn-danger-outline btn-sm">Restore Default JSON</button>
            <button id="lec-back-btn" class="btn btn-ghost btn-sm">Back to Menu</button>
          </div>
        </div>

        <div class="tab-bar">
          <button class="tab-btn ${this.activeTab === 'cards' ? 'active' : ''}" data-tab="cards">Learning Materials (${contentManager.cards.length})</button>
          <button class="tab-btn ${this.activeTab === 'questions' ? 'active' : ''}" data-tab="questions">Question Bank (${contentManager.questions.length})</button>
          <button class="tab-btn ${this.activeTab === 'config' ? 'active' : ''}" data-tab="config">Game &amp; Level Config</button>
          <button class="tab-btn ${this.activeTab === 'results' ? 'active' : ''}" data-tab="results">Student Results &amp; CSV</button>
        </div>

        <div id="lecturer-tab-body"></div>
      </div>
    `;

    this.root.querySelector('#lec-back-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.handlers.onBack?.();
    });
    this.root.querySelector('#lec-reset-btn').addEventListener('click', () => {
      if (confirm('Reset all custom learning materials, questions, and lecturer settings back to the default JSON files?')) {
        contentManager.resetToDefaults();
        audio.playSFX('click');
        this.render();
      }
    });
    this.root.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        audio.playSFX('click');
        this.activeTab = btn.dataset.tab;
        this.editingCardId = null;
        this.editingQuestionId = null;
        this.render();
      });
    });

    const body = this.root.querySelector('#lecturer-tab-body');
    if (this.activeTab === 'cards') this._renderCardsTab(body);
    else if (this.activeTab === 'questions') this._renderQuestionsTab(body);
    else if (this.activeTab === 'config') this._renderConfigTab(body);
    else this._renderResultsTab(body);
  }

  _renderCardsTab(container) {
    const editingCard = this.editingCardId
      ? contentManager.cards.find(c => c.id === this.editingCardId)
      : null;

    const list = this.filterLevel === 0
      ? contentManager.cards
      : contentManager.cards.filter(c => Number(c.levelId) === this.filterLevel);

    container.innerHTML = `
      <div class="lec-two-col">
        <div class="glass-card">
          <div class="card-toolbar">
            <h3>Learning Cards</h3>
            <div class="inline-form">
              <select id="lec-card-lvl-filter" class="cyber-input input-sm">
                <option value="0" ${this.filterLevel === 0 ? 'selected' : ''}>All Levels</option>
                ${[1, 2, 3, 4, 5].map(l => `<option value="${l}" ${this.filterLevel === l ? 'selected' : ''}>Level ${l}</option>`).join('')}
              </select>
              <button id="lec-new-card-btn" class="btn btn-primary btn-sm">+ New Card</button>
            </div>
          </div>
          <div class="lec-list">
            ${list.map(c => `
              <div class="lec-item">
                <div>
                  <span class="pill pill-cyan">L${c.levelId}</span>
                  <strong>${this._esc(c.title)}</strong>
                  <div class="muted small">${this._esc(c.concept)}</div>
                </div>
                <div class="lec-item-actions">
                  <button class="btn btn-ghost btn-xs preview-c-btn" data-id="${c.id}">Preview</button>
                  <button class="btn btn-secondary btn-xs edit-c-btn" data-id="${c.id}">Edit</button>
                  <button class="btn btn-danger-outline btn-xs del-c-btn" data-id="${c.id}">Delete</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="glass-card">
          <h3>${editingCard ? `Edit Card: ${this._esc(editingCard.title)}` : 'Add New Learning Card'}</h3>
          <form id="lec-card-form" class="cyber-form">
            <div class="form-row-2">
              <label>Level
                <select name="levelId" class="cyber-input">
                  ${[1, 2, 3, 4, 5].map(l => `<option value="${l}" ${editingCard && Number(editingCard.levelId) === l ? 'selected' : ''}>Level ${l}</option>`).join('')}
                </select>
              </label>
              <label>Topic
                <input name="topic" class="cyber-input" required value="${this._esc(editingCard?.topic || 'Password Security')}">
              </label>
            </div>
            <label>Title <input name="title" class="cyber-input" required value="${this._esc(editingCard?.title || '')}"></label>
            <label>Concept Subtitle <input name="concept" class="cyber-input" required value="${this._esc(editingCard?.concept || '')}"></label>
            <label>Explanation <textarea name="explanation" rows="3" class="cyber-input" required>${this._esc(editingCard?.explanation || '')}</textarea></label>
            <label>Real-World Example <textarea name="realWorldExample" rows="2" class="cyber-input" required>${this._esc(editingCard?.realWorldExample || '')}</textarea></label>
            <label>Best Practices (one per line)
              <textarea name="bestPractices" rows="3" class="cyber-input" required>${this._esc((editingCard?.bestPractices || []).join('\n'))}</textarea>
            </label>
            <label>Knowledge-Check Question
              <input name="kcQuestion" class="cyber-input" required value="${this._esc(editingCard?.knowledgeCheck?.question || '')}">
            </label>
            <label>Knowledge-Check Options (one per line, 3 options)
              <textarea name="kcOptions" rows="3" class="cyber-input" required>${this._esc((editingCard?.knowledgeCheck?.options || ['', '', '']).join('\n'))}</textarea>
            </label>
            <div class="form-row-2">
              <label>Correct Option Index (0, 1, or 2)
                <input type="number" min="0" max="2" name="kcCorrect" class="cyber-input" value="${editingCard?.knowledgeCheck?.correctIndex ?? 0}">
              </label>
              <label>Infographic Theme
                <select name="infographic" class="cyber-input">
                  ${['password_entropy', 'mfa_flow', 'virus_vs_worm', 'phishing_anatomy', 'firewall_rules', 'ir_lifecycle'].map(k => `
                    <option value="${k}" ${editingCard?.infographic === k ? 'selected' : ''}>${k}</option>
                  `).join('')}
                </select>
              </label>
            </div>
            <label>Knowledge-Check Explanation
              <textarea name="kcExplanation" rows="2" class="cyber-input" required>${this._esc(editingCard?.knowledgeCheck?.explanation || '')}</textarea>
            </label>
            <div class="inline-form">
              <button type="submit" class="btn btn-primary btn-sm">Save Learning Card</button>
              ${editingCard ? '<button type="button" id="cancel-c-edit" class="btn btn-ghost btn-sm">Cancel Edit</button>' : ''}
            </div>
          </form>
        </div>
      </div>
    `;

    container.querySelector('#lec-card-lvl-filter').addEventListener('change', (e) => {
      this.filterLevel = Number(e.target.value);
      this.render();
    });
    container.querySelector('#lec-new-card-btn').addEventListener('click', () => {
      this.editingCardId = null;
      this.render();
    });
    container.querySelector('#cancel-c-edit')?.addEventListener('click', () => {
      this.editingCardId = null;
      this.render();
    });
    container.querySelectorAll('.preview-c-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = contentManager.cards.find(c => c.id === btn.dataset.id);
        if (card) this.handlers.onPreviewCard?.(card);
      });
    });
    container.querySelectorAll('.edit-c-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.editingCardId = btn.dataset.id;
        this.render();
      });
    });
    container.querySelectorAll('.del-c-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Delete this learning card?')) {
          contentManager.deleteCard(btn.dataset.id);
          if (this.editingCardId === btn.dataset.id) this.editingCardId = null;
          this.render();
        }
      });
    });

    container.querySelector('#lec-card-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const opts = String(fd.get('kcOptions')).split('\n').map(s => s.trim()).filter(Boolean);
      const card = {
        id: editingCard ? editingCard.id : `custom_c_${Date.now()}`,
        levelId: Number(fd.get('levelId')),
        topic: String(fd.get('topic')).trim(),
        title: String(fd.get('title')).trim(),
        concept: String(fd.get('concept')).trim(),
        infographic: String(fd.get('infographic')),
        explanation: String(fd.get('explanation')).trim(),
        realWorldExample: String(fd.get('realWorldExample')).trim(),
        bestPractices: String(fd.get('bestPractices')).split('\n').map(s => s.trim()).filter(Boolean),
        knowledgeCheck: {
          question: String(fd.get('kcQuestion')).trim(),
          options: opts.length >= 2 ? opts : ['Option A', 'Option B', 'Option C'],
          correctIndex: Math.min(Math.max(0, Number(fd.get('kcCorrect')) || 0), Math.max(0, opts.length - 1)),
          explanation: String(fd.get('kcExplanation')).trim()
        }
      };
      contentManager.upsertCard(card);
      audio.playSFX('correct');
      this.editingCardId = null;
      this.render();
    });
  }

  _renderQuestionsTab(container) {
    const editingQ = this.editingQuestionId
      ? contentManager.questions.find(q => q.id === this.editingQuestionId)
      : null;

    const list = this.filterLevel === 0
      ? contentManager.questions
      : contentManager.questions.filter(q => Number(q.levelId) === this.filterLevel);

    container.innerHTML = `
      <div class="glass-card io-bar">
        <div class="inline-form">
          <button id="export-bank-btn" class="btn btn-secondary btn-sm">Export Question Bank JSON</button>
          <label class="btn btn-secondary btn-sm file-label">
            Import Question Bank JSON
            <input type="file" id="import-bank-input" accept=".json" hidden>
          </label>
        </div>
        <span id="import-status" class="muted small"></span>
      </div>

      <div class="lec-two-col">
        <div class="glass-card">
          <div class="card-toolbar">
            <h3>Assessment Questions (${list.length})</h3>
            <div class="inline-form">
              <select id="lec-q-lvl-filter" class="cyber-input input-sm">
                <option value="0" ${this.filterLevel === 0 ? 'selected' : ''}>All Levels</option>
                ${[1, 2, 3, 4, 5].map(l => `<option value="${l}" ${this.filterLevel === l ? 'selected' : ''}>Level ${l}</option>`).join('')}
              </select>
              <button id="lec-new-q-btn" class="btn btn-primary btn-sm">+ New Question</button>
            </div>
          </div>
          <div class="lec-list">
            ${list.map(q => `
              <div class="lec-item">
                <div>
                  <span class="pill pill-cyan">L${q.levelId}</span>
                  <span class="pill pill-purple">${this._esc(q.type)}</span>
                  <div class="q-preview-text">${this._esc(q.question)}</div>
                </div>
                <div class="lec-item-actions">
                  <button class="btn btn-secondary btn-xs edit-q-btn" data-id="${q.id}">Edit</button>
                  <button class="btn btn-danger-outline btn-xs del-q-btn" data-id="${q.id}">Delete</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="glass-card">
          <h3>${editingQ ? `Edit Question (${editingQ.id})` : 'Add Assessment Question'}</h3>
          <form id="lec-q-form" class="cyber-form">
            <div class="form-row-2">
              <label>Level
                <select name="levelId" class="cyber-input">
                  ${[1, 2, 3, 4, 5].map(l => `<option value="${l}" ${editingQ && Number(editingQ.levelId) === l ? 'selected' : ''}>Level ${l}</option>`).join('')}
                </select>
              </label>
              <label>Question Type
                <select name="type" class="cyber-input">
                  ${['decision_gate', 'mcq', 'true_false', 'scenario', 'threat_id'].map(t => `<option value="${t}" ${editingQ?.type === t ? 'selected' : ''}>${t}</option>`).join('')}
                </select>
              </label>
            </div>
            <label>Topic <input name="topic" class="cyber-input" required value="${this._esc(editingQ?.topic || 'Password Security')}"></label>
            <label>Question Prompt <textarea name="question" rows="2" class="cyber-input" required>${this._esc(editingQ?.question || '')}</textarea></label>
            <label>Answer Options (one per line; use 3 options for 3-lane Decision Gates)
              <textarea name="options" rows="3" class="cyber-input" required>${this._esc((editingQ?.options || ['', '', '']).join('\n'))}</textarea>
            </label>
            <label>Correct Option Index (0 = first line, 1 = second, 2 = third)
              <input type="number" min="0" max="5" name="correctIndex" class="cyber-input" value="${editingQ?.correctIndex ?? 0}">
            </label>
            <label>Explanation for Correct Answer
              <textarea name="correctExplanation" rows="2" class="cyber-input" required>${this._esc(editingQ?.correctExplanation || '')}</textarea>
            </label>
            <label>Explanation for Incorrect Answer
              <textarea name="wrongExplanation" rows="2" class="cyber-input" required>${this._esc(editingQ?.wrongExplanation || '')}</textarea>
            </label>
            <div class="inline-form">
              <button type="submit" class="btn btn-primary btn-sm">Save Question</button>
              ${editingQ ? '<button type="button" id="cancel-q-edit" class="btn btn-ghost btn-sm">Cancel</button>' : ''}
            </div>
          </form>
        </div>
      </div>
    `;

    container.querySelector('#export-bank-btn').addEventListener('click', () => {
      const jsonStr = contentManager.exportQuestionBank();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'CyberSurfers_QuestionBank.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    container.querySelector('#import-bank-input').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const statusEl = container.querySelector('#import-status');
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const counts = contentManager.importQuestionBank(parsed);
        audio.playSFX('correct');
        statusEl.textContent = `Imported successfully! (${counts.questions} questions, ${counts.cards} cards)`;
        this.render();
      } catch (err) {
        audio.playSFX('wrong');
        statusEl.textContent = `Import error: ${err.message}`;
      }
    });

    container.querySelector('#lec-q-lvl-filter').addEventListener('change', (e) => {
      this.filterLevel = Number(e.target.value);
      this.render();
    });
    container.querySelector('#lec-new-q-btn').addEventListener('click', () => {
      this.editingQuestionId = null;
      this.render();
    });
    container.querySelector('#cancel-q-edit')?.addEventListener('click', () => {
      this.editingQuestionId = null;
      this.render();
    });
    container.querySelectorAll('.edit-q-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.editingQuestionId = btn.dataset.id;
        this.render();
      });
    });
    container.querySelectorAll('.del-q-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Delete this assessment question?')) {
          contentManager.deleteQuestion(btn.dataset.id);
          if (this.editingQuestionId === btn.dataset.id) this.editingQuestionId = null;
          this.render();
        }
      });
    });

    container.querySelector('#lec-q-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const options = String(fd.get('options')).split('\n').map(s => s.trim()).filter(Boolean);
      const qObj = {
        id: editingQ ? editingQ.id : `custom_q_${Date.now()}`,
        levelId: Number(fd.get('levelId')),
        type: String(fd.get('type')),
        topic: String(fd.get('topic')).trim(),
        question: String(fd.get('question')).trim(),
        options: options.length >= 2 ? options : ['Option 1', 'Option 2'],
        correctIndex: Math.min(Math.max(0, Number(fd.get('correctIndex')) || 0), Math.max(0, options.length - 1)),
        correctExplanation: String(fd.get('correctExplanation')).trim(),
        wrongExplanation: String(fd.get('wrongExplanation')).trim()
      };
      contentManager.upsertQuestion(qObj);
      audio.playSFX('correct');
      this.editingQuestionId = null;
      this.render();
    });
  }

  _renderConfigTab(container) {
    const cfg = storage.lecturerConfig;
    container.innerHTML = `
      <div class="glass-card" style="max-width:740px;">
        <h3>Gameplay &amp; Assessment Parameters</h3>
        <form id="lec-config-form" class="cyber-form">
          <div class="form-row-2">
            <label>Game Difficulty
              <select name="difficulty" class="cyber-input">
                <option value="easy" ${cfg.difficulty === 'easy' ? 'selected' : ''}>Easy (Slower obstacles &amp; spacing)</option>
                <option value="normal" ${cfg.difficulty === 'normal' ? 'selected' : ''}>Normal (Balanced)</option>
                <option value="hard" ${cfg.difficulty === 'hard' ? 'selected' : ''}>Hard (Faster speed &amp; tighter waves)</option>
              </select>
            </label>
            <label>Learning Checkpoint Frequency (metres)
              <input type="number" name="checkpointDistance" min="200" max="1000" step="50" class="cyber-input" value="${cfg.checkpointDistance || 500}">
            </label>
          </div>
          <label>Minimum Assessment Passing Mark (%)
            <input type="number" name="passingMark" min="50" max="100" step="5" class="cyber-input" value="${cfg.passingMark || 70}">
          </label>

          <div class="level-toggles-box">
            <h4>Enable / Disable Individual Missions</h4>
            ${contentManager.levels.map(l => `
              <label class="toggle-row">
                <input type="checkbox" name="lvl_${l.id}" ${cfg.enabledLevels[l.id] !== false ? 'checked' : ''}>
                <span>Level ${l.id}: ${this._esc(l.name)} (${this._esc(l.topic)})</span>
              </label>
            `).join('')}
          </div>

          <div class="inline-form">
            <button type="submit" class="btn btn-primary">Save Configuration</button>
            <span id="cfg-saved-msg" class="text-green small"></span>
          </div>
        </form>
      </div>
    `;

    container.querySelector('#lec-config-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const enabledLevels = {};
      for (let i = 1; i <= 5; i++) {
        enabledLevels[i] = fd.get(`lvl_${i}`) === 'on';
      }
      storage.saveLecturerConfig({
        difficulty: String(fd.get('difficulty')),
        checkpointDistance: Math.max(200, Number(fd.get('checkpointDistance')) || 500),
        passingMark: Math.min(100, Math.max(50, Number(fd.get('passingMark')) || 70)),
        enabledLevels
      });
      audio.playSFX('correct');
      container.querySelector('#cfg-saved-msg').textContent = 'Configuration saved successfully!';
    });
  }

  _renderResultsTab(container) {
    storage.syncStudentRecord();
    const records = storage.getStudentRecords();
    const history = storage.profile.academic.history || [];

    container.innerHTML = `
      <div class="glass-card">
        <div class="card-toolbar">
          <h3>Locally Stored Student Assessment Records</h3>
          <button id="lec-export-csv" class="btn btn-primary btn-sm">Export All Results to CSV</button>
        </div>
        <div class="table-wrap">
          <table class="cyber-table">
            <thead>
              <tr><th>Student ID</th><th>Name</th><th>Highest Level</th><th>Questions</th><th>Accuracy</th><th>Cards Done</th><th>XP</th><th>Last Played</th></tr>
            </thead>
            <tbody>
              ${records.map(r => `
                <tr>
                  <td><code>${this._esc(r.studentId)}</code></td>
                  <td><strong>${this._esc(r.studentName)}</strong></td>
                  <td>L${r.highestLevel}</td>
                  <td>${r.questionsCorrect}/${r.questionsAttempted}</td>
                  <td class="${r.accuracy >= (storage.lecturerConfig.passingMark || 70) ? 'text-green' : 'text-amber'}"><strong>${r.accuracy}%</strong></td>
                  <td>${r.cardsCompleted}</td>
                  <td>${r.totalXP}</td>
                  <td>${new Date(r.lastPlayedAt).toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <h3 style="margin-top:22px;">Mission Run Log (Current Device)</h3>
        <div class="table-wrap">
          <table class="cyber-table">
            <thead>
              <tr><th>Timestamp</th><th>Student</th><th>Level</th><th>Gameplay Score</th><th>Correct / Attempted</th><th>Accuracy</th><th>Pass</th></tr>
            </thead>
            <tbody>
              ${history.length > 0
                ? history.map(h => `
                  <tr>
                    <td>${new Date(h.date).toLocaleString()}</td>
                    <td>${this._esc(h.studentName)}</td>
                    <td>Level ${h.levelId}</td>
                    <td>${h.gameplayScore}</td>
                    <td>${h.questionsCorrect}/${h.questionsAttempted}</td>
                    <td><strong>${h.accuracy}%</strong></td>
                    <td>${h.passed ? 'PASS' : 'FAIL'}</td>
                  </tr>
                `).join('')
                : '<tr><td colspan="7" class="muted center-text">No completed mission runs logged yet.</td></tr>'
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector('#lec-export-csv').addEventListener('click', () => {
      audio.playSFX('click');
      const rows = [
        ['Student ID', 'Student Name', 'Highest Level', 'Total XP', 'Questions Attempted', 'Questions Correct', 'Accuracy (%)', 'Cards Completed', 'Achievements', 'Last Played'],
        ...records.map(r => [r.studentId, r.studentName, r.highestLevel, r.totalXP, r.questionsAttempted, r.questionsCorrect, r.accuracy, r.cardsCompleted, r.achievementsCount, r.lastPlayedAt])
      ];
      const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'CyberSurfers_Lecturer_StudentResults.csv';
      a.click();
      URL.revokeObjectURL(url);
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
