import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  CITATIONS,
  CONFLICT_AUDIT,
  PROGRAM_EVALUATIONS,
  SCHOLARSHIPS,
  STUDENT_PROFILE_AUDIT,
} from '../data/handbook-data';
import {
  CRITERION_KEYS,
  EMERGENCY_RESERVE_ANNUAL_IDR,
  SCORING_RUBRICS,
  WEIGHT_PRESETS,
  calculateFinancialBreakdown,
  calculateFxStressSeries,
  calculateWeightedScore,
  evaluatePrograms,
  normalizeWeights,
  runSensitivityAnalysis,
  summarizeConfidence,
} from './decision-model';

describe('Decision Model & Evidence Integrity Suite', () => {
  it('normalizes arbitrary weights to exactly 100 and falls back evenly on zeros', () => {
    const raw = {
      scholarshipFeasibility: 2,
      financialSustainability: 2,
      academicCompatibility: 1,
      employmentPathway: 1,
      immigrationAuthorization: 1,
      industrialExposure: 1,
      languageAccessibility: 1,
      safetyQualityOfLife: 1,
    };
    const norm = normalizeWeights(raw);
    const total = CRITERION_KEYS.reduce((s, k) => s + norm[k], 0);
    assert.ok(Math.abs(total - 100) < 1e-6);

    const zero = Object.fromEntries(CRITERION_KEYS.map((k) => [k, 0])) as typeof raw;
    const eq = normalizeWeights(zero);
    const eqTotal = CRITERION_KEYS.reduce((s, k) => s + eq[k], 0);
    assert.ok(Math.abs(eqTotal - 100) < 1e-6);
    assert.ok(Math.abs(eq.scholarshipFeasibility - 12.5) < 1e-6);
  });

  it('computes weighted scores accurately within 0..10', () => {
    const perfect = Object.fromEntries(CRITERION_KEYS.map((k) => [k, 10])) as typeof WEIGHT_PRESETS.baseline.weights;
    assert.ok(Math.abs(calculateWeightedScore(perfect, WEIGHT_PRESETS.baseline.weights) - 10) < 1e-6);
  });

  it('separates NUS S&T (6-yr bond + written confirmation) from NUS AUS (3-yr MOE TG) with no employment guarantee', () => {
    const st = PROGRAM_EVALUATIONS.find((p) => p.id === 'nus-ise-st');
    const aus = PROGRAM_EVALUATIONS.find((p) => p.id === 'nus-ise-aus');
    assert.ok(st && aus, 'Both nus-ise-st and nus-ise-aus must exist');
    assert.equal(st.bondYears, 6);
    assert.equal(st.requiresWrittenConfirmation, true);
    assert.equal(st.employmentGuaranteed, false);
    assert.equal(aus.bondYears, 3);
    assert.equal(aus.employmentGuaranteed, false);

    const stSch = SCHOLARSHIPS.find((s) => s.id === 'nus-st');
    assert.ok(stSch);
    assert.equal(stSch.bondYears, 6);
    assert.equal(stSch.confirmationStatus, 'Perlu Konfirmasi Resmi');
  });

  it('uses actual programme-specific durations (MEXT 5, BME 3.5, KIT 4, others 4)', () => {
    const mext = PROGRAM_EVALUATIONS.find((p) => p.id === 'jp-mext')!;
    const bme = PROGRAM_EVALUATIONS.find((p) => p.id === 'hu-bme')!;
    const kit = PROGRAM_EVALUATIONS.find((p) => p.id === 'de-kit')!;
    const ncku = PROGRAM_EVALUATIONS.find((p) => p.id === 'tw-ncku')!;

    assert.equal(calculateFinancialBreakdown(mext, 'fully_funded', 0).totalYears, 5);
    assert.equal(calculateFinancialBreakdown(bme, 'fully_funded', 0).totalYears, 3.5);
    assert.equal(calculateFinancialBreakdown(kit, 'fully_funded', 0).totalYears, 4);
    assert.equal(kit.duration.preparatoryYears, 1);
    assert.equal(calculateFinancialBreakdown(ncku, 'fully_funded', 0).totalYears, 4);

    // Cumulative gap for BME uses 3.5 yrs, NOT 4 yrs
    const bmeFin = calculateFinancialBreakdown(bme, 'fully_funded', 0);
    assert.equal(
      bmeFin.cumulativeRecurringGapIdr,
      Math.round(bmeFin.annualGapIdr * 3.5),
    );
    assert.equal(
      bmeFin.cumulativeTotalGapIdr,
      bmeFin.cumulativeRecurringGapIdr + bmeFin.initialSettlementGapIdr,
    );
  });

  it('strictly separates emergency reserve (Rp 20 jt/thn) from income and enforces 4-tier classification', () => {
    const mext = PROGRAM_EVALUATIONS.find((p) => p.id === 'jp-mext')!;
    const ncku = PROGRAM_EVALUATIONS.find((p) => p.id === 'tw-ncku')!;
    const aus = PROGRAM_EVALUATIONS.find((p) => p.id === 'nus-ise-aus')!;
    const kit = PROGRAM_EVALUATIONS.find((p) => p.id === 'de-kit')!;

    const mextFin = calculateFinancialBreakdown(mext, 'fully_funded', 0);
    assert.equal(mextFin.annualGapIdr, 0);
    assert.ok(mextFin.initialSettlementGapIdr > 0);
    assert.equal(mextFin.statusTier, 'Conditional'); // one-time relocation buffer needed

    const nckuFin = calculateFinancialBreakdown(ncku, 'fully_funded', 0);
    assert.ok(nckuFin.annualGapIdr > 0 && nckuFin.annualGapIdr <= EMERGENCY_RESERVE_ANNUAL_IDR);
    assert.equal(nckuFin.statusTier, 'Conditional');

    const ausFin = calculateFinancialBreakdown(aus, 'fully_funded', 0);
    assert.ok(ausFin.annualGapIdr > EMERGENCY_RESERVE_ANNUAL_IDR);
    assert.equal(ausFin.statusTier, 'Not Financially Viable');

    // Explicit approved additional funding covering ONLY recurring gap stays Conditional if Year-1 settlement gap remains
    const ausRecurringOnly = calculateFinancialBreakdown(
      aus,
      'fully_funded',
      0,
      EMERGENCY_RESERVE_ANNUAL_IDR,
      40_000_000,
    );
    assert.equal(ausRecurringOnly.netAnnualGapAfterApprovedIdr, 0);
    assert.equal(ausRecurringOnly.statusTier, 'Conditional');

    // Approved additional funding covering recurring + Year-1 settlement unlocks Sustainable (Additional Funding)
    const ausFullSponsor = calculateFinancialBreakdown(
      aus,
      'fully_funded',
      0,
      EMERGENCY_RESERVE_ANNUAL_IDR,
      60_000_000,
    );
    assert.equal(ausFullSponsor.netAnnualGapAfterApprovedIdr, 0);
    assert.equal(ausFullSponsor.statusTier, 'Sustainable (Additional Funding)');

    const kitFin = calculateFinancialBreakdown(kit, 'fully_funded', 0);
    assert.equal(kitFin.statusTier, 'Not Financially Viable');
  });

  it('prevents double-counting tuition/stipend/housing and keeps one-time settlement outside annual recurring', () => {
    const aus = PROGRAM_EVALUATIONS.find((p) => p.id === 'nus-ise-aus')!;
    const fin = calculateFinancialBreakdown(aus, 'fully_funded', 0);
    assert.equal(
      fin.grossAnnualIdr,
      fin.tuitionIdr + fin.livingIdr + fin.housingIdr + fin.insuranceVisaMiscIdr,
    );
    assert.equal(
      fin.coveredAnnualIdr,
      fin.coveredTuitionAnnualIdr + fin.coveredStipendAnnualIdr + fin.coveredHousingAnnualIdr,
    );
    assert.ok(fin.initialSettlementGrossIdr > 0);
    assert.equal(
      fin.initialSettlementGapIdr,
      Math.max(0, fin.initialSettlementGrossIdr - fin.initialSettlementGrantIdr),
    );
  });

  it('applies explicit Taiwan MOE tuition cap (NT$80,000/yr) and non-grant tuition in NUS rejected scenario', () => {
    const ncku = PROGRAM_EVALUATIONS.find((p) => p.id === 'tw-ncku')!;
    const nckuFin = calculateFinancialBreakdown(ncku, 'fully_funded', 0);
    assert.equal(nckuFin.coveredTuitionAnnualIdr, Math.round(80_000 * ncku.fxToIdr));

    const aus = PROGRAM_EVALUATIONS.find((p) => p.id === 'nus-ise-aus')!;
    const rejected = calculateFinancialBreakdown(aus, 'scholarship_rejected', 0);
    assert.equal(rejected.tuitionIdr, Math.round((aus.rejectedTuitionAnnualLocal ?? 0) * aus.fxToIdr));
    assert.ok(rejected.tuitionIdr > Math.round(aus.annualTuitionLocal * aus.fxToIdr));
  });

  it('monotonically increases gaps across 0%, +5%, +10%, +15% FX stress scenarios', () => {
    const ncku = PROGRAM_EVALUATIONS.find((p) => p.id === 'tw-ncku')!;
    const series = calculateFxStressSeries(ncku, 'fully_funded', EMERGENCY_RESERVE_ANNUAL_IDR, 0);
    assert.deepEqual(
      series.map((s) => s.shockPct),
      [0, 5, 10, 15],
    );
    for (let i = 1; i < series.length; i++) {
      assert.ok(series[i].annualGapIdr >= series[i - 1].annualGapIdr);
      assert.ok(series[i].cumulativeTotalGapIdr >= series[i - 1].cumulativeTotalGapIdr);
    }
    assert.equal(series[3].statusTier, 'Not Financially Viable');
  });

  it('sorts evaluated programs descending, enforces hard constraints, and keeps confidence separate', () => {
    const all = evaluatePrograms(
      PROGRAM_EVALUATIONS,
      WEIGHT_PRESETS.baseline.weights,
      'fully_funded',
      0,
      false,
    );
    assert.equal(all.length, 8);
    for (let i = 1; i < all.length; i++) {
      assert.ok(all[i - 1].weightedScore >= all[i].weightedScore);
    }
    const eligibleOnly = evaluatePrograms(
      PROGRAM_EVALUATIONS,
      WEIGHT_PRESETS.baseline.weights,
      'fully_funded',
      0,
      true,
    );
    assert.ok(eligibleOnly.every((e) => e.eligibleForPrimary));
    assert.equal(eligibleOnly[0].id, 'jp-mext');

    const conf = summarizeConfidence(all[0].evidence);
    assert.equal(conf.high + conf.medium + conf.low, CRITERION_KEYS.length);
  });

  it('runs deterministic sensitivity analysis tracking both unfiltered and eligible-only winners', () => {
    const sens = runSensitivityAnalysis(PROGRAM_EVALUATIONS);
    for (const preset of ['baseline', 'funding_first', 'career_first', 'academic_first'] as const) {
      assert.equal(sens[preset].ordered.length, 8);
      assert.equal(sens[preset].topEligibleId, 'jp-mext');
    }
    assert.equal(sens.baseline.topId, 'jp-mext');
    assert.equal(sens.academic_first.topId, 'nus-ise-aus');
  });

  it('maintains 100% source traceability across citations, audit rows, rubrics, and research portfolio', () => {
    const validIds = new Set(CITATIONS.map((c) => c.id));
    for (const key of CRITERION_KEYS) {
      assert.ok(SCORING_RUBRICS[key].length >= 4, `Rubric missing for ${key}`);
    }
    for (const p of PROGRAM_EVALUATIONS) {
      for (const key of CRITERION_KEYS) {
        const rec = p.evidence[key];
        assert.ok(rec.justification.length > 10);
        assert.ok(rec.sourceIds.length >= 1);
        for (const sid of rec.sourceIds) {
          assert.ok(validIds.has(sid), `Missing citation ${sid} in ${p.id}.${key}`);
        }
      }
    }
    for (const row of CONFLICT_AUDIT) {
      assert.ok(validIds.has(row.sourceId), `Missing citation ${row.sourceId} in audit ${row.id}`);
    }
    const opsi = STUDENT_PROFILE_AUDIT.researchPortfolios.find((r) => r.id === 'opsi-tiktok');
    assert.ok(opsi);
    assert.match(opsi.actualMethodology.toLowerCase(), /interaksionisme simbolik/);
    assert.doesNotMatch(opsi.demonstratedResults.toLowerCase(), /bullwhip effect.*terbukti/);
  });
});
