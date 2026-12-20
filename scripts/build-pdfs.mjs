import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import {
  CITATIONS,
  CONFLICT_AUDIT,
  COUNTRIES,
  DISCIPLINE_MATRIX,
  FX_RATES,
  IMMIGRATION_REALITY,
  PROGRAM_EVALUATIONS,
  RESEARCH_ACCESS_DATE,
  RISK_REGISTER,
  ROADMAP_2028,
  SCHOLARSHIPS,
  SEVEN_DECISION_QUESTIONS,
  STRATEGIC_RECOMMENDATIONS,
  STUDENT_PROFILE_AUDIT,
} from '../src/app/data/handbook-data.ts';
import {
  CRITERION_KEYS,
  CRITERION_LABELS,
  EMERGENCY_RESERVE_ANNUAL_IDR,
  SCORING_RUBRICS,
  WEIGHT_PRESETS,
  calculateFxStressSeries,
  evaluatePrograms,
  formatIdrMillions,
  runSensitivityAnalysis,
} from '../src/app/lib/decision-model.ts';

const outDir = join(process.cwd(), 'scripts', 'pdf-sources');
const downloadsDir = join(process.cwd(), 'public', 'downloads');
mkdirSync(outDir, { recursive: true });
mkdirSync(downloadsDir, { recursive: true });

function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const officialCitationCount = CITATIONS.filter((c) => c.tier !== 'Dokumen Awal Siswa').length;
const studentDocCount = CITATIONS.filter((c) => c.tier === 'Dokumen Awal Siswa').length;
const totalCitationCount = CITATIONS.length;
const totalAuditCount = CONFLICT_AUDIT.length;
const evalsFull = evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'fully_funded', 0, false);
const evalsPartial = evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'partially_funded', 0, false);
const evalsRejected = evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'scholarship_rejected', 0, false);
const sens = runSensitivityAnalysis(PROGRAM_EVALUATIONS);
const sgCountry = COUNTRIES.find((c) => c.id === 'sg');
const sgMacroAvg = sgCountry
  ? (Object.values(sgCountry.scores).reduce((a, b) => a + b, 0) / Object.values(sgCountry.scores).length).toFixed(2).replace('.', ',')
  : '—';

const baseCss = (accent, accentSoft, docLabel) => `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

@page {
  size: A4;
  margin: 16mm 15mm 16mm 15mm;
  @top-left {
    content: "${docLabel}";
    font-family: "Plus Jakarta Sans", sans-serif;
    font-size: 7.2pt;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #78716C;
  }
  @top-right {
    content: "Edisi Riset · ${RESEARCH_ACCESS_DATE}";
    font-family: "IBM Plex Mono", monospace;
    font-size: 6.8pt;
    color: #78716C;
  }
  @bottom-left {
    content: "International Undergraduate Study & Career Decision Handbook 2028";
    font-family: "Plus Jakarta Sans", sans-serif;
    font-size: 7pt;
    color: #78716C;
  }
  @bottom-right {
    content: "Halaman " counter(page) " / " counter(pages);
    font-family: "IBM Plex Mono", monospace;
    font-size: 7.2pt;
    color: #141413;
  }
}

@page :first {
  margin: 0;
  @top-left { content: none; }
  @top-right { content: none; }
  @bottom-left { content: none; }
  @bottom-right { content: none; }
}

* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  font-family: "Plus Jakarta Sans", sans-serif;
  color: #141413;
  background: #FFFFFF;
  font-size: 8.8pt;
  line-height: 1.5;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.cover {
  width: 210mm;
  height: 296mm;
  overflow: hidden;
  background: #F9F8F5;
  padding: 24mm 20mm 20mm 20mm;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  page-break-after: always;
}

.cover-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #C9C1B2;
  padding-bottom: 10px;
  font-family: "IBM Plex Mono", monospace;
  font-size: 8pt;
  color: #57534E;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.cover-title-block { margin-top: 22mm; }
.cover-kicker {
  font-family: "IBM Plex Mono", monospace;
  font-size: 8.2pt;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${accent};
  margin-bottom: 12px;
}
.cover-title {
  font-family: "Fraunces", Georgia, serif;
  font-size: 35pt;
  line-height: 1.06;
  font-weight: 600;
  color: #141413;
  margin: 0 0 14px 0;
}
.cover-subtitle {
  font-size: 12.2pt;
  line-height: 1.45;
  color: #44403C;
  max-width: 148mm;
  margin: 0;
}
.cover-rule {
  width: 48mm;
  height: 3px;
  background: ${accent};
  margin: 20px 0;
}
.cover-meta-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  border-top: 1px solid #C9C1B2;
  padding-top: 14px;
}
.cover-meta-label {
  font-family: "IBM Plex Mono", monospace;
  font-size: 6.8pt;
  text-transform: uppercase;
  color: #78716C;
  letter-spacing: 0.06em;
}
.cover-meta-val {
  font-size: 8.8pt;
  font-weight: 600;
  color: #141413;
  margin-top: 3px;
}

.chapter { page-break-before: always; }
.chapter-header {
  border-bottom: 1.5px solid #141413;
  padding-bottom: 7px;
  margin-bottom: 9px;
}
.chapter-num {
  font-family: "IBM Plex Mono", monospace;
  font-size: 7.4pt;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${accent};
  margin-bottom: 2px;
}
h1, h2, h3 {
  font-family: "Fraunces", Georgia, serif;
  color: #141413;
  margin-top: 0;
}
.chapter-title { font-size: 18pt; line-height: 1.15; margin: 0 0 3px 0; }
.chapter-deck { font-size: 8.8pt; color: #57534E; margin: 0; }
h3 { font-size: 10.5pt; margin: 9px 0 4px 0; color: ${accent}; }
p { margin: 0 0 5px 0; }

.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 7px 0; }
.three-col { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 7px 0; }
.card {
  border: 1px solid #E2DDD3;
  background: #FBF9F5;
  padding: 8px 10px;
  border-radius: 4px;
  page-break-inside: avoid;
}
.card-accent {
  border: 1px solid ${accent};
  background: ${accentSoft};
  padding: 10px 12px;
  border-radius: 4px;
  page-break-inside: avoid;
}
.card-alert {
  border: 1px solid #9A3412;
  background: #FBF2EE;
  padding: 9px 11px;
  border-radius: 4px;
  page-break-inside: avoid;
}
.card-amber {
  border: 1px solid #B45309;
  background: #FEF7EC;
  padding: 8px 10px;
  border-radius: 4px;
  page-break-inside: avoid;
}
.card-title {
  font-family: "Fraunces", Georgia, serif;
  font-size: 10pt;
  font-weight: 600;
  margin: 0 0 3px 0;
  color: #141413;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin: 8px 0 10px 0;
  font-size: 7.4pt;
  page-break-inside: auto;
}
thead { display: table-header-group; }
tr { page-break-inside: avoid; }
th {
  background: #F2EFE9;
  color: #141413;
  font-weight: 600;
  text-align: left;
  padding: 5px 6px;
  border-top: 1.5px solid #141413;
  border-bottom: 1px solid #C9C1B2;
  font-size: 6.9pt;
  vertical-align: bottom;
}
td {
  padding: 4.5px 6px;
  border-bottom: 1px solid #E2DDD3;
  vertical-align: top;
}
.num {
  font-family: "IBM Plex Mono", monospace;
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
}
.mono { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; }
.small { font-size: 7.2pt; color: #57534E; }
.cite { font-family: "IBM Plex Mono", monospace; font-size: 6.6pt; color: ${accent}; }

.figure {
  border: 1px solid #E2DDD3;
  background: #FFFFFF;
  padding: 8px 10px;
  margin: 8px 0 10px 0;
  page-break-inside: avoid;
}
.figure-caption {
  font-family: "Fraunces", Georgia, serif;
  font-style: italic;
  font-size: 7.4pt;
  color: #57534E;
  margin-top: 5px;
}

.toc-item {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px dotted #C9C1B2;
  padding: 5px 0;
  font-size: 8.8pt;
}
.toc-num {
  font-family: "IBM Plex Mono", monospace;
  color: ${accent};
  margin-right: 10px;
  font-weight: 600;
}
ul { margin: 3px 0 6px 0; padding-left: 15px; }
li { margin-bottom: 2.5px; }

.status-good { color: #16423C; font-weight: 600; }
.status-amber { color: #B45309; font-weight: 600; }
.status-warn { color: #9A3412; font-weight: 600; }
.p0-row { background: #FBF2EE; }
`;

function svgPathwayDiagram(accent) {
  const steps = [
    ['01', 'Admisi Kampus', 'Rapor SMA, IELTS,', 'Riset Jujur'],
    ['02', 'Seleksi Beasiswa', 'Audit Bond (0/3/6),', 'Restriksi Ganda'],
    ['03', 'Audit Finansial', 'LoA + Award Letter', 'Buffer ≠ Income'],
    ['04', 'Studi S1 & Magang', '3,5–5 Thn Riil,', 'IPK & Bahasa'],
    ['05', 'Izin Cari Kerja', 'LTVP / D-10 / ARC', '§20 / 9 Bulan'],
    ['06', 'Izin Kerja Formal', 'EP / E-7 / Blue Card', 'Tanpa Jaminan'],
  ];
  return `
  <svg viewBox="0 0 700 108" width="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <path d="M0,0 L6,3 L0,6 Z" fill="${accent}" />
      </marker>
    </defs>
    ${steps.map(([num, title, line1, line2], i) => {
      const x = 6 + i * 116;
      return `
        <rect x="${x}" y="12" width="102" height="82" rx="4" fill="#F9F8F5" stroke="${i === 2 ? '#9A3412' : '#C9C1B2'}" stroke-width="${i === 2 ? 1.4 : 1}"/>
        <rect x="${x}" y="12" width="102" height="19" rx="4" fill="${i === 2 ? '#9A3412' : accent}"/>
        <text x="${x + 8}" y="25" font-family="IBM Plex Mono, monospace" font-size="8.2" fill="#FFFFFF" font-weight="600">${num}</text>
        <text x="${x + 8}" y="46" font-family="Plus Jakarta Sans, sans-serif" font-size="8.1" fill="#141413" font-weight="700">${title}</text>
        <text x="${x + 8}" y="60" font-family="Plus Jakarta Sans, sans-serif" font-size="6.7" fill="#57534E">${line1}</text>
        <text x="${x + 8}" y="71" font-family="Plus Jakarta Sans, sans-serif" font-size="6.7" fill="#57534E">${line2}</text>
        ${i < 5 ? `<line x1="${x + 102}" y1="53" x2="${x + 114}" y2="53" stroke="${accent}" stroke-width="1.3" marker-end="url(#arr)"/>` : ''}
      `;
    }).join('')}
  </svg>`;
}

