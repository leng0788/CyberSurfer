/**
 * obstacles.js
 * Fair, solvable 3-lane obstacle generator with level-themed 3D models
 * (low jumpable barriers, high slideable laser arches, full-lane blockers,
 * and moving malware/packet drones) plus accurate AABB collision checks.
 */

import * as THREE from 'three';
import { LANE_POSITIONS } from './environment.js';

export class ObstacleManager {
  constructor(scene) {
    this.scene = scene;
    this.obstacles = [];
    this.spawnTimer = 0;
    this.levelId = 1;
    this.themeColors = { primary: '#00e5ff', danger: '#ff2a5f', accent: '#ff9100' };
    this.pauseSpawning = false;
  }

  setLevelTheme(levelConfig) {
    this.levelId = levelConfig.id || 1;
    this.themeColors = {
      primary: (levelConfig.theme && levelConfig.theme.primaryNeon) || '#00e5ff',
      danger: (levelConfig.theme && levelConfig.theme.dangerNeon) || '#ff2a5f',
      accent: (levelConfig.theme && levelConfig.theme.secondaryNeon) || '#ff9100'
    };
  }

  clear() {
    for (const obs of this.obstacles) {
      this.scene.remove(obs.mesh);
    }
    this.obstacles = [];
    this.spawnTimer = 0.8;
  }

