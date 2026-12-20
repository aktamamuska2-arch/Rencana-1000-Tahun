import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  COUNTRIES,
  SCHOLARSHIPS,
  PROGRAM_EVALUATIONS,
  DISCIPLINE_MATRIX,
  RISK_REGISTER,
  ROADMAP_2028,
  CONFLICT_AUDIT,
  CITATIONS,
  STUDENT_PROFILE_AUDIT,
  SEVEN_DECISION_QUESTIONS,
  FX_RATES,
  RESEARCH_ACCESS_DATE,
} from '../src/app/data/handbook-data.ts';
import {
  WEIGHT_PRESETS,
  evaluatePrograms,
  runSensitivityAnalysis,
  formatIdrMillions,
  CRITERION_KEYS,
  CRITERION_LABELS,
} from '../src/app/lib/decision-model.ts';

const outDir = join(process.cwd(), 'scripts', 'pdf-sources');
mkdirSync(outDir, { recursive: true });
mkdirSync(join(process.cwd(), 'public', 'downloads'), { recursive: true });

function esc(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const baseCss = (accent, accentSoft, docLabel) => `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

@page {
  size: A4;
  margin: 18mm 16mm 18mm 16mm;
  @top-left {
    content: "${docLabel}";
    font-family: "Plus Jakarta Sans", sans-serif;
    font-size: 7.5pt;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #78716C;
  }
  @top-right {
    content: "Edisi Riset · ${RESEARCH_ACCESS_DATE}";
    font-family: "IBM Plex Mono", monospace;
    font-size: 7pt;
    color: #78716C;
  }
  @bottom-left {
    content: "International Undergraduate Study & Career Decision Handbook 2028";
    font-family: "Plus Jakarta Sans", sans-serif;
    font-size: 7.2pt;
    color: #78716C;
  }
  @bottom-right {
    content: "Halaman " counter(page) " / " counter(pages);
    font-family: "IBM Plex Mono", monospace;
    font-size: 7.5pt;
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
  font-size: 9.2pt;
  line-height: 1.55;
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
  position: relative;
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

.cover-title-block {
  margin-top: 26mm;
}

.cover-kicker {
  font-family: "IBM Plex Mono", monospace;
  font-size: 8.5pt;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${accent};
  margin-bottom: 12px;
}

.cover-title {
  font-family: "Fraunces", Georgia, serif;
  font-size: 36pt;
  line-height: 1.06;
  font-weight: 600;
  color: #141413;
  margin: 0 0 16px 0;
}

.cover-subtitle {
  font-size: 13pt;
  line-height: 1.45;
  color: #44403C;
  max-width: 145mm;
  margin: 0;
}

.cover-rule {
  width: 48mm;
  height: 3px;
  background: ${accent};
  margin: 22px 0;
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
  font-size: 7pt;
  text-transform: uppercase;
  color: #78716C;
  letter-spacing: 0.06em;
}

.cover-meta-val {
  font-size: 9pt;
  font-weight: 600;
  color: #141413;
  margin-top: 3px;
}

.chapter {
  page-break-before: always;
}

.chapter-compact {
  page-break-inside: avoid;
  margin-bottom: 18px;
}

.chapter-header {
  border-bottom: 1.5px solid #141413;
  padding-bottom: 8px;
  margin-bottom: 10px;
}

.chapter-num {
  font-family: "IBM Plex Mono", monospace;
  font-size: 7.8pt;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${accent};
  margin-bottom: 3px;
}

h1, h2, h3 {
  font-family: "Fraunces", Georgia, serif;
  color: #141413;
  margin-top: 0;
}

.chapter-title {
  font-size: 19pt;
  line-height: 1.15;
  margin: 0 0 3px 0;
}

.chapter-deck {
  font-size: 9.2pt;
  color: #57534E;
  margin: 0;
}

h3 {
  font-size: 11pt;
  margin: 10px 0 5px 0;
  color: ${accent};
}

p {
  margin: 0 0 6px 0;
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin: 8px 0;
}

.three-col {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 9px;
  margin: 8px 0;
}

.card {
  border: 1px solid #E2DDD3;
  background: #FBF9F5;
  padding: 9px 11px;
  border-radius: 4px;
  page-break-inside: avoid;
}

.card-accent {
  border: 1px solid ${accent};
  background: ${accentSoft};
  padding: 12px 14px;
  border-radius: 4px;
  page-break-inside: avoid;
}

.card-alert {
  border: 1px solid #9A3412;
  background: #FBF2EE;
  padding: 11px 13px;
  border-radius: 4px;
  page-break-inside: avoid;
}

.card-title {
  font-family: "Fraunces", Georgia, serif;
  font-size: 10.5pt;
  font-weight: 600;
  margin: 0 0 4px 0;
  color: #141413;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin: 10px 0 12px 0;
  font-size: 8pt;
  page-break-inside: auto;
}

thead {
  display: table-header-group;
}

tr {
  page-break-inside: avoid;
}

th {
  background: #F2EFE9;
  color: #141413;
  font-weight: 600;
  text-align: left;
  padding: 6px 7px;
  border-top: 1.5px solid #141413;
  border-bottom: 1px solid #C9C1B2;
  font-size: 7.4pt;
  vertical-align: bottom;
}

td {
  padding: 5.5px 7px;
  border-bottom: 1px solid #E2DDD3;
  vertical-align: top;
}

.num {
  font-family: "IBM Plex Mono", monospace;
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
}

.mono {
  font-family: "IBM Plex Mono", monospace;
  font-variant-numeric: tabular-nums;
}

.small { font-size: 7.6pt; color: #57534E; }
.cite { font-family: "IBM Plex Mono", monospace; font-size: 7pt; color: ${accent}; }

.figure {
  border: 1px solid #E2DDD3;
  background: #FFFFFF;
  padding: 10px 12px;
  margin: 10px 0 12px 0;
  page-break-inside: avoid;
}

.figure-caption {
  font-family: "Fraunces", Georgia, serif;
  font-style: italic;
  font-size: 7.8pt;
  color: #57534E;
  margin-top: 6px;
}

.toc-item {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px dotted #C9C1B2;
  padding: 6px 0;
  font-size: 9.2pt;
}

.toc-num {
  font-family: "IBM Plex Mono", monospace;
  color: ${accent};
  margin-right: 10px;
  font-weight: 600;
}

ul {
  margin: 4px 0 8px 0;
  padding-left: 16px;
}

li {
  margin-bottom: 3px;
}

.status-good { color: #16423C; font-weight: 600; }
.status-warn { color: #9A3412; font-weight: 600; }
`;

// Helper SVG Generators
function svgPathwayDiagram(accent) {
  const steps = [
    ['01', 'Admisi Kampus', 'Rapor SMA, IELTS,', 'SAT (opsional)'],
    ['02', 'Seleksi Beasiswa', 'Terpisah / Otomatis,', 'Esai & Wawancara'],
    ['03', 'Audit Finansial', 'LoA + Award Letter', 'Gap ≤ Rp 20 jt/thn'],
    ['04', 'Studi S1 & Magang', '4–5 Thn, IPK,', 'Industri & Bahasa'],
    ['05', 'Izin Cari Kerja', 'LTVP / D-10 / ARC', '§20 / 9 Bulan'],
    ['06', 'Izin Kerja Formal', 'EP / E-7 / Blue Card', 'atau 70-Point'],
  ];
  return `
  <svg viewBox="0 0 700 112" width="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <path d="M0,0 L6,3 L0,6 Z" fill="${accent}" />
      </marker>
    </defs>
    ${steps.map(([num, title, line1, line2], i) => {
      const x = 6 + i * 116;
      return `
        <rect x="${x}" y="14" width="102" height="82" rx="4" fill="#F9F8F5" stroke="${i === 2 ? '#9A3412' : '#C9C1B2'}" stroke-width="${i === 2 ? 1.4 : 1}"/>
        <rect x="${x}" y="14" width="102" height="19" rx="4" fill="${i === 2 ? '#9A3412' : accent}"/>
        <text x="${x + 8}" y="27" font-family="IBM Plex Mono, monospace" font-size="8.5" fill="#FFFFFF" font-weight="600">${num}</text>
        <text x="${x + 8}" y="48" font-family="Plus Jakarta Sans, sans-serif" font-size="8.3" fill="#141413" font-weight="700">${title}</text>
        <text x="${x + 8}" y="62" font-family="Plus Jakarta Sans, sans-serif" font-size="6.8" fill="#57534E">${line1}</text>
        <text x="${x + 8}" y="73" font-family="Plus Jakarta Sans, sans-serif" font-size="6.8" fill="#57534E">${line2}</text>
        ${i < 5 ? `<line x1="${x + 102}" y1="55" x2="${x + 114}" y2="55" stroke="${accent}" stroke-width="1.3" marker-end="url(#arr)"/>` : ''}
      `;
    }).join('')}
  </svg>`;
}

function svgScholarshipCoverageChart() {
  const rows = SCHOLARSHIPS;
  const h = rows.length * 25 + 34;
  return `
  <svg viewBox="0 0 700 ${h}" width="100%" xmlns="http://www.w3.org/2000/svg">
    <text x="235" y="14" font-family="IBM Plex Mono, monospace" font-size="7.5" fill="#57534E">Uang Kuliah (%)</text>
    <text x="385" y="14" font-family="IBM Plex Mono, monospace" font-size="7.5" fill="#57534E">Biaya Hidup (%)</text>
    <text x="535" y="14" font-family="IBM Plex Mono, monospace" font-size="7.5" fill="#57534E">Hunian / Dorm (%)</text>
    ${rows.map((s, idx) => {
      const y = 24 + idx * 25;
      return `
        <text x="0" y="${y + 11}" font-family="Plus Jakarta Sans, sans-serif" font-size="7.2" font-weight="600" fill="#141413">${esc(s.name.length > 38 ? s.name.slice(0, 37) + '…' : s.name)}</text>
        <rect x="235" y="${y + 2}" width="130" height="10.5" fill="#EFECE6" rx="2"/>
        <rect x="235" y="${y + 2}" width="${(130 * s.tuitionPct) / 100}" height="10.5" fill="#1E3A5F" rx="2"/>
        <text x="369" y="${y + 10.5}" font-family="IBM Plex Mono, monospace" font-size="6.5" fill="#141413">${s.tuitionPct}%</text>

        <rect x="385" y="${y + 2}" width="130" height="10.5" fill="#EFECE6" rx="2"/>
        <rect x="385" y="${y + 2}" width="${(130 * s.livingCoveragePct) / 100}" height="10.5" fill="#16423C" rx="2"/>
        <text x="519" y="${y + 10.5}" font-family="IBM Plex Mono, monospace" font-size="6.5" fill="#141413">${s.livingCoveragePct}%</text>

        <rect x="535" y="${y + 2}" width="130" height="10.5" fill="#EFECE6" rx="2"/>
        <rect x="535" y="${y + 2}" width="${(130 * s.housingCoveragePct) / 100}" height="10.5" fill="${s.housingCoveragePct >= 80 ? '#16423C' : '#9A3412'}" rx="2"/>
        <text x="669" y="${y + 10.5}" font-family="IBM Plex Mono, monospace" font-size="6.5" fill="#141413">${s.housingCoveragePct}%</text>
      `;
    }).join('')}
  </svg>`;
}

function svgFinancialGapChart(programs, scenario) {
  const maxVal = 400; // million IDR
  const evals = evaluatePrograms(programs, WEIGHT_PRESETS.baseline.weights, scenario, 0, false);
  const h = evals.length * 32 + 40;
  return `
  <svg viewBox="0 0 700 ${h}" width="100%" xmlns="http://www.w3.org/2000/svg">
    <text x="0" y="14" font-family="IBM Plex Mono, monospace" font-size="7.5" fill="#57534E">Estimasi Biaya Bruto Tahunan vs Cakupan Beasiswa (Juta Rp/Tahun)</text>
    <line x1="170" y1="22" x2="660" y2="22" stroke="#C9C1B2" stroke-width="0.8"/>
    ${[0, 100, 200, 300, 400].map(v => {
      const x = 170 + (v / maxVal) * 480;
      return `<line x1="${x}" y1="22" x2="${x}" y2="${h - 10}" stroke="#EFECE6" stroke-width="0.8"/>
              <text x="${x}" y="${h}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="6.5" fill="#78716C">${v} jt</text>`;
    }).join('')}
    ${evals.map((e, i) => {
      const y = 30 + i * 32;
      const grossM = Math.min(maxVal, e.financial.grossAnnualIdr / 1_000_000);
      const covM = Math.min(maxVal, e.financial.coveredAnnualIdr / 1_000_000);
      const gapM = e.financial.annualGapIdr / 1_000_000;
      return `
        <text x="0" y="${y + 11}" font-family="Plus Jakarta Sans, sans-serif" font-size="7.8" font-weight="600" fill="#141413">${esc(e.university)}</text>
        <text x="0" y="${y + 20}" font-family="IBM Plex Mono, monospace" font-size="6.5" fill="#78716C">${esc(e.country)}</text>
        <rect x="170" y="${y + 3}" width="${(grossM / maxVal) * 480}" height="10" fill="#9A3412" opacity="0.85" rx="1"/>
        <rect x="170" y="${y + 3}" width="${(covM / maxVal) * 480}" height="10" fill="#16423C" rx="1"/>
        <text x="655" y="${y + 11}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="7" font-weight="600" fill="${gapM <= 20 ? '#16423C' : '#9A3412'}">Gap: ${gapM.toFixed(1)} jt</text>
      `;
    }).join('')}
    <line x1="${170 + (20 / maxVal) * 480}" y1="22" x2="${170 + (20 / maxVal) * 480}" y2="${h - 10}" stroke="#9A3412" stroke-width="1.2" stroke-dasharray="3,2"/>
    <text x="${170 + (20 / maxVal) * 480 + 3}" y="28" font-family="IBM Plex Mono, monospace" font-size="6.2" font-weight="600" fill="#9A3412">Rp 20 jt</text>
  </svg>`;
}

function svgWeightedBarChart(evals, accent) {
  const h = evals.length * 30 + 30;
  return `
  <svg viewBox="0 0 700 ${h}" width="100%" xmlns="http://www.w3.org/2000/svg">
    <text x="0" y="13" font-family="IBM Plex Mono, monospace" font-size="7.5" fill="#57534E">Skor Total Berbobot (Skala 0–10, Baseline Seimbang)</text>
    ${evals.map((e, idx) => {
      const y = 24 + idx * 30;
      const w = (e.weightedScore / 10) * 420;
      const barColor = !e.financial.passesEmergencyCap ? '#9A3412' : idx === 0 ? accent : '#4A6B67';
      return `
        <text x="0" y="${y + 12}" font-family="IBM Plex Mono, monospace" font-size="7.5" font-weight="600" fill="#78716C">#${e.rank}</text>
        <text x="24" y="${y + 12}" font-family="Plus Jakarta Sans, sans-serif" font-size="8" font-weight="600" fill="#141413">${esc(e.university)}</text>
        <rect x="180" y="${y + 2}" width="420" height="14" fill="#EFECE6" rx="2"/>
        <rect x="180" y="${y + 2}" width="${w}" height="14" fill="${barColor}" rx="2"/>
        <text x="608" y="${y + 12.5}" font-family="IBM Plex Mono, monospace" font-size="8" font-weight="600" fill="#141413">${e.weightedScore.toFixed(2)}</text>
        <text x="646" y="${y + 12}" font-family="IBM Plex Mono, monospace" font-size="6.4" fill="${e.financial.passesEmergencyCap ? '#16423C' : '#9A3412'}">${e.financial.passesEmergencyCap ? 'PASS' : 'FAIL CAP'}</text>
      `;
    }).join('')}
  </svg>`;
}

function svgRiskHeatmap() {
  const cellW = 72;
  const cellH = 38;
  return `
  <svg viewBox="0 0 640 245" width="100%" xmlns="http://www.w3.org/2000/svg">
    <text x="150" y="14" font-family="IBM Plex Mono, monospace" font-size="7.5" fill="#57534E">Dampak (1 = Rendah, 5 = Kritis) →</text>
    <text x="14" y="128" transform="rotate(-90 14 128)" font-family="IBM Plex Mono, monospace" font-size="7.5" fill="#57534E" text-anchor="middle">Probabilitas →</text>
    ${[5,4,3,2,1].map((prob, r) => {
      return [1,2,3,4,5].map((imp, c) => {
        const x = 60 + c * cellW;
        const y = 26 + r * cellH;
        const score = prob * imp;
        const bg = score >= 20 ? '#F2CFC3' : score >= 12 ? '#F6E7D7' : score >= 6 ? '#EFECE6' : '#E8F1EF';
        const items = RISK_REGISTER.filter(k => k.probability === prob && k.impact === imp);
        return `
          <rect x="${x}" y="${y}" width="${cellW - 2}" height="${cellH - 2}" fill="${bg}" stroke="#FFFFFF" rx="2"/>
          <text x="${x + 6}" y="${y + 14}" font-family="IBM Plex Mono, monospace" font-size="7" font-weight="600" fill="#141413">${items.map(it => it.id).join(' · ')}</text>
        `;
      }).join('');
    }).join('')}
    ${[1,2,3,4,5].map((v, i) => `
      <text x="${60 + i * cellW + 34}" y="228" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="7.5" fill="#57534E">${v}</text>
      <text x="48" y="${26 + (4 - i) * cellH + 22}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="7.5" fill="#57534E">${v}</text>
    `).join('')}
    <g transform="translate(436, 30)">
      <text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="7.2" font-weight="600" fill="#141413">LEGENDA RISIKO</text>
      ${RISK_REGISTER.map((k, idx) => {
        const words = k.risk.split(' ');
        let l1 = '', l2 = '';
        for (const w of words) {
          if ((l1 + ' ' + w).trim().length <= 34) l1 = (l1 + ' ' + w).trim();
          else l2 = (l2 + ' ' + w).trim();
        }
        return `
        <text x="0" y="${16 + idx * 23}" font-family="IBM Plex Mono, monospace" font-size="6.8" font-weight="600" fill="#9A3412">${k.id}</text>
        <text x="20" y="${16 + idx * 23}" font-family="Plus Jakarta Sans, sans-serif" font-size="6.5" fill="#44403C">${esc(l1)}</text>
        <text x="20" y="${24 + idx * 23}" font-family="Plus Jakarta Sans, sans-serif" font-size="6.5" fill="#44403C">${esc(l2.length > 36 ? l2.slice(0, 35) + '…' : l2)}</text>
      `;
      }).join('')}
    </g>
  </svg>`;
}

function svgSensitivitySlope(programs) {
  const sens = runSensitivityAnalysis(programs);
  const presets = ['baseline', 'funding_first', 'career_first', 'academic_first'];
  const presetLabels = ['Baseline', 'Funding-First', 'Career-First', 'Academic-Fit'];
  const tracked = [
    { id: 'nus-ise', label: 'NUS ISE', color: '#16423C' },
    { id: 'jp-mext', label: 'Jepang MEXT', color: '#1E3A5F' },
    { id: 'ntu-me', label: 'NTU ME', color: '#6B7280' },
    { id: 'kr-kaist', label: 'KAIST ISE', color: '#8A6D3B' },
    { id: 'de-kit', label: 'KIT Jerman', color: '#9A3412' },
  ];
  const minS = 4.5, maxS = 9.5;
  const px = i => 90 + i * 165;
  const py = s => 170 - ((Math.max(minS, Math.min(maxS, s)) - minS) / (maxS - minS)) * 130;
  return `
  <svg viewBox="0 0 700 205" width="100%" xmlns="http://www.w3.org/2000/svg">
    ${[5,6,7,8,9].map(g => `
      <line x1="65" y1="${py(g)}" x2="620" y2="${py(g)}" stroke="#EFECE6" stroke-width="0.9"/>
      <text x="56" y="${py(g) + 3}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="7" fill="#78716C">${g}.0</text>
    `).join('')}
    ${presets.map((p, i) => `
      <line x1="${px(i)}" y1="30" x2="${px(i)}" y2="176" stroke="#E2DDD3" stroke-dasharray="2,2"/>
      <text x="${px(i)}" y="192" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="8" font-weight="600" fill="#141413">${presetLabels[i]}</text>
    `).join('')}
    ${(() => {
      const items = tracked.map(t => {
        const pts = presets.map((p, i) => {
          const score = sens[p].ordered.find(o => o.id === t.id).score;
          return { x: px(i), y: py(score), score };
        });
        return { ...t, pts, labelY: pts[3].y + 3, d: pts.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x},${pt.y}`).join(' ') };
      }).sort((a, b) => a.labelY - b.labelY);
      for (let i = 1; i < items.length; i++) {
        if (items[i].labelY - items[i - 1].labelY < 13) items[i].labelY = items[i - 1].labelY + 13;
      }
      return items.map(it => `
        <path d="${it.d}" fill="none" stroke="${it.color}" stroke-width="2"/>
        ${it.pts.map(pt => `<circle cx="${pt.x}" cy="${pt.y}" r="3.2" fill="${it.color}"/>`).join('')}
        <text x="628" y="${it.labelY}" font-family="Plus Jakarta Sans, sans-serif" font-size="7" font-weight="600" fill="${it.color}">${it.label} (${it.pts[3].score.toFixed(1)})</text>
      `).join('');
    })()}
  </svg>`;
}

// ======================================================
// DOCUMENT 1: INTERNATIONAL UNDERGRADUATE STUDY LANDSCAPE
// ======================================================
const evalsFull = evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'fully_funded', 0, false);

const vol1Html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8"/>
<title>International Undergraduate Study Landscape 2028</title>
<style>${baseCss('#1E3A5F', '#EBF0F5', 'VOLUME 01 · INTERNATIONAL STUDY LANDSCAPE 2028')}</style>
</head>
<body>
  <!-- COVER -->
  <section class="cover">
    <div class="cover-top">
      <span>Laporan Riset Pendidikan Tinggi Internasional</span>
      <span>Vol. 01 / 02 · Intake 2028</span>
    </div>
    <div class="cover-title-block">
      <div class="cover-kicker">Edisi Analitik &amp; Komparatif · Desember 2026</div>
      <h1 class="cover-title">International Undergraduate Study Landscape 2028</h1>
      <p class="cover-subtitle">Gambaran Umum Studi S1, Negara Tujuan, Beasiswa, Realitas Finansial, dan Peluang Karier Internasional untuk Bidang Teknik Industri &amp; Teknik Mesin.</p>
      <div class="cover-rule"></div>
      <div class="two-col" style="max-width: 140mm; margin-top: 20px;">
        <div>
          <div class="cover-meta-label">Cakupan Negara</div>
          <div class="cover-meta-val">Singapura · Jepang · Korea Selatan · Taiwan · Jerman · Hungaria</div>
        </div>
        <div>
          <div class="cover-meta-label">Standar Bukti</div>
          <div class="cover-meta-val">25 Sumber (22 Web Resmi + 3 Dokumen Awal) · ${RESEARCH_ACCESS_DATE}</div>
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
          <div class="cover-meta-label">Kendala Finansial</div>
          <div class="cover-meta-val">Beasiswa Penuh · Cadangan Rp 20 jt/thn</div>
        </div>
      </div>
    </div>
  </section>

  <!-- TOC & EXECUTIVE BRIEF -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Pengantar &amp; Daftar Isi</div>
      <h2 class="chapter-title">Peta Baca &amp; Filosofi Riset</h2>
      <p class="chapter-deck">Dokumen ini membangun pemahaman lanskap sebelum memilih satu jalur terbaik pada Volume 02.</p>
    </div>
    <div class="card-accent" style="margin-bottom: 14px;">
      <p class="card-title">Catatan Transparansi Audit Silang Sumber</p>
      <p style="margin-bottom:0;">Ketiga dokumen pendahuluan siswa — <em>umum.pdf</em> (<code>P01</code>, 19 hlm), <em>NUS.pdf</em> (<code>P02</code>, 7 hlm), dan <em>NTU.pdf</em> (<code>P03</code>, 9 hlm) — telah dilampirkan, dibaca penuh, dan <strong>diaudit silang terhadap 22 portal resmi primer (Tier 1 &amp; 2)</strong> per <strong>${RESEARCH_ACCESS_DATE}</strong>. Seluruh konflik klaim (mis. struktur ISE NTU, bond 3 tahun vs. jaminan kerja, biaya riil Hungaria/Jerman, dan konflik wajib pulang BIM/Garuda) dicatat terbuka pada Lampiran A Volume 02.</p>
    </div>
    <div style="margin: 14px 0;">
      ${[
        ['01', 'Memahami Jalur Studi S1 Internasional', 'Admisi, beasiswa, subsidi kuliah, tunjangan & ikatan kerja'],
        ['02', 'Memilih Disiplin Teknik: ME vs. ISE', 'Kurikulum, fondasi matematika, komputasi & jalur karier'],
        ['03', 'Analisis Enam Negara Tujuan', 'Profil komprehensif Singapura, Jepang, Korea, Taiwan, Jerman, Hungaria'],
        ['04', 'Lanskap Beasiswa Internasional', 'Perbandingan 11 skema beasiswa termasuk BIM & Garuda S1'],
        ['05', 'Realitas Finansial & Analisis Risiko', 'Skenario penuh, parsial, penolakan & kurs'],
        ['06', 'Karier Pasca-Lulus & Imigrasi', 'Izin cari kerja, akreditasi Washington Accord & aturan gaji'],
        ['07', 'Evaluasi Komparatif Negara', 'Matriks 10 dimensi, bobot, skor & tingkat keyakinan'],
        ['08', 'Register Risiko & Skenario Strategis', 'Peta panas probabilitas-dampak & mitigasi'],
        ['09', 'Peta Jalan Persiapan Menuju 2028', 'Garis waktu kondisional hingga relokasi'],
        ['10', 'Ringkasan Lanskap & Daftar Pustaka', 'Sintesis temuan & 25 referensi (22 resmi + 3 awal)'],
      ].map(([n, t, d]) => `<div class="toc-item"><span><span class="toc-num">${n}</span><strong>${t}</strong></span><span class="small">${d}</span></div>`).join('')}
    </div>
    <div class="figure">
      <div class="small" style="margin-bottom:6px;"><strong>Gambar 1.1</strong> — Alur Keputusan Menyeluruh Mahasiswa Internasional S1 (Admisi hingga Izin Kerja)</div>
      ${svgPathwayDiagram('#1E3A5F')}
      <div class="figure-caption">Catatan: Kotak merah menandai titik gerbang keras (hard gate). Penawaran masuk kampus tanpa surat resmi beasiswa penuh tidak memenuhi kendala finansial.</div>
    </div>
  </section>

  <!-- CH 1 -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 01</div>
      <h2 class="chapter-title">Memahami Jalur Studi S1 Internasional</h2>
      <p class="chapter-deck">Membedakan secara presisi antara diterima kuliah, mendapat subsidi, meraih beasiswa penuh, dan memperoleh izin kerja.</p>
    </div>
    <p>Calon mahasiswa S1 internasional sering menganggap proses penerimaan kampus dan pendanaan sebagai satu paket tunggal. Padahal pada praktik global, keduanya berjalan di atas mekanisme penilaian yang terpisah, dengan standar kelulusan dan risiko hukum yang berbeda.</p>
    <div class="two-col">
      <div class="card">
        <div class="card-title">Admisi Universitas vs. Seleksi Beasiswa</div>
        <p><strong>Admisi</strong> menilai kelayakan akademik (rapor SMA, mata pelajaran sains/matematika, IELTS/TOEFL, atau ujian masuk). <strong>Beasiswa</strong> menilai potensi unggulan, kepemimpinan, esai, wawancara, dan terkadang batas kuota kewarganegaraan. Seorang pelamar sangat mungkin <em>diterima</em> tanpa <em>didanai</em>—inilah risiko finansial nomor satu.</p>
      </div>
      <div class="card">
        <div class="card-title">Skema Uang Kuliah Internasional</div>
        <p>Biaya kuliah internasional sering memiliki tiga lapis: (1) tarif penuh tanpa subsidi (mis. S$40.600/thn di Singapura), (2) tarif tersubsidi pemerintah dengan syarat ikatan (MOE Tuition Grant: S$18.050/thn untuk ASEAN), dan (3) pembebasan penuh melalui beasiswa (0%). Negara seperti Jerman bagian Baden-Württemberg tetap memungut €1.500/semester dari mahasiswa non-EU.</p>
      </div>
    </div>
    <h3>Empat Distingsi Finansial &amp; Hukum yang Wajib Dipahami</h3>
    <table>
      <thead><tr><th style="width:26%">Istilah</th><th style="width:37%">Arti Sebenarnya</th><th style="width:37%">Kesalahan Asumsi yang Umum Terjadi</th></tr></thead>
      <tbody>
        <tr><td><strong>Tuition Waiver vs. Fully Funded</strong></td><td><em>Waiver</em> hanya menghapus biaya kuliah; <em>fully funded</em> menutup kuliah, hidup, asrama, asuransi, dan lazimnya tiket awal.</td><td>Menganggap bebas uang kuliah di Hungaria atau Korea otomatis berarti nol pengeluaran keluarga.</td></tr>
        <tr><td><strong>Tuition Grant vs. Beasiswa</strong></td><td>Subsidi pemerintah (mis. MOE SG) memangkas tarif dari ~S$40,6k menjadi S$18,05k tetapi menyisakan tagihan kuliah + biaya hidup.</td><td>Menyamakan MOE Tuition Grant dengan beasiswa S&amp;T atau AUS.</td></tr>
        <tr><td><strong>Ikatan Kerja (Bond) vs. Jaminan Kerja</strong></td><td>Bond adalah kewajiban hukum bekerja di negara tujuan selama N tahun. Bila gagal dipenuhi, muncul denda atau bunga kontrak.</td><td>Mengira lulusan penerima bond otomatis ditempatkan kerja oleh pemerintah.</td></tr>
        <tr><td><strong>Izin Cari Kerja vs. Izin Kerja Formal</strong></td><td>Izin tinggal pasca-lulus (LTVP, D-10, §20) hanya memberi waktu mencari kerja. Kerja jangka panjang tetap butuh sponsor &amp; syarat gaji minimum.</td><td>Mengira ijazah S1 luar negeri otomatis menghasilkan visa kerja dan izin tinggal permanen.</td></tr>
      </tbody>
    </table>
    <div class="card">
      <div class="card-title">Patokan Kurs Konversi Riset (Per ${RESEARCH_ACCESS_DATE})</div>
      <p class="mono" style="margin:0; font-size:7.8pt;">${Object.values(FX_RATES).map(x => x.label).join(' &nbsp;·&nbsp; ')}</p>
      <p class="small" style="margin:4px 0 0 0;">Seluruh konversi Rupiah pada publikasi ini menggunakan kurs dasar di atas dan diuji sensitivitas +10% untuk mengantisipasi depresiasi Rupiah sepanjang 2028–2032.</p>
    </div>
  </section>

  <!-- CH 2 -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 02</div>
      <h2 class="chapter-title">Memilih Disiplin Teknik: Mesin vs. Industri &amp; Sistem</h2>
      <p class="chapter-deck">Perbandingan substantif berbasis kurikulum, fondasi matematika, perangkat komputasi, dan realitas pasar kerja.</p>
    </div>
    <p>Kedua disiplin memiliki irisan penting pada sektor manufaktur dan efisiensi, namun menjawab pertanyaan rekayasa yang berbeda. <strong>Teknik Mesin (Mechanical Engineering / ME)</strong> merancang dan menganalisis sistem fisik serta energi, sedangkan <strong>Teknik Industri &amp; Sistem (Industrial &amp; Systems Engineering / ISE)</strong> mengoptimalkan kinerja keseluruhan sistem kompleks yang melibatkan manusia, data, fasilitas, rantai pasok, dan modal.</p>
    <table>
      <thead><tr><th style="width:22%">Dimensi</th><th style="width:39%">Mechanical Engineering (ME)</th><th style="width:39%">Industrial &amp; Systems Engineering (ISE)</th></tr></thead>
      <tbody>
        ${DISCIPLINE_MATRIX.map(r => `<tr><td><strong>${esc(r.dimension)}</strong></td><td>${esc(r.mechanical)}</td><td>${esc(r.industrial)}</td></tr>`).join('')}
      </tbody>
    </table>
    <div class="two-col">
      <div class="card">
        <div class="card-title">Cakupan Topik Wajib ME</div>
        <ul>
          <li>Mekanika Teknik, Statika, Dinamika &amp; Kekuatan Material</li>
          <li>Termodinamika, Perpindahan Panas &amp; Mekanika Fluida</li>
          <li>Ilmu Material &amp; Proses Manufaktur</li>
          <li>Mekatronika, Kontrol Otomatis, Robotika &amp; Sistem Energi</li>
          <li>Desain Produk, CAD/CAE &amp; Prototipe Perangkat Keras</li>
        </ul>
      </div>
      <div class="card">
        <div class="card-title">Cakupan Topik Wajib ISE</div>
        <ul>
          <li>Riset Operasi (Optimasi Linear, Integer, Non-Linear)</li>
          <li>Probabilitas, Statistika Lanjut &amp; Proses Stokastik</li>
          <li>Supply Chain Management &amp; Sistem Produksi</li>
          <li>Simulasi Kejadian Diskrit &amp; System Dynamics</li>
          <li>Analitik Data, Decision Science, Ergonomi &amp; Human Factors</li>
        </ul>
      </div>
    </div>
    <div class="card-accent">
      <p class="card-title">Pelajaran Strategis untuk Keputusan Negara</p>
      <p style="margin:0;">Tidak semua negara memiliki program S1 ISE murni yang mudah diakses dalam bahasa Inggris. <strong>NUS</strong> dan <strong>KAIST</strong> menawarkan ISE murni berbahasa Inggris. Sebaliknya, <strong>NTU</strong> hanya menyediakan spesialisasi Systems Engineering di dalam Teknik Mesin, dan <strong>Jepang (MEXT Gakubu)</strong> jauh lebih kuat pada jalur Teknik Mesin &amp; Presisi. Maka memilih negara secara otomatis memengaruhi bauran disiplin yang realistis.</p>
    </div>
  </section>

  <!-- CH 3: COUNTRY PROFILES (2 PER PAGE = 3 CLEAN SPREADS) -->
  ${[0, 2, 4].map(startIdx => {
    const pair = COUNTRIES.slice(startIdx, startIdx + 2);
    return `
    <section class="chapter">
      <div class="chapter-header">
        <div class="chapter-num">Bab 03 · Profil Negara (${startIdx + 1}–${startIdx + 2} dari 6)</div>
        <h2 class="chapter-title">${pair.map(c => c.name).join(' &amp; ')}</h2>
        <p class="chapter-deck">Evaluasi komprehensif ekosistem pendidikan, biaya, bahasa, imigrasi, industri, dan lingkungan hidup.</p>
      </div>
      ${pair.map(c => `
        <div class="card" style="margin-bottom:13px; background:#FFFFFF;">
          <div style="display:flex; justify-content:space-between; border-bottom:1px solid #E2DDD3; padding-bottom:6px; margin-bottom:8px;">
            <div>
              <span class="mono" style="font-size:7.5pt; color:#1E3A5F;">${esc(c.flagCode)} · ${esc(c.region.toUpperCase())}</span>
              <h3 style="margin:2px 0 0 0; font-size:14pt; color:#141413;">${esc(c.name)}</h3>
            </div>
            <div style="text-align:right; max-width:95mm;">
              <div class="small"><strong>${esc(c.headline)}</strong></div>
              <div class="cite">Sumber: ${c.citationIds.join(', ')}</div>
            </div>
          </div>
          <div class="two-col" style="margin:4px 0; font-size:7.8pt;">
            <div>
              <p><strong>Ekosistem &amp; Kampus:</strong> ${esc(c.educationEcosystem)} <em>(${esc(c.keyUniversities.join('; '))})</em></p>
              <p><strong>Program Rekomendasi:</strong> ${esc(c.recommendedPrograms.join('; '))}</p>
              <p><strong>Bahasa Kuliah / Kerja:</strong> ${esc(c.teachingLanguage)} | <em>Kerja:</em> ${esc(c.jobLanguage)}</p>
              <p><strong>Beasiswa Utama:</strong> ${esc(c.scholarshipSummary)}</p>
              <p><strong>Biaya Kuliah &amp; Hidup:</strong> ${esc(c.tuitionRangeAnnual)} · Hidup: ${esc(c.livingCostMonthly)}</p>
            </div>
            <div>
              <p><strong>Kerja Paruh Waktu:</strong> ${esc(c.partTimeRule)}</p>
              <p><strong>Izin Tinggal Pasca-Lulus:</strong> ${esc(c.postStudyPermit)}</p>
              <p><strong>Jalur Izin Kerja:</strong> ${esc(c.workPermitPath)}</p>
              <p><strong>Ekosistem Industri:</strong> ${esc(c.industrialEcosystem)}</p>
              <p><strong>Keamanan &amp; Integrasi:</strong> ${esc(c.safetyEnvironment)} ${esc(c.integrationNote)}</p>
            </div>
          </div>
          <div class="two-col" style="margin:6px 0 0 0; padding-top:6px; border-top:1px dotted #C9C1B2; font-size:7.5pt;">
            <div><strong class="status-good">Kelebihan Utama:</strong> ${c.advantages.map(esc).join(' · ')}</div>
            <div><strong class="status-warn">Risiko / Keterbatasan:</strong> ${c.disadvantages.map(esc).join(' · ')}</div>
          </div>
        </div>
      `).join('')}
    </section>`;
  }).join('')}

  <!-- CH 4: SCHOLARSHIPS -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 04</div>
      <h2 class="chapter-title">Lanskap Beasiswa Internasional</h2>
      <p class="chapter-deck">Audit cakupan riil sebelas skema (termasuk BIM &amp; Beasiswa Garuda S1 dari umum.pdf): tidak semua label “fully funded” menutup biaya hidup atau bebas konflik wajib pulang.</p>
    </div>
    <div class="figure">
      <div class="small" style="margin-bottom:6px;"><strong>Gambar 4.1</strong> — Persentase Estimasi Cakupan Kuliah, Biaya Hidup, dan Asrama/Hunian</div>
      ${svgScholarshipCoverageChart()}
      <div class="figure-caption">Sumber: Peraturan resmi masing-masing penyelenggara (${RESEARCH_ACCESS_DATE}). Warna merah pada kolom hunian menandakan risiko selisih sewa aktual.</div>
    </div>
    <table>
      <thead>
        <tr>
          <th style="width:22%">Beasiswa</th>
          <th style="width:10%">Negara</th>
          <th style="width:24%">Manfaat Utama</th>
          <th style="width:17%">Ikatan Kerja / Bond</th>
          <th style="width:14%">Syarat IPK</th>
          <th style="width:13%">Status</th>
        </tr>
      </thead>
      <tbody>
        ${SCHOLARSHIPS.map(s => `
          <tr>
            <td><strong>${esc(s.name)}</strong><br><span class="cite">[${s.citationId}] · ${s.type}</span></td>
            <td>${esc(s.country)}</td>
            <td>${esc(s.benefitSummary)}</td>
            <td>${esc(s.bond)}</td>
            <td>${esc(s.gpaRenewal)}</td>
            <td class="${s.status === 'Target Utama' ? 'status-good' : (s.status === 'Tidak Layak Mandiri' || s.status === 'Konflik Tujuan (Wajib Pulang)') ? 'status-warn' : ''}">${esc(s.status)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <div class="card-alert">
      <p class="card-title">Peringatan Penting Beasiswa Pemerintah RI (BIM &amp; Garuda S1 · Sumber P01)</p>
      <p style="margin:0;">Meskipun menanggung 100% biaya kuliah dan hidup, <strong>Beasiswa Indonesia Maju (BIM)</strong> dan <strong>Beasiswa Garuda S1</strong> mengandung kewajiban hukum untuk kembali ke Indonesia pasca-lulus. Mengambil kerja penuh waktu di negara tujuan melanggar kontrak dan berisiko sanksi pengembalian dana — sehingga keduanya diklasifikasikan <em>Konflik Tujuan</em> untuk profil karier langsung luar negeri.</p>
    </div>
  </section>

  <!-- CH 5: FINANCIAL REALITY -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 05</div>
      <h2 class="chapter-title">Realitas Finansial &amp; Tiga Skenario Risiko</h2>
      <p class="chapter-deck">Perbandingan biaya bruto tahunan, cakupan beasiswa, dan celah pendanaan terhadap cadangan darurat Rp 20 jt/tahun.</p>
    </div>
    <p>Bagian ini secara sengaja <strong>tidak memasukkan pendapatan kerja paruh waktu sebagai dana terjamin</strong> karena izin kerja mahasiswa tunduk pada batas jam, fluktuasi jadwal kuliah berat teknik, dan risiko kesehatan/akademik. Cadangan darurat keluarga <strong>Rp 20.000.000/tahun</strong> diperlakukan sebagai batas pengaman darurat, bukan sumber rutin pembayaran kuliah atau sewa.</p>
    <div class="figure">
      <div class="small" style="margin-bottom:4px;"><strong>Gambar 5.1</strong> — Biaya Bruto Tahunan vs. Cakupan Beasiswa Penuh (Skenario 1: Fully Funded)</div>
      ${svgFinancialGapChart(PROGRAM_EVALUATIONS, 'fully_funded')}
      <div class="figure-caption">Hijau = tertutup beasiswa; Merah = estimasi celah biaya tahunan di luar beasiswa (termasuk asuransi, visa, &amp; amortisasi tiket).</div>
    </div>
    <h3>Perbandingan Tiga Skenario Pendanaan (Estimasi Celah Tahunan dalam Juta Rp)</h3>
    <table>
      <thead>
        <tr>
          <th style="width:24%">Program &amp; Negara</th>
          <th class="num" style="width:15%">Biaya Bruto/Thn</th>
          <th class="num" style="width:15%">Skenario 1:<br>Full Award</th>
          <th class="num" style="width:15%">Skenario 2:<br>Parsial</th>
          <th class="num" style="width:15%">Skenario 3:<br>Ditolak (Mandiri)</th>
          <th style="width:16%">Status Batas<br>Rp 20 jt/thn</th>
        </tr>
      </thead>
      <tbody>
        ${['fully_funded'].map(() => {
          const s1 = evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'fully_funded', 0, false);
          const s2 = evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'partially_funded', 0, false);
          const s3 = evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'scholarship_rejected', 0, false);
          return s1.map(item => {
            const p2 = s2.find(x => x.id === item.id);
            const p3 = s3.find(x => x.id === item.id);
            return `<tr>
              <td><strong>${esc(item.university)}</strong><br><span class="small">${esc(item.country)}</span></td>
              <td class="num">${formatIdrMillions(item.financial.grossAnnualIdr)}</td>
              <td class="num ${item.financial.passesEmergencyCap ? 'status-good' : 'status-warn'}">${formatIdrMillions(item.financial.annualGapIdr)}</td>
              <td class="num">${formatIdrMillions(p2.financial.annualGapIdr)}</td>
              <td class="num">${formatIdrMillions(p3.financial.annualGapIdr)}</td>
              <td class="${item.financial.passesEmergencyCap ? 'status-good' : 'status-warn'}">${esc(item.financial.statusLabel)}</td>
            </tr>`;
          }).join('');
        }).join('')}
      </tbody>
    </table>
    <div class="card-alert">
      <p class="card-title">Temuan Kunci Skenario Penolakan</p>
      <p style="margin:0;">Di bawah skenario penolakan beasiswa (Skenario 3), <strong>SELURUH enam destinasi luar negeri melampaui cadangan darurat Rp 20 jt/thn</strong> secara ekstrem (rentang Rp 164 jt hingga Rp 348 jt per tahun). Karena itu, penerimaan di luar negeri tanpa beasiswa penuh adalah keputusan yang tidak berkelanjutan secara finansial bagi profil ini.</p>
    </div>
  </section>

  <!-- CH 6: IMMIGRATION & CH 7: MATRIX -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 06 &amp; Bab 07</div>
      <h2 class="chapter-title">Imigrasi Pasca-Lulus &amp; Evaluasi Komparatif Negara</h2>
      <p class="chapter-deck">Perbandingan transisi visa kerja dan matriks penilaian sepuluh dimensi lintas enam negara.</p>
    </div>
    <table>
      <thead>
        <tr>
          <th style="width:13%">Negara</th>
          <th style="width:20%">Izin Cari Kerja</th>
          <th style="width:28%">Jalur Izin Kerja Formal</th>
          <th style="width:21%">Realitas Bahasa Kerja</th>
          <th style="width:18%">Catatan Kritis</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>Singapura</strong></td><td>LTVP 1 thn (non-renew)</td><td>EP: min. S$5.600 (2026) → S$6.000 (Jan 2027) + COMPASS 40</td><td>Inggris dominan</td><td>Median NUS ISE S$5.000 di bawah EP 2027</td></tr>
        <tr><td><strong>Jepang</strong></td><td>Designated Act. 6+6 bln</td><td>Engineer / Specialist in Humanities (sponsor kontrak)</td><td>JLPT N2–N1 esensial</td><td>Pola rekrutmen <em>shinsotsu</em> sejak tahun ke-3</td></tr>
        <tr><td><strong>Korea Selatan</strong></td><td>D-10-1 s.d. 2–3 thn</td><td>E-7-1 / jalur high-tech D-10-T &amp; E-7-T</td><td>TOPIK 4+ sangat krusial</td><td>TOPIK 4 bebas tabel poin D-10</td></tr>
        <tr><td><strong>Taiwan</strong></td><td>ARC 1+1 thn (Open Work)</td><td>Sistem 70 Poin (gaji NT$47.971+ = 40 poin)</td><td>Mandarin (TOCFL B1+)</td><td>Paling terbuka untuk langsung bekerja</td></tr>
        <tr><td><strong>Jerman</strong></td><td>§20: 18 bln kerja bebas</td><td>EU Blue Card 2026: €45.934,20 (lulusan baru)</td><td>Jerman C1 wajib pabrik</td><td>PR cepat 21 bln (B1) / 27 bln (A1)</td></tr>
        <tr><td><strong>Hungaria</strong></td><td>Job-Seeking 9 bln</td><td>Employment Permit / Hungarian Card / Blue Card</td><td>Inggris di SSC/MNC</td><td>9 bln tidak dapat diperpanjang</td></tr>
      </tbody>
    </table>
    <p class="small" style="margin:-4px 0 10px 0;"><strong>Akreditasi Gelar Teknik Internasional (Washington Accord / EUR-ACE · P01):</strong> ${STUDENT_PROFILE_AUDIT.accreditationCodes.map(a => `${a.country}: <em>${a.body}</em>`).join(' · ')}.</p>
    <h3>Matriks Evaluasi Komparatif Negara (Skor Analitis Subjektif 1–10, Bukan Statistik Resmi)</h3>
    <table>
      <thead>
        <tr>
          <th style="width:16%">Negara</th>
          <th class="num">Beas.</th>
          <th class="num">Finan.</th>
          <th class="num">Akad.</th>
          <th class="num">Kurik.</th>
          <th class="num">Kerja</th>
          <th class="num">Imig.</th>
          <th class="num">Bhs.</th>
          <th class="num">Indus.</th>
          <th class="num">Aman</th>
          <th class="num">Mob.</th>
          <th class="num">Rerata</th>
        </tr>
      </thead>
      <tbody>
        ${COUNTRIES.map(c => {
          const vals = Object.values(c.scores);
          const avg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2);
          return `<tr>
            <td><strong>${esc(c.name)}</strong></td>
            <td class="num">${c.scores.scholarship.toFixed(1)}</td>
            <td class="num">${c.scores.financial.toFixed(1)}</td>
            <td class="num">${c.scores.academic.toFixed(1)}</td>
            <td class="num">${c.scores.curriculum.toFixed(1)}</td>
            <td class="num">${c.scores.employment.toFixed(1)}</td>
            <td class="num">${c.scores.immigration.toFixed(1)}</td>
            <td class="num">${c.scores.language.toFixed(1)}</td>
            <td class="num">${c.scores.industry.toFixed(1)}</td>
            <td class="num">${c.scores.safety.toFixed(1)}</td>
            <td class="num">${c.scores.mobility.toFixed(1)}</td>
            <td class="num"><strong>${avg}</strong></td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
    <p class="small">Catatan Metodologi: Skor di atas merupakan sintesis analitis kualitatif berbasis bukti sumber primer (${RESEARCH_ACCESS_DATE}). Penentuan bobot dan keputusan universitas akhir dilakukan secara ketat pada <strong>Volume 02</strong> dengan memisahkan kendala finansial keras dari skor berbobot.</p>
  </section>

  <!-- CH 8 & CH 9: RISK & ROADMAP -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 08 &amp; Bab 09</div>
      <h2 class="chapter-title">Register Risiko &amp; Peta Jalan Persiapan 2028</h2>
      <p class="chapter-deck">Pemetaan probabilitas-dampak risiko utama dan jadwal kondisional menuju pendaftaran 2028.</p>
    </div>
    <div class="figure">
      <div class="small" style="margin-bottom:4px;"><strong>Gambar 8.1</strong> — Peta Panas Prioritisasi Risiko (Probabilitas × Dampak)</div>
      ${svgRiskHeatmap()}
    </div>
    <table>
      <thead><tr><th style="width:6%">ID</th><th style="width:30%">Risiko Utama</th><th class="num" style="width:8%">P×I</th><th style="width:18%">Opsi Terdampak</th><th style="width:38%">Strategi Mitigasi Realistis</th></tr></thead>
      <tbody>
        ${RISK_REGISTER.map(r => `<tr><td class="mono"><strong>${r.id}</strong></td><td>${esc(r.risk)}</td><td class="num ${r.probability * r.impact >= 16 ? 'status-warn' : ''}">${r.probability * r.impact}</td><td>${esc(r.affected)}</td><td>${esc(r.mitigation)}</td></tr>`).join('')}
      </tbody>
    </table>
    <h3>Peta Jalan Kronologis (Kondisional terhadap Kalender Resmi 2028)</h3>
    <table>
      <thead><tr><th style="width:18%">Periode</th><th style="width:20%">Tahap</th><th style="width:42%">Aksi Utama</th><th style="width:20%">Syarat / Catatan</th></tr></thead>
      <tbody>
        ${ROADMAP_2028.map(m => `<tr><td class="mono"><strong>${esc(m.period)}</strong></td><td>${esc(m.phase)}</td><td>${m.actions.map(esc).join(' • ')}</td><td class="small">${esc(m.conditionalNote)}</td></tr>`).join('')}
      </tbody>
    </table>
  </section>

  <!-- CH 10 & BIBLIOGRAPHY -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 10 &amp; Lampiran</div>
      <h2 class="chapter-title">Ringkasan Lanskap &amp; Daftar Pustaka Resmi</h2>
      <p class="chapter-deck">Kesimpulan lintas negara sebelum masuk ke seleksi spesifik pada Volume 02, beserta rujukan Tier 1 &amp; Tier 2.</p>
    </div>
    <div class="two-col">
      <div class="card">
        <div class="card-title">Temuan Utama Lanskap 2028</div>
        <ul>
          <li><strong>Akademik &amp; Bahasa Inggris Terbaik:</strong> Singapura (NUS ISE murni) &amp; Korea Selatan (KAIST ISE).</li>
          <li><strong>Keamanan Finansial Tanpa Ikatan Kerja:</strong> Jepang (MEXT Gakubu — satu-satunya tunjangan penuh di atas biaya hidup rata-rata nasional).</li>
          <li><strong>Imigrasi Paling Terbuka:</strong> Jerman (Eropa) &amp; Taiwan (Asia).</li>
          <li><strong>Tukar Guling Utama:</strong> Jerman &amp; Hungaria memperlihatkan ilusi “murah/gratis” bila biaya hidup aktual dan ketiadaan beasiswa penuh S1 tidak dihitung secara disiplin.</li>
        </ul>
      </div>
      <div class="card">
        <div class="card-title">Pertanyaan Terbuka Menuju Volume 02</div>
        <ul>
          <li>Bagaimana skor rapor terbaru &amp; hasil diagnostik IELTS/TOEFL siswa?</li>
          <li>Seberapa tinggi kesiapan pribadi mempelajari bahasa Jepang atau Mandarin secara intensif?</li>
          <li>Apakah ikatan kerja 3 tahun di Singapura dapat diterima sebagai risiko strategis?</li>
          <li>Apakah kuota, tarif kuliah, dan aturan EP 2027/2028 akan berubah lagi saat pendaftaran dibuka?</li>
        </ul>
      </div>
    </div>
    <h3>Daftar Pustaka Terverifikasi (Diakses ${RESEARCH_ACCESS_DATE})</h3>
    <table style="font-size:6.8pt;">
      <thead><tr><th style="width:6%">ID</th><th style="width:8%">Tier</th><th style="width:24%">Institusi</th><th style="width:27%">Dokumen / Judul</th><th style="width:35%">URL Resmi &amp; Siklus</th></tr></thead>
      <tbody>
        ${CITATIONS.map(c => `<tr><td class="mono">${c.id}</td><td class="mono">${c.tier}</td><td>${esc(c.org)}</td><td>${esc(c.title)}</td><td class="mono" style="word-break:break-all;">${esc(c.url)}<br><span style="color:#78716C;">${esc(c.updated)}</span></td></tr>`).join('')}
      </tbody>
    </table>
  </section>
</body>
</html>`;

// ======================================================
// DOCUMENT 2: THE OPTIMAL UNDERGRADUATE PATHWAY 2028
// ======================================================
const sens = runSensitivityAnalysis(PROGRAM_EVALUATIONS);

const vol2Html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8"/>
<title>The Optimal Undergraduate Pathway 2028</title>
<style>${baseCss('#16423C', '#E8F1EF', 'VOLUME 02 · THE OPTIMAL UNDERGRADUATE PATHWAY 2028')}</style>
</head>
<body>
  <!-- COVER -->
  <section class="cover" style="background:#F4F6F5;">
    <div class="cover-top">
      <span>Buku Panduan Keputusan &amp; Eksekusi Strategis</span>
      <span>Vol. 02 / 02 · Intake 2028</span>
    </div>
    <div class="cover-title-block">
      <div class="cover-kicker">Rekomendasi Berbasis Bukti · Desember 2026</div>
      <h1 class="cover-title">The Optimal Undergraduate Pathway 2028</h1>
      <p class="cover-subtitle">Seleksi Personal Universitas, Program Studi, Portofolio Beasiswa, Analisis Sensitivitas, dan Cetak Biru Eksekusi Menuju Karier Teknik Global.</p>
      <div class="cover-rule"></div>
      <div class="card-accent" style="max-width:148mm; background:#FFFFFF;">
        <div class="cover-meta-label" style="color:#16423C;">Tesis Keputusan Utama (Bersyarat)</div>
        <p style="font-size:10pt; margin:4px 0 0 0;"><strong>Jalur Utama:</strong> NUS — B.Eng. (Industrial &amp; Systems Engineering) + <em>Science &amp; Technology Undergraduate Scholarship</em>.<br/><strong>Jalur Sekunder (Nol Bond):</strong> Jepang — MEXT Undergraduate (Gakubu, IPA-A).<br/><strong>Ditolak Kendala Keras:</strong> KIT Jerman (wajib &gt;Rp 340 jt/thn tanpa beasiswa penuh S1).</p>
      </div>
    </div>
    <div>
      <div class="cover-meta-grid">
        <div>
          <div class="cover-meta-label">Kendala Keras</div>
          <div class="cover-meta-val">Beasiswa Penuh · Gap ≤ Rp 20 jt/thn</div>
        </div>
        <div>
          <div class="cover-meta-label">Metodologi</div>
          <div class="cover-meta-val">8 Kriteria Berbobot + Uji 4 Skenario</div>
        </div>
        <div>
          <div class="cover-meta-label">Tanggal Akses Bukti</div>
          <div class="cover-meta-val">${RESEARCH_ACCESS_DATE}</div>
        </div>
      </div>
    </div>
  </section>

  <!-- TOC -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Struktur Keputusan</div>
      <h2 class="chapter-title">Daftar Isi &amp; Kerangka Pengambilan Keputusan</h2>
      <p class="chapter-deck">Setiap rekomendasi diuji terhadap kendala finansial keras sebelum diranking oleh model berbobot.</p>
    </div>
    <div style="margin: 12px 0;">
      ${[
        ['01', 'Profil Keputusan Pribadi', 'Kendala mutlak vs. preferensi yang dapat dinegosiasikan'],
        ['02', 'Asesmen Kecocokan Akademik', 'Kesesuaian matematika, komputasi & audit transkrip sementara'],
        ['03', 'Perbandingan 7 Program Universitas', 'NUS, NTU, KAIST, NCKU, Jepang MEXT, BME & KIT'],
        ['04', 'Strategi Portofolio Beasiswa', 'Target utama, sekunder, kontinjensi & beasiswa tidak cocok'],
        ['05', 'Kelayakan Finansial Akhir', 'Biaya 4 tahun, stres kurs +10% & status lolos kendala'],
        ['06', 'Strategi Karier & Imigrasi', 'Peta jalur admisi → magang → izin kerja → karier'],
        ['07', 'Matriks Keputusan Berbobot Akhir', 'Model 8 kriteria & analisis sensitivitas 4 skenario'],
        ['08', 'Rekomendasi Strategis Akhir', 'Primary, Secondary & Contingency Pathway'],
        ['09', 'Cetak Biru Eksekusi Pribadi', 'Prioritas segera, portofolio, esai, wawancara & visa'],
        ['10', 'Kerangka Keputusan 7 Pertanyaan', 'Daftar uji final + Lampiran Audit Konflik & Bibliografi'],
      ].map(([n, t, d]) => `<div class="toc-item"><span><span class="toc-num">${n}</span><strong>${t}</strong></span><span class="small">${d}</span></div>`).join('')}
    </div>
    <div class="card">
      <div class="card-title">Filosofi Seleksi</div>
      <p style="margin:0;">Universitas terbaik <em>bukan</em> institusi dengan peringkat dunia tertinggi, melainkan kombinasi negara–kampus–program–beasiswa yang secara simultan memberikan kompatibilitas akademik kuat, keberlanjutan finansial, aksesibilitas beasiswa realistis, eksposur industri nyata, dan jalur kerja pasca-lulus yang kredibel.</p>
    </div>
  </section>

  <!-- CH 1 & CH 2 -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 01 &amp; Bab 02</div>
      <h2 class="chapter-title">Profil Keputusan Pribadi &amp; Kecocokan Akademik</h2>
      <p class="chapter-deck">Memisahkan syarat non-negosiasi dari preferensi fleksibel serta menilai kesiapan disiplin ISE vs. ME.</p>
    </div>
    <table>
      <thead><tr><th style="width:28%">Dimensi Profil</th><th style="width:46%">Parameter Awal</th><th style="width:26%">Klasifikasi</th></tr></thead>
      <tbody>
        <tr><td><strong>Kewarganegaraan &amp; Pendidikan</strong></td><td>WNI, lulusan SMA Indonesia, target masuk S1 tahun 2028</td><td>Terkonfirmasi (Tetap)</td></tr>
        <tr><td><strong>Batasan Finansial</strong></td><td>Prioritas mutlak beasiswa penuh; cadangan darurat keluarga ±Rp 20 jt/thn (bukan dana rutin)</td><td><strong>Kendala Keras (Hard)</strong></td></tr>
        <tr><td><strong>Tujuan Karier</strong></td><td>Bekerja profesional langsung di negara tujuan pasca-lulus (bukan jalur riset/akademisi)</td><td>Terkonfirmasi (Utama)</td></tr>
        <tr><td><strong>Disiplin Akademik</strong></td><td>Utama: Teknik Industri / ISE; Alternatif: Teknik Mesin</td><td>Preferensi Terstruktur</td></tr>
        <tr><td><strong>Bahasa Pengantar</strong></td><td>Bahasa Inggris paling efisien; target IELTS kompetitif <strong>7.5 (W/S 7.0)</strong></td><td>Dapat Dinegosiasikan</td></tr>
        <tr><td><strong>Profil &amp; Riset Siswa</strong></td><td>Informatika <strong>&gt;95</strong> · Matematika &amp; Sains <strong>89–95</strong> · 3 portofolio riset mandiri (sumber <code>P02</code> &amp; <code>P03</code>); rapor legalisir &amp; IELTS belum diunggah</td><td><strong>Sebagian Terverifikasi</strong></td></tr>
      </tbody>
    </table>
    <div class="card-accent" style="margin:6px 0 8px 0;">
      <div class="card-title">Unique Value Proposition (UVP) &amp; 3 Portofolio Riset Siswa (Sumber P02 &amp; P03)</div>
      <p style="font-size:7.6pt; margin:0 0 5px 0;">${esc(STUDENT_PROFILE_AUDIT.uvp)}</p>
      <div class="three-col" style="margin:0; font-size:7.2pt;">
        ${STUDENT_PROFILE_AUDIT.researchPortfolios.map(rp => `<div style="background:#FFFFFF; border:1px solid #E2DDD3; padding:6px 7px; border-radius:3px;"><strong>${esc(rp.title)}</strong><br><span style="color:#44403C;">${esc(rp.reframing)}</span></div>`).join('')}
      </div>
    </div>
    <h3>Kecocokan Akademik: Mengapa ISE Diprioritaskan di Atas ME?</h3>
    <div class="two-col">
      <div class="card">
        <div class="card-title">Kekuatan Jalur ISE</div>
        <p>Menggabungkan probabilitas, statistika, riset operasi, pemrograman (Python/SQL), dan sistem produksi. Sangat selaras dengan target kerja industri modern (supply chain, semikonduktor fab ops, logistik, analitik) yang menghargai pengambilan keputusan berbasis data dan tidak bergantung sepenuhnya pada laboratorium fisik berat.</p>
      </div>
      <div class="card">
        <div class="card-title">Peran Sah Teknik Mesin</div>
        <p>Apabila jalur beasiswa penuh paling aman finansial tersedia di Teknik Mesin (terutama MEXT Jepang Gakubu atau spesialisasi Systems di NTU MAE), Teknik Mesin tetap menjadi opsi akademik sangat kuat — asalkan siswa bersedia memperkuat mekanika, termodinamika, fluida, dan CAD sejak awal.</p>
      </div>
    </div>
    <p class="small"><strong>Persiapan Pra-Kuliah Wajib:</strong> Kalkulus diferensial-integral, aljabar linear dasar, probabilitas &amp; statistika deskriptif, dasar pemrograman Python, dan fisika mekanika. Area tersulit lazimnya adalah kecepatan pembuktian matematis semester 1–2 dan standar penulisan akademik Inggris.</p>
  </section>

  <!-- CH 3: 7-PROGRAM COMPARISON -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 03</div>
      <h2 class="chapter-title">Perbandingan Spesifik Tujuh Program Universitas</h2>
      <p class="chapter-deck">Detail gelar resmi, bahasa pengantar, syarat masuk SMA Indonesia, biaya, dan risiko utama.</p>
    </div>
    <table style="font-size:7.3pt;">
      <thead>
        <tr>
          <th style="width:17%">Kampus &amp; Gelar Resmi</th>
          <th style="width:11%">Bahasa</th>
          <th style="width:18%">Syarat Utama SMA RI</th>
          <th style="width:17%">Beasiswa Relevan</th>
          <th style="width:18%">Keunggulan Industri &amp; Magang</th>
          <th style="width:19%">Risiko Akademik / Finansial</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>NUS</strong><br>B.Eng. (Industrial &amp; Systems Eng.) <span class="cite">[C05]</span></td><td>Inggris</td><td>Ijazah SMA + IELTS 6.5 (R/W 6.5) / TOEFL 92. SAT opsional.</td><td>S&amp;T Undergrad / AUS (bond 3 thn)</td><td>EAB/Washington Accord, <em>Systems Design Project</em> &amp; IA di hub MNC SG.</td><td>Beasiswa sangat ketat; kenaikan EP S$6.000 (2027).</td></tr>
        <tr><td><strong>NTU</strong><br>B.Eng. (Mechanical Eng. — Systems Spec.) <span class="cite">[C08]</span></td><td>Inggris</td><td>Ijazah SMA (≥85 kompetitif) + IELTS 6.5 (W/S 6.5) + Referee.</td><td>AUS / Nanyang Global (bond 3 thn)</td><td>MAE bereputasi tinggi, magang manufaktur &amp; otomasi.</td><td>Bukan ISE murni; celah dorm AUS ~Rp 32 jt/thn.</td></tr>
        <tr><td><strong>KAIST</strong><br>B.S. Industrial &amp; Systems Eng. <span class="cite">[C14]</span></td><td>Inggris (mayoritas)</td><td>Rapor SMA, Inggris, SAT/IB/AP sangat membantu. Tahun 1 <em>undeclared</em>.</td><td>KAIST Intl (otomatis, IPK ≥2,7/4,3)</td><td>Koneksi Samsung, SK hynix, Hyundai, AI &amp; smart factory.</td><td>Tunjangan KRW 350k menyisakan celah hidup ~Rp 50 jt/thn.</td></tr>
        <tr><td><strong>Jepang (MEXT)</strong><br>B.Eng. Mechanical / Systems (IPA-A) <span class="cite">[C11]</span></td><td>Jepang (1 thn prep)</td><td>Ujian tertulis Kedutaan (Mat, Fis/Kim, Eng, Jpn) + wawancara.</td><td>MEXT Gakubu (100% penuh, nol bond)</td><td>Ekosistem manufaktur, otomotif &amp; robotika kelas dunia.</td><td>Total 5 thn; mutlak butuh JLPT N2–N1 untuk kerja.</td></tr>
        <tr><td><strong>NCKU</strong><br>B.S. Industrial &amp; Info. Mgmt. <span class="cite">[C16]</span></td><td>Mandarin (+ buku Ing.)</td><td>Rapor SMA + bukti kesiapan dwibahasa (TOCFL &amp; Inggris).</td><td>Taiwan MOE (NT$40k/sem + 15k/bln)</td><td>Dekat Tainan Science Park (TSMC, UMC, elektronik).</td><td>Celah tuition NT$11,7k/thn + beban bahasa Mandarin.</td></tr>
        <tr><td><strong>BME Budapest</strong><br>B.Sc. Eng. Mgmt. / Mechanical <span class="cite">[C21]</span></td><td>Inggris</td><td>Ijazah SMA + IELTS 5.5 + ujian masuk Matematika/Fisika.</td><td>Stipendium Hungaricum (Kemdiktisaintek)</td><td>Pabrik EV/otomotif UE (Audi, Mercedes, CATL, Bosch).</td><td>Celah biaya hidup Budapest besar bila tanpa dorm.</td></tr>
        <tr><td><strong>KIT Karlsruhe</strong><br>B.Sc. Wirtschaftsingenieurwesen <span class="cite">[C18]</span></td><td>Jerman C1</td><td>Wajib 1 thn Studienkolleg + FSP + TestDaF 4×4 / DSH-2.</td><td>Tidak ada penuh S1 (DAAD langka)</td><td>Jantung industri Jerman (Bosch, Siemens, Daimler).</td><td><strong>Gagal keras:</strong> €1.500/sem + Sperrkonto €11.904/thn.</td></tr>
      </tbody>
    </table>
    <div class="card-alert">
      <p class="card-title">Koreksi Kritis Program NTU</p>
      <p style="margin:0;">Verifikasi langsung situs resmi NTU mengonfirmasi bahwa <strong>NTU tidak menawarkan S1 mandiri B.Eng. in Industrial &amp; Systems Engineering</strong>. Singkatan "IEM" di NTU merujuk pada <em>Information Engineering and Media</em> (di bawah EEE). Karena itu, pada matriks keputusan Volume 02, NTU dievaluasi secara akurat berdasarkan <strong>B.Eng. Mechanical Engineering (Systems Engineering Specialisation)</strong>.</p>
    </div>
  </section>

  <!-- CH 4 & CH 5: SCHOLARSHIP PORTFOLIO & FINANCIAL -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 04 &amp; Bab 05</div>
      <h2 class="chapter-title">Strategi Portofolio Beasiswa &amp; Kelayakan Finansial</h2>
      <p class="chapter-deck">Pembagian risiko aplikasi berlapis dan uji ketahanan celah biaya terhadap depresiasi kurs +10%.</p>
    </div>
    <div class="three-col">
      <div class="card-accent">
        <div class="card-title">Tier 1 — Target Utama</div>
        <p class="small" style="margin:0;"><strong>NUS S&amp;T Scholarship</strong> (terbaik akademik &amp; bahasa Inggris) &amp; <strong>MEXT Gakubu Jepang</strong> (teraman finansial &amp; nol ikatan kerja). Keduanya dijalankan paralel karena kalender seleksinya tidak saling menutup.</p>
      </div>
      <div class="card">
        <div class="card-title">Tier 2 — Sekunder Strategis</div>
        <p class="small" style="margin:0;"><strong>NUS/NTU AUS</strong>, <strong>KAIST Intl Scholarship</strong>, dan <strong>Taiwan MOE (NCKU)</strong>. Digunakan untuk memperluas peluang, dengan catatan cadangan tambahan bila celah biaya melebihi Rp 20 jt/thn.</p>
      </div>
      <div class="card-alert">
        <div class="card-title">Ditolak / Jaring Pengaman</div>
        <p class="small" style="margin:0;"><strong>KIT Jerman</strong> ditolak untuk jenjang S1 (simpan untuk S2!). <strong>PTN Top Indonesia (UI/ITB/UGM)</strong> wajib menjadi jaring pengaman akhir apabila seluruh beasiswa penuh luar negeri gagal diraih.</p>
      </div>
    </div>
    <h3>Uji Stres Finansial (Kurs Dasar vs. Depresiasi Rupiah +10%, Skenario Beasiswa Penuh)</h3>
    <table>
      <thead>
        <tr>
          <th style="width:24%">Program</th>
          <th class="num" style="width:15%">Celah / Thn<br>(Kurs Dasar)</th>
          <th class="num" style="width:15%">Celah / Thn<br>(FX +10%)</th>
          <th class="num" style="width:15%">Total 4 Thn<br>(Kurs Dasar)</th>
          <th style="width:31%">Penilaian Kendala Keras (≤ Rp 20 jt/thn)</th>
        </tr>
      </thead>
      <tbody>
        ${evaluatePrograms(PROGRAM_EVALUATIONS, WEIGHT_PRESETS.baseline.weights, 'fully_funded', 0, false).map(p => {
          const shock = evaluatePrograms([p], WEIGHT_PRESETS.baseline.weights, 'fully_funded', 10, false)[0];
          return `<tr>
            <td><strong>${esc(p.university)}</strong><br><span class="small">${esc(p.scholarshipName)}</span></td>
            <td class="num ${p.financial.passesEmergencyCap ? 'status-good' : 'status-warn'}">${formatIdrMillions(p.financial.annualGapIdr)}</td>
            <td class="num ${shock.financial.passesEmergencyCap ? 'status-good' : 'status-warn'}">${formatIdrMillions(shock.financial.annualGapIdr)}</td>
            <td class="num">${formatIdrMillions(p.financial.fourYearGapIdr)}</td>
            <td class="small">${esc(p.hardConstraintNote)}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
    <p class="small">Sumber perhitungan: Model finansial <code>decision-model.ts</code>. Biaya bruto mencakup uang kuliah, makan/hidup, asrama hemat, asuransi, visa, dan tiket/misc. Tidak ada pendapatan kerja paruh waktu yang dihitung sebagai dana terjamin.</p>
  </section>

  <!-- CH 6 & CH 7: CAREER PIPELINE & WEIGHTED MATRIX -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 06 &amp; Bab 07</div>
      <h2 class="chapter-title">Matriks Keputusan Berbobot &amp; Analisis Sensitivitas</h2>
      <p class="chapter-deck">Pengujian transparan 8 kriteria berbobot terpisah dari gerbang kendala finansial keras.</p>
    </div>
    <div class="figure">
      <div class="small" style="margin-bottom:4px;"><strong>Gambar 7.1</strong> — Peringkat Skor Total Berbobot (Baseline: 20% Beasiswa, 20% Finansial, 15% Kurikulum, 15% Kerja, 10% Imigrasi, 10% Industri, 5% Bahasa, 5% Aman)</div>
      ${svgWeightedBarChart(evalsFull, '#16423C')}
    </div>
    <table style="font-size:7.3pt;">
      <thead>
        <tr>
          <th style="width:4%">#</th>
          <th style="width:17%">Program</th>
          ${CRITERION_KEYS.map(k => `<th class="num" style="width:6.5%">${esc(CRITERION_LABELS[k].split(' ')[0])}<br><span style="font-weight:400;">${WEIGHT_PRESETS.baseline.weights[k]}%</span></th>`).join('')}
          <th class="num" style="width:8%">Skor</th>
          <th style="width:10%">Kendala</th>
          <th style="width:9%">Yakin</th>
        </tr>
      </thead>
      <tbody>
        ${evalsFull.map(e => `
          <tr>
            <td class="mono">${e.rank}</td>
            <td><strong>${esc(e.university)}</strong><br><span class="small">${esc(e.country)}</span></td>
            ${CRITERION_KEYS.map(k => `<td class="num">${e.scores[k].toFixed(1)}</td>`).join('')}
            <td class="num"><strong>${e.weightedScore.toFixed(2)}</strong></td>
            <td class="${e.financial.passesEmergencyCap ? 'status-good' : 'status-warn'}">${e.financial.passesEmergencyCap ? 'Lulus' : 'Gagal'}</td>
            <td>${esc(e.confidence)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <div class="figure">
      <div class="small" style="margin-bottom:4px;"><strong>Gambar 7.2</strong> — Analisis Sensitivitas: Pergeseran Skor di Bawah Empat Prioritas Berbeda</div>
      ${svgSensitivitySlope(PROGRAM_EVALUATIONS)}
      <div class="figure-caption">Temuan stabil: NUS ISE konsisten memimpin pada skenario Baseline (${sens.baseline.topScore.toFixed(2)}), Career-First (${sens.career_first.topScore.toFixed(2)}), dan Academic-Fit (${sens.academic_first.topScore.toFixed(2)}). Pada skenario Funding-First, selisih dengan Jepang MEXT menyempit tajam — mengonfirmasi bahwa MEXT adalah alternatif finansial paling kuat tanpa ikatan kerja.</div>
    </div>
  </section>

  <!-- CH 8: RECOMMENDATIONS -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 08</div>
      <h2 class="chapter-title">Rekomendasi Strategis Akhir</h2>
      <p class="chapter-deck">Tiga jalur berlapis yang menjaga keseimbangan kualitas akademik, kelayakan finansial, dan prospek kerja langsung.</p>
    </div>
    <div class="card-accent" style="margin-bottom:12px;">
      <div class="mono" style="font-size:7.5pt; color:#16423C; letter-spacing:0.08em;">PRIMARY PATHWAY · REKOMENDASI UTAMA BERSYARAT</div>
      <h3 style="margin:3px 0 6px 0; font-size:15pt; color:#141413;">NUS — B.Eng. (Industrial &amp; Systems Engineering) + Science &amp; Technology Undergraduate Scholarship</h3>
      <p><strong>Mengapa Unggul:</strong> Memadukan kurikulum ISE murni berakreditasi Washington Accord, bahasa Inggris 100%, paparan industri regional terbaik, median gaji lulusan baru tertinggi (S$5.000/bln), serta celah biaya tahunan terkelola (di bawah batas darurat Rp 20 jt/thn bila meraih S&amp;T Scholarship).</p>
      <div class="two-col" style="margin:4px 0 0 0; font-size:7.8pt;">
        <div><strong>Syarat Mutlak Penerimaan:</strong> Surat resmi beasiswa S&amp;T (atau AUS dengan peninjauan ulang selisih asrama), IELTS ≥6.5 (R/W ≥6.5), pemahaman kontrak bond MOE 3 tahun.</div>
        <div><strong>Risiko Kunci &amp; Mitigasi:</strong> Kenaikan EP S$6.000 (Jan 2027) melampaui median gaji fresh grad. Wajib memaksimalkan magang MNC/tech &amp; keterampilan Python/SQL/OR untuk menembus kuartil atas gaji.</div>
      </div>
    </div>
    <div class="card" style="margin-bottom:12px;">
      <div class="mono" style="font-size:7.5pt; color:#1E3A5F; letter-spacing:0.08em;">SECONDARY PATHWAY · TERBAIK BEBAS IKATAN KERJA</div>
      <h3 style="margin:3px 0 6px 0; font-size:14pt; color:#141413;">Jepang — MEXT Undergraduate (Gakubu, IPA-A: Mechanical / Systems Engineering)</h3>
      <p><strong>Mengapa Dipilih:</strong> Satu-satunya opsi dengan <strong>stabilitas finansial tertinggi</strong> (tunjangan ¥117.000/bln di atas rata-rata nasional JASSO ¥105.000/bln, bebas kuliah 100%, tiket PP penuh, <em>tanpa ikatan dinas</em>). Melindungi keluarga dari seluruh risiko inflasi sewa atau bond hukum.</p>
      <p style="margin:0; font-size:7.8pt;"><strong>Tukar Guling:</strong> Total studi 5 tahun (+1 thn bahasa), disiplin lebih condong ke Teknik Mesin/Presisi daripada ISE murni, dan wajib mencapai kemahiran bahasa Jepang (JLPT N2–N1) untuk menembus rekrutmen <em>shinsotsu</em>.</p>
    </div>
    <div class="card" style="margin-bottom:12px;">
      <div class="mono" style="font-size:7.5pt; color:#57534E; letter-spacing:0.08em;">CONTINGENCY PATHWAY · JARING PENGAMAN WAJIB</div>
      <h3 style="margin:3px 0 6px 0; font-size:13pt; color:#141413;">NCKU (Taiwan MOE) / BME (SH) — atau PTN Top Indonesia (UI / ITB / UGM)</h3>
      <p style="margin:0; font-size:8pt;">Apabila kedua jalur utama gagal, <strong>NCKU (Taiwan MOE)</strong> adalah opsi luar negeri dengan celah biaya terkecil (~Rp 18 jt/thn) dan izin kerja 1+1 tahun paling terbuka — namun menuntut kesiapan bahasa Mandarin. Jika dukungan dana di atas Rp 20 jt/thn tidak tersedia, <strong>melanjutkan S1 Teknik Industri/Mesin di PTN unggulan Indonesia</strong> lalu mengejar S2 beasiswa penuh di Jerman/Jepang/Singapura adalah strategi paling rasional dan bebas utang.</p>
    </div>
  </section>

  <!-- CH 9 & CH 10 -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Bab 09 &amp; Bab 10</div>
      <h2 class="chapter-title">Cetak Biru Eksekusi &amp; Kerangka 7 Pertanyaan Akhir</h2>
      <p class="chapter-deck">Langkah operasional menuju pendaftaran 2028 dan daftar uji mandatori sebelum menerima tawaran.</p>
    </div>
    <div class="two-col">
      <div class="card">
        <div class="card-title">Prioritas Segera (0–6 Bulan ke Depan)</div>
        <ul>
          <li>Kunci konsistensi nilai rapor Matematika, Fisika, &amp; Bahasa Inggris.</li>
          <li>Ambil tes diagnostik IELTS Academic (identifikasi kelemahan R/W/S).</li>
          <li>Buat 1 proyek portofolio ISE nyata (mis. optimasi jadwal/antrean dengan Python + dokumentasi metrik dampak).</li>
          <li>Mulai latihan soal tertulis MEXT (Matematika A/B &amp; Fisika).</li>
        </ul>
      </div>
      <div class="card">
        <div class="card-title">Eksekusi Aplikasi (2027–2028)</div>
        <ul>
          <li>Ujian resmi IELTS mid-2027 (target overall ≥7.0, setiap band ≥6.5).</li>
          <li>Siapkan <em>Referee Appraisal</em> dari guru inti &amp; draf esai kepemimpinan/dampak.</li>
          <li>Daftarkan serentak: KAIST, Stipendium Hungaricum, NCKU/MOE, NUS, NTU, dan MEXT Gakubu (serta SNBP/SNBT sebagai pengaman).</li>
          <li>Audit setiap <em>offer</em> terhadap celah kurs +10% sebelum menandatangani kontrak apa pun.</li>
        </ul>
      </div>
    </div>
    <div class="two-col">
      <div class="card">
        <div class="card-title">Playbook Taktis NUS (ABA &amp; Wawancara · P02)</div>
        <ul style="font-size:7.4pt;">
          ${STUDENT_PROFILE_AUDIT.nusPlaybook.map(x => `<li>${esc(x)}</li>`).join('')}
        </ul>
      </div>
      <div class="card">
        <div class="card-title">Playbook Taktis NTU (2 Portal &amp; Referee · P03)</div>
        <ul style="font-size:7.4pt;">
          ${STUDENT_PROFILE_AUDIT.ntuPlaybook.map(x => `<li>${esc(x)}</li>`).join('')}
        </ul>
      </div>
    </div>
    <h3>Kerangka Keputusan Mandiri: 7 Pertanyaan Uji Akhir</h3>
    <table>
      <tbody>
        ${SEVEN_DECISION_QUESTIONS.map(item => `<tr><td style="width:36%"><strong>${esc(item.q)}</strong></td><td style="width:64%">${esc(item.a)}</td></tr>`).join('')}
      </tbody>
    </table>
  </section>

  <!-- APPENDIX: CONFLICT & UNCERTAINTY REGISTER -->
  <section class="chapter">
    <div class="chapter-header">
      <div class="chapter-num">Lampiran A &amp; B</div>
      <h2 class="chapter-title">Register Audit Konflik, Ketidakpastian &amp; Referensi</h2>
      <p class="chapter-deck">Koreksi atas asumsi awal, keterbatasan dokumen, dan poin yang menunggu publikasi resmi siklus 2028.</p>
    </div>
    <table style="font-size:7.2pt;">
      <thead><tr><th style="width:5%">ID</th><th style="width:22%">Topik</th><th style="width:23%">Asumsi Awal</th><th style="width:35%">Temuan Terverifikasi</th><th style="width:15%">Status</th></tr></thead>
      <tbody>
        ${CONFLICT_AUDIT.map(a => `<tr><td class="mono"><strong>${a.id}</strong></td><td><strong>${esc(a.topic)}</strong><br><span class="cite">[${a.sourceId}]</span></td><td>${esc(a.preliminaryAssumption)}</td><td>${esc(a.verifiedFinding)}</td><td class="${a.status === 'Dikoreksi' || a.status === 'Konflik Yuridis' ? 'status-warn' : 'status-good'}">${esc(a.status)}</td></tr>`).join('')}
      </tbody>
    </table>
    <h3>Sumber Utama Terpilih &amp; Dokumen Awal Siswa (P01–P03)</h3>
    <table style="font-size:6.6pt;">
      <thead><tr><th style="width:6%">ID</th><th style="width:26%">Institusi</th><th style="width:30%">Judul</th><th style="width:38%">URL / Berkas Lokal</th></tr></thead>
      <tbody>
        ${[...CITATIONS.slice(-3), ...CITATIONS.slice(0, 11)].map(c => `<tr><td class="mono">${c.id}</td><td>${esc(c.org)}</td><td>${esc(c.title)}</td><td class="mono" style="word-break:break-all;">${esc(c.url)}</td></tr>`).join('')}
      </tbody>
    </table>
    <p class="small">Seluruh 25 daftar pustaka lengkap (22 portal resmi + 3 dokumen awal siswa) tersedia pada Lampiran Volume 01 serta di menu <em>Evidence &amp; Audit</em> pada aplikasi interaktif.</p>
  </section>
</body>
</html>`;

writeFileSync(join(outDir, 'vol1.html'), vol1Html, 'utf8');
writeFileSync(join(outDir, 'vol2.html'), vol2Html, 'utf8');
console.log('Generated vol1.html & vol2.html successfully.');
