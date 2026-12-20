import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import {
  CITATIONS,
  CONFLICT_AUDIT,
  type ConflictStatus,
  RESEARCH_ACCESS_DATE,
} from '../data/handbook-data';

type AuditFilter = 'Semua' | ConflictStatus;
type TierFilter = 'Semua' | 'Tier 1' | 'Tier 2' | 'Dokumen Awal Siswa';

@Component({
  selector: 'app-evidence',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-6 py-10 md:py-14">
      <header class="border-b border-[#E2DDD3] pb-8">
        <p class="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A3412]">
          Evidence, Audit &amp; Bibliography · Diakses {{ accessDate }}
        </p>
        <h1 class="mt-2 font-serif-display text-4xl font-semibold tracking-tight text-[#141413]">
          Register Konflik, Koreksi &amp; Sumber Primer
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-[#57534E]">
          Setiap klaim biaya, beasiswa, bond, kurikulum, riset siswa, dan imigrasi ditautkan ke sumber
          resmi primer atau sekunder tepercaya. Asumsi keliru dan item yang masih memerlukan konfirmasi
          tertulis dicatat secara terbuka.
        </p>
      </header>

      <!-- Attached Preliminary Documents Cross-Audit Notice -->
      <section class="mt-8 rounded-xl border border-[#16423C]/35 bg-[#E8F1EF] p-6">
        <div class="flex items-start gap-3">
          <mat-icon class="!h-5 !w-5 !text-[20px] shrink-0 text-[#16423C] mt-0.5">fact_check</mat-icon>
          <div class="min-w-0 text-sm leading-relaxed text-[#1E3A36]">
            <strong class="font-semibold text-[#141413]">3 Dokumen Awal Terlampir &amp; Diaudit Silang (P01–P03):</strong>
            Ketiga PDF awal telah diaudit terhadap <strong>{{ officialCount }} sumber resmi Tier 1 &amp; 2</strong>
            per <strong>{{ accessDate }}</strong>. Koreksi kritis — bond 6 tahun NUS S&amp;T (A4),
            pemulihan metodologi jujur riset OPSI/eco-paving/NATO (A8), konfirmasi tertulis overlap bond 6 thn vs 3 thn
            MOE TG (A10), diskrepansi biaya kuliah KAIST (A13), realitas jadwal MEXT FY2028 vs FY2029 (A14), serta
            penambahan NUS IUS, pemisahan tunjangan laptop, &amp; larangan cadangan darurat (A15) — diterapkan langsung
            pada model keputusan dan kedua PDF.
            <div class="mt-4 flex flex-wrap gap-2.5">
              @for (doc of preliminaryDocs; track doc.id) {
                <a
                  routerLink="/showroom"
                  [queryParams]="{ doc: doc.showroomId }"
                  class="inline-flex items-center gap-1.5 rounded-md border border-[#16423C]/30 bg-white px-3 py-1.5 font-mono text-[11px] font-medium text-[#141413] transition-colors hover:border-[#16423C] hover:bg-[#F9F8F5]"
                >
                  <mat-icon class="!h-3.5 !w-3.5 !text-[14px] text-[#16423C]">visibility</mat-icon>
                  <span>{{ doc.label }}</span>
                  <mat-icon class="!h-3 !w-3 !text-[12px] text-[#78716C]">arrow_forward</mat-icon>
                </a>
              }
            </div>
          </div>
        </div>
      </section>

      <!-- Conflict & Uncertainty Register -->
      <section class="mt-12">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 class="font-serif-display text-2xl font-semibold text-[#141413]">
              Register Konflik &amp; Ketidakpastian (A1–A{{ totalAudit }})
            </h2>
            <p class="mt-1 text-xs text-[#78716C]">
              Menampilkan {{ filteredAudit().length }} dari {{ totalAudit }} item audit. Baris P0 disorot dengan aksen karat.
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            @for (status of auditFilters; track status) {
              <button
                type="button"
                (click)="auditFilter.set(status)"
                class="rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                [class.border-[#141413]]="auditFilter() === status"
                [class.bg-[#141413]]="auditFilter() === status"
                [class.text-white]="auditFilter() === status"
                [class.border-[#E2DDD3]]="auditFilter() !== status"
                [class.bg-white]="auditFilter() !== status"
                [class.text-[#57534E]]="auditFilter() !== status"
              >
                {{ status }}
              </button>
            }
          </div>
        </div>

        <div class="mt-6 overflow-x-auto rounded-xl border border-[#E2DDD3] bg-white">
          <table class="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr class="border-b border-[#E2DDD3] bg-[#F2EFE9] font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                <th class="px-4 py-3">Kode</th>
                <th class="px-4 py-3">Topik &amp; Asumsi Awal</th>
                <th class="px-4 py-3">Temuan &amp; Dampak Strategis</th>
                <th class="px-4 py-3">Tindakan Korektif</th>
                <th class="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E2DDD3]">
              @for (row of filteredAudit(); track row.id) {
                <tr class="align-top" [class.bg-[#F9ECE7]/40]="row.prominent">
                  <td class="px-4 py-4 font-mono font-semibold text-[#141413] whitespace-nowrap">
                    {{ row.id }}
                    @if (row.prominent) {
                      <div class="mt-1 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#9A3412]">P0 Kritis</div>
                    }
                    <div class="mt-0.5 text-[10px] font-normal text-[#78716C]">{{ row.sourceId }}</div>
                  </td>
                  <td class="px-4 py-4">
                    <div class="font-semibold text-[#141413]">{{ row.topic }}</div>
                    <p class="mt-1 text-[#78716C]">{{ row.preliminaryAssumption }}</p>
                  </td>
                  <td class="px-4 py-4 leading-relaxed text-[#44403C]">
                    <p>{{ row.verifiedFinding }}</p>
                    <p class="mt-1.5 text-[11px] text-[#78716C]">
                      <strong class="text-[#44403C]">Mengapa penting:</strong> {{ row.whyItMatters }}
                    </p>
                  </td>
                  <td class="px-4 py-4 leading-relaxed text-[#44403C]">{{ row.correctiveAction }}</td>
                  <td class="px-4 py-4 whitespace-nowrap font-mono text-[10px] font-semibold"
                    [class.text-[#9A3412]]="row.status === 'Dikoreksi'"
                    [class.text-[#B45309]]="row.status === 'Perlu Konfirmasi Resmi' || row.status === 'Tidak Pasti'"
                    [class.text-[#16423C]]="row.status === 'Terverifikasi'"
                    [class.text-[#1E3A5F]]="row.status === 'Menunggu 2028'"
                  >
                    {{ row.status }}
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>

      <!-- Searchable Bibliography -->
      <section class="mt-14 border-t border-[#E2DDD3] pt-12">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 class="font-serif-display text-2xl font-semibold text-[#141413]">
              Daftar Pustaka &amp; Dokumen Awal ({{ filteredCitations().length }} / {{ totalCitations }})
            </h2>
            <p class="mt-1 text-xs text-[#78716C]">
              {{ officialCount }} tautan resmi universitas, kementerian, dan otoritas imigrasi ditambah {{ studentDocCount }} dokumen awal siswa (P01–P03).
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <div class="relative">
              <mat-icon class="!h-4 !w-4 !text-[16px] pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]">
                search
              </mat-icon>
              <input
                type="search"
                [value]="query()"
                (input)="onQueryChange($event)"
                placeholder="Cari sumber, negara, atau kode..."
                aria-label="Cari daftar pustaka"
                class="w-64 rounded-md border border-[#E2DDD3] bg-white py-1.5 pl-9 pr-3 text-xs text-[#141413] placeholder:text-[#78716C] focus:border-[#1E3A5F] focus:outline-none"
              />
            </div>

            <div class="flex flex-wrap gap-1.5">
              @for (t of tierFilters; track t) {
                <button
                  type="button"
                  (click)="tierFilter.set(t)"
                  class="rounded-md border px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                  [class.border-[#1E3A5F]]="tierFilter() === t"
                  [class.bg-[#1E3A5F]]="tierFilter() === t"
                  [class.text-white]="tierFilter() === t"
                  [class.border-[#E2DDD3]]="tierFilter() !== t"
                  [class.bg-white]="tierFilter() !== t"
                  [class.text-[#57534E]]="tierFilter() !== t"
                >
                  {{ t }}
                </button>
              }
            </div>
          </div>
        </div>

        <div class="mt-6 divide-y divide-[#E2DDD3] rounded-xl border border-[#E2DDD3] bg-white">
          @for (c of filteredCitations(); track c.id) {
            <div class="grid gap-3 p-5 md:grid-cols-12 md:items-start">
              <div class="font-mono text-xs font-semibold text-[#1E3A5F] md:col-span-2">
                {{ c.id }} · {{ c.tier }}
                <div class="mt-1 font-mono text-[10px] font-normal text-[#78716C]">{{ c.evidenceRole }}</div>
              </div>
              <div class="md:col-span-8">
                <div class="text-xs font-medium text-[#78716C]">{{ c.org }} · {{ c.updated }}</div>
                @if (showroomIdFor(c.id)) {
                  <a
                    routerLink="/showroom"
                    [queryParams]="{ doc: showroomIdFor(c.id) }"
                    class="mt-0.5 inline-flex items-center gap-1 font-serif-display text-base font-semibold text-[#141413] underline decoration-[#C9C1B2] underline-offset-4 hover:text-[#16423C]"
                  >
                    <span>{{ c.title }}</span>
                    <mat-icon class="!h-3.5 !w-3.5 !text-[14px] text-[#16423C]">visibility</mat-icon>
                  </a>
                } @else {
                  <a
                    [href]="c.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="mt-0.5 inline-flex items-center gap-1 font-serif-display text-base font-semibold text-[#141413] underline decoration-[#C9C1B2] underline-offset-4 hover:text-[#1E3A5F]"
                  >
                    <span>{{ c.title }}</span>
                    <mat-icon class="!h-3.5 !w-3.5 !text-[14px] text-[#78716C]">open_in_new</mat-icon>
                  </a>
                }
                <p class="mt-1 text-xs leading-relaxed text-[#57534E]">{{ c.scope }}</p>
                <p class="mt-1 font-mono text-[10px] text-[#78716C]">Klaim terkait: {{ c.relatedClaims }}</p>
              </div>
              <div class="font-mono text-[10px] text-[#78716C] md:col-span-2 md:text-right">
                Diakses {{ c.accessed }}
              </div>
            </div>
          } @empty {
            <div class="p-8 text-center text-sm text-[#78716C]">
              Tidak ada sumber yang cocok dengan kata kunci pencarian.
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
export class Evidence {
  protected readonly accessDate = RESEARCH_ACCESS_DATE;
  protected readonly totalCitations = CITATIONS.length;
  protected readonly officialCount = CITATIONS.filter((c) => c.tier !== 'Dokumen Awal Siswa').length;
  protected readonly studentDocCount = CITATIONS.filter((c) => c.tier === 'Dokumen Awal Siswa').length;
  protected readonly totalAudit = CONFLICT_AUDIT.length;

  protected readonly preliminaryDocs = [
    { id: 'P01', showroomId: 'p01', label: 'P01 · umum.pdf (19 hlm)', url: '/assets/aistudio/umum_a98346a8.pdf' },
    { id: 'P02', showroomId: 'p02', label: 'P02 · NUS.pdf (7 hlm)', url: '/assets/aistudio/NUS_4aab02fc.pdf' },
    { id: 'P03', showroomId: 'p03', label: 'P03 · NTU.pdf (9 hlm)', url: '/assets/aistudio/NTU_08975a99.pdf' },
  ];

  protected showroomIdFor(citationId: string): string | null {
    if (citationId === 'P01') return 'p01';
    if (citationId === 'P02') return 'p02';
    if (citationId === 'P03') return 'p03';
    return null;
  }

  protected readonly auditFilters: AuditFilter[] = [
    'Semua',
    'Dikoreksi',
    'Perlu Konfirmasi Resmi',
    'Terverifikasi',
    'Menunggu 2028',
    'Tidak Pasti',
  ];
  protected readonly tierFilters: TierFilter[] = ['Semua', 'Tier 1', 'Tier 2', 'Dokumen Awal Siswa'];

  protected readonly auditFilter = signal<AuditFilter>('Semua');
  protected readonly tierFilter = signal<TierFilter>('Semua');
  protected readonly query = signal('');

  protected readonly filteredAudit = computed(() => {
    const f = this.auditFilter();
    return f === 'Semua' ? CONFLICT_AUDIT : CONFLICT_AUDIT.filter((r) => r.status === f);
  });

  protected readonly filteredCitations = computed(() => {
    const q = this.query().trim().toLowerCase();
    const tier = this.tierFilter();
    return CITATIONS.filter((c) => {
      if (tier !== 'Semua' && c.tier !== tier) return false;
      if (!q) return true;
      return (
        c.id.toLowerCase().includes(q) ||
        c.org.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.scope.toLowerCase().includes(q) ||
        c.relatedClaims.toLowerCase().includes(q) ||
        c.evidenceRole.toLowerCase().includes(q)
      );
    });
  });

  protected onQueryChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.query.set(target.value);
  }
}
