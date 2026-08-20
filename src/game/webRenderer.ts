import * as THREE from 'three';

interface DetachedWeb {
  lineMesh: THREE.Line;
  ribbonMesh?: THREE.Mesh;
  geometry: THREE.BufferGeometry;
  ribbonGeo?: THREE.BufferGeometry;
  opacity: number;
  timer: number;
}

export class WebRenderer {
  public group: THREE.Group = new THREE.Group();

  private activeWebGeo: THREE.BufferGeometry;
  private activeWebMat: THREE.LineBasicMaterial;
  private activeWebLine: THREE.Line;

  private ribbonGeo: THREE.BufferGeometry;
  private ribbonMat: THREE.MeshBasicMaterial;
  private ribbonMesh: THREE.Mesh;

  private isWebActive: boolean = false;
  private animTime: number = 0;

  private impactParticles: THREE.Points;
  private impactGeo: THREE.BufferGeometry;
  private impactMat: THREE.PointsMaterial;
  private isImpactVisible: boolean = false;
  private impactPositions: Float32Array;

  private detachedWebs: DetachedWeb[] = [];
  private readonly maxDetached = 8;

  private slingshotLines: THREE.Line[] = [];
  private slingshotGeos: THREE.BufferGeometry[] = [];
  private slingshotPosArrays: Float32Array[] = [];
  private slingshotRibbonMeshes: THREE.Mesh[] = [];
  private slingshotRibbonGeos: THREE.BufferGeometry[] = [];
  private slingshotRibbonPositions: Float32Array[] = [];
  private isSlingshotActive: boolean = false;
  private slingshotImpactGroup: THREE.Group = new THREE.Group();
  private slingshotImpactPoints: THREE.Points[] = [];

  private readonly segmentCount = 24;
  private vertexPositions: Float32Array;
  private ribbonPositions: Float32Array;
  private ribbonIndices: Uint16Array;

  constructor() {
    this.group.name = 'WebRendererGroup';

    this.vertexPositions = new Float32Array((this.segmentCount + 1) * 3);
    this.activeWebGeo = new THREE.BufferGeometry();
    this.activeWebGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(this.vertexPositions, 3)
    );