function svgScholarshipCoverageChart() {
  const rows = SCHOLARSHIPS;
  const h = rows.length * 24 + 34;
  return `
  <svg viewBox="0 0 700 ${h}" width="100%" xmlns="http://www.w3.org/2000/svg">
    <text x="235" y="14" font-family="IBM Plex Mono, monospace" font-size="7.2" fill="#57534E">Uang Kuliah (%)</text>
    <text x="385" y="14" font-family="IBM Plex Mono, monospace" font-size="7.2" fill="#57534E">Biaya Hidup (%)</text>
    <text x="535" y="14" font-family="IBM Plex Mono, monospace" font-size="7.2" fill="#57534E">Hunian / Dorm (%)</text>
    ${rows.map((s, idx) => {
      const y = 24 + idx * 24;
      const bondLabel = s.bondYears === null ? 'Wajib Pulang' : s.bondYears === 0 ? '0 thn bond' : `${s.bondYears} thn bond`;
      return `
        <text x="0" y="${y + 9.5}" font-family="Plus Jakarta Sans, sans-serif" font-size="6.9" font-weight="600" fill="#141413">${esc(s.name.length > 38 ? s.name.slice(0, 37) + '…' : s.name)}</text>
        <text x="0" y="${y + 17.5}" font-family="IBM Plex Mono, monospace" font-size="5.8" fill="#78716C">${esc(s.country)} · ${bondLabel}</text>
        <rect x="235" y="${y + 2}" width="130" height="10" fill="#EFECE6" rx="2"/>
        <rect x="235" y="${y + 2}" width="${(130 * s.tuitionPct) / 100}" height="10" fill="#1E3A5F" rx="2"/>
        <text x="369" y="${y + 10}" font-family="IBM Plex Mono, monospace" font-size="6.3" fill="#141413">${s.tuitionPct}%</text>

        <rect x="385" y="${y + 2}" width="130" height="10" fill="#EFECE6" rx="2"/>
        <rect x="385" y="${y + 2}" width="${(130 * s.livingCoveragePct) / 100}" height="10" fill="#16423C" rx="2"/>
        <text x="519" y="${y + 10}" font-family="IBM Plex Mono, monospace" font-size="6.3" fill="#141413">${s.livingCoveragePct}%</text>

        <rect x="535" y="${y + 2}" width="130" height="10" fill="#EFECE6" rx="2"/>
        <rect x="535" y="${y + 2}" width="${(130 * s.housingCoveragePct) / 100}" height="10" fill="${s.housingCoveragePct >= 80 ? '#16423C' : s.housingCoveragePct >= 50 ? '#B45309' : '#9A3412'}" rx="2"/>
        <text x="669" y="${y + 10}" font-family="IBM Plex Mono, monospace" font-size="6.3" fill="#141413">${s.housingCoveragePct}%</text>
      `;
    }).join('')}
  </svg>`;
}

function svgFinancialGapChart(programs, scenario) {
  const maxVal = 420;
  const evals = evaluatePrograms(programs, WEIGHT_PRESETS.baseline.weights, scenario, 0, false);
  const h = evals.length * 30 + 40;
  return `
  <svg viewBox="0 0 700 ${h}" width="100%" xmlns="http://www.w3.org/2000/svg">
    <text x="0" y="13" font-family="IBM Plex Mono, monospace" font-size="7.1" fill="#57534E">Biaya Bruto Tahunan vs. Cakupan Beasiswa (Juta Rp/Thn) · Garis = Buffer Darurat Rp 20 jt (bukan pendapatan)</text>
    <line x1="170" y1="22" x2="680" y2="22" stroke="#C9C1B2" stroke-width="0.8"/>
    ${[0, 100, 200, 300, 400].map((v) => {
      const x = 170 + (v / maxVal) * 420;
      return `<line x1="${x}" y1="22" x2="${x}" y2="${h - 12}" stroke="#EFECE6" stroke-width="0.8"/>
              <text x="${x}" y="${h - 2}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="6.3" fill="#78716C">${v} jt</text>`;
    }).join('')}
    ${evals.map((e, i) => {
      const y = 28 + i * 30;
      const grossM = Math.min(maxVal, e.financial.grossAnnualIdr / 1_000_000);
      const covM = Math.min(maxVal, e.financial.coveredAnnualIdr / 1_000_000);
      const gapM = e.financial.annualGapIdr / 1_000_000;
      const color = e.financial.statusTier === 'Sustainable' ? '#16423C' : e.financial.statusTier === 'Conditional' ? '#B45309' : '#9A3412';
      const tag = e.financial.statusTier === 'Sustainable' ? 'OK' : e.financial.statusTier === 'Conditional' ? 'SYARAT' : 'DEFISIT';
      return `
        <text x="0" y="${y + 10.5}" font-family="Plus Jakarta Sans, sans-serif" font-size="7.4" font-weight="600" fill="#141413">${esc(e.university)}</text>
        <text x="0" y="${y + 19.5}" font-family="IBM Plex Mono, monospace" font-size="6.1" fill="#78716C">${esc(e.country)} · ${e.financial.totalYears} thn · ${e.bondYears} thn bond</text>
        <rect x="170" y="${y + 3}" width="${(grossM / maxVal) * 420}" height="10" fill="#9A3412" opacity="0.84" rx="1"/>
        <rect x="170" y="${y + 3}" width="${(covM / maxVal) * 420}" height="10" fill="#16423C" rx="1"/>
        <text x="692" y="${y + 11}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="6.6" font-weight="600" fill="${color}">Gap ${gapM.toFixed(1)} jt · ${tag}</text>
      `;
    }).join('')}
    <line x1="${170 + (20 / maxVal) * 420}" y1="22" x2="${170 + (20 / maxVal) * 420}" y2="${h - 12}" stroke="#B45309" stroke-width="1.2" stroke-dasharray="3,2"/>
    <text x="${170 + (20 / maxVal) * 420 + 3}" y="29" font-family="IBM Plex Mono, monospace" font-size="6" font-weight="600" fill="#B45309">Buffer Rp 20 jt</text>
  </svg>`;
}

function svgWeightedBarChart(evals, accent) {
  const h = evals.length * 28 + 28;
  return `
  <svg viewBox="0 0 700 ${h}" width="100%" xmlns="http://www.w3.org/2000/svg">
    <text x="0" y="12" font-family="IBM Plex Mono, monospace" font-size="7.0" fill="#57534E">Skor Daya Tarik Strategis (0–10, ≠ Peluang Diterima) · Hijau = Layak · Amber = Bersyarat · Merah = Defisit</text>
    ${evals.map((e, idx) => {
      const y = 22 + idx * 28;
      const w = (e.weightedScore / 10) * 410;
      const barColor = e.eligibleForPrimary && e.rankAmongEligible === 1 ? accent : e.eligibleForPrimary ? '#1E3A5F' : e.financial.statusTier === 'Conditional' ? '#D97706' : '#9A3412';
      const label = e.eligibleForPrimary ? 'LAYAK' : e.financial.statusTier === 'Conditional' ? 'BERSYARAT' : 'DEFISIT';
      const textColor = e.eligibleForPrimary ? '#16423C' : e.financial.statusTier === 'Conditional' ? '#B45309' : '#9A3412';
      return `
        <text x="0" y="${y + 12}" font-family="IBM Plex Mono, monospace" font-size="7.3" font-weight="600" fill="#78716C">#${e.rank}</text>
        <text x="24" y="${y + 12}" font-family="Plus Jakarta Sans, sans-serif" font-size="7.6" font-weight="600" fill="#141413">${esc(e.university)}</text>
        <rect x="172" y="${y + 2}" width="410" height="13.5" fill="#EFECE6" rx="2"/>
        <rect x="172" y="${y + 2}" width="${w}" height="13.5" fill="${barColor}" rx="2"/>
        <text x="590" y="${y + 12}" font-family="IBM Plex Mono, monospace" font-size="7.6" font-weight="600" fill="#141413">${e.weightedScore.toFixed(2)}</text>
        <text x="692" y="${y + 11.5}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="6.1" font-weight="600" fill="${textColor}">${label}</text>
      `;
    }).join('')}
  </svg>`;
}

function svgRiskHeatmap() {
  const cellW = 72;
  const cellH = 36;
  return `
  <svg viewBox="0 0 640 236" width="100%" xmlns="http://www.w3.org/2000/svg">
    <text x="150" y="13" font-family="IBM Plex Mono, monospace" font-size="7.2" fill="#57534E">Dampak (1 = Rendah, 5 = Kritis) →</text>
    <text x="14" y="122" transform="rotate(-90 14 122)" font-family="IBM Plex Mono, monospace" font-size="7.2" fill="#57534E" text-anchor="middle">Probabilitas →</text>
    ${[5, 4, 3, 2, 1].map((prob, r) =>
      [1, 2, 3, 4, 5].map((imp, c) => {
        const x = 60 + c * cellW;
        const y = 24 + r * cellH;
        const score = prob * imp;
        const bg = score >= 20 ? '#F2CFC3' : score >= 12 ? '#F6E7D7' : score >= 6 ? '#EFECE6' : '#E8F1EF';
        const items = RISK_REGISTER.filter((k) => k.probability === prob && k.impact === imp);
        return `
          <rect x="${x}" y="${y}" width="${cellW - 2}" height="${cellH - 2}" fill="${bg}" stroke="#FFFFFF" rx="2"/>
          <text x="${x + 6}" y="${y + 14}" font-family="IBM Plex Mono, monospace" font-size="6.8" font-weight="600" fill="#141413">${items.map((it) => it.id).join(' · ')}</text>
        `;
      }).join(''),
    ).join('')}
    ${[1, 2, 3, 4, 5].map((v, i) => `
      <text x="${60 + i * cellW + 34}" y="218" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="7.2" fill="#57534E">${v}</text>
      <text x="48" y="${24 + (4 - i) * cellH + 21}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="7.2" fill="#57534E">${v}</text>
    `).join('')}
    <g transform="translate(436, 28)">
      <text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="7" font-weight="600" fill="#141413">LEGENDA RISIKO</text>
      ${RISK_REGISTER.map((k, idx) => {
        const label = k.risk.length > 38 ? `${k.risk.slice(0, 37)}…` : k.risk;
        return `
          <text x="0" y="${15 + idx * 22}" font-family="IBM Plex Mono, monospace" font-size="6.5" font-weight="600" fill="#9A3412">${k.id}</text>
          <text x="20" y="${15 + idx * 22}" font-family="Plus Jakarta Sans, sans-serif" font-size="6.3" fill="#44403C">${esc(label)}</text>
        `;
      }).join('')}
    </g>
  </svg>`;
}

function svgSensitivitySlope(sensData) {
  const presets = ['baseline', 'funding_first', 'career_first', 'academic_first'];
  const presetLabels = ['Baseline', 'Funding-First', 'Career-First', 'Academic-Fit'];
  const tracked = [
    { id: 'jp-mext', label: 'Jepang MEXT', color: '#16423C' },
    { id: 'nus-ise-ius', label: 'NUS (IUS)', color: '#0E7490' },
    { id: 'nus-ise-aus', label: 'NUS (AUS)', color: '#1E3A5F' },
    { id: 'nus-ise-st', label: 'NUS (S&T)', color: '#0F766E' },
    { id: 'tw-ncku', label: 'NCKU Taiwan', color: '#B45309' },
    { id: 'ntu-me', label: 'NTU ME', color: '#6B7280' },
    { id: 'de-kit', label: 'KIT Jerman', color: '#9A3412' },
  ];
  const minS = 4.5, maxS = 9.5;
  const px = (i) => 86 + i * 160;
  const py = (s) => 176 - ((Math.max(minS, Math.min(maxS, s)) - minS) / (maxS - minS)) * 136;
  const items = tracked
    .map((t) => {
      const pts = presets.map((p, i) => {
        const found = sensData[p].ordered.find((o) => o.id === t.id);
        const score = found ? found.score : 5;
        return { x: px(i), y: py(score), score };
      });
      return {
        ...t,
        pts,
        labelY: pts[3].y + 3,
        d: pts.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x},${pt.y}`).join(' '),
      };
    })
    .sort((a, b) => a.labelY - b.labelY);
  for (let i = 1; i < items.length; i++) {
    if (items[i].labelY - items[i - 1].labelY < 16.5) items[i].labelY = items[i - 1].labelY + 16.5;
  }
  return `
  <svg viewBox="0 0 700 212" width="100%" xmlns="http://www.w3.org/2000/svg">
    ${[5, 6, 7, 8, 9].map((g) => `
      <line x1="60" y1="${py(g)}" x2="592" y2="${py(g)}" stroke="#EFECE6" stroke-width="0.9"/>
      <text x="52" y="${py(g) + 3}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="6.8" fill="#78716C">${g}.0</text>
    `).join('')}
    ${presets.map((p, i) => `
      <line x1="${px(i)}" y1="28" x2="${px(i)}" y2="182" stroke="#E2DDD3" stroke-dasharray="2,2"/>
      <text x="${px(i)}" y="198" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="7.8" font-weight="600" fill="#141413">${presetLabels[i]}</text>
    `).join('')}
    ${items.map((it) => `
      <path d="${it.d}" fill="none" stroke="${it.color}" stroke-width="2"/>
      ${it.pts.map((pt) => `<circle cx="${pt.x}" cy="${pt.y}" r="3" fill="${it.color}"/>`).join('')}
      <text x="602" y="${it.labelY}" font-family="Plus Jakarta Sans, sans-serif" font-size="6.8" font-weight="600" fill="${it.color}">${it.label} (${it.pts[3].score.toFixed(2)})</text>
    `).join('')}
  </svg>`;
}

