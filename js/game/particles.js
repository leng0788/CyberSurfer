/**
 * particles.js
 * Lightweight Three.js particle system for:
 * - Soft translucent running & sliding light smoke puffs behind the character
 * - Dazzling 4-point star sparkle bursts + mini flash rings on coin/XP capture
 * - Power-up bursts, antivirus shockwaves, shield shatters & ambient cyber dust
 */

import * as THREE from 'three';

function createSmokeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0.0, 'rgba(235, 248, 255, 0.92)');
  g.addColorStop(0.38, 'rgba(185, 230, 255, 0.55)');
  g.addColorStop(0.72, 'rgba(140, 200, 255, 0.18)');
  g.addColorStop(1.0, 'rgba(140, 200, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSparkleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Soft outer glow
  const glow = ctx.createRadialGradient(64, 64, 2, 64, 64, 58);
  glow.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
  glow.addColorStop(0.3, 'rgba(255, 240, 160, 0.75)');
  glow.addColorStop(0.7, 'rgba(255, 200, 70, 0.15)');
  glow.addColorStop(1.0, 'rgba(255, 200, 70, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);

  // Crisp 4-point star flare
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(64, 6);
  ctx.quadraticCurveTo(69, 58, 122, 64);
  ctx.quadraticCurveTo(69, 70, 64, 122);
  ctx.quadraticCurveTo(59, 70, 6, 64);
  ctx.quadraticCurveTo(59, 58, 64, 6);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNeonSparkleTexture() {
  // Smooth glowing radial ember orb matching the flaming sky dragons (white-alpha so any neon color tints vibrantly)
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(48, 48, 3, 48, 48, 44);
  g.addColorStop(0.0, 'rgba(255, 255, 245, 1)');
  g.addColorStop(0.3, 'rgba(255, 245, 220, 0.92)');
  g.addColorStop(0.65, 'rgba(255, 220, 195, 0.48)');
  g.addColorStop(1.0, 'rgba(255, 200, 180, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 96, 96);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.smokePuffs = [];
    this.sparkles = [];
    this.runSparkles = [];
    this.shockwaves = [];
    this.sharedGeo = new THREE.OctahedronGeometry(0.11, 0);
    this.smokeTex = createSmokeTexture();
    this.sparkleTex = createSparkleTexture();
    this.neonSparkleTex = createNeonSparkleTexture();
    this.ambientPoints = this._createAmbientDust();
    this.scene.add(this.ambientPoints);
  }

  _createAmbientDust() {
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 1] = 0.8 + Math.random() * 14;
      positions[i * 3 + 2] = -Math.random() * 95 + 10;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x00e5ff,
      size: 0.16,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    return new THREE.Points(geo, mat);
  }

  setThemeColor(hexColor) {
    this.ambientPoints.material.color.set(hexColor);
  }

  /**
   * Emits a soft, light translucent smoke puff behind the running character's feet.
   */
  spawnRunSmoke(position, tintColor = 0xdbf4ff, isSlide = false) {
    const mat = new THREE.SpriteMaterial({
      map: this.smokeTex,
      color: tintColor,
      transparent: true,
      opacity: isSlide ? 0.44 : 0.32,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(mat);
    const startScale = isSlide ? (0.48 + Math.random() * 0.24) : (0.34 + Math.random() * 0.22);
    sprite.scale.set(startScale, startScale, 1);
    sprite.position.set(
      position.x + (Math.random() - 0.5) * 0.44,
      position.y + 0.14 + Math.random() * 0.16,
      position.z + 0.35 + Math.random() * 0.25
    );
    this.scene.add(sprite);

    const maxLife = isSlide ? 0.55 : 0.48;
    this.smokePuffs.push({
      sprite,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 1.1,
        0.95 + Math.random() * 0.85,
        3.2 + Math.random() * 2.4
      ),
      startScale,
      endScale: startScale * (isSlide ? 2.8 : 2.4),
      startOpacity: mat.opacity,
      life: maxLife,
      maxLife
    });
  }

  /**
   * Emits fine dragon-style glowing neon ember orbs trailing behind the character while running or sliding.
   */
  spawnRunSparkles(position, colors = [0x00f5ff, 0xff4fd8, 0xffffff], isSlide = false) {
    const count = isSlide ? 4 : 3;
    for (let i = 0; i < count; i++) {
      const col = colors[Math.floor(Math.random() * colors.length)];
      const mat = new THREE.SpriteMaterial({
        map: this.neonSparkleTex,
        color: col,
        transparent: true,
        opacity: 0.86,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const isFootEmber = isSlide || i % 2 === 0;
      const startScale = isFootEmber
        ? (0.14 + Math.random() * 0.11)
        : (0.11 + Math.random() * 0.1);
      sprite.scale.set(startScale, startScale, 1);

      const offsetX = (Math.random() - 0.5) * (isSlide ? 0.72 : 0.56);
      const offsetY = isFootEmber
        ? (0.08 + Math.random() * 0.24)
        : (0.45 + Math.random() * 0.65);
      const offsetZ = 0.25 + Math.random() * 0.35;

      sprite.position.set(
        position.x + offsetX,
        position.y + offsetY,
        position.z + offsetZ
      );
      this.scene.add(sprite);

      const maxLife = 0.42 + Math.random() * 0.32;
      this.runSparkles.push({
        sprite,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * (isSlide ? 1.6 : 1.1),
          0.55 + Math.random() * 1.1,
          2.2 + Math.random() * 2.0
        ),
        startScale,
        life: maxLife,
        maxLife
      });
    }
  }

  /**
   * Spawns a vibrant 4-point star sparkle explosion + expanding flash ring when catching a coin or XP orb!
   */
  spawnCoinSparkle(position, isXP = false) {
    const palette = isXP
      ? [0x00f5ff, 0xffffff, 0x7dd3fc, 0x00ffaa]
      : [0xffd740, 0xfff59d, 0xffffff, 0xffab00, 0xff6e40];

    const count = 15;
    for (let i = 0; i < count; i++) {
      const col = palette[i % palette.length];
      const mat = new THREE.SpriteMaterial({
        map: this.sparkleTex,
        color: col,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(position);
      const baseScale = 0.28 + Math.random() * 0.34;
      sprite.scale.set(baseScale, baseScale, 1);

      const angle = Math.random() * Math.PI * 2;
      const elev = (Math.random() - 0.25) * Math.PI;
      const spd = 3.8 + Math.random() * 5.2;
      const vel = new THREE.Vector3(
        Math.cos(angle) * Math.cos(elev) * spd,
        Math.sin(elev) * spd + 2.4,
        Math.sin(angle) * Math.cos(elev) * spd
      );
      this.scene.add(sprite);
      const maxLife = 0.42 + Math.random() * 0.28;
      this.sparkles.push({
        sprite,
        vel,
        baseScale,
        twinklePhase: Math.random() * Math.PI * 2,
        life: maxLife,
        maxLife
      });
    }

    // Crisp exploding micro-shockwave ring around the caught coin
    const ringGeo = new THREE.RingGeometry(0.18, 0.36, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: isXP ? 0x00f5ff : 0xffdf5d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(position);
    this.scene.add(ring);
    this.shockwaves.push({ mesh: ring, radius: 1, maxRadius: 3.4, life: 0.28, maxLife: 0.28 });
  }

  burst(position, color = 0x00e5ff, count = 16, speed = 7) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 1
    });
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.sharedGeo, mat.clone());
      mesh.position.copy(position);
      const angle = Math.random() * Math.PI * 2;
      const elev = (Math.random() - 0.2) * Math.PI;
      const spd = speed * (0.4 + Math.random() * 0.8);
      const vel = new THREE.Vector3(
        Math.cos(angle) * Math.cos(elev) * spd,
        Math.abs(Math.sin(elev)) * spd + 1.5,
        Math.sin(angle) * Math.cos(elev) * spd
      );
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, life: 0.45 + Math.random() * 0.3, maxLife: 0.75 });
    }
  }

  spawnShockwave(position, color = 0x00ffaa, maxRadius = 18) {
    const geo = new THREE.RingGeometry(0.5, 0.95, 32);
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(position.x, 0.25, position.z);
    this.scene.add(ring);
    this.shockwaves.push({ mesh: ring, radius: 1, maxRadius, life: 0.65, maxLife: 0.65 });
  }

  update(dt, forwardSpeed = 18) {
    // Scroll ambient cyber dust
    const pos = this.ambientPoints.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let z = pos.getZ(i) + forwardSpeed * dt * 0.7;
      if (z > 14) z = -85 - Math.random() * 15;
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;

    // Update running light smoke puffs
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const s = this.smokePuffs[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.scene.remove(s.sprite);
        s.sprite.material.dispose();
        this.smokePuffs.splice(i, 1);
        continue;
      }
      const progress = 1 - s.life / s.maxLife;
      s.sprite.position.x += s.vel.x * dt;
      s.sprite.position.y += s.vel.y * dt;
      s.sprite.position.z += (s.vel.z + forwardSpeed * 0.38) * dt;
      const sc = s.startScale + (s.endScale - s.startScale) * progress;
      s.sprite.scale.set(sc, sc, 1);
      s.sprite.material.opacity = s.startOpacity * (1 - progress) * (1 - progress * 0.35);
    }

    // Update coin star sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const sp = this.sparkles[i];
      sp.life -= dt;
      if (sp.life <= 0) {
        this.scene.remove(sp.sprite);
        sp.sprite.material.dispose();
        this.sparkles.splice(i, 1);
        continue;
      }
      sp.vel.y -= 9.5 * dt;
      sp.sprite.position.addScaledVector(sp.vel, dt);
      sp.sprite.position.z += forwardSpeed * dt * 0.2;
      const ratio = sp.life / sp.maxLife;
      const twinkle = 0.72 + Math.abs(Math.sin(sp.twinklePhase + (1 - ratio) * 16)) * 0.55;
      const sc = sp.baseScale * ratio * twinkle;
      sp.sprite.scale.set(sc, sc, 1);
      sp.sprite.material.opacity = Math.min(1, ratio * 1.35);
    }

    // Update dragon-style glowing neon ember trail behind the running character
    for (let i = this.runSparkles.length - 1; i >= 0; i--) {
      const em = this.runSparkles[i];
      em.life -= dt;
      if (em.life <= 0) {
        this.scene.remove(em.sprite);
        em.sprite.material.dispose();
        this.runSparkles.splice(i, 1);
        continue;
      }
      em.sprite.position.x += em.vel.x * dt;
      em.sprite.position.y += em.vel.y * dt;
      em.sprite.position.z += (em.vel.z + forwardSpeed * 0.48) * dt;
      const ratio = em.life / em.maxLife;
      const sc = em.startScale * (0.55 + (1 - ratio) * 1.15);
      em.sprite.scale.set(sc, sc, 1);
      em.sprite.material.opacity = ratio * 0.88;
    }

    // Update burst particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= 14 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 7;
      p.mesh.rotation.y += dt * 5;
      const ratio = p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.01, ratio));
      p.mesh.material.opacity = ratio;
    }

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        this.scene.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        sw.mesh.material.dispose();
        this.shockwaves.splice(i, 1);
        continue;
      }
      const progress = 1 - sw.life / sw.maxLife;
      const scale = 1 + progress * sw.maxRadius;
      sw.mesh.scale.setScalar(scale);
      sw.mesh.material.opacity = (1 - progress) * 0.85;
    }
  }

  clear() {
    for (const p of this.particles) {
      this.scene.remove(p.mesh);
      p.mesh.material.dispose();
    }
    this.particles = [];
    for (const s of this.smokePuffs) {
      this.scene.remove(s.sprite);
      s.sprite.material.dispose();
    }
    this.smokePuffs = [];
    for (const sp of this.sparkles) {
      this.scene.remove(sp.sprite);
      sp.sprite.material.dispose();
    }
    this.sparkles = [];
    for (const sp of this.runSparkles) {
      this.scene.remove(sp.sprite);
      sp.sprite.material.dispose();
    }
    this.runSparkles = [];
    for (const sw of this.shockwaves) {
      this.scene.remove(sw.mesh);
      sw.mesh.geometry.dispose();
      sw.mesh.material.dispose();
    }
    this.shockwaves = [];
  }
}
