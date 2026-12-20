import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import {
  CITATIONS,
  CONFLICT_AUDIT,
  COUNTRIES,
  PROGRAM_EVALUATIONS,
  RESEARCH_ACCESS_DATE,
  SCHOLARSHIPS,
  STRATEGIC_RECOMMENDATIONS,
} from '../data/handbook-data';
import { SHOWROOM_DOCUMENTS } from '../data/showroom-docs';
import {
  WEIGHT_PRESETS,
  evaluatePrograms,
  formatIdrMillions,
} from '../lib/decision-model';

@Component({
  selector: 'app-overview',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-6 py-12 md:py-16">
      <!-- Editorial Masthead -->
      <section class="border-b border-[#E2DDD3] pb-12">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#78716C]">
          <span>Publikasi Keputusan S1 · Angkatan 2028</span>
          <span>·</span>
          <span>Diakses {{ accessDate }}</span>
          <span>·</span>
          <span>Buffer Darurat Rp 20 jt/thn (Bukan Pendapatan)</span>
        </div>

        <h1 class="mt-6 max-w-4xl font-serif-display text-4xl font-semibold leading-[1.08] tracking-[-0.02em] text-[#141413] md:text-6xl">
          International Undergraduate Study &amp; Career Decision Handbook 2028
        </h1>

        <p class="mt-6 max-w-2xl text-base leading-relaxed text-[#57534E] md:text-lg">
          Dua publikasi riset independen untuk siswa SMA Indonesia yang menargetkan studi
          <strong class="font-semibold text-[#141413]">Industrial &amp; Systems Engineering</strong>
          (sekunder: <strong class="font-semibold text-[#141413]">Mechanical Engineering</strong>)
          dengan pemisahan tegas antara ikatan dinas beasiswa, biaya hunian riil, dan dana darurat keluarga.
        </p>

        <div class="mt-8 flex flex-wrap items-center gap-4">
          <a
            routerLink="/lab"
            class="inline-flex items-center gap-2 rounded-md bg-[#141413] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#292524]"
          >
            <mat-icon class="!h-4 !w-4 !text-[18px]">tune</mat-icon>
            <span>Buka Decision Lab</span>
          </a>
          <a
            routerLink="/showroom"
            class="inline-flex items-center gap-2 rounded-md border border-[#16423C]/40 bg-[#E8F1EF] px-5 py-2.5 text-sm font-medium text-[#16423C] transition-colors hover:bg-[#DCEAE6]"
          >
            <mat-icon class="!h-4 !w-4 !text-[18px]">auto_stories</mat-icon>
            <span>PDF Showroom</span>
          </a>
          <a
            routerLink="/evidence"
            class="inline-flex items-center gap-2 rounded-md border border-[#C9C1B2] bg-white px-5 py-2.5 text-sm font-medium text-[#141413] transition-colors hover:bg-[#F2EFE9]"
          >
            <mat-icon class="!h-4 !w-4 !text-[18px]">fact_check</mat-icon>
            <span>Audit Sumber &amp; Koreksi ({{ auditCount }})</span>
          </a>
        </div>
      </section>

      <!-- Dual-Volume Archival Folio Grid -->
      <section class="py-12 md:py-16" aria-labelledby="volumes-heading">
        <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#78716C]">
              Dua Publikasi A4 · Swiss Editorial PDF
            </p>
            <h2 id="volumes-heading" class="mt-1 font-serif-display text-3xl font-semibold tracking-tight text-[#141413]">
              Unduh Buku Pegangan Lengkap
            </h2>
          </div>
          <p class="max-w-sm text-sm text-[#57534E]">
            Kedua volume dirender ulang langsung dari data sumber yang sama dengan aplikasi web ini.
          </p>
        </div>

        <div class="grid gap-8 md:grid-cols-2">
          <!-- Volume 01 Card -->
          <article class="group flex flex-col justify-between rounded-xl border border-[#E2DDD3] bg-white p-8 transition-colors hover:border-[#1E3A5F]">
            <div>
              <div class="flex items-center justify-between gap-4 border-b border-[#E2DDD3] pb-4">
                <span class="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#1E3A5F]">
                  Volume 01 · Referensi Makro
                </span>
                <span class="font-mono text-[11px] text-[#78716C] tabular-nums">{{ vol1Meta.pages }} hlm · {{ vol1Meta.sizeLabel }}</span>
              </div>

              <h3 class="mt-6 font-serif-display text-2xl font-semibold leading-snug text-[#141413]">
                International Study Landscape 2028
              </h3>
              <p class="mt-3 text-sm leading-relaxed text-[#57534E]">
                Peta jalan 10 bab mencakup perbandingan ME vs ISE, profil lengkap 6 negara, audit
                {{ scholarshipCount }} skema beasiswa (bond, restriksi ganda, tanpa jaminan kerja),
                matriks 7 mekanisme imigrasi, dan register risiko.
              </p>

              <dl class="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#F2EFE9] pt-5 font-mono text-[11px] text-[#57534E]">
                <div><dt class="inline text-[#78716C]">Bab 01–03:</dt> <dd class="inline">Jalur &amp; 6 Negara</dd></div>
                <div><dt class="inline text-[#78716C]">Bab 04–06:</dt> <dd class="inline">Beasiswa &amp; 7 Visa</dd></div>
                <div><dt class="inline text-[#78716C]">Bab 07–08:</dt> <dd class="inline">Matriks &amp; Risiko</dd></div>
                <div><dt class="inline text-[#78716C]">Bab 09–10:</dt> <dd class="inline">Roadmap &amp; {{ citationCount }} Sumber</dd></div>
              </dl>
            </div>

            <div class="mt-8 flex flex-wrap items-center gap-3">
              <a
                routerLink="/showroom"
                [queryParams]="{ doc: 'vol1' }"
                class="inline-flex items-center gap-2 rounded-md bg-[#1E3A5F] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#162C49]"
              >
                <mat-icon class="!h-4 !w-4 !text-[18px]">visibility</mat-icon>
                <span>Lihat di Showroom</span>
              </a>
              <a
                routerLink="/landscape"
                class="inline-flex items-center gap-1.5 rounded-md border border-[#E2DDD3] bg-[#F9F8F5] px-4 py-2.5 text-sm font-medium text-[#1E3A5F] transition-colors hover:bg-[#EBF0F5]"
              >
                <span>Baca Web</span>
                <mat-icon class="!h-4 !w-4 !text-[16px]">arrow_forward</mat-icon>
              </a>
              <a
                href="/downloads/01_International_Study_Landscape_2028.pdf"
                download="01_International_Study_Landscape_2028.pdf"
                class="inline-flex items-center gap-1 px-2 py-2 text-xs font-medium text-[#78716C] hover:text-[#1E3A5F]"
              >
                <mat-icon class="!h-4 !w-4 !text-[16px]">download</mat-icon>
                <span>Unduh</span>
              </a>
            </div>
          </article>

          <!-- Volume 02 Card -->
          <article class="group flex flex-col justify-between rounded-xl border border-[#E2DDD3] bg-white p-8 transition-colors hover:border-[#16423C]">
            <div>
              <div class="flex items-center justify-between gap-4 border-b border-[#E2DDD3] pb-4">
                <span class="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#16423C]">
                  Volume 02 · Keputusan Pribadi
                </span>
                <span class="font-mono text-[11px] text-[#78716C] tabular-nums">{{ vol2Meta.pages }} hlm · {{ vol2Meta.sizeLabel }}</span>
              </div>

              <h3 class="mt-6 font-serif-display text-2xl font-semibold leading-snug text-[#141413]">
                Optimal Undergraduate Pathway 2028
              </h3>
              <p class="mt-3 text-sm leading-relaxed text-[#57534E]">
                Evaluasi {{ programCount }} jalur program (memisahkan NUS IUS, AUS 3 thn, &amp; S&amp;T 6 thn),
                portofolio riset 9 bagian tanpa klaim fiktif, jadwal finansial per tahun, uji stres kurs (+5%/+10%/+15%),
                rubrik skor 8 kriteria, dan audit A1–A{{ auditCount }}.
              </p>

              <dl class="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#F2EFE9] pt-5 font-mono text-[11px] text-[#57534E]">
                <div><dt class="inline text-[#78716C]">Bab 01–03:</dt> <dd class="inline">Profil &amp; {{ programCount }} Jalur</dd></div>
                <div><dt class="inline text-[#78716C]">Bab 04–06:</dt> <dd class="inline">Uji Kurs &amp; Karier</dd></div>
                <div><dt class="inline text-[#78716C]">Bab 07–08:</dt> <dd class="inline">Rubrik &amp; Strategi</dd></div>
                <div><dt class="inline text-[#78716C]">Bab 09–10:</dt> <dd class="inline">Blueprint &amp; Audit</dd></div>
              </dl>
            </div>

            <div class="mt-8 flex flex-wrap items-center gap-3">
              <a
                routerLink="/showroom"
                [queryParams]="{ doc: 'vol2' }"
                class="inline-flex items-center gap-2 rounded-md bg-[#16423C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#10302B]"
              >
                <mat-icon class="!h-4 !w-4 !text-[18px]">visibility</mat-icon>
                <span>Lihat di Showroom</span>
              </a>
              <a
                routerLink="/pathway"
                class="inline-flex items-center gap-1.5 rounded-md border border-[#E2DDD3] bg-[#F9F8F5] px-4 py-2.5 text-sm font-medium text-[#16423C] transition-colors hover:bg-[#E8F1EF]"
              >
                <span>Baca Web</span>
                <mat-icon class="!h-4 !w-4 !text-[16px]">arrow_forward</mat-icon>
              </a>
              <a
                href="/downloads/02_Optimal_Undergraduate_Pathway_2028.pdf"
                download="02_Optimal_Undergraduate_Pathway_2028.pdf"
                class="inline-flex items-center gap-1 px-2 py-2 text-xs font-medium text-[#78716C] hover:text-[#16423C]"
              >
                <mat-icon class="!h-4 !w-4 !text-[16px]">download</mat-icon>
                <span>Unduh</span>
              </a>
            </div>
          </article>
        </div>
      </section>

      <!-- 4-Column Metric Strip -->
      <section class="grid grid-cols-2 border-y border-[#E2DDD3] md:grid-cols-4" aria-label="Cakupan Riset">
        <div class="py-7 pr-6 md:border-r md:border-[#E2DDD3]">
          <div class="font-serif-display text-4xl font-semibold text-[#141413] tabular-nums">{{ countryCount }}</div>
          <div class="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#78716C]">Negara Tujuan</div>
        </div>
        <div class="py-7 md:border-r md:border-[#E2DDD3] md:px-6">
          <div class="font-serif-display text-4xl font-semibold text-[#141413] tabular-nums">{{ programCount }}</div>
          <div class="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#78716C]">Jalur Program</div>
          <div class="mt-0.5 font-mono text-[10px] text-[#78716C]">NUS IUS / AUS / S&amp;T terpisah</div>
        </div>
        <div class="border-t border-[#E2DDD3] py-7 pr-6 md:border-t-0 md:border-r md:px-6">
          <div class="font-serif-display text-4xl font-semibold text-[#141413] tabular-nums">{{ scholarshipCount }}</div>
          <div class="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#78716C]">Skema Beasiswa</div>
        </div>
        <div class="border-t border-[#E2DDD3] py-7 md:border-t-0 md:pl-6">
          <div class="font-serif-display text-4xl font-semibold text-[#141413] tabular-nums">{{ citationCount }}</div>
          <div class="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#78716C]">Sumber Tercatat</div>
          <div class="mt-0.5 font-mono text-[10px] text-[#78716C]">{{ officialCount }} web resmi + {{ studentDocCount }} dok. awal</div>
        </div>
      </section>

      <!-- Live Strategic Snapshot -->
      <section class="py-12 md:py-16">
        <div class="grid gap-10 lg:grid-cols-12">
          <div class="lg:col-span-5">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">
              Ringkasan Model Baseline (Setelah Audit)
            </p>
            <h2 class="mt-2 font-serif-display text-3xl font-semibold leading-tight text-[#141413]">
              Belum ada jalur nol defisit total tanpa dana awal khusus
            </h2>
            <p class="mt-4 text-sm leading-relaxed text-[#57534E]">
              Setelah melarang cadangan darurat Rp 20 jt/thn menutupi celah biaya dan memisahkan tunjangan laptop
              S$1.750 dari kas relokasi, <strong class="text-[#141413]">Jepang MEXT Gakubu</strong> menjadi satu-satunya
              jalur dengan defisit rutin <strong class="text-[#141413]">Rp 0/thn</strong> — namun tetap membutuhkan dana
              awal satu kali ±Rp 10,2 jt. Seluruh jalur NUS masih menyisakan biaya awal ±Rp 36,1–43,9 jt.
            </p>
            <a
              routerLink="/lab"
              class="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#16423C] underline underline-offset-4 hover:text-[#10302B]"
            >
              <span>Simulasikan dana tambahan, bobot &amp; uji kurs</span>
              <mat-icon class="!h-4 !w-4 !text-[16px]">arrow_forward</mat-icon>
            </a>
          </div>

          <div class="divide-y divide-[#E2DDD3] border-y border-[#E2DDD3] lg:col-span-7">
            @for (item of topRanked(); track item.id) {
              <div class="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span class="font-mono text-xs font-semibold text-[#78716C] tabular-nums">#{{ item.rank }}</span>
                    <span class="font-serif-display text-xl font-semibold text-[#141413]">{{ item.university }}</span>
                    <span class="text-xs text-[#78716C]">· {{ item.country }} · {{ item.financial.totalYears }} thn · {{ item.bondYears }} thn bond</span>
                  </div>
                  <p class="mt-1 pl-7 text-sm text-[#57534E]">{{ item.program }}</p>
                  <div class="mt-1 pl-7 font-mono text-[10px]"
                    [class.text-[#16423C]]="item.eligibleForPrimary"
                    [class.text-[#9A3412]]="!item.eligibleForPrimary"
                  >
                    {{ item.financial.statusLabel }} · Keyakinan bukti: {{ item.confidenceSummary.overall }}
                  </div>
                </div>
                <div class="flex items-center justify-between gap-6 pl-7 sm:justify-end sm:pl-0">
                  <div class="text-left sm:text-right">
                    <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Celah rutin/thn</div>
                    <div
                      class="font-mono text-xs font-semibold tabular-nums"
                      [class.text-[#16423C]]="item.financial.annualGapIdr === 0"
                      [class.text-[#B45309]]="item.financial.annualGapIdr > 0 && item.financial.statusTier === 'Conditional'"
                      [class.text-[#9A3412]]="item.financial.statusTier === 'Not Financially Viable'"
                    >
                      {{ formatGap(item.financial.annualGapIdr) }}
                    </div>
                  </div>
                  <div class="text-right">
                    <div class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Skor</div>
                    <div class="font-mono text-lg font-semibold text-[#141413] tabular-nums">
                      {{ item.weightedScore.toFixed(2) }}
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Strategic Tier Strip -->
      <section class="border-t border-[#E2DDD3] py-12">
        <div class="mb-6">
          <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1E3A5F]">
            Hierarki Keputusan Setelah Audit
          </p>
          <h2 class="mt-1 font-serif-display text-2xl font-semibold text-[#141413]">
            Primary · Secondary · Contingency · Rejected
          </h2>
        </div>
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          @for (rec of recommendations; track rec.tier) {
            <article class="rounded-lg border p-5"
              [class.border-[#16423C]/40]="rec.tier === 'Primary'"
              [class.bg-[#E8F1EF]]="rec.tier === 'Primary'"
              [class.border-[#1E3A5F]/35]="rec.tier === 'Secondary'"
              [class.bg-[#EBF0F5]]="rec.tier === 'Secondary'"
              [class.border-[#E2DDD3]]="rec.tier === 'Contingency'"
              [class.bg-white]="rec.tier === 'Contingency'"
              [class.border-[#9A3412]/35]="rec.tier === 'Rejected'"
              [class.bg-[#F9ECE7]]="rec.tier === 'Rejected'"
            >
              <div class="font-mono text-[10px] font-semibold uppercase tracking-wider"
                [class.text-[#16423C]]="rec.tier === 'Primary'"
                [class.text-[#1E3A5F]]="rec.tier === 'Secondary'"
                [class.text-[#57534E]]="rec.tier === 'Contingency'"
                [class.text-[#9A3412]]="rec.tier === 'Rejected'"
              >
                {{ rec.tier }}
              </div>
              <h3 class="mt-2 font-serif-display text-base font-semibold leading-snug text-[#141413]">
                {{ rec.title }}
              </h3>
              <p class="mt-2 text-xs leading-relaxed text-[#44403C]">{{ rec.subtitle }}</p>
            </article>
          }
        </div>
      </section>

      <!-- Critical Audit Highlights -->
      <section class="border-t border-[#E2DDD3] pt-12">
        <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9A3412]">
              Transparansi &amp; Koreksi P0
            </p>
            <h2 class="mt-1 font-serif-display text-2xl font-semibold text-[#141413]">
              Koreksi kritis yang mengubah rekomendasi
            </h2>
          </div>
          <a
            routerLink="/evidence"
            class="inline-flex items-center gap-1.5 text-sm font-medium text-[#141413] underline underline-offset-4 hover:text-[#9A3412]"
          >
            <span>Lihat {{ auditCount }} item audit (A1–A{{ auditCount }})</span>
            <mat-icon class="!h-4 !w-4 !text-[16px]">arrow_forward</mat-icon>
          </a>
        </div>

        <div class="grid gap-6 md:grid-cols-3">
          @for (row of highlights(); track row.id) {
            <article class="rounded-lg border border-[#9A3412]/30 bg-[#FFFFFF] p-6">
              <div class="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A3412]">
                {{ row.id }} · {{ row.status }}
              </div>
              <h3 class="mt-2 font-serif-display text-lg font-semibold text-[#141413]">
                {{ row.topic }}
              </h3>
              <p class="mt-3 text-sm leading-relaxed text-[#57534E]">
                {{ row.verifiedFinding }}
              </p>
            </article>
          }
        </div>
      </section>
    </div>
  `,
})
export class Overview {
  protected readonly accessDate = RESEARCH_ACCESS_DATE;
  protected readonly countryCount = COUNTRIES.length;
  protected readonly programCount = PROGRAM_EVALUATIONS.length;
  protected readonly scholarshipCount = SCHOLARSHIPS.length;
  protected readonly citationCount = CITATIONS.length;
  protected readonly officialCount = CITATIONS.filter((c) => c.tier !== 'Dokumen Awal Siswa').length;
  protected readonly studentDocCount = CITATIONS.filter((c) => c.tier === 'Dokumen Awal Siswa').length;
  protected readonly auditCount = CONFLICT_AUDIT.length;
  protected readonly recommendations = STRATEGIC_RECOMMENDATIONS;

  protected readonly vol1Meta = SHOWROOM_DOCUMENTS.find((d) => d.id === 'vol1')!;
  protected readonly vol2Meta = SHOWROOM_DOCUMENTS.find((d) => d.id === 'vol2')!;

  protected readonly topRanked = computed(() =>
    evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'fully_funded', 0, false).slice(0, 4),
  );

  protected readonly highlights = computed(() => {
    const prominent = CONFLICT_AUDIT.filter((r) => r.prominent);
    return prominent.length >= 3 ? prominent.slice(0, 3) : CONFLICT_AUDIT.slice(0, 3);
  });

  protected formatGap(value: number): string {
    return formatIdrMillions(value);
  }
}
