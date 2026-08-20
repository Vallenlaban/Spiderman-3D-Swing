import * as THREE from 'three';
import { MovementState, WebAnchor } from '../types/game';
import { CityGenerator } from './cityGenerator';
import { sound } from './audioSynth';

export class PhysicsEngine {
  public readonly gravity = -28.0; // m/s^2 (snappy superhero gravity)
  public readonly airDrag = 0.997;
  public readonly groundFriction = 0.88;
  public readonly maxSpeed = 72.0; // ~260 km/h
  public readonly diveGravity = -48.0;

  public position: THREE.Vector3 = new THREE.Vector3(0, 95, 30);
  public velocity: THREE.Vector3 = new THREE.Vector3(0, 3, 24);
  public rotation: THREE.Euler = new THREE.Euler(0, 0, 0, 'YXZ');
  public bankAngle: number = 0; // Roll tilt when swinging
  public pitchAngle: number = 0; // Forward lean
  public state: MovementState = 'falling';

  public currentAnchor: WebAnchor | null = null;
  public ropeLength: number = 0;
  public minRopeLength: number = 8;
  public maxRopeLength: number = 180;
  public swingArm: 'left' | 'right' = 'right';
  public swingTimer: number = 0;
  public webTension: number = 0; // 0 to 1 tension factor

  public isGrounded: boolean = false;
  public groundHeight: number = 1.0;

  private jumpCooldown: number = 0;
  public heroLandingTimer: number = 0;

  public slingshotCooldown: number = 0;
  public readonly slingshotMaxCooldown: number = 15.0;
  public slingshotAnchors: THREE.Vector3[] = [];
  public slingshotChargeTimer: number = 0;
  public readonly slingshotChargeDuration: number = 1.05;
  public slingshotLaunchTimer: number = 0;
  public slingshotOriginPos: THREE.Vector3 = new THREE.Vector3();
  public slingshotLaunchDir: THREE.Vector3 = new THREE.Vector3(0, 0, -1);

  public onHeroLanding?: (pos: THREE.Vector3, normal: THREE.Vector3, speedKmh: number) => void;
  public onPointLaunch?: (pos: THREE.Vector3, dir: THREE.Vector3) => void;
  public onSlingshotCharge?: (pos: THREE.Vector3, anchors: THREE.Vector3[]) => void;
  public onSlingshotLaunch?: (pos: THREE.Vector3, dir: THREE.Vector3, speedKmh: number) => void;

  public comboCount: number = 0;
  public comboTimer: number = 0;
  public score: number = 0;
  public totalSwings: number = 0;
  public maxSpeedRecorded: number = 0;
  public highestAltRecorded: number = 0;
  public currentTrickName: string | null = null;
  public trickTimer: number = 0;
  public trickDuration: number = 0.72;
  public trickIndex: number = 0;

  public getTrickProgress(): number {
    if (this.trickTimer <= 0) return 1.0;
    return Math.min(1.0, Math.max(0.0, 1.0 - (this.trickTimer / this.trickDuration)));
  }

  constructor() {
    this.resetToStartPosition();
  }

  public resetToStartPosition(): void {
    this.position.set(0, 95, 30);
    this.velocity.set(0, 3, 24);
    this.state = 'falling';
    this.currentAnchor = null;
    this.ropeLength = 0;
    this.swingTimer = 0;
    this.bankAngle = 0;
    this.pitchAngle = 0;
  }

  public update(
    delta: number,
    inputs: {
      forward: boolean;
      backward: boolean;
      left: boolean;
      right: boolean;
      jump: boolean;
      swing: boolean;
      dive: boolean;
      webZip: boolean;
      trick: boolean;
      cameraYaw: number;
    },
    city: CityGenerator,
    bestTarget: WebAnchor | null
  ): void {
    const dt = THREE.MathUtils.clamp(delta, 0.001, 0.033);

    if (this.jumpCooldown > 0) {
      this.jumpCooldown -= dt;
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
        this.currentTrickName = null;
      }
    }

    if (this.trickTimer > 0) {
      this.trickTimer -= dt;
    }

    if (this.slingshotCooldown > 0) {
      this.slingshotCooldown = Math.max(0, this.slingshotCooldown - dt);
    }

