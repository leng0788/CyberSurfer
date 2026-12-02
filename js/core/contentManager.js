/**
 * contentManager.js
 * Loads separate JSON files for levels, learning cards, questions, characters, and power-ups.
 * Merges Lecturer Mode localStorage overrides seamlessly so lecturers can edit content
 * without modifying core code.
 */

import { storage } from './storage.js';

class ContentManager {
  constructor() {
    this.levels = [];
    this.baseCards = [];
    this.baseQuestions = [];
    this.cards = [];
    this.questions = [];
    this.characters = [];
    this.powerups = [];
    this.loaded = false;
  }

  async loadAll() {
    const [levels, cards, questions, characters, powerups] = await Promise.all([
      this._fetchJSON('./data/levels.json'),
      this._fetchJSON('./data/learning-cards.json'),
      this._fetchJSON('./data/questions.json'),
      this._fetchJSON('./data/characters.json'),
      this._fetchJSON('./data/powerups.json')
    ]);

    this.levels = levels;
    this.baseCards = cards;
    this.baseQuestions = questions;
    this.characters = characters;
    this.powerups = powerups;

    this.applyOverrides();
    this.loaded = true;
    return this;
  }

  async _fetchJSON(url) {
    const embedded = window.__CYBER_SURFERS_DATA__;
    if (window.location.protocol === 'file:' && embedded && embedded[url]) {
      return structuredClone(embedded[url]);
    }
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`);
      return await res.json();
    } catch (err) {
      if (embedded && embedded[url]) {
        return structuredClone(embedded[url]);
      }
      throw err;
    }
  }

  applyOverrides() {
    const cardOverride = storage.getLecturerCardsOverride();
    const qOverride = storage.getLecturerQuestionsOverride();
    this.cards = Array.isArray(cardOverride) && cardOverride.length > 0 ? cardOverride : structuredClone(this.baseCards);
    this.questions = Array.isArray(qOverride) && qOverride.length > 0 ? qOverride : structuredClone(this.baseQuestions);
  }

  getLevel(levelId) {
    return this.levels.find(l => l.id === Number(levelId)) || this.levels[0];
  }

  getCardsForLevel(levelId) {
    return this.cards.filter(c => Number(c.levelId) === Number(levelId));
  }

  getQuestionsForLevel(levelId, filterType = null) {
    return this.questions.filter(q => {
      const lvlMatch = Number(q.levelId) === Number(levelId);
      if (!lvlMatch) return false;
      if (!filterType) return true;
      return q.type === filterType;
    });
  }

  getGateQuestionsForLevel(levelId) {
    // Questions suitable for 3-lane interactive decision gates (exactly 3 options)
    const exact = this.questions.filter(q => Number(q.levelId) === Number(levelId) && q.options && q.options.length === 3);
    if (exact.length > 0) return exact;
    return this.questions.filter(q => q.options && q.options.length === 3);
  }

  getCharacter(id) {
    return this.characters.find(c => c.id === id) || this.characters[0];
  }

  getPowerup(id) {
    return this.powerups.find(p => p.id === id) || this.powerups[0];
  }

  // Lecturer CRUD helpers
  upsertCard(card) {
    const idx = this.cards.findIndex(c => c.id === card.id);
    if (idx >= 0) this.cards[idx] = card;
    else this.cards.push(card);
    storage.saveLecturerCardsOverride(this.cards);
  }

  deleteCard(cardId) {
    this.cards = this.cards.filter(c => c.id !== cardId);
    storage.saveLecturerCardsOverride(this.cards);
  }

  upsertQuestion(q) {
    const idx = this.questions.findIndex(item => item.id === q.id);
    if (idx >= 0) this.questions[idx] = q;
    else this.questions.push(q);
    storage.saveLecturerQuestionsOverride(this.questions);
  }

  deleteQuestion(qId) {
    this.questions = this.questions.filter(q => q.id !== qId);
    storage.saveLecturerQuestionsOverride(this.questions);
  }

  importQuestionBank(jsonData) {
    if (Array.isArray(jsonData)) {
      this.questions = jsonData;
      storage.saveLecturerQuestionsOverride(this.questions);
      return { questions: this.questions.length, cards: this.cards.length };
    }
    if (jsonData && typeof jsonData === 'object') {
      if (Array.isArray(jsonData.questions)) {
        this.questions = jsonData.questions;
        storage.saveLecturerQuestionsOverride(this.questions);
      }
      if (Array.isArray(jsonData.learningCards)) {
        this.cards = jsonData.learningCards;
        storage.saveLecturerCardsOverride(this.cards);
      }
      return { questions: this.questions.length, cards: this.cards.length };
    }
    throw new Error('Invalid JSON structure. Expected an array of questions or { questions, learningCards }.');
  }

  exportQuestionBank() {
    return JSON.stringify({
      exportedAt: new Date().toISOString(),
      version: '1.0',
      learningCards: this.cards,
      questions: this.questions
    }, null, 2);
  }

  resetToDefaults() {
    storage.resetLecturerOverrides();
    this.applyOverrides();
  }
}

export const contentManager = new ContentManager();
