import * as THREE from 'three';
import { TextureFactory } from './textures';
import { WebAnchor } from '../types/game';

export interface BuildingData {
  position: THREE.Vector3;
  size: THREE.Vector3;
  height: number;
  type: 'glass_tower' | 'brownstone_brick' | 'art_deco_spire' | 'wall_street_stone' | 'bridge_tower' | 'park_monument';
  mesh: THREE.Mesh | THREE.Group;
  box: THREE.Box3;
}

interface MovingVehicle {
  group: THREE.Group;
  speed: number;
  dir: THREE.Vector3;
  boundsMin: number;
  boundsMax: number;
  axis: 'x' | 'z';
}

export class CityGenerator {
  public scene: THREE.Scene;
  public buildings: BuildingData[] = [];
  public cityGroup: THREE.Group = new THREE.Group();
  public anchorHelperGroup: THREE.Group = new THREE.Group();

  public groundMesh: THREE.Mesh | null = null;
  public riverMesh: THREE.Mesh | null = null;
  private waterTexture: THREE.CanvasTexture | null = null;

  private movingVehicles: MovingVehicle[] = [];
  private animTimer: number = 0;
  private fountainParticles: THREE.Points | null = null;
  private beaconLights: THREE.MeshBasicMaterial[] = [];

  private readonly gridSize = 7; // 7x7 city blocks
  private readonly blockWidth = 55; // meters
  private readonly blockDepth = 55;
  private readonly streetWidth = 32; // Wide Manhattan multi-lane avenues

  constructor(scene?: THREE.Scene) {
    if (scene) {
      this.scene = scene;
      this.scene.add(this.cityGroup);
      this.scene.add(this.anchorHelperGroup);
    } else {
      this.scene = new THREE.Scene();
    }
  }

  public generate(scene?: THREE.Scene): void {
    if (scene) {
      this.scene = scene;
      this.scene.add(this.cityGroup);
      this.scene.add(this.anchorHelperGroup);
    }
    this.generateCity();
  }

  public generateCity(): void {
    this.createManhattanGround();
    this.createHudsonRiverWaterfront();
    this.generateCentralPark();
    this.generateSkyscrapers();
    this.generateSuspensionBridge();
    this.generateNYCBillboards();
    this.generateStreetProps();
    this.generateNYCSubwayAndFoodStands();
  }

  private createManhattanGround(): void {
    const totalSize = this.gridSize * (this.blockWidth + this.streetWidth) + 120;
    const roadTexture = TextureFactory.createNYCStreetTexture();
    roadTexture.repeat.set(totalSize / 35, totalSize / 35);

    const groundGeo = new THREE.PlaneGeometry(totalSize, totalSize);
    const groundMat = new THREE.MeshStandardMaterial({
      map: roadTexture,
      roughness: 0.85,
      metalness: 0.1,
    });

    this.groundMesh = new THREE.Mesh(groundGeo, groundMat);
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.position.set(-30, 0, 0);
    this.groundMesh.receiveShadow = true;
    this.cityGroup.add(this.groundMesh);
  }

  private createHudsonRiverWaterfront(): void {
    const riverWidth = 340;
    const riverLength = 1000;
    const riverStartX = 235;

    this.waterTexture = TextureFactory.createWaterTexture();
    this.waterTexture.repeat.set(8, 24);

    const riverGeo = new THREE.PlaneGeometry(riverWidth, riverLength, 32, 32);
    const riverMat = new THREE.MeshStandardMaterial({
      map: this.waterTexture,
      roughness: 0.15,
      metalness: 0.85,
      color: 0x2288bb,
      transparent: true,
      opacity: 0.92,
    });

    this.riverMesh = new THREE.Mesh(riverGeo, riverMat);
    this.riverMesh.rotation.x = -Math.PI / 2;
    this.riverMesh.position.set(riverStartX + riverWidth / 2, -0.6, 0);
    this.cityGroup.add(this.riverMesh);

    const riverbedGeo = new THREE.PlaneGeometry(riverWidth + 40, riverLength);
    const riverbedMat = new THREE.MeshBasicMaterial({ color: 0x05131f });
    const riverbedMesh = new THREE.Mesh(riverbedGeo, riverbedMat);
    riverbedMesh.rotation.x = -Math.PI / 2;
    riverbedMesh.position.set(riverStartX + riverWidth / 2, -6.0, 0);
    this.cityGroup.add(riverbedMesh);

    const seawallGeo = new THREE.BoxGeometry(8, 4.5, riverLength);
    const seawallMat = new THREE.MeshStandardMaterial({
      color: 0x5a6068,
      roughness: 0.7,
      metalness: 0.2,
    });
    const seawallMesh = new THREE.Mesh(seawallGeo, seawallMat);
    seawallMesh.position.set(riverStartX - 4, 1.25, 0);
    seawallMesh.castShadow = true;
    seawallMesh.receiveShadow = true;
    this.cityGroup.add(seawallMesh);

    const railGeo = new THREE.BoxGeometry(0.3, 1.1, riverLength);
    const railMat = new THREE.MeshStandardMaterial({ color: 0x1f242c, metalness: 0.9, roughness: 0.3 });
    const railMesh = new THREE.Mesh(railGeo, railMat);
    railMesh.position.set(riverStartX - 0.4, 3.8, 0);
    this.cityGroup.add(railMesh);

    const pierWoodTexture = TextureFactory.createPierWoodTexture();
    pierWoodTexture.repeat.set(4, 12);
    const pierMat = new THREE.MeshStandardMaterial({ map: pierWoodTexture, roughness: 0.8 });
    const woodPillarMat = new THREE.MeshStandardMaterial({ color: 0x2d221a, roughness: 0.9 });

    const pierZPositions = [-180, 80];
    for (const pz of pierZPositions) {
      const pierW = 28;
      const pierL = 95;
      const pierGroup = new THREE.Group();

      const deckGeo = new THREE.BoxGeometry(pierL, 1.2, pierW);
      const deckMesh = new THREE.Mesh(deckGeo, pierMat);
      deckMesh.position.set(pierL / 2, 2.0, 0);
      deckMesh.receiveShadow = true;
      pierGroup.add(deckMesh);

      const pilGeo = new THREE.CylinderGeometry(0.5, 0.5, 8, 8);
      for (let px = 10; px < pierL - 5; px += 18) {
        for (let pzOffset of [-pierW / 2 + 2, pierW / 2 - 2]) {
          const pil = new THREE.Mesh(pilGeo, woodPillarMat);
          pil.position.set(px, -1.5, pzOffset);
          pierGroup.add(pil);
        }
      }

      for (let bSide of [-1, 1]) {
        const boat = this.createMooredYacht();
        boat.position.set(pierL * 0.65, 0.4, bSide * (pierW / 2 + 6));
        boat.rotation.y = bSide === 1 ? 0 : Math.PI;
        pierGroup.add(boat);
      }

      pierGroup.position.set(riverStartX, 0, pz);
      this.cityGroup.add(pierGroup);
    }
  }

