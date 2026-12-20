import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type {
  EvaluatedProgram,
  ScenarioPresetId,
  SensitivityPresetSummary,
} from '../lib/decision-model';
import type { RiskItem, ScholarshipItem } from '../data/handbook-data';

@Component({
  selector: 'app-scholarship-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-x-auto">
      <svg [attr.viewBox]="'0 0 760 ' + svgHeight()" class="w-full min-w-[600px]" xmlns="http://www.w3.org/2000/svg">
        <text x="260" y="16" font-family="IBM Plex Mono, monospace" font-size="10" fill="#57534E">Uang Kuliah (%)</text>
        <text x="430" y="16" font-family="IBM Plex Mono, monospace" font-size="10" fill="#57534E">Biaya Hidup (%)</text>
        <text x="600" y="16" font-family="IBM Plex Mono, monospace" font-size="10" fill="#57534E">Hunian / Dorm (%)</text>
        @for (s of items(); track s.id; let i = $index) {
          <g [attr.transform]="'translate(0,' + (30 + i * 38) + ')'">
            <text x="0" y="14" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="600" fill="#141413">
              {{ shortName(s.name) }}
            </text>
            <text x="0" y="27" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#78716C">
              {{ s.country }} · {{ s.bondYears === null ? 'Wajib Pulang' : (s.bondYears === 0 ? '0 thn bond' : s.bondYears + ' thn bond') }}
            </text>

            <rect x="260" y="4" width="120" height="14" rx="2" fill="#EAE6DE" />
            <rect x="260" y="4" [attr.width]="(120 * s.tuitionPct) / 100" height="14" rx="2" fill="#1E3A5F" />
            <text x="386" y="15" font-family="IBM Plex Mono, monospace" font-size="10" fill="#141413">{{ s.tuitionPct }}%</text>

            <rect x="430" y="4" width="120" height="14" rx="2" fill="#EAE6DE" />
            <rect x="430" y="4" [attr.width]="(120 * s.livingCoveragePct) / 100" height="14" rx="2" fill="#16423C" />
            <text x="556" y="15" font-family="IBM Plex Mono, monospace" font-size="10" fill="#141413">{{ s.livingCoveragePct }}%</text>

            <rect x="600" y="4" width="120" height="14" rx="2" fill="#EAE6DE" />
            <rect
              x="600"
              y="4"
              [attr.width]="(120 * s.housingCoveragePct) / 100"
              height="14"
              rx="2"
              [attr.fill]="s.housingCoveragePct >= 80 ? '#16423C' : (s.housingCoveragePct >= 50 ? '#B45309' : '#9A3412')"
            />
            <text x="726" y="15" font-family="IBM Plex Mono, monospace" font-size="10" fill="#141413">{{ s.housingCoveragePct }}%</text>
          </g>
        }
      </svg>
    </div>
  `,
})
export class ScholarshipChart {
  readonly items = input.required<ScholarshipItem[]>();
  protected readonly svgHeight = computed(() => this.items().length * 38 + 38);

  protected shortName(name: string): string {
    return name.length > 34 ? `${name.slice(0, 33)}…` : name;
  }
}

@Component({
  selector: 'app-financial-gap-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-x-auto">
      <svg [attr.viewBox]="'0 0 760 ' + svgHeight()" class="w-full min-w-[600px]" xmlns="http://www.w3.org/2000/svg">
        <text x="0" y="15" font-family="IBM Plex Mono, monospace" font-size="10" fill="#57534E">
          Biaya Bruto Tahunan vs. Cakupan Beasiswa (Juta Rp/Thn) · Garis = Buffer Darurat Rp 20 jt (bukan pendapatan)
        </text>
        @for (tick of ticks; track tick) {
          <line
            [attr.x1]="180 + (tick / maxVal) * 430"
            y1="28"
            [attr.x2]="180 + (tick / maxVal) * 430"
            [attr.y2]="svgHeight() - 22"
            stroke="#E5E1D8"
            stroke-width="1"
          />
          <text
            [attr.x]="180 + (tick / maxVal) * 430"
            [attr.y]="svgHeight() - 6"
            text-anchor="middle"
            font-family="IBM Plex Mono, monospace"
            font-size="9.5"
            fill="#78716C"
          >
            {{ tick }} jt
          </text>
        }
        @for (item of programs(); track item.id; let i = $index) {
          <g [attr.transform]="'translate(0,' + (36 + i * 40) + ')'">
            <text x="0" y="14" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="600" fill="#141413">
              {{ item.university }}
            </text>
            <text x="0" y="27" font-family="IBM Plex Mono, monospace" font-size="9.2" fill="#78716C">
              {{ item.country }} · {{ item.financial.totalYears }} thn · {{ item.bondYears }} thn bond
            </text>
            <rect
              x="180"
              y="6"
              [attr.width]="barWidth(item.financial.grossAnnualIdr)"
              height="14"
              rx="2"
              fill="#9A3412"
              opacity="0.82"
            />
            <rect
              x="180"
              y="6"
              [attr.width]="barWidth(item.financial.coveredAnnualIdr)"
              height="14"
              rx="2"
              fill="#16423C"
            />
            <text
              x="752"
              y="15"
              text-anchor="end"
              font-family="IBM Plex Mono, monospace"
              font-size="10.2"
              font-weight="600"
              [attr.fill]="tierColor(item)"
            >
              {{ formatM(item.financial.netAnnualGapAfterApprovedIdr) }}
            </text>
            <text
              x="752"
              y="27"
              text-anchor="end"
              font-family="IBM Plex Mono, monospace"
              font-size="8.5"
              [attr.fill]="tierColor(item)"
            >
              {{ shortTier(item) }}
            </text>
          </g>
        }
        <line
          [attr.x1]="180 + (20 / maxVal) * 430"
          y1="26"
          [attr.x2]="180 + (20 / maxVal) * 430"
          [attr.y2]="svgHeight() - 22"
          stroke="#B45309"
          stroke-width="1.35"
          stroke-dasharray="4,3"
          opacity="0.9"
        />
        <text
          [attr.x]="180 + (20 / maxVal) * 430 + 4"
          y="33"
          font-family="IBM Plex Mono, monospace"
          font-size="8.5"
          font-weight="600"
          fill="#B45309"
        >
          Buffer Rp 20 jt
        </text>
      </svg>
    </div>
  `,
})
export class FinancialGapChart {
  readonly programs = input.required<EvaluatedProgram[]>();
  protected readonly maxVal = 420;
  protected readonly ticks = [0, 100, 200, 300, 400];
  protected readonly svgHeight = computed(() => this.programs().length * 40 + 64);

