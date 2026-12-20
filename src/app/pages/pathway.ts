import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import {
  PROGRAM_EVALUATIONS,
  RESEARCH_ACCESS_DATE,
  ROADMAP_2028,
  SEVEN_DECISION_QUESTIONS,
  STUDENT_PROFILE_AUDIT,
} from '../data/handbook-data';
import {
  EMERGENCY_RESERVE_ANNUAL_IDR,
  WEIGHT_PRESETS,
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
          Evaluasi berbasis keputusan untuk tujuh program rekayasa pilihan dengan disiplin finansial ketat:
          beasiswa penuh wajib, cadangan darurat Rp 20 jt/tahun terpisah, dan tanpa asumsi kerja paruh waktu terjamin.
          Terverifikasi per {{ accessDate }}.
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
              Bagi profil siswa SMA Indonesia angkatan 2028 ini, ketahanan finansial tanpa utang
              menempati posisi teratas bersama kesiapan langsung memasuki pasar kerja rekayasa.
            </p>

            <div class="mt-6 grid gap-6 md:grid-cols-2">
              <div class="rounded-xl border border-[#E2DDD3] bg-white p-6">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9A3412]">
                  Kendala Keras (Non-Negotiable)
                </div>
                <ul class="mt-3 space-y-2 text-sm text-[#44403C]">
                  <li>• WNI lulusan SMA, target masuk tahun 2028.</li>
                  <li>• Wajib didanai beasiswa penuh (bebas utang keluarga).</li>
                  <li>• Cadangan darurat <strong>{{ reserveFormatted }}/thn</strong> bukan dana operasional.</li>
                  <li>• Dilarang mengandalkan kerja paruh waktu sebagai dana tetap.</li>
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
                  <li>• Pengantar Bahasa Inggris lebih diutamakan untuk menekan risiko IPK.</li>
                </ul>
              </div>
            </div>
          </section>

          <!-- Bab 02 -->
          <section id="bab-02" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 02</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Kompatibilitas Akademik &amp; Status Profil Sementara
            </h2>
            <p class="mt-4 text-sm leading-7 text-[#44403C]">
              Berdasarkan dokumen awal siswa (<code>NUS.pdf</code> &amp; <code>NTU.pdf</code>), profil
              kuantitatif telah dipetakan secara <strong class="text-[#141413]">sebagian terverifikasi</strong>.
              Rapor legalisir resmi dan sertifikat IELTS belum diunggah sehingga keputusan akhir tetap
              menunggu bukti autentik. Secara kurikulum, keunggulan komputasi dan optimasi sangat selaras
              dengan <strong>ISE</strong>; sedangkan opsi <strong>ME spesialisasi Systems</strong> menjadi
              jalur alternatif kuat di NTU maupun MEXT Jepang.
            </p>

            <div class="mt-6 rounded-xl border border-[#E2DDD3] bg-white p-6">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2EFE9] pb-4">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#16423C]">
                  Profil Akademik &amp; UVP (Sumber: P02 &amp; P03)
                </div>
                <span class="font-mono text-[10px] text-[#9A3412]">Rapor legalisir &amp; IELTS resmi belum diunggah</span>
              </div>
              <dl class="mt-4 grid gap-4 sm:grid-cols-3 text-xs">
                <div class="rounded-lg bg-[#F9F8F5] p-3.5">
                  <dt class="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">Informatika</dt>
                  <dd class="mt-1 font-serif-display text-xl font-semibold text-[#141413]">{{ profile.informaticsScore }}</dd>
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

              <div class="mt-5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#78716C]">
                3 Portofolio Riset untuk Reframing Esai (Systems Thinking)
              </div>
              <div class="mt-3 grid gap-4 md:grid-cols-3">
                @for (rp of profile.researchPortfolios; track rp.title) {
                  <div class="rounded-lg border border-[#E2DDD3] bg-[#F9F8F5] p-4">
                    <div class="font-serif-display text-sm font-semibold text-[#141413]">{{ rp.title }}</div>
                    <p class="mt-1.5 text-xs leading-relaxed text-[#57534E]">{{ rp.reframing }}</p>
                  </div>
                }
              </div>
            </div>
          </section>

          <!-- Bab 03 -->
          <section id="bab-03" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 03</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Perbandingan Tujuh Program Sasaran
            </h2>
            <div class="mt-4 rounded-lg border border-[#9A3412]/30 bg-[#F9ECE7] p-4 text-xs leading-relaxed text-[#7C2D12]">
              <strong>Koreksi Struktural NTU (Audit A2 · P01/P03):</strong> NTU tidak memiliki program S1 mandiri
              <em>B.Eng. Industrial &amp; Systems Engineering</em>. Kode IEM di NTU merujuk pada
              <em>Information Engineering and Media</em> (EEE), dan <em>Maritime Studies</em> bukan gelar B.Eng. IE.
              Jalur rekayasa terdekat di NTU adalah <em>B.Eng. Mechanical Engineering</em> (spesialisasi Systems Engineering).
            </div>

            <div class="mt-6 overflow-x-auto rounded-xl border border-[#E2DDD3] bg-white">
              <table class="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead>
                  <tr class="border-b border-[#E2DDD3] bg-[#F2EFE9] font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    <th class="px-4 py-3">#</th>
                    <th class="px-4 py-3">Universitas &amp; Program</th>
                    <th class="px-4 py-3">Beasiswa Utama</th>
                    <th class="px-4 py-3 text-right">Skor</th>
                    <th class="px-4 py-3 text-right">Celah/thn</th>
                    <th class="px-4 py-3">Status Kendala</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E2DDD3]">
                  @for (item of baselineRanked(); track item.id) {
                    <tr class="align-top">
                      <td class="px-4 py-3 font-mono font-semibold text-[#78716C] tabular-nums">{{ item.rank }}</td>
                      <td class="px-4 py-3">
                        <div class="font-semibold text-[#141413]">{{ item.university }} · {{ item.country }}</div>
                        <div class="text-[#57534E]">{{ item.program }}</div>
                      </td>
                      <td class="px-4 py-3 text-[#44403C]">{{ item.scholarshipName }}</td>
                      <td class="px-4 py-3 text-right font-mono font-semibold text-[#141413] tabular-nums">{{ item.weightedScore.toFixed(2) }}</td>
                      <td class="px-4 py-3 text-right font-mono tabular-nums"
                        [class.text-[#16423C]]="item.financial.passesEmergencyCap"
                        [class.text-[#9A3412]]="!item.financial.passesEmergencyCap"
                      >
                        {{ formatM(item.financial.annualGapIdr) }}
                      </td>
                      <td class="px-4 py-3 font-mono text-[10px] font-semibold"
                        [class.text-[#16423C]]="item.financial.passesEmergencyCap"
                        [class.text-[#9A3412]]="!item.financial.passesEmergencyCap"
                      >
                        {{ item.financial.statusLabel }}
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
              <div class="rounded-xl border border-[#E2DDD3] bg-white p-5">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#16423C]">Lapis 1 · Utama</div>
                <h3 class="mt-2 font-serif-display text-lg font-semibold text-[#141413]">NUS S&amp;T &amp; MEXT Gakubu</h3>
                <p class="mt-2 text-xs leading-relaxed text-[#57534E]">
                  Dua skema yang paling realistis menahan celah biaya di bawah Rp 20 jt/tahun tanpa asumsi
                  kerja paruh waktu. MEXT bahkan bebas ikatan dinas.
                </p>
              </div>
              <div class="rounded-xl border border-[#E2DDD3] bg-white p-5">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">Lapis 2 · Sekunder</div>
                <h3 class="mt-2 font-serif-display text-lg font-semibold text-[#141413]">NTU AUS &amp; Taiwan MOE</h3>
                <p class="mt-2 text-xs leading-relaxed text-[#57534E]">
                  Dipertahankan untuk menjaga peluang diterima sekaligus mengantisipasi risiko penolakan di Lapis 1.
                  Wajib menghitung ulang selisih asrama dan bahasa.
                </p>
              </div>
              <div class="rounded-xl border border-[#E2DDD3] bg-white p-5">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9A3412]">Lapis 3 · Bersyarat / Ditolak</div>
                <h3 class="mt-2 font-serif-display text-lg font-semibold text-[#141413]">KAIST, BME &amp; KIT</h3>
                <p class="mt-2 text-xs leading-relaxed text-[#57534E]">
                  KAIST &amp; BME menyisakan celah biaya hidup riil tanpa dana tambahan. KIT Jerman ditolak
                  keras karena tidak ada beasiswa penuh S1 dan wajib Sperrkonto €11.904/thn.
                </p>
              </div>
            </div>
          </section>

          <!-- Bab 05: FX Stress Test -->
          <section id="bab-05" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 05</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Uji Stres Kurs (+10% Depresiasi Rupiah)
            </h2>
            <p class="mt-3 text-sm text-[#57534E]">
              Menguji ketahanan celah biaya operasional 1 tahun dan 4 tahun apabila Rupiah melemah 10%
              terhadap mata uang asing selama masa studi.
            </p>
            <div class="mt-6 overflow-x-auto rounded-xl border border-[#E2DDD3] bg-white">
              <table class="w-full min-w-[660px] border-collapse text-left text-xs tabular-nums">
                <thead>
                  <tr class="border-b border-[#E2DDD3] bg-[#F2EFE9] font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    <th class="px-4 py-3">Program</th>
                    <th class="px-4 py-3 text-right">Celah Dasar / thn</th>
                    <th class="px-4 py-3 text-right">Kurs +10% / thn</th>
                    <th class="px-4 py-3 text-right">Total 4 Thn (+10%)</th>
                    <th class="px-4 py-3">Batas Rp 20 jt</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E2DDD3]">
                  @for (row of stressRows(); track row.id) {
                    <tr>
                      <td class="px-4 py-3 font-semibold text-[#141413]">{{ row.university }}</td>
                      <td class="px-4 py-3 text-right text-[#44403C]">{{ formatM(row.baseGap) }}</td>
                      <td class="px-4 py-3 text-right font-semibold text-[#141413]">{{ formatM(row.shockGap) }}</td>
                      <td class="px-4 py-3 text-right text-[#57534E]">{{ formatM(row.fourYearShock) }}</td>
                      <td class="px-4 py-3 font-mono text-[10px] font-semibold"
                        [class.text-[#16423C]]="row.passesShock"
                        [class.text-[#9A3412]]="!row.passesShock"
                      >
                        {{ row.passesShock ? 'LOLOS' : 'LEWAT BATAS' }}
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
              <strong>Employment Pass (EP)</strong> bagi usia ≤23 tahun dari S$5.600 (2026) menjadi
              <strong>S$6.000/bulan mulai 1 Januari 2027</strong>, sementara median gaji kotor lulusan
              baru NUS ISE berada di S$5.000 (P75 S$5.600) dan NTU ME di S$4.500. Artinya,
              mahasiswa tidak boleh mengandalkan nilai IPK semata — magang MNC, portofolio optimasi/AI,
              dan kemampuan teknis bernilai tinggi wajib dibangun sejak Tahun ke-2.
            </p>
          </section>

          <!-- Bab 07: Weighted Matrix & Sensitivity -->
          <section id="bab-07" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 07</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Matriks Keputusan Terbobot &amp; Analisis Sensitivitas
            </h2>
            <div class="mt-6 rounded-xl border border-[#E2DDD3] bg-white p-6">
              <div class="mb-3 font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                Peringkat Skor Baseline (Skala 1–10 · Hijau = Peringkat #1 &amp; Lolos Batas Darurat)
              </div>
              <app-weighted-bar-chart [programs]="baselineRanked()" />
            </div>
            <div class="mt-6 rounded-xl border border-[#E2DDD3] bg-white p-6">
              <div class="mb-3 font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                Stabilitas Peringkat di Empat Skenario Bobot Berbeda
              </div>
              <app-sensitivity-chart [data]="sensitivityData()" />
            </div>
            <div class="mt-4 text-right">
              <a routerLink="/lab" class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16423C] underline underline-offset-4">
                <span>Uji bobot buatan sendiri di Decision Lab</span>
                <mat-icon class="!h-4 !w-4 !text-[16px]">arrow_forward</mat-icon>
              </a>
            </div>
          </section>

          <!-- Bab 08: Strategic Recommendations -->
          <section id="bab-08" class="scroll-mt-24 border-t border-[#E2DDD3] pt-12">
            <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#16423C]">Bab 08</p>
            <h2 class="mt-1 font-serif-display text-3xl font-semibold text-[#141413]">
              Rekomendasi Strategis Resmi
            </h2>
            <div class="mt-6 grid gap-6 md:grid-cols-2">
              <div class="rounded-xl border border-[#16423C]/40 bg-[#E8F1EF] p-6">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#16423C]">Rekomendasi Utama (Bersyarat)</div>
                <h3 class="mt-2 font-serif-display text-xl font-semibold text-[#141413]">NUS · B.Eng. ISE + S&amp;T Scholarship</h3>
                <p class="mt-2 text-sm leading-relaxed text-[#44403C]">
                  Kombinasi terbaik untuk kecocokan kurikulum ISE murni, pengantar Inggris, akreditasi
                  Washington Accord, dan kelulusan batas biaya Rp 20 jt/thn apabila berhasil meraih S&amp;T.
                </p>
              </div>
              <div class="rounded-xl border border-[#1E3A5F]/40 bg-[#EBF0F5] p-6">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">Rekomendasi Sekunder (Teraman)</div>
                <h3 class="mt-2 font-serif-display text-xl font-semibold text-[#141413]">Jepang · MEXT Gakubu (IPA-A)</h3>
                <p class="mt-2 text-sm leading-relaxed text-[#44403C]">
                  Opsi paling aman secara finansial dan bebas ikatan dinas. Memerlukan komitmen penuh
                  menghadapi ujian tertulis Kedutaan serta penguasaan Bahasa Jepang selama 5 tahun studi.
                </p>
              </div>
              <div class="rounded-xl border border-[#E2DDD3] bg-white p-6">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534E]">Kontingensi Nol Utang</div>
                <h3 class="mt-2 font-serif-display text-xl font-semibold text-[#141413]">PTN Top Indonesia (UI / ITB / UGM)</h3>
                <p class="mt-2 text-sm leading-relaxed text-[#44403C]">
                  Jika tidak ada beasiswa luar negeri yang memenuhi batas Rp 20 jt/thn, menempuh S1 Teknik
                  Industri di PTN terbaik Indonesia lalu membidik S2 Jerman/Eropa adalah jalur paling rasional.
                </p>
              </div>
              <div class="rounded-xl border border-[#9A3412]/40 bg-[#F9ECE7] p-6">
                <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9A3412]">Ditolak (Kendala Finansial Keras)</div>
                <h3 class="mt-2 font-serif-display text-xl font-semibold text-[#141413]">Jerman S1 · KIT Karlsruhe</h3>
                <p class="mt-2 text-sm leading-relaxed text-[#44403C]">
                  Kebutuhan Sperrkonto €11.904/thn + €3.000/thn tuition tanpa beasiswa penuh S1 melanggar batas
                  finansial keluarga lebih dari 15× lipat. Simpan Jerman sebagai sasaran S2.
                </p>
              </div>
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
                  Playbook Taktis NUS · ABA &amp; Wawancara (P02)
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
                  Playbook Taktis NTU · 2-Portal &amp; Referee (P03)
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
                  11 halaman A4 · Termasuk grafik sensitivitas, tabel stres kurs, dan lampiran register konflik.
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

  protected readonly openQuestionIndex = signal<number | null>(0);

  protected readonly chapters = [
    { id: 'bab-01', num: '01', title: 'Profil Keputusan' },
    { id: 'bab-02', num: '02', title: 'Akademik' },
    { id: 'bab-03', num: '03', title: '7 Program' },
    { id: 'bab-04', num: '04', title: 'Beasiswa' },
    { id: 'bab-05', num: '05', title: 'Uji Stres Kurs' },
    { id: 'bab-06', num: '06', title: 'Karier & Visa' },
    { id: 'bab-07', num: '07', title: 'Sensitivitas' },
    { id: 'bab-08', num: '08', title: 'Rekomendasi' },
    { id: 'bab-09', num: '09', title: 'Blueprint' },
    { id: 'bab-10', num: '10', title: '7 Pertanyaan' },
  ];

  protected readonly baselineRanked = computed(() =>
    evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'fully_funded', 0, false),
  );

  protected readonly stressRows = computed(() => {
    const base = evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'fully_funded', 0, false);
    const shock = evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'fully_funded', 10, false);
    const shockMap = new Map(shock.map((s) => [s.id, s]));
    return base.map((b) => {
      const s = shockMap.get(b.id)!;
      return {
        id: b.id,
        university: b.university,
        baseGap: b.financial.annualGapIdr,
        shockGap: s.financial.annualGapIdr,
        fourYearShock: s.financial.fourYearGapIdr,
        passesShock: s.financial.passesEmergencyCap,
      };
    });
  });

  protected readonly sensitivityData = computed(() => runSensitivityAnalysis(PROGRAM_EVALUATIONS));

  protected toggleQuestion(idx: number): void {
    this.openQuestionIndex.update((curr) => (curr === idx ? null : idx));
  }

  protected formatM(idr: number): string {
    return formatIdrMillions(idr);
  }
}
