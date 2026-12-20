import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PROGRAM_EVALUATIONS } from '../data/handbook-data';
import {
  CRITERION_KEYS,
  CRITERION_LABELS,
  type CriterionKey,
  type FundingScenarioId,
  type ScenarioPresetId,
  WEIGHT_PRESETS,
  type WeightVector,
  evaluatePrograms,
  formatIdrMillions,
  normalizeWeights,
  runSensitivityAnalysis,
} from '../lib/decision-model';
import {
  FinancialGapChart,
  SensitivityChart,
  WeightedBarChart,
} from '../components/svg-charts';

@Component({
  selector: 'app-lab',
  imports: [MatIconModule, WeightedBarChart, FinancialGapChart, SensitivityChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-6 py-10 md:py-14">
      <!-- Lab Header -->
      <header class="border-b border-[#E2DDD3] pb-8">
        <p class="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#16423C]">
          Interactive Decision Lab · Simulasi Langsung
        </p>
        <h1 class="mt-2 font-serif-display text-4xl font-semibold tracking-tight text-[#141413]">
          Uji Bobot, Beasiswa &amp; Ketahanan Kurs
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-[#57534E]">
          Sesuaikan prioritas kriteria, skenario perolehan beasiswa, serta guncangan nilai tukar Rupiah
          untuk melihat bagaimana peringkat tujuh program berubah secara real time.
        </p>
      </header>

      <!-- Live Summary Strip -->
      <section class="grid grid-cols-2 border-b border-[#E2DDD3] md:grid-cols-4" aria-live="polite">
        <div class="py-5 pr-4 md:border-r md:border-[#E2DDD3]">
          <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Peringkat #1 Aktif</div>
          <div class="mt-1 font-serif-display text-xl font-semibold text-[#141413]">
            {{ topProgram() ? topProgram()!.university : 'Tidak ada' }}
          </div>
        </div>
        <div class="py-5 md:border-r md:border-[#E2DDD3] md:px-5">
          <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Skor Tertinggi</div>
          <div class="mt-1 font-mono text-2xl font-semibold text-[#16423C] tabular-nums">
            {{ topProgram() ? topProgram()!.weightedScore.toFixed(2) : '—' }}
          </div>
        </div>
        <div class="border-t border-[#E2DDD3] py-5 pr-4 md:border-t-0 md:border-r md:px-5">
          <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Celah Biaya #1 / thn</div>
          <div
            class="mt-1 font-mono text-xl font-semibold tabular-nums"
            [class.text-[#16423C]]="topProgram()?.financial?.passesEmergencyCap"
            [class.text-[#9A3412]]="!topProgram()?.financial?.passesEmergencyCap"
          >
            {{ topProgram() ? formatM(topProgram()!.financial.annualGapIdr) : '—' }}
          </div>
        </div>
        <div class="border-t border-[#E2DDD3] py-5 md:border-t-0 md:pl-5">
          <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Lolos Batas Rp 20 jt</div>
          <div class="mt-1 font-mono text-2xl font-semibold text-[#141413] tabular-nums">
            {{ passingCount() }} / {{ totalCount }}
          </div>
        </div>
      </section>

      <!-- Main Workstation -->
      <div class="mt-10 grid gap-10 lg:grid-cols-12">
        <!-- Left Controls -->
        <aside class="space-y-8 lg:col-span-4">
          <!-- Presets -->
          <div class="rounded-xl border border-[#E2DDD3] bg-white p-5">
            <div class="flex items-center justify-between">
              <h2 class="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413]">
                Preset Prioritas
              </h2>
              <button
                type="button"
                (click)="resetLab()"
                class="inline-flex items-center gap-1 text-xs font-medium text-[#78716C] hover:text-[#141413] cursor-pointer"
              >
                <mat-icon class="!h-3.5 !w-3.5 !text-[14px]">restart_alt</mat-icon>
                <span>Reset</span>
              </button>
            </div>
            <div class="mt-3 grid grid-cols-2 gap-2">
              @for (p of presets; track p.id) {
                <button
                  type="button"
                  (click)="applyPreset(p.id)"
                  class="rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer"
                  [class.border-[#16423C]]="activePreset() === p.id"
                  [class.bg-[#16423C]]="activePreset() === p.id"
                  [class.text-white]="activePreset() === p.id"
                  [class.border-[#E2DDD3]]="activePreset() !== p.id"
                  [class.bg-[#F9F8F5]]="activePreset() !== p.id"
                  [class.text-[#141413]]="activePreset() !== p.id"
                >
                  {{ p.label }}
                </button>
              }
            </div>
            @if (activePresetDescription()) {
              <p class="mt-3 text-xs leading-relaxed text-[#57534E]">
                {{ activePresetDescription() }}
              </p>
            }
          </div>

          <!-- Funding Scenario & Stress Controls -->
          <div class="space-y-5 rounded-xl border border-[#E2DDD3] bg-white p-5">
            <div>
              <div class="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413]">
                Skenario Beasiswa
              </div>
              <div class="mt-2.5 flex flex-col gap-2">
                @for (sc of scenarios; track sc.id) {
                  <button
                    type="button"
                    (click)="fundingScenario.set(sc.id)"
                    class="rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer"
                    [class.border-[#1E3A5F]]="fundingScenario() === sc.id"
                    [class.bg-[#EBF0F5]]="fundingScenario() === sc.id"
                    [class.text-[#1E3A5F]]="fundingScenario() === sc.id"
                    [class.border-[#E2DDD3]]="fundingScenario() !== sc.id"
                    [class.bg-white]="fundingScenario() !== sc.id"
                    [class.text-[#57534E]]="fundingScenario() !== sc.id"
                  >
                    {{ sc.label }}
                  </button>
                }
              </div>
            </div>

            <div class="border-t border-[#F2EFE9] pt-4">
              <div class="flex items-center justify-between">
                <label for="fx-slider" class="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413]">
                  Guncangan Kurs (FX)
                </label>
                <span
                  class="font-mono text-xs font-semibold tabular-nums"
                  [class.text-[#9A3412]]="fxShock() > 0"
                  [class.text-[#16423C]]="fxShock() <= 0"
                >
                  {{ fxShock() > 0 ? '+' : '' }}{{ fxShock() }}%
                </span>
              </div>
              <input
                id="fx-slider"
                type="range"
                min="-10"
                max="20"
                step="5"
                [value]="fxShock()"
                (input)="onFxChange($event)"
                class="mt-2 w-full accent-[#141413]"
              />
              <div class="mt-1 flex justify-between font-mono text-[10px] text-[#78716C] tabular-nums">
                <span>-10% (IDR kuat)</span>
                <span>0%</span>
                <span>+20% (IDR lemah)</span>
              </div>
            </div>

            <div class="border-t border-[#F2EFE9] pt-4">
              <button
                type="button"
                (click)="toggleHardFilter()"
                class="flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer"
                [class.border-[#9A3412]]="onlyPassing()"
                [class.bg-[#F9ECE7]]="onlyPassing()"
                [class.text-[#9A3412]]="onlyPassing()"
                [class.border-[#E2DDD3]]="!onlyPassing()"
                [class.bg-[#F9F8F5]]="!onlyPassing()"
                [class.text-[#141413]]="!onlyPassing()"
                [attr.aria-pressed]="onlyPassing()"
              >
                <span>Hanya tampilkan yang lolos ≤ Rp 20 jt/thn</span>
                <mat-icon class="!h-4 !w-4 !text-[18px] shrink-0">
                  {{ onlyPassing() ? 'check_box' : 'check_box_outline_blank' }}
                </mat-icon>
              </button>
            </div>
          </div>

          <!-- 8 Normalized Weight Sliders -->
          <div class="rounded-xl border border-[#E2DDD3] bg-white p-5">
            <div class="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413]">
              Bobot Kriteria (Otomatis Normal 100%)
            </div>
            <div class="mt-4 space-y-4">
              @for (key of criterionKeys; track key) {
                <div>
                  <div class="flex items-center justify-between text-xs">
                    <label [attr.for]="'w-' + key" class="font-medium text-[#44403C]">
                      {{ criterionLabels[key] }}
                    </label>
                    <span class="font-mono text-[11px] font-semibold text-[#141413] tabular-nums">
                      {{ normalized()[key].toFixed(1) }}%
                    </span>
                  </div>
                  <input
                    [attr.id]="'w-' + key"
                    type="range"
                    min="0"
                    max="40"
                    step="1"
                    [value]="weights()[key]"
                    (input)="onWeightChange(key, $event)"
                    class="mt-1.5 w-full accent-[#16423C]"
                  />
                </div>
              }
            </div>
          </div>
        </aside>

        <!-- Right Visualizations & Table -->
        <section class="space-y-8 lg:col-span-8">
          @if (evaluated().length === 0) {
            <div class="rounded-xl border border-[#9A3412]/40 bg-[#F9ECE7] p-8 text-center">
              <mat-icon class="!h-8 !w-8 !text-[32px] text-[#9A3412]">warning_amber</mat-icon>
              <h2 class="mt-3 font-serif-display text-2xl font-semibold text-[#141413]">
                Tidak ada program yang lolos kendala keras
              </h2>
              <p class="mt-2 text-sm text-[#7C2D12]">
                Di bawah skenario beasiswa dan guncangan kurs saat ini, tidak ada opsi dengan celah
                ≤ Rp 20 jt/tahun. Matikan filter atau beralih ke skenario Beasiswa Penuh — ini sekaligus
                menunjukkan pentingnya PTN terbaik Indonesia sebagai jaring pengaman nol utang.
              </p>
              <button
                type="button"
                (click)="onlyPassing.set(false)"
                class="mt-5 rounded-md bg-[#141413] px-4 py-2 text-xs font-medium text-white cursor-pointer"
              >
                Tampilkan semua program
              </button>
            </div>
          } @else {
            <div class="rounded-xl border border-[#E2DDD3] bg-white p-6">
              <h2 class="font-serif-display text-xl font-semibold text-[#141413]">
                Peringkat Skor Terbobot
              </h2>
              <p class="mt-1 text-xs text-[#78716C]">
                Hijau = #1 &amp; lolos kendala keras · Biru = lolos batas darurat · Oranye karat = gagal batas Rp 20 jt/thn
              </p>
              <div class="mt-4">
                <app-weighted-bar-chart [programs]="evaluated()" />
              </div>
            </div>

            <div class="rounded-xl border border-[#E2DDD3] bg-white p-6">
              <h2 class="font-serif-display text-xl font-semibold text-[#141413]">
                Celah Pembiayaan Tahunan (Bruto vs. Cakupan)
              </h2>
              <div class="mt-4">
                <app-financial-gap-chart [programs]="evaluated()" />
              </div>
            </div>

            <div class="overflow-x-auto rounded-xl border border-[#E2DDD3] bg-white">
              <table class="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead>
                  <tr class="border-b border-[#E2DDD3] bg-[#F2EFE9] font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    <th class="px-4 py-3">#</th>
                    <th class="px-4 py-3">Program</th>
                    <th class="px-4 py-3 text-right">Skor</th>
                    <th class="px-4 py-3 text-right">Celah / thn</th>
                    <th class="px-4 py-3">Status &amp; Risiko Utama</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E2DDD3]">
                  @for (item of evaluated(); track item.id) {
                    <tr class="align-top">
                      <td class="px-4 py-3 font-mono font-semibold text-[#78716C] tabular-nums">{{ item.rank }}</td>
                      <td class="px-4 py-3">
                        <div class="font-semibold text-[#141413]">{{ item.university }} · {{ item.country }}</div>
                        <div class="text-[#57534E]">{{ item.program }}</div>
                      </td>
                      <td class="px-4 py-3 text-right font-mono font-semibold text-[#141413] tabular-nums">
                        {{ item.weightedScore.toFixed(2) }}
                      </td>
                      <td class="px-4 py-3 text-right font-mono font-semibold tabular-nums"
                        [class.text-[#16423C]]="item.financial.passesEmergencyCap"
                        [class.text-[#9A3412]]="!item.financial.passesEmergencyCap"
                      >
                        {{ formatM(item.financial.annualGapIdr) }}
                      </td>
                      <td class="px-4 py-3">
                        <div class="font-mono text-[10px] font-semibold"
                          [class.text-[#16423C]]="item.financial.passesEmergencyCap"
                          [class.text-[#9A3412]]="!item.financial.passesEmergencyCap"
                        >
                          {{ item.financial.statusLabel }}
                        </div>
                        <p class="mt-0.5 text-[#57534E]">{{ item.mainDownside }}</p>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }

          <div class="rounded-xl border border-[#E2DDD3] bg-white p-6">
            <h2 class="font-serif-display text-xl font-semibold text-[#141413]">
              Pembanding Sensitivitas Lintas 4 Preset (Beasiswa Penuh, Kurs 0%)
            </h2>
            <div class="mt-4">
              <app-sensitivity-chart [data]="sensitivityData()" />
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
})
export class Lab {
  protected readonly criterionKeys = CRITERION_KEYS;
  protected readonly criterionLabels = CRITERION_LABELS;
  protected readonly totalCount = PROGRAM_EVALUATIONS.length;

  protected readonly presets: { id: ScenarioPresetId; label: string }[] = [
    { id: 'baseline', label: 'Baseline' },
    { id: 'funding_first', label: 'Funding-First' },
    { id: 'career_first', label: 'Career-First' },
    { id: 'academic_first', label: 'Academic-Fit' },
  ];

  protected readonly scenarios: { id: FundingScenarioId; label: string }[] = [
    { id: 'fully_funded', label: 'Beasiswa Penuh (Best Case)' },
    { id: 'partially_funded', label: 'Subsidi Parsial (Tuition Only)' },
    { id: 'scholarship_rejected', label: 'Tanpa Beasiswa (Mandiri)' },
  ];

  protected readonly activePreset = signal<ScenarioPresetId | null>('baseline');
  protected readonly weights = signal<WeightVector>({ ...WEIGHT_PRESETS.baseline.weights });
  protected readonly fundingScenario = signal<FundingScenarioId>('fully_funded');
  protected readonly fxShock = signal(0);
  protected readonly onlyPassing = signal(false);

  protected readonly normalized = computed(() => normalizeWeights(this.weights()));

  protected readonly activePresetDescription = computed(() => {
    const p = this.activePreset();
    return p ? WEIGHT_PRESETS[p].description : 'Bobot kustom pengguna (sudah dinormalisasi ke 100%).';
  });

  protected readonly allEvaluated = computed(() =>
    evaluatePrograms(PROGRAM_EVALUATIONS, this.weights(), this.fundingScenario(), this.fxShock(), false),
  );

  protected readonly evaluated = computed(() =>
    evaluatePrograms(
      PROGRAM_EVALUATIONS,
      this.weights(),
      this.fundingScenario(),
      this.fxShock(),
      this.onlyPassing(),
    ),
  );

  protected readonly passingCount = computed(
    () => this.allEvaluated().filter((item) => item.financial.passesEmergencyCap).length,
  );

  protected readonly topProgram = computed(() => {
    const list = this.evaluated();
    return list.length > 0 ? list[0] : null;
  });

  protected readonly sensitivityData = computed(() => runSensitivityAnalysis(PROGRAM_EVALUATIONS));

  protected applyPreset(id: ScenarioPresetId): void {
    this.activePreset.set(id);
    this.weights.set({ ...WEIGHT_PRESETS[id].weights });
  }

  protected onWeightChange(key: CriterionKey, event: Event): void {
    const target = event.target as HTMLInputElement;
    const val = Number(target.value);
    this.activePreset.set(null);
    this.weights.update((curr) => ({ ...curr, [key]: Number.isFinite(val) ? val : 0 }));
  }

  protected onFxChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const val = Number(target.value);
    this.fxShock.set(Number.isFinite(val) ? val : 0);
  }

  protected toggleHardFilter(): void {
    this.onlyPassing.update((v) => !v);
  }

  protected resetLab(): void {
    this.activePreset.set('baseline');
    this.weights.set({ ...WEIGHT_PRESETS.baseline.weights });
    this.fundingScenario.set('fully_funded');
    this.fxShock.set(0);
    this.onlyPassing.set(false);
  }

  protected formatM(idr: number): string {
    return formatIdrMillions(idr);
  }
}
