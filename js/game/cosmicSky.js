/**
 * cosmicSky.js
 * Futuristic, colourful 3D galaxy sky system featuring:
 * - Procedural multicolour cosmic nebula sky dome
 * - Twinkling multi-hued starfield
 * - Sculpted glowing 3D galaxy planets with tilted holographic rings & orbiting moon
 * - Continuous colourful shooting stars streaking all across the sky
 * All cosmic elements disable scene fog (fog: false) so they shine vividly at all times.
 */

import * as THREE from 'three';

function createNebulaSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Rich vibrant futuristic twilight-galaxy gradient
  const base = ctx.createLinearGradient(0, 0, 0, canvas.height);
  base.addColorStop(0.0, '#070624');
  base.addColorStop(0.28, '#160d47');
  base.addColorStop(0.55, '#1d1c66');
  base.addColorStop(0.78, '#0f3868');
  base.addColorStop(1.0, '#091a38');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Colourful swirling nebula clouds
  const clouds = [
    { x: 180, y: 155, r: 220, c0: 'rgba(255, 64, 180, 0.44)', c1: 'rgba(130, 40, 220, 0.16)' },
    { x: 520, y: 120, r: 250, c0: 'rgba(0, 245, 212, 0.36)', c1: 'rgba(0, 150, 255, 0.14)' },
    { x: 820, y: 180, r: 230, c0: 'rgba(168, 85, 247, 0.45)', c1: 'rgba(236, 72, 153, 0.14)' },
    { x: 350, y: 245, r: 210, c0: 'rgba(255, 175, 64, 0.28)', c1: 'rgba(255, 79, 138, 0.10)' },
    { x: 690, y: 260, r: 220, c0: 'rgba(56, 189, 248, 0.34)', c1: 'rgba(16, 185, 129, 0.12)' },
    { x: 960, y: 130, r: 190, c0: 'rgba(255, 95, 158, 0.38)', c1: 'rgba(99, 102, 241, 0.12)' }
  ];

  ctx.globalCompositeOperation = 'screen';
  for (const c of clouds) {
    const g = ctx.createRadialGradient(c.x, c.y, 12, c.x, c.y, c.r);
    g.addColorStop(0, c.c0);
    g.addColorStop(0.5, c.c1);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle diagonal Milky Way stardust band
  ctx.save();
  ctx.translate(canvas.width * 0.5, canvas.height * 0.36);
  ctx.rotate(-0.22);
  const band = ctx.createLinearGradient(0, -70, 0, 70);
  band.addColorStop(0, 'rgba(0,0,0,0)');
  band.addColorStop(0.35, 'rgba(0, 245, 212, 0.14)');
  band.addColorStop(0.5, 'rgba(255, 120, 220, 0.24)');
  band.addColorStop(0.65, 'rgba(124, 77, 255, 0.16)');
  band.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = band;
  ctx.fillRect(-620, -70, 1240, 140);
  ctx.restore();

  // Crisp background star dust speckles
  ctx.globalCompositeOperation = 'source-over';
  const starPalette = ['#ffffff', '#9bf6ff', '#ffd6a5', '#ffc6ff', '#caffbf', '#bdb2ff'];
  for (let i = 0; i < 420; i++) {
    const sx = Math.random() * canvas.width;
    const sy = Math.random() * canvas.height * 0.78;
    const sr = 0.5 + Math.random() * 1.4;
    ctx.fillStyle = starPalette[i % starPalette.length];
    ctx.globalAlpha = 0.45 + Math.random() * 0.55;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlanetTexture(palette) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Smooth latitude bands
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  palette.forEach((col, i) => {
    grad.addColorStop(i / Math.max(1, palette.length - 1), col);
  });
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Swirling atmospheric ribbons
  for (let i = 0; i < 16; i++) {
    const y = (i + 0.5) * (canvas.height / 16);
    ctx.strokeStyle = palette[i % palette.length];
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 4 + Math.random() * 10;
    ctx.beginPath();
    for (let x = 0; x <= canvas.width; x += 32) {
      const wave = Math.sin((x / canvas.width) * Math.PI * 4 + i) * 7;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  // Glowing storm oval
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(canvas.width * 0.62, canvas.height * 0.44, 34, 14, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRingTexture(innerColor, midColor, outerColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0.0, 'rgba(0,0,0,0)');
  g.addColorStop(0.15, innerColor);
  g.addColorStop(0.45, midColor);
  g.addColorStop(0.55, 'rgba(255,255,255,0.12)');
  g.addColorStop(0.75, outerColor);
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 32);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowSpriteTexture(hexColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.28, hexColor);
  g.addColorStop(0.65, 'rgba(0,0,0,0.08)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createShootingStarTexture(headColor, tailColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 16, 256, 16);
  g.addColorStop(0.0, 'rgba(0,0,0,0)');
  g.addColorStop(0.45, tailColor);
  g.addColorStop(0.88, headColor);
  g.addColorStop(1.0, '#ffffff');

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.lineTo(240, 11);
  ctx.lineTo(256, 16);
  ctx.lineTo(240, 21);
  ctx.closePath();
  ctx.fill();

  // Bright star tip flare
  const tip = ctx.createRadialGradient(246, 16, 1, 246, 16, 14);
  tip.addColorStop(0, '#ffffff');
  tip.addColorStop(0.4, headColor);
  tip.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = tip;
  ctx.beginPath();
  ctx.arc(246, 16, 14, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFireEmberTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(48, 48, 4, 48, 48, 46);
  g.addColorStop(0.0, 'rgba(255, 255, 225, 1)');
  g.addColorStop(0.3, 'rgba(255, 195, 45, 0.92)');
  g.addColorStop(0.65, 'rgba(255, 72, 18, 0.55)');
  g.addColorStop(1.0, 'rgba(220, 20, 40, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 96, 96);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const DRAGON_THEMES = [
  {
    name: 'Solar Inferno',
    scale: 0x3b0b22,
    armor: 0x8f152c,
    accent: 0xff6b00,
    glow: 0xffd54f,
    wing: 0xff3d00,
    emberPrimary: 0xff7b00,
    emberSecondary: 0xff2a55,
    breath: 0xfff08a,
    size: 1.42
  },
  {
    name: 'Cyber Plasma',
    scale: 0x0b1c48,
    armor: 0x13428c,
    accent: 0x00e5ff,
    glow: 0x9bf6ff,
    wing: 0x00b4d8,
    emberPrimary: 0x00f5d4,
    emberSecondary: 0x38bdf8,
    breath: 0xe0ffff,
    size: 1.32
  },
  {
    name: 'Nebula Phoenix',
    scale: 0x2a0b4a,
    armor: 0x6b17a8,
    accent: 0xff4fd8,
    glow: 0xffd166,
    wing: 0xd946ef,
    emberPrimary: 0xff5fd2,
    emberSecondary: 0xa855f7,
    breath: 0xffb3ec,
    size: 1.36
  },
  {
    name: 'Emerald Aurora',
    scale: 0x082f2c,
    armor: 0x0f6b55,
    accent: 0x00e676,
    glow: 0xcaffbf,
    wing: 0x10b981,
    emberPrimary: 0x00ffaa,
    emberSecondary: 0x34d399,
    breath: 0xd8ff9c,
    size: 1.28
  }
];

/**
 * Builds an articulated 3D Flaming Cyber-Dragon using a custom colour theme,
 * with flapping flame-veined wings, horned head, blazing jaws/eyes, and undulating tail.
 */
function buildFlamingDragonRig(theme) {
  const root = new THREE.Group();

  const scaleMat = new THREE.MeshBasicMaterial({ color: theme.scale, fog: false });
  const armorMat = new THREE.MeshBasicMaterial({ color: theme.armor, fog: false });
  const fireOrangeMat = new THREE.MeshBasicMaterial({ color: theme.accent, fog: false });
  const fireGoldMat = new THREE.MeshBasicMaterial({ color: theme.glow, fog: false });
  const wingMembraneMat = new THREE.MeshBasicMaterial({
    color: theme.wing,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88,
    fog: false
  });

  // Torso (faces +X locally so flight orientation is intuitive)
  const chest = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.6, 8), armorMat);
  chest.rotation.z = -Math.PI / 2;
  root.add(chest);

  const bellyFlame = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.1, 8), fireOrangeMat);
  bellyFlame.rotation.z = -Math.PI / 2;
  bellyFlame.position.set(0.15, -0.32, 0);
  root.add(bellyFlame);

  // Neck + Horned Dragon Head (+X front)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.72, 2.0, 8), armorMat);
  neck.rotation.z = -Math.PI / 2 + 0.25;
  neck.position.set(2.2, 0.35, 0);
  root.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(3.4, 0.65, 0);
  root.add(headGroup);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.85, 6), scaleMat);
  snout.rotation.z = -Math.PI / 2;
  snout.position.x = 0.55;
  headGroup.add(snout);

  const jawFlame = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.35, 6), fireGoldMat);
  jawFlame.rotation.z = -Math.PI / 2 - 0.18;
  jawFlame.position.set(0.75, -0.32, 0);
  headGroup.add(jawFlame);

  // Glowing eyes & swept dragon horns
  [-0.3, 0.3].forEach(zOff => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), fireGoldMat);
    eye.position.set(0.35, 0.18, zOff);
    headGroup.add(eye);

    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.45, 6), fireOrangeMat);
    horn.rotation.z = Math.PI / 2 + 0.45;
    horn.rotation.y = zOff > 0 ? -0.25 : 0.25;
    horn.position.set(-0.45, 0.45, zOff * 1.1);
    headGroup.add(horn);
  });

  // Twin Articulated Flapping Flame Wings
  function createWing(side) {
    const pivot = new THREE.Group();
    pivot.position.set(0.5, 0.35, side * 0.65);
    root.add(pivot);

    // Wing bone spar
    const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 4.6, 6), scaleMat);
    spar.rotation.x = side * Math.PI / 2;
    spar.position.set(0.2, 0.08, side * 2.2);
    pivot.add(spar);

    // Sculpted jagged wing membrane shape
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(1.3, 0.6);
    shape.lineTo(0.4, 4.7);
    shape.lineTo(-1.1, 3.9);
    shape.lineTo(-0.7, 2.7);
    shape.lineTo(-1.9, 2.3);
    shape.lineTo(-1.3, 1.1);
    shape.lineTo(-2.1, 0.2);
    shape.closePath();

    const wingGeo = new THREE.ShapeGeometry(shape);
    wingGeo.rotateX(side > 0 ? Math.PI / 2 : -Math.PI / 2);
    const membrane = new THREE.Mesh(wingGeo, wingMembraneMat);
    pivot.add(membrane);

    // Golden fiery outer flame rim along leading wing edge
    const edgeGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 4.4, 6), fireGoldMat);
    edgeGlow.rotation.x = side * Math.PI / 2;
    edgeGlow.position.set(0.55, 0.1, side * 2.3);
    pivot.add(edgeGlow);

    return pivot;
  }

  const leftWing = createWing(-1);
  const rightWing = createWing(1);

  // Undulating multi-segment serpentine tail (-X rear)
  const tailSegments = [];
  let prevParent = root;
  for (let i = 0; i < 6; i++) {
    const segGroup = new THREE.Group();
    segGroup.position.set(i === 0 ? -1.8 : -1.15, 0, 0);
    prevParent.add(segGroup);

    const r = Math.max(0.18, 0.68 - i * 0.085);
    const segMesh = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, 1.28, 7), i % 2 === 0 ? armorMat : fireOrangeMat);
    segMesh.rotation.z = Math.PI / 2;
    segMesh.position.x = -0.55;
    segGroup.add(segMesh);

    const ridge = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, 0.72, 4), fireGoldMat);
    ridge.position.set(-0.55, r + 0.22, 0);
    segGroup.add(ridge);

    tailSegments.push(segGroup);
    prevParent = segGroup;
  }

  // Fiery spear tail tip
  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.45, 5), fireGoldMat);
  tailTip.rotation.z = Math.PI / 2;
  tailTip.position.x = -0.95;
  prevParent.add(tailTip);

  return { root, leftWing, rightWing, tailSegments, headGroup };
}

