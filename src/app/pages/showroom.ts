import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import { SHOWROOM_DOCUMENTS, type ShowroomDocId, type ShowroomDocument } from '../data/showroom-docs';
import { Theme } from '../services/theme';

type ViewMode = 'single' | 'scroll';
type ZoomMode = 'fit' | '0.85' | '1' | '1.25' | '1.5';

@Component({
  selector: 'app-showroom',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onKeyDown($event)',
  },
  template: `
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-10">
      <!-- Editorial Header -->
      <header class="border-b border-[#E2DDD3] pb-6">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#16423C]">
              PDF Showroom · Baca Langsung Tanpa Unduh
            </p>
            <h1 class="mt-2 font-serif-display text-3xl font-semibold tracking-tight text-[#141413] md:text-4xl">
              Galeri Dokumen Handbook 2028
            </h1>
            <p class="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
              Seluruh 5 berkas PDF dirender langsung di layar menggunakan mesin canvas internal sehingga
              tetap aman dibuka di dalam pratinjau tanpa harus mengunduh berkas terlebih dahulu.
            </p>
          </div>
          <div class="font-mono text-[11px] text-[#78716C] tabular-nums">
            {{ documents.length }} dokumen · {{ totalArchivePages }} total halaman
          </div>
        </div>
      </header>

      <!-- 5-Document Showroom Shelf -->
      <section class="mt-6" aria-label="Pilih Dokumen PDF">
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          @for (doc of documents; track doc.id) {
            <button
              type="button"
              (click)="selectDoc(doc.id)"
              class="group flex flex-col justify-between rounded-xl border p-4 text-left transition-all cursor-pointer"
              [class.border-[#141413]]="activeDocId() === doc.id && doc.accent !== 'lapis' && doc.accent !== 'forest'"
              [class.border-[#1E3A5F]]="activeDocId() === doc.id && doc.accent === 'lapis'"
              [class.border-[#16423C]]="activeDocId() === doc.id && doc.accent === 'forest'"
              [class.bg-[#EBF0F5]]="activeDocId() === doc.id && doc.accent === 'lapis'"
              [class.bg-[#E8F1EF]]="activeDocId() === doc.id && doc.accent === 'forest'"
              [class.bg-[#F9ECE7]]="activeDocId() === doc.id && doc.accent === 'ochre'"
              [class.shadow-sm]="activeDocId() === doc.id"
              [class.border-[#E2DDD3]]="activeDocId() !== doc.id"
              [class.bg-white]="activeDocId() !== doc.id"
              [class.hover:border-[#C9C1B2]]="activeDocId() !== doc.id"
            >
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span
                    class="font-mono text-[10px] font-semibold uppercase tracking-wider"
                    [class.text-[#1E3A5F]]="doc.accent === 'lapis'"
                    [class.text-[#16423C]]="doc.accent === 'forest'"
                    [class.text-[#9A3412]]="doc.accent === 'ochre'"
                  >
                    {{ doc.code }}
                  </span>
                  <span class="font-mono text-[10px] text-[#78716C] tabular-nums">
                    {{ doc.pages }} hlm · {{ doc.sizeLabel }}
                  </span>
                </div>
                <div class="mt-2 font-serif-display text-sm font-semibold leading-snug text-[#141413]">
                  {{ doc.title }}
                </div>
              </div>
              <div class="mt-3 flex items-center justify-between text-[10px] font-mono text-[#78716C]">
                <span>{{ doc.category }}</span>
                @if (activeDocId() === doc.id) {
                  <span class="font-semibold text-[#141413]">Aktif</span>
                }
              </div>
            </button>
          }
        </div>
      </section>

      <!-- Active Viewer Desk -->
      <section class="mt-6 overflow-hidden rounded-2xl border border-[#E2DDD3] bg-white shadow-sm">
        <!-- Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DDD3] bg-[#F2EFE9] px-4 py-3">
          <!-- Left: Doc Info & View Mode -->
          <div class="flex flex-wrap items-center gap-3 min-w-0">
            <div class="min-w-0">
              <div class="truncate font-serif-display text-base font-semibold text-[#141413]">
                {{ activeDoc().code }} · {{ activeDoc().title }}
              </div>
              <div class="flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#57534E] tabular-nums">
                @if (loading()) {
                  <span>Memuat berkas PDF…</span>
                } @else if (errorMessage()) {
                  <span class="text-[#9A3412]">Gagal memuat PDF</span>
                } @else {
                  <span class="text-[#16423C] font-semibold">
                    {{ totalPages() }} halaman siap dibaca
                  </span>
                  <span>·</span>
                  <span>{{ activeDoc().sizeLabel }}</span>
                }
              </div>
            </div>
          </div>

          <!-- Center/Right: Controls -->
          <div class="flex flex-wrap items-center gap-2">
            <!-- Mode Toggle -->
            <div class="inline-flex rounded-md border border-[#C9C1B2] bg-white p-0.5" role="group" aria-label="Mode baca">
              <button
                type="button"
                (click)="setViewMode('single')"
                class="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer"
                [class.bg-[#141413]]="viewMode() === 'single'"
                [class.text-white]="viewMode() === 'single'"
                [class.text-[#57534E]]="viewMode() !== 'single'"
              >
                <mat-icon class="!h-3.5 !w-3.5 !text-[14px]">menu_book</mat-icon>
                <span>Halaman</span>
              </button>
              <button
                type="button"
                (click)="setViewMode('scroll')"
                class="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer"
                [class.bg-[#141413]]="viewMode() === 'scroll'"
                [class.text-white]="viewMode() === 'scroll'"
                [class.text-[#57534E]]="viewMode() !== 'scroll'"
              >
                <mat-icon class="!h-3.5 !w-3.5 !text-[14px]">view_day</mat-icon>
                <span>Gulir</span>
              </button>
            </div>

            <!-- Page Navigation (Single Mode) -->
            @if (viewMode() === 'single') {
              <div class="inline-flex items-center gap-1 rounded-md border border-[#C9C1B2] bg-white px-1.5 py-1">
                <button
                  type="button"
                  (click)="prevPage()"
                  [disabled]="currentPage() <= 1 || loading()"
                  aria-label="Halaman sebelumnya"
                  class="inline-flex h-6 w-6 items-center justify-center rounded text-[#141413] hover:bg-[#F2EFE9] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                >
                  <mat-icon class="!h-4 !w-4 !text-[18px]">chevron_left</mat-icon>
                </button>
                <input
                  type="number"
                  min="1"
                  [max]="totalPages() || 1"
                  [value]="currentPage()"
                  (change)="onPageInput($event)"
                  aria-label="Nomor halaman"
                  class="w-11 rounded border border-[#E2DDD3] bg-[#F9F8F5] py-0.5 text-center font-mono text-xs font-semibold text-[#141413] tabular-nums focus:border-[#1E3A5F] focus:outline-none"
                />
                <span class="pr-1 font-mono text-[11px] text-[#78716C] tabular-nums">/ {{ totalPages() || activeDoc().pages }}</span>
                <button
                  type="button"
                  (click)="nextPage()"
                  [disabled]="currentPage() >= totalPages() || loading()"
                  aria-label="Halaman berikutnya"
                  class="inline-flex h-6 w-6 items-center justify-center rounded text-[#141413] hover:bg-[#F2EFE9] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                >
                  <mat-icon class="!h-4 !w-4 !text-[18px]">chevron_right</mat-icon>
                </button>
              </div>
            }

            <!-- Zoom Select -->
            <label class="sr-only" for="pdf-zoom">Zoom</label>
            <select
              id="pdf-zoom"
              [value]="zoomMode()"
              (change)="onZoomChange($event)"
              class="rounded-md border border-[#C9C1B2] bg-white px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#141413] focus:border-[#1E3A5F] focus:outline-none cursor-pointer"
            >
              <option value="fit">Pas Lebar</option>
              <option value="0.85">85%</option>
              <option value="1">100%</option>
              <option value="1.25">125%</option>
              <option value="1.5">150%</option>
            </select>

            <!-- Night Paper Filter Toggle -->
            <button
              type="button"
              (click)="togglePaperTone()"
              class="inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer"
              [class.border-[#16423C]]="nightPaper()"
              [class.bg-[#E8F1EF]]="nightPaper()"
              [class.text-[#16423C]]="nightPaper()"
              [class.border-[#C9C1B2]]="!nightPaper()"
              [class.bg-white]="!nightPaper()"
              [class.text-[#57534E]]="!nightPaper()"
              [attr.aria-pressed]="nightPaper()"
              title="Ubah tampilan kertas PDF untuk kenyamanan baca malam"
            >
              <mat-icon class="!h-3.5 !w-3.5 !text-[15px]">contrast</mat-icon>
              <span class="hidden sm:inline">{{ nightPaper() ? 'Kertas Gelap' : 'Kertas Asli' }}</span>
            </button>

            <!-- Optional Download -->
            <a
              [href]="activeDoc().url"
              [attr.download]="activeDoc().fileName"
              class="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#292524]"
            >
              <mat-icon class="!h-3.5 !w-3.5 !text-[15px]">download</mat-icon>
              <span class="hidden sm:inline">Unduh</span>
            </a>
          </div>
        </div>

        <!-- Subtle Document Summary Strip -->
        <div class="border-b border-[#E2DDD3] bg-[#F9F8F5] px-4 py-2 text-xs text-[#57534E]">
          {{ activeDoc().subtitle }}
        </div>

        <!-- Viewer Body -->
        <div class="relative flex flex-col lg:flex-row">
          <!-- Page Filmstrip Sidebar -->
          @if (totalPages() > 0 && !errorMessage()) {
            <aside
              aria-label="Navigasi Halaman"
              class="flex gap-1.5 overflow-x-auto border-b border-[#E2DDD3] bg-[#F9F8F5] p-3 lg:max-h-[780px] lg:w-28 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:border-b-0 lg:border-r"
            >
              @for (p of pageNumbers(); track p) {
                <button
                  type="button"
                  (click)="jumpToPage(p)"
                  class="flex shrink-0 items-center justify-center rounded-md border px-2.5 py-2 font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer lg:w-full"
                  [class.border-[#16423C]]="currentPage() === p"
                  [class.bg-[#16423C]]="currentPage() === p"
                  [class.text-white]="currentPage() === p"
                  [class.border-[#E2DDD3]]="currentPage() !== p"
                  [class.bg-white]="currentPage() !== p"
                  [class.text-[#57534E]]="currentPage() !== p"
                  [class.hover:border-[#C9C1B2]]="currentPage() !== p"
                >
                  Hlm {{ p }}
                </button>
              }
            </aside>
          }

          <!-- Main Canvas Viewport -->
          <div
            #viewport
            class="pdf-stage relative min-h-[540px] flex-1 overflow-auto bg-[#EAE6DE] p-4 sm:p-6 md:p-8"
          >
            @if (loading()) {
              <div class="flex min-h-[460px] flex-col items-center justify-center gap-3 text-center">
                <mat-icon class="!h-8 !w-8 !text-[32px] animate-spin text-[#16423C]">progress_activity</mat-icon>
                <div class="font-serif-display text-lg font-semibold text-[#141413]">
                  Merender {{ activeDoc().title }}…
                </div>
                <p class="text-xs text-[#57534E]">
                  Membuka berkas asli {{ activeDoc().fileName }} ({{ activeDoc().sizeLabel }})
                </p>
              </div>
            }

            @if (errorMessage()) {
              <div class="mx-auto max-w-md rounded-xl border border-[#9A3412]/40 bg-[#F9ECE7] p-6 text-center">
                <mat-icon class="!h-8 !w-8 !text-[32px] text-[#9A3412]">error_outline</mat-icon>
                <h2 class="mt-2 font-serif-display text-xl font-semibold text-[#141413]">
                  Tidak dapat menampilkan PDF ini
                </h2>
                <p class="mt-2 text-xs leading-relaxed text-[#7C2D12]">{{ errorMessage() }}</p>
                <div class="mt-4 flex justify-center gap-2">
                  <button
                    type="button"
                    (click)="reloadActiveDoc()"
                    class="rounded-md bg-[#141413] px-4 py-2 text-xs font-medium text-white cursor-pointer"
                  >
                    Coba Lagi
                  </button>
                  <a
                    [href]="activeDoc().url"
                    [attr.download]="activeDoc().fileName"
                    class="rounded-md border border-[#C9C1B2] bg-white px-4 py-2 text-xs font-medium text-[#141413]"
                  >
                    Unduh Langsung
                  </a>
                </div>
              </div>
            }

            <!-- Single Page Mode Canvas -->
            <div
              class="flex justify-center"
              [class.hidden]="viewMode() !== 'single' || loading() || !!errorMessage()"
            >
              <canvas
                #singleCanvas
                class="pdf-paper-canvas block max-w-full rounded-md bg-white shadow-md"
                [class.pdf-paper-night]="nightPaper()"
              ></canvas>
            </div>

            <!-- Continuous Scroll Mode Host -->
            <div
              #scrollContainer
              class="flex flex-col items-center gap-6"
              [class.hidden]="viewMode() !== 'scroll' || loading() || !!errorMessage()"
            ></div>
          </div>
        </div>

        <!-- Bottom Hint Strip -->
        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2DDD3] bg-[#F9F8F5] px-4 py-2.5 font-mono text-[10px] text-[#78716C]">
          <span>Tip: gunakan tombol panah ← / → di keyboard untuk berpindah halaman.</span>
          <span>Renderer: PDF.js Canvas Lokal (aman untuk iframe &amp; perangkat seluler)</span>
        </div>
      </section>
    </div>
  `,
})
export class Showroom implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly theme = inject(Theme);

  private readonly viewportRef = viewChild<ElementRef<HTMLDivElement>>('viewport');
  private readonly singleCanvasRef = viewChild<ElementRef<HTMLCanvasElement>>('singleCanvas');
  private readonly scrollContainerRef = viewChild<ElementRef<HTMLDivElement>>('scrollContainer');

  protected readonly documents = SHOWROOM_DOCUMENTS;
  protected readonly totalArchivePages = SHOWROOM_DOCUMENTS.reduce((acc, d) => acc + d.pages, 0);

  protected readonly activeDocId = signal<ShowroomDocId>('vol1');
  protected readonly viewMode = signal<ViewMode>('single');
  protected readonly zoomMode = signal<ZoomMode>('fit');
  protected readonly nightPaper = signal(false);

  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly totalPages = signal(0);
  protected readonly currentPage = signal(1);

  protected readonly activeDoc = computed<ShowroomDocument>(
    () => this.documents.find((d) => d.id === this.activeDocId()) ?? this.documents[0],
  );

  protected readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, idx) => idx + 1),
  );

  private pdfjsModule: typeof import('pdfjs-dist') | null = null;
  private activeLoadTask: PDFDocumentLoadingTask | null = null;
  private pdfDoc: PDFDocumentProxy | null = null;
  private activeRenderTask: RenderTask | null = null;
  private loadSeq = 0;
  private renderSeq = 0;
  private resizeObserver: ResizeObserver | null = null;
  private lastViewportWidth = 0;
  private destroyed = false;

  constructor() {
    // Follow dark mode toggle smoothly by enabling/disabling night paper filter by default.
    effect(() => {
      const dark = this.theme.isDark();
      this.nightPaper.set(dark);
    });

    // Keep continuous-scroll canvases synced with nightPaper toggle.
    effect(() => {
      const night = this.nightPaper();
      const container = this.scrollContainerRef()?.nativeElement;
      if (!container) return;
      container.querySelectorAll('canvas.pdf-paper-canvas').forEach((el) => {
        el.classList.toggle('pdf-paper-night', night);
      });
    });

    if (isPlatformBrowser(this.platformId)) {
      this.route.queryParamMap.subscribe((params) => {
        const docParam = params.get('doc') as ShowroomDocId | null;
        const valid = this.documents.some((d) => d.id === docParam);
        const nextId: ShowroomDocId = valid && docParam ? docParam : 'vol1';
        if (nextId !== this.activeDocId() || !this.pdfDoc) {
          this.activeDocId.set(nextId);
          void this.loadDocument(this.activeDoc());
        }
      });

      effect(() => {
        const vp = this.viewportRef()?.nativeElement;
        if (!vp || typeof ResizeObserver === 'undefined' || this.resizeObserver) {
          return;
        }
        this.lastViewportWidth = vp.clientWidth;
        this.resizeObserver = new ResizeObserver((entries) => {
          const width = entries[0]?.contentRect.width ?? 0;
          if (Math.abs(width - this.lastViewportWidth) > 24 && this.zoomMode() === 'fit' && this.pdfDoc) {
            this.lastViewportWidth = width;
            requestAnimationFrame(() => {
              if (!this.destroyed) {
                void this.renderActiveView();
              }
            });
          }
        });
        this.resizeObserver.observe(vp);
      });
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.loadSeq++;
    this.renderSeq++;
    this.cancelActiveRender();
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.activeLoadTask) {
      void this.activeLoadTask.destroy();
      this.activeLoadTask = null;
    }
    this.pdfDoc = null;
  }

  protected selectDoc(id: ShowroomDocId): void {
    if (id === this.activeDocId()) return;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { doc: id },
      queryParamsHandling: 'merge',
    });
  }

  protected reloadActiveDoc(): void {
    void this.loadDocument(this.activeDoc());
  }

  protected setViewMode(mode: ViewMode): void {
    if (this.viewMode() === mode) return;
    this.viewMode.set(mode);
    void this.renderActiveView();
  }

  protected onZoomChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value as ZoomMode;
    this.zoomMode.set(val);
    void this.renderActiveView();
  }

  protected togglePaperTone(): void {
    this.nightPaper.update((v) => !v);
  }

  protected prevPage(): void {
    if (this.currentPage() <= 1) return;
    this.jumpToPage(this.currentPage() - 1);
  }

  protected nextPage(): void {
    if (this.currentPage() >= this.totalPages()) return;
    this.jumpToPage(this.currentPage() + 1);
  }

  protected onPageInput(event: Event): void {
    const raw = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(raw)) return;
    const clamped = Math.max(1, Math.min(this.totalPages() || 1, Math.round(raw)));
    this.jumpToPage(clamped);
  }

  protected jumpToPage(pageNum: number): void {
    const clamped = Math.max(1, Math.min(this.totalPages() || 1, pageNum));
    this.currentPage.set(clamped);
    if (this.viewMode() === 'single') {
      void this.renderSinglePage(clamped);
    } else {
      const container = this.scrollContainerRef()?.nativeElement;
      const target = container?.querySelector(`[data-pdf-page="${clamped}"]`);
      if (target instanceof HTMLElement) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (this.viewMode() !== 'single' || this.loading()) return;
    if (event.key === 'ArrowRight') {
      this.nextPage();
    } else if (event.key === 'ArrowLeft') {
      this.prevPage();
    }
  }

  private async ensurePdfJs(): Promise<typeof import('pdfjs-dist')> {
    if (this.pdfjsModule) return this.pdfjsModule;
    const mod = await import('pdfjs-dist');
    mod.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
    this.pdfjsModule = mod;
    return mod;
  }

  private cancelActiveRender(): void {
    if (this.activeRenderTask) {
      try {
        this.activeRenderTask.cancel();
      } catch {
        // Ignore cancellation race.
      }
      this.activeRenderTask = null;
    }
  }

  private async loadDocument(doc: ShowroomDocument): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const seq = ++this.loadSeq;
    this.renderSeq++;
    this.cancelActiveRender();
    this.loading.set(true);
    this.errorMessage.set(null);
    this.currentPage.set(1);
    this.totalPages.set(0);

    const prevTask = this.activeLoadTask;
    this.activeLoadTask = null;
    this.pdfDoc = null;
    if (prevTask) {
      void prevTask.destroy();
    }

    try {
      const [pdfjs, resp] = await Promise.all([this.ensurePdfJs(), fetch(doc.url, { cache: 'no-store' })]);
      if (seq !== this.loadSeq || this.destroyed) return;
      if (!resp.ok) {
        throw new Error(`Server mengembalikan status HTTP ${resp.status} saat membaca ${doc.fileName}.`);
      }
      const bytes = await resp.arrayBuffer();
      if (seq !== this.loadSeq || this.destroyed) return;

      const task = pdfjs.getDocument({ data: new Uint8Array(bytes) });
      this.activeLoadTask = task;
      const loaded = await task.promise;
      if (seq !== this.loadSeq || this.destroyed) {
        void task.destroy();
        return;
      }

      this.pdfDoc = loaded;
      this.totalPages.set(loaded.numPages);
      this.loading.set(false);
      await this.nextTick();
      await this.renderActiveView();
    } catch (err) {
      if (seq !== this.loadSeq || this.destroyed) return;
      this.loading.set(false);
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan saat mengurai PDF.';
      this.errorMessage.set(message);
    }
  }

  private async renderActiveView(): Promise<void> {
    if (!this.pdfDoc || this.destroyed) return;
    if (this.viewMode() === 'single') {
      await this.renderSinglePage(this.currentPage());
    } else {
      await this.renderAllPagesScroll();
    }
  }

  private computeScale(pageWidthAt1: number): number {
    const mode = this.zoomMode();
    if (mode !== 'fit') {
      return Number(mode);
    }
    const vpWidth = this.viewportRef()?.nativeElement.clientWidth ?? 860;
    const usable = Math.max(280, Math.min(920, vpWidth - 56));
    return Math.max(0.45, Math.min(1.65, usable / pageWidthAt1));
  }

  private async renderSinglePage(pageNum: number): Promise<void> {
    const doc = this.pdfDoc;
    const canvas = this.singleCanvasRef()?.nativeElement;
    if (!doc || !canvas) return;

    const seq = ++this.renderSeq;
    this.cancelActiveRender();

    try {
      const page = await doc.getPage(pageNum);
      if (seq !== this.renderSeq || this.destroyed) return;

      const baseVp = page.getViewport({ scale: 1 });
      const scale = this.computeScale(baseVp.width);
      const viewport = page.getViewport({ scale });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const task = page.render({
        canvas,
        canvasContext: ctx,
        viewport,
        transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
      });
      this.activeRenderTask = task;
      await task.promise;
      if (this.activeRenderTask === task) {
        this.activeRenderTask = null;
      }
    } catch {
      // Ignore expected render cancellation when switching pages quickly.
    }
  }

  private async renderAllPagesScroll(): Promise<void> {
    const doc = this.pdfDoc;
    const container = this.scrollContainerRef()?.nativeElement;
    if (!doc || !container) return;

    const seq = ++this.renderSeq;
    this.cancelActiveRender();
    container.innerHTML = '';

    for (let p = 1; p <= doc.numPages; p++) {
      if (seq !== this.renderSeq || this.destroyed) return;
      try {
        const page = await doc.getPage(p);
        if (seq !== this.renderSeq || this.destroyed) return;

        const baseVp = page.getViewport({ scale: 1 });
        const scale = this.computeScale(baseVp.width);
        const viewport = page.getViewport({ scale });
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

        const wrap = document.createElement('div');
        wrap.dataset['pdfPage'] = String(p);
        wrap.className = 'flex flex-col items-center gap-1.5';

        const badge = document.createElement('div');
        badge.className = 'font-mono text-[10px] text-[#78716C] tabular-nums';
        badge.textContent = `Halaman ${p} dari ${doc.numPages}`;

        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        canvas.className = this.nightPaper()
          ? 'pdf-paper-canvas pdf-paper-night block max-w-full rounded-md bg-white shadow-md'
          : 'pdf-paper-canvas block max-w-full rounded-md bg-white shadow-md';

        wrap.appendChild(badge);
        wrap.appendChild(canvas);
        container.appendChild(wrap);

        const ctx = canvas.getContext('2d');
        if (!ctx) continue;

        const task = page.render({
          canvas,
          canvasContext: ctx,
          viewport,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
        });
        this.activeRenderTask = task;
        await task.promise;
        if (this.activeRenderTask === task) {
          this.activeRenderTask = null;
        }
      } catch {
        return;
      }
    }
  }

  private nextTick(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 0));
  }
}
