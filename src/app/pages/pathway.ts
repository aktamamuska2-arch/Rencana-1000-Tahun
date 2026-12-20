import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import {
  CONFLICT_AUDIT,
  PROGRAM_EVALUATIONS,
  RESEARCH_ACCESS_DATE,
  ROADMAP_2028,
  SEVEN_DECISION_QUESTIONS,
  STRATEGIC_RECOMMENDATIONS,
  STUDENT_PROFILE_AUDIT,
} from '../data/handbook-data';
import { SHOWROOM_DOCUMENTS } from '../data/showroom-docs';
import {
  CRITERION_KEYS,
  CRITERION_LABELS,
  EMERGENCY_RESERVE_ANNUAL_IDR,
  SCORING_RUBRICS,
  WEIGHT_PRESETS,
  calculateFxStressSeries,
  evaluatePrograms,
  formatIdrExact,
  formatIdrMillions,
  runSensitivityAnalysis,
} from '../lib/decision-model';
import { SensitivityChart, WeightedBarChart } from '../components/svg-charts';

@Component({
  selector: 'app-pathway',
  imports: [RouterLink, MatIconModule, WeightedBarChart, SensitivityChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-6 py-10 md:py-14">
      <!-- Volume Header -->
      <header class="border-b border-[#E2DDD3] pb-10">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <span class="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#16423C]">
            Volume 02 · Keputusan Pribadi · 10 Bab
          </span>
          <div class="flex flex-wrap items-center gap-2">
            <a
              routerLink="/showroom"
              [queryParams]="{ doc: 'vol2' }"
              class="inline-flex items-center gap-2 rounded-md bg-[#16423C] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#10302B] whitespace-nowrap"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]">visibility</mat-icon>
              <span>Lihat PDF Vol. 02</span>
            </a>
            <a
              href="/downloads/02_Optimal_Undergraduate_Pathway_2028.pdf"
              download="02_Optimal_Undergraduate_Pathway_2028.pdf"
              class="inline-flex items-center gap-1.5 rounded-md border border-[#E2DDD3] bg-white px-3 py-2 text-xs font-medium text-[#16423C] transition-colors hover:bg-[#E8F1EF] whitespace-nowrap"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]">download</mat-icon>
              <span>Unduh</span>
            </a>
          </div>
        </div>
        <h1 class="mt-4 font-serif-display text-4xl font-semibold leading-tight tracking-tight text-[#141413] md:text-5xl">
          Optimal Undergraduate Pathway 2028
        </h1>
        <p class="mt-4 max-w-2xl text-base leading-relaxed text-[#57534E]">
          Evaluasi berbasis bukti untuk {{ programCount }} jalur program (memisahkan NUS IUS, AUS 3 thn, &amp; S&amp;T 6 thn)
          dengan jadwal finansial per tahun, pemisahan ketat cadangan darurat Rp 20 jt/thn &amp; tunjangan laptop,
          portofolio riset 9 bagian jujur, serta uji stres kurs +5%/+10%/+15%. Terverifikasi per {{ accessDate }}.
        </p>
      </header>

      <div class="mt-10 grid gap-10 lg:grid-cols-12">
        <!-- Sticky Chapter Navigation -->
        <aside class="lg:col-span-3">
          <nav aria-label="Daftar Bab Volume 02" class="lg:sticky lg:top-24">
            <div class="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
              Daftar Bab
            </div>
            <ul class="flex flex-row gap-4 overflow-x-auto pb-2 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:border-l lg:border-[#E2DDD3] lg:pl-4">
              @for (ch of chapters; track ch.id) {
                <li class="shrink-0">
                  <a
                    [href]="'#' + ch.id"
                    class="block whitespace-nowrap py-1 text-xs font-medium text-[#57534E] transition-colors hover:text-[#16423C]"
                  >
                    <span class="mr-1.5 font-mono text-[10px] text-[#78716C]">{{ ch.num }}</span>
                    <span>{{ ch.title }}</span>
                  </a>
                </li>
              }
            </ul>
          </nav>
        </aside>

        <!-- Main Reading Column -->
        <article class="space-y-16 lg:col-span-9">
          <!-- Bab 01 -->
          <section id="bab-01" class="scroll-mt-24">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 01</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Profil Keputusan &amp; Batas Keras Finansial
            </h2>
            <p class="drop-cap-forest mt-5 text-sm leading-7 text-[#44403C]">
              Strategi pendidikan internasional hanya rasional apabila memisahkan dengan tegas antara
              kendala keras yang tidak boleh dilanggar dan preferensi fleksibel yang dapat ditawar.
              Cadangan darurat keluarga sebesar {{ reserveFormatted }}/tahun adalah penyangga risiko
              (<em>risk buffer</em>) — bukan pendapatan rutin untuk menutupi defisit biaya kuliah atau asrama.
            </p>

            <div class="mt-6 grid gap-6 md:grid-cols-2">
              <div class="rounded-xl border border-[#E2DDD3] bg-white p-6">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9A3412]">
                  Kendala Keras (Non-Negotiable)
                </div>
                <ul class="mt-3 space-y-2 text-sm text-[#44403C]">
                  <li>• WNI lulusan SMA, target masuk tahun 2028.</li>
                  <li>• Wajib berkelanjutan tanpa utang keluarga &amp; tanpa konflik wajib pulang.</li>
                  <li>• Cadangan darurat <strong>{{ reserveFormatted }}/thn</strong> BUKAN dana operasional.</li>
                  <li>• Dilarang mengandalkan kerja paruh waktu sebagai pendapatan tetap.</li>
                </ul>
              </div>
              <div class="rounded-xl border border-[#E2DDD3] bg-white p-6">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#16423C]">
                  Preferensi Strategis (Optimasi)
                </div>
                <ul class="mt-3 space-y-2 text-sm text-[#44403C]">
                  <li>• Prioritas 1: Industrial &amp; Systems Engineering (ISE).</li>
                  <li>• Prioritas 2: Mechanical Engineering (ME / Systems Spec.).</li>
                  <li>• Tujuan utama: kerja profesional langsung setelah lulus S1.</li>
                  <li>• Pengantar Bahasa Inggris menekan risiko IPK namun tidak otomatis bebas defisit.</li>
                </ul>
              </div>
            </div>
          </section>

          <!-- Bab 02: Honest 9-part research portfolio -->
          <section id="bab-02" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 02</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Profil Akademik &amp; Audit Integritas Riset (9 Bagian)
            </h2>
            <p class="mt-4 text-sm leading-7 text-[#44403C]">
              {{ profile.verificationStatus }} Sesuai koreksi integritas <strong>Audit A8</strong>, seluruh
              klaim metodologi kuantitatif/stokastik fiktif telah dihapus. Setiap proyek dipaparkan secara
              jujur dengan memisahkan bukti yang benar-benar ada dari rencana lanjutan yang
              <strong class="text-[#9A3412]">belum dilakukan</strong>.
            </p>

            <div class="mt-6 rounded-xl border border-[#E2DDD3] bg-white p-6">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2EFE9] pb-4">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#16423C]">
                  Profil Akademik &amp; UVP Jujur (Sumber: P02 &amp; P03)
                </div>
                <span class="font-mono text-[10px] text-[#9A3412]">Rapor legalisir &amp; IELTS resmi belum diunggah</span>
              </div>
              <dl class="mt-4 grid gap-4 sm:grid-cols-3 text-xs">
                <div class="rounded-lg bg-[#F9F8F5] p-3.5">
                  <dt class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Informatika</dt>
                  <dd class="mt-1 font-serif-display text-lg font-semibold text-[#141413]">{{ profile.informaticsScore }}</dd>
                </div>
                <div class="rounded-lg bg-[#F9F8F5] p-3.5">
                  <dt class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Matematika &amp; Sains</dt>
                  <dd class="mt-1 font-serif-display text-lg font-semibold text-[#141413]">{{ profile.mathScienceScore }}</dd>
                </div>
                <div class="rounded-lg bg-[#F9F8F5] p-3.5">
                  <dt class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Target IELTS Beasiswa</dt>
                  <dd class="mt-1 text-xs font-medium leading-relaxed text-[#141413]">{{ profile.ieltsTargetCompetitive }}</dd>
                </div>
              </dl>
              <p class="mt-4 rounded-lg border border-[#16423C]/20 bg-[#E8F1EF]/60 p-3.5 text-xs leading-relaxed text-[#1E3A36]">
                <strong class="font-semibold text-[#141413]">Unique Value Proposition:</strong> {{ profile.uvp }}
              </p>
            </div>

            <div class="mt-6 space-y-5">
              @for (rp of profile.researchPortfolios; track rp.id) {
                <article class="rounded-xl border border-[#E2DDD3] bg-white p-6">
                  <div class="flex flex-wrap items-start justify-between gap-2 border-b border-[#F2EFE9] pb-3">
                    <h3 class="font-serif-display text-lg font-semibold text-[#141413]">{{ rp.title }}</h3>
                    <span class="rounded border px-2 py-0.5 font-mono text-[10px] font-semibold"
                      [class.border-[#1E3A5F]/30]="rp.verificationBadge === 'Sebagian Terverifikasi'"
                      [class.bg-[#EBF0F5]]="rp.verificationBadge === 'Sebagian Terverifikasi'"
                      [class.text-[#1E3A5F]]="rp.verificationBadge === 'Sebagian Terverifikasi'"
                      [class.border-[#9A3412]/30]="rp.verificationBadge !== 'Sebagian Terverifikasi'"
                      [class.bg-[#F9ECE7]]="rp.verificationBadge !== 'Sebagian Terverifikasi'"
                      [class.text-[#9A3412]]="rp.verificationBadge !== 'Sebagian Terverifikasi'"
                    >
                      {{ rp.verificationBadge }}
                    </span>
                  </div>
                  <div class="mt-4 grid gap-4 text-xs leading-relaxed md:grid-cols-2">
                    <div>
                      <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">1. Tujuan Asli</div>
                      <p class="mt-1 text-[#44403C]">{{ rp.originalObjective }}</p>
                    </div>
                    <div>
                      <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">2. Pertanyaan Riset</div>
                      <p class="mt-1 text-[#44403C]">{{ rp.researchQuestion }}</p>
                    </div>
                    <div>
                      <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">3. Metodologi Aktual</div>
                      <p class="mt-1 text-[#44403C]">{{ rp.actualMethodology }}</p>
                    </div>
                    <div>
                      <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">4. Data &amp; Bukti Aktual</div>
                      <p class="mt-1 text-[#44403C]">{{ rp.actualDataAndEvidence }}</p>
                    </div>
                    <div>
                      <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">5. Hasil yang Terbukti</div>
                      <p class="mt-1 text-[#44403C]">{{ rp.demonstratedResults }}</p>
                    </div>
                    <div>
                      <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">6. Keterampilan Terbukti</div>
                      <ul class="mt-1 space-y-0.5 text-[#44403C]">
                        @for (sk of rp.skillsDeveloped; track sk) {
                          <li>• {{ sk }}</li>
                        }
                      </ul>
                    </div>
                    <div>
                      <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#16423C]">7. Relevansi IE / ISE</div>
                      <p class="mt-1 text-[#44403C]">{{ rp.ieConnection }}</p>
                    </div>
                    <div>
                      <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">8. Relevansi ME</div>
                      <p class="mt-1 text-[#44403C]">{{ rp.meConnection }}</p>
                    </div>
                  </div>
                  <div class="mt-4 rounded-lg border border-[#B45309]/30 bg-[#F9ECE7]/60 p-3 text-xs text-[#7C2D12]">
                    <strong class="font-mono text-[10px] uppercase tracking-wider">9. Pengembangan Lanjutan (BELUM DILAKUKAN):</strong>
                    <span class="ml-1">{{ rp.prospectiveExtensions }}</span>
                  </div>
                  <p class="mt-2 font-mono text-[10px] text-[#78716C]">{{ rp.sourceNote }}</p>
                </article>
              }
            </div>
          </section>

          <!-- Bab 03: 8 pathways -->
          <section id="bab-03" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 03</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Perbandingan {{ programCount }} Jalur Program Sasaran
            </h2>
            <div class="mt-4 grid gap-3 md:grid-cols-2">
              <div class="rounded-lg border border-[#9A3412]/30 bg-[#F9ECE7] p-4 text-xs leading-relaxed text-[#7C2D12]">
                <strong>Pemisahan NUS IUS vs. AUS vs. S&amp;T (Audit A4 &amp; A15):</strong> Ketiga beasiswa dievaluasi terpisah
                (IUS: asrama S$5.000, 3 thn MOE TG; AUS: S$3.000, 3 thn MOE TG; S&amp;T: <strong>bond 6 thn</strong> + MOE TG).
                Tunjangan laptop S$1.750 dipisahkan dari kas relokasi awal.
              </div>
              <div class="rounded-lg border border-[#9A3412]/30 bg-[#F9ECE7] p-4 text-xs leading-relaxed text-[#7C2D12]">
                <strong>Koreksi Struktural NTU (Audit A2):</strong> NTU tidak memiliki S1 mandiri <em>B.Eng. ISE</em>.
                Jalur rekayasa terdekat adalah <em>B.Eng. Mechanical Engineering</em> (spesialisasi Systems Engineering).
              </div>
            </div>

            <div class="mt-6 overflow-x-auto rounded-xl border border-[#E2DDD3] bg-white">
              <table class="w-full min-w-[820px] border-collapse text-left text-xs">
                <thead>
                  <tr class="border-b border-[#E2DDD3] bg-[#F2EFE9] font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    <th class="px-3.5 py-3">#</th>
                    <th class="px-3.5 py-3">Program &amp; Durasi Riil</th>
                    <th class="px-3.5 py-3">Bond</th>
                    <th class="px-3.5 py-3 text-right">Skor</th>
                    <th class="px-3.5 py-3 text-right">Rutin/thn</th>
                    <th class="px-3.5 py-3 text-right">Awal (1×)</th>
                    <th class="px-3.5 py-3">Status &amp; Keyakinan</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E2DDD3]">
                  @for (item of baselineRanked(); track item.id) {
                    <tr class="align-top">
                      <td class="px-3.5 py-3 font-mono font-semibold text-[#78716C] tabular-nums">{{ item.rank }}</td>
                      <td class="px-3.5 py-3">
                        <div class="font-semibold text-[#141413]">{{ item.university }} · {{ item.country }}</div>
                        <div class="text-[#57534E]">{{ item.program }}</div>
                        <div class="mt-0.5 font-mono text-[10px] text-[#78716C]">{{ item.financial.totalYears }} thn total ({{ item.duration.durationNote }})</div>
                      </td>
                      <td class="px-3.5 py-3 whitespace-nowrap font-mono text-[11px] font-semibold"
                        [class.text-[#9A3412]]="item.bondYears >= 6"
                        [class.text-[#44403C]]="item.bondYears > 0 && item.bondYears < 6"
                        [class.text-[#16423C]]="item.bondYears === 0"
                      >
                        {{ item.bondYears }} thn
                        @if (item.requiresWrittenConfirmation) {
                          <div class="text-[9px] font-normal text-[#B45309]">Konfirmasi*</div>
                        }
                      </td>
                      <td class="px-3.5 py-3 text-right font-mono font-semibold text-[#141413] tabular-nums">{{ item.weightedScore.toFixed(2) }}</td>
                      <td class="px-3.5 py-3 text-right font-mono tabular-nums"
                        [class.text-[#16423C]]="item.financial.annualGapIdr === 0"
                        [class.text-[#B45309]]="item.financial.annualGapIdr > 0 && item.financial.statusTier === 'Conditional'"
                        [class.text-[#9A3412]]="item.financial.statusTier === 'Not Financially Viable'"
                      >
                        {{ formatM(item.financial.annualGapIdr) }}
                      </td>
                      <td class="px-3.5 py-3 text-right font-mono text-[#44403C] tabular-nums">
                        {{ formatM(item.financial.initialSettlementGapIdr) }}
                      </td>
                      <td class="px-3.5 py-3">
                        <div class="font-mono text-[10px] font-semibold"
                          [class.text-[#16423C]]="item.eligibleForPrimary"
                          [class.text-[#9A3412]]="!item.eligibleForPrimary"
                        >
                          {{ item.financial.statusLabel }}
                        </div>
                        <div class="mt-0.5 font-mono text-[9.5px] text-[#78716C]">
                          Keyakinan: {{ item.confidenceSummary.overall }} · {{ item.eligibleForPrimary ? 'Layak Primer' : 'Belum Layak' }}
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>

          <!-- Bab 04 -->
          <section id="bab-04" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 04</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Strategi Portofolio Beasiswa Berlapis
            </h2>
            <div class="mt-6 grid gap-5 md:grid-cols-3">
              <div class="rounded-xl border border-[#16423C]/40 bg-[#E8F1EF]/60 p-5">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#16423C]">Lapis 1 · Utama (Rp 0 Rutin)</div>
                <h3 class="mt-2 font-serif-display text-lg font-semibold text-[#141413]">MEXT Gakubu (5 Thn · FY2029)</h3>
                <p class="mt-2 text-xs leading-relaxed text-[#44403C]">
                  Satu-satunya jalur dengan defisit operasional rutin Rp 0/thn dan 0 tahun bond. Tetap membutuhkan dana awal
                  satu kali ±Rp 10,2 jt di luar tiket resmi (tidak boleh diambil dari cadangan darurat).
                </p>
              </div>
              <div class="rounded-xl border border-[#1E3A5F]/35 bg-[#EBF0F5]/60 p-5">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">Lapis 2 · Sekunder (Bersyarat)</div>
                <h3 class="mt-2 font-serif-display text-lg font-semibold text-[#141413]">NUS IUS / AUS / S&amp;T &amp; NCKU</h3>
                <p class="mt-2 text-xs leading-relaxed text-[#44403C]">
                  NUS IUS menyisakan celah rutin terkecil SG (±Rp 7,1 jt/thn) dibanding S&amp;T (±Rp 23,5 jt, bond 6 thn) dan
                  AUS (±Rp 35,4 jt); ketiganya masih butuh biaya awal ±Rp 36,1–43,9 jt. NCKU defisit ±Rp 17,6 jt/thn + awal ±Rp 16,7 jt.
                </p>
              </div>
              <div class="rounded-xl border border-[#9A3412]/30 bg-[#F9ECE7]/60 p-5">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9A3412]">Lapis 3 · Ditolak Tanpa Sponsor</div>
                <h3 class="mt-2 font-serif-display text-lg font-semibold text-[#141413]">KAIST, BME &amp; KIT</h3>
                <p class="mt-2 text-xs leading-relaxed text-[#44403C]">
                  KAIST (±Rp 46,4 jt/thn), BME 3,5 thn (±Rp 125,1 jt/thn; SH hanya parsial), dan KIT (STK ±Rp 278,7 jt; B.Sc. ±Rp 337,7 jt/thn)
                  tidak layak tanpa sponsor eksternal terdokumentasi.
                </p>
              </div>
            </div>
          </section>

          <!-- Bab 05: Multi-point FX Stress Test (+5/+10/+15%) -->
          <section id="bab-05" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 05</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Uji Stres Kurs (+5% / +10% / +15%) &amp; Total Durasi Riil
            </h2>
            <p class="mt-3 text-sm text-[#57534E]">
              Kumulatif dihitung memakai <strong>durasi aktual masing-masing program</strong> (MEXT 5 thn, BME 3,5 thn,
              KIT 4 thn, lainnya 4 thn) ditambah celah biaya kedatangan satu kali — bukan perkalian seragam ×4.
            </p>
            <div class="mt-6 overflow-x-auto rounded-xl border border-[#E2DDD3] bg-white">
              <table class="w-full min-w-[780px] border-collapse text-left text-xs tabular-nums">
                <thead>
                  <tr class="border-b border-[#E2DDD3] bg-[#F2EFE9] font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    <th class="px-3.5 py-3">Program (Durasi)</th>
                    <th class="px-3.5 py-3 text-right">0% / thn</th>
                    <th class="px-3.5 py-3 text-right">+5% / thn</th>
                    <th class="px-3.5 py-3 text-right">+10% / thn</th>
                    <th class="px-3.5 py-3 text-right">+15% / thn</th>
                    <th class="px-3.5 py-3 text-right">Total Durasi (+10%)</th>
                    <th class="px-3.5 py-3">Status (+10%)</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E2DDD3]">
                  @for (row of stressRows(); track row.id) {
                    <tr>
                      <td class="px-3.5 py-3 font-semibold text-[#141413]">
                        {{ row.university }}
                        <span class="ml-1 font-mono text-[10px] font-normal text-[#78716C]">({{ row.totalYears }} thn)</span>
                      </td>
                      <td class="px-3.5 py-3 text-right text-[#44403C]">{{ formatM(row.gap0) }}</td>
                      <td class="px-3.5 py-3 text-right text-[#44403C]">{{ formatM(row.gap5) }}</td>
                      <td class="px-3.5 py-3 text-right font-semibold text-[#141413]">{{ formatM(row.gap10) }}</td>
                      <td class="px-3.5 py-3 text-right text-[#44403C]">{{ formatM(row.gap15) }}</td>
                      <td class="px-3.5 py-3 text-right text-[#57534E]">{{ formatM(row.cumTotal10) }}</td>
                      <td class="px-3.5 py-3 font-mono text-[10px] font-semibold"
                        [class.text-[#16423C]]="row.tier10 === 'Sustainable'"
                        [class.text-[#B45309]]="row.tier10 === 'Conditional'"
                        [class.text-[#9A3412]]="row.tier10 === 'Not Financially Viable'"
                      >
                        {{ row.tier10 === 'Conditional' ? 'BERSYARAT' : (row.tier10 === 'Sustainable' ? 'AMAN' : 'TIDAK LAYAK') }}
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>

          <!-- Bab 06 -->
          <section id="bab-06" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 06</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Realitas Karier &amp; Hambatan Visa Pasca-Lulus
            </h2>
            <p class="mt-4 text-sm leading-7 text-[#44403C]">
              Isu paling sensitif bagi jalur Singapura adalah kenaikan ambang gaji kualifikasi
              <strong>Employment Pass (EP)</strong> bagi usia ≤23 tahun menjadi
              <strong>S$6.000/bulan mulai 1 Januari 2027</strong> (keuangan: S$6.600), sementara median gaji kotor
              lulusan baru NUS ISE berada di ~S$5.000 (P75 S$5.600) dan NTU ME di ~S$4.500. Bond 3 tahun (MOE TG)
              atau 6 tahun (NUS S&amp;T) <strong>tidak menjamin pekerjaan</strong>; mahasiswa wajib membangun
              pengalaman magang MNC dan keterampilan kuantitatif sejak Tahun ke-2.
            </p>
          </section>

          <!-- Bab 07: Weighted Matrix, Rubrics & Sensitivity -->
          <section id="bab-07" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 07</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Rubrik Penilaian, Skor Terbobot &amp; Analisis Sensitivitas
            </h2>
            <div class="mt-6 rounded-xl border border-[#E2DDD3] bg-white p-6">
              <div class="mb-3 font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                Peringkat Skor Baseline (Skala 1–10 · Hijau = Layak Primer #1 · Merah Karat = Defisit / Gagal Kendala)
              </div>
              <app-weighted-bar-chart [programs]="baselineRanked()" />
            </div>
            <div class="mt-6 rounded-xl border border-[#E2DDD3] bg-white p-6">
              <div class="mb-3 font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                Stabilitas Peringkat di Empat Skenario Bobot Berbeda (Termasuk NUS AUS vs S&amp;T Terpisah)
              </div>
              <app-sensitivity-chart [data]="sensitivityData()" />
              <div class="mt-4 grid gap-3 border-t border-[#F2EFE9] pt-4 text-xs sm:grid-cols-2">
                @for (preset of sensitivityRows(); track preset.id) {
                  <div class="rounded-lg bg-[#F9F8F5] p-3">
                    <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#16423C]">{{ preset.label }}</div>
                    <div class="mt-1 text-[#141413]">
                      <strong>#1 Tanpa Filter:</strong> {{ preset.topName }} ({{ preset.topScore.toFixed(2) }})
                    </div>
                    <div class="text-[#16423C]">
                      <strong>#1 Layak Primer:</strong> {{ preset.topEligibleName }} ({{ preset.topEligibleScore !== null ? preset.topEligibleScore.toFixed(2) : '—' }})
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- Scoring Rubrics -->
            <div class="mt-6 rounded-xl border border-[#E2DDD3] bg-white p-6">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="font-serif-display text-lg font-semibold text-[#141413]">
                  Rubrik Penilaian 8 Kriteria (Skala 1–10)
                </h3>
                <button
                  type="button"
                  (click)="showRubrics.set(!showRubrics())"
                  class="rounded-md border border-[#E2DDD3] bg-[#F9F8F5] px-3 py-1.5 font-mono text-[11px] font-medium text-[#141413] cursor-pointer hover:bg-[#F2EFE9]"
                >
                  {{ showRubrics() ? 'Sembunyikan Rubrik' : 'Tampilkan Semua Rubrik' }}
                </button>
              </div>
              @if (showRubrics()) {
                <div class="mt-4 grid gap-4 md:grid-cols-2">
                  @for (key of criterionKeys; track key) {
                    <div class="rounded-lg border border-[#E2DDD3] bg-[#F9F8F5] p-4">
                      <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">
                        {{ criterionLabels[key] }}
                      </div>
                      <dl class="mt-2 space-y-1.5 text-[11px] leading-relaxed">
                        @for (band of rubrics[key]; track band.range) {
                          <div class="flex gap-2">
                            <dt class="w-10 shrink-0 font-mono font-semibold text-[#141413]">{{ band.range }}</dt>
                            <dd class="text-[#44403C]">{{ band.definition }}</dd>
                          </div>
                        }
                      </dl>
                    </div>
                  }
                </div>
              }
            </div>

            <div class="mt-4 text-right">
              <a routerLink="/lab" class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16423C] underline underline-offset-4">
                <span>Uji bobot, dana tambahan &amp; bukti per kriteria di Decision Lab</span>
                <mat-icon class="!h-4 !w-4 !text-[16px]">arrow_forward</mat-icon>
              </a>
            </div>
          </section>

          <!-- Bab 08: Strategic Recommendations from Single Source -->
          <section id="bab-08" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 08</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Rekomendasi Strategis Resmi (Setelah Audit)
            </h2>
            <div class="mt-6 grid gap-6 md:grid-cols-2">
              @for (rec of recommendations; track rec.tier) {
                <article class="rounded-xl border p-6"
                  [class.border-[#16423C]/40]="rec.tier === 'Primary'"
                  [class.bg-[#E8F1EF]]="rec.tier === 'Primary'"
                  [class.border-[#1E3A5F]/40]="rec.tier === 'Secondary'"
                  [class.bg-[#EBF0F5]]="rec.tier === 'Secondary'"
                  [class.border-[#E2DDD3]]="rec.tier === 'Contingency'"
                  [class.bg-white]="rec.tier === 'Contingency'"
                  [class.border-[#9A3412]/40]="rec.tier === 'Rejected'"
                  [class.bg-[#F9ECE7]]="rec.tier === 'Rejected'"
                >
                  <div class="font-mono text-[10px] font-semibold uppercase tracking-wider"
                    [class.text-[#16423C]]="rec.tier === 'Primary'"
                    [class.text-[#1E3A5F]]="rec.tier === 'Secondary'"
                    [class.text-[#57534E]]="rec.tier === 'Contingency'"
                    [class.text-[#9A3412]]="rec.tier === 'Rejected'"
                  >
                    {{ rec.badge }}
                  </div>
                  <h3 class="mt-2 font-serif-display text-xl font-semibold text-[#141413]">{{ rec.title }}</h3>
                  <p class="mt-1 font-mono text-[11px] text-[#57534E]">{{ rec.subtitle }}</p>
                  <p class="mt-3 text-sm leading-relaxed text-[#44403C]">{{ rec.rationale }}</p>
                  <p class="mt-3 text-xs leading-relaxed text-[#44403C]">
                    <strong class="text-[#141413]">Syarat:</strong> {{ rec.conditions }}
                  </p>
                  <p class="mt-2 text-xs leading-relaxed text-[#57534E]">
                    <strong class="text-[#141413]">Risiko &amp; Mitigasi:</strong> {{ rec.keyRiskAndMitigation }}
                  </p>
                </article>
              }
            </div>
          </section>

          <!-- Bab 09: Blueprint -->
          <section id="bab-09" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 09</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Cetak Biru Eksekusi Pribadi (2026–2028)
            </h2>
            <div class="mt-6 space-y-4">
              @for (item of roadmap; track item.period) {
                <div class="rounded-lg border border-[#E2DDD3] bg-white p-5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-serif-display text-lg font-semibold text-[#141413]">{{ item.phase }}</span>
                    <span class="font-mono text-xs font-semibold text-[#16423C]">{{ item.period }}</span>
                  </div>
                  <p class="mt-2 text-xs text-[#78716C]">Prasyarat: {{ item.dependency }}</p>
                  <ul class="mt-3 space-y-1 text-sm text-[#44403C]">
                    @for (a of item.actions; track a) {
                      <li>• {{ a }}</li>
                    }
                  </ul>
                </div>
              }
            </div>
            <div class="mt-8 grid gap-6 md:grid-cols-2">
              <div class="rounded-xl border border-[#1E3A5F]/30 bg-white p-6">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">
                  Playbook Taktis NUS · ABA &amp; Wawancara (P02 + Koreksi A4/A8)
                </div>
                <ul class="mt-3 space-y-2.5 text-xs leading-relaxed text-[#44403C]">
                  @for (tip of profile.nusPlaybook; track $index) {
                    <li class="flex gap-2">
                      <span class="shrink-0 font-mono font-semibold text-[#1E3A5F]">0{{ $index + 1 }}</span>
                      <span>{{ tip }}</span>
                    </li>
                  }
                </ul>
              </div>
              <div class="rounded-xl border border-[#16423C]/30 bg-white p-6">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#16423C]">
                  Playbook Taktis NTU · 2-Portal &amp; Referee (P03 + Koreksi A2/A8)
                </div>
                <ul class="mt-3 space-y-2.5 text-xs leading-relaxed text-[#44403C]">
                  @for (tip of profile.ntuPlaybook; track $index) {
                    <li class="flex gap-2">
                      <span class="shrink-0 font-mono font-semibold text-[#16423C]">0{{ $index + 1 }}</span>
                      <span>{{ tip }}</span>
                    </li>
                  }
                </ul>
              </div>
            </div>
          </section>

          <!-- Bab 10: Interactive 7-Question Checklist -->
          <section id="bab-10" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 10</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Kerangka 7 Pertanyaan Keputusan Akhir
            </h2>
            <p class="mt-3 text-sm text-[#57534E]">
              Klik setiap pertanyaan untuk membaca jawaban berbasis bukti dan menandai kesiapan Anda sebelum menerima tawaran akhir.
            </p>

            <div class="mt-6 divide-y divide-[#E2DDD3] rounded-xl border border-[#E2DDD3] bg-white">
              @for (item of questions; track item.q; let i = $index) {
                <div class="p-5">
                  <button
                    type="button"
                    (click)="toggleQuestion(i)"
                    class="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                    [attr.aria-expanded]="openQuestionIndex() === i"
                  >
                    <span class="font-serif-display text-lg font-semibold text-[#141413]">{{ item.q }}</span>
                    <mat-icon class="!h-5 !w-5 !text-[20px] shrink-0 text-[#16423C]">
                      {{ openQuestionIndex() === i ? 'expand_less' : 'expand_more' }}
                    </mat-icon>
                  </button>
                  @if (openQuestionIndex() === i) {
                    <p class="mt-3 text-sm leading-relaxed text-[#44403C]">
                      {{ item.a }}
                    </p>
                  }
                </div>
              }
            </div>

            <div class="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#16423C]/30 bg-[#E8F1EF] p-6">
              <div>
                <div class="font-serif-display text-xl font-semibold text-[#141413]">
                  Unduh Edisi Lengkap Volume 02
                </div>
                <p class="mt-1 text-xs text-[#44403C]">
                  {{ vol2Meta.pages }} halaman A4 · {{ vol2Meta.sizeLabel }} · Termasuk rubrik 8 kriteria, uji stres +5/+10/+15%, dan register audit A1–A{{ auditCount }}.
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <a
                  routerLink="/showroom"
                  [queryParams]="{ doc: 'vol2' }"
                  class="inline-flex items-center gap-2 rounded-md bg-[#16423C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#10302B]"
                >
                  <mat-icon class="!h-4 !w-4 !text-[18px]">visibility</mat-icon>
                  <span>Buka di Showroom</span>
                </a>
                <a
                  href="/downloads/02_Optimal_Undergraduate_Pathway_2028.pdf"
                  download="02_Optimal_Undergraduate_Pathway_2028.pdf"
                  class="inline-flex items-center gap-2 rounded-md border border-[#16423C]/35 bg-white px-4 py-2.5 text-sm font-medium text-[#16423C] transition-colors hover:bg-[#E8F1EF]"
                >
                  <mat-icon class="!h-4 !w-4 !text-[18px]">download</mat-icon>
                  <span>Unduh PDF</span>
                </a>
              </div>
            </div>
          </section>
        </article>
      </div>
    </div>
  `,
})
export class Pathway {
  protected readonly accessDate = RESEARCH_ACCESS_DATE;
  protected readonly reserveFormatted = formatIdrExact(EMERGENCY_RESERVE_ANNUAL_IDR);
  protected readonly roadmap = ROADMAP_2028;
  protected readonly questions = SEVEN_DECISION_QUESTIONS;
  protected readonly profile = STUDENT_PROFILE_AUDIT;
  protected readonly recommendations = STRATEGIC_RECOMMENDATIONS;
  protected readonly programCount = PROGRAM_EVALUATIONS.length;
  protected readonly auditCount = CONFLICT_AUDIT.length;
  protected readonly criterionKeys = CRITERION_KEYS;
  protected readonly criterionLabels = CRITERION_LABELS;
  protected readonly rubrics = SCORING_RUBRICS;
  protected readonly vol2Meta = SHOWROOM_DOCUMENTS.find((d) => d.id === 'vol2')!;

  protected readonly openQuestionIndex = signal<number | null>(0);
  protected readonly showRubrics = signal(false);

  protected readonly chapters = [
    { id: 'bab-01', num: '01', title: 'Profil Keputusan' },
    { id: 'bab-02', num: '02', title: 'Riset Jujur' },
    { id: 'bab-03', num: '03', title: '9 Jalur' },
    { id: 'bab-04', num: '04', title: 'Beasiswa' },
    { id: 'bab-05', num: '05', title: 'Uji Stres Kurs' },
    { id: 'bab-06', num: '06', title: 'Karier & Visa' },
    { id: 'bab-07', num: '07', title: 'Rubrik & Sens.' },
    { id: 'bab-08', num: '08', title: 'Rekomendasi' },
    { id: 'bab-09', num: '09', title: 'Blueprint' },
    { id: 'bab-10', num: '10', title: '7 Pertanyaan' },
  ];

  protected readonly baselineRanked = computed(() =>
    evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'fully_funded', 0, false),
  );

  protected readonly stressRows = computed(() =>
    this.baselineRanked().map((item) => {
      const series = calculateFxStressSeries(item, 'fully_funded', EMERGENCY_RESERVE_ANNUAL_IDR, 0, 0);
      return {
        id: item.id,
        university: item.university,
        totalYears: item.financial.totalYears,
        gap0: series[0].annualGapIdr,
        gap5: series[1].annualGapIdr,
        gap10: series[2].annualGapIdr,
        gap15: series[3].annualGapIdr,
        cumTotal10: series[2].cumulativeTotalGapIdr,
        tier10: series[2].statusTier,
      };
    }),
  );

  protected readonly sensitivityData = computed(() => runSensitivityAnalysis(PROGRAM_EVALUATIONS));

  protected readonly sensitivityRows = computed(() => {
    const data = this.sensitivityData();
    return (['baseline', 'funding_first', 'career_first', 'academic_first'] as const).map((id) => ({
      id,
      label: WEIGHT_PRESETS[id].label,
      topName: data[id].topName.split(' — ')[0],
      topScore: data[id].topScore,
      topEligibleName: data[id].topEligibleName.split(' — ')[0],
      topEligibleScore: data[id].topEligibleScore,
    }));
  });

  protected toggleQuestion(idx: number): void {
    this.openQuestionIndex.update((curr) => (curr === idx ? null : idx));
  }

  protected formatM(idr: number): string {
    return formatIdrMillions(idr);
  }
}