export class CosmicSky {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.planets = [];
    this.moons = [];
    this.shootingStars = [];
    this.dragonEmbers = [];
    this.emberTex = createFireEmberTexture();
    this.time = 0;

    this._buildSkyDome();
    this._buildStarfield();
    this._buildPlanets();
    this._buildShootingStars();
    this._initFlamingDragon();

    this.scene.add(this.root);
  }

  _buildSkyDome() {
    const tex = createNebulaSkyTexture();
    const domeGeo = new THREE.SphereGeometry(265, 32, 22);
    const domeMat = new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false
    });
    this.dome = new THREE.Mesh(domeGeo, domeMat);
    this.dome.renderOrder = -10;
    this.root.add(this.dome);
  }

  _buildStarfield() {
    const count = 680;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#00f5d4'),
      new THREE.Color('#ff70d9'),
      new THREE.Color('#ffd166'),
      new THREE.Color('#7dd3fc'),
      new THREE.Color('#c084fc')
    ];

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.56; // Upper sky dome
      const radius = 195 + Math.random() * 45;
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) - 10;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 2.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    });

    this.starPoints = new THREE.Points(geo, mat);
    this.root.add(this.starPoints);
  }

  _createPlanet({ radius, pos, palette, glowHex, ring = null, spinSpeed = 0.14, moon = null }) {
    const group = new THREE.Group();
    group.position.set(pos[0], pos[1], pos[2]);

    const planetTex = createPlanetTexture(palette);
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 32, 24),
      new THREE.MeshBasicMaterial({ map: planetTex, fog: false })
    );
    group.add(sphere);

    // Atmospheric glow halo behind planet
    const glowMat = new THREE.SpriteMaterial({
      map: createGlowSpriteTexture(glowHex),
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    });
    const halo = new THREE.Sprite(glowMat);
    halo.scale.set(radius * 3.1, radius * 3.1, 1);
    group.add(halo);

    if (ring) {
      const ringGeo = new THREE.RingGeometry(radius * 1.32, radius * 2.25, 64);
      // Map UVs radially so our linear gradient becomes concentric glowing rings!
      const posAttr = ringGeo.attributes.position;
      const uvAttr = ringGeo.attributes.uv;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        const dist = Math.sqrt(vx * vx + vy * vy);
        const u = (dist - radius * 1.32) / (radius * (2.25 - 1.32));
        uvAttr.setXY(i, Math.min(1, Math.max(0, u)), 0.5);
      }
      const ringMat = new THREE.MeshBasicMaterial({
        map: createRingTexture(ring.inner, ring.mid, ring.outer),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        fog: false,
        depthWrite: false
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI * 0.38;
      ringMesh.rotation.y = ring.tiltY || 0.25;
      group.add(ringMesh);
    }

    if (moon) {
      const pivot = new THREE.Group();
      const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(moon.radius, 16, 14),
        new THREE.MeshBasicMaterial({ color: moon.color, fog: false })
      );
      moonMesh.position.set(moon.orbitRadius, 0, 0);
      pivot.add(moonMesh);
      pivot.rotation.z = 0.28;
      group.add(pivot);
      this.moons.push({ pivot, speed: moon.speed || 0.45 });
    }

    this.root.add(group);
    this.planets.push({ group, sphere, spinSpeed, baseY: pos[1], phase: Math.random() * 6.28 });
  }

  _buildPlanets() {
    // 1. Hero Ringed Cyan-Violet Gas Giant (Upper Right Panoramic Sky)
    this._createPlanet({
      radius: 15.5,
      pos: [38, 38, -148],
      palette: ['#22d3ee', '#6366f1', '#c026d3', '#38bdf8', '#8b5cf6'],
      glowHex: '#00f5d4',
      ring: { inner: 'rgba(0,245,212,0.88)', mid: 'rgba(255,95,210,0.92)', outer: 'rgba(255,209,102,0.8)', tiltY: -0.28 },
      spinSpeed: 0.14
    });

    // 2. Coral-Sunset Cyber World with Orbiting Moon (Upper Left Panoramic Sky)
    this._createPlanet({
      radius: 12.6,
      pos: [-42, 34, -144],
      palette: ['#ff5f6d', '#ff9966', '#ffd166', '#ff4fd8', '#9333ea'],
      glowHex: '#ff6b9d',
      ring: { inner: 'rgba(255,209,102,0.8)', mid: 'rgba(255,95,109,0.88)', outer: 'rgba(0,245,212,0.7)', tiltY: 0.35 },
      moon: { radius: 2.4, orbitRadius: 21, color: '#a5f3fc', speed: 0.58 },
      spinSpeed: 0.17
    });

    // 3. Mint-Emerald Galaxy Planet (Upper Left-Center)
    this._createPlanet({
      radius: 8.4,
      pos: [-16, 48, -172],
      palette: ['#00f5d4', '#10b981', '#06b6d4', '#34d399', '#38bdf8'],
      glowHex: '#34d399',
      spinSpeed: 0.22
    });

    // 4. Lavender-Gold Dwarf Planet (Upper Right-Center)
    this._createPlanet({
      radius: 6.8,
      pos: [15, 52, -176],
      palette: ['#e879f9', '#a855f7', '#fbbf24', '#f472b6'],
      glowHex: '#e879f9',
      spinSpeed: 0.25
    });

    // 5. Electric Sapphire Twin Planet (Far Right Vista)
    this._createPlanet({
      radius: 8.8,
      pos: [68, 26, -162],
      palette: ['#3b82f6', '#00e5ff', '#818cf8', '#2dd4bf'],
      glowHex: '#38bdf8',
      ring: { inner: 'rgba(56,189,248,0.75)', mid: 'rgba(129,140,248,0.85)', outer: 'rgba(45,212,191,0.7)', tiltY: 0.18 },
      spinSpeed: 0.18
    });

    // 6. Radiant Mango-Pink Nebula Moon (Far Left Vista)
    this._createPlanet({
      radius: 7.4,
      pos: [-72, 24, -160],
      palette: ['#fbbf24', '#fb7185', '#f472b6', '#c084fc'],
      glowHex: '#fbbf24',
      spinSpeed: 0.2
    });
  }

  _buildShootingStars() {
    const colorPairs = [
      ['#00f5d4', 'rgba(0, 229, 255, 0.6)'],
      ['#ff5fd2', 'rgba(168, 85, 247, 0.6)'],
      ['#ffd166', 'rgba(255, 115, 70, 0.6)'],
      ['#7bf1a8', 'rgba(0, 245, 212, 0.6)'],
      ['#7dd3fc', 'rgba(99, 102, 241, 0.6)'],
      ['#ff7597', 'rgba(255, 209, 102, 0.6)']
    ];

    const starCount = 24;
    for (let i = 0; i < starCount; i++) {
      const [head, tail] = colorPairs[i % colorPairs.length];
      const tex = createShootingStarTexture(head, tail);
      const length = 15 + Math.random() * 16;
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        fog: false,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(length, 1.65), mat);
      this.root.add(mesh);

      const star = {
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        delay: Math.random() * 1.4
      };
      this._resetShootingStar(star, true);
      this.shootingStars.push(star);
    }
  }

  _resetShootingStar(star, initial = false) {
    // Spread shooting stars all across the sky (left, center, right, high, mid-horizon)
    const startX = -110 + Math.random() * 220;
    const startY = 16 + Math.random() * 68;
    const startZ = -118 - Math.random() * 62;
    star.mesh.position.set(startX, startY, startZ);

    // Energetic diagonal sweep directions across the entire sky
    const dirX = Math.random() < 0.6 ? (38 + Math.random() * 38) : -(38 + Math.random() * 38);
    const dirY = -(12 + Math.random() * 24);
    star.vel.set(dirX, dirY, 0);

    // Orient plane along velocity vector
    const angle = Math.atan2(dirY, dirX);
    star.mesh.rotation.set(0, 0, angle);

    star.maxLife = 1.2 + Math.random() * 1.4;
    star.life = star.maxLife;
    star.delay = initial ? Math.random() * 1.1 : (0.05 + Math.random() * 0.85);
    star.mesh.visible = false;
  }

  _initFlamingDragon() {
    this.dragons = [];
    const initialDelays = [2.4, 5.8, 10.2, 14.6];

    DRAGON_THEMES.forEach((theme, idx) => {
      const rig = buildFlamingDragonRig(theme);
      rig.root.scale.setScalar(theme.size);
      rig.root.visible = false;
      this.root.add(rig.root);

      this.dragons.push({
        rig,
        theme,
        active: false,
        cooldown: initialDelays[idx % initialDelays.length],
        progress: 0,
        duration: 6.5,
        dir: idx % 2 === 0 ? 1 : -1,
        baseY: 17 + idx * 3.2,
        baseZ: -54 - idx * 8,
        flapSpeed: 6.6 + idx * 0.45,
        phaseOffset: idx * 1.7,
        emberTimer: 0
      });
    });
  }

  scheduleQuickDragon(delaySec = 3.2) {
    // Trigger two differently coloured dragons soon after mission start!
    let scheduled = 0;
    for (const d of this.dragons) {
      if (!d.active && scheduled < 2) {
        d.cooldown = Math.min(d.cooldown, delaySec + scheduled * 2.8);
        scheduled++;
      }
    }
  }

  _launchFlamingDragon(d) {
    d.active = true;
    d.progress = 0;
    d.duration = 5.8 + Math.random() * 2.8;
    d.dir = Math.random() < 0.5 ? 1 : -1;
    d.baseY = 15 + Math.random() * 14;
    d.baseZ = -52 - Math.random() * 32;
    d.emberTimer = 0;
    d.rig.root.visible = true;
    d.rig.root.rotation.y = d.dir > 0 ? 0 : Math.PI;
  }

  _spawnDragonEmber(worldPos, theme, isBreath = false) {
    const col = isBreath
      ? theme.breath
      : (Math.random() < 0.5 ? theme.emberPrimary : theme.emberSecondary);
    const mat = new THREE.SpriteMaterial({
      map: this.emberTex,
      color: col,
      transparent: true,
      opacity: isBreath ? 0.95 : 0.85,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(mat);
    const sc = isBreath ? (2.1 + Math.random() * 1.3) : (1.45 + Math.random() * 1.4);
    sprite.scale.set(sc, sc, 1);
    sprite.position.copy(worldPos);
    this.root.add(sprite);

    const maxLife = isBreath ? 0.5 : (0.62 + Math.random() * 0.42);
    this.dragonEmbers.push({
      sprite,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 4.5,
        1.8 + Math.random() * 3.5,
        (Math.random() - 0.5) * 2.5
      ),
      startScale: sc,
      life: maxLife,
      maxLife
    });
  }

  _updateFlamingDragon(dt) {
    for (const d of this.dragons) {
      if (!d.active) {
        d.cooldown -= dt;
        if (d.cooldown <= 0) {
          this._launchFlamingDragon(d);
        }
        continue;
      }

      d.progress += dt / d.duration;
      if (d.progress >= 1) {
        d.active = false;
        d.cooldown = 7.5 + Math.random() * 8.5; // Staggered interval flybys!
        d.rig.root.visible = false;
        continue;
      }

      const t = d.progress;
      const span = 90;
      const x = d.dir * (-span + t * span * 2);
      const y = d.baseY + Math.sin(t * Math.PI) * 7.8 + Math.sin(this.time * 4.2 + d.phaseOffset) * 1.1;
      const z = d.baseZ + Math.cos(t * Math.PI) * 9;
      d.rig.root.position.set(x, y, z);

      // Banking pitch along swooping arc
      d.rig.root.rotation.z = Math.cos(t * Math.PI) * 0.22;
      d.rig.root.rotation.x = Math.sin(this.time * 2.5 + d.phaseOffset) * 0.08;

      // Powerful rhythmic wing flapping
      const flap = Math.sin(this.time * d.flapSpeed + d.phaseOffset) * 0.72;
      d.rig.leftWing.rotation.x = flap;
      d.rig.rightWing.rotation.x = -flap;

      // Undulating serpentine tail wave
      d.rig.tailSegments.forEach((seg, idx) => {
        seg.rotation.y = Math.sin(this.time * 7.5 + d.phaseOffset - idx * 0.75) * 0.26;
        seg.rotation.z = Math.cos(this.time * 6.5 + d.phaseOffset - idx * 0.65) * 0.14;
      });

      // Blazing coloured fire trail & intermittent jaw fire-breath
      d.emberTimer -= dt;
      if (d.emberTimer <= 0) {
        d.emberTimer = 0.042;
        this._spawnDragonEmber(
          new THREE.Vector3(
            x - d.dir * (3.2 + Math.random() * 4.5),
            y + (Math.random() - 0.5) * 1.4,
            z + (Math.random() - 0.5) * 1.8
          ),
          d.theme,
          false
        );
        if (Math.sin(this.time * 3.1 + d.phaseOffset) > 0.45) {
          this._spawnDragonEmber(
            new THREE.Vector3(
              x + d.dir * (5.2 + Math.random() * 2.4),
              y + 0.35 + (Math.random() - 0.5) * 0.7,
              z
            ),
            d.theme,
            true
          );
        }
      }
    }

    // Update blazing coloured fire embers
    for (let i = this.dragonEmbers.length - 1; i >= 0; i--) {
      const em = this.dragonEmbers[i];
      em.life -= dt;
      if (em.life <= 0) {
        this.root.remove(em.sprite);
        em.sprite.material.dispose();
        this.dragonEmbers.splice(i, 1);
        continue;
      }
      const ratio = em.life / em.maxLife;
      em.sprite.position.addScaledVector(em.vel, dt);
      const sc = em.startScale * (0.55 + (1 - ratio) * 1.15);
      em.sprite.scale.set(sc, sc, 1);
      em.sprite.material.opacity = ratio * 0.9;
    }
  }

  update(dt) {
    this.time += dt;

    // Gentle cosmic dome & starfield drift + subtle twinkle
    this.dome.rotation.y += dt * 0.008;
    this.starPoints.rotation.y += dt * 0.012;
    this.starPoints.material.opacity = 0.8 + Math.sin(this.time * 2.4) * 0.16;

    // Rotate planets & gentle bob
    for (const p of this.planets) {
      p.sphere.rotation.y += dt * p.spinSpeed;
      p.group.position.y = p.baseY + Math.sin(this.time * 0.6 + p.phase) * 0.8;
    }

    // Orbit moons
    for (const m of this.moons) {
      m.pivot.rotation.y += dt * m.speed;
    }

    // Flaming dragon sky flyby at interval periods!
    this._updateFlamingDragon(dt);

    // Animate shooting stars streaking all across the sky
    for (const s of this.shootingStars) {
      if (s.delay > 0) {
        s.delay -= dt;
        s.mesh.visible = false;
        continue;
      }
      s.mesh.visible = true;
      s.life -= dt;
      s.mesh.position.addScaledVector(s.vel, dt);

      const progress = 1 - Math.max(0, s.life / s.maxLife);
      // Smooth fade-in and fade-out
      const alpha = progress < 0.2 ? progress / 0.2 : (progress > 0.7 ? (1 - progress) / 0.3 : 1);
      s.mesh.material.opacity = Math.max(0, alpha);

      if (s.life <= 0) {
        this._resetShootingStar(s, false);
      }
    }
  }
}
