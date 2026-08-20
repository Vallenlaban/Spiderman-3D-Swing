import * as THREE from 'three';

export class CameraController {
  public camera: THREE.PerspectiveCamera;
  
  private smoothedPlayerPos: THREE.Vector3 = new THREE.Vector3(0, 85, 30);
  private currentLookTarget: THREE.Vector3 = new THREE.Vector3(0, 85, 30);
  private targetCamPos: THREE.Vector3 = new THREE.Vector3(0, 88, 38);

  public yaw: number = 0; // Horizontal rotation around player
  public pitch: number = 0.18; // Vertical elevation angle
  public distance: number = 7.2; // Distance behind Spider-Man
  public heightOffset: number = 1.6;

  public followDamping: number = 9.0;
  public lookDamping: number = 12.0;
  public minPitch: number = -0.70; // Looking up
  public maxPitch: number = 1.30; // Looking down

  public baseFov: number = 65;
  public maxFov: number = 88;
  public dynamicFovEnabled: boolean = true;
  private currentFov: number = 65;

  public isPointerLocked: boolean = false;
  public mouseSensitivity: number = 0.0022;
  public invertY: boolean = false;

  constructor(fov: number = 65, aspect: number = window.innerWidth / window.innerHeight) {
    this.camera = new THREE.PerspectiveCamera(fov, aspect, 0.2, 2000);
    this.camera.position.set(0, 88, 38);
    this.currentFov = fov;
  }

  public onMouseMove(deltaX: number, deltaY: number): void {
    this.yaw -= deltaX * this.mouseSensitivity;
    
    const ySign = this.invertY ? -1 : 1;
    this.pitch += deltaY * this.mouseSensitivity * ySign;
    this.pitch = THREE.MathUtils.clamp(this.pitch, this.minPitch, this.maxPitch);
  }

  private currentUp: THREE.Vector3 = new THREE.Vector3(0, 1, 0);

  public update(
    playerPos: THREE.Vector3,
    playerVelocity: THREE.Vector3,
    delta: number,
    isSwinging: boolean
  ): void {
    const dt = THREE.MathUtils.clamp(delta, 0.001, 0.033);
    const speed = playerVelocity.length();
    const speedKmh = speed * 3.6;

    if (this.dynamicFovEnabled) {
      const speedFactor = THREE.MathUtils.clamp((speedKmh - 25) / 80, 0, 1);
      const targetFov = this.baseFov + speedFactor * (this.maxFov - this.baseFov);
      this.currentFov = THREE.MathUtils.lerp(this.currentFov, targetFov, dt * 5.0);
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    this.smoothedPlayerPos.lerp(playerPos, dt * 16.0);

    const speedNorm = THREE.MathUtils.clamp((speedKmh - 20) / 100, 0, 1);
    const dynamicDistance = this.distance + speedNorm * 1.8;

    const cosPitch = Math.cos(this.pitch);
    const sinPitch = Math.sin(this.pitch);
    const sinYaw = Math.sin(this.yaw);
    const cosYaw = Math.cos(this.yaw);

    const offsetX = sinYaw * cosPitch * dynamicDistance;
    const offsetY = sinPitch * dynamicDistance + this.heightOffset;
    const offsetZ = cosYaw * cosPitch * dynamicDistance;

    this.targetCamPos.set(
      this.smoothedPlayerPos.x + offsetX,
      this.smoothedPlayerPos.y + offsetY,
      this.smoothedPlayerPos.z + offsetZ
    );

    if (this.targetCamPos.y < 0.6) {
      this.targetCamPos.y = 0.6;
    }

    const posLerpAlpha = 1.0 - Math.exp(-this.followDamping * dt);
    this.camera.position.lerp(this.targetCamPos, posLerpAlpha);

    if (this.camera.position.y < 0.6) {
      this.camera.position.y = 0.6;
    }

    const desiredLook = new THREE.Vector3(
      this.smoothedPlayerPos.x,
      this.smoothedPlayerPos.y + 1.25,
      this.smoothedPlayerPos.z
    );

    const horizVel = new THREE.Vector3(playerVelocity.x, 0, playerVelocity.z);
    if (horizVel.lengthSq() > 1.0) {
      horizVel.normalize();
      const leadDist = THREE.MathUtils.clamp(speed * 0.05, 0, 2.2);
      desiredLook.addScaledVector(horizVel, leadDist);
    }

    const lookLerpAlpha = 1.0 - Math.exp(-this.lookDamping * dt);
    this.currentLookTarget.lerp(desiredLook, lookLerpAlpha);

    let targetUpX = 0;
    if (isSwinging && speedKmh > 30) {
      const camRight = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      const latSpeed = playerVelocity.dot(camRight);
      targetUpX = THREE.MathUtils.clamp(-latSpeed * 0.003, -0.055, 0.055);
    }

    const targetUpVec = new THREE.Vector3(targetUpX, 1.0, 0).normalize();
    this.currentUp.lerp(targetUpVec, dt * 6.0);
    this.camera.up.copy(this.currentUp);

    this.camera.lookAt(this.currentLookTarget);
  }

  public getForwardVector(): THREE.Vector3 {
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    return forward;
  }
}

