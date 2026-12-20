import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TextureId, TextureModeService } from '../services/texture-mode';
import { Theme } from '../services/theme';

interface Ripple {
  x: number;
  y: number;
  t: number;
  color: 'forest' | 'lapis' | 'ochre';
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

interface Palette {
  ink: [number, number, number];
  forest: [number, number, number];
  lapis: [number, number, number];
  ochre: [number, number, number];
  paperWarm: [number, number, number];
}

function rgba(rgb: [number, number, number], alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.max(0, Math.min(1, alpha)).toFixed(4)})`;
}

function getPalette(isDark: boolean): Palette {
  if (isDark) {
    return {
      ink: [241, 239, 234],
      forest: [87, 194, 170],
      lapis: [121, 174, 232],
      ochre: [242, 148, 104],
      paperWarm: [28, 34, 32],
    };
  }
  return {
    ink: [20, 20, 19],
    forest: [22, 66, 60],
    lapis: [30, 58, 95],
    ochre: [154, 52, 18],
    paperWarm: [226, 221, 211],
  };
}

@Component({
  selector: 'app-backdrop-textures',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <canvas
        #textureCanvas
        class="texture-canvas block h-full w-full"
        [class.texture-flash]="flashActive()"
        data-testid="backdrop-texture-canvas"
      ></canvas>
      <!-- Tactile archival paper grain overlay (compositor-only, zero layout cost) -->
      <div class="texture-grain absolute inset-0"></div>
      <!-- Soft vignette keeps reading columns crisp while margins carry strong drama -->
      <div class="texture-vignette absolute inset-0"></div>
    </div>
  `,
})
export class BackdropTextures implements AfterViewInit {
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('textureCanvas');
  private readonly textureService = inject(TextureModeService);
  private readonly theme = inject(Theme);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly flashActive = signal(false);

  private ctx: CanvasRenderingContext2D | null = null;
  private rafId: number | null = null;
  private width = 1440;
  private height = 900;
  private dpr = 1;
  private lastTexture: TextureId | null = null;
  private time = 0;
  private lastFrameMs = 0;
  private transitionProgress = 1;

  // Smooth interactive inputs
  private pointerX = 0.5;
  private pointerY = 0.35;
  private targetPointerX = 0.5;
  private targetPointerY = 0.35;
  private pointerVel = 0;
  private scrollY = 0;
  private targetScrollY = 0;
  private scrollVel = 0;

  private ripples: Ripple[] = [];
  private motes: DustMote[] = [];

