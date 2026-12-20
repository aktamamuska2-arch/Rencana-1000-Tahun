import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import {
  COUNTRIES,
  DISCIPLINE_MATRIX,
  FX_RATES,
  PROGRAM_EVALUATIONS,
  RESEARCH_ACCESS_DATE,
  RISK_REGISTER,
  ROADMAP_2028,
  SCHOLARSHIPS,
  STUDENT_PROFILE_AUDIT,
} from '../data/handbook-data';
import {
  type FundingScenarioId,
  WEIGHT_PRESETS,
  evaluatePrograms,
} from '../lib/decision-model';
import {
  FinancialGapChart,
  RiskHeatmap,
  ScholarshipChart,
} from '../components/svg-charts';

@Component({
  selector: 'app-landscape',
  imports: [RouterLink, MatIconModule, ScholarshipChart, FinancialGapChart, RiskHeatmap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-6 py-10 md:py-14">
      <!-- Volume Header -->
      <header class="border-b border-[#E2DDD3] pb-10">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <span class="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E3A5F]">
            Volume 01 · Referensi Makro · 10 Bab
          </span>
          <div class="flex flex-wrap items-center gap-2">
            <a
              routerLink="/showroom"
              [queryParams]="{ doc: 'vol1' }"
              class="inline-flex items-center gap-2 rounded-md bg-[#1E3A5F] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#162C49] whitespace-nowrap"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]">visibility</mat-icon>
              <span>Lihat PDF Vol. 01</span>
            </a>
            <a
              href="/downloads/01_International_Study_Landscape_2028.pdf"
              download="01_International_Study_Landscape_2028.pdf"
              class="inline-flex items-center gap-1.5 rounded-md border border-[#E2DDD3] bg-white px-3 py-2 text-xs font-medium text-[#1E3A5F] transition-colors hover:bg-[#EBF0F5] whitespace-nowrap"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]">download</mat-icon>
              <span>Unduh</span>
            </a>
          </div>
        </div>
        <h1 class="mt-4 font-serif-display text-4xl font-semibold leading-tight tracking-tight text-[#141413] md:text-5xl">
          International Study Landscape 2028
        </h1>
        <p class="mt-4 max-w-2xl text-base leading-relaxed text-[#57534E]">
          Peta komparatif menyeluruh pendidikan sarjana rekayasa lintas enam negara tujuan utama,
          beserta skema beasiswa, realitas biaya hidup, imigrasi kerja, dan risiko struktural.
          Seluruh data terverifikasi per {{ accessDate }}.
        </p>
      </header>

      <div class="mt-10 grid gap-10 lg:grid-cols-12">
        <!-- Sticky Chapter Navigation -->
        <aside class="lg:col-span-3">
          <nav aria-label="Daftar Bab Volume 01" class="lg:sticky lg:top-24">
            <div class="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
              Daftar Bab
            </div>
            <ul class="flex flex-row gap-4 overflow-x-auto pb-2 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:border-l lg:border-[#E2DDD3] lg:pl-4">
              @for (ch of chapters; track ch.id) {
                <li class="shrink-0">
                  <a
                    [href]="'#' + ch.id"
                    class="block whitespace-nowrap py-1 text-xs font-medium text-[#57534E] transition-colors hover:text-[#1E3A5F]"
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
          <!-- Chapter 01 -->
          <section id="bab-01" class="scroll-mt-24">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1E3A5F]">Bab 01</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Arsitektur Jalur Studi ke Karier Internasional
            </h2>
            <p class="drop-cap mt-5 text-sm leading-7 text-[#44403C]">
              Perencanaan studi sarjana luar negeri bagi lulusan SMA Indonesia tidak berhenti pada
              penerimaan universitas. Keberhasilan sebenarnya ditentukan oleh kesinambungan lima
              tahap: kesiapan akademik dan bahasa, pengamanan beasiswa penuh tanpa celah operasional
              berbahaya, ketahanan IPK saat kuliah, konversi menuju izin tinggal pencari kerja,
              serta pemenuhan syarat visa kerja profesional di negara tujuan.
            </p>

            <div class="mt-8 overflow-x-auto rounded-xl border border-[#E2DDD3] bg-white p-6">
              <div class="mb-4 font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                Diagram 1.1 · Rantai Lima Tahap Studi ke Karier Global
              </div>
              <svg viewBox="0 0 760 120" class="w-full min-w-[600px]" xmlns="http://www.w3.org/2000/svg">
                @for (stage of pathwayStages; track stage.num; let i = $index) {
                  <g [attr.transform]="'translate(' + (i * 154) + ', 10)'">
                    <rect
                      width="138"
                      height="96"
                      rx="6"
                      [attr.fill]="i === 4 ? '#16423C' : i === 2 ? '#1E3A5F' : '#F9F8F5'"
                      [attr.stroke]="i === 2 || i === 4 ? 'none' : '#C9C1B2'"
                    />
                    <text
                      x="12"
                      y="24"
                      font-family="IBM Plex Mono, monospace"
                      font-size="10"
                      font-weight="600"
                      [attr.fill]="i === 2 || i === 4 ? '#E2DDD3' : '#78716C'"
                    >
                      TAHAP {{ stage.num }}
                    </text>
                    <text
                      x="12"
                      y="46"
                      font-family="Plus Jakarta Sans, sans-serif"
                      font-size="11.5"
                      font-weight="700"
                      [attr.fill]="i === 2 || i === 4 ? '#FFFFFF' : '#141413'"
                    >
                      {{ stage.title }}
                    </text>
                    <text
                      x="12"
                      y="66"
                      font-family="Plus Jakarta Sans, sans-serif"
                      font-size="9.5"
                      [attr.fill]="i === 2 || i === 4 ? '#E2E8F0' : '#57534E'"
                    >
                      {{ stage.line1 }}
                    </text>
                    <text
                      x="12"
                      y="80"
                      font-family="Plus Jakarta Sans, sans-serif"
                      font-size="9.5"
                      [attr.fill]="i === 2 || i === 4 ? '#E2E8F0' : '#57534E'"
                    >
                      {{ stage.line2 }}
                    </text>
                    @if (i < 4) {
                      <path d="M140 48 L151 48 M147 43 L152 48 L147 53" fill="none" stroke="#78716C" stroke-width="1.5" />
                    }
                  </g>
                }
              </svg>
            </div>
          </section>

          <!-- Chapter 02 -->
          <section id="bab-02" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1E3A5F]">Bab 02</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Mechanical Engineering vs. Industrial &amp; Systems Engineering
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-[#57534E]">
              Keduanya adalah fondasi industri manufaktur modern, tetapi memiliki penekanan
              matematika, perangkat komputasi, dan jalur penyerapan kerja yang sangat berbeda.
            </p>

            <div class="mt-6 overflow-x-auto rounded-xl border border-[#E2DDD3] bg-white">
              <table class="w-full min-w-[620px] border-collapse text-left text-sm">
                <thead>
                  <tr class="border-b border-[#E2DDD3] bg-[#F2EFE9]">
                    <th class="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">Dimensi</th>
                    <th class="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1E3A5F]">Mechanical Engineering</th>
                    <th class="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#16423C]">Industrial &amp; Systems Eng.</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E2DDD3]">
                  @for (row of disciplineMatrix; track row.dimension) {
                    <tr class="align-top">
                      <td class="px-4 py-3.5 font-semibold text-[#141413]">{{ row.dimension }}</td>
                      <td class="px-4 py-3.5 leading-relaxed text-[#44403C]">{{ row.mechanical }}</td>
                      <td class="px-4 py-3.5 leading-relaxed text-[#44403C]">{{ row.industrial }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>

          <!-- Chapter 03: Interactive 6-Country Dossier -->
          <section id="bab-03" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1E3A5F]">Bab 03</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Profil Enam Negara Tujuan
            </h2>
            <p class="mt-3 text-sm text-[#57534E]">
              Pilih negara untuk meninjau ekosistem akademik, bahasa, biaya, aturan kerja paruh waktu, dan jalur izin tinggal.
            </p>

            <!-- Underline Country Tabs -->
            <div class="mt-6 flex gap-5 overflow-x-auto border-b border-[#E2DDD3]" role="tablist" aria-label="Pilih Negara">
              @for (c of countries; track c.id) {
                <button
                  type="button"
                  role="tab"
                  [attr.aria-selected]="selectedCountryId() === c.id"
                  (click)="selectedCountryId.set(c.id)"
                  class="shrink-0 whitespace-nowrap border-b-2 pb-3 text-sm font-semibold transition-colors cursor-pointer"
                  [class.border-[#1E3A5F]]="selectedCountryId() === c.id"
                  [class.text-[#1E3A5F]]="selectedCountryId() === c.id"
                  [class.border-transparent]="selectedCountryId() !== c.id"
                  [class.text-[#78716C]]="selectedCountryId() !== c.id"
                >
                  <span class="mr-1.5 font-mono text-[11px]">{{ c.flagCode }}</span>
                  {{ c.name }}
                </button>
              }
            </div>

            @let country = activeCountry();
            <div class="mt-6 rounded-xl border border-[#E2DDD3] bg-white p-6 md:p-8">
              <div class="flex flex-wrap items-start justify-between gap-4 border-b border-[#F2EFE9] pb-5">
                <div>
                  <div class="font-mono text-[11px] uppercase tracking-wider text-[#78716C]">
                    {{ country.region }} · Mata uang {{ country.currency }} · Kurs acuan Rp {{ country.fxToIdr }}
                  </div>
                  <h3 class="mt-1 font-serif-display text-2xl font-semibold text-[#141413]">
                    {{ country.name }}
                  </h3>
                  <p class="mt-2 max-w-2xl text-sm font-medium text-[#1E3A5F]">{{ country.headline }}</p>
                </div>
                <div class="font-mono text-[11px] text-[#78716C]">
                  Sitasi: {{ country.citationIds.join(', ') }}
                </div>
              </div>

              <div class="mt-6 grid gap-6 md:grid-cols-2">
                <div class="space-y-4 text-sm">
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Ekosistem &amp; Universitas Utama</div>
                    <p class="mt-1 leading-relaxed text-[#44403C]">{{ country.educationEcosystem }}</p>
                    <p class="mt-1 font-medium text-[#141413]">{{ country.recommendedPrograms.join(' · ') }}</p>
                  </div>
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Bahasa Studi &amp; Bahasa Kerja</div>
                    <p class="mt-1 leading-relaxed text-[#44403C]"><strong class="text-[#141413]">Kuliah:</strong> {{ country.teachingLanguage }}</p>
                    <p class="mt-1 leading-relaxed text-[#44403C]"><strong class="text-[#141413]">Karier:</strong> {{ country.jobLanguage }}</p>
                  </div>
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Beasiswa &amp; Biaya Tahunan</div>
                    <p class="mt-1 leading-relaxed text-[#44403C]">{{ country.scholarshipSummary }}</p>
                    <p class="mt-1 font-mono text-xs text-[#141413] tabular-nums">{{ country.tuitionRangeAnnual }}</p>
                  </div>
                </div>

                <div class="space-y-4 text-sm">
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Biaya Hidup &amp; Hak Kerja Mahasiswa</div>
                    <p class="mt-1 leading-relaxed text-[#44403C]">{{ country.livingCostMonthly }}</p>
                    <p class="mt-1 leading-relaxed text-[#44403C]">{{ country.partTimeRule }}</p>
                  </div>
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Izin Tinggal &amp; Jalur Visa Kerja</div>
                    <p class="mt-1 leading-relaxed text-[#44403C]"><strong class="text-[#141413]">Pasca-lulus:</strong> {{ country.postStudyPermit }}</p>
                    <p class="mt-1 leading-relaxed text-[#44403C]"><strong class="text-[#141413]">Visa kerja:</strong> {{ country.workPermitPath }}</p>
                  </div>
                  <div>
                    <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Industri &amp; Keamanan</div>
                    <p class="mt-1 leading-relaxed text-[#44403C]">{{ country.industrialEcosystem }}</p>
                    <p class="mt-1 leading-relaxed text-[#44403C]">{{ country.safetyEnvironment }}</p>
                  </div>
                </div>
              </div>

              <div class="mt-6 grid gap-6 border-t border-[#E2DDD3] pt-5 md:grid-cols-2">
                <div>
                  <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#16423C]">Keunggulan Struktural</div>
                  <ul class="mt-2 space-y-1.5 text-sm text-[#44403C]">
                    @for (adv of country.advantages; track $index) {
                      <li class="flex gap-2">
                        <span class="text-[#16423C]">+</span>
                        <span>{{ adv }}</span>
                      </li>
                    }
                  </ul>
                </div>
                <div>
                  <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9A3412]">Keterbatasan Utama</div>
                  <ul class="mt-2 space-y-1.5 text-sm text-[#44403C]">
                    @for (dis of country.disadvantages; track $index) {
                      <li class="flex gap-2">
                        <span class="text-[#9A3412]">–</span>
                        <span>{{ dis }}</span>
                      </li>
                    }
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <!-- Chapter 04: Scholarships -->
          <section id="bab-04" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1E3A5F]">Bab 04</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Arsitektur Beasiswa &amp; Cakupan Riil
            </h2>
            <p class="mt-3 text-sm text-[#57534E]">
              Perbandingan persentase cakupan uang kuliah, biaya hidup, dan hunian dari {{ scholarships.length }} skema beasiswa
              (termasuk perbandingan BIM &amp; Beasiswa Garuda S1 dari <code>umum.pdf</code>).
              Label "fully funded" sering menyembunyikan celah asrama, biaya perjalanan, atau klausul wajib pulang.
            </p>
            <div class="mt-4 rounded-lg border border-[#9A3412]/30 bg-[#F9ECE7] p-4 text-xs leading-relaxed text-[#7C2D12]">
              <strong>Peringatan Konflik Yuridis (Audit A9 · P01):</strong> Beasiswa pemerintah Indonesia
              (<em>BIM</em> &amp; <em>Beasiswa Garuda S1</em>) mewajibkan penerimanya kembali ke Indonesia pasca-lulus,
              sehingga berbenturan secara hukum dengan target langsung bekerja penuh waktu di negara tujuan setelah S1.
            </div>

            <div class="mt-6 rounded-xl border border-[#E2DDD3] bg-white p-6">
              <app-scholarship-chart [items]="scholarships" />
            </div>

            <div class="mt-6 overflow-x-auto rounded-xl border border-[#E2DDD3] bg-white">
              <table class="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr class="border-b border-[#E2DDD3] bg-[#F2EFE9] font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    <th class="px-4 py-3">Skema</th>
                    <th class="px-4 py-3">Negara</th>
                    <th class="px-4 py-3">Ikatan Dinas</th>
                    <th class="px-4 py-3">Syarat IPK</th>
                    <th class="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E2DDD3]">
                  @for (s of scholarships; track s.id) {
                    <tr class="align-top">
                      <td class="px-4 py-3">
                        <div class="font-semibold text-[#141413]">{{ s.name }}</div>
                        <div class="mt-0.5 text-[#57534E]">{{ s.benefitSummary }}</div>
                      </td>
                      <td class="px-4 py-3 whitespace-nowrap text-[#44403C]">{{ s.country }}</td>
                      <td class="px-4 py-3 text-[#44403C]">{{ s.bond }}</td>
                      <td class="px-4 py-3 text-[#44403C]">{{ s.gpaRenewal }}</td>
                      <td class="px-4 py-3 whitespace-nowrap font-mono text-[10px] font-semibold"
                        [class.text-[#16423C]]="s.status === 'Target Utama'"
                        [class.text-[#1E3A5F]]="s.status === 'Target Sekunder'"
                        [class.text-[#9A3412]]="s.status === 'Tidak Layak Mandiri' || s.status === 'Alternatif Bersyarat' || s.status === 'Konflik Tujuan (Wajib Pulang)'"
                      >
                        {{ s.status }}
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>

          <!-- Chapter 05: Financial Reality -->
          <section id="bab-05" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1E3A5F]">Bab 05</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Realitas Finansial &amp; Simulasi Celah Biaya
            </h2>
            <p class="mt-3 text-sm text-[#57534E]">
              Cadangan darurat keluarga sebesar <strong class="text-[#141413]">Rp 20.000.000/tahun</strong>
              diperlakukan sebagai batas keras risiko, bukan dana operasional rutin. Ganti skenario untuk melihat
              dampak kegagalan beasiswa.
            </p>

            <div class="mt-5 flex flex-wrap gap-2">
              @for (sc of fundingScenarios; track sc.id) {
                <button
                  type="button"
                  (click)="fundingScenario.set(sc.id)"
                  class="rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                  [class.border-[#1E3A5F]]="fundingScenario() === sc.id"
                  [class.bg-[#1E3A5F]]="fundingScenario() === sc.id"
                  [class.text-white]="fundingScenario() === sc.id"
                  [class.border-[#E2DDD3]]="fundingScenario() !== sc.id"
                  [class.bg-white]="fundingScenario() !== sc.id"
                  [class.text-[#44403C]]="fundingScenario() !== sc.id"
                >
                  {{ sc.label }}
                </button>
              }
            </div>

            <div class="mt-5 rounded-xl border border-[#E2DDD3] bg-white p-6">
              <app-financial-gap-chart [programs]="scenarioPrograms()" />
            </div>

            <div class="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] text-[#57534E] tabular-nums">
              @for (fx of fxEntries; track fx.key) {
                <span>{{ fx.label }}</span>
              }
            </div>
          </section>

          <!-- Chapter 06: Post-Study Immigration -->
          <section id="bab-06" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1E3A5F]">Bab 06</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Izin Kerja &amp; Imigrasi Pasca-Lulus
            </h2>
            <p class="mt-3 text-sm text-[#57534E]">
              Status lulusan dari universitas top tidak pernah otomatis menjamin izin kerja atau residensi permanen.
            </p>
            <div class="mt-6 overflow-x-auto rounded-xl border border-[#E2DDD3] bg-white">
              <table class="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead>
                  <tr class="border-b border-[#E2DDD3] bg-[#F2EFE9] font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    <th class="px-4 py-3">Negara</th>
                    <th class="px-4 py-3">Izin Cari Kerja</th>
                    <th class="px-4 py-3">Jalur Visa Kerja Utama</th>
                    <th class="px-4 py-3">Bahasa Kerja</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E2DDD3]">
                  @for (c of countries; track c.id) {
                    <tr class="align-top">
                      <td class="px-4 py-3 font-semibold text-[#141413]">{{ c.name }}</td>
                      <td class="px-4 py-3 text-[#44403C]">{{ c.postStudyPermit }}</td>
                      <td class="px-4 py-3 text-[#44403C]">{{ c.workPermitPath }}</td>
                      <td class="px-4 py-3 text-[#44403C]">{{ c.jobLanguage }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <div class="mt-5 rounded-xl border border-[#E2DDD3] bg-[#F9F8F5] p-4">
              <div class="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">
                Lembaga Akreditasi Rekayasa Lintas Negara (Sumber: P01 &amp; C05)
              </div>
              <div class="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                @for (acc of accreditationCodes; track acc.country) {
                  <div class="rounded-md border border-[#E2DDD3] bg-white px-3 py-2 text-xs">
                    <span class="font-semibold text-[#141413]">{{ acc.country }}</span>
                    <span class="mx-1.5 text-[#C9C1B2]">·</span>
                    <span class="font-mono text-[11px] text-[#57534E]">{{ acc.body }}</span>
                  </div>
                }
              </div>
            </div>
          </section>

          <!-- Chapter 07: 10-Dimension Comparative Matrix -->
          <section id="bab-07" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1E3A5F]">Bab 07</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Matriks Evaluasi Negara (10 Dimensi)
            </h2>
            <div class="mt-6 overflow-x-auto rounded-xl border border-[#E2DDD3] bg-white">
              <table class="w-full min-w-[700px] border-collapse text-left text-xs tabular-nums">
                <thead>
                  <tr class="border-b border-[#E2DDD3] bg-[#F2EFE9] font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    <th class="px-4 py-3">Negara</th>
                    <th class="px-2 py-3 text-right">Beas.</th>
                    <th class="px-2 py-3 text-right">Fin.</th>
                    <th class="px-2 py-3 text-right">Akad.</th>
                    <th class="px-2 py-3 text-right">Kur.</th>
                    <th class="px-2 py-3 text-right">Kerja</th>
                    <th class="px-2 py-3 text-right">Imig.</th>
                    <th class="px-2 py-3 text-right">Bhs.</th>
                    <th class="px-2 py-3 text-right">Ind.</th>
                    <th class="px-2 py-3 text-right">Aman</th>
                    <th class="px-4 py-3 text-right">Mob.</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E2DDD3]">
                  @for (c of countries; track c.id) {
                    <tr>
                      <td class="px-4 py-3 font-semibold text-[#141413]">{{ c.name }}</td>
                      <td class="px-2 py-3 text-right">{{ c.scores.scholarship.toFixed(1) }}</td>
                      <td class="px-2 py-3 text-right">{{ c.scores.financial.toFixed(1) }}</td>
                      <td class="px-2 py-3 text-right">{{ c.scores.academic.toFixed(1) }}</td>
                      <td class="px-2 py-3 text-right">{{ c.scores.curriculum.toFixed(1) }}</td>
                      <td class="px-2 py-3 text-right">{{ c.scores.employment.toFixed(1) }}</td>
                      <td class="px-2 py-3 text-right">{{ c.scores.immigration.toFixed(1) }}</td>
                      <td class="px-2 py-3 text-right">{{ c.scores.language.toFixed(1) }}</td>
                      <td class="px-2 py-3 text-right">{{ c.scores.industry.toFixed(1) }}</td>
                      <td class="px-2 py-3 text-right">{{ c.scores.safety.toFixed(1) }}</td>
                      <td class="px-4 py-3 text-right">{{ c.scores.mobility.toFixed(1) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>

          <!-- Chapter 08: Risk Register -->
          <section id="bab-08" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1E3A5F]">Bab 08</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Register Risiko &amp; Peta Panas Probabilitas-Dampak
            </h2>
            <div class="mt-6 rounded-xl border border-[#E2DDD3] bg-white p-6">
              <app-risk-heatmap [risks]="risks" />
            </div>
            <div class="mt-6 divide-y divide-[#E2DDD3] rounded-xl border border-[#E2DDD3] bg-white">
              @for (r of risks; track r.id) {
                <div class="grid gap-2 p-4 md:grid-cols-12 md:gap-4">
                  <div class="font-mono text-xs font-semibold text-[#9A3412] md:col-span-2">
                    {{ r.id }} · P{{ r.probability }}×I{{ r.impact }}
                  </div>
                  <div class="md:col-span-5">
                    <div class="text-sm font-semibold text-[#141413]">{{ r.risk }}</div>
                    <div class="mt-0.5 font-mono text-[10px] text-[#78716C]">Dampak: {{ r.affected }}</div>
                  </div>
                  <div class="text-xs leading-relaxed text-[#44403C] md:col-span-5">
                    <strong class="text-[#141413]">Mitigasi:</strong> {{ r.mitigation }}
                  </div>
                </div>
              }
            </div>
          </section>

          <!-- Chapter 09: 2028 Roadmap -->
          <section id="bab-09" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1E3A5F]">Bab 09</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Peta Jalan Persiapan Angkatan 2028
            </h2>
            <div class="mt-6 divide-y divide-[#E2DDD3] border-y border-[#E2DDD3]">
              @for (step of roadmap; track step.period) {
                <div class="grid gap-4 py-6 md:grid-cols-12">
                  <div class="md:col-span-3">
                    <div class="font-mono text-xs font-semibold text-[#1E3A5F]">{{ step.period }}</div>
                    <div class="mt-1 text-sm font-semibold text-[#141413]">{{ step.phase }}</div>
                  </div>
                  <div class="md:col-span-9">
                    <ul class="space-y-1.5 text-sm leading-relaxed text-[#44403C]">
                      @for (act of step.actions; track act) {
                        <li class="flex gap-2">
                          <span class="text-[#1E3A5F]">•</span>
                          <span>{{ act }}</span>
                        </li>
                      }
                    </ul>
                    <p class="mt-2 font-mono text-[11px] text-[#78716C]">
                      Catatan: {{ step.conditionalNote }}
                    </p>
                  </div>
                </div>
              }
            </div>
          </section>

          <!-- Chapter 10: Summary & Download -->
          <section id="bab-10" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1E3A5F]">Bab 10</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Kesimpulan Strategis &amp; Edisi Cetak
            </h2>
            <p class="mt-4 text-sm leading-7 text-[#44403C]">
              Secara makro, tidak ada satu negara yang sempurna di semua dimensi: Singapura
              memimpin kecocokan ISE berbahasa Inggris tetapi menuntut beasiswa kompetitif dan
              kewaspadaan atas EP S$6.000 (2027); Jepang MEXT menawarkan kestabilan finansial
              paling aman tanpa ikatan dinas; Taiwan unggul dalam izin kerja terbuka 1+1 tahun;
              sementara Jerman paling kuat untuk imigrasi jangka panjang tetapi gagal kendala
              finansial S1 bagi lulusan SMA Indonesia.
            </p>
            <div class="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E3A5F]/30 bg-[#EBF0F5] p-6">
              <div>
                <div class="font-serif-display text-xl font-semibold text-[#141413]">
                  Unduh Edisi Lengkap Volume 01
                </div>
                <p class="mt-1 text-xs text-[#44403C]">
                  19 halaman A4 · Dilengkapi diagram SVG, tabel lengkap, dan daftar 25 sumber (22 web resmi + 3 dokumen awal).
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <a
                  routerLink="/showroom"
                  [queryParams]="{ doc: 'vol1' }"
                  class="inline-flex items-center gap-2 rounded-md bg-[#1E3A5F] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#162C49]"
                >
                  <mat-icon class="!h-4 !w-4 !text-[18px]">visibility</mat-icon>
                  <span>Buka di Showroom</span>
                </a>
                <a
                  href="/downloads/01_International_Study_Landscape_2028.pdf"
                  download="01_International_Study_Landscape_2028.pdf"
                  class="inline-flex items-center gap-2 rounded-md border border-[#1E3A5F]/35 bg-white px-4 py-2.5 text-sm font-medium text-[#1E3A5F] transition-colors hover:bg-[#EBF0F5]"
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
export class Landscape {
  protected readonly accessDate = RESEARCH_ACCESS_DATE;
  protected readonly countries = COUNTRIES;
  protected readonly disciplineMatrix = DISCIPLINE_MATRIX;
  protected readonly scholarships = SCHOLARSHIPS;
  protected readonly risks = RISK_REGISTER;
  protected readonly roadmap = ROADMAP_2028;
  protected readonly accreditationCodes = STUDENT_PROFILE_AUDIT.accreditationCodes;

  protected readonly selectedCountryId = signal('sg');
  protected readonly fundingScenario = signal<FundingScenarioId>('fully_funded');

  protected readonly chapters = [
    { id: 'bab-01', num: '01', title: 'Jalur Studi' },
    { id: 'bab-02', num: '02', title: 'ME vs ISE' },
    { id: 'bab-03', num: '03', title: '6 Negara' },
    { id: 'bab-04', num: '04', title: 'Beasiswa' },
    { id: 'bab-05', num: '05', title: 'Biaya Riil' },
    { id: 'bab-06', num: '06', title: 'Imigrasi' },
    { id: 'bab-07', num: '07', title: 'Matriks 10D' },
    { id: 'bab-08', num: '08', title: 'Risiko' },
    { id: 'bab-09', num: '09', title: 'Roadmap 2028' },
    { id: 'bab-10', num: '10', title: 'Kesimpulan' },
  ];

  protected readonly pathwayStages = [
    { num: '01', title: 'Kesiapan SMA', line1: 'Rapor, IELTS 6.5+', line2: 'Proyek Data/ISE' },
    { num: '02', title: 'Seleksi & Dana', line1: 'Beasiswa Penuh', line2: 'Audit Kontrak' },
    { num: '03', title: 'Studi S1', line1: '4–5 Thn, IPK Aman', line2: 'Magang Industri' },
    { num: '04', title: 'Transisi Kerja', line1: 'LTVP / D-10 / ARC', line2: 'Rekrutmen Lokal' },
    { num: '05', title: 'Karier Global', line1: 'EP / E-7 / Blue Card', line2: 'Mobilitas Lintas' },
  ];

  protected readonly fundingScenarios: { id: FundingScenarioId; label: string }[] = [
    { id: 'fully_funded', label: 'Beasiswa Penuh' },
    { id: 'partially_funded', label: 'Subsidi Parsial' },
    { id: 'scholarship_rejected', label: 'Tanpa Beasiswa' },
  ];

  protected readonly fxEntries = Object.entries(FX_RATES).map(([key, val]) => ({
    key,
    label: val.label,
  }));

  protected readonly activeCountry = computed(
    () => this.countries.find((c) => c.id === this.selectedCountryId()) ?? this.countries[0],
  );

  protected readonly scenarioPrograms = computed(() =>
    evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, this.fundingScenario(), 0, false),
  );
}
