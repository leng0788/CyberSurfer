/**
 * storage.js
 * Manages all localStorage persistence for Cyber Surfers:
 * - Student profile & progress
 * - Separate gameplay scores and academic assessment metrics
 * - Level unlocks (>= passingMark accuracy)
 * - Character unlocks, achievements, daily challenges, local leaderboard
 * - Settings & Lecturer Mode content/config overrides
 */

const STORAGE_KEYS = {
  PROFILE: 'cybersurfers_profile_v1',
  SETTINGS: 'cybersurfers_settings_v1',
  LEADERBOARD: 'cybersurfers_leaderboard_v1',
  STUDENT_RECORDS: 'cybersurfers_student_records_v1',
  LECTURER_CONFIG: 'cybersurfers_lecturer_config_v1',
  LECTURER_CARDS: 'cybersurfers_lecturer_cards_v1',
  LECTURER_QUESTIONS: 'cybersurfers_lecturer_questions_v1'
};

export const ACHIEVEMENTS_CATALOG = [
  {
    id: 'password_master',
    title: 'Password Master',
    desc: 'Achieve 70%+ assessment accuracy in Level 1 (Cyber City).',
    topic: 'Password Security',
    icon: 'key'
  },
  {
    id: 'malware_hunter',
    title: 'Malware Hunter',
    desc: 'Achieve 70%+ assessment accuracy in Level 2 (Malware Zone).',
    topic: 'Malware Defense',
    icon: 'bug'
  },
  {
    id: 'phishing_detective',
    title: 'Phishing Detective',
    desc: 'Achieve 70%+ assessment accuracy in Level 3 (Phishing District).',
    topic: 'Phishing & Social Engineering',
    icon: 'hook'
  },
  {
    id: 'firewall_guardian',
    title: 'Firewall Guardian',
    desc: 'Achieve 70%+ assessment accuracy in Level 4 (Network Fortress).',
    topic: 'Network Security',
    icon: 'shield'
  },
  {
    id: 'encryption_expert',
    title: 'Encryption Expert',
    desc: 'Collect 5 Encryption Keys or complete all Encryption learning cards.',
    topic: 'Cryptography',
    icon: 'lock'
  },
  {
    id: 'cybersecurity_champion',
    title: 'Cybersecurity Champion',
    desc: 'Defeat the ShadowNet Overlord and pass Level 5 with 70%+ accuracy.',
    topic: 'Incident Response',
    icon: 'crown'
  },
  {
    id: 'scholar_sentinel',
    title: 'Knowledge Archivist',
    desc: 'Unlock and study at least 15 Cybersecurity Learning Cards.',
    topic: 'Continuous Learning',
    icon: 'book'
  },
  {
    id: 'streak_defender',
    title: 'Zero-Day Streak',
    desc: 'Answer 10 cybersecurity questions correctly in a row.',
    topic: 'Precision',
    icon: 'bolt'
  }
];

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function createDailyChallenges(dateKey) {
  return {
    date: dateKey,
    items: [
      { id: 'dc_questions', title: 'Answer 5 Cybersecurity Questions Correctly', target: 5, progress: 0, rewardCoins: 150, rewardXP: 200, claimed: false },
      { id: 'dc_distance', title: 'Travel 1,500m Across the Cyber Grid', target: 1500, progress: 0, rewardCoins: 120, rewardXP: 150, claimed: false },
      { id: 'dc_cards', title: 'Complete 2 Learning Checkpoints', target: 2, progress: 0, rewardCoins: 180, rewardXP: 250, claimed: false }
    ]
  };
}

export function getDefaultProfile() {
  const today = getTodayKey();
  return {
    studentName: 'Agent Alex',
    studentId: 'IT-' + String(Math.floor(10000 + Math.random() * 90000)),
    currentLevel: 1,
    highestUnlockedLevel: 1,
    selectedCharacter: 'nova',
    unlockedCharacters: ['nova'],
    totalXP: 0,
    totalCoins: 0,
    totalDistance: 0,
    highScore: 0,
    bestStreak: 0,
    currentStreak: 0,
    encryptionKeysCollected: 0,
    unlockedCards: [],
    completedCards: [],
    achievements: [],
    // Academic performance kept strictly separate from gameplay score
    academic: {
      totalAttempted: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      byLevel: {
        1: { attempted: 0, correct: 0, bestAccuracy: 0, passed: false },
        2: { attempted: 0, correct: 0, bestAccuracy: 0, passed: false },
        3: { attempted: 0, correct: 0, bestAccuracy: 0, passed: false },
        4: { attempted: 0, correct: 0, bestAccuracy: 0, passed: false },
        5: { attempted: 0, correct: 0, bestAccuracy: 0, passed: false }
      },
      byTopic: {
        'Password Security': { attempted: 0, correct: 0 },
        'Malware Defense': { attempted: 0, correct: 0 },
        'Phishing & Social Engineering': { attempted: 0, correct: 0 },
        'Network Security': { attempted: 0, correct: 0 },
        'Incident Response': { attempted: 0, correct: 0 }
      },
      history: [] // Recent level reports
    },
    dailyChallenges: createDailyChallenges(today),
    lastPlayedAt: new Date().toISOString()
  };
}

