import { playHomeChime, playLandThud, playSlipChime } from './audio';

export type ClimberState = 'CLIMBING_UP' | 'TOP_WAIT' | 'CLIMBING_DOWN' | 'STUMBLE' | 'FALLING' | 'LANDING';

interface Vec2 {
  x: number;
  y: number;
}

interface PathSample {
  u: number;
  v: number;
  du: number;
  dv: number;
  d: number;
}

interface Flight {
  pts: Array<[number, number]>;
  side: 'front' | 'back';
  samples: PathSample[];
  length: number;
  startDist: number;
}

interface MistRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

interface DustMark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  rot: number;
  vrot: number;
  color: string;
}

interface InkCloudInstance {
  layer: 'back' | 'front';
  x: number;
  y: number;
  baseY: number;
  speed: number;
  dir: 1 | -1;
  flipX: boolean;
  scaleX: number;
  scaleY: number;
  baseAlpha: number;
  minAlpha: number;
  maxAlpha: number;
  fogSensitivity: number;
  waveFreq: number;
  wavePhase: number;
  climbPhase: number;
  bobAmp: number;
  bobFreq: number;
  bobPhase: number;
  scaleBreathAmp: number;
  scaleBreathFreq: number;
  scaleBreathPhase: number;
  veilOnly: boolean;
}

interface InkBird {
  active: boolean;
  waitTimer: number;
  progress: number;
  duration: number;
  dir: 1 | -1;
  baseV: number;
  inFront: boolean;
  wingPhase: number;
  glideTimer: number;
  isGliding: boolean;
  sizeScale: number;
  nextSpeedShift: number;
  speedFactor: number;
  driftPoints: Array<{ f: number; amp: number; phase: number }>;
}

interface DriftingLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  swayFreq: number;
  swayAmp: number;
  swayPhase: number;
  rot: number;
  vrot: number;
  size: number;
  kind: 'needle' | 'leaf';
  alpha: number;
}

const CLIFF_IMAGE_SRC = '/assets/cliff.jpg';
const CLOUD_IMAGE_SRC = '/assets/clouds.jpg';

const PALETTE = {
  paperTop: '#F6F0DF',
  paperMid: '#F3ECD9',
  paperLow: '#EFE7D3',
  paperFace: 'rgba(245, 239, 224, 0.96)',
  inkDeep: 'rgba(26, 25, 22, 0.92)',
  inkCharcoal: 'rgba(46, 44, 39, 0.84)',
  inkMid: 'rgba(78, 75, 68, 0.56)',
  inkSoft: 'rgba(108, 104, 94, 0.34)',
  glowWarm: 'rgba(240, 202, 130, 0.42)',
};

const TOP_WAIT_DURATION = 30;

// Normalized (u, v) coordinates on the wide scroll image_9d3fb1eb_b27db89f.jpg (1344x756)
// The house is painted natively inside the photo at u ∈ [0.460, 0.506], v ∈ [0.095, 0.145]
const CHIMNEY_POS = { u: 0.4955, v: 0.0985 };
const HOUSE_WINDOW_POS = { u: 0.4755, v: 0.1270 };
const HOUSE_DOOR_POS = { u: 0.4925, v: 0.1315 };
// Rustic tea table & chair nestled right next to the house doorway along the summit terrace slope
const TABLE_POS = { u: 0.4975, v: 0.1435 };
const CHAIR_POS = { u: 0.5060, v: 0.1408 };

// Exact climbing centerline extracted directly from the user's blue trace on screenshot_5_bc44ed03.png
const RAW_FLIGHTS: Array<{
  pts: Array<[number, number]>;
  side: 'front' | 'back';
}> = [
  // Visible lower climb emerging from the mist along the painted steps to the right crag corner
  {
    side: 'front',
    pts: [
      [0.5551, 0.8993],
      [0.5532, 0.8851],
      [0.5493, 0.8699],
      [0.5422, 0.8569],
      [0.5343, 0.8439],
      [0.5255, 0.8316],
      [0.5165, 0.8195],
      [0.5065, 0.8077],
      [0.4964, 0.7964],
      [0.4871, 0.7849],
      [0.4841, 0.7697],
      [0.4910, 0.7561],
      [0.5009, 0.7445],
      [0.5121, 0.7340],
      [0.5248, 0.7264],
      [0.5351, 0.7153],
      [0.5455, 0.7040],
      [0.5527, 0.6904],
      [0.5586, 0.6766],
      [0.5638, 0.6626],
      [0.5649, 0.6475],
      [0.5643, 0.6354],
    ],
  },
  // Hidden climb behind the right rock pillar
  {
    side: 'back',
    pts: [
      [0.5643, 0.6354],
      [0.5380, 0.5980],
      [0.5120, 0.5650],
      [0.4903, 0.5346],
    ],
  },
  // Visible mid-cliff sweep centered on the left pine hairpin, diagonal stairs, & right pine nook
  {
    side: 'front',
    pts: [
      [0.4903, 0.5346],
      [0.4807, 0.5242],
      [0.4702, 0.5139],
      [0.4617, 0.5020],
      [0.4563, 0.4877],
      [0.4472, 0.4765],
      [0.4479, 0.4611],
      [0.4579, 0.4500],
      [0.4696, 0.4411],
      [0.4825, 0.4348],
      [0.4957, 0.4286],
      [0.5056, 0.4173],
      [0.5142, 0.4050],
      [0.5248, 0.3945],
      [0.5336, 0.3829],
      [0.5372, 0.3687],
      [0.5332, 0.3543],
      [0.5247, 0.3422],
      [0.5221, 0.3279],
      [0.5218, 0.3143],
    ],
  },
  // Hidden upper ascent behind the sheer granite column
  {
    side: 'back',
    pts: [
      [0.5218, 0.3143],
      [0.5060, 0.2600],
      [0.4910, 0.2070],
      [0.4800, 0.1558],
    ],
  },
  // Visible summit stairs sweeping past the fence straight up to the cottage doorway & chair
  {
    side: 'front',
    pts: [
      [0.4800, 0.1558],
      [0.4855, 0.1548],
      [0.4918, 0.1530],
      [0.4982, 0.1508],
      [0.5018, 0.1480],
      [0.4985, 0.1442],
      [0.4935, 0.1400],
      [0.4985, 0.1412],
      [CHAIR_POS.u, CHAIR_POS.v],
    ],
  },
];