    if (inputs.webZip && bestTarget && this.state !== 'web_zipping' && this.state !== 'slingshot_charge') {
      this.performWebZip(bestTarget);
    }

    if (this.state === 'slingshot_charge') {
      this.updateSlingshotChargePhysics(dt);
    } else if (this.state === 'slingshot_launch') {
      this.updateSlingshotLaunchPhysics(dt, inputs);
    } else if (inputs.swing) {
      if (!this.currentAnchor && bestTarget && bestTarget.valid && this.jumpCooldown <= 0) {
        if (this.isGrounded) {
          this.isGrounded = false;
          const fwd = new THREE.Vector3(-Math.sin(inputs.cameraYaw), 0, -Math.cos(inputs.cameraYaw));
          this.velocity.y = 22.0;
          this.velocity.addScaledVector(fwd, 16.0);
        }
        this.attachWeb(bestTarget, inputs.cameraYaw, inputs);
      }
    } else {
      if (this.currentAnchor) {
        this.detachWeb(inputs.cameraYaw, inputs);
      }
    }

    if (this.state === 'slingshot_charge') {
    } else if (this.state === 'slingshot_launch') {
    } else if (this.state === 'swinging') {
      if (this.currentAnchor) {
        this.updateSwingingPhysics(dt, inputs);
      } else if (bestTarget && bestTarget.valid) {
        this.attachWeb(bestTarget, inputs.cameraYaw, inputs);
        this.updateSwingingPhysics(dt, inputs);
      } else {
        this.state = 'falling';
        this.updateFreeMovementPhysics(dt, inputs);
      }
    } else if (this.state === 'web_zipping') {
      this.updateWebZipPhysics(dt);
    } else {
      this.updateFreeMovementPhysics(dt, inputs);
    }

    if (inputs.trick && this.state !== 'slingshot_charge' && this.state !== 'slingshot_launch') {
      if (this.isGrounded) {
        this.isGrounded = false;
        this.velocity.y = 18.0;
        this.performAirTrick();
      } else if (this.state === 'swinging' && this.currentAnchor) {
        this.detachWeb(inputs.cameraYaw, inputs);
        this.performAirTrick();
      } else {
        this.performAirTrick();
      }
    }

    if (this.state !== 'swinging' && this.state !== 'slingshot_charge') {
      this.position.addScaledVector(this.velocity, dt);
    }

    this.handleCollisions(city);

    this.updateFacingRotation(inputs, dt);

    const currentSpeedKmh = this.velocity.length() * 3.6;
    if (currentSpeedKmh > this.maxSpeedRecorded) {
      this.maxSpeedRecorded = currentSpeedKmh;
    }
    if (this.position.y > this.highestAltRecorded) {
      this.highestAltRecorded = this.position.y;
    }

