import * as THREE from 'three';
import { sound } from './audioSynth';
import { SpidermanCharacter } from './spidermanModel';
import { WebRenderer } from './webRenderer';

export interface CutsceneState {
  isActive: boolean;
  time: number;
  duration: number;
  shotIndex: number;
  shotName: string;
  progress: number;
}

export class CutsceneManager {
  public scene: THREE.Scene;
  public group: THREE.Group = new THREE.Group();
  
  public spideyClassic: SpidermanCharacter;
  public spideyMiles: SpidermanCharacter;
  public spideyIron: SpidermanCharacter;

  public webClassic: WebRenderer;
  public webMiles: WebRenderer;
  public webIron: WebRenderer;

  public isActive: boolean = false;
  public currentTime: number = 0;
  public readonly totalDuration: number = 19.5;

  public onStateUpdate: ((state: CutsceneState) => void) | null = null;
  public onCutsceneEnd: ((landingPos: THREE.Vector3, landingYaw: number) => void) | null = null;

  private readonly rooftopLandingPos = new THREE.Vector3(0, 95, 30);

  private sfxTriggered: Set<string> = new Set();

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.scene.add(this.group);

    this.spideyClassic = new SpidermanCharacter('classic');
    this.spideyMiles = new SpidermanCharacter('miles_morales');
    this.spideyIron = new SpidermanCharacter('iron_spider');

    this.group.add(this.spideyClassic.mesh);
    this.group.add(this.spideyMiles.mesh);
    this.group.add(this.spideyIron.mesh);

    this.webClassic = new WebRenderer();
    this.webMiles = new WebRenderer();
    this.webIron = new WebRenderer();

    this.group.add(this.webClassic.group);
    this.group.add(this.webMiles.group);
    this.group.add(this.webIron.group);

