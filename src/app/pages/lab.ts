import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PROGRAM_EVALUATIONS } from '../data/handbook-data';
import {
  CRITERION_KEYS,
  CRITERION_LABELS,
  type CriterionKey,
  EMERGENCY_RESERVE_ANNUAL_IDR,
  type EvaluatedProgram,
  type FundingScenarioId,
  MODEL_METHODOLOGY_DISCLOSURE,
  SCORING_RUBRICS,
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
          Interactive Decision Lab · Simulasi Transparan &amp; Berbasis Bukti
        </p>
        <h1 class="mt-2 font-serif-display text-4xl font-semibold tracking-tight text-[#141413]">
          Uji Bobot, Dana Tambahan, Kurs &amp; Bukti Kriteria
        </h1>
        <p class="mt-3 max-w-3xl text-sm leading-relaxed text-[#57534E]">
          Cadangan darurat Rp 20 jt/thn dipisahkan secara ketat dari pendapatan dan tidak pernah menutup defisit
          rutin maupun biaya awal. Gunakan kontrol <strong>Dana Tambahan Rutin</strong> dan
          <strong>Dana Tambahan Satu Kali</strong> hanya bila ada sponsor resmi di luar buffer darurat, dan klik
          baris program mana pun untuk mengaudit rubrik, jadwal per tahun, serta sumber bukti 8 kriteria.
        </p>
      </header>

      <!-- Conceptual Separation Notice -->
      <section class="mt-6 grid gap-3 rounded-xl border border-[#E2DDD3] bg-[#F9F8F5] p-4 text-xs text-[#44403C] md:grid-cols-3">
        <div>
          <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">Skor Daya Tarik Strategis</div>
          <p class="mt-1 leading-relaxed">{{ methodology.weightedScoreNote }}</p>
        </div>
        <div>
          <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B45309]">Bukan Peluang Penerimaan</div>
          <p class="mt-1 leading-relaxed">{{ methodology.admissionProbabilityNote }}</p>
        </div>
        <div>
          <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9A3412]">Aturan Cadangan Darurat</div>
          <p class="mt-1 leading-relaxed">{{ methodology.emergencyReserveRule }}</p>
        </div>
      </section>

      <!-- Live Summary Strip -->
      <section class="grid grid-cols-2 border-b border-[#E2DDD3] md:grid-cols-4" aria-live="polite">
        <div class="py-5 pr-4 md:border-r md:border-[#E2DDD3]">
          <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">#1 Layak Kendala Keras</div>
          <div class="mt-1 font-serif-display text-xl font-semibold text-[#141413]">
            {{ topEligible() ? topEligible()!.university : 'Tidak ada' }}
          </div>
          @if (topEligible()) {
            <div class="mt-0.5 font-mono text-[10px] text-[#78716C]">
              Skor {{ topEligible()!.weightedScore.toFixed(2) }} · Bond {{ topEligible()!.bondYears }} thn
            </div>
          }
        </div>
        <div class="py-5 md:border-r md:border-[#E2DDD3] md:px-5">
          <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">#1 Skor Tertinggi (Raw)</div>
          <div class="mt-1 font-serif-display text-xl font-semibold text-[#1E3A5F]">
            {{ topRaw() ? topRaw()!.university : '—' }}
          </div>
          @if (topRaw()) {
            <div class="mt-0.5 font-mono text-[10px] text-[#78716C]">
              Skor {{ topRaw()!.weightedScore.toFixed(2) }} · {{ topRaw()!.confidenceSummary.overall }}
            </div>
          }
        </div>
        <div class="border-t border-[#E2DDD3] py-5 pr-4 md:border-t-0 md:border-r md:px-5">
          <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Celah Rutin #1 / thn</div>
          <div
            class="mt-1 font-mono text-xl font-semibold tabular-nums"
            [class.text-[#16423C]]="topRaw()?.financial?.netAnnualGapAfterApprovedIdr === 0"
            [class.text-[#B45309]]="(topRaw()?.financial?.netAnnualGapAfterApprovedIdr ?? 0) > 0 && topRaw()?.financial?.statusTier === 'Conditional'"
            [class.text-[#9A3412]]="topRaw()?.financial?.statusTier === 'Not Financially Viable'"
          >
            {{ topRaw() ? formatM(topRaw()!.financial.netAnnualGapAfterApprovedIdr) : '—' }}
          </div>
        </div>
        <div class="border-t border-[#E2DDD3] py-5 md:border-t-0 md:pl-5">
          <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Layak Kendala Primer</div>
          <div class="mt-1 font-mono text-2xl font-semibold text-[#141413] tabular-nums">
            {{ eligibleCount() }} / {{ totalCount }}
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

          <!-- Funding Scenario, Additional Funding & Stress Controls -->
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
                <label for="add-fund-slider" class="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413]">
                  Dana Tambahan / thn
                </label>
                <span class="font-mono text-xs font-semibold text-[#16423C] tabular-nums">
                  Rp {{ approvedFundingJt() }} jt
                </span>
              </div>
              <input
                id="add-fund-slider"
                type="range"
                min="0"
                max="150"
                step="5"
                [value]="approvedFundingJt()"
                (input)="onAdditionalFundingChange($event)"
                class="mt-2 w-full accent-[#16423C]"
              />
              <p class="mt-1 text-[10.5px] leading-relaxed text-[#78716C]">
                Hanya dana sponsor/keluarga resmi yang disetujui — <strong>terpisah</strong> dari cadangan darurat Rp 20 jt/thn.
              </p>
            </div>

            <div class="border-t border-[#F2EFE9] pt-4">
              <div class="flex items-center justify-between">
                <label for="add-onetime-slider" class="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413]">
                  Dana Tambahan Satu Kali (Awal)
                </label>
                <span class="font-mono text-xs font-semibold text-[#1E3A5F] tabular-nums">
                  Rp {{ approvedOneTimeJt() }} jt
                </span>
              </div>
              <input
                id="add-onetime-slider"
                type="range"
                min="0"
                max="80"
                step="2"
                [value]="approvedOneTimeJt()"
                (input)="onAdditionalOneTimeChange($event)"
                class="mt-2 w-full accent-[#1E3A5F]"
              />
              <p class="mt-1 text-[10.5px] leading-relaxed text-[#78716C]">
                Dana satu kali khusus keberangkatan/deposit/awal studi — <strong>tidak</strong> dihitung sebagai dana rutin tahunan.
              </p>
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
                <span>-10%</span>
                <span>0%</span>
                <span>+5%</span>
                <span>+10%</span>
                <span>+15%</span>
                <span>+20%</span>
              </div>
            </div>

            <div class="border-t border-[#F2EFE9] pt-4">
              <button
                type="button"
                (click)="toggleHardFilter()"
                class="flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer"
                [class.border-[#9A3412]]="onlyEligible()"
                [class.bg-[#F9ECE7]]="onlyEligible()"
                [class.text-[#9A3412]]="onlyEligible()"
                [class.border-[#E2DDD3]]="!onlyEligible()"
                [class.bg-[#F9F8F5]]="!onlyEligible()"
                [class.text-[#141413]]="!onlyEligible()"
                [attr.aria-pressed]="onlyEligible()"
              >
                <span>Hanya tampilkan yang layak kendala primer</span>
                <mat-icon class="!h-4 !w-4 !text-[18px] shrink-0">
                  {{ onlyEligible() ? 'check_box' : 'check_box_outline_blank' }}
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

        <!-- Right Visualizations, Table & Evidence Inspector -->
        <section class="space-y-8 lg:col-span-8">
          @if (evaluated().length === 0) {
            <div class="rounded-xl border border-[#9A3412]/40 bg-[#F9ECE7] p-8 text-center">
              <mat-icon class="!h-8 !w-8 !text-[32px] text-[#9A3412]">warning_amber</mat-icon>
              <h2 class="mt-3 font-serif-display text-2xl font-semibold text-[#141413]">
                Tidak ada jalur internasional yang layak kendala primer
              </h2>
              <p class="mt-2 text-sm text-[#7C2D12]">
                Di bawah skenario beasiswa, dana tambahan, dan guncangan kurs saat ini, tidak ada opsi
                yang memenuhi syarat finansial &amp; bebas konflik wajib pulang. Inilah alasan PTN top
                Indonesia (UI/ITB/UGM) wajib dijaga sebagai jaring pengaman nol utang.
              </p>
              <button
                type="button"
                (click)="onlyEligible.set(false)"
                class="mt-5 rounded-md bg-[#141413] px-4 py-2 text-xs font-medium text-white cursor-pointer"
              >
                Tampilkan semua {{ totalCount }} jalur
              </button>
            </div>
          } @else {
            <div class="rounded-xl border border-[#E2DDD3] bg-white p-6">
              <h2 class="font-serif-display text-xl font-semibold text-[#141413]">
                Peringkat Skor Terbobot ({{ evaluated().length }} Jalur)
              </h2>
              <p class="mt-1 text-xs text-[#78716C]">
                Hijau = #1 layak kendala keras · Biru = layak lainnya · Oranye karat = defisit / tidak layak finansial.
                Skor daya tarik strategis ≠ peluang diterima. Keyakinan bukti ditampilkan terpisah dan tidak mengubah skor.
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
              <table class="w-full min-w-[760px] border-collapse text-left text-xs">
                <thead>
                  <tr class="border-b border-[#E2DDD3] bg-[#F2EFE9] font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    <th class="px-3.5 py-3">#</th>
                    <th class="px-3.5 py-3">Jalur &amp; Bond</th>
                    <th class="px-3.5 py-3 text-right">Skor</th>
                    <th class="px-3.5 py-3 text-right">Rutin/thn</th>
                    <th class="px-3.5 py-3 text-right">Awal (1×)</th>
                    <th class="px-3.5 py-3 text-right">Total Durasi</th>
                    <th class="px-3.5 py-3">Status &amp; Audit</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E2DDD3]">
                  @for (item of evaluated(); track item.id) {
                    <tr
                      class="align-top transition-colors"
                      [class.bg-[#E8F1EF]/50]="selectedProgramId() === item.id"
                    >
                      <td class="px-3.5 py-3 font-mono font-semibold text-[#78716C] tabular-nums">{{ item.rank }}</td>
                      <td class="px-3.5 py-3">
                        <div class="font-semibold text-[#141413]">{{ item.university }} · {{ item.country }}</div>
                        <div class="text-[#57534E]">{{ item.program }}</div>
                        <div class="mt-1 flex flex-wrap gap-x-2 font-mono text-[10px] text-[#78716C]">
                          <span>{{ item.financial.totalYears }} thn</span>
                          <span>·</span>
                          <span [class.text-[#9A3412]]="item.bondYears >= 6">{{ item.bondYears }} thn bond</span>
                          <span>·</span>
                          <span>Admisi: {{ item.admissionCompetitiveness }}</span>
                          @if (item.requiresWrittenConfirmation) {
                            <span class="text-[#B45309]">· Wajib konfirmasi tertulis</span>
                          }
                        </div>
                      </td>
                      <td class="px-3.5 py-3 text-right font-mono font-semibold text-[#141413] tabular-nums">
                        {{ item.weightedScore.toFixed(2) }}
                        <div class="mt-0.5 text-[9.5px] font-normal text-[#78716C]">
                          {{ item.confidenceSummary.overall }}
                        </div>
                      </td>
                      <td class="px-3.5 py-3 text-right font-mono font-semibold tabular-nums"
                        [class.text-[#16423C]]="item.financial.netAnnualGapAfterApprovedIdr === 0"
                        [class.text-[#B45309]]="item.financial.netAnnualGapAfterApprovedIdr > 0 && item.financial.statusTier === 'Conditional'"
                        [class.text-[#9A3412]]="item.financial.statusTier === 'Not Financially Viable'"
                      >
                        {{ formatM(item.financial.netAnnualGapAfterApprovedIdr) }}
                      </td>
                      <td class="px-3.5 py-3 text-right font-mono text-[#44403C] tabular-nums">
                        {{ formatM(item.financial.netInitialSettlementGapIdr) }}
                      </td>
                      <td class="px-3.5 py-3 text-right font-mono text-[#44403C] tabular-nums">
                        {{ formatM(item.financial.cumulativeNetTotalGapIdr) }}
                      </td>
                      <td class="px-3.5 py-3">
                        <div class="font-mono text-[10px] font-semibold"
                          [class.text-[#16423C]]="item.eligibleForPrimary"
                          [class.text-[#B45309]]="!item.eligibleForPrimary && item.financial.statusTier === 'Conditional'"
                          [class.text-[#9A3412]]="!item.eligibleForPrimary && item.financial.statusTier === 'Not Financially Viable'"
                        >
                          {{ item.financial.statusLabel }}
                        </div>
                        <button
                          type="button"
                          (click)="selectProgram(item.id)"
                          class="mt-1 inline-flex items-center gap-1 font-mono text-[10px] font-medium text-[#1E3A5F] underline underline-offset-2 cursor-pointer"
                        >
                          <span>{{ selectedProgramId() === item.id ? 'Sedang diaudit' : 'Inspeksi bukti' }}</span>
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <!-- Interactive Evidence & Rubric Inspector -->
            @if (selectedProgram(); as sp) {
              <div class="rounded-xl border border-[#1E3A5F]/35 bg-white p-6">
                <div class="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2DDD3] pb-4">
                  <div>
                    <p class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">
                      Inspeksi Bukti &amp; Transparansi Skor · {{ sp.id }}
                    </p>
                    <h3 class="mt-1 font-serif-display text-2xl font-semibold text-[#141413]">
                      {{ sp.university }} — {{ sp.program }}
                    </h3>
                    <p class="mt-1 text-xs text-[#57534E]">
                      {{ sp.bondSummary }} · Durasi: {{ sp.duration.durationNote }}
                    </p>
                  </div>
                  <div class="text-right font-mono text-[11px]">
                    <div class="font-semibold text-[#141413]">Skor {{ sp.weightedScore.toFixed(2) }} / 10</div>
                    <div class="text-[#78716C]">
                      Keyakinan: {{ sp.confidenceSummary.overall }}
                      ({{ sp.confidenceSummary.high }}T / {{ sp.confidenceSummary.medium }}S / {{ sp.confidenceSummary.low }}R)
                    </div>
                  </div>
                </div>

                <div class="mt-4 grid gap-3 rounded-lg bg-[#F9F8F5] p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Buffer Darurat (Hanya Referensi Risiko)</div>
                    <div class="mt-1 font-mono font-semibold text-[#141413]">
                      {{ formatM(sp.financial.emergencyReserveExposureAnnualIdr) }} / {{ formatM(reserveCap) }}
                    </div>
                    <div class="mt-0.5 text-[10.5px] text-[#78716C]">Tidak dihitung sebagai sumber dana</div>
                  </div>
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Tunjangan Laptop (≠ Relokasi)</div>
                    <div class="mt-1 font-mono font-semibold text-[#1E3A5F]">
                      {{ formatM(sp.financial.computerAllowanceIdr) }}
                    </div>
                    <div class="mt-0.5 text-[10.5px] text-[#78716C]">Tidak mengurangi biaya kedatangan</div>
                  </div>
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Kompetitivitas Admisi</div>
                    <div class="mt-1 font-semibold text-[#141413]">{{ sp.admissionCompetitiveness }}</div>
                    <div class="mt-0.5 text-[10.5px] text-[#78716C]">{{ sp.admissionProbabilityNote }}</div>
                  </div>
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Alasan Eligibilitas</div>
                    <div class="mt-1 text-[#44403C]">{{ sp.eligibilityReason }}</div>
                  </div>
                </div>

                <div class="mt-3 rounded-lg border border-[#E2DDD3] bg-[#FCFBFA] p-3 text-xs text-[#44403C]">
                  <strong class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Asumsi Pendanaan: </strong>
                  {{ sp.financial.fundingAssumptionNote }}
                </div>

                <!-- Year-by-year financial schedule -->
                <div class="mt-4 overflow-x-auto rounded-lg border border-[#E2DDD3]">
                  <div class="border-b border-[#E2DDD3] bg-[#F2EFE9] px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534E]">
                    Jadwal Finansial per Tahun ({{ sp.financial.totalYears }} Tahun · {{ sp.duration.durationNote }})
                  </div>
                  <table class="w-full min-w-[640px] border-collapse text-left text-[11px]">
                    <thead>
                      <tr class="border-b border-[#E2DDD3] font-mono text-[9.5px] uppercase tracking-wider text-[#78716C]">
                        <th class="px-3 py-2">Tahun</th>
                        <th class="px-3 py-2">Tahap</th>
                        <th class="px-3 py-2 text-right">Celah Awal Rutin</th>
                        <th class="px-3 py-2 text-right">Dana Tambahan</th>
                        <th class="px-3 py-2 text-right">Celah Rutin Bersih</th>
                        <th class="px-3 py-2 text-right">Awal (1×)</th>
                        <th class="px-3 py-2 text-right">Total Keluar</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-[#F2EFE9]">
                      @for (yr of sp.financial.yearlySchedule; track yr.yearNumber) {
                        <tr>
                          <td class="px-3 py-1.5 font-mono font-semibold text-[#141413]">Thn {{ yr.yearNumber }}</td>
                          <td class="px-3 py-1.5 text-[#57534E]">
                            {{ yr.label }}
                            @if (yr.yearWeight < 1) {
                              <span class="font-mono text-[9.5px] text-[#78716C]"> ({{ yr.yearWeight }} thn)</span>
                            }
                          </td>
                          <td class="px-3 py-1.5 text-right font-mono tabular-nums text-[#44403C]">{{ formatM(yr.recurringGapBeforeAdditionalIdr) }}</td>
                          <td class="px-3 py-1.5 text-right font-mono tabular-nums text-[#1E3A5F]">{{ formatM(yr.approvedAdditionalAppliedIdr) }}</td>
                          <td class="px-3 py-1.5 text-right font-mono font-semibold tabular-nums"
                            [class.text-[#16423C]]="yr.netRecurringGapIdr === 0"
                            [class.text-[#9A3412]]="yr.netRecurringGapIdr > 0"
                          >
                            {{ formatM(yr.netRecurringGapIdr) }}
                          </td>
                          <td class="px-3 py-1.5 text-right font-mono tabular-nums text-[#44403C]">
                            {{ yr.netInitialSettlementGapIdr > 0 ? formatM(yr.netInitialSettlementGapIdr) : '—' }}
                          </td>
                          <td class="px-3 py-1.5 text-right font-mono font-semibold tabular-nums text-[#141413]">
                            {{ formatM(yr.totalOutOfPocketYearIdr) }}
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>

                <div class="mt-5 grid gap-3 md:grid-cols-2">
                  @for (key of criterionKeys; track key) {
                    <div class="rounded-lg border border-[#E2DDD3] p-3.5 text-xs">
                      <div class="flex items-center justify-between gap-2">
                        <span class="font-semibold text-[#141413]">{{ criterionLabels[key] }}</span>
                        <span class="font-mono text-[11px] font-semibold text-[#16423C]">
                          {{ sp.scores[key].toFixed(1) }} · {{ sp.evidence[key].confidence }}
                        </span>
                      </div>
                      <p class="mt-1.5 leading-relaxed text-[#44403C]">{{ sp.evidence[key].justification }}</p>
                      <div class="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#78716C]">
                        <span>Sumber: {{ sp.evidence[key].sourceIds.join(', ') }}</span>
                        <span>{{ sp.evidence[key].quantitative ? 'Kuantitatif' : 'Penilaian Terstruktur' }}</span>
                      </div>
                      @if (sp.evidence[key].unresolved) {
                        <div class="mt-1 font-mono text-[10px] text-[#B45309]">
                          Belum pasti: {{ sp.evidence[key].unresolved }}
                        </div>
                      }
                    </div>
                  }
                </div>

                <div class="mt-4 border-t border-[#F2EFE9] pt-3 text-[11px] text-[#78716C]">
                  <strong class="text-[#44403C]">Catatan perjalanan kondisional (tidak dihitung sebagai kas rutin):</strong>
                  {{ sp.conditionalTravelNote }}
                </div>
              </div>
            }
          }

          <!-- Sensitivity Analysis + Rank Shift Table -->
          <div class="rounded-xl border border-[#E2DDD3] bg-white p-6">
            <h2 class="font-serif-display text-xl font-semibold text-[#141413]">
              Sensitivitas Lintas 4 Preset (Beasiswa Penuh, Kurs 0%, Tambahan Rutin Rp {{ approvedFundingJt() }} jt/thn &amp; Awal Rp {{ approvedOneTimeJt() }} jt)
            </h2>
            <div class="mt-4">
              <app-sensitivity-chart [data]="sensitivityData()" />
            </div>
            <div class="mt-4 overflow-x-auto border-t border-[#F2EFE9] pt-4">
              <table class="w-full min-w-[600px] border-collapse text-left text-xs">
                <thead>
                  <tr class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                    <th class="py-2 pr-3">Preset</th>
                    <th class="py-2 pr-3">#1 Tanpa Filter</th>
                    <th class="py-2 pr-3">#1 Layak Kendala</th>
                    <th class="py-2">Interpretasi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#F2EFE9]">
                  @for (row of sensitivityRows(); track row.id) {
                    <tr class="align-top">
                      <td class="py-2.5 pr-3 font-semibold text-[#141413] whitespace-nowrap">{{ row.label }}</td>
                      <td class="py-2.5 pr-3 font-mono text-[11px] text-[#44403C] whitespace-nowrap">
                        {{ row.topName }} ({{ row.topScore.toFixed(2) }})
                      </td>
                      <td class="py-2.5 pr-3 font-mono text-[11px] font-semibold text-[#16423C] whitespace-nowrap">
                        {{ row.topEligibleName }} ({{ row.topEligibleScore !== null ? row.topEligibleScore.toFixed(2) : '—' }})
                      </td>
                      <td class="py-2.5 text-[#57534E]">{{ row.explanation }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Rubric quick reference -->
          <div class="rounded-xl border border-[#E2DDD3] bg-white p-6">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="font-serif-display text-lg font-semibold text-[#141413]">
                Referensi Rubrik 1–10 (Anti-Arbitrer)
              </h2>
              <button
                type="button"
                (click)="showRubrics.set(!showRubrics())"
                class="rounded-md border border-[#E2DDD3] bg-[#F9F8F5] px-3 py-1.5 font-mono text-[11px] font-medium text-[#141413] cursor-pointer hover:bg-[#F2EFE9]"
              >
                {{ showRubrics() ? 'Tutup Rubrik' : 'Buka Rubrik' }}
              </button>
            </div>
            @if (showRubrics()) {
              <div class="mt-4 grid gap-3 md:grid-cols-2">
                @for (key of criterionKeys; track key) {
                  <div class="rounded-lg bg-[#F9F8F5] p-3 text-[11px]">
                    <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">
                      {{ criterionLabels[key] }}
                    </div>
                    <dl class="mt-1.5 space-y-1">
                      @for (b of rubrics[key]; track b.range) {
                        <div class="flex gap-2">
                          <dt class="w-9 shrink-0 font-mono font-semibold text-[#141413]">{{ b.range }}</dt>
                          <dd class="text-[#44403C]">{{ b.definition }}</dd>
                        </div>
                      }
                    </dl>
                  </div>
                }
              </div>
            }
          </div>
        </section>
      </div>
    </div>
  `,
})
export class Lab {
  protected readonly criterionKeys = CRITERION_KEYS;
  protected readonly criterionLabels = CRITERION_LABELS;
  protected readonly rubrics = SCORING_RUBRICS;
  protected readonly methodology = MODEL_METHODOLOGY_DISCLOSURE;
  protected readonly reserveCap = EMERGENCY_RESERVE_ANNUAL_IDR;
  protected readonly totalCount = PROGRAM_EVALUATIONS.length;

  protected readonly presets: { id: ScenarioPresetId; label: string }[] = [
    { id: 'baseline', label: 'Baseline' },
    { id: 'funding_first', label: 'Funding-First' },
    { id: 'career_first', label: 'Career-First' },
    { id: 'academic_first', label: 'Academic-Fit' },
  ];

  protected readonly scenarios: { id: FundingScenarioId; label: string }[] = [
    { id: 'fully_funded', label: 'Beasiswa Penuh (Terjamin)' },
    { id: 'partially_funded', label: 'Subsidi Parsial (Eksplisit)' },
    { id: 'scholarship_rejected', label: 'Tanpa Beasiswa (Mandiri)' },
  ];

  protected readonly activePreset = signal<ScenarioPresetId | null>('baseline');
  protected readonly weights = signal<WeightVector>({ ...WEIGHT_PRESETS.baseline.weights });
  protected readonly fundingScenario = signal<FundingScenarioId>('fully_funded');
  protected readonly fxShock = signal(0);
  protected readonly approvedFundingJt = signal(0);
  protected readonly approvedOneTimeJt = signal(0);
  protected readonly onlyEligible = signal(false);
  protected readonly selectedProgramId = signal<string>('jp-mext');
  protected readonly showRubrics = signal(false);

  protected readonly normalized = computed(() => normalizeWeights(this.weights()));
  protected readonly approvedFundingIdr = computed(() => this.approvedFundingJt() * 1_000_000);
  protected readonly approvedOneTimeIdr = computed(() => this.approvedOneTimeJt() * 1_000_000);

  protected readonly activePresetDescription = computed(() => {
    const p = this.activePreset();
    return p ? WEIGHT_PRESETS[p].description : 'Bobot kustom pengguna (otomatis dinormalisasi ke 100%).';
  });

  protected readonly allEvaluated = computed(() =>
    evaluatePrograms(
      PROGRAM_EVALUATIONS,
      this.weights(),
      this.fundingScenario(),
      this.fxShock(),
      false,
      this.approvedFundingIdr(),
      this.approvedOneTimeIdr(),
    ),
  );

  protected readonly evaluated = computed(() =>
    evaluatePrograms(
      PROGRAM_EVALUATIONS,
      this.weights(),
      this.fundingScenario(),
      this.fxShock(),
      this.onlyEligible(),
      this.approvedFundingIdr(),
      this.approvedOneTimeIdr(),
    ),
  );

  protected readonly eligibleCount = computed(
    () => this.allEvaluated().filter((item) => item.eligibleForPrimary).length,
  );

  protected readonly topRaw = computed(() => {
    const list = this.evaluated();
    return list.length > 0 ? list[0] : null;
  });

  protected readonly topEligible = computed<EvaluatedProgram | null>(() => {
    const list = this.allEvaluated().filter((item) => item.eligibleForPrimary);
    return list.length > 0 ? list[0] : null;
  });

  protected readonly selectedProgram = computed(() => {
    const id = this.selectedProgramId();
    return this.allEvaluated().find((p) => p.id === id) ?? this.allEvaluated()[0] ?? null;
  });

  protected readonly sensitivityData = computed(() =>
    runSensitivityAnalysis(
      PROGRAM_EVALUATIONS,
      this.approvedFundingIdr(),
      this.approvedOneTimeIdr(),
    ),
  );

  protected readonly sensitivityRows = computed(() => {
    const data = this.sensitivityData();
    return (['baseline', 'funding_first', 'career_first', 'academic_first'] as const).map((id) => ({
      id,
      label: WEIGHT_PRESETS[id].label,
      topName: data[id].topName.split(' — ')[0],
      topScore: data[id].topScore,
      topEligibleName: data[id].topEligibleName.split(' — ')[0],
      topEligibleScore: data[id].topEligibleScore,
      explanation: data[id].explanation,
    }));
  });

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

  protected onAdditionalFundingChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const val = Number(target.value);
    this.approvedFundingJt.set(Number.isFinite(val) ? Math.max(0, val) : 0);
  }

  protected onAdditionalOneTimeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const val = Number(target.value);
    this.approvedOneTimeJt.set(Number.isFinite(val) ? Math.max(0, val) : 0);
  }

  protected toggleHardFilter(): void {
    this.onlyEligible.update((v) => !v);
  }

  protected selectProgram(id: string): void {
    this.selectedProgramId.set(id);
  }

  protected resetLab(): void {
    this.activePreset.set('baseline');
    this.weights.set({ ...WEIGHT_PRESETS.baseline.weights });
    this.fundingScenario.set('fully_funded');
    this.fxShock.set(0);
    this.approvedFundingJt.set(0);
    this.approvedOneTimeJt.set(0);
    this.onlyEligible.set(false);
    this.selectedProgramId.set('jp-mext');
  }

  protected formatM(idr: number): string {
    return formatIdrMillions(idr);
  }
}
