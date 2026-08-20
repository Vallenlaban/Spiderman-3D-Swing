import * as THREE from 'three';
import { GameSettings, PlayerStats, TimeOfDay, WebAnchor } from '../types/game';
import { sound } from './audioSynth';
import { CameraController } from './cameraController';
import { CityGenerator } from './cityGenerator';
import { CutsceneManager } from './cutsceneManager';
import { VisualEffects } from './effects';
import { PhysicsEngine } from './physics';
import { SpidermanCharacter } from './spidermanModel';
import { WebRenderer } from './webRenderer';
import { WebShotManager } from './webShotManager';

export class GameEngine {
  public container: HTMLElement;
  public scene: THREE.Scene;
  public renderer: THREE.WebGLRenderer;
  
  public cameraCtrl: CameraController;
  public city: CityGenerator;
  public player: SpidermanCharacter;
  public physics: PhysicsEngine;
  public webRenderer: WebRenderer;
  public webShotManager: WebShotManager;
  public vfx: VisualEffects;
  public cutscene: CutsceneManager;

  public dirLight: THREE.DirectionalLight;
  public hemiLight: THREE.HemisphereLight;

  public keys = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false,
    swing: false,
    dive: false,
    webZip: false,
    trick: false,
  };
  private isMouseDown: boolean = false;
  private isRightMouseDown: boolean = false;

  private animFrameId: number | null = null;
  private lastTime: number = performance.now();
  private isRunning: boolean = false;

  private frameCount: number = 0;
  private fpsTimer: number = performance.now();
  public currentFps: number = 60;

  public currentTargetAnchor: WebAnchor | null = null;

  public onStatsUpdate: ((stats: PlayerStats, fps: number) => void) | null = null;

  public settings: GameSettings = {
    soundEnabled: true,
    musicEnabled: false,
    masterVolume: 0.8,
    fovDynamic: true,
    speedLines: true,
    mouseSensitivity: 0.0024,
    invertY: false,
    timeOfDay: 'manhattan_sunset',
    suitType: 'miles_morales',
    showFps: true,
    autoWebAssist: true,
  };

  constructor(container: HTMLElement) {
    this.container = container;

    this.scene = new THREE.Scene();

    const aspect = container.clientWidth / container.clientHeight;
    this.cameraCtrl = new CameraController(65, aspect);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    container.appendChild(this.renderer.domElement);

    this.dirLight = new THREE.DirectionalLight(0xff8f38, 2.6);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.camera.near = 10;
    this.dirLight.shadow.camera.far = 700;
    this.dirLight.shadow.camera.left = -220;
    this.dirLight.shadow.camera.right = 220;
    this.dirLight.shadow.camera.top = 220;
    this.dirLight.shadow.camera.bottom = -220;
    this.dirLight.shadow.bias = -0.0003;
    this.dirLight.shadow.radius = 2.0;
    this.dirLight.position.set(280, 140, 200);
    this.scene.add(this.dirLight);

    this.hemiLight = new THREE.HemisphereLight(0xff9e84, 0x48241b, 1.25);
    this.scene.add(this.hemiLight);

    this.city = new CityGenerator();
    this.city.generate(this.scene);

    this.player = new SpidermanCharacter('miles_morales');
    this.scene.add(this.player.mesh);

    this.physics = new PhysicsEngine();

    this.physics.onHeroLanding = (pos, normal, speedKmh) => {
      this.vfx.triggerHeroLandingShockwave(pos, normal, speedKmh);
    };
    this.physics.onPointLaunch = (pos, dir) => {
      this.vfx.triggerPointLaunchBurst(pos, dir);
    };
    this.physics.onSlingshotLaunch = (pos, dir, _speedKmh) => {
      this.vfx.triggerSlingshotBurst(pos, dir);
      const leftWrist = this.player.leftHand.getWorldPosition(new THREE.Vector3());
      const rightWrist = this.player.rightHand.getWorldPosition(new THREE.Vector3());
      this.webRenderer.releaseSlingshotWebs(leftWrist, rightWrist, this.physics.slingshotAnchors);
    };

    this.webRenderer = new WebRenderer();
    this.scene.add(this.webRenderer.group);

    this.webShotManager = new WebShotManager();
    this.scene.add(this.webShotManager.group);

    this.vfx = new VisualEffects(this.scene);
    this.scene.add(this.vfx.group);

    this.cutscene = new CutsceneManager(this.scene);
    this.cutscene.onCutsceneEnd = (landingPos, landingYaw) => {
      this.player.mesh.visible = true;
      this.physics.position.copy(landingPos);
      this.physics.velocity.set(0, 0, 16);
      this.physics.isGrounded = true;
      this.physics.state = 'hero_landing';
      this.physics.rotation.y = landingYaw;
      this.physics.score += 1000;
      this.physics.comboCount += 5;
      this.physics.comboTimer = 5.0;
      this.physics.currentTrickName = 'NO WAY HOME TRIO SWING!';

      this.cameraCtrl.yaw = landingYaw;
      this.cameraCtrl.pitch = 0.15;
    };

    this.vfx.applyTimeOfDay(this.settings.timeOfDay, this.scene, this.dirLight, this.hemiLight);

    this.setupEventListeners();
  }

  public triggerCutscene(): void {
    if (this.cutscene.isActive) return;
    this.player.mesh.visible = false;
    this.cutscene.start();
  }

  public skipCutscene(): void {
    if (this.cutscene.isActive) {
      this.cutscene.stop(false);
    }
  }

  public shootWeb(): void {
    sound.ensureContext();
    const wristPos = this.player.getActiveWebEmitterPos();
    const forwardDir = this.cameraCtrl.getForwardVector();

    const hit = this.city.raycastAim(this.physics.position, forwardDir, 300);
    const targetPos = hit ? hit.point : this.physics.position.clone().addScaledVector(forwardDir, 120);
    const normal = hit ? hit.normal : new THREE.Vector3(0, 1, 0);

    this.webShotManager.shootWeb(wristPos, targetPos, normal);

    this.player.triggerShootPose(this.physics.swingArm === 'right' ? 'right' : 'left');

    this.physics.score += 75;
    this.physics.comboCount = Math.max(1, this.physics.comboCount + 1);
    this.physics.comboTimer = 3.5;
    this.physics.currentTrickName = 'WEB SHOT!';
  }

  public triggerSlingshot(): boolean {
    if (this.cutscene.isActive) return false;
    sound.ensureContext();
    return this.physics.performSlingshot(this.city, this.cameraCtrl.yaw, this.cameraCtrl.pitch);
  }

  public triggerAirTrick(): void {
    sound.ensureContext();
    if (this.physics.isGrounded) {
      this.physics.isGrounded = false;
      this.physics.velocity.y = 18.0;
    }
    this.physics.performAirTrick();
  }

  private setupEventListeners(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('resize', this.handleResize);

    const canvas = this.renderer.domElement;
    canvas.addEventListener('mousedown', this.handleMouseDown);
    canvas.addEventListener('mouseup', this.handleMouseUp);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('mousemove', this.handleMouseMove);

    document.addEventListener('pointerlockchange', () => {
      this.cameraCtrl.isPointerLocked = document.pointerLockElement === canvas;
    });
  }

  public requestPointerLock(): void {
    sound.ensureContext();
    const canvas = this.renderer.domElement;
    if (document.pointerLockElement !== canvas) {
      canvas.requestPointerLock().catch(() => {
      });
    }
  }

  public exitPointerLock(): void {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    sound.ensureContext();
    const key = e.key.toLowerCase();

    if (key === 'w' || key === 'arrowup') this.keys.forward = true;
    if (key === 's' || key === 'arrowdown') this.keys.backward = true;
    if (key === 'a' || key === 'arrowleft') this.keys.left = true;
    if (key === 'd' || key === 'arrowright') this.keys.right = true;
    if (key === ' ') {
      this.keys.jump = true;
      this.keys.swing = true;
      e.preventDefault();
    }
    if (key === 'shift') {
      this.keys.dive = true;
      e.preventDefault();
    }
    if (key === 'e' || key === 'x') {
      this.triggerSlingshot();
    }
    if (key === 'f' || key === 'c') {
      this.shootWeb();
    }
    if (key === 'q') {
      this.keys.trick = true;
    }
    if (key === 't') {
      if (this.cutscene.isActive) {
        this.skipCutscene();
      } else {
        this.triggerCutscene();
      }
    }
    if (key === 'escape') {
      if (this.cutscene.isActive) {
        this.skipCutscene();
      }
    }
    if (key === 'r') {
      this.physics.resetToStartPosition();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    const key = e.key.toLowerCase();

    if (key === 'w' || key === 'arrowup') this.keys.forward = false;
    if (key === 's' || key === 'arrowdown') this.keys.backward = false;
    if (key === 'a' || key === 'arrowleft') this.keys.left = false;
    if (key === 'd' || key === 'arrowright') this.keys.right = false;
    if (key === ' ') {
      this.keys.jump = false;
      this.keys.swing = false;
    }
    if (key === 'shift') this.keys.dive = false;
    if (key === 'e') this.keys.webZip = false;
    if (key === 'q') this.keys.trick = false;
  };

  private handleMouseDown = (e: MouseEvent): void => {
    sound.ensureContext();
    if (e.button === 0) {
      this.isMouseDown = true;
      this.keys.swing = true;
    } else if (e.button === 2) {
      this.isRightMouseDown = true;
      this.keys.webZip = true;
    } else if (e.button === 1) {
      this.shootWeb();
    }
  };

  private handleMouseUp = (e: MouseEvent): void => {
    if (e.button === 0) {
      this.isMouseDown = false;
      this.keys.swing = false;
    } else if (e.button === 2) {
      this.isRightMouseDown = false;
      this.keys.webZip = false;
    }
  };

  private handleMouseMove = (e: MouseEvent): void => {
    if (this.cameraCtrl.isPointerLocked || (this.isMouseDown && !this.keys.swing)) {
      this.cameraCtrl.onMouseMove(e.movementX, e.movementY);
    } else if (!this.cameraCtrl.isPointerLocked && (e.buttons === 1 || e.buttons === 4)) {
      this.cameraCtrl.onMouseMove(e.movementX, e.movementY);
    }
  };

  private handleResize = (): void => {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.cameraCtrl.camera.aspect = width / height;
    this.cameraCtrl.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.loop();
  }

  public stop(): void {
    this.isRunning = false;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  private loop = (): void => {
    if (!this.isRunning) return;

    const now = performance.now();
    const delta = Math.min(0.1, (now - this.lastTime) / 1000);
    this.lastTime = now;

    this.frameCount++;
    if (now - this.fpsTimer >= 1000) {
      this.currentFps = Math.round((this.frameCount * 1000) / (now - this.fpsTimer));
      this.frameCount = 0;
      this.fpsTimer = now;
    }

    if (this.cutscene.isActive) {
      this.cutscene.update(delta, this.cameraCtrl.camera);
      this.city.update(delta);
      this.renderer.render(this.scene, this.cameraCtrl.camera);

      const cState = this.cutscene.getState();
      if (this.onStatsUpdate) {
        this.onStatsUpdate(
          {
            speedKmh: 140,
            altitudeMeters: Math.round(this.cameraCtrl.camera.position.y),
            score: this.physics.score,
            combo: this.physics.comboCount,
            comboTimer: 5.0,
            maxSpeedKmh: Math.round(this.physics.maxSpeedRecorded),
            highestAltitude: Math.round(this.physics.highestAltRecorded),
            swingsCount: this.physics.totalSwings,
            webLength: 45,
            isAttached: true,
            state: 'swinging',
            activeTrick: { name: '3 SPIDER-MEN SWING', points: 1000, id: 'nwh_trio' },
            targetAnchor: null,
            isCutsceneActive: true,
            cutsceneShotName: cState.shotName,
            cutsceneProgress: cState.progress,
            isNearBeacon: false,
          },
          this.currentFps
        );
      }

      this.animFrameId = requestAnimationFrame(this.loop);
      return;
    }

    const aimDir = this.cameraCtrl.getForwardVector();
    this.currentTargetAnchor = this.city.findOptimalAnchor(
      this.physics.position,
      aimDir,
      this.physics.maxRopeLength
    );

    if (!this.currentTargetAnchor) {
      const closeWeb = this.webShotManager.findClosestWeb(this.physics.position, aimDir);
      if (closeWeb) {
        this.currentTargetAnchor = closeWeb.anchor;
      }
    }

    const combinedInputs = {
      forward: this.keys.forward,
      backward: this.keys.backward,
      left: this.keys.left,
      right: this.keys.right,
      jump: this.keys.jump,
      swing: this.keys.swing,
      dive: this.keys.dive,
      webZip: this.keys.webZip,
      trick: this.keys.trick,
      cameraYaw: this.cameraCtrl.yaw,
    };

    this.physics.update(delta, combinedInputs, this.city, this.currentTargetAnchor);

    this.city.update(delta);
    this.webShotManager.update(delta);

    this.player.mesh.position.copy(this.physics.position);
    this.player.mesh.rotation.y = this.physics.rotation.y;
    this.player.setSwingArm(this.physics.swingArm);
    this.player.updateAnimation(
      this.physics.state,
      this.physics.velocity,
      delta,
      this.physics.currentAnchor ? this.physics.currentAnchor.position : null,
      this.physics.bankAngle,
      this.physics.pitchAngle,
      this.physics.trickIndex,
      this.physics.getTrickProgress()
    );
    this.player.mesh.updateMatrixWorld(true);

    if (this.physics.state === 'slingshot_charge') {
      const leftWrist = this.player.leftHand.getWorldPosition(new THREE.Vector3());
      const rightWrist = this.player.rightHand.getWorldPosition(new THREE.Vector3());
      this.webRenderer.updateSlingshotWebs(
        leftWrist,
        rightWrist,
        this.physics.slingshotAnchors,
        this.physics.getSlingshotProgress()
      );
    } else {
      const isSwinging = (this.physics.state === 'swinging' || this.physics.state === 'web_zipping') && this.physics.currentAnchor !== null;
      if (isSwinging && this.physics.currentAnchor) {
        const wristPos = this.player.getActiveWebEmitterPos();
        this.webRenderer.updateActiveWeb(wristPos, this.physics.currentAnchor.position, this.physics.webTension);
      } else {
        if (this.physics.currentAnchor === null) {
          const wristPos = this.player.getActiveWebEmitterPos();
          this.webRenderer.releaseActiveWeb(wristPos, wristPos);
        }
      }
    }
    this.webRenderer.update(delta);

    const isSwingingState = (this.physics.state === 'swinging' || this.physics.state === 'web_zipping') && this.physics.currentAnchor !== null;
    this.cameraCtrl.update(
      this.physics.position,
      this.physics.velocity,
      delta,
      isSwingingState
    );

    const speedKmh = this.physics.velocity.length() * 3.6;
    this.vfx.updateSpeedLines(
      this.cameraCtrl.camera,
      speedKmh,
      delta,
      this.settings.speedLines
    );
    this.vfx.update(delta, this.physics.position);

    this.vfx.updateTargetReticle(
      this.physics.currentAnchor ? null : this.currentTargetAnchor,
      this.cameraCtrl.camera,
      delta
    );

    this.renderer.render(this.scene, this.cameraCtrl.camera);

    const beaconDist = this.physics.position.distanceTo(new THREE.Vector3(0, 95, 30));
    const isNearBeacon = beaconDist < 45;

    if (this.onStatsUpdate) {
      this.onStatsUpdate(
        {
          speedKmh: Math.round(speedKmh),
          altitudeMeters: Math.max(0, Math.round(this.physics.position.y)),
          score: this.physics.score,
          combo: this.physics.comboCount,
          comboTimer: Math.max(0, this.physics.comboTimer),
          maxSpeedKmh: Math.round(this.physics.maxSpeedRecorded),
          highestAltitude: Math.round(this.physics.highestAltRecorded),
          swingsCount: this.physics.totalSwings,
          webLength: Math.round(this.physics.ropeLength),
          isAttached: isSwingingState,
          state: this.physics.state,
          activeTrick: this.physics.currentTrickName
            ? { name: this.physics.currentTrickName, points: 250, id: 'trick' }
            : null,
          targetAnchor: this.currentTargetAnchor,
          isCutsceneActive: false,
          isNearBeacon,
          slingshotCooldown: this.physics.slingshotCooldown,
          slingshotMaxCooldown: this.physics.slingshotMaxCooldown,
          slingshotProgress: this.physics.getSlingshotProgress(),
          isSlingshotReady: this.physics.slingshotCooldown <= 0,
        },
        this.currentFps
      );
    }

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  public updateSettings(newSettings: Partial<GameSettings>): void {
    this.settings = { ...this.settings, ...newSettings };

    if (newSettings.suitType) {
      this.player.setSuit(newSettings.suitType);
    }
    if (newSettings.timeOfDay) {
      this.vfx.applyTimeOfDay(newSettings.timeOfDay, this.scene, this.dirLight, this.hemiLight);
    }
    if (newSettings.soundEnabled !== undefined) {
      sound.setSoundEnabled(newSettings.soundEnabled);
    }
    if (newSettings.musicEnabled !== undefined) {
      sound.toggleMusic(newSettings.musicEnabled);
    }
    if (newSettings.masterVolume !== undefined) {
      sound.setMasterVolume(newSettings.masterVolume);
    }
    if (newSettings.mouseSensitivity !== undefined) {
      this.cameraCtrl.mouseSensitivity = newSettings.mouseSensitivity;
    }
    if (newSettings.invertY !== undefined) {
      this.cameraCtrl.invertY = newSettings.invertY;
    }
    if (newSettings.fovDynamic !== undefined) {
      this.cameraCtrl.dynamicFovEnabled = newSettings.fovDynamic;
    }
  }

  public setTimeOfDay(time: TimeOfDay): void {
    this.settings.timeOfDay = time;
    this.vfx.applyTimeOfDay(time, this.scene, this.dirLight, this.hemiLight);
  }

  public dispose(): void {
    this.stop();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('mousemove', this.handleMouseMove);

    this.webRenderer.dispose();
    this.webShotManager.dispose();
    this.vfx.dispose();
    this.renderer.dispose();
    sound.stopMusic();

    if (this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
  }
}