  protected barWidth(idr: number): number {
    const m = Math.min(this.maxVal, idr / 1_000_000);
    return Math.max(0, (m / this.maxVal) * 430);
  }

  protected tierColor(item: EvaluatedProgram): string {
    if (
      item.financial.statusTier === 'Sustainable' ||
      item.financial.statusTier === 'Sustainable (Additional Funding)'
    ) {
      return '#16423C';
    }
    if (item.financial.statusTier === 'Conditional') return '#B45309';
    return '#9A3412';
  }

  protected shortTier(item: EvaluatedProgram): string {
    switch (item.financial.statusTier) {
      case 'Sustainable':
        return 'BERKELANJUTAN';
      case 'Sustainable (Additional Funding)':
        return 'DANA TAMBAHAN';
      case 'Conditional':
        return 'BERSYARAT';
      default:
        return 'TIDAK LAYAK';
    }
  }

  protected formatM(idr: number): string {
    return `Gap Rp ${(idr / 1_000_000).toFixed(1).replace('.', ',')} jt`;
  }
}

@Component({
  selector: 'app-weighted-bar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-x-auto">
      <svg [attr.viewBox]="'0 0 760 ' + svgHeight()" class="w-full min-w-[560px]" xmlns="http://www.w3.org/2000/svg">
        @for (item of programs(); track item.id; let i = $index) {
          <g [attr.transform]="'translate(0,' + (10 + i * 38) + ')'">
            <text x="0" y="18" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600" fill="#78716C">
              #{{ item.rank }}
            </text>
            <text x="30" y="18" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="600" fill="#141413">
              {{ item.university }}
            </text>
            <rect x="190" y="5" width="420" height="18" rx="3" fill="#EAE6DE" />
            <rect
              x="190"
              y="5"
              [attr.width]="(item.weightedScore / 10) * 420"
              height="18"
              rx="3"
              [attr.fill]="barColor(item)"
            />
            <text x="622" y="19" font-family="IBM Plex Mono, monospace" font-size="11.5" font-weight="600" fill="#141413">
              {{ item.weightedScore.toFixed(2) }}
            </text>
            <text
              x="672"
              y="18"
              font-family="IBM Plex Mono, monospace"
              font-size="9"
              font-weight="600"
              [attr.fill]="statusColor(item)"
            >
              {{ statusTag(item) }}
            </text>
          </g>
        }
      </svg>
    </div>
  `,
})
export class WeightedBarChart {
  readonly programs = input.required<EvaluatedProgram[]>();
  protected readonly svgHeight = computed(() => this.programs().length * 38 + 20);

  protected barColor(item: EvaluatedProgram): string {
    if (item.eligibleForPrimary && item.rankAmongEligible === 1) return '#16423C';
    if (item.eligibleForPrimary) return '#1E3A5F';
    if (item.financial.statusTier === 'Conditional') return '#B45309';
    return '#9A3412';
  }

  protected statusColor(item: EvaluatedProgram): string {
    if (item.eligibleForPrimary) return '#16423C';
    if (item.financial.statusTier === 'Conditional') return '#B45309';
    return '#9A3412';
  }

  protected statusTag(item: EvaluatedProgram): string {
    if (item.eligibleForPrimary) return 'LAYAK';
    if (item.financial.statusTier === 'Conditional') return 'BERSYARAT';
    return 'DEFISIT';
  }
}

@Component({
  selector: 'app-sensitivity-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-x-auto">
      <svg viewBox="0 0 760 264" class="w-full min-w-[620px]" xmlns="http://www.w3.org/2000/svg">
        @for (g of grid; track g) {
          <line x1="56" [attr.y1]="py(g)" x2="590" [attr.y2]="py(g)" stroke="#E5E1D8" stroke-width="1" />
          <text x="46" [attr.y]="py(g) + 4" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" fill="#78716C">
            {{ g }}.0
          </text>
        }
        @for (p of presetCols; track p.id; let i = $index) {
          <line [attr.x1]="px(i)" y1="24" [attr.x2]="px(i)" y2="218" stroke="#DDD8CE" stroke-dasharray="3,3" />
          <text [attr.x]="px(i)" y="238" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="600" fill="#141413">
            {{ p.label }}
          </text>
        }
        @for (line of lines(); track line.id) {
          <path [attr.d]="line.d" fill="none" [attr.stroke]="line.color" stroke-width="2.4" />
          @for (pt of line.pts; track pt.x) {
            <circle [attr.cx]="pt.x" [attr.cy]="pt.y" r="3.8" [attr.fill]="line.color" />
          }
          <text [attr.x]="604" [attr.y]="line.lastY + 4" font-family="Plus Jakarta Sans, sans-serif" font-size="9.8" font-weight="600" [attr.fill]="line.color">
            {{ line.label }} ({{ line.lastScore.toFixed(2) }})
          </text>
        }
      </svg>
    </div>
  `,
})
export class SensitivityChart {
  readonly data = input.required<Record<ScenarioPresetId, SensitivityPresetSummary>>();

