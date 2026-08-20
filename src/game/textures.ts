import * as THREE from 'three';

export class TextureFactory {
  private static cache: Map<string, THREE.CanvasTexture> = new Map();
  private static maxAnisotropy: number = 8;

  public static setMaxAnisotropy(value: number): void {
    this.maxAnisotropy = Math.max(1, Math.min(16, value));
    this.cache.forEach((tex) => {
      tex.anisotropy = this.maxAnisotropy;
      tex.needsUpdate = true;
    });
  }

  private static configureTexture(tex: THREE.CanvasTexture, wrap: boolean = true): THREE.CanvasTexture {
    if (wrap) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = this.maxAnisotropy;
    return tex;
  }

  public static createGlassSkyscraperTexture(
    glassTint: string = '#122238',
    frameColor: string = '#223348',
    lightWarmth: string = '#ffe8ba'
  ): THREE.CanvasTexture {
    const key = `nyc_glass_hd_${glassTint}_${frameColor}_${lightWarmth}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createLinearGradient(0, 0, 1024, 1024);
    grad.addColorStop(0, glassTint);
    grad.addColorStop(0.35, '#22446a');
    grad.addColorStop(0.7, '#152b44');
    grad.addColorStop(1, '#0b1624');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    const cols = 8;
    const rows = 16;
    const winW = 112;
    const winH = 54;
    const spacingX = 128;
    const spacingY = 64;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * spacingX + 8;
        const y = r * spacingY + 5;
        const rand = (r * 23 + c * 17) % 10;

        if (rand > 3) {
          const roomGrad = ctx.createLinearGradient(x, y, x, y + winH);
          roomGrad.addColorStop(0, rand % 2 === 0 ? lightWarmth : '#dbe8ff');
          roomGrad.addColorStop(0.7, 'rgba(30, 45, 65, 0.95)');
          roomGrad.addColorStop(1, 'rgba(10, 20, 35, 0.98)');
          ctx.fillStyle = roomGrad;
          ctx.fillRect(x, y, winW, winH);

          if (rand % 3 === 0) {
            ctx.fillStyle = '#64b5f6';
            ctx.fillRect(x + 20, y + winH - 12, 10, 8);
          }

          ctx.fillStyle = 'rgba(15, 25, 40, 0.45)';
          const blindStep = 6;
          const blindLimit = (rand * 5) % winH;
          for (let by = y; by < y + blindLimit; by += blindStep) {
            ctx.fillRect(x, by, winW, 2);
          }

          ctx.fillStyle = frameColor;
          ctx.fillRect(x + winW / 2 - 1.5, y, 3, winH);
        } else {
          ctx.fillStyle = '#0a1420';
          ctx.fillRect(x, y, winW, winH);

          const sheenGrad = ctx.createLinearGradient(x, y + winH, x + winW, y);
          sheenGrad.addColorStop(0, 'rgba(255, 200, 160, 0.04)');
          sheenGrad.addColorStop(0.5, 'rgba(255, 225, 190, 0.28)');
          sheenGrad.addColorStop(1, 'rgba(255, 200, 160, 0.04)');
          ctx.fillStyle = sheenGrad;
          ctx.fillRect(x, y, winW, winH);

          ctx.fillStyle = frameColor;
          ctx.fillRect(x + winW / 2 - 1.5, y, 3, winH);
        }

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, winW, winH);
      }
    }

    ctx.strokeStyle = '#486280';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 1018, 1018);

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createBrickBrownstoneTexture(): THREE.CanvasTexture {
    const key = 'nyc_red_brick_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#7a3122';
    ctx.fillRect(0, 0, 1024, 1024);

    const brickH = 14;
    const brickW = 28;
    for (let y = 0; y < 1024; y += brickH) {
      const offsetX = ((y / brickH) % 2) * (brickW / 2);
      for (let x = -brickW; x < 1024 + brickW; x += brickW) {
        const rand = (Math.floor(x * 7) + Math.floor(y * 13)) % 7;
        ctx.fillStyle = rand === 0 ? '#63251a' : rand === 1 ? '#8c3a29' : rand === 2 ? '#6e2b1f' : '#7b3324';
        ctx.fillRect(x + offsetX + 1, y + 1, brickW - 2, brickH - 2);
      }
    }

    ctx.fillStyle = 'rgba(40, 20, 15, 0.4)';
    for (let y = 0; y < 1024; y += brickH) {
      ctx.fillRect(0, y, 1024, 2);
    }

    const cols = 4;
    const rows = 6;
    const winW = 120;
    const winH = 100;
    const spacingX = 256;
    const spacingY = 170;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * spacingX + 68;
        const y = r * spacingY + 36;

        ctx.fillStyle = '#e8ded0';
        ctx.fillRect(x - 12, y - 14, winW + 24, 12);
        ctx.fillStyle = '#b5ab9e';
        ctx.fillRect(x - 12, y - 4, winW + 24, 2);

        ctx.fillStyle = '#dfd4c4';
        ctx.fillRect(x - 8, y + winH + 4, winW + 16, 10);

        const isLit = (r * 7 + c * 5) % 3 !== 0;
        ctx.fillStyle = isLit ? '#ffeaa7' : '#141820';
        ctx.fillRect(x, y, winW, winH);

        ctx.fillStyle = '#1c1512';
        ctx.fillRect(x + winW / 2 - 2.5, y, 5, winH);
        ctx.fillRect(x, y + winH / 2 - 2.5, winW, 5);
      }
    }

    ctx.fillStyle = '#141416';
    for (let r = 0; r < rows; r++) {
      const y = r * spacingY + 140;
      ctx.fillRect(40, y, 320, 10);
      ctx.fillRect(552, y, 320, 10);

      for (let rx = 40; rx < 360; rx += 20) {
        ctx.fillRect(rx, y - 32, 4, 32);
      }
      for (let rx = 552; rx < 872; rx += 20) {
        ctx.fillRect(rx, y - 32, 4, 32);
      }
      ctx.fillRect(40, y - 32, 320, 5);
      ctx.fillRect(552, y - 32, 320, 5);

      if (r < rows - 1) {
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#141416';
        ctx.beginPath();
        ctx.moveTo(300, y);
        ctx.lineTo(100, y + spacingY);
        ctx.stroke();
      }
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createLimestoneArtDecoTexture(): THREE.CanvasTexture {
    const key = 'nyc_limestone_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#c5bcab';
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.fillStyle = '#8f8574';
    for (let y = 0; y < 1024; y += 80) {
      ctx.fillRect(0, y, 1024, 5);
    }
    for (let x = 0; x < 1024; x += 128) {
      ctx.fillRect(x, 0, 6, 1024);
    }

    const cols = 6;
    const rows = 10;
    const winW = 76;
    const winH = 60;
    const spacingX = 170;
    const spacingY = 100;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * spacingX + 44;
        const y = r * spacingY + 20;

        ctx.fillStyle = '#5c4632';
        ctx.fillRect(x - 4, y - 4, winW + 8, winH + 8);

        const rand = (r * 13 + c * 7) % 5;
        ctx.fillStyle = rand > 1 ? '#ffeed0' : '#1f242d';
        ctx.fillRect(x, y, winW, winH);

        ctx.fillStyle = '#3a2b1d';
        ctx.fillRect(x + winW / 2 - 2, y, 4, winH);
      }
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createNYCStreetTexture(): THREE.CanvasTexture {
    const key = 'nyc_street_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#1c1e22';
    ctx.fillRect(0, 0, 1024, 1024);

    for (let i = 0; i < 25000; i++) {
      const sx = Math.random() * 1024;
      const sy = Math.random() * 1024;
      ctx.fillStyle = Math.random() > 0.5 ? '#26292e' : '#141619';
      ctx.fillRect(sx, sy, 2, 2);
    }

    for (let p = 0; p < 8; p++) {
      const px = 150 + Math.random() * 700;
      const py = 150 + Math.random() * 700;
      const pr = 40 + Math.random() * 60;
      const pGrad = ctx.createRadialGradient(px, py, 5, px, py, pr);
      pGrad.addColorStop(0, 'rgba(50, 42, 38, 0.45)');
      pGrad.addColorStop(0.6, 'rgba(35, 30, 28, 0.25)');
      pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.ellipse(px, py, pr, pr * 0.6, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#8a8f98';
    ctx.fillRect(0, 0, 72, 1024);
    ctx.fillRect(952, 0, 72, 1024);

    ctx.fillStyle = '#aab0bd';
    ctx.fillRect(70, 0, 4, 1024);
    ctx.fillRect(952, 0, 4, 1024);

    ctx.fillStyle = '#565a61';
    for (let y = 0; y < 1024; y += 80) {
      ctx.fillRect(0, y, 72, 3);
      ctx.fillRect(952, y, 72, 3);
    }

    ctx.fillStyle = '#101214';
    ctx.beginPath();
    ctx.arc(180, 400, 36, 0, Math.PI * 2);
    ctx.arc(840, 700, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b2f36';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#f5b40a';
    ctx.fillRect(503, 0, 8, 1024);
    ctx.fillRect(515, 0, 8, 1024);

    ctx.fillStyle = '#f0f4fa';
    for (let y = 0; y < 1024; y += 128) {
      ctx.fillRect(290, y + 20, 8, 88);
      ctx.fillRect(730, y + 20, 8, 88);
    }

    ctx.fillStyle = '#ffffff';
    for (let x = 90; x < 930; x += 64) {
      ctx.fillRect(x, 30, 40, 110);
      ctx.fillRect(x, 884, 40, 110);
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createWaterTowerTexture(): THREE.CanvasTexture {
    const key = 'nyc_water_tower_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#6e4732';
    ctx.fillRect(0, 0, 512, 512);

    for (let x = 0; x < 512; x += 24) {
      ctx.fillStyle = x % 48 === 0 ? '#4d2e1e' : '#85593f';
      ctx.fillRect(x, 0, 24, 512);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(x, 0, 3, 512);
    }

    ctx.fillStyle = '#1c2024';
    ctx.fillRect(0, 60, 512, 16);
    ctx.fillRect(0, 200, 512, 16);
    ctx.fillRect(0, 340, 512, 16);
    ctx.fillRect(0, 460, 512, 16);

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas), false);
    this.cache.set(key, texture);
    return texture;
  }

  public static createRooftopConcreteTexture(): THREE.CanvasTexture {
    const key = 'nyc_roof_gravel_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#4a4e54';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 15000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillStyle = Math.random() > 0.5 ? '#626870' : '#32363b';
      ctx.fillRect(x, y, 3, 3);
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createSpidermanSuitTexture(): THREE.CanvasTexture {
    const key = 'spiderman_suit_hd_webbing';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#db142c';
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    for (let y = 0; y < 1024; y += 8) {
      const offX = ((y / 8) % 2) * 4;
      for (let x = 0; x < 1024; x += 8) {
        ctx.fillRect(x + offX, y, 3, 3);
      }
    }

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 7;
    const cx = 512;
    const cy = 512;
    const numRadials = 16;

    for (let i = 0; i < numRadials; i++) {
      const angle = (i / numRadials) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * 700 + 2, cy + Math.sin(angle) * 700 + 2);
      ctx.stroke();
    }

    for (let r = 70; r <= 520; r += 64) {
      ctx.beginPath();
      for (let i = 0; i <= numRadials; i++) {
        const angle = (i / numRadials) * Math.PI * 2;
        const x = cx + Math.cos(angle) * r + 2;
        const y = cy + Math.sin(angle) * r + 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.strokeStyle = '#121214';
    ctx.lineWidth = 5;

    for (let i = 0; i < numRadials; i++) {
      const angle = (i / numRadials) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * 700, cy + Math.sin(angle) * 700);
      ctx.stroke();
    }

    for (let r = 70; r <= 520; r += 64) {
      ctx.beginPath();
      for (let i = 0; i <= numRadials; i++) {
        const angle = (i / numRadials) * Math.PI * 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createMilesMoralesSuitTexture(): THREE.CanvasTexture {
    const key = 'miles_morales_suit_hd_webbing';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#0e1014';
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    for (let y = 0; y < 1024; y += 6) {
      const offX = ((y / 6) % 2) * 3;
      for (let x = 0; x < 1024; x += 6) {
        ctx.fillRect(x + offX, y, 2, 2);
      }
    }

    const cx = 512;
    const cy = 512;
    const numRadials = 14;

    ctx.strokeStyle = 'rgba(235, 20, 50, 0.5)';
    ctx.lineWidth = 8;
    for (let i = 0; i < numRadials; i++) {
      const angle = (i / numRadials) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * 700, cy + Math.sin(angle) * 700);
      ctx.stroke();
    }

    for (let r = 80; r <= 520; r += 72) {
      ctx.beginPath();
      for (let i = 0; i <= numRadials; i++) {
        const angle = (i / numRadials) * Math.PI * 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.strokeStyle = '#e81432';
    ctx.lineWidth = 4;
    for (let i = 0; i < numRadials; i++) {
      const angle = (i / numRadials) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * 700, cy + Math.sin(angle) * 700);
      ctx.stroke();
    }

    for (let r = 80; r <= 520; r += 72) {
      ctx.beginPath();
      for (let i = 0; i <= numRadials; i++) {
        const angle = (i / numRadials) * Math.PI * 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createSymbioteSuitTexture(): THREE.CanvasTexture {
    const key = 'symbiote_suit_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#06070a';
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.strokeStyle = 'rgba(60, 90, 140, 0.2)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      let sx = Math.random() * 1024;
      let sy = Math.random() * 1024;
      ctx.moveTo(sx, sy);
      for (let s = 0; s < 5; s++) {
        sx += (Math.random() - 0.5) * 120;
        sy += (Math.random() - 0.5) * 120;
        ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createParkGrassTexture(): THREE.CanvasTexture {
    const key = 'nyc_park_grass_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#29542a';
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.fillStyle = 'rgba(56, 115, 57, 0.45)';
    for (let i = 0; i < 1024; i += 96) {
      ctx.fillRect(i, 0, 48, 1024);
    }

    for (let i = 0; i < 22000; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      const rand = Math.random();
      ctx.fillStyle = rand > 0.6 ? '#3f7e3e' : rand > 0.3 ? '#1f4420' : '#4d944c';
      ctx.fillRect(x, y, 3, 5);
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createWaterTexture(): THREE.CanvasTexture {
    const key = 'nyc_hudson_water_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createLinearGradient(0, 0, 1024, 1024);
    grad.addColorStop(0, '#0a233b');
    grad.addColorStop(0.5, '#123d63');
    grad.addColorStop(1, '#0e2b47');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    for (let y = 0; y < 1024; y += 32) {
      ctx.strokeStyle = 'rgba(120, 195, 255, 0.28)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let x = 0; x <= 1024; x += 32) {
        const waveY = y + Math.sin(x * 0.04 + y * 0.02) * 10;
        if (x === 0) ctx.moveTo(x, waveY);
        else ctx.lineTo(x, waveY);
      }
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(215, 245, 255, 0.45)';
    for (let i = 0; i < 900; i++) {
      const sx = Math.random() * 1024;
      const sy = Math.random() * 1024;
      ctx.fillRect(sx, sy, 4, 3);
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createPierWoodTexture(): THREE.CanvasTexture {
    const key = 'nyc_pier_wood_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#5c483a';
    ctx.fillRect(0, 0, 512, 512);

    const plankH = 24;
    for (let y = 0; y < 512; y += plankH) {
      ctx.fillStyle = (y / plankH) % 2 === 0 ? '#634f40' : '#554235';
      ctx.fillRect(0, y, 512, plankH - 2);

      ctx.fillStyle = '#221914';
      ctx.fillRect(0, y + plankH - 2, 512, 2);

      ctx.fillStyle = 'rgba(30, 20, 15, 0.3)';
      for (let x = 16; x < 512; x += 120) {
        ctx.fillRect(x, y + 5, 3, 3);
        ctx.fillRect(x, y + plankH - 8, 3, 3);
      }
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createCobblestoneTexture(): THREE.CanvasTexture {
    const key = 'nyc_cobblestone_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#6e7278';
    ctx.fillRect(0, 0, 512, 512);

    const size = 32;
    for (let r = 0; r < 512 / size; r++) {
      const offsetX = (r % 2) * (size / 2);
      for (let c = -1; c < 512 / size + 1; c++) {
        const x = c * size + offsetX;
        const y = r * size;
        const rand = (r * 13 + c * 7) % 5;
        ctx.fillStyle = rand === 0 ? '#7a7e85' : rand === 1 ? '#65696f' : rand === 2 ? '#838890' : '#5c6066';
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
      }
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createNYCBillboardTexture(
    headline: string,
    subtext: string,
    bgColor: string,
    textColor: string
  ): THREE.CanvasTexture {
    const key = `nyc_bb_${headline}_${bgColor}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 1024, 512);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.strokeRect(16, 16, 992, 480);

