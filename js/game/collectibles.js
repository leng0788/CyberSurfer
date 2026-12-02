/**
 * collectibles.js
 * Manages spinning 3D Cyber Coins, XP Crystals, Bonus Encrypted Coin Paths,
 * and all 7 distinct Cybersecurity Power-ups.
 */

import * as THREE from 'three';
import { LANE_POSITIONS } from './environment.js';

export const POWERUP_IDS = [
  'firewall_shield',
  'antivirus_blast',
  'coin_magnet',
  'encryption_key',
  'mfa_token',
  'security_patch',
  'double_xp'
];

const POWERUP_COLORS = {
  firewall_shield: 0x00e5ff,
  antivirus_blast: 0xff3d71,
  coin_magnet: 0xd500f9,
  encryption_key: 0xffd740,
  mfa_token: 0x40c4ff,
  security_patch: 0x00e676,
  double_xp: 0xffab00
};

export class CollectibleManager {
  constructor(scene) {
    this.scene = scene;
    this.coins = [];
    this.powerups = [];
    this.powerupCooldown = 5.5;
    this.bonusPathTimer = 0;

    // Shared coin geometries & materials for smooth 60fps performance
    this.coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.11, 16);
    this.coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd54f,
      emissive: 0xffa000,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.85
    });
    this.xpGeo = new THREE.OctahedronGeometry(0.38, 0);
    this.xpMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00b8d4,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.5
    });
  }

  clear() {
    for (const c of this.coins) this.scene.remove(c.mesh);
    for (const p of this.powerups) this.scene.remove(p.mesh);
    this.coins = [];
    this.powerups = [];
    this.powerupCooldown = 4.5;
    this.bonusPathTimer = 0;
  }

  spawnCoinLine(lane, startZ, count = 5, arcJump = false, isXP = false) {
    const x = LANE_POSITIONS[lane];
    for (let i = 0; i < count; i++) {
      const z = startZ - i * 2.5;
      const y = arcJump ? 1.05 + Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 1.85 : 1.05;
      const mesh = new THREE.Mesh(isXP ? this.xpGeo : this.coinGeo, isXP ? this.xpMat : this.coinMat);
      if (!isXP) mesh.rotation.z = Math.PI / 2;
      mesh.position.set(x, y, z);
      this.scene.add(mesh);
      this.coins.push({
        mesh,
        type: isXP ? 'xp' : 'coin',
        baseY: y,
        phase: i * 0.4
      });
    }
  }

  /**
   * Triggered by collecting an Encryption Key: spawns a rich golden bonus coin/XP highway!
   */
  spawnEncryptedBonusArea() {
    for (let lane = 0; lane < 3; lane++) {
      this.spawnCoinLine(lane, -32, 8, false, lane === 1);
    }
  }

  spawnPowerup(lane, zPos, forcedType = null) {
    const type = forcedType || POWERUP_IDS[Math.floor(Math.random() * POWERUP_IDS.length)];
    const color = POWERUP_COLORS[type] || 0x00e5ff;
    const group = new THREE.Group();

    const coreMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 1.3,
      roughness: 0.15,
      metalness: 0.5
    });

    // Unique 3D silhouettes for each power-up
    if (type === 'firewall_shield') {
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 6), coreMat);
      shield.rotation.x = Math.PI / 2;
      group.add(shield);
    } else if (type === 'antivirus_blast') {
      const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), coreMat);
      group.add(orb);
    } else if (type === 'coin_magnet') {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 10, 18, Math.PI), coreMat);
      group.add(arch);
    } else if (type === 'encryption_key') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.08, 8, 16), coreMat);
      ring.position.y = 0.25;
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 0.1), coreMat);
      shaft.position.y = -0.15;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.1), coreMat);
      tooth.position.set(0.14, -0.32, 0);
      group.add(ring, shaft, tooth);
    } else if (type === 'mfa_token') {
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.07, 8, 22), coreMat);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 8, 18), coreMat);
      r2.rotation.y = Math.PI / 2;
      group.add(r1, r2);
    } else if (type === 'security_patch') {
      const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 8), coreMat);
      badge.rotation.x = Math.PI / 2;
      group.add(badge);
    } else {
      // double_xp
      const star1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), coreMat);
      const star2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), coreMat);
      star2.rotation.y = Math.PI / 4;
      group.add(star1, star2);
    }

    // Outer holographic aura halo
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.04, 8, 24),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7 })
    );
    group.add(halo);

    group.position.set(LANE_POSITIONS[lane], 1.35, zPos);
    this.scene.add(group);
    this.powerups.push({ mesh: group, type, color, phase: Math.random() * 6 });
  }

  onWaveSpawned(wave, levelId) {
    // Place helpful coins along the open lane or arcing over a low barrier
    const lowInOpen = wave.items.find(it => it.lane === wave.openLane && it.kind === 'low');
    if (lowInOpen) {
      this.spawnCoinLine(wave.openLane, wave.zPos + 5, 5, true, false);
    } else if (Math.random() < 0.78) {
      this.spawnCoinLine(wave.openLane, wave.zPos + 4, 4 + Math.floor(Math.random() * 2), false, Math.random() < 0.22);
    }

    // Periodically spawn a cybersecurity power-up in the safe lane
    if (this.powerupCooldown <= 0) {
      // Bias Level 2 slightly toward Antivirus Blast and Level 4 toward Encryption Key
      let forced = null;
      if (levelId === 2 && Math.random() < 0.35) forced = 'antivirus_blast';
      else if (levelId === 4 && Math.random() < 0.35) forced = 'encryption_key';
      else if (levelId === 1 && Math.random() < 0.35) forced = 'mfa_token';

      this.spawnPowerup(wave.openLane, wave.zPos - 7, forced);
      this.powerupCooldown = 7.5 + Math.random() * 4;
    }
  }

  update(dt, speed, playerPos, magnetActive, callbacks) {
    this.powerupCooldown -= dt;

    // Update coins & XP crystals
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      c.phase += dt * 4;
      c.mesh.position.z += speed * dt;
      c.mesh.rotation.y += dt * 3.4;
      c.mesh.position.y = c.baseY + Math.sin(c.phase) * 0.14;

      // Coin Magnet attraction
      if (magnetActive && c.mesh.position.z > -22 && c.mesh.position.z < 5) {
        c.mesh.position.x += (playerPos.x - c.mesh.position.x) * Math.min(1, dt * 11);
        c.mesh.position.y += (playerPos.y + 1.0 - c.mesh.position.y) * Math.min(1, dt * 11);
        c.mesh.position.z += (playerPos.z - c.mesh.position.z) * Math.min(1, dt * 7);
      }

      // Collection radius
      const dx = c.mesh.position.x - playerPos.x;
      const dy = c.mesh.position.y - (playerPos.y + 0.95);
      const dz = c.mesh.position.z - playerPos.z;
      if (dx * dx + dy * dy + dz * dz < 1.85) {
        if (callbacks && callbacks.onCollectCoin) {
          callbacks.onCollectCoin(c.type, c.mesh.position.clone());
        }
        this.scene.remove(c.mesh);
        this.coins.splice(i, 1);
        continue;
      }

      if (c.mesh.position.z > 12) {
        this.scene.remove(c.mesh);
        this.coins.splice(i, 1);
      }
    }

    // Update power-ups
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const p = this.powerups[i];
      p.phase += dt * 3.2;
      p.mesh.position.z += speed * dt;
      p.mesh.rotation.y += dt * 2.2;
      p.mesh.position.y = 1.35 + Math.sin(p.phase) * 0.22;

      const dx = p.mesh.position.x - playerPos.x;
      const dy = p.mesh.position.y - (playerPos.y + 1.0);
      const dz = p.mesh.position.z - playerPos.z;
      if (dx * dx + dy * dy + dz * dz < 2.25) {
        if (callbacks && callbacks.onCollectPowerup) {
          callbacks.onCollectPowerup(p.type, p.color, p.mesh.position.clone());
        }
        this.scene.remove(p.mesh);
        this.powerups.splice(i, 1);
        continue;
      }

      if (p.mesh.position.z > 12) {
        this.scene.remove(p.mesh);
        this.powerups.splice(i, 1);
      }
    }
  }
}
