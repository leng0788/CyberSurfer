/**
 * decisionGates.js
 * Spawns interactive 3-lane Holographic Decision Gates across all 3 lanes.
 * Slows gameplay smoothly during approach for comfortable reading time,
 * randomises correct lane positions, renders crisp 3D canvas text panels,
 * and evaluates player lane choice upon crossing.
 */

import * as THREE from 'three';
import { LANE_POSITIONS } from './environment.js';

function createGateLabelTexture(laneTitle, text, accentHex = '#00e5ff') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  // Holographic dark translucent backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, 'rgba(9, 24, 52, 0.92)');
  grad.addColorStop(1, 'rgba(13, 35, 72, 0.85)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Neon border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  // Top lane tag
  ctx.fillStyle = accentHex;
  ctx.font = 'bold 34px Orbitron, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(laneTitle, canvas.width / 2, 62);

  // Divider line
  ctx.beginPath();
  ctx.moveTo(48, 84);
  ctx.lineTo(canvas.width - 48, 84);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Wrapped option text
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Inter, Segoe UI, sans-serif';
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  const maxWidth = canvas.width - 64;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const lineHeight = 44;
  const startY = Math.max(145, 220 - ((lines.length - 1) * lineHeight) / 2);
  lines.slice(0, 5).forEach((l, idx) => {
    ctx.fillText(l, canvas.width / 2, startY + idx * lineHeight);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export class DecisionGateManager {
  constructor(scene) {
    this.scene = scene;
    this.activeGate = null;
    this.usedQuestionIds = new Set();
  }

  clear() {
    if (this.activeGate) {
      this._disposeGate(this.activeGate);
      this.activeGate = null;
    }
  }

  resetUsed() {
    this.usedQuestionIds.clear();
  }

  _disposeGate(gate) {
    this.scene.remove(gate.group);
    for (const tex of gate.textures) tex.dispose();
  }

  hasActiveGate() {
    return this.activeGate !== null;
  }

  /**
   * Spawns a 3-lane interactive decision gate for the provided cybersecurity question.
   * Randomises the position of the 3 options across Left / Middle / Right lanes.
   */
  spawnGate(question, zStart = -108) {
    this.clear();
    if (!question || !question.options || question.options.length < 3) return null;

    // Shuffle indices [0, 1, 2] so the correct answer is always randomised across lanes
    const indices = [0, 1, 2];
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    const mappedOptions = indices.map((origIdx, laneIdx) => ({
      lane: laneIdx,
      text: question.options[origIdx],
      isCorrect: origIdx === question.correctIndex
    }));

    const group = new THREE.Group();
    group.position.set(0, 0, zStart);
    const textures = [];
    const laneNames = ['LEFT LANE', 'MIDDLE LANE', 'RIGHT LANE'];
    const laneColors = ['#00e5ff', '#a855f7', '#38bdf8'];

    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x16233d, roughness: 0.35, metalness: 0.7 });

    mappedOptions.forEach((opt, laneIdx) => {
      const lx = LANE_POSITIONS[laneIdx];
      const accentColor = laneColors[laneIdx];
      const neonMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 1.4,
        roughness: 0.2
      });

      // Arch pillars for each lane gate
      [-1.35, 1.35].forEach(px => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.1, 0.28), pillarMat);
        pillar.position.set(lx + px, 2.05, 0);
        group.add(pillar);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.9, 0.32), neonMat);
        strip.position.set(lx + px, 2.05, 0);
        group.add(strip);
      });

      // Top crossbar
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.28, 0.32), neonMat);
      bar.position.set(lx, 4.1, 0);
      group.add(bar);

      // Holographic semi-transparent energy curtain
      const tex = createGateLabelTexture(laneNames[laneIdx], opt.text, accentColor);
      textures.push(tex);
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(2.65, 2.05),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.94, side: THREE.DoubleSide })
      );
      panel.position.set(lx, 2.75, 0.05);
      group.add(panel);

      // Floor indicator pad
      const floorPad = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 2.4),
        new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
      );
      floorPad.rotation.x = -Math.PI / 2;
      floorPad.position.set(lx, 0.04, 0.4);
      group.add(floorPad);
    });

    this.scene.add(group);
    this.usedQuestionIds.add(question.id);

    this.activeGate = {
      question,
      options: mappedOptions,
      group,
      textures,
      resolved: false
    };

    return this.activeGate;
  }

  /**
   * Returns a speed multiplier (< 1) while the student approaches the decision gate
   * to give generous reading & thinking time.
   */
  getSpeedMultiplier(extendedTime = false) {
    if (!this.activeGate || this.activeGate.resolved) return 1;
    const z = this.activeGate.group.position.z;
    if (z > -105 && z < 1) {
      return extendedTime ? 0.34 : 0.48;
    }
    return 1;
  }

  update(dt, speed, playerLane, onResolved) {
    if (!this.activeGate) return;
    const gate = this.activeGate;
    gate.group.position.z += speed * dt;

    // Evaluate when the player passes through the gate line (z >= -0.4)
    if (!gate.resolved && gate.group.position.z >= -0.4) {
      gate.resolved = true;
      const chosen = gate.options[playerLane] || gate.options[1];
      const correctOpt = gate.options.find(o => o.isCorrect);
      if (onResolved) {
        onResolved({
          question: gate.question,
          chosen,
          correctOption: correctOpt,
          isCorrect: chosen.isCorrect
        });
      }
    }

    if (gate.group.position.z > 12) {
      this._disposeGate(gate);
      this.activeGate = null;
    }
  }
}
