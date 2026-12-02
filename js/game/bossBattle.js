/**
 * bossBattle.js
 * Level 5 Final Cyber Battle – ShadowNet Overlord 3D Boss Entity.
 * Hovers ahead of the player on the Digital Fortress highway and engages
 * the agent in a multi-phase cybersecurity incident-response battle!
 */

import * as THREE from 'three';

export class CyberBoss {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.active = false;
    this.maxHP = 4;
    this.hp = 4;
    this.animTime = 0;
    this.hitFlash = 0;
    this.beam = null;
    this.beamTimer = 0;
    this._buildMesh();
    this.root.visible = false;
    this.scene.add(this.root);
  }

  _buildMesh() {
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.25,
      metalness: 0.85
    });
    const crimsonMat = new THREE.MeshStandardMaterial({
      color: 0xff1744,
      emissive: 0xff1744,
      emissiveIntensity: 1.8,
      roughness: 0.2
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffb300,
      emissive: 0xff8f00,
      emissiveIntensity: 1.1,
      roughness: 0.3,
      metalness: 0.7
    });

    // Armored central dodecahedron hull
    this.core = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 0), obsidianMat);
    this.root.add(this.core);

    // Glowing red cyclops scanner eye
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 16), crimsonMat);
    eye.position.set(0, 0.1, 1.85);
    this.root.add(eye);
    this.eye = eye;

    // Crown horns
    [-1.2, 1.2].forEach(hx => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.0, 6), goldMat);
      horn.position.set(hx, 2.1, 0);
      horn.rotation.z = hx > 0 ? -0.42 : 0.42;
      this.root.add(horn);
    });

    // Rotating orbital firewall shield rings
    this.ringOuter = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.16, 10, 36), crimsonMat);
    this.root.add(this.ringOuter);

    this.ringInner = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.12, 8, 30), goldMat);
    this.ringInner.rotation.x = Math.PI / 2;
    this.root.add(this.ringInner);

    // Twin cyber-wings
    [-3.8, 3.8].forEach(wx => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 1.2), obsidianMat);
      wing.position.set(wx, 0.4, -0.4);
      wing.rotation.z = wx > 0 ? -0.25 : 0.25;
      this.root.add(wing);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 1.28), crimsonMat);
      trim.position.set(wx, 0.4, -0.4);
      trim.rotation.z = wx > 0 ? -0.25 : 0.25;
      this.root.add(trim);
    });

    // Counter-attack cyan laser beam (fires from player to boss when answering correctly!)
    const beamGeo = new THREE.CylinderGeometry(0.24, 0.24, 24, 12);
    beamGeo.rotateX(Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x00f5ff,
      transparent: true,
      opacity: 0.9
    });
    this.beam = new THREE.Mesh(beamGeo, beamMat);
    this.beam.visible = false;
    this.scene.add(this.beam);
  }

  activate(maxHP = 4) {
    this.maxHP = maxHP;
    this.hp = maxHP;
    this.active = true;
    this.root.visible = true;
    this.root.position.set(0, 6.2, -26);
    this.root.scale.setScalar(1);
  }

  deactivate() {
    this.active = false;
    this.root.visible = false;
    this.beam.visible = false;
  }

  takeDamage(playerPos) {
    if (!this.active) return false;
    this.hp = Math.max(0, this.hp - 1);
    this.hitFlash = 0.55;

    // Fire visible counter-exploit beam from player to boss
    this.beam.visible = true;
    this.beamTimer = 0.48;
    this.beam.position.set(playerPos.x * 0.5, 3.4, -12.5);

    if (this.hp <= 0) {
      this.active = false;
      return true; // Defeated!
    }
    return false;
  }

  update(dt) {
    if (this.beamTimer > 0) {
      this.beamTimer -= dt;
      this.beam.material.opacity = Math.max(0, this.beamTimer / 0.48);
      if (this.beamTimer <= 0) this.beam.visible = false;
    }

    if (!this.root.visible) return;
    this.animTime += dt;

    if (!this.active && this.hp <= 0) {
      // Defeat shrink/dissolve
      this.root.scale.multiplyScalar(Math.max(0.01, 1 - dt * 2.5));
      this.root.rotation.y += dt * 8;
      if (this.root.scale.x < 0.06) this.root.visible = false;
      return;
    }

    this.root.position.x = Math.sin(this.animTime * 1.1) * 3.1;
    this.root.position.y = 5.6 + Math.sin(this.animTime * 2.4) * 0.55;
    this.ringOuter.rotation.z += dt * 1.4;
    this.ringOuter.rotation.x = Math.sin(this.animTime) * 0.4;
    this.ringInner.rotation.y -= dt * 2.1;

    if (this.hitFlash > 0) {
      this.hitFlash -= dt;
      const shake = Math.sin(this.hitFlash * 55) * 0.35;
      this.root.position.x += shake;
      this.core.scale.setScalar(1 + Math.sin(this.hitFlash * 25) * 0.08);
    } else {
      this.core.scale.setScalar(1);
    }
  }
}
