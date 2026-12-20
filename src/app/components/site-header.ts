import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Theme } from '../services/theme';
import { SHOWROOM_DOCUMENTS } from '../data/showroom-docs';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="sticky top-0 z-40 border-b border-[#E2DDD3] bg-[#F9F8F5]/95 backdrop-blur-sm">
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        <!-- Zone 1: Single-line Brand Wordmark -->
        <a
          routerLink="/"
          class="font-serif-display text-lg font-semibold tracking-normal text-[#141413] whitespace-nowrap shrink-0"
        >
          Handbook 2028
        </a>

        <!-- Zone 2: 6 clean single-line navigation links -->
        <nav aria-label="Navigasi Utama" class="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-[#57534E]">
          <a
            routerLink="/"
            routerLinkActive="text-[#141413] border-b border-[#141413]"
            [routerLinkActiveOptions]="{ exact: true }"
            class="py-1 transition-colors hover:text-[#141413] whitespace-nowrap shrink-0"
          >
            Overview
          </a>
          <a
            routerLink="/landscape"
            routerLinkActive="text-[#1E3A5F] border-b border-[#1E3A5F]"
            class="py-1 transition-colors hover:text-[#1E3A5F] whitespace-nowrap shrink-0"
          >
            Landscape
          </a>
          <a
            routerLink="/pathway"
            routerLinkActive="text-[#16423C] border-b border-[#16423C]"
            class="py-1 transition-colors hover:text-[#16423C] whitespace-nowrap shrink-0"
          >
            Pathway
          </a>
          <a
            routerLink="/lab"
            routerLinkActive="text-[#141413] border-b border-[#141413]"
            class="py-1 transition-colors hover:text-[#141413] whitespace-nowrap shrink-0"
          >
            Decision Lab
          </a>
          <a
            routerLink="/showroom"
            routerLinkActive="text-[#16423C] border-b border-[#16423C]"
            class="py-1 transition-colors hover:text-[#16423C] whitespace-nowrap shrink-0"
          >
            Showroom
          </a>
          <a
            routerLink="/evidence"
            routerLinkActive="text-[#141413] border-b border-[#141413]"
            class="py-1 transition-colors hover:text-[#141413] whitespace-nowrap shrink-0"
          >
            Evidence
          </a>
        </nav>

        <!-- Zone 3: Theme Toggle + PDF Showroom/Download Menu + Mobile Toggle -->
        <div class="relative flex items-center gap-2 shrink-0">
          <button
            type="button"
            (click)="theme.toggle()"
            class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E2DDD3] bg-white text-[#141413] transition-colors hover:bg-[#F2EFE9] cursor-pointer"
            [attr.aria-label]="theme.isDark() ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'"
            [attr.aria-pressed]="theme.isDark()"
            [title]="theme.isDark() ? 'Mode Terang' : 'Mode Gelap'"
          >
            <mat-icon class="!h-[18px] !w-[18px] !text-[18px]">
              {{ theme.isDark() ? 'light_mode' : 'dark_mode' }}
            </mat-icon>
          </button>

          <button
            type="button"
            (click)="toggleDownloads()"
            class="inline-flex items-center gap-2 rounded-md bg-[#141413] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#292524] whitespace-nowrap shrink-0 cursor-pointer"
            [attr.aria-expanded]="downloadsOpen()"
          >
            <mat-icon class="!h-4 !w-4 !text-[16px]">auto_stories</mat-icon>
            <span class="hidden sm:inline">PDF Showroom</span>
            <span class="sm:hidden">PDF</span>
          </button>

          @if (downloadsOpen()) {
            <div
              class="absolute right-0 top-12 w-80 rounded-xl border border-[#E2DDD3] bg-white p-2 shadow-lg"
              role="menu"
            >
              <a
                routerLink="/showroom"
                [queryParams]="{ doc: 'vol1' }"
                (click)="closeMenus()"
                class="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-[#F2EFE9]"
                role="menuitem"
              >
                <mat-icon class="!h-5 !w-5 !text-[20px] text-[#1E3A5F] mt-0.5 shrink-0">visibility</mat-icon>
                <div class="min-w-0 flex-1">
                  <div class="text-xs font-semibold text-[#141413]">Vol. 01 · Study Landscape 2028</div>
                  <div class="mt-0.5 font-mono text-[11px] text-[#78716C] tabular-nums">Lihat langsung · {{ vol1.pages }} hlm · {{ vol1.sizeLabel }}</div>
                </div>
              </a>
              <a
                routerLink="/showroom"
                [queryParams]="{ doc: 'vol2' }"
                (click)="closeMenus()"
                class="mt-1 flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-[#F2EFE9]"
                role="menuitem"
              >
                <mat-icon class="!h-5 !w-5 !text-[20px] text-[#16423C] mt-0.5 shrink-0">visibility</mat-icon>
                <div class="min-w-0 flex-1">
                  <div class="text-xs font-semibold text-[#141413]">Vol. 02 · Optimal Pathway 2028</div>
                  <div class="mt-0.5 font-mono text-[11px] text-[#78716C] tabular-nums">Lihat langsung · {{ vol2.pages }} hlm · {{ vol2.sizeLabel }}</div>
                </div>
              </a>
              <div class="my-2 border-t border-[#E2DDD3]"></div>
              <a
                routerLink="/showroom"
                [queryParams]="{ doc: 'p01' }"
                (click)="closeMenus()"
                class="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#57534E] transition-colors hover:bg-[#F2EFE9] hover:text-[#141413]"
                role="menuitem"
              >
                <span>Buka 3 Dokumen Awal (P01–P03)</span>
                <mat-icon class="!h-4 !w-4 !text-[16px]">arrow_forward</mat-icon>
              </a>
              <div class="mt-1 grid grid-cols-2 gap-1.5 px-1 pb-1">
                <a
                  href="/downloads/01_International_Study_Landscape_2028.pdf"
                  download="01_International_Study_Landscape_2028.pdf"
                  (click)="closeMenus()"
                  class="inline-flex items-center justify-center gap-1 rounded-md border border-[#E2DDD3] bg-[#F9F8F5] px-2 py-1.5 font-mono text-[10px] font-medium text-[#1E3A5F] hover:bg-[#EBF0F5]"
                >
                  <mat-icon class="!h-3.5 !w-3.5 !text-[14px]">download</mat-icon>
                  <span>Vol. 01</span>
                </a>
                <a
                  href="/downloads/02_Optimal_Undergraduate_Pathway_2028.pdf"
                  download="02_Optimal_Undergraduate_Pathway_2028.pdf"
                  (click)="closeMenus()"
                  class="inline-flex items-center justify-center gap-1 rounded-md border border-[#E2DDD3] bg-[#F9F8F5] px-2 py-1.5 font-mono text-[10px] font-medium text-[#16423C] hover:bg-[#E8F1EF]"
                >
                  <mat-icon class="!h-3.5 !w-3.5 !text-[14px]">download</mat-icon>
                  <span>Vol. 02</span>
                </a>
              </div>
            </div>
          }

          <button
            type="button"
            (click)="toggleMobile()"
            class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E2DDD3] bg-white text-[#141413] md:hidden cursor-pointer"
            aria-label="Buka menu navigasi"
            [attr.aria-expanded]="mobileOpen()"
          >
            <mat-icon class="!h-5 !w-5 !text-[20px]">{{ mobileOpen() ? 'close' : 'menu' }}</mat-icon>
          </button>
        </div>
      </div>

      @if (mobileOpen()) {
        <nav aria-label="Navigasi Seluler" class="border-t border-[#E2DDD3] bg-white px-6 py-3 md:hidden">
          <div class="flex flex-col gap-2 text-sm font-medium text-[#57534E]">
            <a routerLink="/" (click)="closeMenus()" class="py-1.5 hover:text-[#141413]">Overview</a>
            <a routerLink="/landscape" (click)="closeMenus()" class="py-1.5 hover:text-[#1E3A5F]">Landscape (Vol. 01)</a>
            <a routerLink="/pathway" (click)="closeMenus()" class="py-1.5 hover:text-[#16423C]">Pathway (Vol. 02)</a>
            <a routerLink="/lab" (click)="closeMenus()" class="py-1.5 hover:text-[#141413]">Decision Lab</a>
            <a routerLink="/showroom" (click)="closeMenus()" class="py-1.5 hover:text-[#16423C]">PDF Showroom (5 Berkas)</a>
            <a routerLink="/evidence" (click)="closeMenus()" class="py-1.5 hover:text-[#141413]">Evidence &amp; Audit</a>
          </div>
        </nav>
      }
    </header>
  `,
})
export class SiteHeader {
  protected readonly theme = inject(Theme);
  protected readonly vol1 = SHOWROOM_DOCUMENTS[0];
  protected readonly vol2 = SHOWROOM_DOCUMENTS[1];
  protected readonly downloadsOpen = signal(false);
  protected readonly mobileOpen = signal(false);

  protected toggleDownloads(): void {
    this.downloadsOpen.update((v) => !v);
    this.mobileOpen.set(false);
  }

  protected toggleMobile(): void {
    this.mobileOpen.update((v) => !v);
    this.downloadsOpen.set(false);
  }

  protected closeMenus(): void {
    this.downloadsOpen.set(false);
    this.mobileOpen.set(false);
  }
}