  protected readonly grid = [5, 6, 7, 8, 9];
  protected readonly presetCols: { id: ScenarioPresetId; label: string }[] = [
    { id: 'baseline', label: 'Baseline' },
    { id: 'funding_first', label: 'Funding-First' },
    { id: 'career_first', label: 'Career-First' },
    { id: 'academic_first', label: 'Academic-Fit' },
  ];

  private readonly tracked = [
    { id: 'jp-mext', label: 'Jepang MEXT', color: '#16423C' },
    { id: 'nus-ise-ius', label: 'NUS (IUS)', color: '#1D4ED8' },
    { id: 'nus-ise-aus', label: 'NUS (AUS)', color: '#1E3A5F' },
    { id: 'nus-ise-st', label: 'NUS (S&T)', color: '#0F766E' },
    { id: 'tw-ncku', label: 'NCKU Taiwan', color: '#B45309' },
    { id: 'ntu-me', label: 'NTU ME', color: '#64748B' },
    { id: 'de-kit', label: 'KIT Jerman', color: '#9A3412' },
  ];

  protected px(i: number): number {
    return 86 + i * 160;
  }

  protected py(score: number): number {
    const clamped = Math.max(4.5, Math.min(9.5, score));
    return 212 - ((clamped - 4.5) / 5) * 180;
  }

