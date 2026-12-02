/**
 * characterBuilder.js
 * Constructs original, fully articulated 3D Power-Ranger-inspired Cyber Rangers:
 * - High-gloss Ranger helmet with dark wrap-around visor, silver mouthplate & crest
 * - Vibrant Ranger suit with white/gold diamond chest armor, morpher belt, gauntlets & boots
 * - Multi-segment billowing hero cape animated dynamically with wind & movement
 * - Signature glowing energy weapons held in-hand (unique per Ranger!)
 * - Live 3D power-up aura shields & menu showcase hover-podium
 */

import * as THREE from 'three';

const RANGER_LOADOUT = {
  nova: { weapon: 'sword', crest: 'v_crest', capeColor: '#00bcd4', capeInner: '#e0f7fa' },
  rex: { weapon: 'axe', crest: 'horn_crest', capeColor: '#d50032', capeInner: '#ffab00' },
  vex: { weapon: 'dual_daggers', crest: 'wing_crest', capeColor: '#9c27b0', capeInner: '#ff80ab' },
  aria: { weapon: 'spear', crest: 'crown_crest', capeColor: '#00c853', capeInner: '#ffd740' }
};

function buildWeapon(weaponType, primaryMat, goldMat, metalMat) {
  const w = new THREE.Group();

  if (weaponType === 'sword') {
    // Photon Energy Saber / Ranger Power Sword
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.24, 10), metalMat);
    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), goldMat);
    pommel.position.y = -0.14;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.08), goldMat);
    guard.position.y = 0.13;
    const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.09, 8), metalMat);
    emitter.position.y = 0.19;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.92, 0.024), primaryMat);
    blade.position.y = 0.68;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.18, 4), primaryMat);
    tip.position.y = 1.22;
    tip.rotation.y = Math.PI / 4;
    w.add(grip, pommel, guard, emitter, blade, tip);
    // Angle blade forward out of fist
    w.rotation.x = Math.PI / 2 - 0.22;
    w.position.set(0, -0.04, 0.08);
    return w;
  }

  if (weaponType === 'axe') {
    // Inferno Ranger Power Battle-Axe
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 1.12, 10), metalMat);
    shaft.position.y = 0.42;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 10), goldMat);
    collar.position.y = 0.88;
    // Twin glowing energy axe blades
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, -0.22);
    bladeShape.quadraticCurveTo(0.28, -0.28, 0.34, 0);
    bladeShape.quadraticCurveTo(0.28, 0.28, 0, 0.22);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.035, bevelEnabled: false });
    bladeGeo.translate(0, 0, -0.0175);

    const rightHead = new THREE.Mesh(bladeGeo, primaryMat);
    rightHead.position.set(0.04, 0.88, 0);
    const leftHead = new THREE.Mesh(bladeGeo, primaryMat);
    leftHead.rotation.y = Math.PI;
    leftHead.position.set(-0.04, 0.88, 0);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), goldMat);
    spike.position.y = 1.08;
    w.add(shaft, collar, rightHead, leftHead, spike);
    w.rotation.x = Math.PI / 2 - 0.18;
    w.position.set(0, -0.04, 0.06);
    return w;
  }

  if (weaponType === 'dual_daggers') {
    // Pulse Energy Cyber-Dagger (wielded in each hand!)
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.18, 10), metalMat);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.06), goldMat);
    guard.position.y = 0.1;
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.56, 4), primaryMat);
    blade.position.y = 0.4;
    blade.scale.set(1.2, 1, 0.45);
    w.add(grip, guard, blade);
    w.rotation.x = Math.PI / 2 - 0.15;
    w.position.set(0, -0.03, 0.06);
    return w;
  }

  // Default: 'spear' (Aegis Ranger Energy Halberd / Cyber Spear)
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.55, 10), metalMat);
  pole.position.y = 0.48;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 8, 16), goldMat);
  ring.position.y = 1.18;
  const spearHead = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.48, 4), primaryMat);
  spearHead.position.y = 1.46;
  spearHead.scale.set(1.2, 1, 0.45);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.04), goldMat);
  fin.position.y = 1.2;
  const butt = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), goldMat);
  butt.rotation.x = Math.PI;
  butt.position.y = -0.34;
  w.add(pole, ring, spearHead, fin, butt);
  w.rotation.x = Math.PI / 2 - 0.25;
  w.position.set(0, -0.04, 0.05);
  return w;
}