const PATH_START: [number, number] = RAW_FLIGHTS[0].pts[0];

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export class MonumentScene {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private paperTexture: HTMLCanvasElement;

  private cliffImgCanvas: HTMLCanvasElement | null = null;
  private cloudSpriteCanvas: HTMLCanvasElement | null = null;
  private imgAspect = 16 / 9;
  private cloudAspect = 2.05;
  private cliffReady = false;
  private cloudReady = false;

  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private reducedMotion = false;

  private viewW = 1280;
  private viewH = 720;
  private dpr = 1;
  private imgX = 0;
  private imgY = 0;
  private imgW = 1280;
  private imgH = 720;

  private flights: Flight[] = [];
  private totalDist = 0;
  private pathProgress = 0; // canonical mountain-independent position in [0, 1]

  private state: ClimberState = 'CLIMBING_UP';
  private stateTimer = 0;
  private walkPhase = 0;
  private facing: 1 | -1 = -1;
  private currentSide: 'front' | 'back' = 'front';
  private uvPos: Vec2 = { x: PATH_START[0], y: PATH_START[1] };

  // Slow, contemplative, vision-aware climbing rhythm
  private paceMultiplier = 0.85;
  private paceTarget = 0.85;
  private paceEase = 1;
  private nextPaceShift = 2.8;
  private pauseTimer = 0;
  private nextPauseCountdown = 6.2;
  private pauseLookFlip = false;
  private smoothLean = 0;
  private climbFog = 0.38;
  private localFog = 0.32;
  private vision = 0.68;
  private lastTurnFacing: 1 | -1 = -1;

  // Fall physics stored in mountain-normalized UV space so zooming/resizing never detaches her!
  private fallStartU = 0;
  private fallStartV = 0;
  private fallU = 0;
  private fallV = 0;
  private fallVu = 0;
  private fallVv = 0;
  private fallAngle = 0;
  private fallSpin = 0;
  private landingSquash = 0;

  private bird: InkBird;
  private rings: MistRing[] = [];
  private particles: DustMark[] = [];
  private clouds: InkCloudInstance[] = [];
  private leaves: DriftingLeaf[] = [];
  private leafSpawnTimer = 3.2;
  private resizeObserver: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement, reducedMotion = false) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.reducedMotion = reducedMotion;

    this.paperTexture = this.createXuanPaperTexture();
    this.bird = this.createInitialBird();
    this.buildCliffPath();
    this.initCinematicClouds();
    this.loadAssets();
    this.handleResize();

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    if (canvas.parentElement) {
      this.resizeObserver.observe(canvas.parentElement);
    }
  }

  private loadAssets(): void {
    const cliffImg = new Image();
    cliffImg.decoding = 'async';
    cliffImg.onload = () => {
      this.imgAspect = cliffImg.naturalWidth / Math.max(1, cliffImg.naturalHeight);
      this.cliffImgCanvas = this.createMaskedWideCliffCanvas(cliffImg);
      this.cliffReady = true;
      // Rebuild normalized spline metrics against the real loaded mountain image aspect ratio
      this.buildCliffPath();
      this.handleResize();
    };
    cliffImg.src = CLIFF_IMAGE_SRC;

    const cloudImg = new Image();
    cloudImg.decoding = 'async';
    cloudImg.onload = () => {
      this.cloudSpriteCanvas = this.createCloudSpriteCanvas(cloudImg);
      this.cloudAspect = this.cloudSpriteCanvas.width / Math.max(1, this.cloudSpriteCanvas.height);
      this.cloudReady = true;
    };
    cloudImg.src = CLOUD_IMAGE_SRC;
  }

  // Edge-flood-fill outer pure Xuan paper pixels on the wide scroll so back climber & bird hide behind the real rock!
  private createMaskedWideCliffCanvas(img: HTMLImageElement): HTMLCanvasElement {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    if (!octx) return off;

    octx.drawImage(img, 0, 0);
    const imgData = octx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Half-res mask for fast flood fill
    const mw = Math.ceil(w / 2);
    const mh = Math.ceil(h / 2);
    const visited = new Uint8Array(mw * mh);
    const isBg = new Uint8Array(mw * mh);

    const sampleLuma = (mx: number, my: number): number => {
      const px = Math.min(w - 1, mx * 2);
      const py = Math.min(h - 1, my * 2);
      const i = (py * w + px) * 4;
      return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    };

    const queue = new Int32Array(mw * mh);
    let qHead = 0;
    let qTail = 0;

    const push = (mx: number, my: number) => {
      if (mx < 0 || mx >= mw || my < 0 || my >= mh) return;
      const idx = my * mw + mx;
      if (visited[idx]) return;
      visited[idx] = 1;
      // Preserve soft smoky clouds around the lower cliff (v > 0.65 uses higher threshold)
      const v = my / mh;
      const thresh = v > 0.65 ? 232 : 216;
      if (sampleLuma(mx, my) >= thresh) {
        isBg[idx] = 1;
        queue[qTail++] = idx;
      }
    };

    for (let mx = 0; mx < mw; mx++) {
      push(mx, 0);
      push(mx, mh - 1);
    }
    for (let my = 0; my < mh; my++) {
      push(0, my);
      push(mw - 1, my);
    }

    while (qHead < qTail) {
      const idx = queue[qHead++];
      const mx = idx % mw;
      const my = (idx - mx) / mw;
      push(mx - 1, my);
      push(mx + 1, my);
      push(mx, my - 1);
      push(mx, my + 1);
    }

    for (let y = 0; y < h; y++) {
      const v = y / h;
      const vFeather = Math.min(1, v / 0.03, (1 - v) / 0.05);
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const uFeather = Math.min(1, u / 0.04, (1 - u) / 0.04);
        const mx = Math.min(mw - 1, x >> 1);
        const my = Math.min(mh - 1, y >> 1);
        const idx = my * mw + mx;
        const i = (y * w + x) * 4;
        const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

        if (isBg[idx]) {
          data[i + 3] = 0;
        } else {
          let a = 255 * vFeather * uFeather;
          const nearBg =
            (mx > 0 && isBg[idx - 1]) ||
            (mx < mw - 1 && isBg[idx + 1]) ||
            (my > 0 && isBg[idx - mw]) ||
            (my < mh - 1 && isBg[idx + mw]);
          if (nearBg && luma > 192) {
            a *= Math.max(0, Math.min(1, (224 - luma) / 32));
          }
          // Soft fade on bottom smoky cloud edges into canvas background
          if (v > 0.65 && luma > 205) {
            a *= 0.28 + 0.72 * Math.max(0, Math.min(1, (238 - luma) / 33));
          }
          data[i + 3] = Math.round(Math.max(0, Math.min(255, a)));
        }
      }
    }

    octx.putImageData(imgData, 0, 0);
    return off;
  }

  // Soften the ink-cloud sprite into airy, pale, diffused fog banks without hard brush edges
  private createCloudSpriteCanvas(img: HTMLImageElement): HTMLCanvasElement {
    const sx = Math.round(img.naturalWidth * 0.04);
    const sy = Math.round(img.naturalHeight * 0.20);
    const sw = Math.round(img.naturalWidth * 0.92);
    const sh = Math.round(img.naturalHeight * 0.60);

    const off = document.createElement('canvas');
    off.width = sw;
    off.height = sh;
    const octx = off.getContext('2d');
    if (!octx) return off;

    octx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    const imgData = octx.getImageData(0, 0, sw, sh);
    const data = imgData.data;

    for (let y = 0; y < sh; y++) {
      const v = y / sh;
      const vEdge = Math.sin(Math.max(0, Math.min(1, v)) * Math.PI);
      const vSoft = Math.pow(vEdge, 0.85);
      for (let x = 0; x < sw; x++) {
        const u = x / sw;
        const uEdge = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI);
        const uSoft = Math.pow(uEdge, 0.68);
        const i = (y * sw + x) * 4;
        const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

        // Map dark ink into delicate misty fog wisps mixed with pale warm Xuan fog tint
        const inkStrength = Math.max(0, Math.min(1, (226 - luma) / 96));
        const soft = Math.pow(inkStrength, 0.82);
        const alpha = soft * uSoft * vSoft * 215;

        // Pale warm-stone mist tone so clouds read naturally as soft mountain fog, not dark blotches
        const shade = 192 - soft * 48;
        data[i] = Math.round(shade + 6);
        data[i + 1] = Math.round(shade + 2);
        data[i + 2] = Math.round(shade - 9);
        data[i + 3] = Math.round(Math.max(0, Math.min(255, alpha)));
      }
    }

    octx.putImageData(imgData, 0, 0);

    // Extra soft atmospheric blur pass to transform dry brushstrokes into silky drifting fog
    const blur = document.createElement('canvas');
    blur.width = sw;
    blur.height = sh;
    const bctx = blur.getContext('2d');
    if (bctx) {
      bctx.filter = 'blur(8px)';
      bctx.drawImage(off, 0, 0);
      bctx.filter = 'none';
      bctx.globalAlpha = 0.38;
      bctx.drawImage(off, 0, 0);
      return blur;
    }
    return off;
  }

  private createInitialBird(): InkBird {
    return {
      active: true,
      waitTimer: 0,
      progress: 0.26,
      duration: 24,
      dir: 1,
      baseV: 0.16,
      inFront: true,
      wingPhase: Math.random() * Math.PI * 2,
      glideTimer: 1.8,
      isGliding: false,
      sizeScale: 0.92,
      nextSpeedShift: 2.6,
      speedFactor: 0.92,
      driftPoints: [
        { f: 0.36, amp: 0.012, phase: Math.random() * 6.28 },
        { f: 0.88, amp: 0.007, phase: Math.random() * 6.28 },
        { f: 1.54, amp: 0.004, phase: Math.random() * 6.28 },
      ],
    };
  }

  private createXuanPaperTexture(): HTMLCanvasElement {
    const size = 280;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    if (!octx) return off;

    const img = octx.createImageData(size, size);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      const px = (i / 4) % size;
      const py = Math.floor(i / 4 / size);
      const n1 = hash(px * 0.61 + py * 18.3);
      const n2 = hash(px * 2.13 + py * 4.37 + 19);
      const grain = (n1 * 0.6 + n2 * 0.4 - 0.5) * 26;
      const base = 132 + grain;
      data[i] = Math.max(0, Math.min(255, base + 7));
      data[i + 1] = Math.max(0, Math.min(255, base + 2));
      data[i + 2] = Math.max(0, Math.min(255, base - 8));
      data[i + 3] = 14;
    }
    octx.putImageData(img, 0, 0);

    for (let i = 0; i < 110; i++) {
      const fx = hash(i * 3.7) * size;
      const fy = hash(i * 9.1 + 5) * size;
      const angle = hash(i * 1.9 + 12) * Math.PI * 2;
      const len = 5 + hash(i * 4.3 + 2) * 16;
      octx.strokeStyle = `rgba(116, 102, 78, ${(0.04 + hash(i * 5.7) * 0.06).toFixed(3)})`;
      octx.lineWidth = 0.6;
      octx.beginPath();
      octx.moveTo(fx, fy);
      octx.quadraticCurveTo(
        fx + Math.cos(angle) * len * 0.5 + (hash(i * 8.1) - 0.5) * 3,
        fy + Math.sin(angle) * len * 0.5 + (hash(i * 7.3) - 0.5) * 3,
        fx + Math.cos(angle) * len,
        fy + Math.sin(angle) * len
      );
      octx.stroke();
    }
    return off;
  }

  // Centripetal Catmull-Rom spline sampling for silky-smooth, constant-speed climbing curves
  private evalCatmullRom(
    p0: [number, number],
    p1: [number, number],
    p2: [number, number],
    p3: [number, number],
    t: number
  ): [number, number] {
    const t2 = t * t;
    const t3 = t2 * t;
    const u =
      0.5 *
      (2 * p1[0] +
        (-p0[0] + p2[0]) * t +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
    const v =
      0.5 *
      (2 * p1[1] +
        (-p0[1] + p2[1]) * t +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
    return [u, v];
  }

  private buildCliffPath(): void {
    let acc = 0;
    this.flights = RAW_FLIGHTS.map((raw) => {
      const pts = raw.pts;
      const n = pts.length;
      const subSteps = Math.max(12, Math.round(240 / Math.max(1, n - 1)));
      const rawCurve: Array<[number, number]> = [];

      for (let i = 0; i < n - 1; i++) {
        const p0 = i === 0 ? [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]] as [number, number] : pts[i - 1];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 =
          i + 2 < n
            ? pts[i + 2]
            : ([2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]] as [number, number]);

        const count = i === n - 2 ? subSteps + 1 : subSteps;
        for (let s = 0; s < count; s++) {
          const t = s / subSteps;
          rawCurve.push(this.evalCatmullRom(p0, p1, p2, p3, t));
        }
      }

      const samples: PathSample[] = [];
      let len = 0;
      for (let i = 0; i < rawCurve.length; i++) {
        if (i > 0) {
          len += Math.hypot(
            (rawCurve[i][0] - rawCurve[i - 1][0]) * this.imgAspect,
            rawCurve[i][1] - rawCurve[i - 1][1]
          );
        }
        const prev = rawCurve[Math.max(0, i - 2)];
        const next = rawCurve[Math.min(rawCurve.length - 1, i + 2)];
        const du = next[0] - prev[0];
        const dv = next[1] - prev[1];
        samples.push({
          u: rawCurve[i][0],
          v: rawCurve[i][1],
          du,
          dv,
          d: len,
        });
      }

      const flight: Flight = {
        pts: raw.pts,
        side: raw.side,
        samples,
        length: Math.max(0.012, len),
        startDist: acc,
      };
      acc += flight.length;
      return flight;
    });
    this.totalDist = acc;
  }

  private makeCloudInstance(
    layer: 'back' | 'front',
    seed: number,
    startX: number,
    baseY: number,
    veilOnly = false
  ): InkCloudInstance {
    const dir: 1 | -1 = hash(seed + 2.7) > 0.48 ? 1 : -1;
    const minAlpha = layer === 'back' ? 0.14 + hash(seed + 37.1) * 0.08 : veilOnly ? 0.12 + hash(seed + 38.3) * 0.08 : 0.10 + hash(seed + 37.9) * 0.08;
    const maxAlpha = layer === 'back' ? 0.46 + hash(seed + 41.3) * 0.16 : veilOnly ? 0.48 + hash(seed + 40.7) * 0.16 : 0.44 + hash(seed + 41.3) * 0.18;

    return {
      layer,
      x: startX,
      y: baseY,
      baseY,
      speed: (veilOnly ? 0.0022 + hash(seed + 19.1) * 0.0024 : 0.0032 + hash(seed + 19.1) * 0.0042) * dir,
      dir,
      flipX: hash(seed + 23.3) > 0.5,
      scaleX: veilOnly ? 1.55 + hash(seed + 29.7) * 0.85 : layer === 'back' ? 0.95 + hash(seed + 29.7) * 0.95 : 0.88 + hash(seed + 31.1) * 0.90,
      scaleY: veilOnly ? 0.78 + hash(seed + 33.1) * 0.42 : 0.85 + hash(seed + 35.1) * 0.48,
      baseAlpha: (minAlpha + maxAlpha) * 0.5,
      minAlpha,
      maxAlpha,
      fogSensitivity: 0.55 + hash(seed + 71.1) * 0.45,
      waveFreq: 0.08 + hash(seed + 73.7) * 0.09,
      wavePhase: hash(seed + 79.3) * Math.PI * 2,
      climbPhase: hash(seed + 83.9) * Math.PI * 2,
      bobAmp: 0.006 + hash(seed + 43.1) * 0.012,
      bobFreq: 0.07 + hash(seed + 47.9) * 0.09,
      bobPhase: hash(seed + 53.3) * Math.PI * 2,
      scaleBreathAmp: 0.045 + hash(seed + 59.1) * 0.055,
      scaleBreathFreq: 0.07 + hash(seed + 61.7) * 0.08,
      scaleBreathPhase: hash(seed + 67.3) * Math.PI * 2,
      veilOnly,
    };
  }

  // Persistent layered fog banks across the full canvas (never fade out to 0%; transparency shifts smoothly along the climb!)
  private initCinematicClouds(): void {
    this.clouds = [
      // Background fog banks behind the cliff
      this.makeCloudInstance('back', 101, 0.24, 0.26, false),
      this.makeCloudInstance('back', 211, 0.62, 0.44, false),
      this.makeCloudInstance('back', 307, 0.84, 0.66, false),
      this.makeCloudInstance('back', 419, 0.42, 0.78, true),
      this.makeCloudInstance('back', 521, 0.14, 0.58, true),
      // Foreground drifting fog wisps & veils rolling across the stairs (affecting traveler's vision!)
      this.makeCloudInstance('front', 613, 0.58, 0.76, false),
      this.makeCloudInstance('front', 709, 0.52, 0.48, false),
      this.makeCloudInstance('front', 823, 0.64, 0.24, false),
      this.makeCloudInstance('front', 937, 0.34, 0.62, true),
      this.makeCloudInstance('front', 1049, 0.76, 0.38, true),
    ];
  }

  public handleResize(): void {
    const parent = this.canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(420, height);

    this.canvas.width = Math.round(this.viewW * this.dpr);
    this.canvas.height = Math.round(this.viewH * this.dpr);
    this.canvas.style.width = `${this.viewW}px`;
    this.canvas.style.height = `${this.viewH}px`;

    const isWide = this.viewW >= 900;
    // Scale the wide 16:9 scroll so the cliff tower has commanding height and aligns nicely right of the text panel
    this.imgH = isWide ? this.viewH * 1.05 : this.viewH * 0.88;
    this.imgW = this.imgH * this.imgAspect;

    const cliffCenterScreenX = isWide ? this.viewW * 0.61 : this.viewW * 0.5;
    this.imgX = cliffCenterScreenX - 0.495 * this.imgW;
    this.imgY = isWide ? -this.viewH * 0.01 : this.viewH * 0.01;

    // Recompute live mountain-relative UV position every resize so she stays locked to the exact painted stair
    const s = this.samplePath(this.pathProgress, this.state === 'CLIMBING_DOWN');
    if (this.state === 'TOP_WAIT') {
      this.uvPos = { x: CHAIR_POS.u, y: CHAIR_POS.v };
    } else if (this.state === 'CLIMBING_UP' || this.state === 'CLIMBING_DOWN') {
      this.uvPos = s.uv;
    }
  }

  private uvToScreen(u: number, v: number): Vec2 {
    return {
      x: this.imgX + u * this.imgW,
      y: this.imgY + v * this.imgH,
    };
  }

  // Transform a mountain UV point into final displayed canvas coordinates under the live camera zoom/pan
  private uvToCanvas(
    u: number,
    v: number,
    cam: { zoom: number; panX: number; panY: number; focusX: number; focusY: number }
  ): Vec2 {
    const p = this.uvToScreen(u, v);
    return {
      x: (p.x - cam.focusX) * cam.zoom + cam.focusX + cam.panX,
      y: (p.y - cam.focusY) * cam.zoom + cam.focusY + cam.panY,
    };
  }

  // Keep the mountain rock-steady so the stair path stays visually locked at all moments
  private getCameraTransform(): { zoom: number; panX: number; panY: number; focusX: number; focusY: number } {
    return {
      zoom: 1,
      panX: 0,
      panY: 0,
      focusX: this.imgX + 0.495 * this.imgW,
      focusY: this.imgY + 0.44 * this.imgH,
    };
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver?.disconnect();
  }

  public setReducedMotion(value: boolean): void {
    this.reducedMotion = value;
  }

  public triggerFall(): void {
    if (this.state === 'FALLING') {
      this.fallVv = Math.min(this.fallVv - 0.14, 0.24);
      this.fallSpin += (this.fallSpin >= 0 ? 1 : -1) * 1.1;
      const pos = this.uvToScreen(this.fallU, this.fallV);
      this.spawnRing(pos.x, pos.y - 10, 34);
      this.spawnDust(pos.x, pos.y - 8, 5);
      playSlipChime();
      return;
    }

    const currU = this.uvPos.x;
    const currV = this.uvPos.y;
    const currScreen = this.uvToScreen(currU, currV);

    this.fallStartU = currU;
    this.fallStartV = currV;
    this.fallU = currU;
    this.fallV = currV;
    this.fallAngle = 0;

    const du = PATH_START[0] - currU;
    const dv = Math.max(0.10, PATH_START[1] - currV);
    const estTime = Math.max(0.55, Math.min(1.08, Math.sqrt((dv * this.imgH) / 580)));
    this.fallVu = du / estTime;
    this.fallVv = -140 / Math.max(240, this.imgH);
    this.fallSpin = this.facing === 1 ? 3.4 : -3.4;

    this.state = 'STUMBLE';
    this.stateTimer = 0;
    this.pauseTimer = 0;
    this.currentSide = 'front';

    this.spawnRing(currScreen.x, currScreen.y - 10, 42);
    this.spawnDust(currScreen.x, currScreen.y - 5, 7);
    playSlipChime();
  }

  // Smoothly sample Catmull-Rom arc-length table using canonical normalized progress ∈ [0, 1]
  private samplePath(progress: number, goingDown: boolean): { uv: Vec2; facing: 1 | -1; side: 'front' | 'back'; slopeX: number } {
    const dist = Math.max(0, Math.min(1, progress)) * this.totalDist;
    let f = this.flights[this.flights.length - 1];
    for (const candidate of this.flights) {
      if (dist >= candidate.startDist && dist <= candidate.startDist + candidate.length) {
        f = candidate;
        break;
      }
    }

    const localDist = Math.max(0, Math.min(f.length, dist - f.startDist));
    const samples = f.samples;
    let lo = 0;
    let hi = samples.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (samples[mid].d <= localDist) lo = mid;
      else hi = mid;
    }

    const s0 = samples[lo];
    const s1 = samples[Math.min(samples.length - 1, lo + 1)];
    const segLen = Math.max(1e-6, s1.d - s0.d);
    const t = Math.max(0, Math.min(1, (localDist - s0.d) / segLen));

    const uv = {
      x: s0.u + (s1.u - s0.u) * t,
      y: s0.v + (s1.v - s0.v) * t,
    };
    const du = s0.du + (s1.du - s0.du) * t;
    const dv = s0.dv + (s1.dv - s0.dv) * t;
    const mag = Math.max(1e-6, Math.hypot(du * this.imgAspect, dv));
    const dirSign = goingDown ? -1 : 1;
    const normX = (du * this.imgAspect * dirSign) / mag;

    // Hysteresis prevents rapid left/right flipping on near-vertical bends
    if (normX > 0.16) this.lastTurnFacing = 1;
    else if (normX < -0.16) this.lastTurnFacing = -1;

    return { uv, facing: this.lastTurnFacing, side: f.side, slopeX: normX };
  }

  // Smooth fog percentage across the climb (never 0% — breathes organically between misty and clearer air)
  private computeClimbFog(progress: number): number {
    const waveA = 0.5 + 0.5 * Math.sin(progress * Math.PI * 2.4 + 0.65);
    const waveB = 0.5 + 0.5 * Math.sin(progress * Math.PI * 4.8 - 0.9);
    const slowDrift = 0.5 + 0.5 * Math.sin(this.elapsed * 0.085);
    // Mistier lower base, shifting fog bank around mid-climb, gently parting near summit
    const baseAltitudeFog = 0.54 - progress * 0.22;
    const raw = baseAltitudeFog * 0.48 + waveA * 0.28 + waveB * 0.14 + slowDrift * 0.10;
    return Math.max(0.18, Math.min(0.95, raw));
  }

  private getCloudAlpha(c: InkCloudInstance, climbProgress: number): number {
    const climbWave = 0.5 + 0.5 * Math.sin(climbProgress * Math.PI * 2.2 + c.climbPhase);
    const timeWave = 0.5 + 0.5 * Math.sin(this.elapsed * c.waveFreq + c.wavePhase);
    const density = Math.max(
      0,
      Math.min(1, climbWave * 0.46 + timeWave * 0.24 + this.climbFog * c.fogSensitivity * 0.56)
    );
    return c.minAlpha + (c.maxAlpha - c.minAlpha) * density;
  }

  // Measure actual foreground fog right over the traveler using live camera zoom & 1.35× cloud parallax
  private measureLocalFogAtClimber(): number {
    const cam = this.getCameraTransform();
    const climberUV =
      this.state === 'STUMBLE' || this.state === 'FALLING' || this.state === 'LANDING'
        ? { x: this.fallU, y: this.fallV }
        : this.uvPos;
    const pt = this.uvToCanvas(climberUV.x, climberUV.y, cam);
    const baseW = Math.max(260, Math.min(580, this.viewW * 0.38));
    const fgZoom = 1 + (cam.zoom - 1) * 1.35;
    let fogAccum = this.climbFog * 0.42;

    for (const c of this.clouds) {
      if (c.layer !== 'front') continue;
      const alpha = this.getCloudAlpha(c, this.pathProgress);
      const breath = 1 + Math.sin(this.elapsed * c.scaleBreathFreq + c.scaleBreathPhase) * c.scaleBreathAmp;
      const cxRaw = c.x * this.viewW;
      const cyRaw = c.y * this.viewH;
      const cx = (cxRaw - cam.focusX) * fgZoom + cam.focusX + cam.panX * 1.35;
      const cy = (cyRaw - cam.focusY) * fgZoom + cam.focusY + cam.panY * 1.35;
      const rx = baseW * c.scaleX * breath * fgZoom * 0.48;
      const ry = (baseW * c.scaleY * breath * fgZoom / this.cloudAspect) * 0.58;
      const dx = (pt.x - cx) / Math.max(40, rx);
      const dy = (pt.y - cy) / Math.max(30, ry);
      const d2 = dx * dx + dy * dy;
      if (d2 < 1.35) {
        fogAccum += alpha * Math.exp(-d2 * 1.65) * 1.15;
      }
    }
    return Math.max(0.08, Math.min(1, fogAccum));
  }

  private getClimberScreenPos(): Vec2 {
    if (this.state === 'STUMBLE' || this.state === 'FALLING' || this.state === 'LANDING') {
      return this.uvToScreen(this.fallU, this.fallV);
    }
    return this.uvToScreen(this.uvPos.x, this.uvPos.y);
  }

  private spawnRandomBird(): void {
    this.bird.active = true;
    this.bird.progress = 0;
    this.bird.dir = Math.random() > 0.5 ? 1 : -1;
    this.bird.duration = 18 + Math.random() * 18;
    this.bird.baseV = 0.08 + Math.random() * 0.24;
    this.bird.inFront = Math.random() > 0.45;
    this.bird.wingPhase = Math.random() * Math.PI * 2;
    this.bird.glideTimer = 1.2 + Math.random() * 2.8;
    this.bird.isGliding = Math.random() > 0.45;
    this.bird.sizeScale = 0.78 + Math.random() * 0.36;
    this.bird.nextSpeedShift = 1.8 + Math.random() * 3.4;
    this.bird.speedFactor = 0.74 + Math.random() * 0.45;
    this.bird.driftPoints = [
      { f: 0.28 + Math.random() * 0.34, amp: 0.011 + Math.random() * 0.010, phase: Math.random() * 6.28 },
      { f: 0.74 + Math.random() * 0.52, amp: 0.006 + Math.random() * 0.006, phase: Math.random() * 6.28 },
      { f: 1.42 + Math.random() * 0.78, amp: 0.003 + Math.random() * 0.003, phase: Math.random() * 6.28 },
    ];
  }

  private getBirdScreenState(): { x: number; y: number; alpha: number; flap: number; tilt: number } {
    const p = this.bird.progress;
    const t = this.elapsed;

    const fadeIn = Math.min(1, p / 0.16);
    const fadeOut = Math.min(1, (1 - p) / 0.16);
    const edgeFade = Math.sin(Math.min(fadeIn, fadeOut) * (Math.PI / 2));

    const spanStart = this.bird.dir === 1 ? -0.08 : 1.08;
    const spanEnd = this.bird.dir === 1 ? 1.08 : -0.08;
    const x = (spanStart + (spanEnd - spanStart) * p) * this.viewW;

    let dv = 0;
    let slope = 0;
    for (const wave of this.bird.driftPoints) {
      dv += Math.sin(t * wave.f + wave.phase) * wave.amp;
      slope += Math.cos(t * wave.f + wave.phase) * wave.amp * wave.f;
    }
    const y = this.imgY + (this.bird.baseV + dv) * this.imgH;
    const tilt = Math.max(-0.18, Math.min(0.18, slope * 1.6 * this.bird.dir));
    const flap = this.bird.isGliding ? 0.16 : Math.sin(this.bird.wingPhase);
    const baseAlpha = this.bird.inFront ? 0.80 : 0.48;
    return { x, y, alpha: baseAlpha * edgeFade, flap, tilt };
  }

  private spawnRing(x: number, y: number, maxRadius: number): void {
    this.rings.push({ x, y, radius: 4, maxRadius, life: 0, maxLife: 0.65 });
  }

  private spawnDust(x: number, y: number, count: number, color = PALETTE.inkSoft): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 22 + Math.random() * 42;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.65 - 12,
        size: 2.0 + Math.random() * 2.8,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.35,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 3.5,
        color,
      });
    }
  }

  private update(dt: number): void {
    const animScale = this.reducedMotion ? 0.4 : 1;
    this.elapsed += dt * animScale;

    if (this.landingSquash > 0) {
      this.landingSquash = Math.max(0, this.landingSquash - dt * 3.2);
    }

    // Continuous drifting fog banks: transparency changes smoothly over the climb and never fades completely out
    const targetClimbFog = this.computeClimbFog(this.pathProgress);
    this.climbFog += (targetClimbFog - this.climbFog) * Math.min(1, dt * 0.9);

    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.x += c.speed * dt * animScale;
      c.y = c.baseY + Math.sin(this.elapsed * c.bobFreq + c.bobPhase) * c.bobAmp;

      // Wrap seamlessly far offscreen instead of fading out to zero
      if (c.dir === 1 && c.x > 1.48) {
        c.x = -0.48;
      } else if (c.dir === -1 && c.x < -0.48) {
        c.x = 1.48;
      }
    }

    // Measure live foreground fog over the traveler and update her vision smoothly
    const targetLocalFog = this.measureLocalFogAtClimber();
    this.localFog += (targetLocalFog - this.localFog) * Math.min(1, dt * 1.4);
    this.vision = Math.max(0.14, Math.min(1, 1 - this.localFog * 0.88));

    if (this.bird.active) {
      this.bird.nextSpeedShift -= dt;
      if (this.bird.nextSpeedShift <= 0) {
        this.bird.speedFactor = 0.66 + Math.random() * 0.62;
        this.bird.nextSpeedShift = 1.6 + Math.random() * 3.4;
      }

      this.bird.glideTimer -= dt;
      if (this.bird.glideTimer <= 0) {
        this.bird.isGliding = !this.bird.isGliding;
        this.bird.glideTimer = this.bird.isGliding ? 0.9 + Math.random() * 2.1 : 1.4 + Math.random() * 2.6;
      }

      if (!this.bird.isGliding) {
        this.bird.wingPhase += dt * animScale * (5.6 + Math.sin(this.elapsed * 0.7) * 1.0);
      }

      this.bird.progress += (dt * animScale * this.bird.speedFactor) / this.bird.duration;
      if (this.bird.progress >= 1) {
        this.bird.active = false;
        this.bird.waitTimer = 3.2 + Math.random() * 7.8;
      }
    } else {
      this.bird.waitTimer -= dt * animScale;
      if (this.bird.waitTimer <= 0) {
        this.spawnRandomBird();
      }
    }

    // Slow, contemplative, vision-dependent climbing rhythm (slower & more cautious in thick fog!)
    if (this.state === 'CLIMBING_UP' || this.state === 'CLIMBING_DOWN') {
      this.nextPaceShift -= dt;
      if (this.nextPaceShift <= 0) {
        this.paceTarget = 0.56 + Math.random() * 0.58;
        this.nextPaceShift = 1.8 + Math.random() * 3.6;
      }
      this.paceMultiplier += (this.paceTarget - this.paceMultiplier) * Math.min(1, dt * 1.1);

      // Pause more frequently when visibility is poor to peer carefully into the mist
      const pauseRate = this.localFog > 0.52 ? 1.55 : 0.9;
      if (this.pauseTimer > 0) {
        this.pauseTimer = Math.max(0, this.pauseTimer - dt);
        if (this.pauseTimer === 0) {
          this.pauseLookFlip = false;
          this.nextPauseCountdown = (4.8 + Math.random() * 7.8) / pauseRate;
        }
      } else {
        this.nextPauseCountdown -= dt * pauseRate;
        if (this.nextPauseCountdown <= 0 && this.currentSide === 'front') {
          this.pauseTimer = 1.1 + Math.random() * (1.9 + this.localFog * 1.8);
          this.pauseLookFlip = Math.random() > 0.55;
        }
      }
    }

    // Ease smoothly into/out of pauses so stopping and starting feel fluid
    const targetEase = this.pauseTimer > 0 ? 0 : 1;
    this.paceEase += (targetEase - this.paceEase) * Math.min(1, dt * 2.8);

    // Vision scales speed smoothly from ~0.30× in thick fog to 1.0× in clear air
    const visionSpeedFactor = 0.28 + 0.72 * Math.pow(this.vision, 1.35);
    const baseSpeed = 0.045 * animScale;
    const stepSpeed = baseSpeed * this.paceMultiplier * this.paceEase * visionSpeedFactor;
    const deltaProgress = this.totalDist > 0 ? (stepSpeed * dt) / this.totalDist : 0;

    let targetLean = 0;
    if (this.state === 'CLIMBING_UP') {
      this.pathProgress += deltaProgress;
      if (stepSpeed > 0.001) {
        this.walkPhase += dt * (3.2 + this.paceMultiplier * 3.0) * (0.42 + 0.58 * this.vision) * this.paceEase * animScale;
      }

      if (this.pathProgress >= 1) {
        this.pathProgress = 1;
        this.uvPos = { x: CHAIR_POS.u, y: CHAIR_POS.v };
        this.facing = -1; // face left toward the tea table & cottage doorway
        this.lastTurnFacing = -1;
        this.currentSide = 'front';
        this.pauseTimer = 0;
        this.paceEase = 1;
        this.state = 'TOP_WAIT';
        this.stateTimer = 0;
        const sitPt = this.uvToScreen(CHAIR_POS.u, CHAIR_POS.v);
        this.spawnRing(sitPt.x, sitPt.y - 6, 22);
        playHomeChime();
      } else {
        const s = this.samplePath(this.pathProgress, false);
        this.uvPos = s.uv;
        this.facing = this.pauseTimer > 0 && this.pauseLookFlip ? (s.facing === 1 ? -1 : 1) : s.facing;
        this.currentSide = s.side;
        targetLean = this.facing * (0.045 + this.localFog * 0.095) * (0.35 + 0.65 * this.paceEase);
      }
    } else if (this.state === 'TOP_WAIT') {
      this.stateTimer += dt;
      this.uvPos = { x: CHAIR_POS.u, y: CHAIR_POS.v };
      targetLean = 0;
      if (this.stateTimer >= TOP_WAIT_DURATION) {
        this.state = 'CLIMBING_DOWN';
        this.stateTimer = 0;
        this.nextPauseCountdown = 5 + Math.random() * 7;
      }
    } else if (this.state === 'CLIMBING_DOWN') {
      this.pathProgress -= deltaProgress * 1.04;
      if (stepSpeed > 0.001) {
        this.walkPhase += dt * (3.4 + this.paceMultiplier * 3.0) * (0.42 + 0.58 * this.vision) * this.paceEase * animScale;
      }

      if (this.pathProgress <= 0) {
        this.pathProgress = 0;
        const s = this.samplePath(0, false);
        this.uvPos = s.uv;
        this.facing = s.facing;
        this.currentSide = 'front';
        this.pauseTimer = 0;
        this.paceEase = 1;
        this.nextPauseCountdown = 5.5 + Math.random() * 7.5;
        this.state = 'CLIMBING_UP';
        this.stateTimer = 0;
      } else {
        const s = this.samplePath(this.pathProgress, true);
        this.uvPos = s.uv;
        this.facing = this.pauseTimer > 0 && this.pauseLookFlip ? (s.facing === 1 ? -1 : 1) : s.facing;
        this.currentSide = s.side;
        targetLean = this.facing * (0.035 + this.localFog * 0.085) * (0.35 + 0.65 * this.paceEase);
      }
    } else if (this.state === 'STUMBLE') {
      targetLean = 0;
      this.stateTimer += dt;
      const t = Math.min(1, this.stateTimer / 0.11);
      this.fallU = this.fallStartU;
      this.fallV = this.fallStartV - (Math.sin(t * Math.PI) * 9) / Math.max(240, this.imgH);
      this.fallAngle = this.facing * t * 0.42;
      if (this.stateTimer >= 0.11) {
        this.state = 'FALLING';
        this.stateTimer = 0;
      }
    } else if (this.state === 'FALLING') {
      targetLean = 0;
      this.stateTimer += dt;
      this.fallVv += (1060 / Math.max(240, this.imgH)) * dt;
      this.fallU += this.fallVu * dt;
      this.fallV += this.fallVv * dt;
      this.fallAngle += this.fallSpin * dt;

      if (Math.random() < 0.4) {
        const fpt = this.uvToScreen(this.fallU, this.fallV);
        this.particles.push({
          x: fpt.x + (Math.random() - 0.5) * 9,
          y: fpt.y - 6,
          vx: -this.fallVu * this.imgW * 0.1 + (Math.random() - 0.5) * 18,
          vy: -22 - Math.random() * 18,
          size: 2.0 + Math.random() * 2.2,
          life: 0,
          maxLife: 0.34,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 4,
          color: PALETTE.inkSoft,
        });
      }

      if (this.fallV >= PATH_START[1]) {
        this.fallU = PATH_START[0];
        this.fallV = PATH_START[1];
        this.fallAngle = 0;
        this.landingSquash = 1;
        this.state = 'LANDING';
        this.stateTimer = 0;
        const basePt = this.uvToScreen(PATH_START[0], PATH_START[1]);
        this.spawnRing(basePt.x, basePt.y, 40);
        this.spawnDust(basePt.x, basePt.y, 8);
        playLandThud();
      }
    } else if (this.state === 'LANDING') {
      targetLean = 0;
      this.stateTimer += dt;
      if (this.stateTimer >= 0.55) {
        this.pathProgress = 0;
        this.uvPos = { x: PATH_START[0], y: PATH_START[1] };
        this.facing = -1;
        this.lastTurnFacing = -1;
        this.currentSide = 'front';
        this.walkPhase = 0;
        this.pauseTimer = 0;
        this.paceEase = 1;
        this.smoothLean = 0;
        this.nextPauseCountdown = 5.5 + Math.random() * 7;
        this.state = 'CLIMBING_UP';
        this.stateTimer = 0;
      }
    }

    this.smoothLean += (targetLean - this.smoothLean) * Math.min(1, dt * 4.5);

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        this.rings.splice(i, 1);
        continue;
      }
      const p = 1 - Math.pow(1 - r.life / r.maxLife, 3);
      r.radius = 4 + (r.maxRadius - 4) * p;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 45 * dt;
      p.rot += p.vrot * dt;
    }

    // Occasional solitary pine needle or tiny ink leaf carried gently on the mountain breeze
    if (this.leaves.length < 2) {
      this.leafSpawnTimer -= dt * animScale;
      if (this.leafSpawnTimer <= 0) {
        this.spawnDriftingLeaf();
        this.leafSpawnTimer = 6.5 + Math.random() * 9.5;
      }
    }
    for (let i = this.leaves.length - 1; i >= 0; i--) {
      const leaf = this.leaves[i];
      leaf.x += (leaf.vx + Math.sin(this.elapsed * leaf.swayFreq + leaf.swayPhase) * leaf.swayAmp) * dt * animScale;
      leaf.y += leaf.vy * dt * animScale;
      leaf.rot += leaf.vrot * dt * animScale;
      if (leaf.y > this.viewH + 24 || leaf.x < -30 || leaf.x > this.viewW + 30) {
        this.leaves.splice(i, 1);
      }
    }
  }

  private spawnDriftingLeaf(): void {
    const isNeedle = Math.random() > 0.45;
    const fromRight = Math.random() > 0.25;
    const startX = fromRight
      ? this.viewW * (0.48 + Math.random() * 0.48)
      : this.viewW * (0.04 + Math.random() * 0.45);
    const startY = -12 - Math.random() * 30;
    const windDir = fromRight ? -1 : 1;

    this.leaves.push({
      x: startX,
      y: startY,
      vx: windDir * (14 + Math.random() * 14),
      vy: 14 + Math.random() * 11,
      swayFreq: 0.7 + Math.random() * 0.65,
      swayAmp: 12 + Math.random() * 14,
      swayPhase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.15,
      size: isNeedle ? 5.2 + Math.random() * 2.8 : 3.6 + Math.random() * 2.1,
      kind: isNeedle ? 'needle' : 'leaf',
      alpha: 0.34 + Math.random() * 0.20,
    });
  }

  private fingerSmudge(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    rx: number,
    ry: number,
    angle: number,
    rgb: string,
    alpha: number
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(1, ry / Math.max(0.5, rx));
    const grad = ctx.createRadialGradient(0, 0, rx * 0.10, 0, 0, rx);
    grad.addColorStop(0, `rgba(${rgb}, ${(alpha * 0.92).toFixed(3)})`);
    grad.addColorStop(0.62, `rgba(${rgb}, ${(alpha * 0.60).toFixed(3)})`);
    grad.addColorStop(0.88, `rgba(${rgb}, ${(alpha * 0.40).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Sketchy organic hand-inked line to blend rustic furniture seamlessly with the painted cottage & fence
  private sketchLine(
    ctx: CanvasRenderingContext2D,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    seed: number,
    width: number,
    color = PALETTE.inkDeep
  ): void {
    const mx = (x0 + x1) * 0.5 + (hash(seed) - 0.5) * 0.9;
    const my = (y0 + y1) * 0.5 + (hash(seed + 7) - 0.5) * 0.9;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.stroke();
  }

  private render(): void {
    const ctx = this.ctx;
    const cam = this.getCameraTransform();

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawPaperWash(ctx);

    // 1. Background faded ink-wash clouds with softer parallax (0.45×)
    ctx.save();
    ctx.translate(cam.focusX + cam.panX * 0.45, cam.focusY + cam.panY * 0.45);
    ctx.scale(1 + (cam.zoom - 1) * 0.45, 1 + (cam.zoom - 1) * 0.45);
    ctx.translate(-cam.focusX, -cam.focusY);
    this.drawCloudLayer(ctx, 'back');
    ctx.restore();

    // 2. Wide scroll world with slow cinematic pan-in / pan-out
    ctx.save();
    ctx.translate(cam.focusX + cam.panX, cam.focusY + cam.panY);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.focusX, -cam.focusY);

    if (this.bird.active && !this.bird.inFront) {
      this.drawInkBird(ctx);
    }

    const climberBehind =
      this.currentSide === 'back' &&
      (this.state === 'CLIMBING_UP' || this.state === 'CLIMBING_DOWN');
    if (climberBehind) {
      this.drawInkClimber(ctx);
    }

    // Wide scroll photo with the native painted summit house (outer pure paper masked for clean rock occlusion!)
    if (this.cliffReady && this.cliffImgCanvas) {
      ctx.drawImage(this.cliffImgCanvas, this.imgX, this.imgY, this.imgW, this.imgH);
    }

    // Soft organic candle flicker inside the painted cottage window & doorway (warmer while resting)
    this.drawNativeHouseGlow(ctx);

    // Faint slow-rising curl of hearth chimney smoke from the house roof ridge
    this.drawChimneySmoke(ctx);

    // Rustic ink-and-wash timber tea table & low chair blended right beside the house fence!
    this.drawRusticTableAndChair(ctx);

    if (this.bird.active && this.bird.inFront) {
      this.drawInkBird(ctx);
    }

    this.drawRings(ctx);
    if (!climberBehind) {
      this.drawInkClimber(ctx);
    }
    this.drawParticles(ctx);

    ctx.restore();

    // Occasional solitary pine needle or tiny ink leaf floating softly across the sky
    this.drawDriftingLeaves(ctx);

    // 3. Foreground ethereal fog wisps & veils with soft gentle breathing
    ctx.save();
    ctx.translate(cam.focusX + cam.panX * 1.35, cam.focusY + cam.panY * 1.35);
    ctx.scale(1 + (cam.zoom - 1) * 1.35, 1 + (cam.zoom - 1) * 1.35);
    ctx.translate(-cam.focusX, -cam.focusY);
    this.drawCloudLayer(ctx, 'front');
    ctx.restore();

    // Subtle overall atmospheric haze whose opacity shifts gently over the climb
    const veilAlpha = 0.04 + this.climbFog * 0.22;
    const hazeGrad = ctx.createLinearGradient(0, this.viewH * 0.08, 0, this.viewH * 0.96);
    hazeGrad.addColorStop(0, `rgba(241, 234, 217, ${(veilAlpha * 0.35).toFixed(3)})`);
    hazeGrad.addColorStop(0.55, `rgba(239, 232, 214, ${(veilAlpha * 0.72).toFixed(3)})`);
    hazeGrad.addColorStop(1, `rgba(238, 229, 208, ${(veilAlpha * 1.05).toFixed(3)})`);
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    this.drawBottomFog(ctx);
    this.drawPaperTexture(ctx);

    ctx.restore();
  }

  // Extraordinarily gentle, slow sky light & paper tone shift (~160s cycle, barely a few RGB points)
  private drawPaperWash(ctx: CanvasRenderingContext2D): void {
    const cycle = this.elapsed * 0.039;
    const coolMix = 0.5 + 0.5 * Math.sin(cycle);
    const warmMix = 0.5 + 0.5 * Math.sin(cycle * 0.71 + 1.9);

    const mix = (a: number, b: number, c: number) => Math.round(a + (b - a) * coolMix + (c - a) * (warmMix * 0.45));

    const topR = mix(246, 243, 247);
    const topG = mix(240, 242, 236);
    const topB = mix(223, 231, 217);

    const midR = mix(243, 240, 243);
    const midG = mix(236, 238, 232);
    const midB = mix(217, 225, 211);

    const lowR = mix(239, 236, 238);
    const lowG = mix(231, 232, 226);
    const lowB = mix(211, 218, 204);

    const grad = ctx.createLinearGradient(0, 0, 0, this.viewH);
    grad.addColorStop(0, `rgb(${topR}, ${topG}, ${topB})`);
    grad.addColorStop(0.55, `rgb(${midR}, ${midG}, ${midB})`);
    grad.addColorStop(1, `rgb(${lowR}, ${lowG}, ${lowB})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.viewW, this.viewH);
  }

  // Delicate, slow-curling wisps of hearth smoke rising from the painted cottage roof
  private drawChimneySmoke(ctx: CanvasRenderingContext2D): void {
    const origin = this.uvToScreen(CHIMNEY_POS.u, CHIMNEY_POS.v);
    const s = Math.max(0.65, this.imgH / 756);
    const isResting = this.state === 'TOP_WAIT';
    const wispCount = 6;
    const cycleSec = 10.5;
    const intensity = isResting ? 1.0 : 0.68;

    ctx.save();
    for (let i = 0; i < wispCount; i++) {
      const p = ((this.elapsed + (i * cycleSec) / wispCount) % cycleSec) / cycleSec;
      const fadeIn = Math.min(1, p / 0.16);
      const fadeOut = Math.pow(1 - p, 1.35);
      const alpha = fadeIn * fadeOut * 0.19 * intensity;
      if (alpha <= 0.005) continue;

      const rise = p * 54 * s;
      const driftX = (p * 18 + Math.sin(p * Math.PI * 2.1 + this.elapsed * 0.42) * 5.2 * p) * s;
      const rx = (2.6 + p * 8.6) * s;
      const ry = (2.2 + p * 6.0) * s;
      const cx = origin.x + driftX;
      const cy = origin.y - rise;

      this.fingerSmudge(ctx, cx, cy, rx, ry, -0.2 + p * 0.4, '118, 114, 106', alpha);
    }
    ctx.restore();
  }

  private drawDriftingLeaves(ctx: CanvasRenderingContext2D): void {
    for (const leaf of this.leaves) {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rot);
      ctx.globalAlpha = leaf.alpha;
      ctx.lineCap = 'round';

      if (leaf.kind === 'needle') {
        ctx.strokeStyle = 'rgba(46, 44, 38, 0.9)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(-leaf.size * 0.6, 0);
        ctx.quadraticCurveTo(0, -1.0, leaf.size * 0.6, 0.4);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(66, 61, 52, 0.78)';
        ctx.beginPath();
        ctx.ellipse(0, 0, leaf.size * 0.72, leaf.size * 0.30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(38, 36, 30, 0.65)';
        ctx.lineWidth = 0.55;
        ctx.beginPath();
        ctx.moveTo(-leaf.size * 0.5, 0);
        ctx.lineTo(leaf.size * 0.78, 0.25);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Persistent drifting fog banks whose transparency smoothly evolves over the traveler's climb (never fading out to 0%)
  private drawCloudLayer(ctx: CanvasRenderingContext2D, layer: 'back' | 'front'): void {
    const baseW = Math.max(260, Math.min(580, this.viewW * 0.38));
    const climbProgress = this.pathProgress;

    for (const c of this.clouds) {
      if (c.layer !== layer) continue;

      const alpha = this.getCloudAlpha(c, climbProgress);
      const breath = 1 + Math.sin(this.elapsed * c.scaleBreathFreq + c.scaleBreathPhase) * c.scaleBreathAmp;
      const cw = baseW * c.scaleX * breath;
      const ch = (baseW * c.scaleY * breath) / this.cloudAspect;
      const cx = c.x * this.viewW;
      const cy = c.y * this.viewH;

      ctx.save();
      ctx.translate(cx, cy);

      if (c.veilOnly || !this.cloudReady || !this.cloudSpriteCanvas) {
        // Soft silky mountain fog bank (broad radial paper-mist wash)
        ctx.scale(1, ch / Math.max(1, cw));
        const r = cw * 0.52;
        const grad = ctx.createRadialGradient(0, 0, r * 0.06, 0, 0, r);
        const rgb = layer === 'back' ? '208, 202, 188' : '236, 229, 212';
        grad.addColorStop(0, `rgba(${rgb}, ${(alpha * 0.92).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(${rgb}, ${(alpha * 0.58).toFixed(3)})`);
        grad.addColorStop(0.78, `rgba(${rgb}, ${(alpha * 0.22).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Soft misty sprite woven with a subtle warm fog halo so it feels like drifting fog, not stamp clouds
        ctx.save();
        ctx.scale(1, ch / Math.max(1, cw));
        const r = cw * 0.54;
        const halo = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r);
        halo.addColorStop(0, `rgba(235, 228, 211, ${(alpha * 0.64).toFixed(3)})`);
        halo.addColorStop(0.6, `rgba(235, 228, 211, ${(alpha * 0.28).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(235, 228, 211, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.globalAlpha = Math.max(0.08, Math.min(0.85, alpha * 0.85));
        if (c.flipX) ctx.scale(-1, 1);
        ctx.drawImage(this.cloudSpriteCanvas, -cw * 0.5, -ch * 0.5, cw, ch);
      }

      ctx.restore();
    }
  }

  // Soft flickering candlelight / oil-lamp shimmer inside the painted cottage window & doorway
  private drawNativeHouseGlow(ctx: CanvasRenderingContext2D): void {
    const win = this.uvToScreen(HOUSE_WINDOW_POS.u, HOUSE_WINDOW_POS.v);
    const door = this.uvToScreen(HOUSE_DOOR_POS.u, HOUSE_DOOR_POS.v);
    const s = Math.max(0.65, this.imgH / 756);
    const t = this.elapsed;

    // Gentle, organic multi-wave flicker like a sheltered oil lamp behind paper lattice
    const flicker =
      0.86 +
      0.09 * Math.sin(t * 5.7) +
      0.055 * Math.sin(t * 11.3 + 1.4) +
      0.04 * Math.cos(t * 2.9 + 0.6) +
      0.025 * Math.sin(t * 17.9 + 2.3);
    const isResting = this.state === 'TOP_WAIT';
    const baseStrength = (isResting ? 1.0 : 0.42) * Math.max(0.68, Math.min(1.16, flicker));
    const swayX = Math.sin(t * 3.8 + 0.7) * 0.7 * s;
    const swayY = Math.cos(t * 4.9 + 0.3) * 0.5 * s;

    ctx.save();

    // Warm outer halo softly spilling onto the wooden porch & steps
    const auraR = (isResting ? 46 : 30) * s * (0.94 + flicker * 0.08);
    const aura = ctx.createRadialGradient(door.x + swayX, door.y + swayY, 1, door.x, door.y, auraR);
    aura.addColorStop(0, `rgba(244, 206, 128, ${(0.28 * baseStrength).toFixed(3)})`);
    aura.addColorStop(0.45, `rgba(240, 194, 112, ${(0.12 * baseStrength).toFixed(3)})`);
    aura.addColorStop(1, 'rgba(240, 194, 112, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(door.x, door.y, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Soft rounded candle wash inside the lattice window frame
    this.fingerSmudge(
      ctx,
      win.x + swayX * 0.35,
      win.y + swayY * 0.35,
      5.8 * s,
      4.8 * s,
      0,
      '240, 196, 114',
      0.56 * baseStrength
    );

    // Soft rounded candle wash warming the dark cottage doorway
    this.fingerSmudge(
      ctx,
      door.x + swayX * 0.45,
      door.y + 0.4 * s + swayY * 0.35,
      4.8 * s,
      7.2 * s,
      0,
      '244, 202, 120',
      0.62 * baseStrength
    );

    // Delicate brighter ember core deep inside the doorway
    this.fingerSmudge(
      ctx,
      door.x + swayX * 0.6,
      door.y + 1.2 * s,
      2.2 * s,
      2.6 * s,
      0,
      '252, 224, 158',
      0.42 * baseStrength
    );

    ctx.restore();
  }

  // Soft two-pass brush line matching the scanned charcoal-brown ink strokes of the painted house & fence
  private inkBrushLine(
    ctx: CanvasRenderingContext2D,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    seed: number,
    width: number,
    inkAlpha = 0.72
  ): void {
    const mx = (x0 + x1) * 0.5 + (hash(seed) - 0.5) * 0.75;
    const my = (y0 + y1) * 0.5 + (hash(seed + 7) - 0.5) * 0.75;

    // 1. Diluted outer ink bleed (matches scanned brush softness on Xuan paper)
    ctx.strokeStyle = `rgba(68, 64, 56, ${(inkAlpha * 0.36).toFixed(3)})`;
    ctx.lineWidth = width * 1.9;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.stroke();

    // 2. Soft charcoal-umber core stroke matching the house timber posts & fence rails
    ctx.strokeStyle = `rgba(42, 39, 34, ${inkAlpha.toFixed(3)})`;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.stroke();
  }

  // Hand-inked rustic tea table & low chair blended optically into the painted cottage & wooden fence
  private drawRusticTableAndChair(ctx: CanvasRenderingContext2D): void {
    const tPt = this.uvToScreen(TABLE_POS.u, TABLE_POS.v);
    const cPt = this.uvToScreen(CHAIR_POS.u, CHAIR_POS.v);
    const s = Math.max(0.58, (this.imgH / 756) * 0.84);
    const wPost = Math.max(0.75, 1.15 * s);
    const wRail = Math.max(0.55, 0.82 * s);
    // Match the slight upward-right perspective tilt of the house porch & fence rails (~ -0.17 rad)
    const terraceTilt = -0.17;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Subtle diffused ink ground wash tying furniture feet into the painted stone terrace
    this.fingerSmudge(
      ctx,
      (tPt.x + cPt.x) * 0.5,
      (tPt.y + cPt.y) * 0.5 + 0.5 * s,
      14 * s,
      2.6 * s,
      terraceTilt,
      '56, 53, 46',
      0.34
    );

    // ---- Low timber tea table (matches fence woodwork & wall wash, zero flat white rectangles) ----
    ctx.save();
    ctx.translate(tPt.x, tPt.y);
    ctx.rotate(terraceTilt);
    const tw = 11.0 * s;
    const th = 6.2 * s;

    // Translucent warm-grey paper wash matching the painted cottage wall tone
    ctx.fillStyle = 'rgba(182, 176, 162, 0.34)';
    ctx.fillRect(-tw * 0.5, -th - 1.2 * s, tw, 1.8 * s);
    ctx.fillStyle = 'rgba(78, 74, 66, 0.24)';
    ctx.fillRect(-tw * 0.48, -th + 0.1 * s, tw * 0.96, 1.2 * s);

    // Tabletop & timber legs painted with two-pass soft brush ink
    this.inkBrushLine(ctx, -tw * 0.54, -th - 1.0 * s, tw * 0.54, -th - 0.9 * s, 11, wPost * 0.92, 0.78);
    this.inkBrushLine(ctx, -tw * 0.50, -th + 0.4 * s, tw * 0.50, -th + 0.5 * s, 17, wRail, 0.62);
    this.inkBrushLine(ctx, -tw * 0.36, -th - 0.1 * s, -tw * 0.40, 0.4 * s, 23, wPost, 0.76);
    this.inkBrushLine(ctx, tw * 0.36, -th - 0.1 * s, tw * 0.40, 0.4 * s, 29, wPost, 0.76);
    // Low rustic wooden cross-rail echoing the house railing
    this.inkBrushLine(ctx, -tw * 0.38, -th * 0.36, tw * 0.38, -th * 0.36, 31, wRail * 0.85, 0.54);

    // Soft ink-dab teapot & cup (no crisp vector box corners)
    this.fingerSmudge(ctx, -1.8 * s, -th - 2.6 * s, 2.0 * s, 1.6 * s, 0, '48, 44, 38', 0.72);
    this.fingerSmudge(ctx, 2.0 * s, -th - 2.3 * s, 1.2 * s, 1.1 * s, 0, '58, 54, 46', 0.66);

    if (this.state === 'TOP_WAIT') {
      const drift = Math.sin(this.elapsed * 1.9) * 1.5 * s;
      ctx.strokeStyle = 'rgba(78, 74, 66, 0.28)';
      ctx.lineWidth = Math.max(0.55, 0.68 * s);
      ctx.beginPath();
      ctx.moveTo(2.0 * s, -th - 3.6 * s);
      ctx.quadraticCurveTo(1.5 * s + drift, -th - 7.4 * s, 2.6 * s - drift * 0.5, -th - 11.2 * s);
      ctx.stroke();
    }
    ctx.restore();

    // ---- Matching weathered wooden chair angled with the porch fence ----
    ctx.save();
    ctx.translate(cPt.x, cPt.y);
    ctx.rotate(terraceTilt);
    const cw = 6.4 * s;
    const ch = 4.4 * s;

    ctx.fillStyle = 'rgba(176, 170, 156, 0.32)';
    ctx.fillRect(-cw * 0.46, -ch - 0.9 * s, cw * 0.92, 1.3 * s);
    this.inkBrushLine(ctx, -cw * 0.48, -ch - 0.5 * s, cw * 0.48, -ch - 0.4 * s, 41, wPost * 0.88, 0.76);
    this.inkBrushLine(ctx, -cw * 0.36, -ch, -cw * 0.39, 0.4 * s, 43, wPost * 0.9, 0.72);
    this.inkBrushLine(ctx, cw * 0.36, -ch - 6.8 * s, cw * 0.38, 0.4 * s, 47, wPost * 0.96, 0.78);
    // Double backrest slats matching the painted fence rails
    this.inkBrushLine(ctx, cw * 0.12, -ch - 4.9 * s, cw * 0.40, -ch - 4.8 * s, 53, wRail * 0.85, 0.62);
    this.inkBrushLine(ctx, cw * 0.12, -ch - 2.8 * s, cw * 0.40, -ch - 2.7 * s, 59, wRail * 0.80, 0.58);
    ctx.restore();

    ctx.restore();
  }

  private drawInkBird(ctx: CanvasRenderingContext2D): void {
    const bp = this.getBirdScreenState();
    if (bp.alpha <= 0.01) return;

    const s = Math.max(0.75, Math.min(1.12, this.imgH / 756)) * this.bird.sizeScale;
    const wingY = bp.flap * 4.8 * s;
    const bodyBob = -bp.flap * 0.7 * s;

    ctx.save();
    ctx.translate(bp.x, bp.y + bodyBob);
    ctx.rotate(bp.tilt);
    ctx.scale(this.bird.dir, 1);
    ctx.globalAlpha = bp.alpha;

    this.fingerSmudge(ctx, 0.2 * s, 0, 4.8 * s, 2.1 * s, -0.06, '32, 32, 29', 0.88);
    this.fingerSmudge(ctx, 3.0 * s, -0.5 * s, 2.2 * s, 1.8 * s, 0, '28, 28, 25', 0.86);

    ctx.strokeStyle = 'rgba(32, 32, 29, 0.72)';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.6, 2.1 * s);
    ctx.beginPath();
    ctx.moveTo(-0.4 * s, -0.8 * s);
    ctx.quadraticCurveTo(-2.4 * s, -4.0 * s - wingY * 0.72, -6.2 * s, -1.8 * s - wingY * 0.76);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.inkDeep;
    ctx.lineWidth = Math.max(1.8, 2.4 * s);
    ctx.beginPath();
    ctx.moveTo(1.1 * s, -0.4 * s);
    ctx.quadraticCurveTo(-0.6 * s, -3.6 * s - wingY, -5.6 * s, -1.3 * s - wingY * 0.9);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.inkDeep;
    ctx.lineWidth = Math.max(0.75, 0.9 * s);
    ctx.beginPath();
    ctx.moveTo(4.4 * s, -0.4 * s);
    ctx.lineTo(6.6 * s, -0.1 * s);
    ctx.moveTo(-3.2 * s, 0.1 * s);
    ctx.lineTo(-6.9 * s, -0.8 * s);
    ctx.moveTo(-3.0 * s, 0.4 * s);
    ctx.lineTo(-6.3 * s, 1.1 * s);
    ctx.stroke();

    ctx.restore();
  }

  // Ink-scroll male traveler: woven Chinese bamboo backpack (no walking stick), tied-up topknot & ponytail under shoulder
  private drawInkClimber(ctx: CanvasRenderingContext2D): void {
    const isFalling = this.state === 'STUMBLE' || this.state === 'FALLING';
    const isSeated = this.state === 'TOP_WAIT';
    const isPaused = this.pauseTimer > 0 && (this.state === 'CLIMBING_UP' || this.state === 'CLIMBING_DOWN');
    const isWalking = !isFalling && !isSeated && !isPaused && (this.state === 'CLIMBING_UP' || this.state === 'CLIMBING_DOWN');
    const pt = this.getClimberScreenPos();

    const h = Math.max(14, Math.min(22, this.imgH * 0.029));
    const u = h / 22;

    ctx.save();
    ctx.translate(pt.x, pt.y);

    if (this.landingSquash > 0) {
      const sq = Math.sin(this.landingSquash * Math.PI);
      ctx.scale(1 + sq * 0.24, 1 - sq * 0.24);
    } else if (isPaused || isSeated) {
      const breath = 1 + Math.sin(this.elapsed * 1.8) * 0.022;
      ctx.scale(1, breath);
    }

    if (this.fallAngle !== 0) {
      ctx.translate(0, -10 * u);
      ctx.rotate(this.fallAngle);
      ctx.translate(0, 10 * u);
    } else if (!isSeated) {
      ctx.rotate(this.smoothLean);
    }

    ctx.scale(this.facing, 1);

    // Lower posture slightly & shorten steps when visibility drops in thick fog
    const fogCrouch = isWalking ? this.localFog * 1.4 * u : 0;
    const bodyYOffset = isSeated ? 2.4 * u : fogCrouch;
    const strideScale = 0.55 + 0.45 * this.vision;

    // Traditional Chinese woven bamboo travel pack resting behind the chair when seated
    if (isSeated) {
      this.drawTravelBackpack(ctx, -6.2 * u, -2.6 * u, u, -0.14);
    }

    // Calligraphic ink legs (bent seated posture when resting beside the cottage)
    ctx.strokeStyle = PALETTE.inkDeep;
    ctx.lineWidth = Math.max(1.05, 1.45 * u);
    ctx.lineCap = 'round';
    if (isSeated) {
      ctx.beginPath();
      ctx.moveTo(0.2 * u, -5.2 * u);
      ctx.lineTo(4.2 * u, -4.6 * u);
      ctx.lineTo(4.6 * u, 0);
      ctx.moveTo(-0.8 * u, -5.2 * u);
      ctx.lineTo(3.0 * u, -4.6 * u);
      ctx.lineTo(3.4 * u, 0);
      ctx.stroke();
    } else {
      let l1x = -1.0 * u;
      let l2x = 1.1 * u;
      if (isWalking || this.paceEase > 0.08) {
        const stride = Math.sin(this.walkPhase) * 2.8 * u * strideScale * this.paceEase;
        l1x = -0.8 * u + stride;
        l2x = 0.8 * u - stride;
      } else if (isFalling) {
        const kick = Math.sin(this.elapsed * 18) * 3.4 * u;
        l1x = -1.8 * u + kick;
        l2x = 1.8 * u - kick;
      }
      ctx.beginPath();
      ctx.moveTo(-0.9 * u, -6.2 * u + fogCrouch * 0.5);
      ctx.lineTo(l1x, 0);
      ctx.moveTo(0.9 * u, -6.2 * u + fogCrouch * 0.5);
      ctx.lineTo(l2x, 0);
      ctx.stroke();
    }

    // Traditional woven Chinese backpack carried on the traveler's back (replaces walking staff)
    if (!isSeated) {
      const packBob = isWalking ? Math.abs(Math.sin(this.walkPhase)) * 0.45 * u * this.paceEase : 0;
      this.drawTravelBackpack(ctx, -4.6 * u, -10.8 * u + bodyYOffset - packBob, u, isFalling ? -0.22 : -0.06);
    }

    // Flowing charcoal ink-wash scholar/traveler robe
    const flare = isFalling ? 2.4 * u : isWalking ? 0.5 * u : 0;
    this.fingerSmudge(ctx, 0, -10.8 * u + bodyYOffset, 4.2 * u + flare * 0.4, 5.0 * u, 0.05, '34, 34, 31', 0.88);
    this.fingerSmudge(ctx, -1.0 * u, -7.2 * u + bodyYOffset, 4.4 * u + flare * 0.6, 3.0 * u, -0.14, '56, 56, 52', 0.72);
    this.fingerSmudge(ctx, 1.0 * u, -7.6 * u + bodyYOffset, 3.6 * u + flare * 0.5, 2.8 * u, 0.14, '30, 30, 27', 0.78);

    // Subtle cloth shoulder strap tying the backpack across his chest
    if (!isSeated) {
      ctx.strokeStyle = 'rgba(42, 39, 34, 0.65)';
      ctx.lineWidth = Math.max(0.65, 0.85 * u);
      ctx.beginPath();
      ctx.moveTo(-2.1 * u, -14.0 * u + bodyYOffset);
      ctx.quadraticCurveTo(0.2 * u, -12.0 * u + bodyYOffset, 1.8 * u, -9.2 * u + bodyYOffset);
      ctx.stroke();
    }

    // Traditional Chinese men's hair: tied-up topknot (ji) with subtle wooden hairpin & tail below the shoulder
    const headY = -17.6 * u + bodyYOffset;
    const breeze = isFalling ? -4.2 * u : isSeated ? Math.sin(this.elapsed * 1.7) * 0.85 * u : Math.sin(this.elapsed * 2.4 + 0.4) * 1.35 * u;

    // Head ink wash
    this.fingerSmudge(ctx, 0.2 * u, headY, 2.75 * u, 2.8 * u, 0, '28, 28, 25', 0.92);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Tied-up topknot bun at the back-crown
    this.fingerSmudge(ctx, -1.55 * u, headY - 2.35 * u, 1.65 * u, 1.45 * u, -0.25, '24, 24, 21', 0.94);

    // Delicate wooden hairpin (zan) tucked cleanly through the topknot
    ctx.strokeStyle = 'rgba(72, 64, 52, 0.82)';
    ctx.lineWidth = Math.max(0.6, 0.78 * u);
    ctx.beginPath();
    ctx.moveTo(-3.4 * u, headY - 2.0 * u);
    ctx.lineTo(0.2 * u, headY - 2.85 * u);
    ctx.stroke();

    // Soft hair tie band right below the bun
    ctx.strokeStyle = 'rgba(84, 78, 68, 0.68)';
    ctx.lineWidth = Math.max(0.65, 0.82 * u);
    ctx.beginPath();
    ctx.moveTo(-2.4 * u, headY - 1.2 * u);
    ctx.lineTo(-0.8 * u, headY - 1.8 * u);
    ctx.stroke();

    // Single tied ponytail/tail flowing gently past & under his shoulder
    ctx.strokeStyle = PALETTE.inkDeep;
    ctx.lineWidth = Math.max(1.35, 1.85 * u);
    ctx.beginPath();
    ctx.moveTo(-1.8 * u, headY - 1.4 * u);
    ctx.bezierCurveTo(
      -3.3 * u + breeze * 0.22,
      headY + 1.4 * u,
      -2.7 * u + breeze * 0.55,
      headY + 5.2 * u,
      -4.0 * u + breeze * 0.95,
      headY + 9.2 * u
    );
    ctx.stroke();

    // Fine tapered tip brush flick at the bottom of the tail under the shoulder
    ctx.strokeStyle = 'rgba(30, 30, 27, 0.78)';
    ctx.lineWidth = Math.max(0.85, 1.1 * u);
    ctx.beginPath();
    ctx.moveTo(-3.8 * u + breeze * 0.88, headY + 8.5 * u);
    ctx.quadraticCurveTo(
      -4.3 * u + breeze * 1.15,
      headY + 10.6 * u,
      -3.7 * u + breeze * 1.28,
      headY + 12.1 * u
    );
    ctx.stroke();

    ctx.restore();
  }

  // Hand-inked traditional Chinese woven bamboo/cloth travel pack matching the cottage ink lines
  private drawTravelBackpack(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    u: number,
    tilt: number
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    const w = 5.4 * u;
    const h = 7.4 * u;

    // Soft muted warm-grey paper wash matching the painted wood & stone tones
    ctx.fillStyle = 'rgba(136, 128, 114, 0.58)';
    ctx.beginPath();
    ctx.moveTo(-w * 0.48, -h * 0.44);
    ctx.lineTo(w * 0.46, -h * 0.48);
    ctx.quadraticCurveTo(w * 0.56, 0, w * 0.44, h * 0.46);
    ctx.quadraticCurveTo(0, h * 0.56, -w * 0.42, h * 0.46);
    ctx.quadraticCurveTo(-w * 0.58, 0, -w * 0.48, -h * 0.44);
    ctx.closePath();
    ctx.fill();

    // Soft charcoal outer ink bleed + brush outline
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(66, 62, 54, 0.34)';
    ctx.lineWidth = Math.max(1.2, 1.8 * u);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(38, 36, 31, 0.84)';
    ctx.lineWidth = Math.max(0.75, 1.05 * u);
    ctx.stroke();

    // Delicate woven bamboo horizontal slat accents
    ctx.strokeStyle = 'rgba(46, 43, 36, 0.46)';
    ctx.lineWidth = Math.max(0.45, 0.6 * u);
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, -h * 0.14);
    ctx.lineTo(w * 0.40, -h * 0.16);
    ctx.moveTo(-w * 0.40, h * 0.16);
    ctx.lineTo(w * 0.38, h * 0.14);
    ctx.stroke();

    // Rolled cloth bedroll tucked softly across the top rim of the pack
    this.fingerSmudge(ctx, 0.1 * u, -h * 0.52, w * 0.54, 1.45 * u, -0.05, '62, 58, 50', 0.72);
    ctx.restore();
  }

  private drawRings(ctx: CanvasRenderingContext2D): void {
    for (const r of this.rings) {
      const alpha = Math.max(0, 1 - r.life / r.maxLife);
      ctx.save();
      ctx.strokeStyle = `rgba(48, 48, 44, ${(alpha * 0.34).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.85, 1.0);
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.56;
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillRect(-p.size * 0.45, -p.size * 0.35, p.size * 0.9, p.size * 0.7);
      ctx.restore();
    }
  }

  private drawBottomFog(ctx: CanvasRenderingContext2D): void {
    const fogGrad = ctx.createLinearGradient(0, this.viewH * 0.84, 0, this.viewH);
    fogGrad.addColorStop(0, 'rgba(239, 231, 211, 0)');
    fogGrad.addColorStop(0.65, 'rgba(239, 231, 211, 0.36)');
    fogGrad.addColorStop(1, 'rgba(238, 229, 208, 0.72)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, this.viewH * 0.84, this.viewW, this.viewH * 0.16);
  }

  private drawPaperTexture(ctx: CanvasRenderingContext2D): void {
    const pattern = ctx.createPattern(this.paperTexture, 'repeat');
    if (!pattern) return;
    ctx.save();
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, this.viewW, this.viewH);
    ctx.restore();
  }
}
