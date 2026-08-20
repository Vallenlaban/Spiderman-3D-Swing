import * as THREE from 'three';
import { TimeOfDay, WebAnchor } from '../types/game';

export class VisualEffects {
  public group: THREE.Group = new THREE.Group();
  public scene: THREE.Scene | null = null;
  private dirLight: THREE.DirectionalLight | null = null;
  private hemiLight: THREE.HemisphereLight | null = null;
  private ambientLight: THREE.AmbientLight | null = null;

  private skyDome: THREE.Mesh | null = null;
  private skyMat: THREE.MeshBasicMaterial | null = null;
  private sunCoronaMesh: THREE.Mesh | null = null;
  private sunAnamorphicMesh: THREE.Mesh | null = null;
  private sunHaloRings: THREE.Mesh[] = [];
  private cloudGroup: THREE.Group = new THREE.Group();
  private cloudMat: THREE.MeshStandardMaterial | null = null;

  private godRaysGroup: THREE.Group = new THREE.Group();
  private godRayMaterials: THREE.MeshBasicMaterial[] = [];

  private sparklesGroup: THREE.Group = new THREE.Group();
  private sparklesData: Array<{
    mesh: THREE.Mesh;
    offset: THREE.Vector3;
    speed: number;
    phase: number;
  }> = [];

  private leavesGroup: THREE.Group = new THREE.Group();
  private floatingLeaves: Array<{
    mesh: THREE.Mesh;
    offset: THREE.Vector3;
    rotSpeed: THREE.Vector3;
    phase: number;
  }> = [];

  private speedLinesGroup: THREE.Group = new THREE.Group();
  private speedLines: THREE.Line[] = [];
  private readonly numSpeedLines = 36;

  private reticleMesh: THREE.Group = new THREE.Group();

