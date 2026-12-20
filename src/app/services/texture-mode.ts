import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

export type TextureId =
  | 'topographic'
  | 'meridian'
  | 'blueprint'
  | 'kinetic'
  | 'gallery'
  | 'forensic';

export type TextureMode = 'auto' | TextureId;
export type TextureIntensity = 'subtle' | 'dramatic' | 'bold';

export interface TextureMeta {
  id: TextureId;
  label: string;
  shortLabel: string;
  routeHint: string;
  icon: string;
  description: string;
}

export const TEXTURE_CATALOG: readonly TextureMeta[] = [
  {
    id: 'topographic',
    label: 'Kontur Topografi',
    shortLabel: 'Kontur',
    routeHint: 'Overview',
    icon: 'terrain',
    description: 'Gelombang garis elevasi organik yang berputar & bergeser mengikuti kursor.',
  },
  {
    id: 'meridian',
    label: 'Kisi Meridian Global',
    shortLabel: 'Meridian',
    routeHint: 'Landscape',
    icon: 'public',
    description: 'Proyeksi garis lintang–bujur & busur lintasan antarnegara yang berperspektif.',
  },
  {
    id: 'blueprint',
    label: 'Cetak Biru Diagonal',
    shortLabel: 'Cetak Biru',
    routeHint: 'Pathway',
    icon: 'architecture',
    description: 'Arsiran teknik 45°, mistar geser & sorot diagonal yang responsif terhadap guliran.',
  },
  {
    id: 'kinetic',
    label: 'Medan Kinetik Reaktif',
    shortLabel: 'Kinetik',
    routeHint: 'Decision Lab',
    icon: 'waves',
    description: 'Vektor magnetik yang membengkok mengikuti kursor & memancarkan riak saat diklik.',
  },
  {
    id: 'gallery',
    label: 'Cahaya Galeri Arsip',
    shortLabel: 'Galeri',
    routeHint: 'Showroom',
    icon: 'wb_sunny',
    description: 'Sorot cahaya diagonal hangat & serat kertas yang menyapu lembut saat menggulir.',
  },
  {
    id: 'forensic',
    label: 'Kisi Forensik & Pindai',
    shortLabel: 'Forensik',
    routeHint: 'Evidence',
    icon: 'grid_on',
    description: 'Matriks halftone dinamis & garis bidik tipis yang mengunci posisi kursor.',
  },
];

const MODE_KEY = 'handbook-texture-mode';
const INTENSITY_KEY = 'handbook-texture-intensity';

function routeToTexture(url: string): TextureId {
  const clean = url.split('?')[0].split('#')[0];
  if (clean.startsWith('/landscape')) return 'meridian';
  if (clean.startsWith('/pathway')) return 'blueprint';
  if (clean.startsWith('/lab')) return 'kinetic';
  if (clean.startsWith('/showroom')) return 'gallery';
  if (clean.startsWith('/evidence')) return 'forensic';
  return 'topographic';
}

@Injectable({ providedIn: 'root' })
export class TextureModeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly mode = signal<TextureMode>('auto');
  readonly intensity = signal<TextureIntensity>('dramatic');
  readonly paused = signal<boolean>(false);
  readonly currentPath = signal<string>('/');

  readonly activeTexture = computed<TextureId>(() => {
    const m = this.mode();
    return m === 'auto' ? routeToTexture(this.currentPath()) : m;
  });

  readonly activeMeta = computed<TextureMeta>(() => {
    const id = this.activeTexture();
    return TEXTURE_CATALOG.find((t) => t.id === id) ?? TEXTURE_CATALOG[0];
  });

  readonly intensityMultiplier = computed<number>(() => {
    const lvl = this.intensity();
    if (lvl === 'subtle') return 0.55;
    if (lvl === 'bold') return 1.45;
    return 1.0;
  });

  constructor() {
    if (this.isBrowser) {
      const savedMode = localStorage.getItem(MODE_KEY);
      if (savedMode === 'auto') {
        this.mode.set('auto');
      } else {
        const matched = TEXTURE_CATALOG.find((t) => t.id === savedMode);
        if (matched) {
          this.mode.set(matched.id);
        }
      }

      const savedIntensity = localStorage.getItem(INTENSITY_KEY) as TextureIntensity | null;
      if (
        savedIntensity === 'subtle' ||
        savedIntensity === 'dramatic' ||
        savedIntensity === 'bold'
      ) {
        this.intensity.set(savedIntensity);
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.paused.set(true);
      }

      this.currentPath.set(this.router.url || window.location.pathname || '/');
    }

    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((event) => {
        this.currentPath.set(event.urlAfterRedirects);
      });

    effect(() => {
      const tex = this.activeTexture();
      const modeVal = this.mode();
      const intVal = this.intensity();
      if (!this.isBrowser) return;
      document.documentElement.dataset['texture'] = tex;
      localStorage.setItem(MODE_KEY, modeVal);
      localStorage.setItem(INTENSITY_KEY, intVal);
    });
  }

  setMode(mode: TextureMode): void {
    this.mode.set(mode);
  }

  setIntensity(intensity: TextureIntensity): void {
    this.intensity.set(intensity);
  }

  togglePause(): void {
    this.paused.update((v) => !v);
  }

  cycleNext(): void {
    const ids: TextureId[] = TEXTURE_CATALOG.map((t) => t.id);
    const idx = ids.indexOf(this.activeTexture());
    this.mode.set(ids[(idx + 1) % ids.length]);
  }
}
