import * as THREE from 'three';
import { MovementState, SuitType } from '../types/game';
import { TextureFactory } from './textures';

export class SpidermanCharacter {
  public mesh: THREE.Group = new THREE.Group();
  
  public rootHips: THREE.Group = new THREE.Group();
  public torso: THREE.Group = new THREE.Group();
  public head: THREE.Group = new THREE.Group();
  
  public leftArm: THREE.Group = new THREE.Group();
  public leftForearm: THREE.Group = new THREE.Group();
  public leftHand: THREE.Group = new THREE.Group();
  
  public rightArm: THREE.Group = new THREE.Group();
  public rightForearm: THREE.Group = new THREE.Group();
  public rightHand: THREE.Group = new THREE.Group();
  
  public leftThigh: THREE.Group = new THREE.Group();
  public leftShin: THREE.Group = new THREE.Group();
  
  public rightThigh: THREE.Group = new THREE.Group();
  public rightShin: THREE.Group = new THREE.Group();

  public leftWebEmitter: THREE.Object3D = new THREE.Object3D();
  public rightWebEmitter: THREE.Object3D = new THREE.Object3D();

  public currentSuit: SuitType = 'miles_morales';
  private primaryMat!: THREE.MeshStandardMaterial;
  private secondaryMat!: THREE.MeshStandardMaterial;
  private frontEmblemMat!: THREE.MeshBasicMaterial;
  private backEmblemMat!: THREE.MeshBasicMaterial;

  private animTimer: number = 0;
  private currentArmSwing: 'left' | 'right' = 'right';
  private flipAngle: number = 0;
  private shootPoseTimer: number = 0;
  private shootArm: 'left' | 'right' = 'right';

  constructor(initialSuit: SuitType = 'miles_morales') {
    this.mesh.name = 'SpiderManCharacter';
    this.currentSuit = initialSuit;
    this.buildCharacterMesh();
    this.setSuit(initialSuit);
  }

  public setSuit(suit: SuitType): void {
    this.currentSuit = suit;

    if (suit === 'miles_morales') {
      const suitTex = TextureFactory.createMilesMoralesSuitTexture();
      this.primaryMat.map = suitTex;
      this.primaryMat.color.setHex(0x1a1c22);
      this.primaryMat.roughness = 0.35;
      this.primaryMat.metalness = 0.15;
      this.primaryMat.needsUpdate = true;

      this.secondaryMat.color.setHex(0x0e1014);
      this.secondaryMat.roughness = 0.45;
      this.secondaryMat.metalness = 0.12;
      this.secondaryMat.needsUpdate = true;

      this.frontEmblemMat.color.setHex(0xeb1535); // Crimson spray emblem
      this.backEmblemMat.color.setHex(0xeb1535);
    } else if (suit === 'classic') {
      const suitTex = TextureFactory.createSpidermanSuitTexture();
      this.primaryMat.map = suitTex;
      this.primaryMat.color.setHex(0xd6182e);
      this.primaryMat.roughness = 0.4;
      this.primaryMat.metalness = 0.1;
      this.primaryMat.needsUpdate = true;

      this.secondaryMat.color.setHex(0x0e2454);
      this.secondaryMat.roughness = 0.5;
      this.secondaryMat.metalness = 0.12;
      this.secondaryMat.needsUpdate = true;

      this.frontEmblemMat.color.setHex(0x0a0a0d);
      this.backEmblemMat.color.setHex(0xdb182e);
    } else if (suit === 'symbiote') {
      const suitTex = TextureFactory.createSymbioteSuitTexture();
      this.primaryMat.map = suitTex;
      this.primaryMat.color.setHex(0x08090d);
      this.primaryMat.roughness = 0.15;
      this.primaryMat.metalness = 0.6;
      this.primaryMat.needsUpdate = true;

      this.secondaryMat.color.setHex(0x050608);
      this.secondaryMat.roughness = 0.2;
      this.secondaryMat.metalness = 0.5;
      this.secondaryMat.needsUpdate = true;

      this.frontEmblemMat.color.setHex(0xffffff);
      this.backEmblemMat.color.setHex(0xffffff);
    } else if (suit === 'spider_2099') {
      this.primaryMat.map = null;
      this.primaryMat.color.setHex(0x0c254e);
      this.primaryMat.roughness = 0.25;
      this.primaryMat.metalness = 0.45;
      this.primaryMat.needsUpdate = true;

      this.secondaryMat.color.setHex(0x071530);
      this.secondaryMat.roughness = 0.3;
      this.secondaryMat.metalness = 0.4;
      this.secondaryMat.needsUpdate = true;

      this.frontEmblemMat.color.setHex(0xff1235);
      this.backEmblemMat.color.setHex(0xff1235);
    } else if (suit === 'iron_spider') {
      const suitTex = TextureFactory.createSpidermanSuitTexture();
      this.primaryMat.map = suitTex;
      this.primaryMat.color.setHex(0x9a1024);
      this.primaryMat.roughness = 0.2;
      this.primaryMat.metalness = 0.85;
      this.primaryMat.needsUpdate = true;

      this.secondaryMat.color.setHex(0x161a24);
      this.secondaryMat.roughness = 0.25;
      this.secondaryMat.metalness = 0.8;
      this.secondaryMat.needsUpdate = true;

      this.frontEmblemMat.color.setHex(0xf5b82e);
      this.backEmblemMat.color.setHex(0xf5b82e);
    }
  }