  clearNearby(zMin = -65, zMax = 6, onCleared = null) {
    let clearedCount = 0;
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      if (obs.mesh.position.z >= zMin && obs.mesh.position.z <= zMax) {
        if (onCleared) onCleared(obs.mesh.position.clone());
        this.scene.remove(obs.mesh);
        this.obstacles.splice(i, 1);
        clearedCount++;
      }
    }
    return clearedCount;
  }

  _buildObstacleMesh(kind) {
    const group = new THREE.Group();
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a2238, roughness: 0.4, metalness: 0.65 });
    const dangerMat = new THREE.MeshStandardMaterial({
      color: this.themeColors.danger,
      emissive: this.themeColors.danger,
      emissiveIntensity: 1.5,
      roughness: 0.2
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: this.themeColors.accent,
      emissive: this.themeColors.accent,
      emissiveIntensity: 1.1,
      roughness: 0.25
    });

    if (kind === 'low') {
      // Jumpable cyber security hurdle / laser barrier
      [-1.15, 1.15].forEach(px => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 0.36), darkMat);
        post.position.set(px, 0.52, 0);
        post.castShadow = true;
        group.add(post);
      });
      const beamTop = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.24, 0.26), dangerMat);
      beamTop.position.set(0, 0.88, 0);
      group.add(beamTop);
      const beamMid = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.16), accentMat);
      beamMid.position.set(0, 0.44, 0);
      group.add(beamMid);
      return {
        mesh: group,
        box: { halfW: 1.15, minY: 0, maxY: 1.05, halfD: 0.4 }
      };
    }

    if (kind === 'high') {
      // Slideable overhead neon scanner / phishing banner / malware laser arch
      [-1.25, 1.25].forEach(px => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.9, 0.34), darkMat);
        post.position.set(px, 1.45, 0);
        post.castShadow = true;
        group.add(post);
      });
      const header = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.35, 0.55), darkMat);
      header.position.set(0, 2.25, 0);
      header.castShadow = true;
      group.add(header);

      const laserBottom = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.22, 0.62), dangerMat);
      laserBottom.position.set(0, 1.55, 0);
      group.add(laserBottom);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 0.6), accentMat);
      stripe.position.set(0, 2.75, 0);
      group.add(stripe);

      // Player can slide cleanly underneath (player slide height ~0.85 < minY 1.32)
      return {
        mesh: group,
        box: { halfW: 1.2, minY: 1.32, maxY: 2.95, halfD: 0.45 }
      };
    }

    if (kind === 'moving') {
      // Sweeping cyber-threat drone / worm packet
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 1), dangerMat);
      core.position.y = 1.05;
      core.castShadow = true;
      group.add(core);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 8, 20), darkMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 1.05;
      group.add(ring);

      return {
        mesh: group,
        box: { halfW: 0.8, minY: 0.25, maxY: 1.85, halfD: 0.7 }
      };
    }

    // Default: 'full' (Tall lane blocker: corrupted server rack / Trojan vault / fake terminal)
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.65, 1.6), darkMat);
    body.position.y = 1.325;
    body.castShadow = true;
    group.add(body);

    // Glowing danger X / cyber stripes on front
    const frontFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.35, 0.12), dangerMat);
    frontFrame.position.set(0, 1.35, 0.8);
    group.add(frontFrame);

    const innerPanel = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.95, 0.16), darkMat);
    innerPanel.position.set(0, 1.35, 0.82);
    group.add(innerPanel);

    const warnBar1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.18), accentMat);
    warnBar1.position.set(0, 1.65, 0.85);
    group.add(warnBar1);
    const warnBar2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.18), dangerMat);
    warnBar2.position.set(0, 1.1, 0.85);
    group.add(warnBar2);

    // Level-specific silhouette crown
    if (this.levelId === 2) {
      // Spiky malware crown
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), dangerMat);
      crown.position.set(0, 3.0, 0);
      group.add(crown);
    } else if (this.levelId === 3) {
      // Suspicious glowing alert beacon
      const beacon = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.85, 4), accentMat);
      beacon.position.set(0, 3.1, 0);
      group.add(beacon);
    }

    return {
      mesh: group,
      box: { halfW: 1.15, minY: 0, maxY: 2.7, halfD: 0.85 }
    };
  }

  /**
   * Generates a guaranteed-solvable 3-lane obstacle wave.
   * Returns metadata so Collectibles can place safe coins or jump arcs!
   */
  spawnWave(zPos, difficultyMult = 1) {
    // Choose 1 or 2 lanes to occupy; never block all 3 with 'full' obstacles.
    const lanes = [0, 1, 2];
    const openLane = lanes[Math.floor(Math.random() * 3)];
    const waveInfo = { zPos, openLane, items: [] };

    const patternRoll = Math.random();

    if (patternRoll < 0.22 && this.levelId >= 2) {
      // Single moving threat drone
      const startLane = Math.floor(Math.random() * 3);
      const built = this._buildObstacleMesh('moving');
      built.mesh.position.set(LANE_POSITIONS[startLane], 0, zPos);
      this.scene.add(built.mesh);
      const obs = {
        kind: 'moving',
        lane: startLane,
        mesh: built.mesh,
        box: built.box,
        hit: false,
        phase: Math.random() * Math.PI * 2,
        moveSpeed: 1.4 + this.levelId * 0.15
      };
      this.obstacles.push(obs);
      waveInfo.items.push({ lane: startLane, kind: 'moving' });
      return waveInfo;
    }

    // Standard fair pattern: 1 or 2 obstacles, always keeping `openLane` free (or jump/slide friendly)
    const count = Math.random() < (0.45 + 0.1 * difficultyMult) ? 2 : 1;
    const candidateLanes = lanes.filter(l => l !== openLane);
    // Shuffle candidateLanes
    if (Math.random() < 0.5) candidateLanes.reverse();

    const chosenLanes = candidateLanes.slice(0, count);
    const kinds = ['low', 'high', 'full'];

    for (const lane of chosenLanes) {
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      const built = this._buildObstacleMesh(kind);
      built.mesh.position.set(LANE_POSITIONS[lane], 0, zPos);
      this.scene.add(built.mesh);
      this.obstacles.push({
        kind,
        lane,
        mesh: built.mesh,
        box: built.box,
        hit: false
      });
      waveInfo.items.push({ lane, kind });
    }

    // Occasionally put a jumpable 'low' barrier in the open lane (still 100% solvable by jumping!)
    if (count === 1 && Math.random() < 0.28) {
      const built = this._buildObstacleMesh('low');
      built.mesh.position.set(LANE_POSITIONS[openLane], 0, zPos);
      this.scene.add(built.mesh);
      this.obstacles.push({
        kind: 'low',
        lane: openLane,
        mesh: built.mesh,
        box: built.box,
        hit: false
      });
      waveInfo.items.push({ lane: openLane, kind: 'low' });
    }

    return waveInfo;
  }

  update(dt, speed, difficultyMult, onWaveSpawned) {
    if (!this.pauseSpawning) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const wave = this.spawnWave(-92, difficultyMult);
        if (onWaveSpawned) onWaveSpawned(wave);
        // Spacing scales fairly with speed so player always has reaction time
        const baseInterval = Math.max(0.78, 1.52 - (speed - 18) * 0.025);
        this.spawnTimer = baseInterval / Math.max(0.85, Math.min(1.25, difficultyMult));
      }
    }

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.mesh.position.z += speed * dt;

      if (obs.kind === 'moving') {
        obs.phase += dt * obs.moveSpeed;
        obs.mesh.position.x = Math.sin(obs.phase) * LANE_POSITIONS[2];
        obs.mesh.rotation.y += dt * 3;
      }

      if (obs.mesh.position.z > 14) {
        this.scene.remove(obs.mesh);
        this.obstacles.splice(i, 1);
      }
    }
  }

  /**
   * Checks accurate 3D AABB collision between player hitbox and active obstacles.
   */
  checkCollision(playerBox) {
    for (const obs of this.obstacles) {
      if (obs.hit) continue;
      const pos = obs.mesh.position;
      const b = obs.box;

      const obsMinX = pos.x - b.halfW;
      const obsMaxX = pos.x + b.halfW;
      const obsMinY = b.minY;
      const obsMaxY = b.maxY;
      const obsMinZ = pos.z - b.halfD;
      const obsMaxZ = pos.z + b.halfD;

      const overlapX = playerBox.maxX > obsMinX && playerBox.minX < obsMaxX;
      const overlapY = playerBox.maxY > obsMinY && playerBox.minY < obsMaxY;
      const overlapZ = playerBox.maxZ > obsMinZ && playerBox.minZ < obsMaxZ;

      if (overlapX && overlapY && overlapZ) {
        obs.hit = true;
        return obs;
      }
    }
    return null;
  }
}
