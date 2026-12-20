# International Undergraduate Study & Career Decision Handbook 2028

Publikasi riset editorial dan studio keputusan strategis S1 luar negeri 2028 (Teknik Industri & Sistem dan Teknik Mesin) untuk lulusan SMA Indonesia, dilengkapi dua publikasi PDF siap unduh, simulasi finansial berbasis jadwal per tahun, analisis sensitivitas bobot, dan register audit bukti.

## Prinsip Model & Audit

- **Cadangan darurat ≠ pendapatan:** Dana darurat keluarga Rp 20.000.000/tahun hanya ditampilkan sebagai referensi risiko dan tidak pernah menutup defisit rutin maupun biaya awal satu kali.
- **Pemisahan dimensi waktu:** Kekurangan rutin tahunan, biaya kedatangan satu kali (di luar tunjangan laptop), total kumulatif durasi riil, dan pendanaan tambahan terkonfirmasi dihitung secara terpisah.
- **Pemisahan konseptual:** Skor daya tarik strategis berbobot bukan peluang diterima (*admission probability*), dan tingkat keyakinan bukti ditampilkan terpisah.
- **Batas ketidakpastian:** Persyaratan resmi 2028/2029 yang belum diterbitkan, hasil konfirmasi tertulis NUS S&T vs. MOE Tuition Grant, serta proyeksi kurs masa depan tidak dikarang dan dicatat di register audit (`A1–A15`).

## Prasyarat

- Node.js 22+
- npm 10+

## Menjalankan Proyek

```bash
npm ci
cp .env.example .env
npm run dev
```

Dev server berjalan di `http://localhost:3000`.

## Validasi & Build

```bash
npm run test:model   # Unit test model finansial & keputusan (tsx --test)
npm run lint         # ESLint & template Angular
npm run build        # Build produksi Angular SSR
```

## Regenerasi PDF

Skrip PDF merender `scripts/pdf-sources/vol1.html` dan `vol2.html` lalu mengekspor kedua PDF ke `public/downloads/` menggunakan `playwright-core` + Chromium headless.

```bash
# Jika playwright-core / Chromium belum tersedia di environment:
npm i -D playwright-core
npx playwright-core install chromium

# Atau arahkan ke binary Chromium yang sudah terpasang:
PLAYWRIGHT_EXECUTABLE_PATH=/path/to/chrome npm run build:pdf

# Jalankan generator PDF:
npm run build:pdf
```

> Catatan: `playwright-core` sengaja tidak dijadikan dependensi wajib build web agar instalasi CI/SSR tetap ringan.