  private buildCharacterMesh(): void {
    this.primaryMat = new THREE.MeshStandardMaterial({
      color: 0x181a20,
      roughness: 0.35,
      metalness: 0.15,
    });

    this.secondaryMat = new THREE.MeshStandardMaterial({
      color: 0x0e1015,
      roughness: 0.45,
      metalness: 0.12,
    });

    const eyeWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.1,
      metalness: 0.2,
      emissive: 0x334455,
      emissiveIntensity: 0.3,
    });
    const eyeBlackMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0d,
      roughness: 0.3,
      metalness: 0.8,
    });
    const metallicMat = new THREE.MeshStandardMaterial({
      color: 0x9aa4b2,
      metalness: 0.9,
      roughness: 0.2,
    });

    const hipsGeo = new THREE.BoxGeometry(0.48, 0.34, 0.38);
    const hipsMesh = new THREE.Mesh(hipsGeo, this.secondaryMat);
    hipsMesh.castShadow = true;
    hipsMesh.receiveShadow = true;
    this.rootHips.add(hipsMesh);
    this.rootHips.position.y = 0.9;
    this.mesh.add(this.rootHips);

    this.torso.position.y = 0.24;
    const chestGeo = new THREE.BoxGeometry(0.66, 0.68, 0.44);
    const chestMesh = new THREE.Mesh(chestGeo, this.primaryMat);
    chestMesh.castShadow = true;
    chestMesh.receiveShadow = true;
    chestMesh.position.y = 0.32;
    this.torso.add(chestMesh);

    const sideGeo = new THREE.BoxGeometry(0.12, 0.66, 0.42);
    for (let side of [-0.28, 0.28]) {
      const sideMesh = new THREE.Mesh(sideGeo, this.secondaryMat);
      sideMesh.position.set(side, 0.32, 0);
      sideMesh.castShadow = true;
      this.torso.add(sideMesh);
    }

    const emblemGeo = new THREE.BoxGeometry(0.24, 0.24, 0.02);
    this.frontEmblemMat = new THREE.MeshBasicMaterial({ color: 0xeb1535 });
    const frontEmblem = new THREE.Mesh(emblemGeo, this.frontEmblemMat);
    frontEmblem.position.set(0, 0.36, 0.23);
    this.torso.add(frontEmblem);

    this.backEmblemMat = new THREE.MeshBasicMaterial({ color: 0xeb1535 });
    const backEmblem = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.30, 0.02), this.backEmblemMat);
    backEmblem.position.set(0, 0.36, -0.23);
    this.torso.add(backEmblem);

    this.rootHips.add(this.torso);

    this.head.position.y = 0.72;
    const headGeo = new THREE.SphereGeometry(0.23, 20, 20);
    headGeo.scale(1.0, 1.25, 1.05);
    const headMesh = new THREE.Mesh(headGeo, this.primaryMat);
    headMesh.castShadow = true;
    this.head.add(headMesh);

    [-1, 1].forEach((side) => {
      const eyeGroup = new THREE.Group();
      
      const frameGeo = new THREE.ConeGeometry(0.09, 0.22, 6);
      frameGeo.scale(1, 1, 0.15);
      const frameMesh = new THREE.Mesh(frameGeo, eyeBlackMat);
      frameMesh.rotation.z = side * -0.55;
      frameMesh.castShadow = true;
      eyeGroup.add(frameMesh);

      const lensGeo = new THREE.ConeGeometry(0.072, 0.18, 6);
      lensGeo.scale(1, 1, 0.18);
      const lensMesh = new THREE.Mesh(lensGeo, eyeWhiteMat);
      lensMesh.rotation.z = side * -0.55;
      lensMesh.position.z = 0.015;
      eyeGroup.add(lensMesh);

      eyeGroup.position.set(side * 0.1, 0.02, 0.21);
      eyeGroup.rotation.y = side * 0.25;
      this.head.add(eyeGroup);
    });

    this.torso.add(this.head);

    const bicepGeo = new THREE.CylinderGeometry(0.095, 0.08, 0.38, 10);
    const forearmGeo = new THREE.CylinderGeometry(0.085, 0.075, 0.36, 10);
    const handGeo = new THREE.BoxGeometry(0.11, 0.13, 0.09);

    this.leftArm.position.set(-0.4, 0.58, 0);
    const leftBicep = new THREE.Mesh(bicepGeo, this.primaryMat);
    leftBicep.position.y = -0.18;
    leftBicep.castShadow = true;
    this.leftArm.add(leftBicep);

    this.leftForearm.position.y = -0.38;
    const leftForeMesh = new THREE.Mesh(forearmGeo, this.primaryMat);
    leftForeMesh.position.y = -0.18;
    leftForeMesh.castShadow = true;
    this.leftForearm.add(leftForeMesh);

    const leftShooter = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.06), metallicMat);
    leftShooter.position.set(0, -0.32, 0.05);
    this.leftForearm.add(leftShooter);

    this.leftHand.position.y = -0.36;
    const leftHandMesh = new THREE.Mesh(handGeo, this.primaryMat);
    this.leftHand.add(leftHandMesh);
    this.leftWebEmitter.position.set(0, -0.08, 0.06);
    this.leftHand.add(this.leftWebEmitter);

    this.leftForearm.add(this.leftHand);
    this.leftArm.add(this.leftForearm);
    this.torso.add(this.leftArm);

    this.rightArm.position.set(0.4, 0.58, 0);
    const rightBicep = new THREE.Mesh(bicepGeo, this.primaryMat);
    rightBicep.position.y = -0.18;
    rightBicep.castShadow = true;
    this.rightArm.add(rightBicep);

    this.rightForearm.position.y = -0.38;
    const rightForeMesh = new THREE.Mesh(forearmGeo, this.primaryMat);
    rightForeMesh.position.y = -0.18;
    rightForeMesh.castShadow = true;
    this.rightForearm.add(rightForeMesh);

    const rightShooter = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.06), metallicMat);
    rightShooter.position.set(0, -0.32, 0.05);
    this.rightForearm.add(rightShooter);

    this.rightHand.position.y = -0.36;
    const rightHandMesh = new THREE.Mesh(handGeo, this.primaryMat);
    this.rightHand.add(rightHandMesh);
    this.rightWebEmitter.position.set(0, -0.08, 0.06);
    this.rightHand.add(this.rightWebEmitter);

    this.rightForearm.add(this.rightHand);
    this.rightArm.add(this.rightForearm);
    this.torso.add(this.rightArm);

    const thighGeo = new THREE.CylinderGeometry(0.12, 0.09, 0.46, 10);
    const shinGeo = new THREE.CylinderGeometry(0.095, 0.08, 0.44, 10);
    const bootGeo = new THREE.BoxGeometry(0.13, 0.12, 0.25);

    this.leftThigh.position.set(-0.17, -0.15, 0);
    const leftThighMesh = new THREE.Mesh(thighGeo, this.secondaryMat);
    leftThighMesh.position.y = -0.22;
    leftThighMesh.castShadow = true;
    this.leftThigh.add(leftThighMesh);

    this.leftShin.position.y = -0.45;
    const leftShinMesh = new THREE.Mesh(shinGeo, this.secondaryMat);
    leftShinMesh.position.y = -0.22;
    leftShinMesh.castShadow = true;
    this.leftShin.add(leftShinMesh);

    const leftBoot = new THREE.Mesh(bootGeo, this.primaryMat);
    leftBoot.position.set(0, -0.44, 0.05);
    leftBoot.castShadow = true;
    this.leftShin.add(leftBoot);

    this.leftThigh.add(this.leftShin);
    this.rootHips.add(this.leftThigh);

    this.rightThigh.position.set(0.17, -0.15, 0);
    const rightThighMesh = new THREE.Mesh(thighGeo, this.secondaryMat);
    rightThighMesh.position.y = -0.22;
    rightThighMesh.castShadow = true;
    this.rightThigh.add(rightThighMesh);

    this.rightShin.position.y = -0.45;
    const rightShinMesh = new THREE.Mesh(shinGeo, this.secondaryMat);
    rightShinMesh.position.y = -0.22;
    rightShinMesh.castShadow = true;
    this.rightShin.add(rightShinMesh);

    const rightBoot = new THREE.Mesh(bootGeo, this.primaryMat);
    rightBoot.position.set(0, -0.44, 0.05);
    rightBoot.castShadow = true;
    this.rightShin.add(rightBoot);

    this.rightThigh.add(this.rightShin);
    this.rootHips.add(this.rightThigh);
  }

  public getActiveWebEmitterPos(): THREE.Vector3 {
    const target = new THREE.Vector3();
    if (this.currentArmSwing === 'right') {
      this.rightWebEmitter.getWorldPosition(target);
    } else {
      this.leftWebEmitter.getWorldPosition(target);
    }
    return target;
  }

  public setSwingArm(arm: 'left' | 'right'): void {
    this.currentArmSwing = arm;
  }

  public triggerShootPose(arm: 'left' | 'right' = 'right'): void {
    this.shootPoseTimer = 0.28;
    this.shootArm = arm;
  }

  public updateAnimation(
    state: MovementState,
    velocity: THREE.Vector3,
    delta: number,
    anchorPos: THREE.Vector3 | null,
    bankAngle: number = 0,
    pitchAngle: number = 0,
    trickIndex: number = 0,
    trickProgress: number = 1.0
  ): void {
    this.animTimer += delta * 12;
    const speed = velocity.length();

    if (this.shootPoseTimer > 0) {
      this.shootPoseTimer -= delta;
    }

    const lerpSpeed = Math.min(1.0, delta * 14);

    const smoothRot = (obj: THREE.Object3D, rx: number, ry: number, rz: number) => {
      obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, rx, lerpSpeed);
      obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, ry, lerpSpeed);
      obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, rz, lerpSpeed);
    };

    if (state !== 'trick_spin') {
      this.rootHips.rotation.x = THREE.MathUtils.lerp(this.rootHips.rotation.x, pitchAngle, lerpSpeed);
      this.rootHips.rotation.y = THREE.MathUtils.lerp(this.rootHips.rotation.y, 0, lerpSpeed);
      this.rootHips.rotation.z = THREE.MathUtils.lerp(this.rootHips.rotation.z, bankAngle, lerpSpeed);
      this.mesh.rotation.x = THREE.MathUtils.lerp(this.mesh.rotation.x, 0, lerpSpeed);
      this.mesh.rotation.z = THREE.MathUtils.lerp(this.mesh.rotation.z, 0, lerpSpeed);
      this.rootHips.position.y = THREE.MathUtils.lerp(this.rootHips.position.y, 0.9, lerpSpeed);
      this.flipAngle = 0;
    }

    if (state === 'hero_landing') {
      this.rootHips.position.y = THREE.MathUtils.lerp(this.rootHips.position.y, 0.36, lerpSpeed);
      this.rootHips.rotation.set(0.2, 0, bankAngle * 0.3);
      
      smoothRot(this.torso, 0.95, 0, 0);
      smoothRot(this.head, -0.75, 0, 0);

      smoothRot(this.rightArm, 1.45, -0.15, 0.25);
      smoothRot(this.rightForearm, 0.45, 0, 0);
      smoothRot(this.rightHand, 0.55, 0, 0);

      smoothRot(this.leftArm, -2.15, 0.25, -0.75);
      smoothRot(this.leftForearm, -0.35, 0, 0);
      smoothRot(this.leftHand, 0, 0, 0);

      smoothRot(this.rightThigh, -1.85, 0, 0.35);
      smoothRot(this.rightShin, 2.45, 0, 0);

      smoothRot(this.leftThigh, 0.45, 0, -0.65);
      smoothRot(this.leftShin, 0.4, 0, 0);
    } else {
      this.rootHips.position.y = THREE.MathUtils.lerp(this.rootHips.position.y, 0.9, lerpSpeed);
      smoothRot(this.torso, 0, 0, 0);
      smoothRot(this.head, 0, 0, 0);
      smoothRot(this.rightHand, 0, 0, 0);
      smoothRot(this.leftHand, 0, 0, 0);

      if (state === 'swinging') {
        const isRight = this.currentArmSwing === 'right';
        const activeArm = isRight ? this.rightArm : this.leftArm;
        const otherArm = isRight ? this.leftArm : this.rightArm;
        const activeForearm = isRight ? this.rightForearm : this.leftForearm;
        const otherForearm = isRight ? this.leftForearm : this.rightForearm;
        const activeHand = isRight ? this.rightHand : this.leftHand;
        const otherHand = isRight ? this.leftHand : this.rightHand;

        let armTargetRotX = Math.PI - 0.45;
        let armTargetRotZ = isRight ? 0.35 : -0.35;
        let armTargetRotY = isRight ? -0.15 : 0.15;

        if (anchorPos) {
          const meshYaw = this.mesh.rotation.y;
          const toAnchorWorld = anchorPos.clone().sub(this.mesh.position);
          const cosY = Math.cos(-meshYaw);
          const sinY = Math.sin(-meshYaw);
          const localX = toAnchorWorld.x * cosY - toAnchorWorld.z * sinY;
          const localY = toAnchorWorld.y;
          const localZ = toAnchorWorld.x * sinY + toAnchorWorld.z * cosY;

          const horizDist = Math.sqrt(localX * localX + localZ * localZ);
          const pitchToAnchor = Math.atan2(localZ, localY);
          const lateralAngle = Math.atan2(localX, Math.max(0.1, horizDist));

          armTargetRotX = THREE.MathUtils.clamp(Math.PI - pitchToAnchor, 2.1, 3.1);
          armTargetRotZ = isRight ? lateralAngle + 0.25 : lateralAngle - 0.25;
          armTargetRotY = isRight ? -0.2 : 0.2;
        }

        smoothRot(activeArm, armTargetRotX, armTargetRotY, armTargetRotZ);
        smoothRot(activeForearm, 0.22, 0, 0);
        smoothRot(activeHand, 0.15, 0, 0);

        const isRising = velocity.y > 0.5;
        const isDescending = velocity.y < -2.0;

        if (isRising) {
          smoothRot(otherArm, 1.45, isRight ? 0.3 : -0.3, isRight ? -0.75 : 0.75);
          smoothRot(otherForearm, 0.65, 0, 0);
          smoothRot(otherHand, 0.2, 0, 0);
        } else if (isDescending) {
          smoothRot(otherArm, -1.2, isRight ? -0.2 : 0.2, isRight ? -1.15 : 1.15);
          smoothRot(otherForearm, -0.65, 0, 0);
          smoothRot(otherHand, -0.2, 0, 0);
        } else {
          smoothRot(otherArm, 0.2, isRight ? 0.2 : -0.2, isRight ? -1.0 : 1.0);
          smoothRot(otherForearm, 0.35, 0, 0);
          smoothRot(otherHand, 0.1, 0, 0);
        }

        if (isDescending) {
          smoothRot(this.torso, 0.25, 0, 0);
          smoothRot(this.head, 0.22, 0, 0); // Head looks up towards street horizon
        } else if (isRising) {
          smoothRot(this.torso, -0.32, 0, 0);
          smoothRot(this.head, -0.25, 0, 0); // Head looks up towards skyline apex
        } else {
          smoothRot(this.torso, -0.08, 0, 0);
          smoothRot(this.head, 0.05, 0, 0);
        }

        const speedKmh = speed * 3.6;
        const swingIntensity = THREE.MathUtils.clamp(speedKmh / 60.0, 0.6, 1.4);

        if (isDescending) {
          smoothRot(this.leftThigh, -0.75 * swingIntensity, 0, -0.18);
          smoothRot(this.leftShin, 1.35 * swingIntensity, 0, 0);
          smoothRot(this.rightThigh, -0.55 * swingIntensity, 0, 0.18);
          smoothRot(this.rightShin, 1.15 * swingIntensity, 0, 0);
        } else if (isRising) {
          smoothRot(this.leftThigh, -1.45 * swingIntensity, 0, -0.28);
          smoothRot(this.leftShin, 1.75 * swingIntensity, 0, 0);
          smoothRot(this.rightThigh, -1.25 * swingIntensity, 0, 0.28);
          smoothRot(this.rightShin, 1.60 * swingIntensity, 0, 0);
        } else {
          if (isRight) {
            smoothRot(this.rightThigh, 0.65 * swingIntensity, 0, 0.2);
            smoothRot(this.rightShin, 0.35 * swingIntensity, 0, 0);
            smoothRot(this.leftThigh, -0.55 * swingIntensity, 0, -0.2);
            smoothRot(this.leftShin, 1.25 * swingIntensity, 0, 0);
          } else {
            smoothRot(this.leftThigh, 0.65 * swingIntensity, 0, -0.2);
            smoothRot(this.leftShin, 0.35 * swingIntensity, 0, 0);
            smoothRot(this.rightThigh, -0.55 * swingIntensity, 0, 0.2);
            smoothRot(this.rightShin, 1.25 * swingIntensity, 0, 0);
          }
        }
      } else if (state === 'slingshot_charge') {
        this.rootHips.rotation.set(pitchAngle - 0.35, 0, bankAngle);
        this.rootHips.position.set(0, 0.85, 0);

        smoothRot(this.torso, -0.42, 0, 0);
        smoothRot(this.head, 0.45, 0, 0); // Head points firmly forward down the canyon

        smoothRot(this.leftArm, 1.35, 0.25, -0.75);
        smoothRot(this.leftForearm, 0.15, 0, 0);
        smoothRot(this.leftHand, 0.35, 0, 0);

        smoothRot(this.rightArm, 1.35, -0.25, 0.75);
        smoothRot(this.rightForearm, 0.15, 0, 0);
        smoothRot(this.rightHand, 0.35, 0, 0);

        smoothRot(this.leftThigh, -1.65, 0, -0.35);
        smoothRot(this.leftShin, 2.15, 0, 0);
        smoothRot(this.rightThigh, -1.65, 0, 0.35);
        smoothRot(this.rightShin, 2.15, 0, 0);

      } else if (state === 'slingshot_launch') {
        this.rootHips.rotation.set(pitchAngle + 0.1, 0, bankAngle);
        this.rootHips.position.set(0, 0.9, 0);

        smoothRot(this.torso, 0.15, 0, 0);
        smoothRot(this.head, 0.4, 0, 0); // Face straight forward piercing the sound barrier

        smoothRot(this.leftArm, -2.65, 0, -0.15);
        smoothRot(this.leftForearm, -0.1, 0, 0);
        smoothRot(this.rightArm, -2.65, 0, 0.15);
        smoothRot(this.rightForearm, -0.1, 0, 0);

        smoothRot(this.leftThigh, 0.12, 0, -0.08);
        smoothRot(this.leftShin, 0.1, 0, 0);
        smoothRot(this.rightThigh, 0.12, 0, 0.08);
        smoothRot(this.rightShin, 0.1, 0, 0);

      } else if (state === 'diving') {
        smoothRot(this.leftArm, -2.4, 0, -0.3);
        smoothRot(this.leftForearm, -0.4, 0, 0);
        smoothRot(this.rightArm, -2.4, 0, 0.3);
        smoothRot(this.rightForearm, -0.4, 0, 0);

        smoothRot(this.leftThigh, 0.2, 0, -0.1);
        smoothRot(this.leftShin, 0.2, 0, 0);
        smoothRot(this.rightThigh, 0.2, 0, 0.1);
        smoothRot(this.rightShin, 0.2, 0, 0);
      } else if (state === 'jumping') {
        smoothRot(this.leftArm, 2.0, 0, -0.6);
        smoothRot(this.rightArm, 2.0, 0, 0.6);
        smoothRot(this.leftThigh, -0.8, 0, -0.3);
        smoothRot(this.leftShin, 1.2, 0, 0);
        smoothRot(this.rightThigh, -0.4, 0, 0.3);
        smoothRot(this.rightShin, 0.8, 0, 0);
      } else if (state === 'falling') {
        smoothRot(this.leftArm, -0.8, 0, -0.8);
        smoothRot(this.rightArm, -0.8, 0, 0.8);
        smoothRot(this.leftThigh, -0.3, 0, -0.2);
        smoothRot(this.leftShin, 0.6, 0, 0);
        smoothRot(this.rightThigh, -0.3, 0, 0.2);
        smoothRot(this.rightShin, 0.6, 0, 0);
      } else if (state === 'running') {
        const runCycle = Math.sin(this.animTimer);
        smoothRot(this.leftArm, runCycle * 0.8, 0, 0);
        smoothRot(this.rightArm, -runCycle * 0.8, 0, 0);
        smoothRot(this.leftThigh, -runCycle * 0.9, 0, 0);
        smoothRot(this.leftShin, Math.max(0, runCycle * 1.1), 0, 0);
        smoothRot(this.rightThigh, runCycle * 0.9, 0, 0);
        smoothRot(this.rightShin, Math.max(0, -runCycle * 1.1), 0, 0);
      } else if (state === 'trick_spin') {
        const p = Math.min(1.0, Math.max(0.0, trickProgress));
        const easeP = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const fullSpin = easeP * Math.PI * 2; // Precise 360Â° rotation from 0 to 2Ï€
        const arch = Math.sin(p * Math.PI);   // 0.0 at launch -> 1.0 at apex -> 0.0 at catch

        const trickMod = trickIndex % 4;

        if (trickMod === 0) {
          this.rootHips.rotation.x = pitchAngle + fullSpin;
          this.rootHips.rotation.y = 0;
          this.rootHips.rotation.z = bankAngle * (1 - arch);
          this.rootHips.position.y = 0.9 + arch * 0.22; // Mid-air jump buoyancy

          smoothRot(this.torso, 0.45 * arch, 0, 0);
          smoothRot(this.head, 0.3 * arch, 0, 0);

          const armAngleX = p < 0.35 
            ? THREE.MathUtils.lerp(-0.8, 2.8, p / 0.35) 
            : THREE.MathUtils.lerp(2.8, -0.6, (p - 0.35) / 0.65);
          smoothRot(this.leftArm, armAngleX, 0, -0.4 * arch);
          smoothRot(this.rightArm, armAngleX, 0, 0.4 * arch);
          smoothRot(this.leftForearm, 1.1 * arch, 0, 0);
          smoothRot(this.rightForearm, 1.1 * arch, 0, 0);

          smoothRot(this.leftThigh, -2.1 * arch, 0, -0.2);
          smoothRot(this.leftShin, 2.4 * arch, 0, 0);
          smoothRot(this.rightThigh, -2.1 * arch, 0, 0.2);
          smoothRot(this.rightShin, 2.4 * arch, 0, 0);

        } else if (trickMod === 1) {
          this.rootHips.rotation.y = fullSpin;
          this.rootHips.rotation.z = Math.sin(easeP * Math.PI) * 0.4;
          this.rootHips.rotation.x = pitchAngle + Math.sin(easeP * Math.PI) * 0.25;
          this.rootHips.position.y = 0.9 + arch * 0.18;

          smoothRot(this.torso, 0, Math.sin(p * Math.PI) * 0.35, 0);
          smoothRot(this.head, 0, Math.sin(p * Math.PI) * 0.3, 0);

          smoothRot(this.leftArm, 1.4 * arch, 0, -1.6 * arch);
          smoothRot(this.leftForearm, 0.6 * arch, 0, 0);
          smoothRot(this.rightArm, 0.4 * arch, 0, 1.3 * arch);
          smoothRot(this.rightForearm, 0.8 * arch, 0, 0);

          smoothRot(this.leftThigh, -0.8 * arch, 0, -0.3);
          smoothRot(this.leftShin, 1.0 * arch, 0, 0);
          smoothRot(this.rightThigh, 0.6 * arch, 0, 0.3);
          smoothRot(this.rightShin, 0.5 * arch, 0, 0);

        } else if (trickMod === 2) {
          this.rootHips.rotation.z = bankAngle - fullSpin;
          this.rootHips.rotation.x = pitchAngle;
          this.rootHips.rotation.y = 0;
          this.rootHips.position.y = 0.9 + arch * 0.12;

          smoothRot(this.torso, -0.15 * arch, 0, 0);
          smoothRot(this.head, -0.1 * arch, 0, 0);

          smoothRot(this.leftArm, -1.5 * arch, 0, -0.5 * arch);
          smoothRot(this.leftForearm, 1.3 * arch, 0, 0);
          smoothRot(this.rightArm, -1.5 * arch, 0, 0.5 * arch);
          smoothRot(this.rightForearm, 1.3 * arch, 0, 0);

          smoothRot(this.leftThigh, 0.35 * arch, 0, -0.15);
          smoothRot(this.leftShin, 0.45 * arch, 0, 0);
          smoothRot(this.rightThigh, 0.35 * arch, 0, 0.15);
          smoothRot(this.rightShin, 0.45 * arch, 0, 0);

        } else {
          this.rootHips.rotation.x = pitchAngle - fullSpin;
          this.rootHips.rotation.y = 0;
          this.rootHips.rotation.z = bankAngle * (1 - arch);
          this.rootHips.position.y = 0.9 + arch * 0.24;

          smoothRot(this.torso, -0.45 * arch, 0, 0);
          smoothRot(this.head, -0.5 * arch, 0, 0);

          smoothRot(this.leftArm, -2.4 * arch, 0, -0.8 * arch);
          smoothRot(this.leftForearm, -0.3 * arch, 0, 0);
          smoothRot(this.rightArm, -2.4 * arch, 0, 0.8 * arch);
          smoothRot(this.rightForearm, -0.3 * arch, 0, 0);

          smoothRot(this.leftThigh, -1.4 * arch, 0, -0.3);
          smoothRot(this.leftShin, 1.8 * arch, 0, 0);
          smoothRot(this.rightThigh, -0.8 * arch, 0, 0.3);
          smoothRot(this.rightShin, 1.2 * arch, 0, 0);
        }
      } else {
        smoothRot(this.leftArm, 0.1, 0, -0.2);
        smoothRot(this.rightArm, 0.1, 0, 0.2);
        smoothRot(this.leftThigh, 0, 0, -0.1);
        smoothRot(this.leftShin, 0, 0, 0);
        smoothRot(this.rightThigh, 0, 0, 0.1);
        smoothRot(this.rightShin, 0, 0, 0);
      }
    }

    if (this.shootPoseTimer > 0) {
      const isRight = this.shootArm === 'right';
      const shootArmObj = isRight ? this.rightArm : this.leftArm;
      const shootForearmObj = isRight ? this.rightForearm : this.leftForearm;
      const shootHandObj = isRight ? this.rightHand : this.leftHand;

      shootArmObj.rotation.x = Math.PI / 2 + 0.15;
      shootArmObj.rotation.y = isRight ? -0.15 : 0.15;
      shootArmObj.rotation.z = isRight ? 0.1 : -0.1;

      shootForearmObj.rotation.x = 0;
      shootForearmObj.rotation.y = 0;
      shootForearmObj.rotation.z = 0;

      shootHandObj.rotation.x = 0.45;
    }
  }
}