// ======================================================
// DOCUMENT 1: INTERNATIONAL UNDERGRADUATE STUDY LANDSCAPE
// ======================================================
const vol1Html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8"/>
<title>International Undergraduate Study Landscape 2028</title>
<style>${baseCss('#1E3A5F', '#EBF0F5', 'VOLUME 01 · INTERNATIONAL STUDY LANDSCAPE 2028')}</style>
</head>
<body>
  <section class="cover">
    <div class="cover-top">
      <span>Laporan Riset Pendidikan Tinggi Internasional</span>
      <span>Vol. 01 / 02 · Intake 2028</span>
    </div>
    <div class="cover-title-block">
      <div class="cover-kicker">Edisi Audit Terpadu · Desember 2026</div>
      <h1 class="cover-title">International Undergraduate Study Landscape 2028</h1>
      <p class="cover-subtitle">Gambaran Umum Studi S1, Negara Tujuan, Audit Beasiswa (${SCHOLARSHIPS.length} Skema), 7 Mekanisme Imigrasi, dan Realitas Finansial untuk Teknik Industri &amp; Teknik Mesin.</p>
      <div class="cover-rule"></div>
      <div class="two-col" style="max-width: 145mm; margin-top: 18px;">
        <div>
          <div class="cover-meta-label">Cakupan Negara</div>
          <div class="cover-meta-val">Singapura · Jepang · Korea Selatan · Taiwan · Jerman · Hungaria</div>
        </div>
        <div>
          <div class="cover-meta-label">Standar Bukti</div>
          <div class="cover-meta-val">${totalCitationCount} Sumber (${officialCitationCount} Web Resmi + ${studentDocCount} Dok. Awal) · ${RESEARCH_ACCESS_DATE}</div>
        </div>
      </div>
    </div>
    <div>
      <div class="cover-meta-grid">
        <div>
          <div class="cover-meta-label">Profil Sasaran</div>
          <div class="cover-meta-val">WNI Lulusan SMA Indonesia</div>
        </div>
        <div>
          <div class="cover-meta-label">Target Disiplin</div>
          <div class="cover-meta-val">ISE (Utama) &amp; ME (Alternatif)</div>
        </div>
        <div>
          <div class="cover-meta-label">Disiplin Finansial</div>
          <div class="cover-meta-val">Buffer Rp 20 jt/thn ≠ Pendapatan</div>
        </div>
      </div>
    </div>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Pengantar &amp; Daftar Isi</div>
      <h2 class="chapter-title">Peta Baca &amp; Transparansi Audit Silang</h2>
      <p class="chapter-deck">Seluruh angka, bond, dan durasi program pada dokumen ini dihasilkan dari satu sumber data terpadu.</p>
    </div>
    <div class="card-accent" style="margin-bottom: 12px;">
      <p class="card-title">Catatan Transparansi Audit P0 (Per ${RESEARCH_ACCESS_DATE})</p>
      <p style="margin-bottom:0;">Ketiga dokumen awal siswa (<code>P01</code> umum.pdf, <code>P02</code> NUS.pdf, <code>P03</code> NTU.pdf) telah diaudit terhadap <strong>${officialCitationCount} sumber resmi Tier 1 &amp; 2</strong> (register <strong>A1–A${totalAuditCount}</strong>). Koreksi utama meliputi: <strong>NUS IUS/AUS/S&amp;T dipisahkan</strong> (S&amp;T bond 6 tahun, overlap MOE TG perlu konfirmasi tertulis), <strong>tunjangan laptop ≠ kas relokasi</strong>, <strong>tidak ada beasiswa yang menjamin pekerjaan</strong>, <strong>cadangan darurat Rp 20 jt/thn tidak pernah menutup defisit rutin maupun awal</strong> (A15), amandemen <strong>Taiwan Foreign Talent Act 2026</strong> (ARC kerja terbuka 2 tahun), diskrepansi biaya KAIST (A13), dan kalender <strong>MEXT FY2028 vs FY2029</strong> (A14).</p>
    </div>
    <div style="margin: 12px 0;">
      ${[
        ['01', 'Memahami Jalur Studi S1 Internasional', 'Admisi, beasiswa, subsidi kuliah, bond & tidak adanya jaminan kerja'],
        ['02', 'Memilih Disiplin Teknik: ME vs. ISE', 'Kurikulum, fondasi matematika, komputasi & jalur karier'],
        ['03', 'Analisis Enam Negara Tujuan', 'Profil komprehensif Singapura, Jepang, Korea, Taiwan, Jerman, Hungaria'],
        ['04', 'Audit Beasiswa Internasional', `${SCHOLARSHIPS.length} skema: tipe kuliah, durasi, bond, restriksi ganda & jaminan kerja`],
        ['05', 'Realitas Finansial & Durasi Riil', 'Biaya rutin, kedatangan awal, 4 tier & skenario penuh/parsial/ditolak'],
        ['06', 'Imigrasi: 7 Mekanisme Terpisah', 'Bond, TG, izin cari kerja, visa utama, alternatif, rekrutmen & jaminan'],
        ['07', 'Evaluasi Komparatif Negara (10D)', 'Matriks makro lintas 6 negara'],
        ['08', 'Register Risiko & Mitigasi', 'Peta panas probabilitas-dampak R1–R7'],
        ['09', 'Peta Jalan Persiapan 2028', 'Garis waktu kondisional hingga relokasi'],
        ['10', 'Ringkasan Lanskap & Daftar Pustaka', `${totalCitationCount} referensi (${officialCitationCount} resmi + ${studentDocCount} dok. awal)`],
      ].map(([n, t, d]) => `<div class="toc-item"><span><span class="toc-num">${n}</span><strong>${t}</strong></span><span class="small">${d}</span></div>`).join('')}
    </div>
    <div class="figure">
      <div class="small" style="margin-bottom:5px;"><strong>Gambar 1.1</strong> — Alur Keputusan Menyeluruh Mahasiswa Internasional S1 (Admisi hingga Izin Kerja)</div>
      ${svgPathwayDiagram('#1E3A5F')}
      <div class="figure-caption">Kotak merah menandai gerbang finansial keras. Penawaran kuliah tanpa pendanaan berkelanjutan tidak boleh diterima.</div>
    </div>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 01</div>
      <h2 class="chapter-title">Memahami Jalur Studi S1 Internasional</h2>
      <p class="chapter-deck">Membedakan diterima kuliah, subsidi kuliah, beasiswa penuh, ikatan dinas, dan izin kerja.</p>
    </div>
    <div class="two-col">
      <div class="card">
        <div class="card-title">Admisi Universitas vs. Seleksi Beasiswa</div>
        <p><strong>Admisi</strong> menilai kelayakan akademik (rapor, sains/matematika, IELTS/TOEFL, atau ujian masuk). <strong>Beasiswa</strong> menilai potensi unggulan, kepemimpinan, esai, wawancara, dan kuota. Sangat mungkin pelamar <em>diterima</em> tetapi <em>tidak didanai</em>.</p>
      </div>
      <div class="card">
        <div class="card-title">Tiga Lapis Uang Kuliah Internasional</div>
        <p>(1) Tarif penuh non-subsidi (mis. ~S$40.600/thn di Singapura), (2) Tarif tersubsidi pemerintah (MOE TG: S$18.050/thn), dan (3) Pembebasan penuh melalui beasiswa. Jerman Baden-Württemberg tetap memungut €1.500/semester dari non-EU.</p>
      </div>
    </div>
    <h3>Empat Distingsi Finansial &amp; Hukum Kritis</h3>
    <table>
      <thead><tr><th style="width:26%">Istilah</th><th style="width:37%">Arti Sebenarnya</th><th style="width:37%">Kesalahan Asumsi yang Umum</th></tr></thead>
      <tbody>
        <tr><td><strong>Tuition Waiver vs. Fully Funded</strong></td><td><em>Waiver</em> hanya menghapus biaya kuliah; <em>fully funded</em> menutup kuliah, hidup, hunian, asuransi, dan tiket awal.</td><td>Mengira bebas kuliah di Hungaria/Korea otomatis nol pengeluaran.</td></tr>
        <tr><td><strong>Tuition Grant vs. Beasiswa</strong></td><td>Subsidi pemerintah (mis. MOE SG) menyisakan tagihan kuliah + seluruh biaya hidup.</td><td>Menyamakan MOE TG dengan beasiswa AUS atau S&amp;T.</td></tr>
        <tr><td><strong>Ikatan Kerja (Bond) vs. Jaminan Kerja</strong></td><td>Bond adalah <em>kewajiban</em> bekerja (3 thn MOE TG; <strong>6 thn NUS S&amp;T</strong>), bukan penempatan kerja otomatis.</td><td>Mengira bond menjamin lolos visa kerja/EP pasca-lulus.</td></tr>
        <tr><td><strong>Buffer Darurat vs. Pendapatan</strong></td><td>Cadangan darurat Rp 20 jt/thn adalah penyangga risiko tak terduga, bukan kas rutin.</td><td>Memakai tabungan darurat untuk menutupi defisit struktural tahunan.</td></tr>
      </tbody>
    </table>
    <div class="card">
      <div class="card-title">Patokan Kurs Konversi Referensi (Per ${RESEARCH_ACCESS_DATE})</div>
      <p class="mono" style="margin:0; font-size:7.6pt;">${Object.values(FX_RATES).map((x) => x.label).join(' &nbsp;·&nbsp; ')}</p>
      <p class="small" style="margin:4px 0 0 0;">Kurs indikatif perencanaan; sensitivitas depresiasi Rupiah <strong>+5%, +10%, dan +15%</strong> diuji penuh di Volume 02.</p>
    </div>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 02</div>
      <h2 class="chapter-title">Memilih Disiplin Teknik: Mesin vs. Industri &amp; Sistem</h2>
      <p class="chapter-deck">Perbandingan kurikulum, fondasi matematika, komputasi, dan penyerapan industri.</p>
    </div>
    <table>
      <thead><tr><th style="width:22%">Dimensi</th><th style="width:39%">Mechanical Engineering (ME)</th><th style="width:39%">Industrial &amp; Systems Engineering (ISE)</th></tr></thead>
      <tbody>
        ${DISCIPLINE_MATRIX.map((r) => `<tr><td><strong>${esc(r.dimension)}</strong></td><td>${esc(r.mechanical)}</td><td>${esc(r.industrial)}</td></tr>`).join('')}
      </tbody>
    </table>
    <div class="card-accent">
      <p class="card-title">Catatan Ketersediaan Program</p>
      <p style="margin:0;"><strong>NUS</strong> dan <strong>KAIST</strong> menawarkan ISE murni berbahasa Inggris. <strong>NTU</strong> tidak memiliki S1 mandiri ISE — jalur terdekat adalah <em>B.Eng. Mechanical Engineering (Systems Engineering Spec.)</em>. <strong>Jepang MEXT Gakubu</strong> unggul di Teknik Mesin/Presisi.</p>
    </div>
  </section>

  ${[0, 2, 4].map((startIdx) => {
    const pair = COUNTRIES.slice(startIdx, startIdx + 2);
    return `
    <section class="chapter">
      <div class="chapter-header">
        <div class="chapter-num">Bab 03 · Profil Negara (${startIdx + 1}–${startIdx + 2} dari 6)</div>
        <h2 class="chapter-title">${pair.map((c) => c.name).join(' &amp; ')}</h2>
        <p class="chapter-deck">Ekosistem pendidikan, bahasa, biaya, imigrasi, industri, dan keterbatasan utama.</p>
      </div>
      ${pair.map((c) => `
        <div class="card" style="margin-bottom:12px; background:#FFFFFF;">
          <div style="display:flex; justify-content:space-between; border-bottom:1px solid #E2DDD3; padding-bottom:5px; margin-bottom:7px;">
            <div>
              <span class="mono" style="font-size:7.2pt; color:#1E3A5F;">${esc(c.flagCode)} · ${esc(c.region.toUpperCase())}</span>
              <h3 style="margin:2px 0 0 0; font-size:13pt; color:#141413;">${esc(c.name)}</h3>
            </div>
            <div style="text-align:right; max-width:95mm;">
              <div class="small"><strong>${esc(c.headline)}</strong></div>
              <div class="cite">Sumber: ${c.citationIds.join(', ')}</div>
            </div>
          </div>
          <div class="two-col" style="margin:3px 0; font-size:7.4pt;">
            <div>
              <p><strong>Ekosistem:</strong> ${esc(c.educationEcosystem)} <em>(${esc(c.keyUniversities.join('; '))})</em></p>
              <p><strong>Program:</strong> ${esc(c.recommendedPrograms.join('; '))}</p>
              <p><strong>Bahasa:</strong> ${esc(c.teachingLanguage)} | <em>Kerja:</em> ${esc(c.jobLanguage)}</p>
              <p><strong>Beasiswa:</strong> ${esc(c.scholarshipSummary)}</p>
              <p><strong>Biaya:</strong> ${esc(c.tuitionRangeAnnual)} · Hidup: ${esc(c.livingCostMonthly)}</p>
            </div>
            <div>
              <p><strong>Paruh Waktu:</strong> ${esc(c.partTimeRule)}</p>
              <p><strong>Izin Pasca-Lulus:</strong> ${esc(c.postStudyPermit)}</p>
              <p><strong>Jalur Visa Kerja:</strong> ${esc(c.workPermitPath)}</p>
              <p><strong>Industri:</strong> ${esc(c.industrialEcosystem)}</p>
              <p><strong>Keamanan:</strong> ${esc(c.safetyEnvironment)} ${esc(c.integrationNote)}</p>
            </div>
          </div>
          <div class="two-col" style="margin:5px 0 0 0; padding-top:5px; border-top:1px dotted #C9C1B2; font-size:7.2pt;">
            <div><strong class="status-good">Kelebihan:</strong> ${c.advantages.map(esc).join(' · ')}</div>
            <div><strong class="status-warn">Risiko:</strong> ${c.disadvantages.map(esc).join(' · ')}</div>
          </div>
        </div>
      `).join('')}
    </section>`;
  }).join('')}

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 04</div>
      <h2 class="chapter-title">Audit Beasiswa: Bond, Restriksi &amp; Cakupan Riil</h2>
      <p class="chapter-deck">Audit ${SCHOLARSHIPS.length} skema dengan tipe subsidi/waiver, durasi cakupan, restriksi beasiswa ganda, dan ketiadaan jaminan kerja.</p>
    </div>
    <div class="figure">
      <div class="small" style="margin-bottom:5px;"><strong>Gambar 4.1</strong> — Persentase Estimasi Cakupan Kuliah, Biaya Hidup, dan Asrama/Hunian</div>
      ${svgScholarshipCoverageChart()}
    </div>
    <div class="two-col" style="margin-bottom:7px;">
      <div class="card-alert" style="font-size:7.2pt;">
        <strong>Koreksi P0 NUS IUS/AUS/S&amp;T (A4, A10 &amp; A15):</strong> S&amp;T mewajibkan <strong>bond 6 tahun</strong> di perusahaan terdaftar SG + MOE TG (overlap perlu konfirmasi tertulis). <strong>NUS IUS</strong> &amp; <strong>AUS</strong> tidak memiliki bond beasiswa terpisah (hanya 3 thn MOE TG). Tunjangan laptop S$1.750 dicatat terpisah dan bukan kas relokasi. Ketiganya <strong>tidak menjamin pekerjaan</strong>.
      </div>
      <div class="card-alert" style="font-size:7.2pt;">
        <strong>Konflik Yuridis RI (A9):</strong> <em>BIM</em> &amp; <em>Beasiswa Garuda S1</em> mewajibkan kembali ke Indonesia pasca-lulus (panduan Garuda: 2× masa studi + penyesuaian), bertentangan dengan target bekerja langsung di luar negeri.
      </div>
    </div>
    <table style="font-size:6.6pt;">
      <thead>
        <tr>
          <th style="width:20%">Skema &amp; Tipe Kuliah</th>
          <th style="width:12%">Negara &amp; Durasi</th>
          <th style="width:20%">Bond &amp; Jaminan Kerja</th>
          <th style="width:24%">Restriksi Ganda / Pulang</th>
          <th style="width:12%">IPK</th>
          <th style="width:12%">Status</th>
        </tr>
      </thead>
      <tbody>
        ${SCHOLARSHIPS.map((s) => `
          <tr class="${s.confirmationStatus === 'Perlu Konfirmasi Resmi' ? 'p0-row' : ''}">
            <td><strong>${esc(s.name)}</strong><br><span class="cite">[${s.citationId}]</span> · ${esc(s.tuitionType)}</td>
            <td>${esc(s.country)}<br><span class="small">${esc(s.coverageDuration)}</span></td>
            <td>${esc(s.bond)}<br><span class="small">${esc(s.employmentGuarantee)}</span></td>
            <td><strong>Ganda:</strong> ${esc(s.concurrentRestriction)}<br><strong>Pulang:</strong> ${esc(s.returnHomeObligation)}</td>
            <td>${esc(s.gpaRenewal)}</td>
            <td class="${s.status === 'Target Utama' ? 'status-good' : (s.status === 'Tidak Layak Mandiri' || s.status === 'Konflik Tujuan (Wajib Pulang)') ? 'status-warn' : ''}">${esc(s.status)}<br><span class="small">${esc(s.confirmationStatus)}</span></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 05</div>
      <h2 class="chapter-title">Realitas Finansial, Durasi Riil &amp; Tiga Skenario</h2>
      <p class="chapter-deck">Buffer darurat Rp 20 jt/thn dipisahkan dari pendapatan; biaya awal satu kali dipisahkan dari kas rutin.</p>
    </div>
    <div class="figure">
      <div class="small" style="margin-bottom:4px;"><strong>Gambar 5.1</strong> — Biaya Bruto Tahunan vs. Cakupan Beasiswa Penuh (${evalsFull.length} Jalur Evaluasi)</div>
      ${svgFinancialGapChart(PROGRAM_EVALUATIONS, 'fully_funded')}
    </div>
    <table style="font-size:6.9pt;">
      <thead>
        <tr>
          <th style="width:22%">Jalur &amp; Durasi Riil</th>
          <th class="num" style="width:12%">Bruto/Thn</th>
          <th class="num" style="width:12%">Penuh/Thn</th>
          <th class="num" style="width:11%">Awal (1×)</th>
          <th class="num" style="width:12%">Parsial/Thn</th>
          <th class="num" style="width:13%">Ditolak/Thn</th>
          <th style="width:18%">Klasifikasi (Penuh)</th>
        </tr>
      </thead>
      <tbody>
        ${evalsFull.map((item) => {
          const p2 = evalsPartial.find((x) => x.id === item.id);
          const p3 = evalsRejected.find((x) => x.id === item.id);
          const cls = item.financial.statusTier === 'Sustainable' ? 'status-good' : item.financial.statusTier === 'Conditional' ? 'status-amber' : 'status-warn';
          return `<tr>
            <td><strong>${esc(item.university)}</strong><br><span class="small">${esc(item.country)} · ${item.financial.totalYears} thn · ${item.bondYears} thn bond</span></td>
            <td class="num">${formatIdrMillions(item.financial.grossAnnualIdr)}</td>
            <td class="num ${cls}">${formatIdrMillions(item.financial.annualGapIdr)}</td>
            <td class="num">${formatIdrMillions(item.financial.initialSettlementGapIdr)}</td>
            <td class="num">${formatIdrMillions(p2.financial.annualGapIdr)}</td>
            <td class="num">${formatIdrMillions(p3.financial.annualGapIdr)}</td>
            <td class="${cls}">${esc(item.financial.statusLabel)}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
    <p class="small" style="margin-top:-4px;">Catatan: Kolom <strong>Awal (1×)</strong> mengecualikan tunjangan laptop/komputer (mis. S$1.750 pada NUS/NTU dicatat terpisah dan tidak mengurangi biaya kedatangan).</p>
    <div class="card-alert">
      <p class="card-title">Temuan Utama Setelah Pemisahan Dana Darurat &amp; Biaya Awal</p>
      <p style="margin:0;">Di bawah skenario penuh tanpa dana tambahan (0 rutin / 0 awal), <strong>0 dari ${evalsFull.length} jalur</strong> lulus nol defisit total. <strong>Jepang MEXT Gakubu</strong> adalah satu-satunya jalur dengan defisit rutin <strong>Rp 0/thn</strong>, namun tetap memerlukan dana kedatangan satu kali <strong>Rp 10,2 jt</strong> di luar tiket. Di Singapura, <strong>NUS IUS</strong> (±Rp 7,1 jt/thn), <strong>NUS S&amp;T</strong> (±Rp 23,5 jt/thn), dan <strong>NUS AUS</strong> (±Rp 35,4 jt/thn) semuanya defisit pada asrama standar.</p>
    </div>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 06 &amp; Bab 07</div>
      <h2 class="chapter-title">7 Mekanisme Imigrasi &amp; Matriks Negara (10D)</h2>
      <p class="chapter-deck">Memisahkan bond beasiswa, kewajiban Tuition Grant, izin cari kerja, visa kerja, dan realitas rekrutmen.</p>
    </div>
    <table style="font-size:6.3pt;">
      <thead>
        <tr>
          <th style="width:10%">Negara</th>
          <th style="width:12%">1. Bond Beas.</th>
          <th style="width:12%">2. Kewaj. TG</th>
          <th style="width:13%">3. Cari Kerja</th>
          <th style="width:14%">4. Visa Utama</th>
          <th style="width:12%">5. Alternatif</th>
          <th style="width:15%">6. Rekrutmen</th>
          <th style="width:12%">7. Jaminan</th>
        </tr>
      </thead>
      <tbody>
        ${IMMIGRATION_REALITY.map((row) => `
          <tr>
            <td><strong>${esc(row.country)}</strong><br><span class="cite">[${row.sourceId}]</span></td>
            <td>${esc(row.scholarshipBond)}</td>
            <td>${esc(row.tuitionGrantObligation)}</td>
            <td>${esc(row.jobSearchPermit)}</td>
            <td>${esc(row.primaryWorkPass)}</td>
            <td>${esc(row.alternativePass)}</td>
            <td>${esc(row.employerRecruitmentReality)}</td>
            <td class="status-warn">${esc(row.guaranteedEmployment)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <p class="small"><strong>Akreditasi Rekayasa:</strong> ${STUDENT_PROFILE_AUDIT.accreditationCodes.map((a) => `${a.country}: <em>${a.body}</em>`).join(' · ')}.</p>
    <div style="break-inside:avoid;margin-top:10px;">
      <h3>Matriks Evaluasi Komparatif Negara Makro (10 Dimensi · Skala 1–10)</h3>
      <table style="font-size:7pt;">
        <thead>
          <tr>
            <th style="width:16%">Negara</th>
            <th class="num">Beas.</th><th class="num">Finan.</th><th class="num">Akad.</th><th class="num">Kurik.</th><th class="num">Kerja</th>
            <th class="num">Imig.</th><th class="num">Bhs.</th><th class="num">Indus.</th><th class="num">Aman</th><th class="num">Mob.</th><th class="num">Rerata</th>
          </tr>
        </thead>
        <tbody>
          ${COUNTRIES.map((c) => {
            const vals = Object.values(c.scores);
            const avg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2);
            return `<tr>
              <td><strong>${esc(c.name)}</strong></td>
              <td class="num">${c.scores.scholarship.toFixed(1)}</td><td class="num">${c.scores.financial.toFixed(1)}</td>
              <td class="num">${c.scores.academic.toFixed(1)}</td><td class="num">${c.scores.curriculum.toFixed(1)}</td>
              <td class="num">${c.scores.employment.toFixed(1)}</td><td class="num">${c.scores.immigration.toFixed(1)}</td>
              <td class="num">${c.scores.language.toFixed(1)}</td><td class="num">${c.scores.industry.toFixed(1)}</td>
              <td class="num">${c.scores.safety.toFixed(1)}</td><td class="num">${c.scores.mobility.toFixed(1)}</td>
              <td class="num"><strong>${avg}</strong></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      <div class="callout" style="margin-top:8px;">
        <div class="callout-title">Pembacaan Penting Matriks Makro 10D</div>
        <p style="margin:0;font-size:7.6pt;">Skor rata-rata makro menempatkan Singapura di posisi puncak (<strong>${sgMacroAvg}</strong>) karena kekuatan bahasa Inggris, ekosistem industri, dan kurikulum. Namun keputusan akhir <em>tidak</em> memakai rata-rata makro tanpa filter — <strong>Volume 02</strong> menguji setiap jalur program terhadap kendala keras finansial, bond 6 tahun NUS S&amp;T, dan durasi riil.</p>
      </div>
    </div>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 08 &amp; Bab 09</div>
      <h2 class="chapter-title">Register Risiko &amp; Peta Jalan Persiapan 2028</h2>
      <p class="chapter-deck">Prioritisasi probabilitas-dampak dan jadwal kondisional menuju pendaftaran 2028.</p>
    </div>
    <div class="figure">
      <div class="small" style="margin-bottom:4px;"><strong>Gambar 8.1</strong> — Peta Panas Probabilitas × Dampak</div>
      ${svgRiskHeatmap()}
    </div>
    <table style="font-size:7pt;">
      <thead><tr><th style="width:5%">ID</th><th style="width:31%">Risiko Utama</th><th class="num" style="width:7%">P×I</th><th style="width:19%">Terdampak</th><th style="width:38%">Mitigasi</th></tr></thead>
      <tbody>
        ${RISK_REGISTER.map((r) => `<tr><td class="mono"><strong>${r.id}</strong></td><td>${esc(r.risk)}</td><td class="num ${r.probability * r.impact >= 16 ? 'status-warn' : ''}">${r.probability * r.impact}</td><td>${esc(r.affected)}</td><td>${esc(r.mitigation)}</td></tr>`).join('')}
      </tbody>
    </table>
    <h3>Peta Jalan Kronologis (Kondisional Kalender Resmi 2028)</h3>
    <table style="font-size:6.9pt;">
      <thead><tr><th style="width:17%">Periode</th><th style="width:20%">Tahap</th><th style="width:42%">Aksi Utama</th><th style="width:21%">Catatan</th></tr></thead>
      <tbody>
        ${ROADMAP_2028.map((m) => `<tr><td class="mono"><strong>${esc(m.period)}</strong></td><td>${esc(m.phase)}</td><td>${m.actions.map(esc).join(' • ')}</td><td class="small">${esc(m.conditionalNote)}</td></tr>`).join('')}
      </tbody>
    </table>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 10 &amp; Lampiran</div>
      <h2 class="chapter-title">Ringkasan Lanskap &amp; Daftar Pustaka Resmi (${totalCitationCount} Sumber)</h2>
      <p class="chapter-deck">Kesimpulan lintas negara dan seluruh rujukan Tier 1, Tier 2, serta dokumen awal siswa.</p>
    </div>
    <div class="card-accent" style="margin-bottom:8px;">
      <p style="margin:0;"><strong>Kesimpulan Makro:</strong> <strong>Jepang MEXT Gakubu</strong> (siklus primer FY2029 bagi lulusan pertengahan 2028; cek pengecualian FY2028) unggul mutlak dalam keberlanjutan rutin (<strong>Rp 0/thn</strong> &amp; 0 thn bond), tetapi tetap memerlukan dana awal satu kali <strong>Rp 10,2 jt</strong>. <strong>Singapura (NUS ISE — IUS/AUS/S&amp;T)</strong> unggul akademik namun bersyarat (defisit rutin &amp; awal; laptop S$1.750 ≠ kas relokasi; bond 6 thn pada S&amp;T perlu konfirmasi tertulis; EP 2027 S$6.000 tanpa jaminan kerja). <strong>Taiwan MOE</strong> kini ditopang amandemen Foreign Talent Act 2026 (2 thn open-work ARC) tetapi kuliah NCKU IIM bermuatan Mandarin &amp; defisit rutin Rp 17,6 jt/thn. <strong>Jerman S1</strong> ditolak kendala finansial keras.</p>
    </div>
    <table style="font-size:6.2pt;">
      <thead><tr><th style="width:5%">ID</th><th style="width:9%">Peran</th><th style="width:22%">Institusi</th><th style="width:27%">Judul</th><th style="width:37%">URL / Berkas &amp; Status</th></tr></thead>
      <tbody>
        ${CITATIONS.map((c) => `<tr><td class="mono"><strong>${c.id}</strong></td><td class="mono">${esc(c.evidenceRole)}</td><td>${esc(c.org)}</td><td>${esc(c.title)}</td><td class="mono" style="word-break:break-all;">${esc(c.url)}<br><span style="color:#78716C;">${esc(c.updated)}</span></td></tr>`).join('')}
      </tbody>
    </table>
  </section>
</body>
</html>`;

// ======================================================
// DOCUMENT 2: THE OPTIMAL UNDERGRADUATE PATHWAY 2028
// ======================================================
const vol2Html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8"/>
<title>The Optimal Undergraduate Pathway 2028</title>
<style>${baseCss('#16423C', '#E8F1EF', 'VOLUME 02 · THE OPTIMAL UNDERGRADUATE PATHWAY 2028')}</style>
</head>
<body>
  <section class="cover" style="background:#F4F6F5;">
    <div class="cover-top">
      <span>Buku Panduan Keputusan &amp; Eksekusi Strategis</span>
      <span>Vol. 02 / 02 · Intake 2028</span>
    </div>
    <div class="cover-title-block">
      <div class="cover-kicker">Edisi Audit Berbasis Bukti · Desember 2026</div>
      <h1 class="cover-title">The Optimal Undergraduate Pathway 2028</h1>
      <p class="cover-subtitle">Evaluasi ${PROGRAM_EVALUATIONS.length} Jalur Program (Memisahkan NUS IUS / AUS 3 Thn vs. S&amp;T 6 Thn), Portofolio Riset Jujur 9 Bagian, Uji Kurs +5%/+10%/+15%, dan Rubrik Penilaian 8 Kriteria.</p>
      <div class="cover-rule"></div>
      <div class="card-accent" style="max-width:152mm; background:#FFFFFF;">
        <div class="cover-meta-label" style="color:#16423C;">Tesis Keputusan Resmi Setelah Audit</div>
        <p style="font-size:9.2pt; margin:4px 0 0 0;">
          <strong>Primary Pathway:</strong> Jepang — MEXT Gakubu (5 thn, 0 thn bond, <strong>Rp 0 rutin</strong>; tetap butuh <strong>Rp 10,2 jt awal 1×</strong>; siklus primer FY2029).<br/>
          <strong>Secondary (Bersyarat):</strong> NUS B.Eng. ISE — <strong>IUS</strong> / <strong>AUS</strong> (3 thn MOE TG) vs. <strong>S&amp;T</strong> (<strong>6 thn bond</strong>, perlu konfirmasi tertulis).<br/>
          <strong>Contingency:</strong> NCKU Taiwan MOE (2 thn open-work ARC per 2026, tapi kuliah Mandarin) atau PTN Top Indonesia (UI/ITB/UGM).<br/>
          <strong>Ditolak Mandiri:</strong> KIT Jerman, BME Hungaria &amp; KAIST tanpa sponsor eksternal.
        </p>
      </div>
    </div>
    <div>
      <div class="cover-meta-grid">
        <div>
          <div class="cover-meta-label">Disiplin Finansial</div>
          <div class="cover-meta-val">Buffer Rp 20 jt ≠ Pendapatan</div>
        </div>
        <div>
          <div class="cover-meta-label">Metodologi</div>
          <div class="cover-meta-val">8 Kriteria + Rubrik + 4 Preset</div>
        </div>
        <div>
          <div class="cover-meta-label">Tanggal Audit</div>
          <div class="cover-meta-val">${RESEARCH_ACCESS_DATE}</div>
        </div>
      </div>
    </div>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Struktur Keputusan</div>
      <h2 class="chapter-title">Daftar Isi &amp; Kerangka Pengambilan Keputusan</h2>
      <p class="chapter-deck">Setiap jalur diuji terhadap kendala keras finansial, bond kontrak, dan keyakinan bukti secara terpisah.</p>
    </div>
    <div style="margin: 12px 0;">
      ${[
        ['01', 'Profil Keputusan Pribadi', 'Kendala keras vs. preferensi; pemisahan buffer darurat'],
        ['02', 'Audit Integritas Riset (9 Bagian)', 'Eco-paving, OPSI sosiologi & NATO tanpa klaim fiktif'],
        ['03', `Perbandingan ${PROGRAM_EVALUATIONS.length} Jalur Program`, 'Memisahkan NUS IUS / AUS 3 thn vs S&T 6 thn + durasi riil'],
        ['04', 'Strategi Portofolio Beasiswa', 'Lapis utama, sekunder bersyarat & ditolak'],
        ['05', 'Uji Stres Kurs (+5%/+10%/+15%)', 'Jadwal per tahun + biaya kedatangan satu kali (≠ laptop)'],
        ['06', 'Realitas Karier & Hambatan Visa', 'EP 2027 S$6.000, Taiwan 2026 & tanpa jaminan kerja'],
        ['07', 'Rubrik 8 Kriteria & Sensitivitas', 'Skor ≠ peluang admisi, keyakinan bukti & 4 preset'],
        ['08', 'Rekomendasi Strategis Resmi', 'Primary, Secondary, Contingency & Rejected'],
        ['09', 'Cetak Biru Eksekusi Pribadi', 'Roadmap 2026–2028 & playbook jujur NUS/NTU'],
        ['10', `7 Pertanyaan & Audit A1–A${totalAuditCount}`, 'Daftar uji akhir, koreksi P0 & referensi'],
      ].map(([n, t, d]) => `<div class="toc-item"><span><span class="toc-num">${n}</span><strong>${t}</strong></span><span class="small">${d}</span></div>`).join('')}
    </div>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 01 &amp; Bab 02</div>
      <h2 class="chapter-title">Profil Keputusan &amp; Audit Integritas Riset (9 Bagian)</h2>
      <p class="chapter-deck">Koreksi A8: menghapus seluruh klaim metodologi stokastik/OR yang tidak benar-benar dilakukan.</p>
    </div>
    <div class="card-accent" style="margin-bottom:8px;">
      <div class="card-title">Status Profil &amp; Unique Value Proposition Jujur (P02 &amp; P03)</div>
      <p style="font-size:7.6pt; margin:0 0 3px 0;"><strong>Informatika:</strong> ${esc(STUDENT_PROFILE_AUDIT.informaticsScore)} &nbsp;·&nbsp; <strong>Matematika &amp; Sains:</strong> ${esc(STUDENT_PROFILE_AUDIT.mathScienceScore)}</p>
      <p style="font-size:7.5pt; margin:0;">${esc(STUDENT_PROFILE_AUDIT.uvp)}</p>
    </div>
    ${STUDENT_PROFILE_AUDIT.researchPortfolios.map((rp) => `
      <div class="card" style="margin-bottom:8px; background:#FFFFFF;">
        <div style="display:flex; justify-content:space-between; border-bottom:1px solid #E2DDD3; padding-bottom:3px; margin-bottom:5px;">
          <strong style="font-size:8.6pt; color:#141413;">${esc(rp.title)}</strong>
          <span class="mono" style="font-size:6.3pt; color:#9A3412;">${esc(rp.verificationBadge)}</span>
        </div>
        <div class="two-col" style="font-size:6.8pt; gap:8px; margin:0;">
          <div>
            <p><strong>1. Tujuan Asli:</strong> ${esc(rp.originalObjective)}</p>
            <p><strong>2. Pertanyaan:</strong> ${esc(rp.researchQuestion)}</p>
            <p><strong>3. Metodologi Aktual:</strong> ${esc(rp.actualMethodology)}</p>
            <p><strong>4. Data &amp; Bukti Aktual:</strong> ${esc(rp.actualDataAndEvidence)}</p>
          </div>
          <div>
            <p><strong>5. Hasil Terbukti:</strong> ${esc(rp.demonstratedResults)}</p>
            <p><strong>6. Keterampilan:</strong> ${rp.skillsDeveloped.map(esc).join(' · ')}</p>
            <p><strong>7. Kaitan IE/ISE:</strong> ${esc(rp.ieConnection)}</p>
            <p><strong>8. Kaitan ME:</strong> ${esc(rp.meConnection)}</p>
          </div>
        </div>
        <div class="card-amber" style="margin-top:4px; padding:4px 7px; font-size:6.6pt;">
          <strong>9. Pengembangan Lanjutan (BELUM DILAKUKAN):</strong> ${esc(rp.prospectiveExtensions)}
        </div>
      </div>
    `).join('')}
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 03 &amp; Bab 04</div>
      <h2 class="chapter-title">Perbandingan ${PROGRAM_EVALUATIONS.length} Jalur Program &amp; Portofolio Beasiswa</h2>
      <p class="chapter-deck">NUS ISE dipisah tegas antara IUS, AUS (3 thn MOE TG), dan S&amp;T (6 thn bond + wajib konfirmasi tertulis). Tunjangan laptop dipisahkan dari kas kedatangan.</p>
    </div>
    <table style="font-size:6.9pt;">
      <thead>
        <tr>
          <th style="width:4%">#</th>
          <th style="width:24%">Kampus, Program &amp; Durasi</th>
          <th style="width:8%">Bond</th>
          <th class="num" style="width:8%">Skor*</th>
          <th class="num" style="width:12%">Rutin/Thn</th>
          <th class="num" style="width:11%">Awal (1×)</th>
          <th class="num" style="width:13%">Total Durasi</th>
          <th style="width:20%">Status &amp; Keyakinan</th>
        </tr>
      </thead>
      <tbody>
        ${evalsFull.map((item) => {
          const cls = item.financial.statusTier === 'Sustainable' ? 'status-good' : item.financial.statusTier === 'Conditional' ? 'status-amber' : 'status-warn';
          const eligText = item.eligibleForPrimary ? 'Layak Primer' : item.financial.statusTier === 'Conditional' ? 'Bersyarat' : 'Defisit';
          return `<tr>
            <td class="mono">${item.rank}</td>
            <td><strong>${esc(item.university)}</strong><br><span class="small">${esc(item.program)} · ${item.financial.totalYears} thn (${esc(item.duration.durationNote)}) · Admisi: ${esc(item.admissionCompetitiveness)}</span></td>
            <td class="mono ${item.bondYears >= 6 ? 'status-warn' : item.bondYears === 0 ? 'status-good' : ''}">${item.bondYears} thn${item.requiresWrittenConfirmation ? '*' : ''}</td>
            <td class="num"><strong>${item.weightedScore.toFixed(2)}</strong></td>
            <td class="num ${cls}">${formatIdrMillions(item.financial.netAnnualGapAfterApprovedIdr)}</td>
            <td class="num">${formatIdrMillions(item.financial.netInitialSettlementGapIdr)}</td>
            <td class="num">${formatIdrMillions(item.financial.cumulativeNetTotalGapIdr)}</td>
            <td><span class="${cls}">${esc(item.financial.statusLabel)}</span><br><span class="small">Yakin: ${item.confidenceSummary.overall} · ${eligText}</span></td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
    <p class="small">*Skor adalah daya tarik strategis berbobot (bukan peluang diterima). Tanda bintang pada bond menandakan kewajiban <strong>konfirmasi tertulis</strong> sebelum menerima tawaran (NUS S&amp;T vs. MOE TG di A10; Stipendium Hungaricum 2028 via Kemdiktisaintek). Tunjangan laptop/komputer (S$1.750 pada NUS/NTU) <strong>tidak</strong> mengurangi biaya kedatangan. NTU dievaluasi pada <em>B.Eng. Mechanical Engineering (Systems Spec.)</em> karena tidak memiliki S1 mandiri ISE (Audit A2).</p>
    <div class="three-col">
      <div class="card-accent">
        <div class="card-title">Lapis 1 · Utama (Rp 0 Rutin)</div>
        <p class="small" style="margin:0;"><strong>MEXT Gakubu (5 thn)</strong> — satu-satunya Rp 0/thn rutin &amp; bebas bond, namun tetap butuh <strong>Rp 10,2 jt dana awal 1×</strong> sebelum layak penuh.</p>
      </div>
      <div class="card">
        <div class="card-title">Lapis 2 · Sekunder (Bersyarat)</div>
        <p class="small" style="margin:0;"><strong>NUS IUS / AUS / S&amp;T &amp; NCKU</strong> — unggul akademik tetapi seluruhnya mengandung celah biaya rutin &amp; awal nyata tanpa dana tambahan.</p>
      </div>
      <div class="card-alert">
        <div class="card-title">Lapis 3 · Ditolak Mandiri</div>
        <p class="small" style="margin:0;"><strong>KAIST, BME &amp; KIT</strong> — defisit >Rp 46 jt s.d. >Rp 337 jt/thn. Simpan Jerman untuk target S2.</p>
      </div>
    </div>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 05 &amp; Bab 06</div>
      <h2 class="chapter-title">Uji Stres Kurs (+5% / +10% / +15%) &amp; Realitas Visa</h2>
      <p class="chapter-deck">Total kumulatif memakai durasi riil tiap program (MEXT 5 thn, BME 3,5 thn, KIT 4 thn, lainnya 4 thn).</p>
    </div>
    <table style="font-size:7pt;">
      <thead>
        <tr>
          <th style="width:23%">Program (Durasi)</th>
          <th class="num" style="width:11%">0% / thn</th>
          <th class="num" style="width:11%">+5% / thn</th>
          <th class="num" style="width:11%">+10% / thn</th>
          <th class="num" style="width:11%">+15% / thn</th>
          <th class="num" style="width:15%">Total Durasi (+10%)</th>
          <th style="width:18%">Status (+10%)</th>
        </tr>
      </thead>
      <tbody>
        ${evalsFull.map((item) => {
          const series = calculateFxStressSeries(item, 'fully_funded', EMERGENCY_RESERVE_ANNUAL_IDR, 0);
          const s10 = series[2];
          const cls = s10.statusTier === 'Sustainable' ? 'status-good' : s10.statusTier === 'Conditional' ? 'status-amber' : 'status-warn';
          return `<tr>
            <td><strong>${esc(item.university)}</strong> <span class="small">(${item.financial.totalYears} thn)</span></td>
            <td class="num">${formatIdrMillions(series[0].annualGapIdr)}</td>
            <td class="num">${formatIdrMillions(series[1].annualGapIdr)}</td>
            <td class="num"><strong>${formatIdrMillions(series[2].annualGapIdr)}</strong></td>
            <td class="num">${formatIdrMillions(series[3].annualGapIdr)}</td>
            <td class="num">${formatIdrMillions(s10.cumulativeTotalGapIdr)}</td>
            <td class="${cls}">${s10.statusTier === 'Conditional' ? 'Bersyarat' : s10.statusTier === 'Sustainable' ? 'Berkelanjutan' : 'Tidak Layak'}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
    <div class="card">
      <div class="card-title">Hambatan Visa Kerja Singapura (EP Floor 2027)</div>
      <p style="margin:0; font-size:7.8pt;">Ambang gaji minimum <strong>Employment Pass (EP)</strong> usia ≤23 tahun naik menjadi <strong>S$6.000/bulan mulai 1 Januari 2027</strong> (keuangan: S$6.600). Median gaji lulusan baru NUS ISE (~S$5.000) dan NTU ME (~S$4.500) berada di bawah angka tersebut. Bond 3 thn (MOE TG) maupun 6 thn (NUS S&amp;T) <strong>tidak menjamin pekerjaan</strong>.</p>
    </div>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 07</div>
      <h2 class="chapter-title">Matriks Skor, Sensitivitas &amp; Rubrik 8 Kriteria</h2>
      <p class="chapter-deck">Tingkat keyakinan bukti ditampilkan terpisah dan tidak diam-diam memodifikasi skor.</p>
    </div>
    <div class="figure">
      ${svgWeightedBarChart(evalsFull, '#16423C')}
    </div>
    <table style="font-size:6.8pt;">
      <thead>
        <tr>
          <th style="width:4%">#</th>
          <th style="width:17%">Program</th>
          ${CRITERION_KEYS.map((k) => `<th class="num" style="width:6.4%">${esc(CRITERION_LABELS[k].split(' ')[0])}<br><span style="font-weight:400;">${WEIGHT_PRESETS.baseline.weights[k]}%</span></th>`).join('')}
          <th class="num" style="width:7.5%">Skor</th>
          <th style="width:10%">Status</th>
          <th style="width:9.5%">Yakin</th>
        </tr>
      </thead>
      <tbody>
        ${evalsFull.map((e) => {
          const stCls = e.eligibleForPrimary ? 'status-good' : e.financial.statusTier === 'Conditional' ? 'status-amber' : 'status-warn';
          const stLbl = e.eligibleForPrimary ? 'Layak' : e.financial.statusTier === 'Conditional' ? 'Bersyarat' : 'Defisit';
          return `
          <tr>
            <td class="mono">${e.rank}</td>
            <td><strong>${esc(e.university)}</strong></td>
            ${CRITERION_KEYS.map((k) => `<td class="num">${e.scores[k].toFixed(1)}</td>`).join('')}
            <td class="num"><strong>${e.weightedScore.toFixed(2)}</strong></td>
            <td class="${stCls}">${stLbl}</td>
            <td>${esc(e.confidenceSummary.overall)}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
    <div class="figure">
      <div class="small" style="margin-bottom:3px;"><strong>Gambar 7.2</strong> — Sensitivitas Lintas 4 Preset (Memisahkan NUS IUS, AUS &amp; S&amp;T)</div>
      ${svgSensitivitySlope(sens)}
      <div class="figure-caption">Baseline: #1 ${sens.baseline.topName.split(' — ')[0]} (${sens.baseline.topScore.toFixed(2)}). Career-First: #1 tanpa filter ${sens.career_first.topName.split(' — ')[0]} (${sens.career_first.topScore.toFixed(2)}). Academic-Fit: #1 tanpa filter ${sens.academic_first.topName.split(' — ')[0]} (${sens.academic_first.topScore.toFixed(2)}). Pada dana tambahan Rp 0 rutin &amp; Rp 0 awal, <strong>tidak ada jalur layak nol defisit total</strong> (${sens.baseline.topEligibleScore !== null ? sens.baseline.topEligibleName.split(' — ')[0] + ' ' + sens.baseline.topEligibleScore.toFixed(2) : '0 layak'}); dengan dana awal ≥Rp 10,2 jt, MEXT Gakubu menjadi #1 layak di seluruh preset.</div>
    </div>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 07 (Lanjutan) &amp; Bab 08</div>
      <h2 class="chapter-title">Rubrik Penilaian (1–10) &amp; Rekomendasi Strategis Resmi</h2>
      <p class="chapter-deck">Definisi eksplisit setiap rentang skor dan empat tingkat rekomendasi setelah audit P0.</p>
    </div>
    <table style="font-size:6.1pt;">
      <thead>
        <tr>
          <th style="width:17%">Kriteria</th>
          <th style="width:83%">Definisi Rentang Rubrik (1–10)</th>
        </tr>
      </thead>
      <tbody>
        ${CRITERION_KEYS.map((k) => `
          <tr>
            <td><strong>${esc(CRITERION_LABELS[k])}</strong></td>
            <td>${SCORING_RUBRICS[k].map((b) => `<strong class="mono">${b.range}</strong>: ${esc(b.definition)}`).join(' &nbsp;|&nbsp; ')}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <div class="two-col" style="margin-top:8px;">
      ${STRATEGIC_RECOMMENDATIONS.map((rec) => {
        const cls = rec.tier === 'Primary' ? 'card-accent' : rec.tier === 'Rejected' ? 'card-alert' : 'card';
        return `
          <div class="${cls}" style="font-size:7pt;">
            <div class="mono" style="font-size:6.2pt; letter-spacing:0.06em;">${esc(rec.badge)}</div>
            <h3 style="font-size:9.6pt; margin:2px 0; color:#141413;">${esc(rec.title)}</h3>
            <div class="small" style="margin-bottom:4px;">${esc(rec.subtitle)}</div>
            <p>${esc(rec.rationale)}</p>
            <p><strong>Syarat:</strong> ${esc(rec.conditions)}</p>
            <p style="margin-bottom:0;"><strong>Risiko:</strong> ${esc(rec.keyRiskAndMitigation)}</p>
          </div>
        `;
      }).join('')}
    </div>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 09 &amp; Bab 10</div>
      <h2 class="chapter-title">Playbook Aplikasi &amp; 7 Pertanyaan Uji Akhir</h2>
      <p class="chapter-deck">Strategi eksekusi jujur untuk NUS &amp; NTU serta daftar periksa sebelum menerima tawaran.</p>
    </div>
    <div class="two-col">
      <div class="card">
        <div class="card-title">Playbook Taktis NUS (ABA &amp; Wawancara · P02 + A4/A8)</div>
        <ul style="font-size:7.3pt;">${STUDENT_PROFILE_AUDIT.nusPlaybook.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
      <div class="card">
        <div class="card-title">Playbook Taktis NTU (2 Portal &amp; Referee · P03 + A2/A8)</div>
        <ul style="font-size:7.3pt;">${STUDENT_PROFILE_AUDIT.ntuPlaybook.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
    </div>
    <h3>Kerangka Keputusan Mandiri: 7 Pertanyaan Uji Akhir</h3>
    <table style="font-size:7.2pt;">
      <tbody>
        ${SEVEN_DECISION_QUESTIONS.map((item) => `<tr><td style="width:36%"><strong>${esc(item.q)}</strong></td><td style="width:64%">${esc(item.a)}</td></tr>`).join('')}
      </tbody>
    </table>
  </section>

  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Lampiran A &amp; B</div>
      <h2 class="chapter-title">Register Audit Konflik (A1–A${totalAuditCount}) &amp; Sumber</h2>
      <p class="chapter-deck">Koreksi terbuka atas asumsi lama, dampak strategis, dan item yang memerlukan konfirmasi tertulis.</p>
    </div>
    <table style="font-size:6.4pt;">
      <thead>
        <tr>
          <th style="width:5%">ID</th>
          <th style="width:19%">Topik</th>
          <th style="width:28%">Temuan Terverifikasi</th>
          <th style="width:19%">Mengapa Penting</th>
          <th style="width:18%">Tindakan Korektif</th>
          <th style="width:11%">Status</th>
        </tr>
      </thead>
      <tbody>
        ${CONFLICT_AUDIT.map((a) => `
          <tr class="${a.prominent ? 'p0-row' : ''}">
            <td class="mono"><strong>${a.id}</strong><br><span class="cite">[${a.sourceId}]</span></td>
            <td><strong>${esc(a.topic)}</strong></td>
            <td>${esc(a.verifiedFinding)}</td>
            <td>${esc(a.whyItMatters)}</td>
            <td>${esc(a.correctiveAction)}</td>
            <td class="${a.status === 'Dikoreksi' ? 'status-warn' : a.status === 'Perlu Konfirmasi Resmi' || a.status === 'Tidak Pasti' ? 'status-amber' : 'status-good'}">${esc(a.status)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <p class="small">Daftar pustaka lengkap <strong>${totalCitationCount} sumber</strong> (${officialCitationCount} web resmi + ${studentDocCount} dokumen awal siswa) tersedia di Lampiran Volume 01 dan menu <em>Evidence &amp; Audit</em> pada aplikasi interaktif.</p>
  </section>
</body>
</html>`;

const vol1HtmlPath = join(outDir, 'vol1.html');
const vol2HtmlPath = join(outDir, 'vol2.html');
writeFileSync(vol1HtmlPath, vol1Html, 'utf8');
writeFileSync(vol2HtmlPath, vol2Html, 'utf8');
console.log(`Generated HTML sources: ${vol1HtmlPath}, ${vol2HtmlPath}`);

function resolvePlaywright() {
  const req = createRequire(import.meta.url);
  for (const modPath of ['playwright-core', '/usr/local/share/bun-global/node_modules/playwright-core']) {
    try {
      return req(modPath);
    } catch {
      // continue trying
    }
  }
  return null;
}

async function exportPdfs() {
  const pw = resolvePlaywright();
  if (!pw) {
    console.error(
      'ERROR: playwright-core not found. HTML sources were generated, but PDF export was skipped. ' +
      'Install playwright-core and Chromium (e.g. `npm i -D playwright-core && npx playwright-core install chromium`) ' +
      'or set PLAYWRIGHT_EXECUTABLE_PATH to a Chromium binary.'
    );
    process.exitCode = 1;
    return;
  }

  const candidateExecs = [
    process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell',
    '/ms-playwright/chrome-headless-shell-linux64',
    '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
  ].filter(Boolean);
  const executablePath = candidateExecs.find((p) => existsSync(p) && statSync(p).isFile());
  const browser = await pw.chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const jobs = [
      { htmlPath: vol1HtmlPath, pdfPath: join(downloadsDir, '01_International_Study_Landscape_2028.pdf') },
      { htmlPath: vol2HtmlPath, pdfPath: join(downloadsDir, '02_Optimal_Undergraduate_Pathway_2028.pdf') },
    ];
    for (const job of jobs) {
      const page = await browser.newPage();
      await page.goto(`file://${job.htmlPath}`, { waitUntil: 'networkidle', timeout: 30000 }).catch(async () => {
        await page.goto(`file://${job.htmlPath}`, { waitUntil: 'load', timeout: 30000 });
      });
      await page.emulateMedia({ media: 'print' });
      await page.pdf({
        path: job.pdfPath,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
      });
      await page.close();
      const kb = Math.round(statSync(job.pdfPath).size / 1024);
      console.log(`Exported ${job.pdfPath} (${kb} KB)`);
    }
  } finally {
    await browser.close();
  }
}

await exportPdfs();