  protected readonly lines = computed(() => {
    const d = this.data();
    const raw = this.tracked.map((t) => {
      const pts = this.presetCols.map((col, idx) => {
        const found = d[col.id].ordered.find((o) => o.id === t.id);
        const score = found ? found.score : 5;
        return { x: this.px(idx), y: this.py(score), score };
      });
      const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
      const last = pts[pts.length - 1];
      return {
        ...t,
        pts,
        d: path,
        lastY: last.y,
        lastScore: last.score,
      };
    });

    const sorted = [...raw].sort((a, b) => a.lastY - b.lastY);
    const minGap = 16;
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].lastY - sorted[i - 1].lastY < minGap) {
        sorted[i].lastY = sorted[i - 1].lastY + minGap;
      }
    }
    return sorted;
  });
}

@Component({
  selector: 'app-risk-heatmap',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-x-auto">
      <svg viewBox="0 0 680 265" class="w-full min-w-[540px]" xmlns="http://www.w3.org/2000/svg">
        <text x="150" y="16" font-family="IBM Plex Mono, monospace" font-size="10" fill="#57534E">
          Dampak (1 = Rendah · 5 = Kritis) →
        </text>
        <text x="16" y="135" transform="rotate(-90 16 135)" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#57534E">
          Probabilitas →
        </text>
        @for (prob of probs; track prob; let r = $index) {
          <text x="48" [attr.y]="30 + r * 42 + 24" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" fill="#57534E">
            {{ prob }}
          </text>
          @for (imp of imps; track imp; let c = $index) {
            <g [attr.transform]="'translate(' + (58 + c * 80) + ',' + (30 + r * 42) + ')'">
              <rect width="76" height="38" rx="3" [attr.fill]="cellBg(prob * imp)" />
              <text x="8" y="23" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="600" fill="#141413">
                {{ labelsFor(prob, imp) }}
              </text>
            </g>
          }
        }
        @for (imp of imps; track imp; let c = $index) {
          <text [attr.x]="58 + c * 80 + 38" y="256" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#57534E">
            {{ imp }}
          </text>
        }
        <g transform="translate(476, 36)">
          <text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600" fill="#141413">LEGENDA RISIKO</text>
          @for (r of risks(); track r.id; let i = $index) {
            <text x="0" [attr.y]="20 + i * 24" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="600" fill="#9A3412">
              {{ r.id }}
            </text>
            <text x="24" [attr.y]="20 + i * 24" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" fill="#44403C">
              {{ short(r.risk) }}
            </text>
          }
        </g>
      </svg>
    </div>
  `,
})
export class RiskHeatmap {
  readonly risks = input.required<RiskItem[]>();
  protected readonly probs = [5, 4, 3, 2, 1];
  protected readonly imps = [1, 2, 3, 4, 5];

  protected cellBg(score: number): string {
    if (score >= 20) return '#F0C8BC';
    if (score >= 12) return '#F4E3D1';
    if (score >= 6) return '#EAE6DE';
    return '#E2EFEA';
  }

  protected labelsFor(prob: number, imp: number): string {
    return this.risks()
      .filter((k) => k.probability === prob && k.impact === imp)
      .map((k) => k.id)
      .join(' · ');
  }

  protected short(text: string): string {
    return text.length > 32 ? `${text.slice(0, 31)}…` : text;
  }
}