export function getDefaultSettings() {
  return {
    musicVolume: 0.45,
    sfxVolume: 0.7,
    muted: false,
    graphicsQuality: 'high', // low | medium | high
    gameSpeed: 'normal', // relaxed | normal | turbo
    reducedMotion: false,
    highContrast: false,
    largeText: false,
    extendedGateTime: false,
    showTouchControls: 'off' // off (swipe & keyboard controls)
  };
}

export function getDefaultLecturerConfig() {
  return {
    difficulty: 'normal', // easy | normal | hard
    checkpointDistance: 500, // metres
    passingMark: 70, // percentage
    enabledLevels: { 1: true, 2: true, 3: true, 4: true, 5: true }
  };
}

class StorageManager {
  constructor() {
    this.profile = this.loadProfile();
    this.settings = this.loadSettings();
    this.lecturerConfig = this.loadLecturerConfig();
    this.ensureDailyChallenges();
  }

  safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  safeSave(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn('Storage save failed:', err);
    }
  }

  loadProfile() {
    const def = getDefaultProfile();
    const saved = this.safeParse(STORAGE_KEYS.PROFILE, null);
    if (!saved) return def;
    const merged = {
      ...def,
      ...saved,
      academic: {
        ...def.academic,
        ...(saved.academic || {}),
        byLevel: { ...def.academic.byLevel, ...((saved.academic && saved.academic.byLevel) || {}) },
        byTopic: { ...def.academic.byTopic, ...((saved.academic && saved.academic.byTopic) || {}) }
      }
    };
    return merged;
  }

  saveProfile() {
    this.profile.lastPlayedAt = new Date().toISOString();
    this.safeSave(STORAGE_KEYS.PROFILE, this.profile);
    this.syncStudentRecord();
  }

  loadSettings() {
    return { ...getDefaultSettings(), ...this.safeParse(STORAGE_KEYS.SETTINGS, {}) };
  }

  saveSettings(partial) {
    this.settings = { ...this.settings, ...partial };
    this.safeSave(STORAGE_KEYS.SETTINGS, this.settings);
    return this.settings;
  }

  loadLecturerConfig() {
    const def = getDefaultLecturerConfig();
    const saved = this.safeParse(STORAGE_KEYS.LECTURER_CONFIG, null);
    if (!saved) return def;
    return {
      ...def,
      ...saved,
      enabledLevels: { ...def.enabledLevels, ...(saved.enabledLevels || {}) }
    };
  }

  saveLecturerConfig(cfg) {
    this.lecturerConfig = {
      ...this.lecturerConfig,
      ...cfg,
      enabledLevels: { ...this.lecturerConfig.enabledLevels, ...(cfg.enabledLevels || {}) }
    };
    this.safeSave(STORAGE_KEYS.LECTURER_CONFIG, this.lecturerConfig);
    return this.lecturerConfig;
  }

  ensureDailyChallenges() {
    const today = getTodayKey();
    if (!this.profile.dailyChallenges || this.profile.dailyChallenges.date !== today) {
      this.profile.dailyChallenges = createDailyChallenges(today);
      this.saveProfile();
    }
  }

  updateDailyChallenge(id, increment) {
    this.ensureDailyChallenges();
    const item = this.profile.dailyChallenges.items.find(c => c.id === id);
    if (!item || item.claimed) return null;
    item.progress = Math.min(item.target, item.progress + increment);
    if (item.progress >= item.target && !item.claimed) {
      item.claimed = true;
      this.profile.totalCoins += item.rewardCoins;
      this.profile.totalXP += item.rewardXP;
      this.saveProfile();
      return item;
    }
    this.saveProfile();
    return null;
  }

  recordAnswer({ levelId, topic, isCorrect }) {
    const ac = this.profile.academic;
    ac.totalAttempted += 1;
    if (isCorrect) {
      ac.totalCorrect += 1;
      this.profile.currentStreak += 1;
      if (this.profile.currentStreak > this.profile.bestStreak) {
        this.profile.bestStreak = this.profile.currentStreak;
      }
      this.updateDailyChallenge('dc_questions', 1);
    } else {
      ac.totalIncorrect += 1;
      this.profile.currentStreak = 0;
    }

    if (ac.byLevel[levelId]) {
      ac.byLevel[levelId].attempted += 1;
      if (isCorrect) ac.byLevel[levelId].correct += 1;
    }

    if (topic) {
      if (!ac.byTopic[topic]) ac.byTopic[topic] = { attempted: 0, correct: 0 };
      ac.byTopic[topic].attempted += 1;
      if (isCorrect) ac.byTopic[topic].correct += 1;
    }

    const newlyUnlocked = this.evaluateAchievements();
    this.saveProfile();
    return newlyUnlocked;
  }

  unlockCard(cardId, completed = false) {
    if (!this.profile.unlockedCards.includes(cardId)) {
      this.profile.unlockedCards.push(cardId);
    }
    if (completed && !this.profile.completedCards.includes(cardId)) {
      this.profile.completedCards.push(cardId);
      this.updateDailyChallenge('dc_cards', 1);
    }
    const newlyUnlocked = this.evaluateAchievements();
    this.saveProfile();
    return newlyUnlocked;
  }

  recordRunCompletion({
    levelId,
    gameplayScore,
    distance,
    coinsEarned,
    xpEarned,
    runAttempted,
    runCorrect,
    bossDefeated = false
  }) {
    const passingMark = this.lecturerConfig.passingMark || 70;
    const accuracy = runAttempted > 0 ? Math.round((runCorrect / runAttempted) * 100) : 0;
    const passed = runAttempted > 0 && accuracy >= passingMark;

    this.profile.totalCoins += coinsEarned;
    this.profile.totalXP += xpEarned;
    this.profile.totalDistance += Math.round(distance);
    if (gameplayScore > this.profile.highScore) {
      this.profile.highScore = Math.round(gameplayScore);
    }

    const lvlStats = this.profile.academic.byLevel[levelId];
    if (lvlStats) {
      if (accuracy > lvlStats.bestAccuracy) lvlStats.bestAccuracy = accuracy;
      if (passed) {
        lvlStats.passed = true;
        if (levelId >= this.profile.highestUnlockedLevel && levelId < 5) {
          this.profile.highestUnlockedLevel = levelId + 1;
        }
      }
    }

    const report = {
      id: Date.now(),
      date: new Date().toISOString(),
      studentName: this.profile.studentName,
      levelId,
      gameplayScore: Math.round(gameplayScore),
      distance: Math.round(distance),
      coinsEarned,
      xpEarned,
      questionsAttempted: runAttempted,
      questionsCorrect: runCorrect,
      accuracy,
      passed,
      bossDefeated
    };

    this.profile.academic.history.unshift(report);
    if (this.profile.academic.history.length > 50) {
      this.profile.academic.history.length = 50;
    }

    this.updateDailyChallenge('dc_distance', Math.round(distance));
    this.addLeaderboardEntry({
      name: this.profile.studentName,
      gameplayScore: Math.round(gameplayScore),
      xp: this.profile.totalXP,
      accuracy: this.getOverallAccuracy(),
      level: levelId,
      date: report.date
    });

    const newlyUnlocked = this.evaluateAchievements(bossDefeated);
    this.saveProfile();
    return { report, newlyUnlocked, passingMark };
  }

  getOverallAccuracy() {
    const { totalAttempted, totalCorrect } = this.profile.academic;
    if (!totalAttempted) return 0;
    return Math.round((totalCorrect / totalAttempted) * 100);
  }

  evaluateAchievements(bossDefeated = false) {
    const newly = [];
    const add = (id) => {
      if (!this.profile.achievements.includes(id)) {
        this.profile.achievements.push(id);
        const found = ACHIEVEMENTS_CATALOG.find(a => a.id === id);
        if (found) newly.push(found);
      }
    };
    const byLvl = this.profile.academic.byLevel;
    const passMark = this.lecturerConfig.passingMark || 70;
    if (byLvl[1] && (byLvl[1].passed || byLvl[1].bestAccuracy >= passMark)) add('password_master');
    if (byLvl[2] && (byLvl[2].passed || byLvl[2].bestAccuracy >= passMark)) add('malware_hunter');
    if (byLvl[3] && (byLvl[3].passed || byLvl[3].bestAccuracy >= passMark)) add('phishing_detective');
    if (byLvl[4] && (byLvl[4].passed || byLvl[4].bestAccuracy >= passMark)) add('firewall_guardian');
    if (this.profile.encryptionKeysCollected >= 5 || this.profile.completedCards.includes('l4_c2')) add('encryption_expert');
    if (bossDefeated || (byLvl[5] && byLvl[5].passed)) add('cybersecurity_champion');
    if (this.profile.unlockedCards.length >= 15) add('scholar_sentinel');
    if (this.profile.bestStreak >= 10) add('streak_defender');
    return newly;
  }

  getLeaderboard() {
    const seeded = [
      { name: 'Agent Maya Lin', gameplayScore: 14800, xp: 3450, accuracy: 94, level: 5, date: '2026-11-28T09:00:00Z' },
      { name: 'Cyber Kaelen', gameplayScore: 11250, xp: 2600, accuracy: 88, level: 4, date: '2026-11-29T14:20:00Z' },
      { name: 'SecOps Priya', gameplayScore: 9600, xp: 2150, accuracy: 91, level: 4, date: '2026-11-30T11:10:00Z' },
      { name: 'NetRunner Kai', gameplayScore: 7450, xp: 1480, accuracy: 82, level: 3, date: '2026-12-01T08:45:00Z' },
      { name: 'ByteGuard Sam', gameplayScore: 5100, xp: 920, accuracy: 76, level: 2, date: '2026-12-01T16:30:00Z' }
    ];
    const list = this.safeParse(STORAGE_KEYS.LEADERBOARD, seeded);
    return list.sort((a, b) => b.gameplayScore - a.gameplayScore).slice(0, 15);
  }

  addLeaderboardEntry(entry) {
    const list = this.getLeaderboard();
    list.push(entry);
    list.sort((a, b) => b.gameplayScore - a.gameplayScore);
    this.safeSave(STORAGE_KEYS.LEADERBOARD, list.slice(0, 15));
  }

  syncStudentRecord() {
    const records = this.getStudentRecords();
    const idx = records.findIndex(r => r.studentId === this.profile.studentId);
    const summary = {
      studentId: this.profile.studentId,
      studentName: this.profile.studentName,
      highestLevel: this.profile.highestUnlockedLevel,
      totalXP: this.profile.totalXP,
      totalCoins: this.profile.totalCoins,
      totalDistance: this.profile.totalDistance,
      questionsAttempted: this.profile.academic.totalAttempted,
      questionsCorrect: this.profile.academic.totalCorrect,
      accuracy: this.getOverallAccuracy(),
      cardsCompleted: this.profile.completedCards.length,
      achievementsCount: this.profile.achievements.length,
      lastPlayedAt: this.profile.lastPlayedAt
    };
    if (idx >= 0) records[idx] = summary;
    else records.unshift(summary);
    this.safeSave(STORAGE_KEYS.STUDENT_RECORDS, records);
  }

  getStudentRecords() {
    return this.safeParse(STORAGE_KEYS.STUDENT_RECORDS, []);
  }

  // Lecturer custom overrides
  getLecturerCardsOverride() {
    return this.safeParse(STORAGE_KEYS.LECTURER_CARDS, null);
  }

  saveLecturerCardsOverride(cards) {
    this.safeSave(STORAGE_KEYS.LECTURER_CARDS, cards);
  }

  getLecturerQuestionsOverride() {
    return this.safeParse(STORAGE_KEYS.LECTURER_QUESTIONS, null);
  }

  saveLecturerQuestionsOverride(questions) {
    this.safeSave(STORAGE_KEYS.LECTURER_QUESTIONS, questions);
  }

  resetLecturerOverrides() {
    try {
      localStorage.removeItem(STORAGE_KEYS.LECTURER_CARDS);
      localStorage.removeItem(STORAGE_KEYS.LECTURER_QUESTIONS);
      localStorage.removeItem(STORAGE_KEYS.LECTURER_CONFIG);
    } catch (err) {
      console.warn('Storage reset failed:', err);
    }
    this.lecturerConfig = getDefaultLecturerConfig();
  }

  resetStudentProgress() {
    this.profile = getDefaultProfile();
    this.saveProfile();
  }
}

export const storage = new StorageManager();
