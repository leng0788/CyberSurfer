/**
 * environment.js
 * Builds and scrolls the futuristic 3-lane cyberpunk track and unique
 * 3D architectural environments for all 5 learning levels — complete with
 * running/chasing neon light strips and glowing holographic building signages.
 */

import * as THREE from 'three';

export const LANE_WIDTH = 3.2;
export const LANE_POSITIONS = [-LANE_WIDTH, 0, LANE_WIDTH];
const SEGMENT_LENGTH = 26;
const SEGMENT_COUNT = 7;

const LEVEL_SIGN_LABELS = {
  1: [
    { text: 'CYBER CITY', sub: 'AUTH GRID', color: '#00f5d4', border: '#00e5ff' },
    { text: 'MFA VAULT', sub: '2FA ACTIVE', color: '#ffd166', border: '#ff5fd2' },
    { text: 'PASSKEY', sub: 'FIDO2 SECURE', color: '#7dd3fc', border: '#7c4dff' },
    { text: '256-BIT', sub: 'ENCRYPTED', color: '#ff70d9', border: '#00f5d4' }
  ],
  2: [
    { text: 'AV SHIELD', sub: 'EDR ONLINE', color: '#00ffaa', border: '#00e5ff' },
    { text: 'QUARANTINE', sub: 'MALWARE ZONE', color: '#ff3d71', border: '#ff9100' },
    { text: 'PATCH NOW', sub: 'CVE CLOSED', color: '#ffd166', border: '#ff2a5f' },
    { text: 'SCAN LIVE', sub: 'HEURISTICS', color: '#00e5ff', border: '#ff3d71' }
  ],
  3: [
    { text: 'VERIFY URL', sub: 'ANTI-PHISH', color: '#ffd166', border: '#d500f9' },
    { text: 'SAFE LINK', sub: 'CHECK DOMAIN', color: '#00f5d4', border: '#a855f7' },
    { text: 'NO PHISH', sub: 'SOC REPORT', color: '#ff70d9', border: '#ffab00' },
    { text: 'TRUST ZERO', sub: 'STAY ALERT', color: '#38bdf8', border: '#ec4899' }
  ],
  4: [
    { text: 'FIREWALL', sub: 'DEFAULT DENY', color: '#00e676', border: '#00e5ff' },
    { text: 'VPN TUNNEL', sub: 'WIREGUARD', color: '#00f5d4', border: '#00e676' },
    { text: 'AES-256', sub: 'TLS 1.3', color: '#ffd166', border: '#00e5ff' },
    { text: 'DATA VAULT', sub: 'DMZ LOCKED', color: '#7dd3fc', border: '#10b981' }
  ],
  5: [
    { text: 'CMD CENTER', sub: 'DEFENSE GRID', color: '#ffd166', border: '#ff3d71' },
    { text: 'IR ACTIVE', sub: 'CONTAINMENT', color: '#00f5d4', border: '#ffb300' },
    { text: 'DEFENSE', sub: 'IN DEPTH', color: '#ff5fd2', border: '#00e5ff' },
    { text: 'CYBER OPS', sub: 'FINAL BATTLE', color: '#ffab00', border: '#ff1744' }
  ]
};

const LEVEL_BUILDING_PALETTES = {
  1: [
    { wall: '#1d4ed8', glow: '#38bdf8', winA: '#7dd3fc', winB: '#ffd166' }, // Electric Sapphire
    { wall: '#0f766e', glow: '#00f5d4', winA: '#99f6e4', winB: '#ffffff' }, // Neon Teal
    { wall: '#6d28d9', glow: '#c084fc', winA: '#f0abfc', winB: '#38bdf8' }, // Vivid Violet
    { wall: '#be185d', glow: '#ff5fd2', winA: '#fbcfe8', winB: '#ffd166' }, // Sunset Magenta-Coral
    { wall: '#0369a1', glow: '#22d3ee', winA: '#bae6fd', winB: '#69f0ae' }, // Cerulean Glass
    { wall: '#4338ca', glow: '#818cf8', winA: '#c7d2fe', winB: '#ff80ab' }  // Cyber Indigo
  ],
  2: [
    { wall: '#9f1239', glow: '#ff3d71', winA: '#fda4af', winB: '#ffd166' }, // Crimson Ruby
    { wall: '#c2410c', glow: '#ff9100', winA: '#fed7aa', winB: '#ff5252' }, // Ember Orange
    { wall: '#6b21a8', glow: '#d946ef', winA: '#f5d0fe', winB: '#ff9100' }, // Infected Plum
    { wall: '#b45309', glow: '#fbbf24', winA: '#fde68a', winB: '#ff3d71' }, // Hazard Amber
    { wall: '#881337', glow: '#fb7185', winA: '#fecdd3', winB: '#00e5ff' }, // Scarlet Core
    { wall: '#4c1d95', glow: '#a855f7', winA: '#ddd6fe', winB: '#ff2a5f' }  // Violet Breach
  ],
  3: [
    { wall: '#7c3aed', glow: '#c084fc', winA: '#ede9fe', winB: '#ffd166' }, // Royal Amethyst
    { wall: '#c026d3', glow: '#f472b6', winA: '#fae8ff', winB: '#00f5d4' }, // Hot Fuchsia
    { wall: '#d97706', glow: '#fbbf24', winA: '#fef3c7', winB: '#ff5fd2' }, // Amber Glow
    { wall: '#4f46e5', glow: '#818cf8', winA: '#e0e7ff', winB: '#38bdf8' }, // Electric Indigo
    { wall: '#e11d48', glow: '#fb7185', winA: '#ffe4e6', winB: '#ffd166' }, // Berry Rose
    { wall: '#0891b2', glow: '#22d3ee', winA: '#cffafe', winB: '#e879f9' }  // Cyan Comms
  ],
  4: [
    { wall: '#059669', glow: '#34d399', winA: '#a7f3d0', winB: '#00e5ff' }, // Emerald Jade
    { wall: '#0891b2', glow: '#22d3ee', winA: '#a5f3fc', winB: '#69f0ae' }, // Cyber Cyan
    { wall: '#0f766e', glow: '#2dd4bf', winA: '#99f6e4', winB: '#ffd166' }, // Mint Fortress
    { wall: '#1d4ed8', glow: '#60a5fa', winA: '#bfdbfe', winB: '#00f5d4' }, // Sapphire Vault
    { wall: '#15803d', glow: '#4ade80', winA: '#bbf7d0', winB: '#38bdf8' }, // Matrix Green
    { wall: '#0369a1', glow: '#38bdf8', winA: '#bae6fd', winB: '#34d399' }  // Azure Server
  ],
  5: [
    { wall: '#b45309', glow: '#fbbf24', winA: '#fef08a', winB: '#00e5ff' }, // Command Gold
    { wall: '#6d28d9', glow: '#c084fc', winA: '#e9d5ff', winB: '#ffd166' }, // Imperial Violet
    { wall: '#be123c', glow: '#ff3d71', winA: '#fecdd3', winB: '#fbbf24' }, // Crimson Bastion
    { wall: '#1d4ed8', glow: '#38bdf8', winA: '#bfdbfe', winB: '#ff5fd2' }, // Cobalt Spire
    { wall: '#0f766e', glow: '#00f5d4', winA: '#99f6e4', winB: '#ffd166' }, // Teal Citadel
    { wall: '#a21caf', glow: '#e879f9', winA: '#f5d0fe', winB: '#38bdf8' }  // Neon Magenta
  ]
};