  private dynamicVfxGroup: THREE.Group = new THREE.Group();
  private activeShockwaves: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    life: number;
    maxLife: number;
    maxScale: number;
  }> = [];
  private activeParticles: Array<{
    points: THREE.Points;
    mat: THREE.PointsMaterial;
    velocities: THREE.Vector3[];
    positions: Float32Array;
    life: number;
    maxLife: number;
  }> = [];

  constructor(scene?: THREE.Scene) {
    if (scene) {
      this.scene = scene;
      this.initSceneLighting(scene);
      this.initSkyDome(scene);
      this.initGodRays(scene);
      this.initSparkles(scene);
      this.initFloatingLeaves(scene);
    }
    this.initSpeedLines();
    this.initTargetReticle();
    this.group.add(this.dynamicVfxGroup);
  }

  private initSceneLighting(scene: THREE.Scene): void {
    this.ambientLight = new THREE.AmbientLight(0xffeedd, 0.45);
    scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xffb896, 0x3d2b24, 0.95);
    scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xffa24b, 2.6);
    this.dirLight.position.set(380, 180, 280);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.camera.near = 10;
    this.dirLight.shadow.camera.far = 750;
    this.dirLight.shadow.camera.left = -220;
    this.dirLight.shadow.camera.right = 220;
    this.dirLight.shadow.camera.top = 220;
    this.dirLight.shadow.camera.bottom = -220;
    this.dirLight.shadow.bias = -0.0002;
    this.dirLight.shadow.radius = 2;
    scene.add(this.dirLight);

    this.setTimeOfDay('manhattan_sunset');
  }

  private initSkyDome(scene: THREE.Scene): void {
    const skyGeo = new THREE.SphereGeometry(650, 32, 24);
    skyGeo.scale(-1, 1, 1);

    this.skyMat = new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.skyDome = new THREE.Mesh(skyGeo, this.skyMat);
    scene.add(this.skyDome);

    const coronaGeo = new THREE.PlaneGeometry(55, 55);
    const coronaCanvas = document.createElement('canvas');
    coronaCanvas.width = 256;
    coronaCanvas.height = 256;
    const cCtx = coronaCanvas.getContext('2d')!;
    const cGrad = cCtx.createRadialGradient(128, 128, 12, 128, 128, 128);
    cGrad.addColorStop(0.0, 'rgba(255, 248, 235, 0.75)');
    cGrad.addColorStop(0.25, 'rgba(255, 205, 140, 0.35)');
    cGrad.addColorStop(0.65, 'rgba(255, 150, 80, 0.10)');
    cGrad.addColorStop(1.0, 'rgba(255, 120, 50, 0.0)');
    cCtx.fillStyle = cGrad;
    cCtx.fillRect(0, 0, 256, 256);

    const coronaTex = new THREE.CanvasTexture(coronaCanvas);
    const coronaMat = new THREE.MeshBasicMaterial({
      map: coronaTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      opacity: 0.8,
    });
    this.sunCoronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
    this.sunCoronaMesh.position.set(380, 180, 280);
    this.sunCoronaMesh.lookAt(0, 0, 0);
    scene.add(this.sunCoronaMesh);

    const streakCanvas = document.createElement('canvas');
    streakCanvas.width = 256;
    streakCanvas.height = 32;
    const sCtx = streakCanvas.getContext('2d')!;
    const sGrad = sCtx.createLinearGradient(0, 16, 256, 16);
    sGrad.addColorStop(0.0, 'rgba(255, 170, 90, 0.0)');
    sGrad.addColorStop(0.35, 'rgba(255, 200, 120, 0.08)');
    sGrad.addColorStop(0.5, 'rgba(255, 240, 200, 0.22)');
    sGrad.addColorStop(0.65, 'rgba(255, 200, 120, 0.08)');
    sGrad.addColorStop(1.0, 'rgba(255, 170, 90, 0.0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 32);

    const streakTex = new THREE.CanvasTexture(streakCanvas);
    const streakMat = new THREE.MeshBasicMaterial({
      map: streakTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      opacity: 0.5,
    });
    this.sunAnamorphicMesh = new THREE.Mesh(new THREE.PlaneGeometry(110, 12), streakMat);
    this.sunAnamorphicMesh.position.set(380, 180, 280);
    this.sunAnamorphicMesh.lookAt(0, 0, 0);
    scene.add(this.sunAnamorphicMesh);

    this.cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffaa82,
      roughness: 0.9,
      metalness: 0.0,
      transparent: true,
      opacity: 0.75,
      flatShading: true,
    });

    for (let i = 0; i < 22; i++) {
      const puffGroup = new THREE.Group();
      const numPuffs = 4 + Math.floor(Math.random() * 5);
      for (let p = 0; p < numPuffs; p++) {
        const puffGeo = new THREE.DodecahedronGeometry(18 + Math.random() * 16, 1);
        const puff = new THREE.Mesh(puffGeo, this.cloudMat);
        puff.position.set(
          (p - numPuffs / 2) * 18 + (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 18
        );
        puff.scale.set(1.4, 0.7, 1.2);
        puffGroup.add(puff);
      }
      const angle = (i / 22) * Math.PI * 2;
      const radius = 280 + Math.random() * 180;
      puffGroup.position.set(
        Math.cos(angle) * radius,
        220 + Math.random() * 60,
        Math.sin(angle) * radius
      );
      this.cloudGroup.add(puffGroup);
    }
    scene.add(this.cloudGroup);
  }

  private initGodRays(scene: THREE.Scene): void {
    const numRays = 6;
    for (let i = 0; i < numRays; i++) {
      const rayLength = 550;
      const rayGeo = new THREE.ConeGeometry(24 + i * 5, rayLength, 16, 1, true);
      rayGeo.translate(0, -rayLength / 2, 0);
      rayGeo.rotateX(-Math.PI / 2);

      const rayMat = new THREE.MeshBasicMaterial({
        color: 0xffb35a,
        transparent: true,
        opacity: 0.03,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const rayMesh = new THREE.Mesh(rayGeo, rayMat);
      rayMesh.position.set(380, 180, 280);
      
      const target = new THREE.Vector3(
        (i - numRays / 2) * 60 + (Math.random() - 0.5) * 40,
        Math.random() * 30,
        (i % 3 - 1) * 80 + (Math.random() - 0.5) * 50
      );
      rayMesh.lookAt(target);

      this.godRayMaterials.push(rayMat);
      this.godRaysGroup.add(rayMesh);
    }
    scene.add(this.godRaysGroup);
  }

  private initSparkles(scene: THREE.Scene): void {
    const sparkleGeo = new THREE.SphereGeometry(0.12, 6, 6);
    const sparkleMat = new THREE.MeshBasicMaterial({
      color: 0xffe6a8,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });

    for (let i = 0; i < 75; i++) {
      const mesh = new THREE.Mesh(sparkleGeo, sparkleMat);
      const offset = new THREE.Vector3(
        (Math.random() - 0.5) * 60,
        (Math.random() - 0.5) * 35,
        (Math.random() - 0.5) * 60
      );
      mesh.position.copy(offset);
      this.sparklesGroup.add(mesh);
      this.sparklesData.push({
        mesh,
        offset,
        speed: 0.5 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
      });
    }
    scene.add(this.sparklesGroup);
  }

  private initFloatingLeaves(scene: THREE.Scene): void {
    const leafGeo = new THREE.PlaneGeometry(0.35, 0.28);
    const leafColors = [0xd65a1e, 0xe88d22, 0xb83a12, 0xf5ad38, 0x9e2b0e];

    for (let i = 0; i < 90; i++) {
      const col = leafColors[i % leafColors.length];
      const mat = new THREE.MeshBasicMaterial({
        color: col,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(leafGeo, mat);
      
      const offset = new THREE.Vector3(
        (Math.random() - 0.5) * 90,
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 90
      );
      mesh.position.copy(offset);
      mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );

      this.leavesGroup.add(mesh);
      this.floatingLeaves.push({
        mesh,
        offset,
        rotSpeed: new THREE.Vector3(
          1.5 + Math.random() * 2.5,
          2.0 + Math.random() * 3.0,
          1.0 + Math.random() * 2.0
        ),
        phase: Math.random() * Math.PI * 2,
      });
    }

    scene.add(this.leavesGroup);
  }

  private initSpeedLines(): void {
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.0,
      linewidth: 1.5,
    });

    for (let i = 0; i < this.numSpeedLines; i++) {
      const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -4 - Math.random() * 6)];
      const geom = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geom, lineMat.clone());
      this.speedLines.push(line);
      this.speedLinesGroup.add(line);
    }
    this.group.add(this.speedLinesGroup);
  }

  private initTargetReticle(): void {
    const ringGeo = new THREE.RingGeometry(1.6, 1.9, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xd6182e, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    this.reticleMesh.add(ring);

    const dotGeo = new THREE.CircleGeometry(0.35, 16);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xff3344, side: THREE.DoubleSide });
    const dot = new THREE.Mesh(dotGeo, dotMat);
    this.reticleMesh.add(dot);

    this.reticleMesh.visible = false;
    this.group.add(this.reticleMesh);
  }

  public applyTimeOfDay(
    time: TimeOfDay,
    scene?: THREE.Scene,
    dirLight?: THREE.DirectionalLight,
    hemiLight?: THREE.HemisphereLight
  ): void {
    const sc = scene || this.scene;
    const dl = dirLight || this.dirLight;
    const hl = hemiLight || this.hemiLight;

    if (!sc) return;

    this.updateSkyDomeGradient(time);

    switch (time) {
      case 'manhattan_day':
      case 'miami_noon':
        sc.background = new THREE.Color(0x82b2d6); // NYC Natural Sky Blue
        sc.fog = new THREE.FogExp2(0x9bc0db, 0.0016);
        if (dl) {
          dl.color.setHex(0xfffae8);
          dl.intensity = 1.35;
          dl.position.set(160, 320, 160);
        }
        if (hl) {
          hl.color.setHex(0xddeeff);
          hl.groundColor.setHex(0x5a5448);
          hl.intensity = 0.70;
        }
        if (this.ambientLight) {
          this.ambientLight.color.setHex(0xffffff);
          this.ambientLight.intensity = 0.35;
        }
        if (this.cloudMat) {
          this.cloudMat.color.setHex(0xffffff);
          this.cloudMat.opacity = 0.7;
        }
        if (this.sunCoronaMesh) {
          this.sunCoronaMesh.position.set(240, 360, 240);
          this.sunCoronaMesh.lookAt(0, 0, 0);
          this.sunCoronaMesh.visible = true;
        }
        if (this.sunAnamorphicMesh) {
          this.sunAnamorphicMesh.position.set(240, 360, 240);
          this.sunAnamorphicMesh.lookAt(0, 0, 0);
          this.sunAnamorphicMesh.visible = true;
        }
        this.godRaysGroup.visible = true;
        this.godRayMaterials.forEach(m => {
          m.color.setHex(0xfffae0);
          m.opacity = 0.025;
        });
        this.sparklesGroup.visible = true;
        break;

      case 'manhattan_sunset':
      case 'vice_sunset':
      case 'golden_dusk':
        sc.background = new THREE.Color(0xd26f55);
        sc.fog = new THREE.FogExp2(0xd06c52, 0.0014);
        if (dl) {
          dl.color.setHex(0xff9948);
          dl.intensity = 1.45;
          dl.position.set(280, 140, 200);
        }
        if (hl) {
          hl.color.setHex(0xffa28a);
          hl.groundColor.setHex(0x3e2018);
          hl.intensity = 0.85;
        }
        if (this.ambientLight) {
          this.ambientLight.color.setHex(0xffab8c);
          this.ambientLight.intensity = 0.40;
        }
        if (this.cloudMat) {
          this.cloudMat.color.setHex(0xffa682);
          this.cloudMat.opacity = 0.80;
        }
        if (this.sunCoronaMesh) {
          this.sunCoronaMesh.position.set(380, 180, 280);
          this.sunCoronaMesh.lookAt(0, 0, 0);
          this.sunCoronaMesh.visible = true;
        }
        if (this.sunAnamorphicMesh) {
          this.sunAnamorphicMesh.position.set(380, 180, 280);
          this.sunAnamorphicMesh.lookAt(0, 0, 0);
          this.sunAnamorphicMesh.visible = true;
        }
        this.godRaysGroup.visible = true;
        this.godRayMaterials.forEach(m => {
          m.color.setHex(0xffb35a);
          m.opacity = 0.035;
        });
        this.sparklesGroup.visible = true;
        break;

      case 'manhattan_night':
      case 'neon_night':
        sc.background = new THREE.Color(0x0a101d); // Midnight Manhattan Sky
        sc.fog = new THREE.FogExp2(0x0d1422, 0.0024);
        if (dl) {
          dl.color.setHex(0x769ecc);
          dl.intensity = 0.65;
          dl.position.set(90, 240, 70);
        }
        if (hl) {
          hl.color.setHex(0x26426a);
          hl.groundColor.setHex(0x0c0f14);
          hl.intensity = 0.45;
        }
        if (this.ambientLight) {
          this.ambientLight.color.setHex(0x324b70);
          this.ambientLight.intensity = 0.35;
        }
        if (this.cloudMat) {
          this.cloudMat.color.setHex(0x202838);
          this.cloudMat.opacity = 0.5;
        }
        if (this.sunCoronaMesh) {
          this.sunCoronaMesh.visible = false;
        }
        if (this.sunAnamorphicMesh) {
          this.sunAnamorphicMesh.visible = false;
        }
        this.godRaysGroup.visible = false;
        this.sparklesGroup.visible = false;
        break;

      case 'manhattan_overcast':
        sc.background = new THREE.Color(0x606a78); // Moody Manhattan Overcast
        sc.fog = new THREE.FogExp2(0x5c6570, 0.0028);
        if (dl) {
          dl.color.setHex(0xd0d8e2);
          dl.intensity = 1.0;
          dl.position.set(70, 260, 50);
        }
        if (hl) {
          hl.color.setHex(0x8a96a3);
          hl.groundColor.setHex(0x383e45);
          hl.intensity = 0.65;
        }
        if (this.ambientLight) {
          this.ambientLight.color.setHex(0x9aa6b3);
          this.ambientLight.intensity = 0.45;
        }
        if (this.cloudMat) {
          this.cloudMat.color.setHex(0x8894a0);
          this.cloudMat.opacity = 0.9;
        }
        if (this.sunCoronaMesh) {
          this.sunCoronaMesh.visible = false;
        }
        if (this.sunAnamorphicMesh) {
          this.sunAnamorphicMesh.visible = false;
        }
        this.godRaysGroup.visible = false;
        this.sparklesGroup.visible = false;
        break;
    }
  }

  private updateSkyDomeGradient(time: TimeOfDay): void {
    if (!this.skyMat) return;

    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 512;
    skyCanvas.height = 512;
    const ctx = skyCanvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, 512);

    if (time === 'manhattan_sunset' || time === 'vice_sunset' || time === 'golden_dusk') {
      grad.addColorStop(0.0, '#6a3250'); // Dusky violet top
      grad.addColorStop(0.2, '#9c4664'); // Rose mauve
      grad.addColorStop(0.42, '#d45d52'); // Warm coral
      grad.addColorStop(0.68, '#f57f3d'); // Vibrant sunset orange
      grad.addColorStop(0.86, '#ffaa4c'); // Golden peach horizon
      grad.addColorStop(1.0, '#ffcc7e'); // Ground atmospheric glow
    } else if (time === 'manhattan_night' || time === 'neon_night') {
      grad.addColorStop(0.0, '#030508');
      grad.addColorStop(0.5, '#091322');
      grad.addColorStop(0.85, '#121f38');
      grad.addColorStop(1.0, '#1c263e');
    } else if (time === 'manhattan_overcast') {
      grad.addColorStop(0.0, '#363d47');
      grad.addColorStop(0.5, '#5b6573');
      grad.addColorStop(0.85, '#8c97a6');
      grad.addColorStop(1.0, '#b4bcc8');
    } else {
      grad.addColorStop(0.0, '#1a4675');
      grad.addColorStop(0.35, '#3b78ab');
      grad.addColorStop(0.7, '#79b8e2');
      grad.addColorStop(0.92, '#d0e6f7');
      grad.addColorStop(1.0, '#bcd8f0');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const skyTex = new THREE.CanvasTexture(skyCanvas);
    this.skyMat.map = skyTex;
    this.skyMat.needsUpdate = true;
  }

  public setTimeOfDay(time: TimeOfDay): void {
    this.applyTimeOfDay(time);
  }

  public updateSpeedLines(
    cameraOrPos: THREE.Camera | THREE.Vector3,
    speedKmh: number,
    _delta?: number,
    enabled: boolean = true
  ): void {
    if (!enabled || speedKmh < 35) {
      this.speedLinesGroup.visible = false;
      return;
    }

    this.speedLinesGroup.visible = true;

    if ('position' in cameraOrPos) {
      const pos = cameraOrPos.position;
      this.speedLinesGroup.position.copy(pos);
    }

    const opacity = Math.min(0.65, (speedKmh - 35) / 100);

    this.speedLines.forEach((line, i) => {
      const mat = line.material as THREE.LineBasicMaterial;
      mat.opacity = opacity;

      const angle = (i / this.numSpeedLines) * Math.PI * 2;
      const radius = 2.5 + (i % 3) * 1.8;

      line.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        -10 - (i % 5) * 3
      );
    });
  }

  public updateTargetReticle(
    targetAnchor: WebAnchor | null,
    camera?: THREE.Camera,
    _delta?: number
  ): void {
    if (!targetAnchor || !targetAnchor.valid) {
      this.reticleMesh.visible = false;
      return;
    }

    this.reticleMesh.visible = true;
    this.reticleMesh.position.copy(targetAnchor.position);

    if (camera) {
      this.reticleMesh.lookAt(camera.position);
    }
  }

  public triggerHeroLandingShockwave(
    position: THREE.Vector3,
    normal: THREE.Vector3 = new THREE.Vector3(0, 1, 0),
    impactSpeed: number = 40
  ): void {
    const intensity = Math.min(2.0, Math.max(0.6, impactSpeed / 35));
    const maxRadius = 5.2 * intensity;

    const ringGeo = new THREE.RingGeometry(0.2, 0.7, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.copy(position).addScaledVector(normal, 0.08);

    if (Math.abs(normal.y) < 0.99) {
      ringMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    } else {
      ringMesh.rotation.x = Math.PI / 2;
    }

    this.dynamicVfxGroup.add(ringMesh);
    this.activeShockwaves.push({
      mesh: ringMesh,
      mat: ringMat,
      life: 0.45,
      maxLife: 0.45,
      maxScale: maxRadius,
    });

    const haloGeo = new THREE.RingGeometry(0.1, 0.4, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x99ddff,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.copy(position).addScaledVector(normal, 0.1);
    if (Math.abs(normal.y) < 0.99) {
      haloMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    } else {
      haloMesh.rotation.x = Math.PI / 2;
    }
    this.dynamicVfxGroup.add(haloMesh);
    this.activeShockwaves.push({
      mesh: haloMesh,
      mat: haloMat,
      life: 0.35,
      maxLife: 0.35,
      maxScale: maxRadius * 0.75,
    });

    const numDust = 38;
    const dustPositions = new Float32Array(numDust * 3);
    const velocities: THREE.Vector3[] = [];

    const up = Math.abs(normal.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
    const tangentX = new THREE.Vector3().crossVectors(normal, up).normalize();
    const tangentY = new THREE.Vector3().crossVectors(tangentX, normal).normalize();

    for (let i = 0; i < numDust; i++) {
      dustPositions[i * 3] = position.x + (Math.random() - 0.5) * 0.4;
      dustPositions[i * 3 + 1] = position.y + 0.12;
      dustPositions[i * 3 + 2] = position.z + (Math.random() - 0.5) * 0.4;

      const angle = (i / numDust) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const speed = (5.0 + Math.random() * 9.0) * intensity;
      const outward = new THREE.Vector3()
        .addScaledVector(tangentX, Math.cos(angle) * speed)
        .addScaledVector(tangentY, Math.sin(angle) * speed)
        .addScaledVector(normal, 1.2 + Math.random() * 3.2);

      velocities.push(outward);
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xebf2f8,
      size: 0.55,
      transparent: true,
      opacity: 0.9,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    this.dynamicVfxGroup.add(dustPoints);

    this.activeParticles.push({
      points: dustPoints,
      mat: dustMat,
      velocities,
      positions: dustPositions,
      life: 0.55,
      maxLife: 0.55,
    });
  }

  public triggerPointLaunchBurst(
    position: THREE.Vector3,
    direction: THREE.Vector3 = new THREE.Vector3(0, 1, 0)
  ): void {
    const ringGeo = new THREE.RingGeometry(0.3, 0.8, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x44ddff,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.copy(position);
    ringMesh.lookAt(position.clone().add(direction));

    this.dynamicVfxGroup.add(ringMesh);
    this.activeShockwaves.push({
      mesh: ringMesh,
      mat: ringMat,
      life: 0.3,
      maxLife: 0.3,
      maxScale: 3.2,
    });
  }

  public triggerSlingshotBurst(
    position: THREE.Vector3,
    direction: THREE.Vector3
  ): void {
    const dir = direction.clone().normalize();

    const ringGeo1 = new THREE.RingGeometry(0.6, 1.8, 32);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1.0,
      side: THREE.DoubleSide,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.position.copy(position);
    ring1.lookAt(position.clone().add(dir));
    this.dynamicVfxGroup.add(ring1);
    this.activeShockwaves.push({
      mesh: ring1,
      mat: ringMat1,
      life: 0.5,
      maxLife: 0.5,
      maxScale: 9.5,
    });

    const ringGeo2 = new THREE.RingGeometry(1.2, 2.6, 32);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.position.copy(position).addScaledVector(dir, 2.0);
    ring2.lookAt(position.clone().add(dir));
    this.dynamicVfxGroup.add(ring2);
    this.activeShockwaves.push({
      mesh: ring2,
      mat: ringMat2,
      life: 0.6,
      maxLife: 0.6,
      maxScale: 12.0,
    });

    const ringGeo3 = new THREE.RingGeometry(0.4, 1.2, 24);
    const ringMat3 = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const ring3 = new THREE.Mesh(ringGeo3, ringMat3);
    ring3.position.copy(position).addScaledVector(dir, -1.0);
    ring3.lookAt(position.clone().add(dir));
    this.dynamicVfxGroup.add(ring3);
    this.activeShockwaves.push({
      mesh: ring3,
      mat: ringMat3,
      life: 0.4,
      maxLife: 0.4,
      maxScale: 6.5,
    });

    const pCount = 55;
    const positions = new Float32Array(pCount * 3);
    const velocities: THREE.Vector3[] = [];

    const perpU = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
    if (perpU.lengthSq() < 0.01) perpU.set(1, 0, 0);
    const perpV = dir.clone().cross(perpU).normalize();

    for (let i = 0; i < pCount; i++) {
      positions[i * 3] = position.x;
      positions[i * 3 + 1] = position.y;
      positions[i * 3 + 2] = position.z;

      const angle = Math.random() * Math.PI * 2;
      const radialSpeed = 8.0 + Math.random() * 18.0;
      const forwardSpeed = 22.0 + Math.random() * 35.0;

      const vel = dir.clone().multiplyScalar(forwardSpeed)
        .addScaledVector(perpU, Math.cos(angle) * radialSpeed)
        .addScaledVector(perpV, Math.sin(angle) * radialSpeed);

      velocities.push(vel);
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xf0f9ff,
      size: 0.65,
      transparent: true,
      opacity: 0.95,
    });
    const points = new THREE.Points(pGeo, pMat);
    this.dynamicVfxGroup.add(points);

    this.activeParticles.push({
      points,
      mat: pMat,
      velocities,
      positions,
      life: 0.65,
      maxLife: 0.65,
    });
  }

  public update(delta: number, playerPos?: THREE.Vector3): void {
    if (playerPos) {
      const timeSec = Date.now() * 0.001;
      const windX = Math.cos(timeSec) * 3.5;
      const windZ = Math.sin(timeSec * 0.8) * 2.0;

      for (let i = 0; i < this.floatingLeaves.length; i++) {
        const leaf = this.floatingLeaves[i];
        leaf.phase += delta * 2.5;

        leaf.mesh.rotation.x += leaf.rotSpeed.x * delta;
        leaf.mesh.rotation.y += leaf.rotSpeed.y * delta;
        leaf.mesh.rotation.z += leaf.rotSpeed.z * delta;

        leaf.offset.x += (windX + Math.sin(leaf.phase) * 1.5) * delta;
        leaf.offset.y -= (1.8 + Math.cos(leaf.phase * 0.8) * 0.8) * delta;
        leaf.offset.z += (windZ + Math.cos(leaf.phase) * 1.5) * delta;

        const rangeX = 45;
        const rangeY = 25;
        const rangeZ = 45;

        if (leaf.offset.x > rangeX) leaf.offset.x -= rangeX * 2;
        if (leaf.offset.x < -rangeX) leaf.offset.x += rangeX * 2;
        if (leaf.offset.y < -rangeY) leaf.offset.y += rangeY * 2;
        if (leaf.offset.y > rangeY) leaf.offset.y -= rangeY * 2;
        if (leaf.offset.z > rangeZ) leaf.offset.z -= rangeZ * 2;
        if (leaf.offset.z < -rangeZ) leaf.offset.z += rangeZ * 2;

        leaf.mesh.position.set(
          playerPos.x + leaf.offset.x,
          playerPos.y + leaf.offset.y + 10,
          playerPos.z + leaf.offset.z
        );
      }

      if (this.sparklesGroup.visible) {
        for (let i = 0; i < this.sparklesData.length; i++) {
          const sp = this.sparklesData[i];
          sp.phase += delta * sp.speed;
          const sx = sp.offset.x + Math.sin(sp.phase) * 2.0;
          const sy = sp.offset.y + Math.cos(sp.phase * 1.2) * 1.5;
          const sz = sp.offset.z + Math.sin(sp.phase * 0.7) * 2.0;

          sp.mesh.position.set(
            playerPos.x + sx,
            playerPos.y + sy + 6,
            playerPos.z + sz
          );
          const scale = 0.8 + Math.sin(sp.phase * 2.0) * 0.4;
          sp.mesh.scale.set(scale, scale, scale);
        }
      }

      if (this.godRaysGroup.visible) {
        const pulse = 1.0 + Math.sin(timeSec * 0.5) * 0.08;
        this.godRaysGroup.scale.set(pulse, 1.0, pulse);
      }
    }

    for (let i = this.activeShockwaves.length - 1; i >= 0; i--) {
      const sw = this.activeShockwaves[i];
      sw.life -= delta;

      if (sw.life <= 0) {
        this.dynamicVfxGroup.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        sw.mat.dispose();
        this.activeShockwaves.splice(i, 1);
      } else {
        const progress = 1.0 - (sw.life / sw.maxLife);
        const scale = 0.2 + progress * sw.maxScale;
        sw.mesh.scale.set(scale, scale, scale);
        sw.mat.opacity = Math.max(0, 1.0 - progress);
      }
    }

    for (let i = this.activeParticles.length - 1; i >= 0; i--) {
      const p = this.activeParticles[i];
      p.life -= delta;

      if (p.life <= 0) {
        this.dynamicVfxGroup.remove(p.points);
        p.points.geometry.dispose();
        p.mat.dispose();
        this.activeParticles.splice(i, 1);
      } else {
        const progress = 1.0 - (p.life / p.maxLife);
        p.mat.opacity = Math.max(0, (1.0 - progress) * 0.85);

        const posAttr = p.points.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let j = 0; j < p.velocities.length; j++) {
          const v = p.velocities[j];
          p.positions[j * 3] += v.x * delta;
          p.positions[j * 3 + 1] += v.y * delta;
          p.positions[j * 3 + 2] += v.z * delta;
          v.y -= 9.8 * delta; // particle gravity
        }
        posAttr.needsUpdate = true;
      }
    }
  }

  public dispose(): void {
    this.group.clear();
  }
}

