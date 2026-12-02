# Cyber Surfers – Cybersecurity Learning Adventure

A 3D WebGL endless runner educational game built with **HTML5, CSS3, JavaScript (ES Modules), and Three.js**, designed for tertiary-level IT students. Inspired by Subway Surfers, **Cyber Surfers** blends fast-paced 3-lane arcade running with structured cybersecurity learning cards, interactive 3-lane decision gates, scenario-based challenges, a Student Learning Dashboard, and a local Lecturer Mode CMS.

---

## How to Launch the Game

Because the game uses modern JavaScript ES Modules and fetches its editable educational JSON banks (`data/*.json`), launch it through any local HTTP server (rather than opening `index.html` directly via `file://`).

### Option 1: Python (Recommended — Zero Install)

Open a terminal in the project folder and run:

```bash
python -m http.server 8080
```

Then open your browser to:

```
http://localhost:8080
```

### Option 2: VS Code Live Server

1. Open this project folder in Visual Studio Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and click **Open with Live Server**.

### Option 3: Node.js (`npx`)

```bash
npx serve .
```

> **Note:** An internet connection is needed to load Three.js (`three@0.160.0`) from jsDelivr CDN and Orbitron/Inter fonts from Google Fonts.

---

## Controls

### Desktop
- **Left Arrow / `A`**: Switch to left lane
- **Right Arrow / `D`**: Switch to right lane
- **Up Arrow / `W` / `Spacebar`**: Jump over low barriers
- **Down Arrow / `S`**: Slide under overhead lasers (or fast-fall while airborne)
- **`Escape`**: Pause / Resume mission

### Mobile & Tablet
- **Swipe Left / Right**: Switch lanes
- **Swipe Up**: Jump
- **Swipe Down**: Slide
- Optional on-screen touch directional buttons (configurable in **Settings**)

---

## Five Cybersecurity Missions

1. **Level 1: Cyber City – Password Security**
   - Password length/entropy, uniqueness & credential stuffing, MFA, password managers, salted hashing & passkeys.
2. **Level 2: Malware Zone – Malware Defense**
   - Viruses vs. worms, Trojans, ransomware & 3-2-1 backups, spyware/keyloggers, antivirus/EDR & patching.
3. **Level 3: Phishing District – Phishing & Social Engineering**
   - Phishing email anatomy, URL/domain inspection, social engineering psychology, spear phishing/smishing/vishing/quishing, safe reporting.
4. **Level 4: Network Fortress – Network Security**
   - Firewalls & DMZs, symmetric vs. asymmetric encryption, VPNs, Evil Twin/MitM risks on public Wi-Fi, Zero Trust.
5. **Level 5: Final Cyber Battle – Integrated Defense & Incident Response**
   - NIST Incident Response lifecycle, Defense in Depth, forensic triage, supply-chain security, security culture, and the **3D ShadowNet Overlord Boss Battle**.

---

## Educational Features

- **500m Safe Learning Checkpoints**: Automatically pauses gameplay every 500 metres (configurable by lecturers) to display an illustrated SVG infographic Learning Card, real-world scenario, best practices, and an immediate-feedback Knowledge Check. Includes **25 learning cards** (5 per level).
- **Cybersecurity Knowledge Library**: Revisit any unlocked learning card at any time.
- **Interactive 3-Lane Decision Gates**: Slows down gameplay so students can read a prompt and switch into the lane representing the safest choice. Correct answers award +100 XP and a bonus power-up; mistakes explain why and let students continue learning.
- **55+ Assessment Questions**: Mix of 3-lane decision gates, MCQs, True/False, realistic scenarios, and threat identification challenges, with educational explanations for both right and wrong answers.
- **Separate Gameplay vs. Academic Scoring**: Students must achieve at least **70%** assessment accuracy (configurable in Lecturer Mode) to unlock the next mission — arcade score alone does not override learning mastery.
- **Cyber Revival Challenge**: Lose all health? Answer a cybersecurity question correctly to revive once per run with restored shields.
- **Student Dashboard**: Displays profile stats, overall accuracy donut chart, per-topic performance bars, revision recommendations, achievement badges, mission history, and **CSV Export**.
- **Lecturer Mode (Local CMS)**: Add, edit, delete, and preview learning cards and questions; import/export JSON question banks; configure difficulty, checkpoint interval, passing marks, and enabled levels; view local student results and export CSV — without editing core code. *(Note: Local browser CMS using `localStorage`, not a centralised authenticated backend.)*

---

## Project Architecture

```text
├── index.html                  # App shell, loading screen, WebGL canvas, HUD & overlays
├── README.md                   # Documentation & launch guide
├── css/
│   ├── main.css                # Core cyberpunk theme, typography, menus, modals
│   ├── hud.css                 # Live HUD, decision gate banner, checkpoint card, toasts
│   └── dashboard.css           # Student Dashboard, Knowledge Library & Lecturer CMS
├── data/
│   ├── levels.json             # 5 themed missions, objectives, speeds & lighting palettes
│   ├── learning-cards.json     # 25 learning cards (5 per level) + knowledge checks
│   ├── questions.json          # 55 assessment & 3-lane decision-gate questions
│   ├── characters.json         # 4 original unlockable 3D cyber agents
│   └── powerups.json           # 7 power-ups with educational metaphor notes
└── js/
    ├── main.js                 # Bootstrap, routing & subsystem orchestration
    ├── core/
    │   ├── storage.js          # localStorage persistence, badges, daily challenges, leaderboard
    │   ├── contentManager.js   # JSON loader + Lecturer Mode override merger
    │   ├── audioManager.js     # Web Audio procedural cyberpunk synth music & SFX
    │   └── inputManager.js     # Desktop keyboard + mobile touch swipe controls
    ├── game/
    │   ├── engine.js           # Three.js WebGL renderer, camera, physics & main loop
    │   ├── characterBuilder.js # Articulated 3D cartoon human agent rig & animations
    │   ├── environment.js      # 5 themed procedural 3D cyber environments
    │   ├── obstacles.js        # Fair, solvable 3-lane obstacle generator & AABB collisions
    │   ├── collectibles.js     # Coins, XP crystals, encrypted bonus lanes & 7 power-ups
    │   ├── decisionGates.js    # 3-lane holographic Decision Gates with slow-mo & 3D text
    │   ├── particles.js        # Particle bursts, shockwaves & ambient cyber dust
    │   └── bossBattle.js       # Level 5 3D ShadowNet Overlord boss entity
    └── ui/
        ├── infographics.js     # Custom SVG educational infographics for learning cards
        ├── menuUI.js           # Main Menu, Levels, Characters, Leaderboard, Settings, How-To
        ├── hudUI.js            # Live HUD, Pause, Game Over + Revival, Level Report
        ├── learningUI.js       # 500m Learning Checkpoint Modal & Knowledge Library
        ├── dashboardUI.js      # Student Dashboard with charts, badges & CSV export
        └── lecturerUI.js       # Lecturer Mode CRUD CMS, JSON I/O & CSV export
```