function createBuildingFacadeTexture(spec) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Vibrant vertical architectural gradient
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, spec.glow);
  grad.addColorStop(0.18, spec.wall);
  grad.addColorStop(0.85, spec.wall);
  grad.addColorStop(1.0, '#101b38');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle metallic panel seams
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  for (let x = 32; x < canvas.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  // Glowing futuristic window grid
  const cols = 4;
  const rows = 14;
  const padX = 16;
  const padY = 14;
  const cellW = (canvas.width - padX * 2) / cols;
  const cellH = (canvas.height - padY * 2) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = (r * 7 + c * 5) % 5 !== 0;
      const wx = padX + c * cellW + 5;
      const wy = padY + r * cellH + 5;
      const ww = cellW - 10;
      const wh = cellH - 11;
      if (lit) {
        ctx.fillStyle = (r + c) % 3 === 0 ? spec.winB : spec.winA;
        ctx.globalAlpha = 0.72 + ((r * 3 + c) % 3) * 0.09;
      } else {
        ctx.fillStyle = 'rgba(8, 16, 36, 0.55)';
        ctx.globalAlpha = 0.85;
      }
      ctx.fillRect(wx, wy, ww, wh);
    }
  }
  ctx.globalAlpha = 1;

  // Bright top and mid architectural accent stripes
  ctx.fillStyle = spec.glow;
  ctx.fillRect(0, 0, canvas.width, 10);
  ctx.fillRect(0, canvas.height * 0.48, canvas.width, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSideRoadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Realistic dark slate asphalt base
  ctx.fillStyle = '#1b2234';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle asphalt grain texture
  for (let i = 0; i < 1400; i++) {
    const gx = Math.random() * canvas.width;
    const gy = Math.random() * canvas.height;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  // Crisp solid outer white road shoulder lines
  ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.fillRect(14, 0, 7, canvas.height);
  ctx.fillRect(canvas.width - 21, 0, 7, canvas.height);

  // Bright dashed yellow/amber center lane dividers
  ctx.fillStyle = '#ffd166';
  for (let y = 16; y < canvas.height; y += 72) {
    ctx.fillRect(canvas.width / 2 - 4, y, 8, 40);
  }

  // Subtle tire wear sheen along the two traffic lanes
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.fillRect(46, 0, 44, canvas.height);
  ctx.fillRect(canvas.width - 90, 0, 44, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createFirePlumeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 74, 6, 64, 64, 58);
  g.addColorStop(0.0, 'rgba(255, 255, 230, 1)');
  g.addColorStop(0.28, 'rgba(255, 200, 45, 0.95)');
  g.addColorStop(0.6, 'rgba(255, 78, 12, 0.72)');
  g.addColorStop(0.85, 'rgba(180, 20, 25, 0.25)');
  g.addColorStop(1.0, 'rgba(120, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDarkSmokeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0.0, 'rgba(65, 52, 62, 0.85)');
  g.addColorStop(0.45, 'rgba(42, 34, 46, 0.52)');
  g.addColorStop(0.8, 'rgba(24, 20, 32, 0.18)');
  g.addColorStop(1.0, 'rgba(15, 12, 22, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNeonSignTexture({ text, sub, color, border }, vertical = false) {
  const canvas = document.createElement('canvas');
  canvas.width = vertical ? 192 : 512;
  canvas.height = vertical ? 512 : 192;
  const ctx = canvas.getContext('2d');

  // Deep translucent neon glass backing
  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, 'rgba(6, 14, 36, 0.94)');
  bg.addColorStop(1, 'rgba(18, 12, 46, 0.92)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle futuristic scanlines
  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  for (let y = 0; y < canvas.height; y += 8) {
    ctx.fillRect(0, y, canvas.width, 2);
  }

  // Outer glowing neon border frame
  ctx.save();
  ctx.shadowColor = border;
  ctx.shadowBlur = 18;
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  // Inner accent border
  ctx.shadowBlur = 8;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);
  ctx.restore();

  // Luminous text
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (vertical) {
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.font = '900 54px Orbitron, Segoe UI, sans-serif';
    ctx.fillText(text, 0, -16);
    ctx.fillStyle = color;
    ctx.font = '700 24px Orbitron, Segoe UI, sans-serif';
    ctx.fillText(sub, 0, 34);
  } else {
    ctx.font = '900 58px Orbitron, Segoe UI, sans-serif';
    ctx.fillText(text, canvas.width / 2, canvas.height * 0.42);
    ctx.fillStyle = color;
    ctx.font = '700 26px Orbitron, Segoe UI, sans-serif';
    ctx.fillText(sub, canvas.width / 2, canvas.height * 0.74);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class CyberEnvironment {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.segments = [];
    this.runningLightMats = [];
    this.buildingMaterials = [];
    this.buildingTextures = [];
    this.signMaterials = [];
    this.signTextures = [];
    this.burningSites = [];
    this.fxParticles = [];
    this.sideCars = [];
    this.debrisGeo = new THREE.DodecahedronGeometry(0.32, 0);
    this.fireTex = createFirePlumeTexture();
    this.darkSmokeTex = createDarkSmokeTexture();
    this.sideRoadTex = createSideRoadTexture();
    this.explosionCooldown = 2.8;
    this.currentLevelId = 1;
    this.theme = null;
    this.horizonRing = null;
    this.animTime = 0;

    this.buildLevelEnvironment({
      id: 1,
      theme: {
        skyColor: '#060c1f',
        fogColor: '#07132c',
        trackColor: '#0b1630',
        primaryNeon: '#00e5ff',
        secondaryNeon: '#7c4dff',
        buildingColor: '#0e1b3a'
      }
    });
  }

  clear() {
    while (this.group.children.length > 0) {
      this.group.remove(this.group.children[0]);
    }
    for (const tex of this.signTextures) tex.dispose();
    for (const tex of this.buildingTextures) tex.dispose();
    for (const fx of this.fxParticles) {
      this.scene.remove(fx.obj);
      if (fx.obj.material) fx.obj.material.dispose();
      if (fx.disposeGeo && fx.obj.geometry) fx.obj.geometry.dispose();
    }
    this.segments = [];
    this.runningLightMats = [];
    this.buildingMaterials = [];
    this.buildingTextures = [];
    this.signMaterials = [];
    this.signTextures = [];
    this.burningSites = [];
    this.fxParticles = [];
    this.sideCars = [];
    this.explosionCooldown = 2.6;
    this.horizonRing = null;
  }

  buildLevelEnvironment(levelConfig) {
    this.clear();
    this.currentLevelId = levelConfig.id || 1;
    this.openSkyMode = Boolean(levelConfig.openSkyMode);
    const t = levelConfig.theme || {
      skyColor: '#060c1f',
      fogColor: '#07132c',
      trackColor: '#0b1630',
      primaryNeon: '#00e5ff',
      secondaryNeon: '#7c4dff',
      buildingColor: '#0e1b3a'
    };
    this.theme = t;

    this.scene.background = new THREE.Color(t.skyColor);
    this.scene.fog = new THREE.FogExp2(t.fogColor, this.openSkyMode ? 0.01 : 0.0135);

    const trackMat = new THREE.MeshStandardMaterial({
      color: t.trackColor,
      roughness: 0.45,
      metalness: 0.5
    });
    const neonPrimary = new THREE.MeshStandardMaterial({
      color: t.primaryNeon,
      emissive: t.primaryNeon,
      emissiveIntensity: 1.5,
      roughness: 0.2
    });
    const neonSecondary = new THREE.MeshStandardMaterial({
      color: t.secondaryNeon,
      emissive: t.secondaryNeon,
      emissiveIntensity: 1.3,
      roughness: 0.2
    });
    const buildingMat = new THREE.MeshStandardMaterial({
      color: t.buildingColor,
      emissive: t.buildingColor,
      emissiveIntensity: 0.25,
      roughness: 0.45,
      metalness: 0.35
    });

    // Multi-colour illuminated futuristic building facade materials (6 vibrant palettes per level!)
    const paletteSpecs = LEVEL_BUILDING_PALETTES[this.currentLevelId] || LEVEL_BUILDING_PALETTES[1];
    this.buildingMaterials = paletteSpecs.map(spec => {
      const tex = createBuildingFacadeTexture(spec);
      this.buildingTextures.push(tex);
      return new THREE.MeshStandardMaterial({
        map: tex,
        color: 0xffffff,
        emissive: new THREE.Color(spec.wall),
        emissiveMap: tex,
        emissiveIntensity: 0.48,
        roughness: 0.32,
        metalness: 0.38
      });
    });

    // Shared animated running/chasing neon light materials (6 phase slots for silky wave chase!)
    const chaseColors = [t.primaryNeon, t.secondaryNeon, '#ffd166', '#00f5d4', '#ff5fd2', '#38bdf8'];
    this.runningLightMats = chaseColors.map((col, idx) => ({
      phase: idx * (Math.PI / 3),
      mat: new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.8,
        roughness: 0.15
      })
    }));

    // Build level-specific glowing holographic signboard textures (horizontal + vertical pairs)
    const signSpecs = LEVEL_SIGN_LABELS[this.currentLevelId] || LEVEL_SIGN_LABELS[1];
    this.signMaterials = signSpecs.map((spec, idx) => {
      const hTex = createNeonSignTexture(spec, false);
      const vTex = createNeonSignTexture(spec, true);
      this.signTextures.push(hTex, vTex);
      return {
        phase: idx * 1.4,
        hMat: new THREE.MeshBasicMaterial({ map: hTex, transparent: true, opacity: 0.96, side: THREE.DoubleSide }),
        vMat: new THREE.MeshBasicMaterial({ map: vTex, transparent: true, opacity: 0.96, side: THREE.DoubleSide })
      };
    });

    // Distant glowing cyber horizon ring / sun portal
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, 14, -135);
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(22, 0.45, 10, 48),
      new THREE.MeshBasicMaterial({ color: t.primaryNeon })
    );
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(16, 0.25, 8, 40),
      new THREE.MeshBasicMaterial({ color: t.secondaryNeon })
    );
    portalGroup.add(outerRing, innerRing);
    this.group.add(portalGroup);
    this.horizonRing = portalGroup;

    // Build scrolling track segments
    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const seg = this._createSegment(i, trackMat, neonPrimary, neonSecondary, buildingMat);
      seg.position.z = 12 - i * SEGMENT_LENGTH;
      this.group.add(seg);
      this.segments.push(seg);
    }

    // Spawn sleek glowing cyber-cars cruising along the realistic left & right side roads!
    this._spawnSideTraffic();
  }

  _spawnSideTraffic() {
    const carColors = ['#00e5ff', '#ff3d71', '#ffd166', '#a855f7', '#00e676', '#38bdf8'];
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff1744 });
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0x0b1326, roughness: 0.12, metalness: 0.85 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });

    // 4 lanes of side traffic: left outer/inner and right inner/outer
    const laneConfigs = [
      { x: -8.6, dir: -1, speed: 12 },  // Left inner lane (moving forward)
      { x: -11.7, dir: 1, speed: 15 },  // Left outer lane (oncoming)
      { x: 8.6, dir: -1, speed: 13 },   // Right inner lane (moving forward)
      { x: 11.7, dir: 1, speed: 16 }    // Right outer lane (oncoming)
    ];

    for (let i = 0; i < 10; i++) {
      const lane = laneConfigs[i % laneConfigs.length];
      const col = carColors[i % carColors.length];
      const bodyMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.25,
        roughness: 0.25,
        metalness: 0.6
      });

      const car = new THREE.Group();
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.56, 3.6), bodyMat);
      chassis.position.y = 0.45;
      car.add(chassis);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 1.85), cabinMat);
      roof.position.set(0, 0.9, -0.15);
      car.add(roof);

      // Wheels
      [[-0.86, 1.05], [0.86, 1.05], [-0.86, -1.05], [0.86, -1.05]].forEach(([wx, wz]) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 10), wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.28, wz);
        car.add(wheel);
      });

      // Headlights (+Z front in local space) & Taillights (-Z back)
      [-0.56, 0.56].forEach(lx => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.08), headlightMat);
        hl.position.set(lx, 0.5, 1.81);
        car.add(hl);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), taillightMat);
        tl.position.set(lx, 0.52, -1.81);
        car.add(tl);
      });

      // Face along travel direction
      car.rotation.y = lane.dir > 0 ? 0 : Math.PI;
      car.position.set(lane.x, 0.02, 10 - i * 16 - Math.random() * 8);
      this.group.add(car);
      this.sideCars.push({ mesh: car, dir: lane.dir, speed: lane.speed });
    }
  }

  _createSegment(index, trackMat, neonPrimary, neonSecondary, buildingMat) {
    const seg = new THREE.Group();

    // Main 3-lane highway deck
    const roadWidth = LANE_WIDTH * 3 + 1.6;
    const road = new THREE.Mesh(new THREE.BoxGeometry(roadWidth, 0.6, SEGMENT_LENGTH), trackMat);
    road.position.y = -0.3;
    road.receiveShadow = true;
    seg.add(road);

    // Subtle glowing grid cross-lines on track
    for (let z = -SEGMENT_LENGTH / 2 + 2; z < SEGMENT_LENGTH / 2; z += 4.3) {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(roadWidth - 0.6, 0.02, 0.09), neonSecondary);
      cross.position.set(0, 0.01, z);
      seg.add(cross);
    }

    // Lane divider neon rails
    [-LANE_WIDTH / 2, LANE_WIDTH / 2].forEach(lx => {
      const divider = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, SEGMENT_LENGTH), neonPrimary);
      divider.position.set(lx, 0.015, 0);
      seg.add(divider);
    });

    // Side guardrails + animated running neon chase bulbs along both rails!
    [-roadWidth / 2, roadWidth / 2].forEach(rx => {
      const railBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, SEGMENT_LENGTH), buildingMat);
      railBase.position.set(rx, 0.3, 0);
      seg.add(railBase);

      const railStrip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, SEGMENT_LENGTH), neonPrimary);
      railStrip.position.set(rx, 0.65, 0);
      seg.add(railStrip);

      // Running neon chase nodes spaced along each guardrail
      for (let k = 0; k < 6; k++) {
        const nz = -SEGMENT_LENGTH / 2 + 2.2 + k * (SEGMENT_LENGTH / 6);
        const chaseMat = this.runningLightMats[(k + index) % this.runningLightMats.length].mat;
        const node = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 1.55), chaseMat);
        node.position.set(rx, 0.78, nz);
        seg.add(node);
      }
    });

    // Realistic Side City Roads, Curbs, Sidewalks & Futuristic Street Lamps (Left & Right!)
    const sideRoadMat = new THREE.MeshStandardMaterial({
      map: this.sideRoadTex,
      roughness: 0.65,
      metalness: 0.18
    });
    const sidewalkMat = new THREE.MeshStandardMaterial({
      color: 0x26324d,
      emissive: 0x10182b,
      emissiveIntensity: 0.2,
      roughness: 0.7,
      metalness: 0.15
    });
    const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.75 });
    const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xe0faff });

    [-1, 1].forEach(side => {
      // Inner sidewalk curb between center runner highway and side road
      const innerWalk = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.52, SEGMENT_LENGTH), sidewalkMat);
      innerWalk.position.set(side * (roadWidth / 2 + 0.78), -0.18, 0);
      innerWalk.receiveShadow = true;
      seg.add(innerWalk);

      // 2-lane asphalt city road with dashed yellow lines & white shoulders
      const sideRoad = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, SEGMENT_LENGTH), sideRoadMat);
      sideRoad.position.set(side * (roadWidth / 2 + 4.7), -0.24, 0);
      sideRoad.receiveShadow = true;
      seg.add(sideRoad);

      // Outer paved sidewalk & building plaza deck
      const outerWalk = new THREE.Mesh(new THREE.BoxGeometry(14, 0.56, SEGMENT_LENGTH), sidewalkMat);
      outerWalk.position.set(side * (roadWidth / 2 + 15.0), -0.16, 0);
      outerWalk.receiveShadow = true;
      seg.add(outerWalk);

      // Outer curb neon trim
      const outerCurb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, SEGMENT_LENGTH), neonSecondary);
      outerCurb.position.set(side * (roadWidth / 2 + 8.05), 0.14, 0);
      seg.add(outerCurb);

      // Futuristic street lamps arching over the side roads
      [-6.5, 6.5].forEach(lz => {
        const poleX = side * (roadWidth / 2 + 8.35);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.2, 8), lampPoleMat);
        pole.position.set(poleX, 2.6, lz);
        seg.add(pole);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.12), lampPoleMat);
        arm.position.set(poleX - side * 0.8, 5.15, lz);
        seg.add(arm);

        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.24), lampGlowMat);
        bulb.position.set(poleX - side * 1.35, 5.06, lz);
        seg.add(bulb);
      });
    });

    // Overhead level-specific architectural arches & side buildings with running neon lights & glowing signages
    this._decorateByLevel(seg, index, roadWidth, neonPrimary, neonSecondary, buildingMat);

    return seg;
  }

  _addBuildingNeonAndSignage(seg, { side, xPos, zOff, width, height, index, b, buildingMat }) {
    const faceX = xPos - side * (width / 2 + 0.08);
    const chaseCount = Math.min(6, Math.max(3, Math.floor(height / 2.2)));

    // 1. Running vertical neon light strip along the front street-facing corner of the building
    for (let k = 0; k < chaseCount; k++) {
      const ly = 1.4 + k * ((height - 2.2) / Math.max(1, chaseCount - 1));
      const chaseMat = this.runningLightMats[(k + index + b) % this.runningLightMats.length].mat;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 0.22), chaseMat);
      bar.position.set(faceX, ly, zOff + 1.85);
      seg.add(bar);

      const barRear = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 0.22), chaseMat);
      barRear.position.set(faceX, ly, zOff - 1.85);
      seg.add(barRear);
    }

    // 2. Glowing horizontal neon rooftop crown strip
    const crownMat = this.runningLightMats[(index * 2 + b) % this.runningLightMats.length].mat;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, 0.26, 5.1), crownMat);
    crown.position.set(xPos, height - 0.9, zOff);
    seg.add(crown);

    // 3. Glowing Holographic Cyber Signage mounted facing the runner & highway!
    if (this.signMaterials.length > 0 && height >= 4.4) {
      const signEntry = this.signMaterials[(index + b + (side > 0 ? 1 : 0)) % this.signMaterials.length];
      const useVertical = !this.openSkyMode && (b % 2 === 0) && height >= 8.5;

      // Support bracket jutting toward the track
      const bracketX = faceX - side * 0.45;
      const signY = useVertical ? Math.min(height - 3.2, 5.8) : Math.min(height - 1.6, 4.4);
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.18), buildingMat);
      bracket.position.set(bracketX, signY, zOff);
      seg.add(bracket);

      if (useVertical) {
        // Vertical glowing blade neon signboard angled slightly toward the oncoming player!
        const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 4.5), signEntry.vMat);
        signMesh.position.set(faceX - side * 1.05, signY, zOff);
        signMesh.rotation.y = side > 0 ? -Math.PI / 2 + 0.32 : Math.PI / 2 - 0.32;
        seg.add(signMesh);
      } else {
        // Wide glowing horizontal billboard signboard mounted cleanly on the facade
        const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.75), signEntry.hMat);
        signMesh.position.set(faceX - side * 0.28, signY, zOff);
        signMesh.rotation.y = side > 0 ? -Math.PI / 2 + 0.18 : Math.PI / 2 - 0.18;
        seg.add(signMesh);
      }
    }

    // 4. Burning & Explodable Under-Attack Cyber Buildings (during gameplay runs!)
    if (!this.openSkyMode && ((index + b + (side > 0 ? 1 : 0)) % 3 === 0)) {
      const burnY = Math.min(height - 1.2, 4.8 + (index % 3) * 2.1);
      const burnAnchor = new THREE.Group();
      burnAnchor.position.set(faceX - side * 0.18, burnY, zOff);
      seg.add(burnAnchor);

      // Glowing scorched crack / breached window core
      const breachMat = new THREE.MeshBasicMaterial({ color: 0xff5500 });
      const breach = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 2.5), breachMat);
      burnAnchor.add(breach);

      // Persistent flickering 3D fire plume sprites roaring from the breach & rooftop
      const flames = [];
      const flameOffsets = [
        [0, 0.6, 0, 2.9],
        [-side * 0.25, 1.35, 0.7, 2.4],
        [-side * 0.2, 1.15, -0.75, 2.2],
        [side * 1.1, height - burnY - 0.2, 0, 3.3] // Rooftop blaze
      ];
      for (const [fx, fy, fz, fScale] of flameOffsets) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: this.fireTex,
          color: 0xffaa33,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        }));
        sp.position.set(fx, fy, fz);
        sp.scale.set(fScale, fScale * 1.35, 1);
        burnAnchor.add(sp);
        flames.push({ sp, baseScale: fScale, phase: Math.random() * 6.28 });
      }

      this.burningSites.push({
        anchor: burnAnchor,
        seg,
        side,
        flames,
        breachMat,
        smokeTimer: Math.random() * 0.25,
        explodedRecently: 0
      });
    }
  }

  _decorateByLevel(seg, index, roadWidth, neonPrimary, neonSecondary, buildingMat) {
    // Position buildings cleanly along the outer sidewalk overlooking the realistic side roads!
    const sideX = roadWidth / 2 + 10.6;

    // Overhead neon arch every 2nd segment (skip in open-sky cosmic lobby so galaxy vista shines!)
    if (index % 2 === 0 && !this.openSkyMode) {
      const arch = new THREE.Group();
      const pillarH = this.currentLevelId === 4 ? 9.5 : 8.5;
      [-roadWidth / 2 - 0.4, roadWidth / 2 + 0.4].forEach(px => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, pillarH, 0.7), buildingMat);
        pillar.position.set(px, pillarH / 2, 0);
        arch.add(pillar);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, pillarH - 0.5, 0.76), neonPrimary);
        strip.position.set(px, pillarH / 2, 0);
        arch.add(strip);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(roadWidth + 1.4, 0.55, 0.7), buildingMat);
      beam.position.set(0, pillarH, 0);
      arch.add(beam);
      const beamGlow = new THREE.Mesh(new THREE.BoxGeometry(roadWidth + 0.8, 0.16, 0.78), neonSecondary);
      beamGlow.position.set(0, pillarH - 0.25, 0);
      arch.add(beamGlow);
      seg.add(arch);
    }

    // Side buildings / themed structures + running neon lights & glowing signages
    [-1, 1].forEach(side => {
      for (let b = 0; b < 2; b++) {
        const zOff = b === 0 ? -6.5 : 6.5;
        const baseSideX = side * (sideX + (b % 2) * 2.2);
        const towerMat = this.buildingMaterials[(index * 2 + b + (side > 0 ? 3 : 0)) % this.buildingMaterials.length] || buildingMat;

        if (this.currentLevelId === 1) {
          const h = this.openSkyMode
            ? (4.8 + ((index * 3 + b * 2) % 4))
            : (11 + ((index * 7 + b * 5) % 14));
          const w = 3.6 + (b % 2);
          const xPos = this.openSkyMode ? baseSideX * 1.22 : baseSideX;
          const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, 5.0), towerMat);
          tower.position.set(xPos, h / 2 - 1, zOff);
          seg.add(tower);

          for (let wy = 1.6; wy < h - 0.8; wy += 2.6) {
            const win = new THREE.Mesh(
              new THREE.BoxGeometry(w + 0.08, 0.2, 4.4),
              wy % 5.2 < 2.6 ? neonPrimary : neonSecondary
            );
            win.position.set(xPos, wy, zOff);
            seg.add(win);
          }

          this._addBuildingNeonAndSignage(seg, { side, xPos, zOff, width: w, height: h, index, b, buildingMat });
        } else if (this.currentLevelId === 2) {
          const h = 9.5 + ((index * 5 + b * 3) % 9);
          const w = 3.4;
          const col = new THREE.Mesh(new THREE.BoxGeometry(w, h, 4.6), towerMat);
          col.position.set(baseSideX, h / 2 - 1, zOff);
          seg.add(col);

          const virusOrb = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 0), neonPrimary);
          virusOrb.position.set(side * (roadWidth / 2 + 2.2), 4.6 + b * 2.1, zOff);
          virusOrb.userData.spin = true;
          seg.add(virusOrb);

          this._addBuildingNeonAndSignage(seg, { side, xPos: baseSideX, zOff, width: w, height: h, index, b, buildingMat });
        } else if (this.currentLevelId === 3) {
          const h = 10 + ((index * 4 + b * 6) % 10);
          const w = 3.5;
          const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, 4.8), towerMat);
          tower.position.set(baseSideX, h / 2 - 1, zOff);
          seg.add(tower);

          this._addBuildingNeonAndSignage(seg, { side, xPos: baseSideX, zOff, width: w, height: h, index, b, buildingMat });
        } else if (this.currentLevelId === 4) {
          const rackH = 12;
          const w = 3.4;
          const rack = new THREE.Mesh(new THREE.BoxGeometry(w, rackH, 6.2), towerMat);
          rack.position.set(baseSideX, rackH / 2 - 1, zOff);
          seg.add(rack);

          for (let ly = 1.4; ly < rackH - 1; ly += 1.4) {
            const led = new THREE.Mesh(
              new THREE.BoxGeometry(0.14, 0.18, 5.2),
              (ly * 10) % 28 < 14 ? neonPrimary : neonSecondary
            );
            led.position.set(baseSideX - side * 1.72, ly, zOff);
            seg.add(led);
          }

          this._addBuildingNeonAndSignage(seg, { side, xPos: baseSideX, zOff, width: w, height: rackH, index, b, buildingMat });
        } else {
          const h = 14 + (b * 4);
          const w = 3.6;
          const pylon = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.2, h, 6), towerMat);
          pylon.position.set(baseSideX, h / 2 - 1, zOff);
          seg.add(pylon);

          const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.16, 8, 24), neonPrimary);
          ring.rotation.x = Math.PI / 2;
          ring.position.set(baseSideX, 5.5 + b * 3, zOff);
          seg.add(ring);

          this._addBuildingNeonAndSignage(seg, { side, xPos: baseSideX, zOff, width: w, height: h, index, b, buildingMat });
        }
      }
    });
  }

  _spawnBuildingSmoke(worldPos, isBlast = false) {
    const mat = new THREE.SpriteMaterial({
      map: this.darkSmokeTex,
      color: isBlast ? 0xff9966 : 0x6b5b70,
      transparent: true,
      opacity: isBlast ? 0.8 : 0.56,
      depthWrite: false
    });
    const sp = new THREE.Sprite(mat);
    const startScale = isBlast ? (2.6 + Math.random() * 1.4) : (1.5 + Math.random() * 0.9);
    sp.scale.set(startScale, startScale, 1);
    sp.position.copy(worldPos);
    this.scene.add(sp);

    const maxLife = isBlast ? 1.55 : 1.15;
    this.fxParticles.push({
      kind: 'smoke',
      obj: sp,
      vel: new THREE.Vector3((Math.random() - 0.5) * 1.8, (isBlast ? 5.2 : 3.4) + Math.random() * 2.0, 0),
      startScale,
      endScale: startScale * 2.7,
      startOpacity: mat.opacity,
      life: maxLife,
      maxLife
    });
  }

  _triggerBuildingExplosion(site, worldPos) {
    site.explodedRecently = 4.5;

    // 1. Blazing expanding fireball burst sprites
    for (let i = 0; i < 9; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.fireTex,
        color: i < 3 ? 0xfff3b0 : (i % 2 === 0 ? 0xff6b00 : 0xff2a44),
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sp = new THREE.Sprite(mat);
      const startScale = 2.2 + Math.random() * 2.2;
      sp.scale.set(startScale, startScale, 1);
      sp.position.copy(worldPos).add(new THREE.Vector3(
        (Math.random() - 0.5) * 2.2,
        (Math.random() - 0.5) * 2.2,
        (Math.random() - 0.5) * 2.2
      ));
      this.scene.add(sp);
      const maxLife = 0.55 + Math.random() * 0.35;
      this.fxParticles.push({
        kind: 'fireball',
        obj: sp,
        vel: new THREE.Vector3(
          -site.side * (2.5 + Math.random() * 4.5) + (Math.random() - 0.5) * 3,
          2.2 + Math.random() * 5.2,
          (Math.random() - 0.5) * 4.5
        ),
        startScale,
        endScale: startScale * 2.4,
        startOpacity: 1,
        life: maxLife,
        maxLife
      });
    }

    // 2. Fiery shockwave ring blasting outward from the building face
    const ringGeo = new THREE.RingGeometry(0.6, 1.35, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff8800,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(worldPos);
    ring.rotation.y = Math.PI / 2;
    this.scene.add(ring);
    this.fxParticles.push({
      kind: 'ring',
      obj: ring,
      disposeGeo: true,
      vel: new THREE.Vector3(0, 0, 0),
      startScale: 1,
      endScale: 8.5,
      startOpacity: 0.9,
      life: 0.48,
      maxLife: 0.48
    });

    // 3. Flying burning debris chunks tumbling outward (kept away from player lanes)
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xff6b00 : 0x2b1d28,
        transparent: true,
        opacity: 1
      });
      const chunk = new THREE.Mesh(this.debrisGeo, mat);
      chunk.position.copy(worldPos);
      chunk.scale.setScalar(0.6 + Math.random() * 1.1);
      this.scene.add(chunk);
      const maxLife = 0.95 + Math.random() * 0.5;
      this.fxParticles.push({
        kind: 'debris',
        obj: chunk,
        vel: new THREE.Vector3(
          site.side * (1.2 + Math.random() * 4.2) + (Math.random() - 0.5) * 2.2,
          5.0 + Math.random() * 7.5,
          (Math.random() - 0.5) * 6.5
        ),
        life: maxLife,
        maxLife
      });
    }

    // 4. Illuminated rising explosion smoke puffs
    for (let i = 0; i < 4; i++) {
      this._spawnBuildingSmoke(
        worldPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 1 + i * 0.7, (Math.random() - 0.5) * 2)),
        true
      );
    }
  }

  update(dt, speed, onBuildingExplosion = null) {
    this.animTime += dt;
    const moveZ = speed * dt;
    const totalLength = SEGMENT_LENGTH * SEGMENT_COUNT;

    // Animate running/chasing neon light waves along guardrails & side buildings!
    for (const item of this.runningLightMats) {
      const wave = 0.5 + 0.5 * Math.sin(this.animTime * 8.5 - item.phase);
      item.mat.emissiveIntensity = 0.45 + wave * 2.4;
    }

    // Gentle glowing neon pulse on building signages
    for (const s of this.signMaterials) {
      const pulse = 0.86 + 0.14 * Math.sin(this.animTime * 3.4 + s.phase);
      s.hMat.opacity = pulse;
      s.vMat.opacity = pulse;
    }

    for (const seg of this.segments) {
      seg.position.z += moveZ;
      if (seg.position.z > SEGMENT_LENGTH + 8) {
        seg.position.z -= totalLength;
      }
      for (const child of seg.children) {
        if (child.userData && child.userData.spin) {
          child.rotation.y += dt * 1.5;
          child.rotation.x += dt * 0.9;
        }
      }
    }

    // Animate burning buildings & trigger periodic dramatic building explosions ahead!
    if (!this.openSkyMode && this.burningSites.length > 0) {
      this.explosionCooldown -= dt;
      const worldPos = new THREE.Vector3();

      for (const site of this.burningSites) {
        if (site.explodedRecently > 0) site.explodedRecently -= dt;

        // Flicker fire plumes & glowing breach wall
        const flicker = 0.78 + Math.sin(this.animTime * 19 + site.flames[0].phase) * 0.22;
        site.breachMat.color.setRGB(1, 0.25 + flicker * 0.35, 0.04);
        for (const f of site.flames) {
          const pulse = 0.82 + Math.sin(this.animTime * 16 + f.phase) * 0.28;
          f.sp.scale.set(f.baseScale * pulse, f.baseScale * 1.38 * (0.85 + Math.cos(this.animTime * 21 + f.phase) * 0.25), 1);
        }

        // Compute world position for smoke emission & explosion distance check
        site.anchor.getWorldPosition(worldPos);

        // Emit rising smoke from visible burning buildings
        if (worldPos.z > -82 && worldPos.z < 4) {
          site.smokeTimer -= dt;
          if (site.smokeTimer <= 0) {
            site.smokeTimer = 0.22 + Math.random() * 0.16;
            this._spawnBuildingSmoke(worldPos.clone().add(new THREE.Vector3(0, 1.8, 0)), false);
          }
        }

        // Trigger a spectacular explosion as the player races toward a burning building!
        if (this.explosionCooldown <= 0 && site.explodedRecently <= 0 && worldPos.z > -66 && worldPos.z < -22) {
          this._triggerBuildingExplosion(site, worldPos.clone());
          this.explosionCooldown = 3.8 + Math.random() * 3.4;
          if (onBuildingExplosion) onBuildingExplosion(worldPos.clone());
        }
      }
    }

    // Update active building smoke, fireballs, shockwave rings & flying debris
    for (let i = this.fxParticles.length - 1; i >= 0; i--) {
      const fx = this.fxParticles[i];
      fx.life -= dt;
      if (fx.life <= 0) {
        this.scene.remove(fx.obj);
        if (fx.obj.material) fx.obj.material.dispose();
        if (fx.disposeGeo && fx.obj.geometry) fx.obj.geometry.dispose();
        this.fxParticles.splice(i, 1);
        continue;
      }
      const progress = 1 - fx.life / fx.maxLife;
      fx.obj.position.z += moveZ; // Move with the scrolling world!
      if (fx.kind === 'debris') {
        fx.vel.y -= 18 * dt;
        fx.obj.position.addScaledVector(fx.vel, dt);
        fx.obj.rotation.x += dt * 7;
        fx.obj.rotation.y += dt * 6;
        fx.obj.material.opacity = 1 - progress;
      } else if (fx.kind === 'ring') {
        const sc = fx.startScale + (fx.endScale - fx.startScale) * progress;
        fx.obj.scale.setScalar(sc);
        fx.obj.material.opacity = fx.startOpacity * (1 - progress);
      } else {
        fx.obj.position.addScaledVector(fx.vel, dt);
        const sc = fx.startScale + (fx.endScale - fx.startScale) * progress;
        fx.obj.scale.set(sc, sc, 1);
        fx.obj.material.opacity = fx.startOpacity * (1 - progress);
      }
    }

    if (this.horizonRing) {
      this.horizonRing.rotation.z += dt * 0.18;
    }

    // Drive sleek cyber-traffic along the side roads!
    for (const c of this.sideCars) {
      // Combine world scroll (+moveZ) with car's own travel velocity
      c.mesh.position.z += moveZ + c.dir * c.speed * dt;
      if (c.mesh.position.z > 24) {
        c.mesh.position.z = -142 - Math.random() * 20;
      } else if (c.mesh.position.z < -165) {
        c.mesh.position.z = 18 + Math.random() * 10;
      }
    }
  }
}