  constructor() {
    effect(() => {
      const active = this.textureService.activeTexture();
      const dark = this.theme.isDark();
      const mult = this.textureService.intensityMultiplier();
      const paused = this.textureService.paused();

      if (this.lastTexture !== null && this.lastTexture !== active) {
        this.transitionProgress = 0;
        this.spawnRipple(this.width * 0.5, this.height * 0.42, this.accentFor(active));
        this.triggerFlash();
      }
      this.lastTexture = active;

      // Immediately draw a frame when visual state changes while paused
      if (this.isBrowser && this.ctx && paused) {
        this.renderFrame(active, dark, mult);
      }
    });
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas) return;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) return;

    this.resize();
    this.seedMotes();

    const onResize = () => {
      this.resize();
      if (this.textureService.paused()) {
        this.renderFrame(
          this.textureService.activeTexture(),
          this.theme.isDark(),
          this.textureService.intensityMultiplier()
        );
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(1, this.width);
      const ny = e.clientY / Math.max(1, this.height);
      const dx = nx - this.targetPointerX;
      const dy = ny - this.targetPointerY;
      this.pointerVel = Math.min(1.6, this.pointerVel + Math.hypot(dx, dy) * 3.8);
      this.targetPointerX = nx;
      this.targetPointerY = ny;
    };

    const onPointerDown = (e: PointerEvent) => {
      const active = this.textureService.activeTexture();
      this.spawnRipple(e.clientX, e.clientY, this.accentFor(active));
    };

    const onScroll = () => {
      const sy = window.scrollY || 0;
      this.scrollVel = Math.min(2.2, this.scrollVel + Math.abs(sy - this.targetScrollY) * 0.008);
      this.targetScrollY = sy;
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    this.lastFrameMs = performance.now();
    this.renderFrame(
      this.textureService.activeTexture(),
      this.theme.isDark(),
      this.textureService.intensityMultiplier()
    );
    this.loop(this.lastFrameMs);

    this.destroyRef.onDestroy(() => {
      if (this.rafId !== null) cancelAnimationFrame(this.rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScroll);
    });
  }

  private accentFor(tex: TextureId): 'forest' | 'lapis' | 'ochre' {
    if (tex === 'meridian') return 'lapis';
    if (tex === 'forensic') return 'ochre';
    if (tex === 'gallery') return 'ochre';
    return 'forest';
  }

  private triggerFlash(): void {
    this.flashActive.set(true);
    setTimeout(() => {
      this.flashActive.set(false);
    }, 360);
  }

  private spawnRipple(x: number, y: number, color: 'forest' | 'lapis' | 'ochre'): void {
    this.ripples.push({ x, y, t: 0, color });
    if (this.ripples.length > 6) this.ripples.shift();
  }

  private resize(): void {
    const canvas = this.canvasRef()?.nativeElement;
    if (!canvas || !this.ctx) return;
    this.width = window.innerWidth || 1440;
    this.height = window.innerHeight || 900;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(this.width * this.dpr);
    canvas.height = Math.round(this.height * this.dpr);
    canvas.style.width = `${this.width}px`;
    canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private seedMotes(): void {
    this.motes = [];
    for (let i = 0; i < 42; i++) {
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 14,
        vy: -4 - Math.random() * 14,
        r: 0.8 + Math.random() * 2.1,
        alpha: 0.14 + Math.random() * 0.34,
      });
    }
  }

  private loop = (now: number): void => {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameMs) / 1000));
    this.lastFrameMs = now;

    if (!this.textureService.paused()) {
      this.time += rawDt;
      this.pointerX += (this.targetPointerX - this.pointerX) * Math.min(1, rawDt * 5.2);
      this.pointerY += (this.targetPointerY - this.pointerY) * Math.min(1, rawDt * 5.2);
      this.scrollY += (this.targetScrollY - this.scrollY) * Math.min(1, rawDt * 6.0);
      this.pointerVel *= Math.pow(0.08, rawDt);
      this.scrollVel *= Math.pow(0.06, rawDt);
      this.transitionProgress = Math.min(1, this.transitionProgress + rawDt * 2.4);

      for (let i = this.ripples.length - 1; i >= 0; i--) {
        this.ripples[i].t += rawDt;
        if (this.ripples[i].t > 1.8) this.ripples.splice(i, 1);
      }

      for (const m of this.motes) {
        m.x += (m.vx + (this.pointerX - 0.5) * 18) * rawDt;
        m.y += (m.vy - this.scrollVel * 20) * rawDt;
        if (m.y < -12) m.y = this.height + 12;
        if (m.x < -12) m.x = this.width + 12;
        if (m.x > this.width + 12) m.x = -12;
      }

      this.renderFrame(
        this.textureService.activeTexture(),
        this.theme.isDark(),
        this.textureService.intensityMultiplier()
      );
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private renderFrame(active: TextureId, isDark: boolean, mult: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const w = this.width;
    const h = this.height;
    const p = getPalette(isDark);
    const boost = isDark ? 1.28 * mult : 1.0 * mult;
    const enterEase = 1 - Math.pow(1 - this.transitionProgress, 3);

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.75 * enterEase;

    switch (active) {
      case 'topographic':
        this.drawTopographic(ctx, w, h, p, boost, isDark);
        break;
      case 'meridian':
        this.drawMeridian(ctx, w, h, p, boost, isDark);
        break;
      case 'blueprint':
        this.drawBlueprint(ctx, w, h, p, boost, isDark);
        break;
      case 'kinetic':
        this.drawKinetic(ctx, w, h, p, boost, isDark);
        break;
      case 'gallery':
        this.drawGallery(ctx, w, h, p, boost, isDark);
        break;
      case 'forensic':
        this.drawForensic(ctx, w, h, p, boost, isDark);
        break;
    }

    // Draw interactive click shockwave ripples on top of every texture
    this.drawRipples(ctx, p, boost, isDark);
    ctx.restore();
  }

  private drawGlow(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    color: [number, number, number],
    alpha: number
  ): void {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, rgba(color, alpha));
    grad.addColorStop(0.55, rgba(color, alpha * 0.35));
    grad.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawRipples(
    ctx: CanvasRenderingContext2D,
    p: Palette,
    boost: number,
    isDark: boolean
  ): void {
    for (const r of this.ripples) {
      const progress = r.t / 1.8;
      const radius = 20 + Math.pow(progress, 0.65) * Math.max(this.width, this.height) * 0.42;
      const alpha = (1 - progress) * (isDark ? 0.32 : 0.24) * boost;
      const rgb = p[r.color];

      ctx.strokeStyle = rgba(rgb, alpha);
      ctx.lineWidth = 2.2 * (1 - progress * 0.7);
      ctx.beginPath();
      ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = rgba(rgb, alpha * 0.45);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, Math.max(1, radius * 0.72), 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  /* 1. OVERVIEW: Dramatic Archival Topographic Contours + Sweeping Elevation Glows */
  private drawTopographic(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    p: Palette,
    boost: number,
    isDark: boolean
  ): void {
    const px = (this.pointerX - 0.5) * 140;
    const py = (this.pointerY - 0.5) * 110;
    const scrollShift = this.scrollY * 0.14;

    // Dramatic sweeping atmospheric pools
    this.drawGlow(
      ctx,
      w * 0.82 + px * 0.9,
      h * 0.22 + py * 0.8 + Math.sin(this.time * 0.35) * 35,
      Math.max(w, h) * 0.44,
      p.forest,
      (isDark ? 0.22 : 0.14) * boost
    );
    this.drawGlow(
      ctx,
      w * 0.14 - px * 0.6,
      h * 0.78 - py * 0.6 + Math.cos(this.time * 0.28) * 30,
      Math.max(w, h) * 0.38,
      p.lapis,
      (isDark ? 0.19 : 0.12) * boost
    );
    this.drawGlow(
      ctx,
      w * this.pointerX,
      h * this.pointerY,
      260,
      p.ochre,
      (isDark ? 0.11 : 0.06) * boost * (1 + this.pointerVel * 0.5)
    );

    const peaks = [
      { cx: w * 0.84 + px * 0.45, cy: h * 0.26 + py * 0.35 - scrollShift * 0.35, color: p.forest, rings: 16, phase: 0.4 },
      { cx: w * 0.12 - px * 0.32, cy: h * 0.74 - py * 0.28 + scrollShift * 0.25, color: p.lapis, rings: 14, phase: 2.1 },
    ];

    for (const peak of peaks) {
      for (let i = 1; i <= peak.rings; i++) {
        const baseR = i * (Math.min(w, h) * 0.048);
        const major = i % 4 === 0;
        const alpha = (major ? 0.28 : 0.13) * (1 - i / (peak.rings + 6)) * boost;
        ctx.strokeStyle = rgba(peak.color, alpha);
        ctx.lineWidth = major ? 1.55 : 0.9;
        ctx.beginPath();

        const steps = 96;
        for (let s = 0; s <= steps; s++) {
          const theta = (s / steps) * Math.PI * 2;
          const wave =
            Math.sin(theta * 3 + this.time * 0.38 + i * 0.22 + peak.phase) * (14 + i * 2.1) +
            Math.cos(theta * 5 - this.time * 0.26 + i * 0.14) * (7 + i * 0.85) +
            Math.sin(theta * 2 + this.pointerX * 3.2 - this.scrollY * 0.002) * (9 + i * 0.9);
          const r = baseR + wave;
          const x = peak.cx + Math.cos(theta) * r;
          const y = peak.cy + Math.sin(theta) * r * 0.78;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }

    // Crisp horizontal horizon sweep line reacting to scroll
    const scanY = (h * 0.15 + ((this.scrollY * 0.5 + this.time * 28) % (h * 0.75)));
    ctx.strokeStyle = rgba(p.ink, (isDark ? 0.12 : 0.07) * boost);
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 10]);
    ctx.beginPath();
    ctx.moveTo(0, scanY);
    ctx.lineTo(w, scanY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  /* 2. LANDSCAPE: Global Meridian Lattice, Compass Rings & 6-Country Flight Arcs */
  private drawMeridian(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    p: Palette,
    boost: number,
    isDark: boolean
  ): void {
    const cx = w * 0.72 + (this.pointerX - 0.5) * 100;
    const cy = h * 0.44 + (this.pointerY - 0.5) * 70 - (this.scrollY % 600) * 0.08;
    const R = Math.max(w, h) * 0.48;

    this.drawGlow(ctx, cx, cy, R * 1.15, p.lapis, (isDark ? 0.24 : 0.13) * boost);
    this.drawGlow(ctx, w * 0.18, h * 0.82, R * 0.65, p.forest, (isDark ? 0.14 : 0.08) * boost);

    const rot = this.time * 0.08 + this.pointerX * 0.8 + this.scrollY * 0.0008;

    // Outer compass dial ticks
    ctx.strokeStyle = rgba(p.lapis, (isDark ? 0.28 : 0.18) * boost);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    for (let d = 0; d < 72; d++) {
      const a = (d / 72) * Math.PI * 2 + rot * 0.5;
      const len = d % 6 === 0 ? 18 : d % 3 === 0 ? 10 : 5;
      ctx.strokeStyle = rgba(p.lapis, (d % 6 === 0 ? 0.36 : 0.15) * boost);
      ctx.lineWidth = d % 6 === 0 ? 1.4 : 0.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (R - len), cy + Math.sin(a) * (R - len));
      ctx.lineTo(cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6));
      ctx.stroke();
    }

    // Tilted meridians (ellipses inside globe)
    for (let m = -5; m <= 5; m++) {
      const phase = ((m * 0.2 + rot) % 2) - 1;
      const rx = Math.max(8, Math.abs(Math.sin(phase * Math.PI * 0.5)) * R * 0.96);
      const alpha = (0.09 + 0.14 * (1 - Math.abs(phase))) * boost;
      ctx.strokeStyle = rgba(p.lapis, alpha);
      ctx.lineWidth = m === 0 ? 1.4 : 0.85;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, R * 0.96, -0.22, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Curved latitude arcs
    for (let l = -4; l <= 4; l++) {
      const yOff = (l / 4.8) * R * 0.92;
      const chord = Math.sqrt(Math.max(0, R * R - yOff * yOff)) * 0.96;
      const tilt = Math.sin(this.pointerY * 2.2 - 1.1) * 26;
      ctx.strokeStyle = rgba(p.ink, (l === 0 ? 0.18 : 0.08) * boost);
      ctx.lineWidth = l === 0 ? 1.25 : 0.8;
      ctx.beginPath();
      ctx.moveTo(cx - chord, cy + yOff);
      ctx.quadraticCurveTo(cx, cy + yOff + tilt, cx + chord, cy + yOff);
      ctx.stroke();
    }

    // Sweeping animated international corridor arcs (representing ID -> 6 destinations)
    const origin = { x: w * 0.18, y: h * 0.72 };
    const targets = [
      { x: w * 0.54, y: h * 0.62, c: p.forest },
      { x: w * 0.78, y: h * 0.32, c: p.lapis },
      { x: w * 0.70, y: h * 0.38, c: p.lapis },
      { x: w * 0.64, y: h * 0.52, c: p.forest },
      { x: w * 0.36, y: h * 0.22, c: p.ochre },
      { x: w * 0.44, y: h * 0.29, c: p.ochre },
    ];

    for (let i = 0; i < targets.length; i++) {
      const t = targets[i];
      const ctrlX = (origin.x + t.x) * 0.5 + (i % 2 === 0 ? -40 : 40);
      const ctrlY = Math.min(origin.y, t.y) - 90 - i * 18 + Math.sin(this.time * 0.6 + i) * 14;
      ctx.strokeStyle = rgba(t.c, (isDark ? 0.36 : 0.22) * boost);
      ctx.lineWidth = 1.3;
      ctx.setLineDash([7, 8]);
      ctx.lineDashOffset = -this.time * (26 + i * 5);
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, t.x, t.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving pulse dot along each corridor
      const u = (this.time * (0.16 + i * 0.02) + i * 0.19) % 1;
      const pxDot = (1 - u) * (1 - u) * origin.x + 2 * (1 - u) * u * ctrlX + u * u * t.x;
      const pyDot = (1 - u) * (1 - u) * origin.y + 2 * (1 - u) * u * ctrlY + u * u * t.y;
      ctx.fillStyle = rgba(t.c, (isDark ? 0.85 : 0.65) * boost);
      ctx.beginPath();
      ctx.arc(pxDot, pyDot, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* 3. PATHWAY: Tensioned Engineering Blueprint & Diagonal Isometric Hatching */
  private drawBlueprint(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    p: Palette,
    boost: number,
    isDark: boolean
  ): void {
    const px = (this.pointerX - 0.5) * 60;
    const py = (this.pointerY - 0.5) * 50;
    const scrollOffset = this.scrollY * 0.32;

    this.drawGlow(
      ctx,
      w * 0.22 + px,
      h * 0.25 + py,
      Math.max(w, h) * 0.42,
      p.forest,
      (isDark ? 0.22 : 0.12) * boost
    );
    this.drawGlow(
      ctx,
      w * 0.85 - px,
      h * 0.72 - py,
      Math.max(w, h) * 0.36,
      p.lapis,
      (isDark ? 0.16 : 0.09) * boost
    );

    // Fine drafting grid
    const grid = 64;
    const ox = ((-scrollOffset * 0.25 + px) % grid + grid) % grid;
    const oy = ((-scrollOffset * 0.4 + py) % grid + grid) % grid;
    ctx.strokeStyle = rgba(p.forest, (isDark ? 0.11 : 0.065) * boost);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let x = ox; x < w; x += grid) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = oy; y < h; y += grid) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Dramatic counter-sliding 45° diagonal hatching bands
    const spacing = 46;
    const diagShift = (this.time * 22 + scrollOffset * 0.7 + px * 1.4) % spacing;
    ctx.strokeStyle = rgba(p.forest, (isDark ? 0.19 : 0.11) * boost);
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    for (let k = -h; k < w + h; k += spacing) {
      const startX = k + diagShift;
      ctx.moveTo(startX, 0);
      ctx.lineTo(startX - h * 0.85, h);
    }
    ctx.stroke();

    // Opposing crisp architectural beams reacting to pointer & scroll velocity
    const beamSpacing = 170;
    const revShift = (-(this.time * 16 + scrollOffset * 0.45)) % beamSpacing;
    ctx.strokeStyle = rgba(p.lapis, (isDark ? 0.2 : 0.11) * boost * (1 + this.scrollVel * 0.4));
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let k = -h; k < w + h; k += beamSpacing) {
      const startX = k + revShift;
      ctx.moveTo(startX, h);
      ctx.lineTo(startX - h * 0.65, 0);
    }
    ctx.stroke();

    // Dramatic moving vernier ruler along left and right edges
    ctx.strokeStyle = rgba(p.forest, (isDark ? 0.4 : 0.28) * boost);
    ctx.lineWidth = 1.2;
    const tickStep = 14;
    const tickOffset = (scrollOffset * 0.9) % (tickStep * 5);
    for (let y = -tickOffset; y < h; y += tickStep) {
      const idx = Math.round((y + tickOffset) / tickStep);
      const len = idx % 5 === 0 ? 22 : 9;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(len, y);
      ctx.moveTo(w, y);
      ctx.lineTo(w - len, y);
      ctx.stroke();
    }
  }

  /* 4. DECISION LAB: Reactive Magnetic Vector Field & Wave Interference */
  private drawKinetic(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    p: Palette,
    boost: number,
    isDark: boolean
  ): void {
    const mx = this.pointerX * w;
    const my = this.pointerY * h;

    this.drawGlow(
      ctx,
      mx,
      my,
      360 + this.pointerVel * 140,
      p.forest,
      (isDark ? 0.24 : 0.14) * boost
    );
    this.drawGlow(
      ctx,
      w * 0.78 - (this.pointerX - 0.5) * 140,
      h * 0.25 + (this.pointerY - 0.5) * 100,
      Math.max(w, h) * 0.34,
      p.lapis,
      (isDark ? 0.16 : 0.1) * boost
    );

    // Magnetic vector field grid that violently bends around cursor & click ripples
    const gap = Math.max(42, Math.round(Math.min(w, h) / 18));
    const cols = Math.ceil(w / gap) + 1;
    const rows = Math.ceil(h / gap) + 1;

    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        const bx = gx * gap + (gap * 0.5);
        const by = gy * gap + (gap * 0.5);
        const dx = bx - mx;
        const dy = by - my;
        const dist = Math.hypot(dx, dy);

        // Compute ripple wave influence
        let wavePush = 0;
        for (const r of this.ripples) {
          const rd = Math.hypot(bx - r.x, by - r.y);
          const waveFront = 20 + Math.pow(r.t / 1.8, 0.65) * Math.max(w, h) * 0.42;
          const band = Math.exp(-Math.pow((rd - waveFront) / 56, 2));
          wavePush += band * (1 - r.t / 1.8);
        }

        const fieldWave =
          Math.sin(gx * 0.28 + this.time * 1.15) *
          Math.cos(gy * 0.28 - this.time * 0.9);
        const angle =
          Math.atan2(dy, dx) +
          (dist < 280 ? Math.sin((1 - dist / 280) * Math.PI) * 1.6 : 0) +
          fieldWave * 0.55 +
          wavePush * 2.2;

        const proximity = Math.max(0, 1 - dist / 320);
        const energy = Math.min(1, proximity + wavePush * 0.9);
        const len = 8 + energy * 18 + Math.abs(fieldWave) * 5;
        const alpha = (0.12 + energy * 0.52) * boost;

        const rgb = wavePush > 0.22 ? p.ochre : proximity > 0.35 ? p.forest : p.lapis;
        ctx.strokeStyle = rgba(rgb, alpha);
        ctx.lineWidth = 1.1 + energy * 1.3;
        ctx.beginPath();
        ctx.moveTo(bx - Math.cos(angle) * len * 0.5, by - Math.sin(angle) * len * 0.5);
        ctx.lineTo(bx + Math.cos(angle) * len * 0.5, by + Math.sin(angle) * len * 0.5);
        ctx.stroke();

        // Anchor dot intensifies near cursor / shockwave
        if (energy > 0.15) {
          ctx.fillStyle = rgba(rgb, alpha * 0.9);
          ctx.beginPath();
          ctx.arc(bx, by, 1.3 + energy * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  /* 5. SHOWROOM: Dramatic Raking Gallery Light Shafts & Floating Paper Fibers */
  private drawGallery(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    p: Palette,
    boost: number,
    isDark: boolean
  ): void {
    const tilt = (this.pointerX - 0.5) * 0.32 + Math.sin(this.time * 0.24) * 0.08;
    const sweepX = w * (0.28 + Math.sin(this.time * 0.2) * 0.12) + (this.pointerX - 0.5) * 180;

    // Warm base wash
    this.drawGlow(ctx, w * 0.5, h * 0.12, w * 0.65, p.ochre, (isDark ? 0.14 : 0.085) * boost);
    this.drawGlow(ctx, w * 0.85, h * 0.85, w * 0.45, p.forest, (isDark ? 0.16 : 0.09) * boost);

    // Sweeping dramatic architectural light bands
    ctx.save();
    ctx.translate(sweepX, -h * 0.2);
    ctx.rotate(0.42 + tilt);
    const shafts = [
      { x: -160, width: 110, alpha: 0.13 },
      { x: 40, width: 190, alpha: 0.2 },
      { x: 310, width: 85, alpha: 0.11 },
      { x: 470, width: 165, alpha: 0.15 },
    ];
    for (const s of shafts) {
      const grad = ctx.createLinearGradient(s.x, 0, s.x + s.width, 0);
      const rgb = isDark ? p.ink : p.ochre;
      const a = s.alpha * (isDark ? 0.65 : 0.85) * boost;
      grad.addColorStop(0, rgba(rgb, 0));
      grad.addColorStop(0.45, rgba(rgb, a));
      grad.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(s.x, 0, s.width, h * 2.2);
    }
    ctx.restore();

    // Fine vertical folio rule threads drifting smoothly with scroll
    const colGap = 112;
    const shift = (-this.scrollY * 0.15) % 48;
    ctx.strokeStyle = rgba(p.ink, (isDark ? 0.08 : 0.05) * boost);
    ctx.lineWidth = 0.85;
    for (let x = colGap * 0.5; x < w; x += colGap) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();

      // Tiny archival registration dashes
      ctx.strokeStyle = rgba(p.forest, (isDark ? 0.22 : 0.14) * boost);
      for (let y = shift; y < h; y += 220) {
        ctx.beginPath();
        ctx.moveTo(x - 6, y);
        ctx.lineTo(x + 6, y);
        ctx.stroke();
      }
      ctx.strokeStyle = rgba(p.ink, (isDark ? 0.08 : 0.05) * boost);
    }

    // Floating dust motes illuminated by gallery rays
    for (const m of this.motes) {
      const pulse = 0.6 + 0.4 * Math.sin(this.time * 1.4 + m.x * 0.02);
      ctx.fillStyle = rgba(isDark ? p.ink : p.ochre, m.alpha * pulse * boost * 1.15);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* 6. EVIDENCE: Precision Halftone Matrix & Forensic Crosshair Scanlines */
  private drawForensic(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    p: Palette,
    boost: number,
    isDark: boolean
  ): void {
    const mx = this.pointerX * w;
    const my = this.pointerY * h;

    this.drawGlow(ctx, mx, my, 290, p.ochre, (isDark ? 0.18 : 0.1) * boost);
    this.drawGlow(ctx, w * 0.15, h * 0.2, w * 0.4, p.lapis, (isDark ? 0.14 : 0.08) * boost);

    // Variable-density halftone wave field
    const spacing = 36;
    for (let y = spacing * 0.5; y < h; y += spacing) {
      for (let x = spacing * 0.5; x < w; x += spacing) {
        const dist = Math.hypot(x - mx, y - my);
        const focus = Math.max(0, 1 - dist / 240);
        const wave = 0.5 + 0.5 * Math.sin(x * 0.012 + this.time * 1.1 + y * 0.01 - this.scrollY * 0.004);
        const r = 0.8 + wave * 1.65 + focus * 2.4;
        const rgb = focus > 0.28 ? p.ochre : p.ink;
        const alpha = (0.08 + wave * 0.14 + focus * 0.34) * boost;
        ctx.fillStyle = rgba(rgb, alpha);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Precision crosshair light-box guide lines tracking cursor
    ctx.strokeStyle = rgba(p.ochre, (isDark ? 0.34 : 0.22) * boost);
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(mx, 0);
    ctx.lineTo(mx, h);
    ctx.moveTo(0, my);
    ctx.lineTo(w, my);
    ctx.stroke();
    ctx.setLineDash([]);

    // Calibrated targeting reticles at cursor intersection
    ctx.strokeStyle = rgba(p.ochre, (isDark ? 0.55 : 0.36) * boost);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(mx, my, 26 + Math.sin(this.time * 2.5) * 3, 0, Math.PI * 2);
    ctx.stroke();

    // Sweeping forensic scan bar
    const scanX = ((this.time * 95) % (w + 180)) - 90;
    const scanGrad = ctx.createLinearGradient(scanX - 90, 0, scanX + 12, 0);
    scanGrad.addColorStop(0, rgba(p.lapis, 0));
    scanGrad.addColorStop(0.85, rgba(p.lapis, (isDark ? 0.16 : 0.09) * boost));
    scanGrad.addColorStop(1, rgba(p.lapis, 0));
    ctx.fillStyle = scanGrad;
    ctx.fillRect(scanX - 90, 0, 102, h);
  }
}
