/**
 * Spider-Man Vice City 3D Web-Swinging - Type Definitions
 */
import * as THREE from 'three';

export type TimeOfDay = 
  | 'manhattan_day' 
  | 'manhattan_sunset' 
  | 'manhattan_night' 
  | 'manhattan_overcast'
  | 'vice_sunset' 
  | 'neon_night' 
  | 'miami_noon' 
  | 'golden_dusk';

export type SuitType = 'miles_morales' | 'classic' | 'symbiote' | 'spider_2099' | 'iron_spider';

export interface WebAnchor {
  position: THREE.Vector3;
  buildingIndex: number;
  normal: THREE.Vector3;
  distance: number;
  valid: boolean;
}

export type MovementState = 
  | 'idle'
  | 'running'
  | 'jumping'
  | 'falling'
  | 'swinging'
  | 'diving'
  | 'web_zipping'
  | 'wall_running'
  | 'trick_spin'
  | 'hero_landing'
  | 'slingshot_charge'
  | 'slingshot_launch';

export interface TrickInfo {
  name: string;
  points: number;
  id: string;
}

export interface PlayerStats {
  speedKmh: number;
  altitudeMeters: number;
  score: number;
  combo: number;
  comboTimer: number;
  maxSpeedKmh: number;
  highestAltitude: number;
  swingsCount: number;
  webLength: number;
  isAttached: boolean;
  state: MovementState;
  activeTrick: TrickInfo | null;
  targetAnchor: WebAnchor | null;
  isCutsceneActive?: boolean;
  cutsceneShotName?: string;
  cutsceneProgress?: number;
  isNearBeacon?: boolean;
  slingshotCooldown?: number;
  slingshotMaxCooldown?: number;
  slingshotProgress?: number;
  isSlingshotReady?: boolean;
}

export interface BuildingData {
  mesh: THREE.Mesh;
  box: THREE.Box3;
  position: THREE.Vector3;
  size: THREE.Vector3;
  height: number;
  neonColor: number;
  type: 'residential' | 'corporate' | 'hotel' | 'tower';
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  masterVolume: number;
  fovDynamic: boolean;
  speedLines: boolean;
  mouseSensitivity: number;
  invertY: boolean;
  timeOfDay: TimeOfDay;
  suitType: SuitType;
  showFps: boolean;
  autoWebAssist: boolean;
}
