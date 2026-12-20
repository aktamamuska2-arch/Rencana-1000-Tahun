import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {
  TEXTURE_CATALOG,
  TextureIntensity,
  TextureModeService,
} from '../services/texture-mode';

@Component({
  selector: 'app-texture-dock',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'open.set(false)',
  },
  template: `
    <div class="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 sm:bottom-5 sm:right-5">
      @if (open()) {
        <section
          aria-label="Pengaturan Tekstur Latar"
          class="w-[272px] rounded-xl border border-[#C9C1B2] bg-white/95 p-3.5 shadow-lg backdrop-blur-md"
        >
          <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E2DDD3]">
            <div>
              <div class="font-serif-display text-sm font-semibold text-[#141413]">
                Tekstur Latar Dinamis
              </div>
              <div class="text-[11px] text-[#78716C]">
                {{ texture.mode() === 'auto' ? 'Otomatis mengikuti halaman' : 'Mode terkunci manual' }}
              </div>
            </div>
            <button
              type="button"
              (click)="texture.togglePause()"
              class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2DDD3] bg-[#F9F8F5] text-[#141413] transition-colors hover:bg-[#F2EFE9] cursor-pointer"
              [attr.aria-label]="texture.paused() ? 'Putar animasi tekstur' : 'Jeda animasi tekstur'"
              [attr.aria-pressed]="texture.paused()"
              [title]="texture.paused() ? 'Putar animasi' : 'Jeda animasi'"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]">
                {{ texture.paused() ? 'play_arrow' : 'pause' }}
              </mat-icon>
            </button>
          </div>

          <div class="mt-2.5 space-y-1">
            <button
              type="button"
              (click)="texture.setMode('auto')"
              class="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors cursor-pointer"
              [class.bg-[#141413]]="texture.mode() === 'auto'"
              [class.text-white]="texture.mode() === 'auto'"
              [class.font-semibold]="texture.mode() === 'auto'"
              [class.hover:bg-[#F2EFE9]]="texture.mode() !== 'auto'"
              [class.text-[#44403C]]="texture.mode() !== 'auto'"
            >
              <span class="inline-flex items-center gap-2">
                <mat-icon class="!h-4 !w-4 !text-[15px]">auto_awesome</mat-icon>
                <span>Otomatis per Halaman</span>
              </span>
              <span class="font-mono text-[10px] opacity-80">6 pola</span>
            </button>

            <div class="grid grid-cols-2 gap-1 pt-1">
              @for (item of catalog; track item.id) {
                <button
                  type="button"
                  (click)="texture.setMode(item.id)"
                  class="flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-left text-[11px] font-medium transition-colors cursor-pointer"
                  [class.border-[#16423C]]="texture.activeTexture() === item.id && texture.mode() === item.id"
                  [class.bg-[#E8F1EF]]="texture.activeTexture() === item.id"
                  [class.text-[#16423C]]="texture.activeTexture() === item.id"
                  [class.border-[#E2DDD3]]="texture.activeTexture() !== item.id"
                  [class.bg-[#F9F8F5]]="texture.activeTexture() !== item.id"
                  [class.text-[#44403C]]="texture.activeTexture() !== item.id"
                  [class.hover:border-[#C9C1B2]]="texture.activeTexture() !== item.id"
                  [title]="item.description"
                >
                  <mat-icon class="!h-3.5 !w-3.5 !text-[14px] shrink-0">{{ item.icon }}</mat-icon>
                  <span class="truncate">{{ item.shortLabel }}</span>
                </button>
              }
            </div>
          </div>

          <div class="mt-3 border-t border-[#E2DDD3] pt-2.5">
            <div class="mb-1.5 text-[11px] font-medium text-[#57534E]">Intensitas Visual</div>
            <div class="grid grid-cols-3 gap-1">
              @for (lvl of intensities; track lvl.id) {
                <button
                  type="button"
                  (click)="texture.setIntensity(lvl.id)"
                  class="rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer"
                  [class.bg-[#1E3A5F]]="texture.intensity() === lvl.id"
                  [class.text-white]="texture.intensity() === lvl.id"
                  [class.bg-[#F9F8F5]]="texture.intensity() !== lvl.id"
                  [class.text-[#57534E]]="texture.intensity() !== lvl.id"
                  [class.hover:bg-[#F2EFE9]]="texture.intensity() !== lvl.id"
                >
                  {{ lvl.label }}
                </button>
              }
            </div>
          </div>

          <p class="mt-2.5 text-[10px] leading-snug text-[#78716C]">
            {{ texture.activeMeta().description }} Klik di mana saja untuk memicu riak.
          </p>
        </section>
      }

      <div class="flex items-center gap-1.5">
        <button
          type="button"
          (click)="texture.cycleNext()"
          class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#C9C1B2] bg-white/92 text-[#141413] shadow-sm backdrop-blur-md transition-colors hover:bg-[#F2EFE9] cursor-pointer"
          aria-label="Ganti pola tekstur berikutnya"
          title="Ganti pola tekstur berikutnya"
        >
          <mat-icon class="!h-[18px] !w-[18px] !text-[18px]">shuffle</mat-icon>
        </button>

        <button
          type="button"
          (click)="open.update(v => !v)"
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-[#C9C1B2] bg-white/92 px-3 text-xs font-medium text-[#141413] shadow-sm backdrop-blur-md transition-colors hover:bg-[#F2EFE9] whitespace-nowrap shrink-0 cursor-pointer"
          [attr.aria-expanded]="open()"
          aria-label="Buka pengatur tekstur latar"
        >
          <mat-icon class="!h-4 !w-4 !text-[16px] text-[#16423C]">
            {{ texture.activeMeta().icon }}
          </mat-icon>
          <span>{{ texture.activeMeta().shortLabel }}</span>
        </button>
      </div>
    </div>
  `,
})
export class TextureDock {
  protected readonly texture = inject(TextureModeService);
  protected readonly catalog = TEXTURE_CATALOG;
  protected readonly open = signal(false);

  protected readonly intensities: readonly { id: TextureIntensity; label: string }[] = [
    { id: 'subtle', label: 'Halus' },
    { id: 'dramatic', label: 'Dramatis' },
    { id: 'bold', label: 'Kuat' },
  ];
}