    this.group.visible = false;
  }

  public start(): void {
    sound.ensureContext();
    this.isActive = true;
    this.currentTime = 0;
    this.sfxTriggered.clear();
    this.group.visible = true;

    sound.playCutsceneOrchestralTheme();

    if (this.onStateUpdate) {
      this.onStateUpdate(this.getState());
    }
  }

  public stop(completedNaturally: boolean = false): void {
    if (!this.isActive) return;
    this.isActive = false;
    this.group.visible = false;

    sound.stopCutsceneOrchestralTheme();

    const zero = new THREE.Vector3();
    this.webClassic.releaseActiveWeb(zero, zero);
    this.webMiles.releaseActiveWeb(zero, zero);
    this.webIron.releaseActiveWeb(zero, zero);

    if (this.onStateUpdate) {
      this.onStateUpdate(this.getState());
    }

    if (this.onCutsceneEnd) {
      this.onCutsceneEnd(this.rooftopLandingPos.clone(), 0);
    }
  }

  public getState(): CutsceneState {
    const t = this.currentTime;
    let shotIndex = 0;
    let shotName = 'HUDSON BRIDGE TRIPLE SLINGSHOT';

    if (t < 5.0) {
      shotIndex = 1;
      shotName = 'HUDSON BRIDGE TRIPLE SLINGSHOT';
    } else if (t < 10.0) {
      shotIndex = 2;
      shotName = 'WATERFRONT FLYBY & MILES OVERHEAD CORKSCREW';
    } else if (t < 15.0) {
      shotIndex = 3;
      shotName = 'CENTRAL PARK NO WAY HOME CRISS-CROSS WEAVE';
    } else {
      shotIndex = 4;
      shotName = 'TRIPLE CATAPULT ASCENT & SUNSET HERO LANDING';
    }

    return {
      isActive: this.isActive,
      time: t,
      duration: this.totalDuration,
      shotIndex,
      shotName,
      progress: Math.min(1.0, t / this.totalDuration),
    };
  }

  public update(
    delta: number,
    camera: THREE.PerspectiveCamera
  ): boolean {
    if (!this.isActive) return false;

    this.currentTime += delta;
    const t = this.currentTime;

    if (t >= this.totalDuration) {
      this.stop(true);
      return false;
    }

    this.updateChoreography(t, delta);

    this.updateCinematicCamera(t, camera);

    this.webClassic.update(delta);
    this.webMiles.update(delta);
    this.webIron.update(delta);

    if (this.onStateUpdate) {
      this.onStateUpdate(this.getState());
    }

    return true;
  }

  private updateChoreography(t: number, delta: number): void {
    const p1Pos = new THREE.Vector3();
    const p2Pos = new THREE.Vector3();
    const p3Pos = new THREE.Vector3();

    const p1Vel = new THREE.Vector3();
    const p2Vel = new THREE.Vector3();
    const p3Vel = new THREE.Vector3();

    let p1Anchor: THREE.Vector3 | null = null;
    let p2Anchor: THREE.Vector3 | null = null;
    let p3Anchor: THREE.Vector3 | null = null;

    let p1State: any = 'swinging';
    let p2State: any = 'swinging';
    let p3State: any = 'swinging';

    let p1TrickProgress = 1.0;
    let p2TrickProgress = 1.0;
    let p3TrickProgress = 1.0;

    let p1TrickIndex = 0;
    let p2TrickIndex = 1;
    let p3TrickIndex = 2;

    if (t < 5.0) {
      const u = t / 5.0;
      const diveProgress = Math.pow(u, 1.4);

      const xBase = 310 - u * 75;
      const zBase = -135 + u * 115;
      const yDrop = 145 - diveProgress * 92 + Math.sin(u * Math.PI) * 16;

      p1Pos.set(xBase, yDrop, zBase);
      p2Pos.set(xBase + 7.0, yDrop + 2.5, zBase - 5.0);
      p3Pos.set(xBase - 7.0, yDrop + 1.8, zBase - 3.5);

      p1Vel.set(-16, -18 * (1 - u), 28);
      p2Vel.set(-14, -16 * (1 - u), 26);
      p3Vel.set(-18, -20 * (1 - u), 30);

      if (t > 1.6) {
        p1Anchor = new THREE.Vector3(240, 115, 0);
        p1State = 'swinging';
        this.triggerSfx('p1_bridge_thwip', () => sound.playThwip());
      } else {
        p1State = 'diving';
      }

      if (t > 2.1) {
        p2Anchor = new THREE.Vector3(285, 105, -10);
        p2State = 'swinging';
        this.triggerSfx('p2_bridge_thwip', () => sound.playThwip());
      } else {
        p2State = 'diving';
      }

      if (t > 2.6) {
        p3Anchor = new THREE.Vector3(210, 95, 20);
        p3State = 'web_zipping';
        this.triggerSfx('p3_bridge_thwip', () => sound.playWebShot());
      } else {
        p3State = 'diving';
      }
    }

    else if (t < 10.0) {
      const u = (t - 5.0) / 5.0;
      const xBase = 220 - u * 75;
      const zBase = -20 + u * 95;

      const swingArc1 = Math.sin(u * Math.PI);
      const y1 = 44 + swingArc1 * 34;
      p1Pos.set(xBase, y1, zBase);
      p1Vel.set(-16, (0.5 - u) * 26, 32);
      p1Anchor = new THREE.Vector3(180, 110, zBase + 25);
      p1State = 'swinging';

      const corkscrewU = THREE.MathUtils.clamp((u - 0.2) / 0.6, 0, 1);
      const corkscrewAngle = corkscrewU * Math.PI * 2;
      const y2 = 48 + Math.sin(u * Math.PI) * 44 + Math.sin(corkscrewAngle) * 4.0;
      const x2 = xBase + Math.cos(corkscrewAngle) * 7.5;
      p2Pos.set(x2, y2, zBase + 2.0);
      p2Vel.set(-18, 14, 36);

      if (u > 0.2 && u < 0.8) {
        p2State = 'trick_spin';
        p2TrickIndex = 1; // Corkscrew spin
        p2TrickProgress = corkscrewU;
        this.triggerSfx('miles_corkscrew_sfx', () => sound.playTrick());
      } else {
        p2State = 'swinging';
        p2Anchor = new THREE.Vector3(195, 105, zBase + 30);
      }

      const y3 = 52 + Math.sin((u + 0.15) * Math.PI) * 36;
      const x3 = xBase - 8.0 + Math.sin(u * Math.PI) * 5.0;
      p3Pos.set(x3, y3, zBase - 2.5);
      p3Vel.set(-14, 18, 38);
      p3State = 'web_zipping';
      p3Anchor = new THREE.Vector3(160, 120, zBase + 35);

      if (u > 0.55) {
        this.triggerSfx('shot2_repulsor_release', () => sound.playRelease());
      }
    }

    else if (t < 15.0) {
      const u = (t - 10.0) / 5.0;
      const xBase = -145 + u * 80;
      const zBase = -85 + u * 110;

      const crossAngle = u * Math.PI * 2.5;
      const weaveWidth = 11.0;

      const x1 = xBase + Math.sin(crossAngle) * weaveWidth;
      const y1 = 60 + Math.sin(u * Math.PI) * 30;
      p1Pos.set(x1, y1, zBase);
      p1Vel.set(Math.cos(crossAngle) * 16, 12, 34);

      const x2 = xBase - Math.sin(crossAngle) * weaveWidth;
      const y2 = 66 + Math.sin(u * Math.PI) * 28;
      p2Pos.set(x2, y2, zBase + 3.0);
      p2Vel.set(-Math.cos(crossAngle) * 16, 10, 36);

      const x3 = xBase;
      const y3 = 78 + Math.cos(u * Math.PI * 1.2) * 18;
      p3Pos.set(x3, y3, zBase - 3.5);
      p3Vel.set(0, 14, 38);

      p1Anchor = new THREE.Vector3(-45, 125, zBase + 35);
      p2Anchor = new THREE.Vector3(-175, 120, zBase + 35);
      p3Anchor = new THREE.Vector3(-105, 140, zBase + 45);

      if (u > 0.25 && u < 0.75) {
        const stuntProgress = (u - 0.25) / 0.5;
        p1State = 'trick_spin';
        p1TrickIndex = 0; // Front Flip
        p1TrickProgress = stuntProgress;

        p2State = 'trick_spin';
        p2TrickIndex = 3; // Hurricane Backflip
        p2TrickProgress = stuntProgress;

        p3State = 'trick_spin';
        p3TrickIndex = 2; // Web Roll
        p3TrickProgress = stuntProgress;

        this.triggerSfx('nwh_crisscross_stunt', () => sound.playTrick());
      } else {
        p1State = 'swinging';
        p2State = 'swinging';
        p3State = 'swinging';
      }
    }

    else {
      const u = (t - 15.0) / 4.5;
      const target = this.rooftopLandingPos; // (0, 95, 30)

      if (u < 0.62) {
        const launchP = u / 0.62;
        const launchArcY = Math.sin(launchP * Math.PI) * 58;
        const currentY = THREE.MathUtils.lerp(72, target.y, launchP) + launchArcY;
        const currentX = THREE.MathUtils.lerp(-45, 0, launchP);
        const currentZ = THREE.MathUtils.lerp(-15, target.z, launchP);

        p1Pos.set(currentX, currentY, currentZ);
        p2Pos.set(currentX - 2.8, currentY + 0.6, currentZ - 1.5);
        p3Pos.set(currentX + 2.8, currentY + 0.4, currentZ - 1.2);

        p1Vel.set(8 * (1 - launchP), 26 * (1 - launchP), 20);
        p2Vel.set(8 * (1 - launchP), 27 * (1 - launchP), 20);
        p3Vel.set(8 * (1 - launchP), 25 * (1 - launchP), 20);

        p1State = 'jumping';
        p2State = 'jumping';
        p3State = 'jumping';

        p1Anchor = new THREE.Vector3(0, 165, target.z + 10);
        p2Anchor = new THREE.Vector3(-14, 155, target.z + 10);
        p3Anchor = new THREE.Vector3(14, 155, target.z + 10);

        this.triggerSfx('hero_catapult_whoosh', () => sound.playRelease());
      } else {
        const landProgress = (u - 0.62) / 0.38;

        p1Pos.set(target.x, target.y, target.z);
        p2Pos.set(target.x - 2.4, target.y, target.z - 1.2);
        p3Pos.set(target.x + 2.4, target.y, target.z - 1.0);

        p1Vel.set(0, 0, 0);
        p2Vel.set(0, 0, 0);
        p3Vel.set(0, 0, 0);

        p1State = 'hero_landing';
        p2State = 'hero_landing';
        p3State = 'hero_landing';

        p1Anchor = null;
        p2Anchor = null;
        p3Anchor = null;

        this.triggerSfx('hero_triple_landing_timpani', () => {
          sound.playTimpaniBoom();
          sound.playOrchestralCymbal();
        });
      }
    }

    this.updateSpideyActor(
      this.spideyClassic,
      this.webClassic,
      p1Pos,
      p1Vel,
      p1State,
      p1Anchor,
      p1TrickIndex,
      p1TrickProgress,
      delta
    );

    this.updateSpideyActor(
      this.spideyMiles,
      this.webMiles,
      p2Pos,
      p2Vel,
      p2State,
      p2Anchor,
      p2TrickIndex,
      p2TrickProgress,
      delta
    );

    this.updateSpideyActor(
      this.spideyIron,
      this.webIron,
      p3Pos,
      p3Vel,
      p3State,
      p3Anchor,
      p3TrickIndex,
      p3TrickProgress,
      delta
    );
  }

  private updateSpideyActor(
    spidey: SpidermanCharacter,
    web: WebRenderer,
    pos: THREE.Vector3,
    vel: THREE.Vector3,
    state: any,
    anchor: THREE.Vector3 | null,
    trickIdx: number,
    trickProg: number,
    delta: number
  ): void {
    spidey.mesh.position.copy(pos);

    if (vel.lengthSq() > 0.1) {
      const yaw = Math.atan2(vel.x, vel.z);
      spidey.mesh.rotation.y = THREE.MathUtils.lerp(spidey.mesh.rotation.y, yaw, delta * 15);
    } else if (state === 'hero_landing') {
      spidey.mesh.rotation.y = THREE.MathUtils.lerp(spidey.mesh.rotation.y, 0, delta * 10);
    }

    const bank = THREE.MathUtils.clamp(-vel.x * 0.03, -0.45, 0.45);
    const pitch = THREE.MathUtils.clamp(vel.y * 0.02, -0.6, 0.6);

    spidey.updateAnimation(state, vel, delta, anchor, bank, pitch, trickIdx, trickProg);
    spidey.mesh.updateMatrixWorld(true);

    if (anchor && (state === 'swinging' || state === 'web_zipping' || state === 'jumping')) {
      const wristPos = spidey.getActiveWebEmitterPos();
      web.updateActiveWeb(wristPos, anchor, 0.88);
    } else {
      const wristPos = spidey.getActiveWebEmitterPos();
      web.releaseActiveWeb(wristPos, wristPos);
    }
  }

  private updateCinematicCamera(t: number, camera: THREE.PerspectiveCamera): void {
    const camPos = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();
    let targetFov = 65;

    if (t < 5.0) {
      const u = t / 5.0;
      const xTrack = 310 - u * 75;
      const zTrack = -135 + u * 115;
      const yTrack = 145 - Math.pow(u, 1.4) * 92;

      camPos.set(xTrack + 28 - u * 12, yTrack + 24 - u * 15, zTrack - 35);
      lookTarget.set(xTrack - 8, yTrack - 4, zTrack + 15);
      targetFov = 74; // Wide cinematic scope
    }

    else if (t < 10.0) {
      const u = (t - 5.0) / 5.0;
      const xTrack = 220 - u * 75;
      const zTrack = -20 + u * 95;
      
      camPos.set(xTrack + 22, 38 + u * 18, zTrack - 18);
      lookTarget.set(xTrack - 6, 56 + Math.sin(u * Math.PI) * 22, zTrack + 18);
      targetFov = 78;
    }

    else if (t < 15.0) {
      const u = (t - 10.0) / 5.0;
      const xTrack = -145 + u * 80;
      const zTrack = -85 + u * 110;
      const orbitAngle = u * Math.PI * 1.3;

      const camX = xTrack + Math.sin(orbitAngle) * 26;
      const camZ = zTrack + Math.cos(orbitAngle) * 24;
      camPos.set(camX, 78 + Math.sin(u * Math.PI) * 16, camZ);
      lookTarget.set(xTrack, 66 + Math.sin(u * Math.PI) * 18, zTrack + 8);
      targetFov = 70;
    }

    else {
      const u = (t - 15.0) / 4.5;
      const landing = this.rooftopLandingPos;

      if (u < 0.62) {
        camPos.set(landing.x, landing.y - 10, landing.z - 28);
        lookTarget.set(landing.x, landing.y + 35, landing.z);
        targetFov = 82;
      } else {
        const landU = (u - 0.62) / 0.38;
        camPos.set(landing.x, landing.y + 1.6 + landU * 0.3, landing.z + 8.5 - landU * 1.8);
        lookTarget.set(landing.x, landing.y + 1.2, landing.z);
        targetFov = 56;
      }
    }

    camera.position.copy(camPos);
    camera.lookAt(lookTarget);
    camera.fov = targetFov;
    camera.updateProjectionMatrix();
  }

  private triggerSfx(id: string, action: () => void): void {
    if (!this.sfxTriggered.has(id)) {
      this.sfxTriggered.add(id);
      action();
    }
  }
}