    ctx.fillStyle = textColor;
    ctx.font = 'bold 80px "Impact", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(headline, 512, 210);

    ctx.font = 'bold 36px "Arial", sans-serif';
    ctx.fillText(subtext, 512, 320);

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas), false);
    this.cache.set(key, texture);
    return texture;
  }

  public static createBridgeGraniteTexture(): THREE.CanvasTexture {
    const key = 'nyc_bridge_granite_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#4a505a';
    ctx.fillRect(0, 0, 1024, 1024);

    const blockH = 64;
    const blockW = 128;
    const rows = 1024 / blockH;

    for (let r = 0; r < rows; r++) {
      const offsetX = (r % 2) * (blockW / 2);
      const cols = Math.ceil(1024 / blockW) + 1;

      for (let c = -1; c < cols; c++) {
        const x = c * blockW + offsetX;
        const y = r * blockH;
        const rand = (r * 31 + c * 47) % 10;

        const colors = [
          '#525a66', '#474e58', '#5b6470', '#3f454f', '#4d5561',
          '#58616e', '#434954', '#555d6b', '#48505c', '#3c424a'
        ];
        ctx.fillStyle = colors[rand];
        ctx.fillRect(x + 2, y + 2, blockW - 4, blockH - 4);

        ctx.fillStyle = 'rgba(20, 25, 32, 0.15)';
        for (let g = 0; g < 12; g++) {
          const gx = x + 4 + ((rand * 17 + g * 23) % (blockW - 8));
          const gy = y + 4 + ((rand * 13 + g * 19) % (blockH - 8));
          ctx.fillRect(gx, gy, 4, 3);
        }

        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fillRect(x + 2, y + 2, blockW - 4, 2);
        ctx.fillRect(x + 2, y + 2, 2, blockH - 4);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.fillRect(x + 2, y + blockH - 4, blockW - 4, 2);
        ctx.fillRect(x + blockW - 4, y + 2, 2, blockH - 4);
      }
    }

    ctx.strokeStyle = '#222730';
    ctx.lineWidth = 4;
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * blockH);
      ctx.lineTo(1024, r * blockH);
      ctx.stroke();
    }

    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, 'rgba(30, 38, 48, 0.2)');
    grad.addColorStop(0.5, 'rgba(45, 55, 68, 0.05)');
    grad.addColorStop(1, 'rgba(15, 20, 28, 0.45)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createBridgeSteelTrussTexture(): THREE.CanvasTexture {
    const key = 'nyc_bridge_truss_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#2b3340';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#1e242d';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(512, 512);
    ctx.moveTo(512, 0);
    ctx.lineTo(0, 512);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(512, 514);
    ctx.stroke();

    const rivetMat = '#414d5e';
    const rivetShadow = '#12161c';
    const rivetPositions = [
      [32, 32], [256, 256], [480, 480],
      [480, 32], [32, 480], [256, 32], [256, 480], [32, 256], [480, 256]
    ];

    for (const [rx, ry] of rivetPositions) {
      ctx.fillStyle = '#374151';
      ctx.fillRect(rx - 20, ry - 20, 40, 40);
      ctx.strokeStyle = '#1a1f28';
      ctx.lineWidth = 2;
      ctx.strokeRect(rx - 20, ry - 20, 40, 40);

      for (let dx of [-10, 10]) {
        for (let dy of [-10, 10]) {
          ctx.fillStyle = rivetMat;
          ctx.beginPath();
          ctx.arc(rx + dx, ry + dy, 4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = rivetShadow;
          ctx.beginPath();
          ctx.arc(rx + dx + 1, ry + dy + 1, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createBridgeRoadAsphaltTexture(): THREE.CanvasTexture {
    const key = 'nyc_bridge_road_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#181c22';
    ctx.fillRect(0, 0, 1024, 512);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 512;
      ctx.fillRect(x, y, 2, 2);
    }

    ctx.fillStyle = '#48505c';
    ctx.fillRect(0, 0, 1024, 28);
    ctx.fillRect(0, 512 - 28, 1024, 28);

    ctx.fillStyle = '#8a95a5';
    ctx.fillRect(0, 26, 1024, 3);
    ctx.fillRect(0, 512 - 29, 1024, 3);

    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(0, 256 - 8, 1024, 4);
    ctx.fillRect(0, 256 + 4, 1024, 4);

    ctx.fillStyle = '#e8edf5';
    const dashL = 48;
    const gapL = 36;
    const stepL = dashL + gapL;

    for (let x = 0; x < 1024; x += stepL) {
      ctx.fillRect(x, 140, dashL, 4);
      ctx.fillRect(x, 372, dashL, 4);
    }

    ctx.fillStyle = '#2a323d';
    ctx.fillRect(250, 0, 8, 512);
    ctx.fillRect(750, 0, 8, 512);
    ctx.fillStyle = '#566375';
    ctx.fillRect(253, 0, 2, 512);
    ctx.fillRect(753, 0, 2, 512);

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }

  public static createBridgeWoodWalkwayTexture(): THREE.CanvasTexture {
    const key = 'nyc_bridge_wood_walkway_hd';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#523f30';
    ctx.fillRect(0, 0, 512, 512);

    const plankW = 24;
    const cols = 512 / plankW;

    for (let c = 0; c < cols; c++) {
      const x = c * plankW;
      const rand = (c * 19) % 7;
      const tones = ['#5a4635', '#4d3929', '#634f3d', '#453324', '#564232', '#695542', '#3e2c1e'];

      ctx.fillStyle = tones[rand];
      ctx.fillRect(x + 1, 0, plankW - 2, 512);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      ctx.fillRect(x + 4, 0, 1, 512);
      ctx.fillRect(x + plankW - 6, 0, 1, 512);

      for (let y = 32; y < 512; y += 64) {
        ctx.fillStyle = '#1c1611';
        ctx.beginPath();
        ctx.arc(x + plankW / 2, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = '#22170f';
    ctx.lineWidth = 2;
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * plankW, 0);
      ctx.lineTo(c * plankW, 512);
      ctx.stroke();
    }

    const texture = this.configureTexture(new THREE.CanvasTexture(canvas));
    this.cache.set(key, texture);
    return texture;
  }
}