    this.activeWebMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      linewidth: 3,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
    });

    this.activeWebLine = new THREE.Line(this.activeWebGeo, this.activeWebMat);
    this.activeWebLine.frustumCulled = false;
    this.activeWebLine.visible = false;
    this.group.add(this.activeWebLine);

    const numRibbonVerts = (this.segmentCount + 1) * 2;
    this.ribbonPositions = new Float32Array(numRibbonVerts * 3);
    const numTris = this.segmentCount * 2;
    this.ribbonIndices = new Uint16Array(numTris * 3);

    for (let i = 0; i < this.segmentCount; i++) {
      const v0 = i * 2;
      const v1 = i * 2 + 1;
      const v2 = (i + 1) * 2;
      const v3 = (i + 1) * 2 + 1;

      this.ribbonIndices[i * 6] = v0;
      this.ribbonIndices[i * 6 + 1] = v1;
      this.ribbonIndices[i * 6 + 2] = v2;

      this.ribbonIndices[i * 6 + 3] = v1;
      this.ribbonIndices[i * 6 + 4] = v3;
      this.ribbonIndices[i * 6 + 5] = v2;
    }

    this.ribbonGeo = new THREE.BufferGeometry();
    this.ribbonGeo.setAttribute('position', new THREE.BufferAttribute(this.ribbonPositions, 3));
    this.ribbonGeo.setIndex(new THREE.BufferAttribute(this.ribbonIndices, 1));

    this.ribbonMat = new THREE.MeshBasicMaterial({
      color: 0xf5f8ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });

    this.ribbonMesh = new THREE.Mesh(this.ribbonGeo, this.ribbonMat);
    this.ribbonMesh.frustumCulled = false;
    this.ribbonMesh.visible = false;
    this.group.add(this.ribbonMesh);

    const particleCount = 28;
    this.impactPositions = new Float32Array(particleCount * 3);
    this.impactGeo = new THREE.BufferGeometry();
    this.impactGeo.setAttribute('position', new THREE.BufferAttribute(this.impactPositions, 3));

    this.impactMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.55,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });

    this.impactParticles = new THREE.Points(this.impactGeo, this.impactMat);
    this.impactParticles.frustumCulled = false;
    this.impactParticles.visible = false;
    this.group.add(this.impactParticles);

    for (let k = 0; k < 4; k++) {
      const posArr = new Float32Array((this.segmentCount + 1) * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));

      const mat = new THREE.LineBasicMaterial({
        color: 0xfff0ee,
        linewidth: 3,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });

      const line = new THREE.Line(geo, mat);
      line.frustumCulled = false;
      line.visible = false;
      this.slingshotLines.push(line);
      this.slingshotGeos.push(geo);
      this.slingshotPosArrays.push(posArr);
      this.group.add(line);

      const ribPos = new Float32Array(numRibbonVerts * 3);
      const ribGeo = new THREE.BufferGeometry();
      ribGeo.setAttribute('position', new THREE.BufferAttribute(ribPos, 3));
      ribGeo.setIndex(new THREE.BufferAttribute(this.ribbonIndices, 1));

      const ribMat = new THREE.MeshBasicMaterial({
        color: k % 2 === 0 ? 0xffffff : 0xffeeea,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });

      const ribMesh = new THREE.Mesh(ribGeo, ribMat);
      ribMesh.frustumCulled = false;
      ribMesh.visible = false;
      this.slingshotRibbonMeshes.push(ribMesh);
      this.slingshotRibbonGeos.push(ribGeo);
      this.slingshotRibbonPositions.push(ribPos);
      this.group.add(ribMesh);

      const impGeo = new THREE.BufferGeometry();
      const impPos = new Float32Array(20 * 3);
      impGeo.setAttribute('position', new THREE.BufferAttribute(impPos, 3));
      const impMat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.6,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });
      const impPoints = new THREE.Points(impGeo, impMat);
      impPoints.frustumCulled = false;
      impPoints.visible = false;
      this.slingshotImpactPoints.push(impPoints);
      this.slingshotImpactGroup.add(impPoints);
    }
    this.group.add(this.slingshotImpactGroup);
  }

  public updateActiveWeb(
    wristPos: THREE.Vector3,
    anchorPos: THREE.Vector3,
    tensionFactor: number = 1.0
  ): void {
    this.isWebActive = true;
    this.activeWebLine.visible = true;
    this.ribbonMesh.visible = true;

    const sagAmount = Math.max(0, (1.0 - tensionFactor) * 1.8);
    const vibration = tensionFactor > 0.8 ? Math.sin(this.animTime * 35.0) * 0.04 : 0;

    const webDir = anchorPos.clone().sub(wristPos).normalize();
    const upVec = new THREE.Vector3(0, 1, 0);
    const sideVec = new THREE.Vector3().crossVectors(webDir, upVec).normalize();
    if (sideVec.lengthSq() < 0.01) {
      sideVec.set(1, 0, 0);
    }
    const ribbonHalfWidth = 0.065; // ~13cm thick silk strand for high visibility

    for (let i = 0; i <= this.segmentCount; i++) {
      const t = i / this.segmentCount;
      
      const current = wristPos.clone().lerp(anchorPos, t);
      
      const sag = Math.sin(t * Math.PI) * sagAmount;
      current.y -= sag;

      if (t > 0.1 && t < 0.9) {
        current.x += Math.sin(this.animTime * 20.0 + t * 6.0) * vibration;
        current.z += Math.cos(this.animTime * 20.0 + t * 6.0) * vibration;
      }

      this.vertexPositions[i * 3] = current.x;
      this.vertexPositions[i * 3 + 1] = current.y;
      this.vertexPositions[i * 3 + 2] = current.z;

      const rLeft = current.clone().addScaledVector(sideVec, ribbonHalfWidth);
      const rRight = current.clone().addScaledVector(sideVec, -ribbonHalfWidth);

      const vertIdxLeft = (i * 2) * 3;
      this.ribbonPositions[vertIdxLeft] = rLeft.x;
      this.ribbonPositions[vertIdxLeft + 1] = rLeft.y;
      this.ribbonPositions[vertIdxLeft + 2] = rLeft.z;

      const vertIdxRight = (i * 2 + 1) * 3;
      this.ribbonPositions[vertIdxRight] = rRight.x;
      this.ribbonPositions[vertIdxRight + 1] = rRight.y;
      this.ribbonPositions[vertIdxRight + 2] = rRight.z;
    }

    const posAttr = this.activeWebGeo.getAttribute('position') as THREE.BufferAttribute;
    posAttr.needsUpdate = true;
    this.activeWebGeo.computeBoundingSphere();

    const ribPosAttr = this.ribbonGeo.getAttribute('position') as THREE.BufferAttribute;
    ribPosAttr.needsUpdate = true;
    this.ribbonGeo.computeBoundingSphere();

    this.updateImpactSplatter(anchorPos);
  }

  private updateImpactSplatter(anchorPos: THREE.Vector3): void {
    if (!this.isImpactVisible) {
      this.isImpactVisible = true;
      this.impactParticles.visible = true;

      for (let i = 0; i < 28; i++) {
        const radius = Math.random() * 0.9;
        const angle = Math.random() * Math.PI * 2;
        this.impactPositions[i * 3] = anchorPos.x + Math.cos(angle) * radius;
        this.impactPositions[i * 3 + 1] = anchorPos.y + Math.sin(angle) * radius;
        this.impactPositions[i * 3 + 2] = anchorPos.z + (Math.random() - 0.5) * 0.25;
      }
      const attr = this.impactGeo.getAttribute('position') as THREE.BufferAttribute;
      attr.needsUpdate = true;
    }
  }

  public updateSlingshotWebs(
    leftWrist: THREE.Vector3,
    rightWrist: THREE.Vector3,
    anchors: THREE.Vector3[],
    tensionFactor: number = 1.0
  ): void {
    if (anchors.length < 4) return;
    this.isSlingshotActive = true;

    this.activeWebLine.visible = false;
    this.ribbonMesh.visible = false;

    const wristPairs = [leftWrist, leftWrist, rightWrist, rightWrist];

    for (let k = 0; k < 4; k++) {
      const line = this.slingshotLines[k];
      const ribbon = this.slingshotRibbonMeshes[k];
      const posArr = this.slingshotPosArrays[k];
      const ribPosArr = this.slingshotRibbonPositions[k];
      const geo = this.slingshotGeos[k];
      const ribGeo = this.slingshotRibbonGeos[k];
      const impPoints = this.slingshotImpactPoints[k];

      line.visible = true;
      ribbon.visible = true;
      impPoints.visible = true;

      const wrist = wristPairs[k];
      const anchor = anchors[k];

      const sag = Math.max(0, (1.0 - tensionFactor) * 0.9);
      const vibration = tensionFactor * Math.sin(this.animTime * 45.0 + k * 1.5) * 0.08;

      const webDir = anchor.clone().sub(wrist).normalize();
      const upVec = new THREE.Vector3(0, 1, 0);
      const sideVec = new THREE.Vector3().crossVectors(webDir, upVec).normalize();
      if (sideVec.lengthSq() < 0.01) sideVec.set(1, 0, 0);
      const halfW = 0.08; // High visibility 16cm thick elastic web cable

      for (let i = 0; i <= this.segmentCount; i++) {
        const t = i / this.segmentCount;
        const current = wrist.clone().lerp(anchor, t);

        const curveSag = Math.sin(t * Math.PI) * sag;
        current.y -= curveSag;

        if (t > 0.05 && t < 0.95) {
          current.x += sideVec.x * vibration * Math.sin(t * Math.PI);
          current.z += sideVec.z * vibration * Math.sin(t * Math.PI);
        }

        posArr[i * 3] = current.x;
        posArr[i * 3 + 1] = current.y;
        posArr[i * 3 + 2] = current.z;

        const rLeft = current.clone().addScaledVector(sideVec, halfW);
        const rRight = current.clone().addScaledVector(sideVec, -halfW);

        const vLeft = (i * 2) * 3;
        ribPosArr[vLeft] = rLeft.x;
        ribPosArr[vLeft + 1] = rLeft.y;
        ribPosArr[vLeft + 2] = rLeft.z;

        const vRight = (i * 2 + 1) * 3;
        ribPosArr[vRight] = rRight.x;
        ribPosArr[vRight + 1] = rRight.y;
        ribPosArr[vRight + 2] = rRight.z;
      }

      (geo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      (ribGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      geo.computeBoundingSphere();
      ribGeo.computeBoundingSphere();

      const impGeo = impPoints.geometry;
      const impPos = impGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let j = 0; j < 20; j++) {
        const ang = (j / 20) * Math.PI * 2;
        const r = 0.45 + (j % 3) * 0.2;
        impPos.setXYZ(j, anchor.x + Math.cos(ang) * r, anchor.y + Math.sin(ang) * r, anchor.z + (Math.random() - 0.5) * 0.2);
      }
      impPos.needsUpdate = true;
    }
  }

  public releaseSlingshotWebs(
    leftWrist: THREE.Vector3,
    rightWrist: THREE.Vector3,
    anchors: THREE.Vector3[]
  ): void {
    if (!this.isSlingshotActive) return;
    this.hideSlingshotWebs();

    const wristPairs = [leftWrist, leftWrist, rightWrist, rightWrist];
    for (let k = 0; k < Math.min(4, anchors.length); k++) {
      this.releaseActiveWeb(wristPairs[k], anchors[k]);
    }
  }

  public hideSlingshotWebs(): void {
    this.isSlingshotActive = false;
    for (let k = 0; k < 4; k++) {
      if (this.slingshotLines[k]) this.slingshotLines[k].visible = false;
      if (this.slingshotRibbonMeshes[k]) this.slingshotRibbonMeshes[k].visible = false;
      if (this.slingshotImpactPoints[k]) this.slingshotImpactPoints[k].visible = false;
    }
  }

  public releaseActiveWeb(wristPos: THREE.Vector3, anchorPos: THREE.Vector3): void {
    if (!this.isWebActive) return;

    this.isWebActive = false;
    this.activeWebLine.visible = false;
    this.ribbonMesh.visible = false;
    this.isImpactVisible = false;
    this.impactParticles.visible = false;

    if (this.detachedWebs.length >= this.maxDetached) {
      const oldest = this.detachedWebs.shift()!;
      this.group.remove(oldest.lineMesh);
      oldest.geometry.dispose();
      (oldest.lineMesh.material as THREE.Material).dispose();
      if (oldest.ribbonMesh && oldest.ribbonGeo) {
        this.group.remove(oldest.ribbonMesh);
        oldest.ribbonGeo.dispose();
        (oldest.ribbonMesh.material as THREE.Material).dispose();
      }
    }

    const detachedGeo = new THREE.BufferGeometry().setFromPoints([wristPos, anchorPos]);
    const detachedMat = new THREE.LineBasicMaterial({
      color: 0xddeeff,
      transparent: true,
      opacity: 0.85,
    });

    const detachedMesh = new THREE.Line(detachedGeo, detachedMat);
    detachedMesh.frustumCulled = false;
    this.group.add(detachedMesh);

    this.detachedWebs.push({
      lineMesh: detachedMesh,
      geometry: detachedGeo,
      opacity: 0.85,
      timer: 0.45,
    });
  }

  public update(delta: number): void {
    this.animTime += delta;

    for (let i = this.detachedWebs.length - 1; i >= 0; i--) {
      const web = this.detachedWebs[i];
      web.timer -= delta;
      web.opacity = Math.max(0, web.timer / 0.45);
      (web.lineMesh.material as THREE.LineBasicMaterial).opacity = web.opacity;

      web.lineMesh.position.y -= delta * 4.0;

      if (web.timer <= 0) {
        this.group.remove(web.lineMesh);
        web.geometry.dispose();
        (web.lineMesh.material as THREE.Material).dispose();
        if (web.ribbonMesh && web.ribbonGeo) {
          this.group.remove(web.ribbonMesh);
          web.ribbonGeo.dispose();
          (web.ribbonMesh.material as THREE.Material).dispose();
        }
        this.detachedWebs.splice(i, 1);
      }
    }
  }

  public dispose(): void {
    this.activeWebGeo.dispose();
    this.activeWebMat.dispose();
    this.ribbonGeo.dispose();
    this.ribbonMat.dispose();
    this.impactGeo.dispose();
    this.impactMat.dispose();

    this.detachedWebs.forEach((web) => {
      this.group.remove(web.lineMesh);
      web.geometry.dispose();
      (web.lineMesh.material as THREE.Material).dispose();
      if (web.ribbonMesh && web.ribbonGeo) {
        this.group.remove(web.ribbonMesh);
        web.ribbonGeo.dispose();
        (web.ribbonMesh.material as THREE.Material).dispose();
      }
    });
    this.detachedWebs = [];
  }
}