export function createCyberCharacter(characterConfig) {
  const cfg = characterConfig || {
    id: 'nova',
    primaryColor: '#00e5ff',
    secondaryColor: '#1b2845',
    accentColor: '#7c4dff'
  };
  const loadout = RANGER_LOADOUT[cfg.id] || RANGER_LOADOUT.nova;

  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);

  const primaryCol = new THREE.Color(cfg.primaryColor || '#00e5ff');
  const accentCol = new THREE.Color(cfg.accentColor || '#7c4dff');

  // Glossy Power-Ranger Materials
  const suitMat = new THREE.MeshStandardMaterial({
    color: primaryCol,
    roughness: 0.22,
    metalness: 0.38
  });
  const helmetMat = new THREE.MeshStandardMaterial({
    color: primaryCol,
    roughness: 0.12,
    metalness: 0.55
  });
  const whiteArmorMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    roughness: 0.24,
    metalness: 0.35
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    emissive: 0xffa000,
    emissiveIntensity: 0.35,
    roughness: 0.2,
    metalness: 0.85
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1a2238,
    roughness: 0.3,
    metalness: 0.72
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x070c18,
    emissive: primaryCol,
    emissiveIntensity: 0.28,
    roughness: 0.06,
    metalness: 0.92
  });
  const neonMat = new THREE.MeshStandardMaterial({
    color: primaryCol,
    emissive: primaryCol,
    emissiveIntensity: 1.55,
    roughness: 0.15,
    metalness: 0.3
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentCol,
    emissive: accentCol,
    emissiveIntensity: 1.05,
    roughness: 0.2,
    metalness: 0.45
  });
  const capeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(loadout.capeColor),
    emissive: new THREE.Color(loadout.capeColor),
    emissiveIntensity: 0.22,
    roughness: 0.42,
    metalness: 0.15,
    side: THREE.DoubleSide
  });
  const capeTrimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(loadout.capeInner),
    emissive: new THREE.Color(loadout.capeInner),
    emissiveIntensity: 0.45,
    roughness: 0.3,
    side: THREE.DoubleSide
  });

  // --- HIPS / PELVIS & RANGER MORPHER BELT ---
  const hips = new THREE.Group();
  hips.position.y = 0.95;
  rig.add(hips);

  const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.22, 14), suitMat);
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // Iconic White & Gold Ranger Morpher Belt
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.268, 0.268, 0.095, 16), whiteArmorMat);
  belt.position.y = 0.06;
  hips.add(belt);
  const morpherFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.115, 0.085), goldMat);
  morpherFrame.position.set(0, 0.06, 0.24);
  hips.add(morpherFrame);
  const morpherCore = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.095, 6), neonMat);
  morpherCore.rotation.x = Math.PI / 2;
  morpherCore.position.set(0, 0.06, 0.245);
  hips.add(morpherCore);

  // --- TORSO & RANGER CHEST ARMOR ---
  const torso = new THREE.Group();
  torso.position.y = 0.12;
  hips.add(torso);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.23, 0.56, 16), suitMat);
  chest.position.y = 0.28;
  chest.scale.set(1.06, 1, 0.8);
  chest.castShadow = true;
  torso.add(chest);

  // Iconic White & Gold Ranger Diamond Chest Shield Plate
  const chestDiamond = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.055, 4), whiteArmorMat);
  chestDiamond.rotation.x = Math.PI / 2;
  chestDiamond.scale.set(1.15, 1, 0.85);
  chestDiamond.position.set(0, 0.36, 0.22);
  torso.add(chestDiamond);

  const chestGoldTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.065, 4), goldMat);
  chestGoldTrim.rotation.x = Math.PI / 2;
  chestGoldTrim.position.set(0, 0.36, 0.23);
  torso.add(chestGoldTrim);

  const emblemCore = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.075, 6), neonMat);
  emblemCore.rotation.x = Math.PI / 2;
  emblemCore.position.set(0, 0.36, 0.236);
  torso.add(emblemCore);

  // Armored Gold Ranger Collar & Cape Clasp
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 10, 22), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.54, 0.01);
  torso.add(collar);

  // Layered Armored Ranger Shoulder Pauldrons
  [-0.35, 0.35].forEach(xPos => {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), whiteArmorMat);
    pauldron.scale.set(1.2, 0.72, 1.05);
    pauldron.position.set(xPos, 0.5, 0);
    pauldron.castShadow = true;
    torso.add(pauldron);

    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 8, 18), goldMat);
    trim.position.set(xPos, 0.5, 0);
    trim.rotation.y = Math.PI / 2;
    torso.add(trim);
  });

  // --- FLOWING 3-SEGMENT ARTICULATED HERO CAPE ---
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.52, -0.22);
  torso.add(capePivot);

  const capeSegments = [];
  const segSpecs = [
    { topW: 0.54, botW: 0.68, h: 0.44 },
    { topW: 0.68, botW: 0.84, h: 0.46 },
    { topW: 0.84, botW: 0.98, h: 0.48 }
  ];

  let prevCapeParent = capePivot;
  segSpecs.forEach((sp, idx) => {
    const segGroup = new THREE.Group();
    segGroup.position.set(0, idx === 0 ? 0 : -segSpecs[idx - 1].h, 0);
    prevCapeParent.add(segGroup);

    // Trapezoid cape cloth panel
    const shape = new THREE.Shape();
    shape.moveTo(-sp.topW / 2, 0);
    shape.lineTo(sp.topW / 2, 0);
    shape.lineTo(sp.botW / 2, -sp.h);
    shape.lineTo(-sp.botW / 2, -sp.h);
    shape.closePath();

    const clothGeo = new THREE.ShapeGeometry(shape);
    const cloth = new THREE.Mesh(clothGeo, capeMat);
    cloth.castShadow = true;
    segGroup.add(cloth);

    // Glowing gold/accent side trim lines
    [-1, 1].forEach(side => {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.03, sp.h, 0.018), goldMat);
      edge.position.set(side * ((sp.topW + sp.botW) * 0.25), -sp.h / 2, 0.008);
      edge.rotation.z = side * 0.14;
      segGroup.add(edge);
    });

    // Bottom glowing hem on final segment
    if (idx === segSpecs.length - 1) {
      const hem = new THREE.Mesh(new THREE.BoxGeometry(sp.botW, 0.06, 0.02), capeTrimMat);
      hem.position.set(0, -sp.h + 0.03, 0.008);
      segGroup.add(hem);
    }

    capeSegments.push(segGroup);
    prevCapeParent = segGroup;
  });

  // Compact Cyber Thruster Nodes tucked neatly under cape shoulders
  const thrusters = [];
  [-0.12, 0.12].forEach(tx => {
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.048, 0.22, 8),
      new THREE.MeshBasicMaterial({ color: primaryCol, transparent: true, opacity: 0.7 })
    );
    flame.rotation.x = Math.PI;
    flame.position.set(tx, 0.06, -0.26);
    torso.add(flame);
    thrusters.push(flame);
  });

  // --- FULL-FACE GLOSSY POWER RANGER HELMET ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.62, 0);
  torso.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.14, 12), darkMetalMat);
  neck.position.y = 0.03;
  headGroup.add(neck);

  // Main glossy spherical-sculpted Ranger Helmet
  const helmetShell = new THREE.Mesh(new THREE.SphereGeometry(0.255, 22, 18), helmetMat);
  helmetShell.position.y = 0.25;
  helmetShell.scale.set(0.96, 1.05, 1.04);
  helmetShell.castShadow = true;
  headGroup.add(helmetShell);

  // Iconic dark obsidian wrap-around Ranger Visor
  const visor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.252, 0.242, 0.13, 22, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
    visorMat
  );
  visor.position.set(0, 0.27, 0.025);
  headGroup.add(visor);

  // Luminous Visor Rim Outline (classic Ranger visor highlight!)
  const visorTrimTop = new THREE.Mesh(
    new THREE.TorusGeometry(0.248, 0.014, 8, 24, Math.PI * 0.82),
    whiteArmorMat
  );
  visorTrimTop.rotation.x = Math.PI / 2;
  visorTrimTop.rotation.z = -Math.PI * 0.41 + Math.PI / 2;
  visorTrimTop.position.set(0, 0.335, 0.025);
  headGroup.add(visorTrimTop);

  const visorTrimBot = new THREE.Mesh(
    new THREE.TorusGeometry(0.238, 0.014, 8, 24, Math.PI * 0.78),
    goldMat
  );
  visorTrimBot.rotation.x = Math.PI / 2;
  visorTrimBot.rotation.z = -Math.PI * 0.39 + Math.PI / 2;
  visorTrimBot.position.set(0, 0.205, 0.028);
  headGroup.add(visorTrimBot);

  // Classic Silver Ranger Mouthplate with crisp horizontal vent slits
  const mouthPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.21, 0.115, 18, 1, true, -Math.PI * 0.26, Math.PI * 0.52),
    whiteArmorMat
  );
  mouthPlate.position.set(0, 0.155, 0.032);
  headGroup.add(mouthPlate);

  [0.145, 0.172].forEach(vy => {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.03), darkMetalMat);
    vent.position.set(0, vy, 0.248);
    headGroup.add(vent);
  });

  // Metallic Ranger Ear Pods
  [-0.245, 0.245].forEach(ex => {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.055, 12), whiteArmorMat);
    pod.rotation.z = Math.PI / 2;
    pod.position.set(ex, 0.25, 0);
    headGroup.add(pod);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.013, 8, 16), goldMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(ex + (ex > 0 ? 0.03 : -0.03), 0.25, 0);
    headGroup.add(ring);
  });

  // Unique Heroic Ranger Helmet Crest per character
  if (loadout.crest === 'v_crest') {
    [-1, 1].forEach(s => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.03), goldMat);
      blade.position.set(s * 0.085, 0.44, 0.2);
      blade.rotation.z = -s * 0.55;
      blade.rotation.x = 0.25;
      headGroup.add(blade);
    });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), neonMat);
    gem.position.set(0, 0.39, 0.23);
    headGroup.add(gem);
  } else if (loadout.crest === 'horn_crest') {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.17, 0.42), goldMat);
    fin.position.set(0, 0.5, -0.02);
    headGroup.add(fin);
    [-1, 1].forEach(s => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.22, 6), goldMat);
      horn.position.set(s * 0.15, 0.45, 0.12);
      horn.rotation.z = -s * 0.48;
      horn.rotation.x = 0.35;
      headGroup.add(horn);
    });
  } else if (loadout.crest === 'wing_crest') {
    [-1, 1].forEach(s => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 4), goldMat);
      wing.position.set(s * 0.18, 0.39, 0.04);
      wing.rotation.z = -s * 0.9;
      wing.rotation.x = -0.35;
      headGroup.add(wing);
    });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), neonMat);
    gem.position.set(0, 0.41, 0.22);
    headGroup.add(gem);
  } else {
    // crown_crest
    for (let k = -1; k <= 1; k++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.038, k === 0 ? 0.22 : 0.16, 5), goldMat);
      spike.position.set(k * 0.09, 0.48, 0.16);
      spike.rotation.z = -k * 0.28;
      headGroup.add(spike);
    }
  }

  // --- ARTICULATED RANGER ARMS & SIGNATURE WEAPONS ---
  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.37, 0.46, 0);
    torso.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.24, 6, 10), suitMat);
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.29;
    shoulder.add(elbow);

    // Classic White Ranger Gauntlets with Gold Cuffs
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.22, 6, 10), whiteArmorMat);
    forearm.position.y = -0.12;
    forearm.castShadow = true;
    elbow.add(forearm);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.018, 8, 16), goldMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.02;
    elbow.add(cuff);

    const hand = new THREE.Group();
    hand.position.y = -0.26;
    elbow.add(hand);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.074, 10, 10), whiteArmorMat);
    hand.add(glove);

    return { shoulder, elbow, hand };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Equip signature glowing Cyber Ranger Weapon(s)!
  const rightWeapon = buildWeapon(loadout.weapon, neonMat, goldMat, darkMetalMat);
  rightArm.hand.add(rightWeapon);

  if (loadout.weapon === 'dual_daggers') {
    const leftWeapon = buildWeapon('dual_daggers', neonMat, goldMat, darkMetalMat);
    leftArm.hand.add(leftWeapon);
  } else if (loadout.weapon === 'spear') {
    // Mini holographic Aegis Ranger buckler on left forearm
    const buckler = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.035, 6), neonMat);
    buckler.rotation.z = Math.PI / 2;
    buckler.position.set(-0.085, -0.14, 0.02);
    leftArm.elbow.add(buckler);
  }

  // --- ARTICULATED RANGER LEGS & WHITE/GOLD BOOTS ---
  function buildLeg(side) {
    const hipJoint = new THREE.Group();
    hipJoint.position.set(side * 0.14, -0.05, 0);
    hips.add(hipJoint);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.32, 6, 10), suitMat);
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    hipJoint.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.42;
    hipJoint.add(knee);

    const kneePad = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), goldMat);
    kneePad.position.set(0, 0, 0.062);
    knee.add(kneePad);

    // Classic White Ranger Armored Boot Shins
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.084, 0.32, 6, 10), whiteArmorMat);
    shin.position.y = -0.2;
    shin.castShadow = true;
    knee.add(shin);

    const bootCuff = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.018, 8, 16), goldMat);
    bootCuff.rotation.x = Math.PI / 2;
    bootCuff.position.y = -0.04;
    knee.add(bootCuff);

    const boot = new THREE.Group();
    boot.position.set(0, -0.41, 0.04);
    knee.add(boot);

    const bootMain = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.135, 0.33), whiteArmorMat);
    bootMain.castShadow = true;
    boot.add(bootMain);

    const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.048, 0.35), neonMat);
    bootSole.position.y = -0.068;
    boot.add(bootSole);

    return { hipJoint, knee };
  }

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // --- VISUAL POWER-UP AURAS ---
  const shieldAura = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.22, 1),
    new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      wireframe: true,
      transparent: true,
      opacity: 0.44
    })
  );
  shieldAura.position.y = 1.05;
  shieldAura.visible = false;
  root.add(shieldAura);

  const mfaRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.04, 0.04, 10, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.85 })
  );
  mfaRing.position.y = 1.05;
  mfaRing.visible = false;
  root.add(mfaRing);

  const patchRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.035, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0x00e676, transparent: true, opacity: 0.8 })
  );
  patchRing.position.y = 0.9;
  patchRing.rotation.x = Math.PI / 2;
  patchRing.visible = false;
  root.add(patchRing);

  // --- MENU SHOWCASE HOVER-PODIUM ---
  const podium = new THREE.Group();
  const boardMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.98, 0.12, 24), darkMetalMat);
  boardMesh.position.y = -0.06;
  const boardRingOuter = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.045, 10, 36), neonMat);
  boardRingOuter.rotation.x = Math.PI / 2;
  boardRingOuter.position.y = -0.02;
  const boardRingInner = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.028, 8, 28), goldMat);
  boardRingInner.rotation.x = Math.PI / 2;
  boardRingInner.position.y = 0.01;
  podium.add(boardMesh, boardRingOuter, boardRingInner);
  podium.visible = false;
  root.add(podium);

  let animTime = 0;

  function updateCape(mode, speedFactor) {
    if (mode === 'idle') {
      // Majestic hero breeze billowing smoothly behind the Ranger (-Z back)
      capePivot.rotation.x = 0.24 + Math.sin(animTime * 2.8) * 0.08;
      capeSegments.forEach((seg, i) => {
        seg.rotation.x = 0.06 + Math.sin(animTime * 3.6 - i * 1.1) * (0.13 + i * 0.04);
        seg.rotation.z = Math.cos(animTime * 2.1 - i * 0.8) * 0.04;
      });
    } else if (mode === 'run') {
      // Dramatic high-speed superhero streaming cape trailing behind (-Z)
      const wf = 11 * speedFactor;
      capePivot.rotation.x = 0.92 + Math.sin(animTime * wf) * 0.1;
      capeSegments.forEach((seg, i) => {
        seg.rotation.x = 0.14 + Math.sin(animTime * wf - i * 1.35) * (0.2 + i * 0.05);
        seg.rotation.z = Math.cos(animTime * 6 - i * 0.9) * 0.06;
      });
    } else if (mode === 'jump') {
      capePivot.rotation.x = 1.18;
      capeSegments.forEach((seg, i) => {
        seg.rotation.x = 0.08 + Math.sin(animTime * 13 - i * 1.2) * 0.22;
        seg.rotation.z = 0;
      });
    } else {
      // slide
      capePivot.rotation.x = 0.42;
      capeSegments.forEach((seg, i) => {
        seg.rotation.x = 0.1 + Math.sin(animTime * 12 - i) * 0.12;
        seg.rotation.z = 0;
      });
    }
  }

  function updateAnimation(dt, state) {
    animTime += dt;
    const speedFactor = state.speedFactor || 1;
    const mode = state.mode || 'run';

    podium.visible = mode === 'idle';
    if (podium.visible) {
      boardRingOuter.rotation.z += dt * 0.9;
      boardRingInner.rotation.z -= dt * 1.4;
    }

    shieldAura.visible = Boolean(state.hasShield);
    if (shieldAura.visible) {
      shieldAura.rotation.y += dt * 1.4;
      shieldAura.rotation.x += dt * 0.6;
    }
    mfaRing.visible = Boolean(state.hasMFA);
    if (mfaRing.visible) {
      mfaRing.rotation.z += dt * 2.5;
      mfaRing.rotation.x = Math.sin(animTime * 2) * 0.5;
    }
    patchRing.visible = Boolean(state.hasPatch);
    if (patchRing.visible) {
      patchRing.rotation.z -= dt * 3;
      patchRing.position.y = 0.5 + Math.sin(animTime * 4) * 0.45;
    }

    if (state.invulnerableTimer > 0) {
      rig.visible = Math.floor(state.invulnerableTimer * 18) % 2 === 0;
    } else {
      rig.visible = true;
    }

    const targetRoll = -(state.laneVelocity || 0) * 0.032;
    rig.rotation.z += (targetRoll - rig.rotation.z) * Math.min(1, dt * 14);

    updateCape(mode, speedFactor);

    if (mode === 'idle') {
      // Heroic Power Ranger combat-ready showcase stance!
      const breath = Math.sin(animTime * 2.8);
      const sway = Math.sin(animTime * 1.4);
      rig.position.y = 0.04 + Math.abs(breath) * 0.03;
      rig.rotation.x = 0;
      hips.position.y = 0.94 + breath * 0.02;
      torso.rotation.x = 0.05;
      torso.rotation.y = -0.14 + sway * 0.08;
      headGroup.rotation.y = 0.14 + Math.sin(animTime * 1.2) * 0.18;
      headGroup.rotation.z = sway * 0.04;

      // Weapon arm (right) held out heroically so blade/axe/spear gleams cleanly!
      rightArm.shoulder.rotation.x = -0.58 + breath * 0.06;
      rightArm.shoulder.rotation.z = -0.34;
      rightArm.elbow.rotation.x = -0.78;

      // Off-hand (left) poised ready (or wielding second pulse dagger!)
      leftArm.shoulder.rotation.x = -0.36 - breath * 0.05;
      leftArm.shoulder.rotation.z = 0.3;
      leftArm.elbow.rotation.x = -0.85;

      // Heroic wide Ranger stance
      leftLeg.hipJoint.rotation.x = -0.1;
      leftLeg.hipJoint.rotation.z = 0.12;
      leftLeg.knee.rotation.x = 0.12;
      rightLeg.hipJoint.rotation.x = 0.08;
      rightLeg.hipJoint.rotation.z = -0.12;
      rightLeg.knee.rotation.x = 0.12;
      thrusters.forEach(f => { f.scale.y = 0.5 + Math.sin(animTime * 14) * 0.15; });
      return;
    }

    leftLeg.hipJoint.rotation.z = 0;
    rightLeg.hipJoint.rotation.z = 0;
    headGroup.rotation.z = 0;

    if (mode === 'slide') {
      hips.position.y += (0.42 - hips.position.y) * Math.min(1, dt * 18);
      rig.rotation.x += (-1.08 - rig.rotation.x) * Math.min(1, dt * 18);
      torso.rotation.x = 0.15;
      torso.rotation.y = 0;
      headGroup.rotation.x = 0.65;
      headGroup.rotation.y = 0;
      leftLeg.hipJoint.rotation.x = 0.35;
      leftLeg.knee.rotation.x = 0.1;
      rightLeg.hipJoint.rotation.x = -0.45;
      rightLeg.knee.rotation.x = 1.2;
      leftArm.shoulder.rotation.x = -0.6;
      leftArm.shoulder.rotation.z = 0.5;
      rightArm.shoulder.rotation.x = 0.25;
      rightArm.shoulder.rotation.z = -0.62;
      thrusters.forEach(f => { f.scale.y = 1.45 + Math.random() * 0.4; });
      return;
    }

    rig.rotation.x += (0 - rig.rotation.x) * Math.min(1, dt * 14);
    headGroup.rotation.x += (0 - headGroup.rotation.x) * Math.min(1, dt * 12);
    headGroup.rotation.y = 0;

    if (mode === 'jump') {
      hips.position.y += (1.02 - hips.position.y) * Math.min(1, dt * 12);
      torso.rotation.x = 0.2;
      torso.rotation.y = 0;
      leftLeg.hipJoint.rotation.x = -0.75;
      leftLeg.knee.rotation.x = 1.05;
      rightLeg.hipJoint.rotation.x = 0.35;
      rightLeg.knee.rotation.x = 0.55;
      leftArm.shoulder.rotation.x = -1.15;
      leftArm.shoulder.rotation.z = 0.32;
      leftArm.elbow.rotation.x = -0.5;
      // Raise weapon arm dramatically during superhero leap!
      rightArm.shoulder.rotation.x = -1.65;
      rightArm.shoulder.rotation.z = -0.35;
      rightArm.elbow.rotation.x = -0.4;
      thrusters.forEach(f => { f.scale.y = 1.7 + Math.random() * 0.5; });
      return;
    }

    // Running animation (athletic Ranger sprint holding glowing weapon!)
    const phase = animTime * (10.5 * speedFactor);
    const swing = Math.sin(phase);
    const lift = Math.abs(Math.cos(phase));

    hips.position.y = 0.93 + lift * 0.085;
    torso.rotation.x = 0.18 + Math.sin(phase * 2) * 0.025;
    torso.rotation.y = -swing * 0.14;

    leftLeg.hipJoint.rotation.x = swing * 0.95;
    leftLeg.knee.rotation.x = Math.max(0.08, -Math.cos(phase) * 0.95 + 0.35);

    rightLeg.hipJoint.rotation.x = -swing * 0.95;
    rightLeg.knee.rotation.x = Math.max(0.08, Math.cos(phase) * 0.95 + 0.35);

    leftArm.shoulder.rotation.x = -swing * 0.92;
    leftArm.shoulder.rotation.z = 0.18;
    leftArm.elbow.rotation.x = -0.85 - Math.max(0, swing) * 0.38;

    // Weapon arm pumps slightly more compactly & angled out so weapon gleams clearly while running
    rightArm.shoulder.rotation.x = swing * 0.65 - 0.15;
    rightArm.shoulder.rotation.z = -0.32;
    rightArm.elbow.rotation.x = -0.78 - Math.max(0, -swing) * 0.32;

    thrusters.forEach(f => { f.scale.y = 0.75 + lift * 0.55; });
  }

  return {
    root,
    updateAnimation
  };
}