  private createMooredYacht(): THREE.Group {
    const yacht = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.2, metalness: 0.3 });
    const blueStripeMat = new THREE.MeshStandardMaterial({ color: 0x004488, roughness: 0.3 });
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0x162230, roughness: 0.1, metalness: 0.7 });

    const hullGeo = new THREE.BoxGeometry(18, 2.6, 6.2);
    const hullMesh = new THREE.Mesh(hullGeo, hullMat);
    hullMesh.position.y = 1.0;
    yacht.add(hullMesh);

    const stripeGeo = new THREE.BoxGeometry(18.1, 0.4, 6.25);
    const stripeMesh = new THREE.Mesh(stripeGeo, blueStripeMat);
    stripeMesh.position.y = 1.7;
    yacht.add(stripeMesh);

    const cabinGeo = new THREE.BoxGeometry(9, 2.2, 4.4);
    const cabinMesh = new THREE.Mesh(cabinGeo, cabinMat);
    cabinMesh.position.set(-1, 3.2, 0);
    yacht.add(cabinMesh);

    const archGeo = new THREE.BoxGeometry(1.2, 2.0, 4.2);
    const archMesh = new THREE.Mesh(archGeo, hullMat);
    archMesh.position.set(-4.5, 4.8, 0);
    yacht.add(archMesh);

    return yacht;
  }

  private generateCentralPark(): void {
    const step = this.blockWidth + this.streetWidth;
    const parkCenterX = -step * 1.5;
    const parkCenterZ = -step * 0.5;
    const parkW = this.blockWidth * 2 + this.streetWidth;
    const parkD = this.blockDepth * 2 + this.streetWidth;

    const parkGroup = new THREE.Group();

    const grassTex = TextureFactory.createParkGrassTexture();
    grassTex.repeat.set(12, 12);
    const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9 });
    const parkGroundGeo = new THREE.BoxGeometry(parkW, 1.2, parkD);
    const parkGroundMesh = new THREE.Mesh(parkGroundGeo, grassMat);
    parkGroundMesh.position.set(0, 0.6, 0);
    parkGroundMesh.receiveShadow = true;
    parkGroup.add(parkGroundMesh);

    const pathTex = TextureFactory.createCobblestoneTexture();
    pathTex.repeat.set(4, 16);
    const pathMat = new THREE.MeshStandardMaterial({ map: pathTex, roughness: 0.8 });

    const nsPathGeo = new THREE.BoxGeometry(12, 0.2, parkD - 10);
    const nsPath = new THREE.Mesh(nsPathGeo, pathMat);
    nsPath.position.set(0, 1.22, 0);
    nsPath.receiveShadow = true;
    parkGroup.add(nsPath);

    const ewPathGeo = new THREE.BoxGeometry(parkW - 10, 0.2, 12);
    const ewPath = new THREE.Mesh(ewPathGeo, pathMat);
    ewPath.position.set(0, 1.22, 0);
    ewPath.receiveShadow = true;
    parkGroup.add(ewPath);

    const plazaGeo = new THREE.CylinderGeometry(24, 24, 0.25, 32);
    const plazaMesh = new THREE.Mesh(plazaGeo, pathMat);
    plazaMesh.position.set(0, 1.25, 0);
    plazaMesh.receiveShadow = true;
    parkGroup.add(plazaMesh);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8d949e, roughness: 0.7 });
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x3399cc, roughness: 0.1, metalness: 0.8 });

    const basinGeo = new THREE.CylinderGeometry(14, 14, 2.0, 32);
    const basinMesh = new THREE.Mesh(basinGeo, stoneMat);
    basinMesh.position.set(0, 2.0, 0);
    parkGroup.add(basinMesh);

    const fWaterGeo = new THREE.CylinderGeometry(13.2, 13.2, 0.2, 32);
    const fWaterMesh = new THREE.Mesh(fWaterGeo, waterMat);
    fWaterMesh.position.set(0, 2.85, 0);
    parkGroup.add(fWaterMesh);

    const fPillarGeo = new THREE.CylinderGeometry(1.8, 2.4, 6.0, 16);
    const fPillar = new THREE.Mesh(fPillarGeo, stoneMat);
    fPillar.position.set(0, 5.0, 0);
    parkGroup.add(fPillar);

    const fUpperBowlGeo = new THREE.CylinderGeometry(6.0, 1.5, 1.5, 24);
    const fUpperBowl = new THREE.Mesh(fUpperBowlGeo, stoneMat);
    fUpperBowl.position.set(0, 7.5, 0);
    parkGroup.add(fUpperBowl);

    const angelSpireGeo = new THREE.ConeGeometry(0.8, 3.5, 12);
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x5a4838, metalness: 0.8, roughness: 0.3 });
    const angelSpire = new THREE.Mesh(angelSpireGeo, bronzeMat);
    angelSpire.position.set(0, 10.0, 0);
    parkGroup.add(angelSpire);

    const partCount = 45;
    const partGeo = new THREE.BufferGeometry();
    const partPositions = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount; i++) {
      partPositions[i * 3] = (Math.random() - 0.5) * 8;
      partPositions[i * 3 + 1] = 3.0 + Math.random() * 5.5;
      partPositions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPositions, 3));
    const partMat = new THREE.PointsMaterial({ color: 0xddf0ff, size: 0.6, transparent: true, opacity: 0.85 });
    this.fountainParticles = new THREE.Points(partGeo, partMat);
    parkGroup.add(this.fountainParticles);

    const gazeboGroup = new THREE.Group();
    const colGeo = new THREE.CylinderGeometry(0.4, 0.4, 6, 12);
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
      const col = new THREE.Mesh(colGeo, stoneMat);
      col.position.set(Math.cos(angle) * 7.5, 3.0, Math.sin(angle) * 7.5);
      gazeboGroup.add(col);
    }
    const domeGeo = new THREE.ConeGeometry(9.0, 4.0, 16);
    const roofCopperMat = new THREE.MeshStandardMaterial({ color: 0x3d7a60, roughness: 0.5, metalness: 0.4 });
    const domeMesh = new THREE.Mesh(domeGeo, roofCopperMat);
    domeMesh.position.set(0, 8.0, 0);
    gazeboGroup.add(domeMesh);
    gazeboGroup.position.set(45, 1.2, 45);
    parkGroup.add(gazeboGroup);

    const treeTypes = [
      { foliageColor: 0x255c20, scale: 1.2, type: 'oak' },
      { foliageColor: 0x2e6b26, scale: 1.0, type: 'oak' },
      { foliageColor: 0xd97724, scale: 1.1, type: 'autumn_maple' },
      { foliageColor: 0xc44519, scale: 0.9, type: 'autumn_red' },
      { foliageColor: 0x1f4a1c, scale: 1.4, type: 'tall_pine' },
    ];

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x483222, roughness: 0.9 });

    for (let i = 0; i < 46; i++) {
      const tInfo = treeTypes[i % treeTypes.length];
      const tree = new THREE.Group();

      const trunkH = 5.5 * tInfo.scale;
      const trunkGeo = new THREE.CylinderGeometry(0.4 * tInfo.scale, 0.6 * tInfo.scale, trunkH, 8);
      const trunk = new THREE.Mesh(trunkGeo, woodMat);
      trunk.position.y = trunkH / 2;
      trunk.castShadow = true;
      tree.add(trunk);

      const canopyMat = new THREE.MeshStandardMaterial({ color: tInfo.foliageColor, roughness: 0.85 });
      if (tInfo.type === 'tall_pine') {
        const pineGeo = new THREE.ConeGeometry(3.5 * tInfo.scale, 9.0 * tInfo.scale, 8);
        const pine = new THREE.Mesh(pineGeo, canopyMat);
        pine.position.y = trunkH + 3.5 * tInfo.scale;
        pine.castShadow = true;
        tree.add(pine);
      } else {
        const sphereGeo = new THREE.SphereGeometry(3.6 * tInfo.scale, 10, 10);
        const foliage = new THREE.Mesh(sphereGeo, canopyMat);
        foliage.position.y = trunkH + 2.5 * tInfo.scale;
        foliage.castShadow = true;
        tree.add(foliage);
      }

      let tx = (Math.random() - 0.5) * (parkW - 20);
      let tz = (Math.random() - 0.5) * (parkD - 20);
      while (Math.sqrt(tx * tx + tz * tz) < 22) {
        tx = (Math.random() - 0.5) * (parkW - 20);
        tz = (Math.random() - 0.5) * (parkD - 20);
      }

      tree.position.set(tx, 1.2, tz);
      parkGroup.add(tree);
    }

    const benchWoodMat = new THREE.MeshStandardMaterial({ color: 0x422f20, roughness: 0.8 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x181c22, metalness: 0.9, roughness: 0.3 });

    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
      const bench = new THREE.Group();
      const seatGeo = new THREE.BoxGeometry(3.2, 0.2, 1.0);
      const seat = new THREE.Mesh(seatGeo, benchWoodMat);
      seat.position.y = 0.6;
      bench.add(seat);
      const backGeo = new THREE.BoxGeometry(3.2, 0.8, 0.15);
      const back = new THREE.Mesh(backGeo, benchWoodMat);
      back.position.set(0, 1.1, -0.4);
      bench.add(back);

      bench.position.set(Math.cos(a) * 20, 1.2, Math.sin(a) * 20);
      bench.rotation.y = -a + Math.PI / 2;
      parkGroup.add(bench);

      const lamp = new THREE.Group();
      const lPoleGeo = new THREE.CylinderGeometry(0.1, 0.15, 5.5, 8);
      const lPole = new THREE.Mesh(lPoleGeo, ironMat);
      lPole.position.y = 2.75;
      lamp.add(lPole);
      const lGlassGeo = new THREE.SphereGeometry(0.4, 8, 8);
      const lGlassMat = new THREE.MeshBasicMaterial({ color: 0xffeebb });
      const lGlass = new THREE.Mesh(lGlassGeo, lGlassMat);
      lGlass.position.y = 5.6;
      lamp.add(lGlass);

      lamp.position.set(Math.cos(a + 0.3) * 16, 1.2, Math.sin(a + 0.3) * 16);
      parkGroup.add(lamp);
    }

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x6e737c, roughness: 0.8 });
    const wallH = 1.6;
    const wallThick = 1.2;

    const pWallGeoZ = new THREE.BoxGeometry(wallThick, wallH, parkD);
    const pWallWest = new THREE.Mesh(pWallGeoZ, wallMat);
    pWallWest.position.set(-parkW / 2, wallH / 2 + 1.2, 0);
    parkGroup.add(pWallWest);

    const pWallEast = new THREE.Mesh(pWallGeoZ, wallMat);
    pWallEast.position.set(parkW / 2, wallH / 2 + 1.2, 0);
    parkGroup.add(pWallEast);

    parkGroup.position.set(parkCenterX, 0, parkCenterZ);
    this.cityGroup.add(parkGroup);

    const monumentBox = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(parkCenterX, 8, parkCenterZ),
      new THREE.Vector3(30, 16, 30)
    );
    this.buildings.push({
      position: new THREE.Vector3(parkCenterX, 8, parkCenterZ),
      size: new THREE.Vector3(30, 16, 30),
      height: 16,
      type: 'park_monument',
      mesh: parkGroup,
      box: monumentBox,
    });
  }

  private generateSuspensionBridge(): void {
    const bridgeGroup = new THREE.Group();
    const bridgeStartX = 175;
    const bridgeSpanLength = 275;
    const bridgeEndX = bridgeStartX + bridgeSpanLength; // 450
    const bridgeY = 32; // Elevated road height above river
    const roadWidth = 28;
    const towerHeight = 118;

    const graniteTex = TextureFactory.createBridgeGraniteTexture();
    graniteTex.repeat.set(2, 6);
    const bridgeGraniteMat = new THREE.MeshStandardMaterial({
      map: graniteTex,
      roughness: 0.75,
      metalness: 0.15,
    });

    const trussTex = TextureFactory.createBridgeSteelTrussTexture();
    trussTex.repeat.set(24, 2);
    const bridgeTrussMat = new THREE.MeshStandardMaterial({
      map: trussTex,
      roughness: 0.5,
      metalness: 0.7,
    });

    const roadTex = TextureFactory.createBridgeRoadAsphaltTexture();
    roadTex.repeat.set(12, 1);
    const bridgeRoadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.88,
      metalness: 0.12,
    });

    const woodWalkTex = TextureFactory.createBridgeWoodWalkwayTexture();
    woodWalkTex.repeat.set(18, 1);
    const bridgeWoodWalkMat = new THREE.MeshStandardMaterial({
      map: woodWalkTex,
      roughness: 0.85,
    });

    const cableMat = new THREE.MeshStandardMaterial({
      color: 0xc4ced8,
      metalness: 0.95,
      roughness: 0.2,
    });

    const stayCableMat = new THREE.MeshStandardMaterial({
      color: 0x9eabb8,
      metalness: 0.9,
      roughness: 0.3,
    });

    const ironRailMat = new THREE.MeshStandardMaterial({
      color: 0x1a2028,
      metalness: 0.85,
      roughness: 0.35,
    });

    const festoonGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe6aa });
    const beaconRedMat = new THREE.MeshBasicMaterial({ color: 0xff2233 });
    this.beaconLights.push(beaconRedMat);

    const anchorWidth = roadWidth + 14;
    const anchorGeo = new THREE.BoxGeometry(16, 24, anchorWidth);
    const anchorWest = new THREE.Mesh(anchorGeo, bridgeGraniteMat);
    anchorWest.position.set(bridgeStartX + 2, bridgeY - 8, 0);
    anchorWest.castShadow = true;
    anchorWest.receiveShadow = true;
    bridgeGroup.add(anchorWest);

    const anchorEast = new THREE.Mesh(anchorGeo, bridgeGraniteMat);
    anchorEast.position.set(bridgeEndX - 2, bridgeY - 8, 0);
    anchorEast.castShadow = true;
    anchorEast.receiveShadow = true;
    bridgeGroup.add(anchorEast);

    const deckGeo = new THREE.BoxGeometry(bridgeSpanLength, 2.8, roadWidth);
    const deckMesh = new THREE.Mesh(deckGeo, bridgeRoadMat);
    deckMesh.position.set(bridgeStartX + bridgeSpanLength / 2, bridgeY, 0);
    deckMesh.castShadow = true;
    deckMesh.receiveShadow = true;
    bridgeGroup.add(deckMesh);

    const barrierGeo = new THREE.BoxGeometry(bridgeSpanLength, 1.4, 1.2);
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0x6e7682, roughness: 0.8 });
    for (let side of [-roadWidth / 2 + 0.6, roadWidth / 2 - 0.6]) {
      const barrier = new THREE.Mesh(barrierGeo, barrierMat);
      barrier.position.set(bridgeStartX + bridgeSpanLength / 2, bridgeY + 2.0, side);
      barrier.castShadow = true;
      bridgeGroup.add(barrier);
    }

    const trussGeo = new THREE.BoxGeometry(bridgeSpanLength, 5.5, roadWidth - 1);
    const trussMesh = new THREE.Mesh(trussGeo, bridgeTrussMat);
    trussMesh.position.set(bridgeStartX + bridgeSpanLength / 2, bridgeY - 4.15, 0);
    trussMesh.castShadow = true;
    bridgeGroup.add(trussMesh);

    const walkwayWidth = 7.0;
    const walkwayElevY = bridgeY + 3.8;
    const walkwayGeo = new THREE.BoxGeometry(bridgeSpanLength, 0.8, walkwayWidth);
    const walkwayMesh = new THREE.Mesh(walkwayGeo, bridgeWoodWalkMat);
    walkwayMesh.position.set(bridgeStartX + bridgeSpanLength / 2, walkwayElevY, 0);
    walkwayMesh.castShadow = true;
    walkwayMesh.receiveShadow = true;
    bridgeGroup.add(walkwayMesh);

    const walkRailGeo = new THREE.BoxGeometry(bridgeSpanLength, 1.3, 0.25);
    for (let wSide of [-walkwayWidth / 2, walkwayWidth / 2]) {
      const wRail = new THREE.Mesh(walkRailGeo, ironRailMat);
      wRail.position.set(bridgeStartX + bridgeSpanLength / 2, walkwayElevY + 1.0, wSide);
      bridgeGroup.add(wRail);
    }

    const gaslampPoleGeo = new THREE.CylinderGeometry(0.12, 0.16, 4.0, 8);
    const gaslampGlowGeo = new THREE.SphereGeometry(0.35, 8, 8);
    const benchGeo = new THREE.BoxGeometry(3.6, 1.0, 1.2);
    const benchWoodMat = new THREE.MeshStandardMaterial({ color: 0x422f20, roughness: 0.85 });

    for (let bx = bridgeStartX + 20; bx < bridgeEndX - 20; bx += 28) {
      const lamp = new THREE.Group();
      const pole = new THREE.Mesh(gaslampPoleGeo, ironRailMat);
      pole.position.y = 2.0;
      lamp.add(pole);
      const glass = new THREE.Mesh(gaslampGlowGeo, festoonGlowMat);
      glass.position.y = 4.2;
      lamp.add(glass);
      lamp.position.set(bx, walkwayElevY + 0.4, -walkwayWidth / 2 + 0.5);
      bridgeGroup.add(lamp);

      const bench = new THREE.Mesh(benchGeo, benchWoodMat);
      bench.position.set(bx + 10, walkwayElevY + 0.9, walkwayWidth / 2 - 0.7);
      bridgeGroup.add(bench);
    }

    const towerXPositions = [bridgeStartX + 65, bridgeStartX + 200]; // 240 & 375
    const towerDepth = roadWidth + 16; // 44m total width

    for (let tIdx = 0; tIdx < towerXPositions.length; tIdx++) {
      const tx = towerXPositions[tIdx];
      const towerGroup = new THREE.Group();

      const caissonH = bridgeY + 6;
      const caissonGeo = new THREE.BoxGeometry(18, caissonH, towerDepth + 4);
      const caissonMesh = new THREE.Mesh(caissonGeo, bridgeGraniteMat);
      caissonMesh.position.set(0, caissonH / 2 - 6, 0);
      caissonMesh.castShadow = true;
      caissonMesh.receiveShadow = true;
      towerGroup.add(caissonMesh);

      const pillarH = towerHeight;
      const outerPillarW = 7.0;
      const outerPillarD = 8.5;
      const centerPillarW = 6.0;
      const centerPillarD = 8.0;

      const leftColMesh = new THREE.Mesh(new THREE.BoxGeometry(outerPillarW, pillarH, outerPillarD), bridgeGraniteMat);
      leftColMesh.position.set(0, pillarH / 2, -roadWidth / 2 - outerPillarD / 2 + 1);
      leftColMesh.castShadow = true;
      leftColMesh.receiveShadow = true;
      towerGroup.add(leftColMesh);

      const rightColMesh = new THREE.Mesh(new THREE.BoxGeometry(outerPillarW, pillarH, outerPillarD), bridgeGraniteMat);
      rightColMesh.position.set(0, pillarH / 2, roadWidth / 2 + outerPillarD / 2 - 1);
      rightColMesh.castShadow = true;
      rightColMesh.receiveShadow = true;
      towerGroup.add(rightColMesh);

      const centerColMesh = new THREE.Mesh(new THREE.BoxGeometry(centerPillarW, pillarH * 0.95, centerPillarD), bridgeGraniteMat);
      centerColMesh.position.set(0, (pillarH * 0.95) / 2, 0);
      centerColMesh.castShadow = true;
      centerColMesh.receiveShadow = true;
      towerGroup.add(centerColMesh);

      const archSpan = (roadWidth - centerPillarD) / 2; // ~10m clear arch opening
      const archZ1 = -roadWidth / 4 - 0.5;
      const archZ2 = roadWidth / 4 + 0.5;
      const archCrownY = bridgeY + 28; // 60m height

      for (let archZ of [archZ1, archZ2]) {
        const archLintelGeo = new THREE.BoxGeometry(outerPillarW + 1, 6.0, archSpan + 2);
        const archLintel = new THREE.Mesh(archLintelGeo, bridgeGraniteMat);
        archLintel.position.set(0, archCrownY, archZ);
        archLintel.castShadow = true;
        towerGroup.add(archLintel);

        const archCrownGeo = new THREE.ConeGeometry(archSpan / 2, 8.0, 4);
        const archCrown = new THREE.Mesh(archCrownGeo, bridgeGraniteMat);
        archCrown.rotation.y = Math.PI / 4;
        archCrown.position.set(0, archCrownY + 5.5, archZ);
        towerGroup.add(archCrown);
      }

      const entablatureGeo = new THREE.BoxGeometry(outerPillarW + 2, 14.0, towerDepth);
      const entablature = new THREE.Mesh(entablatureGeo, bridgeGraniteMat);
      entablature.position.set(0, towerHeight - 12, 0);
      entablature.castShadow = true;
      entablature.receiveShadow = true;
      towerGroup.add(entablature);

      const corniceGeo = new THREE.BoxGeometry(outerPillarW + 4, 3.5, towerDepth + 2);
      const cornice = new THREE.Mesh(corniceGeo, bridgeGraniteMat);
      cornice.position.set(0, towerHeight - 2, 0);
      towerGroup.add(cornice);

      const cornerOffsets = [
        [-outerPillarW / 2 + 1, -towerDepth / 2 + 3],
        [outerPillarW / 2 - 1, -towerDepth / 2 + 3],
        [-outerPillarW / 2 + 1, towerDepth / 2 - 3],
        [outerPillarW / 2 - 1, towerDepth / 2 - 3],
      ];

      const pinnacleGeo = new THREE.ConeGeometry(2.2, 14.0, 8);
      const beaconGeo = new THREE.SphereGeometry(0.9, 8, 8);

      for (const [px, pz] of cornerOffsets) {
        const finial = new THREE.Mesh(pinnacleGeo, bridgeGraniteMat);
        finial.position.set(px, towerHeight + 7, pz);
        finial.castShadow = true;
        towerGroup.add(finial);

        const beacon = new THREE.Mesh(beaconGeo, beaconRedMat);
        beacon.position.set(px, towerHeight + 14.5, pz);
        towerGroup.add(beacon);
      }

      towerGroup.position.set(tx, 0, 0);
      bridgeGroup.add(towerGroup);

      const towerBox = new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(tx, towerHeight / 2, 0),
        new THREE.Vector3(outerPillarW + 6, towerHeight + 15, towerDepth + 6)
      );

      this.buildings.push({
        position: new THREE.Vector3(tx, towerHeight / 2, 0),
        size: new THREE.Vector3(outerPillarW + 6, towerHeight + 15, towerDepth + 6),
        height: towerHeight,
        type: 'bridge_tower',
        mesh: towerGroup,
        box: towerBox,
      });
    }

    const cableZTracks = [
      -roadWidth / 2 - 2.5, // South Outer Cable
      -walkwayWidth / 2 - 0.5, // South Inner Cable
      walkwayWidth / 2 + 0.5, // North Inner Cable
      roadWidth / 2 + 2.5, // North Outer Cable
    ];

    const t1X = towerXPositions[0]; // 240
    const t2X = towerXPositions[1]; // 375
    const cablePeakY = towerHeight - 3; // 115m
    const cableDipY = bridgeY + 6; // 38m in middle of span
    const anchorY = bridgeY + 2; // 34m at shore anchors

    for (let cIdx = 0; cIdx < cableZTracks.length; cIdx++) {
      const cz = cableZTracks[cIdx];
      const isOuter = cIdx === 0 || cIdx === 3;
      const cableRadius = isOuter ? 0.65 : 0.45;

      const westCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(bridgeStartX + 8, anchorY, cz),
        new THREE.Vector3(bridgeStartX + (t1X - bridgeStartX) * 0.45, cablePeakY * 0.75, cz),
        new THREE.Vector3(t1X, cablePeakY, cz)
      );

      const midCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(t1X, cablePeakY, cz),
        new THREE.Vector3((t1X + t2X) / 2, cableDipY, cz),
        new THREE.Vector3(t2X, cablePeakY, cz)
      );

      const eastCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(t2X, cablePeakY, cz),
        new THREE.Vector3(t2X + (bridgeEndX - t2X) * 0.55, cablePeakY * 0.75, cz),
        new THREE.Vector3(bridgeEndX - 8, anchorY, cz)
      );

      const westMesh = new THREE.Mesh(new THREE.TubeGeometry(westCurve, 24, cableRadius, 8, false), cableMat);
      const midMesh = new THREE.Mesh(new THREE.TubeGeometry(midCurve, 36, cableRadius, 8, false), cableMat);
      const eastMesh = new THREE.Mesh(new THREE.TubeGeometry(eastCurve, 24, cableRadius, 8, false), cableMat);

      westMesh.castShadow = true;
      midMesh.castShadow = true;
      eastMesh.castShadow = true;

      bridgeGroup.add(westMesh);
      bridgeGroup.add(midMesh);
      bridgeGroup.add(eastMesh);

      if (isOuter) {
        const festoonGeo = new THREE.SphereGeometry(0.28, 6, 6);
        const curvePoints = midCurve.getPoints(24);
        for (let p of curvePoints) {
          const fLight = new THREE.Mesh(festoonGeo, festoonGlowMat);
          fLight.position.copy(p);
          bridgeGroup.add(fLight);
        }
      }

      const suspGeo = new THREE.CylinderGeometry(0.08, 0.08, 1, 6);

      for (let x = t1X + 8; x < t2X - 6; x += 9) {
        const t = (x - t1X) / (t2X - t1X);
        const pt = midCurve.getPoint(t);
        const wireH = Math.max(1.5, pt.y - bridgeY);

        const wireMesh = new THREE.Mesh(suspGeo, cableMat);
        wireMesh.scale.set(1, wireH, 1);
        wireMesh.position.set(x, bridgeY + wireH / 2, cz);
        bridgeGroup.add(wireMesh);
      }

      for (let x = bridgeStartX + 18; x < t1X - 6; x += 10) {
        const t = (x - bridgeStartX - 8) / (t1X - bridgeStartX - 8);
        const pt = westCurve.getPoint(THREE.MathUtils.clamp(t, 0, 1));
        const wireH = Math.max(1.5, pt.y - bridgeY);

        const wireMesh = new THREE.Mesh(suspGeo, cableMat);
        wireMesh.scale.set(1, wireH, 1);
        wireMesh.position.set(x, bridgeY + wireH / 2, cz);
        bridgeGroup.add(wireMesh);
      }
    }

    for (let tx of towerXPositions) {
      for (let side of [-roadWidth / 2 - 2.5, roadWidth / 2 + 2.5]) {
        const towerSaddle = new THREE.Vector3(tx, cablePeakY - 4, side);

        for (let dist of [18, 36, 54, 72]) {
          if (tx - dist > bridgeStartX + 8) {
            const deckTargetBack = new THREE.Vector3(tx - dist, bridgeY + 1.2, side);
            const stayCurve = new THREE.LineCurve3(towerSaddle, deckTargetBack);
            const stayMesh = new THREE.Mesh(new THREE.TubeGeometry(stayCurve, 4, 0.09, 4, false), stayCableMat);
            bridgeGroup.add(stayMesh);
          }
          if (tx + dist < bridgeEndX - 8) {
            const deckTargetFwd = new THREE.Vector3(tx + dist, bridgeY + 1.2, side);
            const stayCurve = new THREE.LineCurve3(towerSaddle, deckTargetFwd);
            const stayMesh = new THREE.Mesh(new THREE.TubeGeometry(stayCurve, 4, 0.09, 4, false), stayCableMat);
            bridgeGroup.add(stayMesh);
          }
        }
      }
    }

    const trafficLanes = [-9.5, -4.5, 4.5, 9.5];
    for (let i = 0; i < trafficLanes.length; i++) {
      const lz = trafficLanes[i];
      const isEastbound = i >= 2;
      const taxi = this.createTaxiMesh();
      taxi.position.set(bridgeStartX + 30 + i * 45, bridgeY + 1.8, lz);
      taxi.rotation.y = isEastbound ? Math.PI / 2 : -Math.PI / 2;
      bridgeGroup.add(taxi);

      this.movingVehicles.push({
        group: taxi,
        speed: 26 + Math.random() * 12,
        dir: new THREE.Vector3(isEastbound ? 1 : -1, 0, 0),
        boundsMin: bridgeStartX - 15,
        boundsMax: bridgeEndX + 15,
        axis: 'x',
      });
    }

    this.cityGroup.add(bridgeGroup);
  }

  private generateSkyscrapers(): void {
    const halfGrid = Math.floor(this.gridSize / 2);
    const step = this.blockWidth + this.streetWidth;

    const glassBlueMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createGlassSkyscraperTexture('#122238', '#253850', '#ffebba'),
      roughness: 0.2,
      metalness: 0.7,
    });
    const glassDarkMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createGlassSkyscraperTexture('#0f1722', '#1a2738', '#ffe099'),
      roughness: 0.25,
      metalness: 0.65,
    });
    const brickMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createBrickBrownstoneTexture(),
      roughness: 0.9,
      metalness: 0.05,
    });
    const limestoneMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createLimestoneArtDecoTexture(),
      roughness: 0.6,
      metalness: 0.2,
    });
    const roofGravelMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createRooftopConcreteTexture(),
      roughness: 0.9,
      metalness: 0.1,
    });

    let bIndex = 0;

    for (let gx = -halfGrid; gx <= halfGrid; gx++) {
      for (let gz = -halfGrid; gz <= halfGrid; gz++) {
        bIndex++;
        const posX = gx * step;
        const posZ = gz * step;

        if ((gx === -2 || gx === -1) && (gz === -1 || gz === 0)) {
          continue;
        }

        if (gx === 0 && gz === 0) {
          this.createEmpireSpireTower(posX, posZ, 185, glassBlueMat, limestoneMat, roofGravelMat);
          continue;
        }

        const distFromCenter = Math.sqrt(gx * gx + gz * gz);
        const randSeed = (Math.abs(gx * 37) + Math.abs(gz * 73) + bIndex) % 10;

        let buildingType: 'glass_tower' | 'brownstone_brick' | 'art_deco_spire' | 'wall_street_stone' = 'glass_tower';
        let height = 70 + Math.random() * 85;
        let width = this.blockWidth - (Math.random() * 10 + 4);
        let depth = this.blockDepth - (Math.random() * 10 + 4);

        if (distFromCenter <= 1.5 && randSeed > 4) {
          height = 145 + Math.random() * 85; // Up to 230m
          buildingType = 'art_deco_spire';
        } else if (randSeed < 3) {
          height = 48 + Math.random() * 35;
          buildingType = 'brownstone_brick';
        } else if (randSeed < 6) {
          height = 68 + Math.random() * 60;
          buildingType = 'wall_street_stone';
        } else {
          height = 92 + Math.random() * 75;
          buildingType = 'glass_tower';
        }

        if (buildingType === 'art_deco_spire') {
          this.createEmpireSpireTower(posX, posZ, height, glassBlueMat, limestoneMat, roofGravelMat);
        } else {
          this.createStandardNYCBuilding(
            posX,
            posZ,
            width,
            depth,
            height,
            buildingType,
            buildingType === 'brownstone_brick' ? brickMat : buildingType === 'wall_street_stone' ? limestoneMat : (randSeed % 2 === 0 ? glassBlueMat : glassDarkMat),
            roofGravelMat
          );
        }
      }
    }
  }

  private createStandardNYCBuilding(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    type: 'glass_tower' | 'brownstone_brick' | 'wall_street_stone',
    wallMat: THREE.Material,
    roofMat: THREE.Material
  ): void {
    const geom = new THREE.BoxGeometry(w, h, d);
    const materials = [wallMat, wallMat, roofMat, roofMat, wallMat, wallMat];

    const mesh = new THREE.Mesh(geom, materials);
    mesh.position.set(x, h / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = true;

    this.cityGroup.add(mesh);

    const box = new THREE.Box3().setFromObject(mesh);
    this.buildings.push({
      position: new THREE.Vector3(x, h / 2, z),
      size: new THREE.Vector3(w, h, d),
      height: h,
      type,
      mesh,
      box,
    });

    this.addRooftopDetails(x, z, w, d, h, type);
  }

  private createEmpireSpireTower(
    x: number,
    z: number,
    totalH: number,
    glassMat: THREE.Material,
    limestoneMat: THREE.Material,
    roofMat: THREE.Material
  ): void {
    const baseH = totalH * 0.6;
    const midH = totalH * 0.25;
    const spireH = totalH * 0.15;

    const baseW = this.blockWidth - 4;
    const baseD = this.blockDepth - 4;

    const baseGeo = new THREE.BoxGeometry(baseW, baseH, baseD);
    const baseMesh = new THREE.Mesh(baseGeo, [limestoneMat, limestoneMat, roofMat, roofMat, limestoneMat, limestoneMat]);
    baseMesh.position.set(x, baseH / 2, z);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    baseMesh.frustumCulled = true;
    this.cityGroup.add(baseMesh);

    const midW = baseW * 0.7;
    const midD = baseD * 0.7;
    const midGeo = new THREE.BoxGeometry(midW, midH, midD);
    const midMesh = new THREE.Mesh(midGeo, [glassMat, glassMat, roofMat, roofMat, glassMat, glassMat]);
    midMesh.position.set(x, baseH + midH / 2, z);
    midMesh.castShadow = true;
    midMesh.frustumCulled = true;
    this.cityGroup.add(midMesh);

    const spireGeo = new THREE.CylinderGeometry(0.8, 3.5, spireH, 8);
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, metalness: 0.9, roughness: 0.15 });
    const spireMesh = new THREE.Mesh(spireGeo, steelMat);
    spireMesh.position.set(x, baseH + midH + spireH / 2, z);
    spireMesh.castShadow = true;
    this.cityGroup.add(spireMesh);

    const bLightMat = new THREE.MeshBasicMaterial({ color: 0xff1122 });
    this.beaconLights.push(bLightMat);
    const beaconMesh = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 8), bLightMat);
    beaconMesh.position.set(x, totalH + 0.5, z);
    this.cityGroup.add(beaconMesh);

    const fullBox = new THREE.Box3().setFromObject(baseMesh).union(new THREE.Box3().setFromObject(midMesh));
    this.buildings.push({
      position: new THREE.Vector3(x, totalH / 2, z),
      size: new THREE.Vector3(baseW, totalH, baseD),
      height: totalH,
      type: 'art_deco_spire',
      mesh: baseMesh,
      box: fullBox,
    });
  }

  private addRooftopDetails(x: number, z: number, w: number, d: number, topY: number, type: string): void {
    if (type === 'brownstone_brick' || type === 'wall_street_stone' || Math.random() > 0.4) {
      const wtGroup = new THREE.Group();

      const legsGeo = new THREE.BoxGeometry(4.2, 5.0, 4.2);
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x1f2329, metalness: 0.8, roughness: 0.4 });
      const legsMesh = new THREE.Mesh(legsGeo, steelMat);
      legsMesh.position.set(0, 2.5, 0);
      wtGroup.add(legsMesh);

      const tankGeo = new THREE.CylinderGeometry(2.8, 2.8, 5.0, 16);
      const tankMat = new THREE.MeshStandardMaterial({
        map: TextureFactory.createWaterTowerTexture(),
        roughness: 0.8,
      });
      const tankMesh = new THREE.Mesh(tankGeo, tankMat);
      tankMesh.position.set(0, 7.5, 0);
      tankMesh.castShadow = true;
      wtGroup.add(tankMesh);

      const capGeo = new THREE.ConeGeometry(3.1, 2.2, 16);
      const capMat = new THREE.MeshStandardMaterial({ color: 0x3d2719, roughness: 0.9 });
      const capMesh = new THREE.Mesh(capGeo, capMat);
      capMesh.position.set(0, 11.1, 0);
      wtGroup.add(capMesh);

      const offsetX = (Math.random() > 0.5 ? 1 : -1) * (w / 2 - 6);
      const offsetZ = (Math.random() > 0.5 ? 1 : -1) * (d / 2 - 6);
      wtGroup.position.set(x + offsetX, topY, z + offsetZ);
      this.cityGroup.add(wtGroup);
    }

    const hvacGeo = new THREE.BoxGeometry(5.0, 3.2, 7.0);
    const hvacMat = new THREE.MeshStandardMaterial({ color: 0x5a6370, roughness: 0.6, metalness: 0.4 });
    const hvacMesh = new THREE.Mesh(hvacGeo, hvacMat);
    hvacMesh.position.set(x + (Math.random() - 0.5) * (w * 0.4), topY + 1.6, z + (Math.random() - 0.5) * (d * 0.4));
    this.cityGroup.add(hvacMesh);

    if (type === 'glass_tower' && topY > 110 && Math.random() > 0.45) {
      const padGeo = new THREE.CylinderGeometry(11, 11, 0.4, 32);
      const padMat = new THREE.MeshStandardMaterial({ color: 0x22262d, roughness: 0.8 });
      const padMesh = new THREE.Mesh(padGeo, padMat);
      padMesh.position.set(x, topY + 0.2, z);
      this.cityGroup.add(padMesh);

      const ringGeo = new THREE.RingGeometry(8, 9, 32);
      const yellowMat = new THREE.MeshBasicMaterial({ color: 0xf5b700, side: THREE.DoubleSide });
      const ringMesh = new THREE.Mesh(ringGeo, yellowMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.set(x, topY + 0.45, z);
      this.cityGroup.add(ringMesh);
    }
  }

  private generateNYCBillboards(): void {
    const billboards = [
      { headline: 'THE DAILY BUGLE', subtext: 'SPIDER-MAN: HERO OR MENACE?', bg: '#a30c14', text: '#ffffff' },
      { headline: 'OSCORP INDUSTRIES', subtext: 'TRANS-GENETIC RESEARCH DIVISION', bg: '#084b2e', text: '#39ff14' },
      { headline: 'STARK TOWER', subtext: 'CLEAN ENERGY FOR NEW YORK', bg: '#0b2a59', text: '#ffd700' },
      { headline: 'BROADWAY', subtext: 'THE MUSICAL SPECTACULAR', bg: '#6b1878', text: '#ffffff' },
      { headline: 'TIMES SQUARE', subtext: 'THE HEART OF MANHATTAN', bg: '#1c1f24', text: '#00e5ff' },
    ];

    for (let i = 0; i < this.buildings.length && i < 20; i += 3) {
      const b = this.buildings[i];
      const bbData = billboards[(i / 3) % billboards.length];
      const texture = TextureFactory.createNYCBillboardTexture(bbData.headline, bbData.subtext, bbData.bg, bbData.text);

      const bbW = 28;
      const bbH = 14;
      const bbGeo = new THREE.PlaneGeometry(bbW, bbH);
      const bbMat = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.3,
        emissive: new THREE.Color(bbData.bg),
        emissiveIntensity: 0.25,
      });

      const bbMesh = new THREE.Mesh(bbGeo, bbMat);
      bbMesh.position.set(b.position.x, Math.min(b.height - 12, 45), b.position.z + b.size.z / 2 + 0.3);
      this.cityGroup.add(bbMesh);
    }
  }

  private generateStreetProps(): void {
    const halfGrid = Math.floor(this.gridSize / 2);
    const step = this.blockWidth + this.streetWidth;

    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3325, roughness: 0.9 });
    const treeFoliageMat = new THREE.MeshStandardMaterial({ color: 0x2e5c26, roughness: 0.8 });
    const streetLampMat = new THREE.MeshStandardMaterial({ color: 0x222a33, metalness: 0.8, roughness: 0.3 });

    for (let gx = -halfGrid; gx <= halfGrid; gx++) {
      for (let gz = -halfGrid; gz <= halfGrid; gz++) {
        const posX = gx * step;
        const posZ = gz * step;

        if (Math.abs(gx) <= 2 && Math.abs(gz) <= 2) {
          const taxi = this.createTaxiMesh();
          const laneOffset = gx % 2 === 0 ? 10 : -10;
          taxi.position.set(posX + laneOffset, 0, posZ + (gx % 2 === 0 ? 20 : -20));
          taxi.rotation.y = gx % 2 === 0 ? 0 : Math.PI;
          this.cityGroup.add(taxi);

          this.movingVehicles.push({
            group: taxi,
            speed: 22 + Math.random() * 8,
            dir: new THREE.Vector3(0, 0, gx % 2 === 0 ? 1 : -1),
            boundsMin: -halfGrid * step - 30,
            boundsMax: halfGrid * step + 30,
            axis: 'z',
          });
        }

        for (let side of [-1, 1]) {
          const treeGroup = new THREE.Group();
          const trunkGeo = new THREE.CylinderGeometry(0.3, 0.4, 4.5, 8);
          const trunkMesh = new THREE.Mesh(trunkGeo, treeTrunkMat);
          trunkMesh.position.y = 2.25;
          treeGroup.add(trunkMesh);

          const foliageGeo = new THREE.SphereGeometry(2.6, 12, 12);
          const foliageMesh = new THREE.Mesh(foliageGeo, treeFoliageMat);
          foliageMesh.position.y = 5.5;
          foliageMesh.castShadow = true;
          treeGroup.add(foliageMesh);

          treeGroup.position.set(posX + side * (this.blockWidth / 2 + 2), 0, posZ + 12);
          this.cityGroup.add(treeGroup);
        }

        const lamp = new THREE.Group();
        const poleGeo = new THREE.CylinderGeometry(0.12, 0.18, 6.0, 8);
        const poleMesh = new THREE.Mesh(poleGeo, streetLampMat);
        poleMesh.position.y = 3.0;
        lamp.add(poleMesh);

        const bulbGeo = new THREE.SphereGeometry(0.35, 8, 8);
        const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff0cc });
        const bulbMesh = new THREE.Mesh(bulbGeo, bulbMat);
        bulbMesh.position.set(0, 6.1, 0);
        lamp.add(bulbMesh);

        lamp.position.set(posX + (this.blockWidth / 2 + 3), 0, posZ - 15);
        this.cityGroup.add(lamp);
      }
    }
  }

  private generateNYCSubwayAndFoodStands(): void {
    const halfGrid = Math.floor(this.gridSize / 2);
    const step = this.blockWidth + this.streetWidth;

    const subwayIronMat = new THREE.MeshStandardMaterial({ color: 0x144026, roughness: 0.5 });
    const subwayGlobeMat = new THREE.MeshBasicMaterial({ color: 0x33ee66 });
    const umbrellaYellowMat = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.4 });
    const umbrellaBlueMat = new THREE.MeshStandardMaterial({ color: 0x0b5394, roughness: 0.4 });
    const metalSilverMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.9, roughness: 0.2 });
    const hydrantRedMat = new THREE.MeshStandardMaterial({ color: 0xcc2222, roughness: 0.4 });

    for (let gx = -2; gx <= 2; gx += 2) {
      for (let gz = -2; gz <= 2; gz += 2) {
        const px = gx * step;
        const pz = gz * step;

        const subGroup = new THREE.Group();
        const pitGeo = new THREE.BoxGeometry(4.0, 1.2, 7.5);
        const pitMat = new THREE.MeshStandardMaterial({ color: 0x11161c, roughness: 0.9 });
        const pit = new THREE.Mesh(pitGeo, pitMat);
        pit.position.y = 0.6;
        subGroup.add(pit);

        const sRailGeo = new THREE.BoxGeometry(4.2, 1.4, 7.7);
        const sRail = new THREE.Mesh(sRailGeo, subwayIronMat);
        sRail.position.y = 1.3;
        subGroup.add(sRail);

        for (let cx of [-2.0, 2.0]) {
          const globePost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.5, 8), subwayIronMat);
          globePost.position.set(cx, 2.2, 3.8);
          subGroup.add(globePost);

          const globe = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), subwayGlobeMat);
          globe.position.set(cx, 3.5, 3.8);
          subGroup.add(globe);
        }

        subGroup.position.set(px - this.blockWidth / 2 - 4, 0, pz + 24);
        this.cityGroup.add(subGroup);

        const cartGroup = new THREE.Group();
        const cartBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 1.6), metalSilverMat);
        cartBody.position.y = 1.1;
        cartGroup.add(cartBody);

        const wGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.2, 12);
        const wMesh = new THREE.Mesh(wGeo, new THREE.MeshBasicMaterial({ color: 0x222222 }));
        wMesh.rotation.z = Math.PI / 2;
        wMesh.position.set(-1.0, 0.4, 0);
        cartGroup.add(wMesh);

        const umbGeo = new THREE.ConeGeometry(2.2, 1.2, 16);
        const umbMesh = new THREE.Mesh(umbGeo, umbrellaYellowMat);
        umbMesh.position.set(0, 3.6, 0);
        cartGroup.add(umbMesh);

        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), metalSilverMat);
        pole.position.set(0, 2.2, 0);
        cartGroup.add(pole);

        cartGroup.position.set(px + this.blockWidth / 2 + 5, 0, pz - 8);
        this.cityGroup.add(cartGroup);

        const hydrant = new THREE.Group();
        const hBody = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 1.1, 10), hydrantRedMat);
        hBody.position.y = 0.55;
        hydrant.add(hBody);
        const hCap = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), hydrantRedMat);
        hCap.position.y = 1.15;
        hydrant.add(hCap);

        hydrant.position.set(px + this.blockWidth / 2 + 3, 0, pz + 4);
        this.cityGroup.add(hydrant);
      }
    }
  }

  private createTaxiMesh(): THREE.Group {
    const taxi = new THREE.Group();
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.3, metalness: 0.2 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });

    const bodyGeo = new THREE.BoxGeometry(2.4, 1.2, 4.8);
    const bodyMesh = new THREE.Mesh(bodyGeo, yellowMat);
    bodyMesh.position.y = 0.9;
    taxi.add(bodyMesh);

    const signGeo = new THREE.BoxGeometry(0.8, 0.3, 1.4);
    const signMesh = new THREE.Mesh(signGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
    signMesh.position.set(0, 1.65, 0);
    taxi.add(signMesh);

    const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12);
    for (let wx of [-1.15, 1.15]) {
      for (let wz of [-1.4, 1.4]) {
        const wheel = new THREE.Mesh(wheelGeo, blackMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.4, wz);
        taxi.add(wheel);
      }
    }
    return taxi;
  }

  public update(delta: number): void {
    this.animTimer += delta;

    if (this.waterTexture) {
      this.waterTexture.offset.y += delta * 0.04;
      this.waterTexture.offset.x = Math.sin(this.animTimer * 0.5) * 0.015;
    }

    for (const v of this.movingVehicles) {
      if (v.axis === 'z') {
        v.group.position.z += v.dir.z * v.speed * delta;
        if (v.group.position.z > v.boundsMax) v.group.position.z = v.boundsMin;
        if (v.group.position.z < v.boundsMin) v.group.position.z = v.boundsMax;
      } else if (v.axis === 'x') {
        v.group.position.x += v.dir.x * v.speed * delta;
        if (v.group.position.x > v.boundsMax) v.group.position.x = v.boundsMin;
        if (v.group.position.x < v.boundsMin) v.group.position.x = v.boundsMax;
      }
    }

    if (this.fountainParticles) {
      const posAttr = this.fountainParticles.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length / 3; i++) {
        arr[i * 3 + 1] += Math.sin(this.animTimer * 6.0 + i) * 0.06;
      }
      posAttr.needsUpdate = true;
    }

    const blink = Math.sin(this.animTimer * 4.0) > 0.1;
    for (const bMat of this.beaconLights) {
      bMat.color.setHex(blink ? 0xff1122 : 0x440008);
    }
  }

  public findOptimalAnchor(
    playerPos: THREE.Vector3,
    aimDir: THREE.Vector3,
    maxDistance: number = 240
  ): { position: THREE.Vector3; buildingIndex: number; normal: THREE.Vector3; distance: number; valid: boolean } | null {
    let bestAnchor: {
      position: THREE.Vector3;
      buildingIndex: number;
      normal: THREE.Vector3;
      distance: number;
      valid: boolean;
    } | null = null;
    let bestScore = -Infinity;

    const lookDir = aimDir.clone().normalize();
    if (lookDir.lengthSq() < 0.001) lookDir.set(0, 0, -1);

    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      const distToCenter = playerPos.distanceTo(b.position);
      if (distToCenter > maxDistance + b.size.x + 30) continue;

      const topY = b.height;
      if (topY < 8) continue;

      const halfW = b.size.x / 2;
      const halfD = b.size.z / 2;

      const heights = [
        topY,
        topY * 0.95,
        Math.max(15, Math.min(topY, playerPos.y + 16)),
        Math.max(12, Math.min(topY, playerPos.y + 8)),
      ];

      for (const anchorY of heights) {
        if (anchorY > topY + 0.1) continue;

        const candidatePoints = [
          { pos: new THREE.Vector3(b.position.x, anchorY, b.position.z - halfD), norm: new THREE.Vector3(0, 0, -1) },
          { pos: new THREE.Vector3(b.position.x, anchorY, b.position.z + halfD), norm: new THREE.Vector3(0, 0, 1) },
          { pos: new THREE.Vector3(b.position.x - halfW, anchorY, b.position.z), norm: new THREE.Vector3(-1, 0, 0) },
          { pos: new THREE.Vector3(b.position.x + halfW, anchorY, b.position.z), norm: new THREE.Vector3(1, 0, 0) },
          { pos: new THREE.Vector3(b.position.x - halfW * 0.95, anchorY, b.position.z - halfD * 0.95), norm: new THREE.Vector3(-0.7, 0, -0.7) },
          { pos: new THREE.Vector3(b.position.x + halfW * 0.95, anchorY, b.position.z - halfD * 0.95), norm: new THREE.Vector3(0.7, 0, -0.7) },
          { pos: new THREE.Vector3(b.position.x - halfW * 0.95, anchorY, b.position.z + halfD * 0.95), norm: new THREE.Vector3(-0.7, 0, 0.7) },
          { pos: new THREE.Vector3(b.position.x + halfW * 0.95, anchorY, b.position.z + halfD * 0.95), norm: new THREE.Vector3(0.7, 0, 0.7) },
        ];

        for (const cand of candidatePoints) {
          const toCand = cand.pos.clone().sub(playerPos);
          const candDist = toCand.length();

          if (candDist < 6 || candDist > maxDistance) continue;

          toCand.normalize();
          const dotAim = toCand.dot(lookDir);
          const heightDiff = cand.pos.y - playerPos.y;
          const heightScore = heightDiff > 0 ? heightDiff / 25 : heightDiff / 75;

          const score = dotAim * 4.2 + heightScore * 3.0 - (candDist / maxDistance) * 0.5;

          if (dotAim > -0.60 && score > bestScore) {
            bestScore = score;
            bestAnchor = {
              position: cand.pos.clone(),
              buildingIndex: i,
              normal: cand.norm.clone(),
              distance: candDist,
              valid: true,
            };
          }
        }
      }
    }

    if (bestAnchor) {
      return bestAnchor;
    }

    let closestDist = Infinity;
    let fallbackBuildingAnchor: { position: THREE.Vector3; buildingIndex: number; normal: THREE.Vector3; distance: number; valid: boolean } | null = null;

    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      const roofPos = new THREE.Vector3(b.position.x, b.height, b.position.z);
      const d = playerPos.distanceTo(roofPos);
      if (d < closestDist && d < 360) {
        closestDist = d;
        fallbackBuildingAnchor = {
          position: roofPos,
          buildingIndex: i,
          normal: new THREE.Vector3(0, 1, 0),
          distance: d,
          valid: true,
        };
      }
    }

    if (fallbackBuildingAnchor) {
      return fallbackBuildingAnchor;
    }

    const sideOffset = Math.sin(playerPos.x * 0.1) > 0 ? 30 : -30;
    const overheadPos = playerPos.clone().add(new THREE.Vector3(
      lookDir.x * 40 + sideOffset,
      Math.max(45, 55 - (playerPos.y > 100 ? 20 : 0)),
      lookDir.z * 40
    ));

    return {
      position: overheadPos,
      buildingIndex: -1,
      normal: new THREE.Vector3(0, 1, 0),
      distance: playerPos.distanceTo(overheadPos),
      valid: true,
    };
  }

  public findSlingshotAnchors(
    playerPos: THREE.Vector3,
    aimDir: THREE.Vector3,
    maxDistance: number = 180
  ): [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3] {
    const fwd = aimDir.clone();
    fwd.y = 0;
    if (fwd.lengthSq() < 0.001) fwd.set(0, 0, -1);
    fwd.normalize();

    const right = new THREE.Vector3(-fwd.z, 0, fwd.x).normalize();
    const left = right.clone().negate();

    let leftCandidates: Array<{ pos: THREE.Vector3; dist: number }> = [];
    let rightCandidates: Array<{ pos: THREE.Vector3; dist: number }> = [];

    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      const toB = b.position.clone().sub(playerPos);
      const dist = toB.length();
      if (dist > maxDistance + 40) continue;

      const dotFwd = toB.dot(fwd);
      const dotRight = toB.dot(right);

      if (dotFwd < -15 || dotFwd > 120) continue;

      const halfW = b.size.x / 2;
      const halfD = b.size.z / 2;
      const topY = b.height;

      const anchorY1 = Math.max(12, Math.min(topY, playerPos.y + 14));
      const anchorY2 = Math.max(8, Math.min(topY * 0.85, playerPos.y + 4));

      const testPoints = [
        new THREE.Vector3(b.position.x, anchorY1, b.position.z),
        new THREE.Vector3(b.position.x, anchorY2, b.position.z),
      ];

      for (const p of testPoints) {
        p.x = THREE.MathUtils.clamp(playerPos.x + (dotRight > 0 ? 15 : -15), b.position.x - halfW, b.position.x + halfW);
        p.z = THREE.MathUtils.clamp(playerPos.z + fwd.z * 20, b.position.z - halfD, b.position.z + halfD);

        const d = playerPos.distanceTo(p);
        if (d >= 8 && d <= maxDistance) {
          if (dotRight > 5) {
            rightCandidates.push({ pos: p, dist: d });
          } else if (dotRight < -5) {
            leftCandidates.push({ pos: p, dist: d });
          }
        }
      }
    }

    leftCandidates.sort((a, b) => a.dist - b.dist);
    rightCandidates.sort((a, b) => a.dist - b.dist);

    let leftAnchor1: THREE.Vector3;
    let leftAnchor2: THREE.Vector3;
    if (leftCandidates.length >= 2) {
      leftAnchor1 = leftCandidates[0].pos.clone();
      leftAnchor2 = leftCandidates[1].pos.clone();
      if (Math.abs(leftAnchor1.y - leftAnchor2.y) < 4) {
        leftAnchor2.y = Math.max(10, leftAnchor1.y - 8);
      }
    } else if (leftCandidates.length === 1) {
      leftAnchor1 = leftCandidates[0].pos.clone();
      leftAnchor2 = leftAnchor1.clone().add(new THREE.Vector3(fwd.x * 12, -8, fwd.z * 12));
    } else {
      leftAnchor1 = playerPos.clone().addScaledVector(fwd, 28).addScaledVector(left, 24).add(new THREE.Vector3(0, 16, 0));
      leftAnchor2 = playerPos.clone().addScaledVector(fwd, 36).addScaledVector(left, 26).add(new THREE.Vector3(0, 4, 0));
    }

    let rightAnchor1: THREE.Vector3;
    let rightAnchor2: THREE.Vector3;
    if (rightCandidates.length >= 2) {
      rightAnchor1 = rightCandidates[0].pos.clone();
      rightAnchor2 = rightCandidates[1].pos.clone();
      if (Math.abs(rightAnchor1.y - rightAnchor2.y) < 4) {
        rightAnchor2.y = Math.max(10, rightAnchor1.y - 8);
      }
    } else if (rightCandidates.length === 1) {
      rightAnchor1 = rightCandidates[0].pos.clone();
      rightAnchor2 = rightAnchor1.clone().add(new THREE.Vector3(fwd.x * 12, -8, fwd.z * 12));
    } else {
      rightAnchor1 = playerPos.clone().addScaledVector(fwd, 28).addScaledVector(right, 24).add(new THREE.Vector3(0, 16, 0));
      rightAnchor2 = playerPos.clone().addScaledVector(fwd, 36).addScaledVector(right, 26).add(new THREE.Vector3(0, 4, 0));
    }

    return [leftAnchor1, leftAnchor2, rightAnchor1, rightAnchor2];
  }

  public raycastAim(
    origin: THREE.Vector3,
    direction: THREE.Vector3,
    maxDistance: number = 320
  ): { point: THREE.Vector3; normal: THREE.Vector3; distance: number; objectType: string } | null {
    let closestHit: { point: THREE.Vector3; normal: THREE.Vector3; distance: number; objectType: string } | null = null;
    let closestDist = maxDistance;

    const dir = direction.clone().normalize();
    const ray = new THREE.Ray(origin, dir);

    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      const targetPoint = new THREE.Vector3();
      const hit = ray.intersectBox(b.box, targetPoint);

      if (hit) {
        const dist = origin.distanceTo(targetPoint);
        if (dist < closestDist && dist > 1.5) {
          closestDist = dist;

          const normal = new THREE.Vector3(0, 0, 0);
          const halfW = b.size.x / 2;
          const halfD = b.size.z / 2;
          const minX = b.position.x - halfW;
          const maxX = b.position.x + halfW;
          const minZ = b.position.z - halfD;
          const maxZ = b.position.z + halfD;
          const maxY = b.height;

          const eps = 0.4;
          if (Math.abs(targetPoint.y - maxY) < eps) {
            normal.set(0, 1, 0);
          } else if (Math.abs(targetPoint.x - minX) < eps) {
            normal.set(-1, 0, 0);
          } else if (Math.abs(targetPoint.x - maxX) < eps) {
            normal.set(1, 0, 0);
          } else if (Math.abs(targetPoint.z - minZ) < eps) {
            normal.set(0, 0, -1);
          } else if (Math.abs(targetPoint.z - maxZ) < eps) {
            normal.set(0, 0, 1);
          } else {
            normal.copy(targetPoint).sub(b.position).normalize();
            normal.y = 0;
            normal.normalize();
          }

          closestHit = {
            point: targetPoint.clone(),
            normal,
            distance: dist,
            objectType: 'building',
          };
        }
      }
    }

    if (dir.y < -0.01) {
      const groundDist = -origin.y / dir.y;
      if (groundDist > 0 && groundDist < closestDist) {
        const groundPoint = origin.clone().addScaledVector(dir, groundDist);
        if (Math.abs(groundPoint.x) < 450 && Math.abs(groundPoint.z) < 550) {
          closestDist = groundDist;
          closestHit = {
            point: groundPoint,
            normal: new THREE.Vector3(0, 1, 0),
            distance: groundDist,
            objectType: 'ground',
          };
        }
      }
    }

    if (!closestHit) {
      const fallbackPoint = origin.clone().addScaledVector(dir, maxDistance * 0.75);
      return {
        point: fallbackPoint,
        normal: new THREE.Vector3(0, 1, 0),
        distance: maxDistance * 0.75,
        objectType: 'air',
      };
    }

    return closestHit;
  }

  public checkBuildingCollision(
    pos: THREE.Vector3,
    radius: number = 1.0
  ): { collides: boolean; normal: THREE.Vector3; resolveDist: number } {
    for (const b of this.buildings) {
      const minX = b.position.x - b.size.x / 2 - radius;
      const maxX = b.position.x + b.size.x / 2 + radius;
      const minZ = b.position.z - b.size.z / 2 - radius;
      const maxZ = b.position.z + b.size.z / 2 + radius;
      const maxY = b.height;

      if (pos.x >= minX && pos.x <= maxX && pos.z >= minZ && pos.z <= maxZ && pos.y <= maxY + radius) {
        const distMinX = Math.abs(pos.x - (b.position.x - b.size.x / 2));
        const distMaxX = Math.abs(pos.x - (b.position.x + b.size.x / 2));
        const distMinZ = Math.abs(pos.z - (b.position.z - b.size.z / 2));
        const distMaxZ = Math.abs(pos.z - (b.position.z + b.size.z / 2));
        const distRoof = Math.abs(pos.y - maxY);

        if (pos.y >= maxY - 2.5) {
          return { collides: true, normal: new THREE.Vector3(0, 1, 0), resolveDist: distRoof };
        }

        const minDist = Math.min(distMinX, distMaxX, distMinZ, distMaxZ);

        if (minDist === distMinX) return { collides: true, normal: new THREE.Vector3(-1, 0, 0), resolveDist: radius - distMinX };
        if (minDist === distMaxX) return { collides: true, normal: new THREE.Vector3(1, 0, 0), resolveDist: radius - distMaxX };
        if (minDist === distMinZ) return { collides: true, normal: new THREE.Vector3(0, 0, -1), resolveDist: radius - distMinZ };
        return { collides: true, normal: new THREE.Vector3(0, 0, 1), resolveDist: radius - distMaxZ };
      }
    }

    return { collides: false, normal: new THREE.Vector3(0, 1, 0), resolveDist: 0 };
  }

  public dispose(): void {
    this.cityGroup.clear();
    this.anchorHelperGroup.clear();
    this.buildings = [];
    this.movingVehicles = [];
    this.beaconLights = [];
  }
}

