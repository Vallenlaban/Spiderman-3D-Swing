import * as THREE from 'three';
import { sound } from './audioSynth';
import { WebAnchor } from '../types/game';

export interface WebProjectile {
  id: number;
  startPos: THREE.Vector3;
  currentPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  normal: THREE.Vector3;
  dir: THREE.Vector3;
  speed: number;
  progress: number;
  distance: number;
  mesh: THREE.Group;
  trailLine: THREE.Line;
  trailGeo: THREE.BufferGeometry;
}

export interface PlacedSpiderWeb {
  id: number;
  group: THREE.Group;
  position: THREE.Vector3;
  normal: THREE.Vector3;
  radius: number;
  lifeTimer: number;
  maxLife: number;
  material: THREE.LineBasicMaterial;
  particles?: THREE.Points;
  anchor: WebAnchor;
}

export class WebShotManager {
  public group: THREE.Group = new THREE.Group();
  private projectiles: WebProjectile[] = [];
  private placedWebs: PlacedSpiderWeb[] = [];
  private nextId: number = 1;
  private maxActiveWebs: number = 28;

  private webSilkMat: THREE.LineBasicMaterial;
  private projectileMat: THREE.MeshBasicMaterial;

  constructor() {
    this.group.name = 'WebShotManagerGroup';

    this.webSilkMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      linewidth: 2,
    });

    this.projectileMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });
  }

  public shootWeb(
    wristPos: THREE.Vector3,
    targetPos: THREE.Vector3,
    surfaceNormal: THREE.Vector3 = new THREE.Vector3(0, 1, 0)
  ): void {
    sound.playWebShot();

    const dir = targetPos.clone().sub(wristPos);
    const distance = dir.length();
    dir.normalize();

    const pGroup = new THREE.Group();
    const coreMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), this.projectileMat);
    pGroup.add(coreMesh);

    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xd6e8ff,
      transparent: true,
      opacity: 0.6,
    });
    const haloMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), haloMat);
    pGroup.add(haloMesh);

    pGroup.position.copy(wristPos);
    this.group.add(pGroup);

    const trailPoints = [wristPos.clone(), wristPos.clone()];
    const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPoints);
    const trailMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
    });
    const trailLine = new THREE.Line(trailGeo, trailMat);
    this.group.add(trailLine);

    const projectile: WebProjectile = {
      id: this.nextId++,
      startPos: wristPos.clone(),
      currentPos: wristPos.clone(),
      targetPos: targetPos.clone(),
      normal: surfaceNormal.clone(),
      dir,
      speed: 190.0, // m/s (fast bullet silk)
      progress: 0,
      distance,
      mesh: pGroup,
      trailLine,
      trailGeo,
    };

    this.projectiles.push(projectile);
  }

  public createSpiderWebNet(
    center: THREE.Vector3,
    normal: THREE.Vector3,
    radius: number = 4.2
  ): PlacedSpiderWeb {
    sound.playWebImpact();

    const webGroup = new THREE.Group();
    webGroup.position.copy(center).addScaledVector(normal, 0.08); // Slight normal offset to prevent z-fighting

    const up = Math.abs(normal.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
    const tangentX = new THREE.Vector3().crossVectors(normal, up).normalize();
    const tangentY = new THREE.Vector3().crossVectors(tangentX, normal).normalize();

    const points: THREE.Vector3[] = [];
    const numSpokes = 12;
    const numRings = 5;

    const spokeEndpoints: THREE.Vector3[][] = [];
    for (let i = 0; i < numSpokes; i++) {
      const angle = (i / numSpokes) * Math.PI * 2;
      const spokePoints: THREE.Vector3[] = [];

      for (let r = 0; r <= numRings; r++) {
        const ringFraction = r / numRings;
        const jitter = 1.0 + Math.sin(i * 3.5 + r * 1.8) * 0.06;
        const currentR = radius * ringFraction * jitter;

        const lx = Math.cos(angle) * currentR;
        const ly = Math.sin(angle) * currentR;

        const worldPt = new THREE.Vector3()
          .addScaledVector(tangentX, lx)
          .addScaledVector(tangentY, ly);
        
        spokePoints.push(worldPt);
      }
      spokeEndpoints.push(spokePoints);

      points.push(spokePoints[0], spokePoints[numRings]);

      const outerAnchor = spokePoints[numRings].clone().add(
        spokePoints[numRings].clone().normalize().multiplyScalar(1.2 + (i % 3) * 0.6)
      );
      points.push(spokePoints[numRings], outerAnchor);
    }

    for (let r = 1; r <= numRings; r++) {
      for (let i = 0; i < numSpokes; i++) {
        const nextI = (i + 1) % numSpokes;
        const p1 = spokeEndpoints[i][r];
        const p2 = spokeEndpoints[nextI][r];

        const mid = p1.clone().add(p2).multiplyScalar(0.5);
        const centerPull = mid.clone().multiplyScalar(0.92); // 8% sag towards center

        points.push(p1, centerPull);
        points.push(centerPull, p2);
      }
    }

    const webGeo = new THREE.BufferGeometry().setFromPoints(points);
    const webMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
    });
    const webLineMesh = new THREE.LineSegments(webGeo, webMat);
    webGroup.add(webLineMesh);

    const hubMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const hubMesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), hubMat);
    webGroup.add(hubMesh);

    const burstCount = 24;
    const burstGeo = new THREE.BufferGeometry();
    const burstPositions = new Float32Array(burstCount * 3);
    for (let b = 0; b < burstCount; b++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * (radius * 0.85);
      const bx = Math.cos(angle) * dist;
      const by = Math.sin(angle) * dist;
      const pt = new THREE.Vector3()
        .addScaledVector(tangentX, bx)
        .addScaledVector(tangentY, by)
        .addScaledVector(normal, Math.random() * 0.2);

      burstPositions[b * 3] = pt.x;
      burstPositions[b * 3 + 1] = pt.y;
      burstPositions[b * 3 + 2] = pt.z;
    }
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPositions, 3));
    const burstMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.35,
      transparent: true,
      opacity: 0.85,
    });
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    webGroup.add(burstPoints);

    webGroup.scale.set(0.1, 0.1, 0.1); // Starts small and expands with organic elasticity
    this.group.add(webGroup);

    if (this.placedWebs.length >= this.maxActiveWebs) {
      const oldest = this.placedWebs.shift()!;
      this.group.remove(oldest.group);
      oldest.material.dispose();
      oldest.group.clear();
    }

    const anchor: WebAnchor = {
      position: center.clone(),
      buildingIndex: -1,
      normal: normal.clone(),
      distance: 0,
      valid: true,
    };

    const placedWeb: PlacedSpiderWeb = {
      id: this.nextId++,
      group: webGroup,
      position: center.clone(),
      normal: normal.clone(),
      radius,
      lifeTimer: 45.0, // lasts 45 seconds
      maxLife: 45.0,
      material: webMat,
      particles: burstPoints,
      anchor,
    };

    this.placedWebs.push(placedWeb);
    return placedWeb;
  }

  public update(delta: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      const step = p.speed * delta;
      p.progress += step;

      if (p.progress >= p.distance) {
        this.createSpiderWebNet(p.targetPos, p.normal, 4.2);

        this.group.remove(p.mesh);
        this.group.remove(p.trailLine);
        p.trailGeo.dispose();
        (p.trailLine.material as THREE.Material).dispose();
        this.projectiles.splice(i, 1);
      } else {
        p.currentPos.copy(p.startPos).addScaledVector(p.dir, p.progress);
        p.mesh.position.copy(p.currentPos);

        const trailPositions = p.trailGeo.getAttribute('position') as THREE.BufferAttribute;
        trailPositions.setXYZ(0, p.startPos.x, p.startPos.y, p.startPos.z);
        trailPositions.setXYZ(1, p.currentPos.x, p.currentPos.y, p.currentPos.z);
        trailPositions.needsUpdate = true;
      }
    }

    for (let i = this.placedWebs.length - 1; i >= 0; i--) {
      const web = this.placedWebs[i];
      web.lifeTimer -= delta;
      const age = web.maxLife - web.lifeTimer;

      if (age < 0.22) {
        const tNorm = age / 0.22;
        const elasticScale = 1.0 + Math.sin(tNorm * Math.PI) * 0.15;
        const currentScale = Math.min(1.0, tNorm * elasticScale);
        web.group.scale.set(currentScale, currentScale, currentScale);
      } else {
        web.group.scale.set(1.0, 1.0, 1.0);
      }

      const shimmer = 0.82 + Math.sin(web.lifeTimer * 6.0) * 0.14;
      const fade = Math.min(1.0, web.lifeTimer / 3.5); // Fade out during last 3.5 seconds
      web.material.opacity = shimmer * fade;

      if (web.lifeTimer <= 0) {
        this.group.remove(web.group);
        web.material.dispose();
        web.group.clear();
        this.placedWebs.splice(i, 1);
      }
    }
  }

  public getPlacedWebs(): PlacedSpiderWeb[] {
    return this.placedWebs;
  }

  public findClosestWeb(origin: THREE.Vector3, aimDir: THREE.Vector3, maxDist: number = 200): PlacedSpiderWeb | null {
    let closestWeb: PlacedSpiderWeb | null = null;
    let closestScore = -Infinity;

    for (const web of this.placedWebs) {
      const toWeb = web.position.clone().sub(origin);
      const dist = toWeb.length();
      if (dist > maxDist || dist < 3.0) continue;

      toWeb.normalize();
      const dot = toWeb.dot(aimDir);
      if (dot > 0.85) {
        const score = dot * 2.0 - (dist / maxDist);
        if (score > closestScore) {
          closestScore = score;
          closestWeb = web;
        }
      }
    }

    return closestWeb;
  }

  public dispose(): void {
    for (const p of this.projectiles) {
      this.group.remove(p.mesh);
      this.group.remove(p.trailLine);
      p.trailGeo.dispose();
      (p.trailLine.material as THREE.Material).dispose();
    }
    this.projectiles = [];

    for (const web of this.placedWebs) {
      this.group.remove(web.group);
      web.material.dispose();
      web.group.clear();
    }
    this.placedWebs = [];
    this.group.clear();
  }
}