    sound.updateWindSpeed(currentSpeedKmh);
  }

  private attachWeb(
    target: WebAnchor,
    cameraYaw: number,
    inputs: { forward: boolean; backward: boolean; left: boolean; right: boolean }
  ): void {
    this.currentAnchor = target;
    const toAnchor = target.position.clone().sub(this.position);
    const dist = toAnchor.length();

    this.ropeLength = Math.max(this.minRopeLength, dist);
    this.state = 'swinging';
    this.swingTimer = 0;
    this.webTension = 1.0;

    const toAnchorLocal = toAnchor.clone();
    const cosY = Math.cos(-cameraYaw);
    const sinY = Math.sin(-cameraYaw);
    const localX = toAnchorLocal.x * cosY - toAnchorLocal.z * sinY;
    this.swingArm = localX >= 0 ? 'right' : 'left';

    this.totalSwings++;
    sound.playThwip();

    const rHat = toAnchor.clone().negate().normalize();
    const vRadial = this.velocity.dot(rHat);
    if (vRadial > 0) {
      this.velocity.sub(rHat.clone().multiplyScalar(vRadial));
    }

    const horizSpeed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z);
    if (horizSpeed < 14) {
      const fwd = new THREE.Vector3(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw)).normalize();
      const right = new THREE.Vector3(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw)).normalize();
      
      const initDir = new THREE.Vector3();
      if (inputs.forward) initDir.add(fwd);
      if (inputs.backward) initDir.sub(fwd);
      if (inputs.right) initDir.add(right);
      if (inputs.left) initDir.sub(right);
      if (initDir.lengthSq() < 0.001) initDir.copy(fwd);
      initDir.normalize();

      this.velocity.addScaledVector(initDir, 16.0);
    }
  }

  private detachWeb(
    cameraYaw: number,
    inputs: { forward: boolean; backward: boolean; left: boolean; right: boolean }
  ): void {
    if (!this.currentAnchor) return;

    sound.playRelease();
    this.jumpCooldown = 0.12;

    const isMovingUpward = this.velocity.y > -2.0;

    if (isMovingUpward || this.swingTimer > 0.30) {
      const fwd = new THREE.Vector3(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw)).normalize();
      const right = new THREE.Vector3(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw)).normalize();

      const launchDir = new THREE.Vector3();
      if (inputs.forward) launchDir.add(fwd);
      if (inputs.backward) launchDir.sub(fwd);
      if (inputs.right) launchDir.add(right);
      if (inputs.left) launchDir.sub(right);
      if (launchDir.lengthSq() < 0.001) launchDir.copy(fwd);
      launchDir.normalize();

      const verticalBoost = Math.max(14.0, this.velocity.y * 1.15 + 9.5);
      this.velocity.y = Math.min(36.0, verticalBoost);

      this.velocity.x = this.velocity.x * 1.14 + launchDir.x * 4.2;
      this.velocity.z = this.velocity.z * 1.14 + launchDir.z * 4.2;

      this.addComboScore('PERFECT RELEASE!', 200);
    }

    this.currentAnchor = null;
    this.ropeLength = 0;
    this.state = 'falling';
    this.webTension = 0;
  }

  private updateSwingingPhysics(
    dt: number,
    inputs: { forward: boolean; backward: boolean; left: boolean; right: boolean; cameraYaw: number }
  ): void {
    if (!this.currentAnchor) return;

    this.swingTimer += dt;

    const rVec = this.position.clone().sub(this.currentAnchor.position);
    const currentDist = rVec.length();

    if (currentDist < 0.01) return;

    const rHat = rVec.clone().normalize();

    const gravityVec = new THREE.Vector3(0, this.gravity, 0);
    const radialGravity = gravityVec.dot(rHat);
    const tangentialGravity = gravityVec.clone().sub(rHat.clone().multiplyScalar(radialGravity));
    this.velocity.addScaledVector(tangentialGravity, dt);

    const fwd = new THREE.Vector3(
      -Math.sin(inputs.cameraYaw),
      0,
      -Math.cos(inputs.cameraYaw)
    ).normalize();

    const right = new THREE.Vector3(
      Math.cos(inputs.cameraYaw),
      0,
      -Math.sin(inputs.cameraYaw)
    ).normalize();

    const inputSteer = new THREE.Vector3();
    if (inputs.forward) inputSteer.add(fwd);
    if (inputs.backward) inputSteer.sub(fwd);
    if (inputs.right) inputSteer.add(right);
    if (inputs.left) inputSteer.sub(right);

    const hasSteerInput = inputSteer.lengthSq() > 0.001;
    if (hasSteerInput) {
      inputSteer.normalize();
    }

    let steerTangent = inputSteer.clone();
    steerTangent.sub(rHat.clone().multiplyScalar(steerTangent.dot(rHat)));
    if (steerTangent.lengthSq() > 0.001) {
      steerTangent.normalize();
    }

    let swingTangent = this.velocity.clone();
    swingTangent.sub(rHat.clone().multiplyScalar(swingTangent.dot(rHat)));
    if (swingTangent.lengthSq() > 0.001) {
      swingTangent.normalize();
    } else {
      swingTangent.copy(fwd);
    }

    if (hasSteerInput) {
      const steerForce = 36.0;
      this.velocity.addScaledVector(steerTangent, steerForce * dt);
    } else {
      const naturalForce = 19.0;
      this.velocity.addScaledVector(swingTangent, naturalForce * dt);
    }

    if (inputs.forward && this.ropeLength > this.minRopeLength) {
      this.ropeLength = Math.max(this.minRopeLength, this.ropeLength - 18.0 * dt);
    } else if (inputs.backward && this.ropeLength < this.maxRopeLength) {
      this.ropeLength = Math.min(this.maxRopeLength, this.ropeLength + 16.0 * dt);
    }

    const isAtLowestArc = rHat.y < -0.20;
    const isAscending = this.velocity.y > -1.5;
    if (isAtLowestArc && isAscending) {
      this.velocity.y += 28.0 * dt;
      const horizDir = new THREE.Vector3(this.velocity.x, 0, this.velocity.z).normalize();
      if (horizDir.lengthSq() > 0.001) {
        this.velocity.addScaledVector(horizDir, 14.0 * dt);
      }
    }

    const vRadial = this.velocity.dot(rHat);
    if (vRadial > 0) {
      this.velocity.sub(rHat.clone().multiplyScalar(vRadial));
    }

    const speed = this.velocity.length();
    this.webTension = THREE.MathUtils.clamp((speed * speed) / (this.ropeLength * 12.0) + (isAtLowestArc ? 0.5 : 0.3), 0.4, 1.0);

    this.position.addScaledVector(this.velocity, dt);

    const updatedRVec = this.position.clone().sub(this.currentAnchor.position);
    const updatedDist = updatedRVec.length();

    if (updatedDist >= this.ropeLength) {
      const updatedRHat = updatedRVec.normalize();
      this.position.copy(this.currentAnchor.position).addScaledVector(updatedRHat, this.ropeLength);

      const vDotR = this.velocity.dot(updatedRHat);
      if (vDotR > 0) {
        this.velocity.sub(updatedRHat.clone().multiplyScalar(vDotR));
      }
    }

    this.velocity.multiplyScalar(this.airDrag);

    if (this.velocity.length() > this.maxSpeed) {
      this.velocity.setLength(this.maxSpeed);
    }
  }

  private performWebZip(target: WebAnchor): void {
    this.currentAnchor = target;
    this.state = 'web_zipping';
    sound.playWebZip();

    const dir = target.position.clone().sub(this.position).normalize();
    this.velocity.copy(dir).multiplyScalar(48.0);
    this.addComboScore('WEB ZIP!', 100);
  }

  private updateWebZipPhysics(dt: number): void {
    if (!this.currentAnchor) {
      this.state = 'falling';
      return;
    }

    const toAnchor = this.currentAnchor.position.clone().sub(this.position);
    const dist = toAnchor.length();

    if (dist < 6.5) {
      const dir = this.velocity.clone().setY(0).normalize();
      if (dir.lengthSq() < 0.001) dir.set(0, 0, 1);

      this.velocity.y = 26.0;
      this.velocity.x = dir.x * 24.0;
      this.velocity.z = dir.z * 24.0;

      sound.playPointLaunch();
      if (this.onPointLaunch) {
        this.onPointLaunch(this.position.clone(), dir);
      }

      this.currentAnchor = null;
      this.state = 'jumping';
      this.addComboScore('POINT LAUNCH!', 250);
    }
  }

  private updateFreeMovementPhysics(
    dt: number,
    inputs: {
      forward: boolean;
      backward: boolean;
      left: boolean;
      right: boolean;
      jump: boolean;
      dive: boolean;
      cameraYaw: number;
    }
  ): void {
    const fwd = new THREE.Vector3(-Math.sin(inputs.cameraYaw), 0, -Math.cos(inputs.cameraYaw));
    const right = new THREE.Vector3(Math.cos(inputs.cameraYaw), 0, -Math.sin(inputs.cameraYaw));

    if (this.isGrounded) {
      const hasMoveInput = inputs.forward || inputs.backward || inputs.left || inputs.right;

      if (this.heroLandingTimer > 0) {
        this.heroLandingTimer -= dt;
        this.state = 'hero_landing';

        this.velocity.x *= (0.88 - dt * 2.2);
        this.velocity.z *= (0.88 - dt * 2.2);
        this.velocity.y = 0;

        if (hasMoveInput || inputs.jump) {
          if (this.heroLandingTimer < 0.38) {
            this.heroLandingTimer = 0;
          }
        }
        return;
      }

      this.state = hasMoveInput ? 'running' : 'idle';

      this.velocity.x *= this.groundFriction;
      this.velocity.z *= this.groundFriction;

      const moveDir = new THREE.Vector3();
      if (inputs.forward) moveDir.add(fwd);
      if (inputs.backward) moveDir.sub(fwd);
      if (inputs.right) moveDir.add(right);
      if (inputs.left) moveDir.sub(right);

      if (moveDir.lengthSq() > 0.001) {
        moveDir.normalize();
        this.velocity.addScaledVector(moveDir, 38.0 * dt);
      }

      if (inputs.jump && this.jumpCooldown <= 0) {
        this.velocity.y = 22.0;
        this.isGrounded = false;
        this.state = 'jumping';
        this.jumpCooldown = 0.2;
        sound.playJump();
      }
    } else {
      if (this.trickTimer > 0) {
        this.state = 'trick_spin';
        this.velocity.y += this.gravity * 0.45 * dt; // slight anti-gravity buoyancy during stunts

        const airSteer = new THREE.Vector3();
        if (inputs.forward) airSteer.add(fwd);
        if (inputs.backward) airSteer.sub(fwd);
        if (inputs.right) airSteer.add(right);
        if (inputs.left) airSteer.sub(right);

        if (airSteer.lengthSq() > 0.001) {
          airSteer.normalize();
          this.velocity.addScaledVector(airSteer, 14.0 * dt);
        }
      } else if (inputs.dive) {
        this.state = 'diving';
        this.velocity.y += this.diveGravity * dt;
        this.velocity.addScaledVector(fwd, 18.0 * dt);
      } else {
        this.state = this.velocity.y > 0 ? 'jumping' : 'falling';
        this.velocity.y += this.gravity * dt;

        const airSteer = new THREE.Vector3();
        if (inputs.forward) airSteer.add(fwd);
        if (inputs.backward) airSteer.sub(fwd);
        if (inputs.right) airSteer.add(right);
        if (inputs.left) airSteer.sub(right);

        if (airSteer.lengthSq() > 0.001) {
          airSteer.normalize();
          this.velocity.addScaledVector(airSteer, 24.0 * dt);
        }
      }

      this.velocity.multiplyScalar(this.airDrag);
    }
  }

  public performAirTrick(): void {
    if (this.trickTimer > 0.08) return;
    this.trickTimer = this.trickDuration;
    this.state = 'trick_spin';
    this.trickIndex = (this.trickIndex + 1) % 4;

    const tricks = [
      'SPIDEY FRONT FLIP',
      '360 CORKSCREW SPIN',
      'BARREL WEB ROLL',
      'SKY DIVE HURRICANE',
    ];
    const trickName = tricks[this.trickIndex];
    this.addComboScore(trickName, 250);
    sound.playTrick();
  }

  private addComboScore(trickName: string, pts: number): void {
    this.comboCount++;
    this.comboTimer = 3.5;
    this.currentTrickName = trickName;
    const multiplier = Math.min(5, 1 + (this.comboCount - 1) * 0.5);
    this.score += Math.floor(pts * multiplier);
  }

  private handleCollisions(city: CityGenerator): void {
    const col = city.checkBuildingCollision(this.position, 1.2);

    if (col.collides) {
      this.position.addScaledVector(col.normal, col.resolveDist);

      if (col.normal.y > 0.5) {
        if (this.state === 'swinging' && this.currentAnchor !== null) {
          if (this.velocity.y < 0) {
            this.velocity.y = 0;
          }
          this.isGrounded = false;
        } else {
          const fallSpeed = Math.abs(this.velocity.y);
          const horizSpeed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z);
          const totalSpeed = this.velocity.length();
          const speedKmh = totalSpeed * 3.6;

          if (!this.isGrounded) {
            if (fallSpeed > 6.0 || horizSpeed > 10.0 || totalSpeed > 12.0) {
              this.heroLandingTimer = Math.min(0.62, 0.42 + totalSpeed * 0.005);
              this.state = 'hero_landing';
              sound.playHeroLanding(speedKmh);

              if (this.onHeroLanding) {
                this.onHeroLanding(this.position.clone(), col.normal.clone(), speedKmh);
              }
              this.addComboScore('HERO 3-POINT LANDING!', 200);
            } else if (fallSpeed > 3.5 || horizSpeed > 5.0) {
              sound.playLand(speedKmh);
            }
          }

          this.isGrounded = true;
          this.velocity.y = Math.max(0, this.velocity.y);
        }
      } else {
        const vDotN = this.velocity.dot(col.normal);
        if (vDotN < 0) {
          this.velocity.addScaledVector(col.normal, -vDotN);
        }
      }
    } else {
      if (this.state !== 'swinging') {
        this.isGrounded = false;
      }
    }

    if (this.position.y <= 1.05) {
      if (this.state === 'swinging' && this.currentAnchor !== null) {
        this.position.y = 1.0;
        if (this.velocity.y < 0) {
          this.velocity.y = 0;
        }
        this.isGrounded = false;
      } else {
        const totalSpeed = this.velocity.length();
        const speedKmh = totalSpeed * 3.6;
        const fallSpeed = Math.abs(this.velocity.y);
        const horizSpeed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z);

        if (!this.isGrounded) {
          if (fallSpeed > 5.0 || horizSpeed > 9.0 || totalSpeed > 11.0) {
            this.heroLandingTimer = Math.min(0.62, 0.42 + totalSpeed * 0.005);
            this.state = 'hero_landing';
            sound.playHeroLanding(speedKmh);

            if (this.onHeroLanding) {
              this.onHeroLanding(this.position.clone(), new THREE.Vector3(0, 1, 0), speedKmh);
            }
            this.addComboScore('HERO 3-POINT LANDING!', 200);
          } else {
            sound.playLand(speedKmh);
          }
        }

        this.position.y = 1.0;
        this.velocity.y = 0;
        this.isGrounded = true;
      }
    }
  }

  private updateFacingRotation(
    inputs: { forward: boolean; backward: boolean; left: boolean; right: boolean; cameraYaw: number },
    dt: number
  ): void {
    const horizSpeed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z);

    let targetYaw = this.rotation.y;
    if (horizSpeed > 1.5) {
      targetYaw = Math.atan2(-this.velocity.x, -this.velocity.z) + Math.PI;
    } else {
      targetYaw = inputs.cameraYaw;
    }

    let diffYaw = targetYaw - this.rotation.y;
    while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
    while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;

    const turnRate = horizSpeed > 5 ? 14.0 : 9.0;
    this.rotation.y += diffYaw * Math.min(1.0, dt * turnRate);

    let targetBank = 0;
    if (inputs.left) targetBank += 0.55;
    if (inputs.right) targetBank -= 0.55;

    if (this.state === 'swinging' && this.currentAnchor) {
      const rVec = this.position.clone().sub(this.currentAnchor.position);
      const rHat = rVec.normalize();
      const right = new THREE.Vector3(Math.cos(this.rotation.y), 0, -Math.sin(this.rotation.y));
      const lateralComponent = rHat.dot(right);
      
      targetBank += THREE.MathUtils.clamp(-lateralComponent * 0.65, -0.55, 0.55);
      this.bankAngle = THREE.MathUtils.lerp(this.bankAngle, THREE.MathUtils.clamp(targetBank, -0.85, 0.85), dt * 10.0);

      let flightPitch = 0;
      if (horizSpeed > 1.0) {
        flightPitch = Math.atan2(-this.velocity.y, horizSpeed) * 0.75;
      }
      if (inputs.forward) flightPitch += 0.20;
      if (inputs.backward) flightPitch -= 0.20;

      const clampedPitch = THREE.MathUtils.clamp(flightPitch, -0.65, 0.75);
      this.pitchAngle = THREE.MathUtils.lerp(this.pitchAngle, clampedPitch, dt * 9.0);
    } else if (this.state === 'diving') {
      this.bankAngle = THREE.MathUtils.lerp(this.bankAngle, targetBank, dt * 8.0);
      this.pitchAngle = THREE.MathUtils.lerp(this.pitchAngle, 1.25, dt * 10.0);
    } else if (this.state === 'jumping' || this.state === 'falling') {
      let airPitch = THREE.MathUtils.clamp(-this.velocity.y * 0.015, -0.35, 0.45);
      this.bankAngle = THREE.MathUtils.lerp(this.bankAngle, targetBank * 0.6, dt * 8.0);
      this.pitchAngle = THREE.MathUtils.lerp(this.pitchAngle, airPitch, dt * 8.0);
    } else {
      this.bankAngle = THREE.MathUtils.lerp(this.bankAngle, targetBank * 0.3, dt * 8.0);
      this.pitchAngle = THREE.MathUtils.lerp(this.pitchAngle, 0, dt * 8.0);
    }
  }

  public performSlingshot(city: CityGenerator, cameraYaw: number, cameraPitch: number): boolean {
    if (this.slingshotCooldown > 0) {
      sound.playLand(); // Soft rejection thud
      return false;
    }

    if (this.currentAnchor) {
      this.currentAnchor = null;
      this.ropeLength = 0;
    }

    const cosPitch = Math.cos(cameraPitch);
    const sinPitch = Math.sin(cameraPitch);
    const aimDir = new THREE.Vector3(
      -Math.sin(cameraYaw) * cosPitch,
      sinPitch * 0.5 + 0.15, // Slight upward trajectory angle for epic clearance
      -Math.cos(cameraYaw) * cosPitch
    ).normalize();

    const anchors = city.findSlingshotAnchors(this.position, aimDir, 160);
    this.slingshotAnchors = anchors;

    this.slingshotOriginPos.copy(this.position);
    this.slingshotLaunchDir.copy(aimDir);
    this.state = 'slingshot_charge';
    this.slingshotChargeTimer = 0;
    this.velocity.set(0, 0, 0);
    this.isGrounded = false;

    sound.playSlingshotCharge();
    this.onSlingshotCharge?.(this.position, this.slingshotAnchors);

    return true;
  }

  private updateSlingshotChargePhysics(dt: number): void {
    this.slingshotChargeTimer += dt;
    const progress = Math.min(1.0, this.slingshotChargeTimer / this.slingshotChargeDuration);

    const easePull = Math.pow(progress, 1.6);
    const pullDistance = easePull * 5.8;

    const pullBackVec = this.slingshotLaunchDir.clone().negate().multiplyScalar(pullDistance);
    pullBackVec.y -= easePull * 0.6; // Slight catenary bowstring drop

    this.position.copy(this.slingshotOriginPos).add(pullBackVec);
    this.velocity.set(0, 0, 0);

    if (this.slingshotChargeTimer >= this.slingshotChargeDuration) {
      this.releaseSlingshot();
    }
  }

  public releaseSlingshot(): void {
    if (this.state !== 'slingshot_charge') return;

    this.state = 'slingshot_launch';
    this.slingshotLaunchTimer = 0.75;
    this.slingshotCooldown = this.slingshotMaxCooldown; // 15-second cooldown

    const launchSpeed = 68.0; // 68 m/s = 244.8 km/h
    this.velocity.copy(this.slingshotLaunchDir).multiplyScalar(launchSpeed);
    this.velocity.y += 8.5; // Upward buoyant loft

    sound.playSlingshotRelease();
    const speedKmh = this.velocity.length() * 3.6;
    this.onSlingshotLaunch?.(this.position, this.slingshotLaunchDir, speedKmh);

    this.addComboScore('EPIC 4-WEB SLINGSHOT LAUNCH!', 1500);
  }

  private updateSlingshotLaunchPhysics(
    dt: number,
    inputs: { forward: boolean; backward: boolean; left: boolean; right: boolean; cameraYaw: number }
  ): void {
    this.slingshotLaunchTimer -= dt;

    this.velocity.multiplyScalar(0.998);

    const fwd = new THREE.Vector3(-Math.sin(inputs.cameraYaw), 0, -Math.cos(inputs.cameraYaw)).normalize();
    const right = new THREE.Vector3(Math.cos(inputs.cameraYaw), 0, -Math.sin(inputs.cameraYaw)).normalize();
    if (inputs.left) this.velocity.addScaledVector(right, -18.0 * dt);
    if (inputs.right) this.velocity.addScaledVector(right, 18.0 * dt);
    if (inputs.forward) this.velocity.addScaledVector(fwd, 14.0 * dt);

    if (this.slingshotLaunchTimer <= 0) {
      this.state = 'falling';
    }
  }

  public getSlingshotProgress(): number {
    if (this.state === 'slingshot_charge') {
      return Math.min(1.0, this.slingshotChargeTimer / this.slingshotChargeDuration);
    }
    return 0;
  }
}

