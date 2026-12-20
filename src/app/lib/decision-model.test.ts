import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  CITATIONS,
  CONFLICT_AUDIT,
  PROGRAM_EVALUATIONS,
  RESEARCH_ACCESS_DATE,
  SCHOLARSHIPS,
  STUDENT_PROFILE_AUDIT,
} from '../data/handbook-data';
import {
  CRITERION_KEYS,
  EMERGENCY_RESERVE_ANNUAL_IDR,
  MODEL_METHODOLOGY_DISCLOSURE,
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

describe('Decision Model & Evidence Integrity Suite (Finalization Audit)', () => {
  it('sets audit reference date to 21 Desember 2026', () => {
    assert.equal(RESEARCH_ACCESS_DATE, '21 Desember 2026');
  });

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

  it('computes weighted scores accurately within 0..10 and discloses score != probability', () => {
    const perfect = Object.fromEntries(CRITERION_KEYS.map((k) => [k, 10])) as typeof WEIGHT_PRESETS.baseline.weights;
    assert.ok(Math.abs(calculateWeightedScore(perfect, WEIGHT_PRESETS.baseline.weights) - 10) < 1e-6);
    assert.match(MODEL_METHODOLOGY_DISCLOSURE.weightedScoreNote.toLowerCase(), /bukan probabilitas/);
  });

  it('separates NUS IUS, NUS AUS (3-yr MOE TG), and NUS S&T (6-yr bond) with no employment guarantee', () => {
    const ius = PROGRAM_EVALUATIONS.find((p) => p.id === 'nus-ise-ius');
    const aus = PROGRAM_EVALUATIONS.find((p) => p.id === 'nus-ise-aus');
    const st = PROGRAM_EVALUATIONS.find((p) => p.id === 'nus-ise-st');
    assert.ok(ius && aus && st, 'ius, aus, and st must all exist');

    assert.equal(ius.bondYears, 3);
    assert.equal(ius.scholarshipHousingAnnualLocal, 5000);
    assert.equal(ius.scholarshipComputerAllowanceLocal, 1750);
    assert.equal(ius.scholarshipRelocationGrantLocal, 0);
    assert.equal(ius.employmentGuaranteed, false);

    assert.equal(aus.bondYears, 3);
    assert.equal(aus.scholarshipComputerAllowanceLocal, 1750);
    assert.equal(aus.scholarshipRelocationGrantLocal, 0);
    assert.equal(aus.employmentGuaranteed, false);

    assert.equal(st.bondYears, 6);
    assert.equal(st.requiresWrittenConfirmation, true);
    assert.equal(st.scholarshipComputerAllowanceLocal, 1750);
    assert.equal(st.scholarshipRelocationGrantLocal, 550); // settling-in 200 + arrival flight 350 ONLY
    assert.equal(st.employmentGuaranteed, false);

    const nckuDiss = SCHOLARSHIPS.find((s) => s.id === 'ncku-diss');
    const gksu = SCHOLARSHIPS.find((s) => s.id === 'kr-gksu');
    assert.ok(nckuDiss && gksu);
    assert.match(nckuDiss.concurrentRestriction.toLowerCase(), /dilarang digabung.*taiwan moe/);
    assert.equal(gksu.confirmationStatus, 'Menunggu 2028');
  });

  it('builds a true year-by-year schedule for MEXT (5), BME (3.5), KIT (1 STK + 3 BSc), and 4-yr programs', () => {
    const mext = PROGRAM_EVALUATIONS.find((p) => p.id === 'jp-mext')!;
    const bme = PROGRAM_EVALUATIONS.find((p) => p.id === 'hu-bme')!;
    const kit = PROGRAM_EVALUATIONS.find((p) => p.id === 'de-kit')!;
    const ncku = PROGRAM_EVALUATIONS.find((p) => p.id === 'tw-ncku')!;

    const mextFin = calculateFinancialBreakdown(mext, 'fully_funded', 0);
    assert.equal(mextFin.totalYears, 5);
    assert.equal(mextFin.yearlySchedule.length, 5);
    assert.equal(mextFin.yearlySchedule[0].phase, 'preparatory');
    assert.equal(mextFin.yearlySchedule[1].phase, 'degree');

    const bmeFin = calculateFinancialBreakdown(bme, 'fully_funded', 0);
    assert.equal(bmeFin.totalYears, 3.5);
    assert.equal(bmeFin.yearlySchedule.length, 4);
    assert.equal(bmeFin.yearlySchedule[3].yearWeight, 0.5);
    assert.equal(
      bmeFin.cumulativeRecurringGapIdr,
      bmeFin.yearlySchedule.reduce((s, r) => s + r.recurringGapBeforeAdditionalIdr, 0),
    );
    assert.equal(
      bmeFin.cumulativeTotalGapIdr,
      bmeFin.cumulativeRecurringGapIdr + bmeFin.initialSettlementGapIdr,
    );

    const kitFin = calculateFinancialBreakdown(kit, 'fully_funded', 0);
    assert.equal(kitFin.totalYears, 4);
    assert.equal(kitFin.yearlySchedule.length, 4);
    assert.equal(kitFin.yearlySchedule[0].phase, 'preparatory');
    assert.equal(kitFin.yearlySchedule[0].tuitionLocal, 0, 'KIT Studienkolleg year should not charge BSc tuition');
    assert.equal(kitFin.yearlySchedule[1].tuitionLocal, 3000, 'KIT BSc years charge €3,000/yr tuition');
    assert.ok(kitFin.yearlySchedule[1].grossLocal > kitFin.yearlySchedule[0].grossLocal);

    assert.equal(calculateFinancialBreakdown(ncku, 'fully_funded', 0).totalYears, 4);
  });

  it('never counts computer allowance as relocation cash and never mixes recurring with one-time funding', () => {
    const ius = PROGRAM_EVALUATIONS.find((p) => p.id === 'nus-ise-ius')!;
    const aus = PROGRAM_EVALUATIONS.find((p) => p.id === 'nus-ise-aus')!;
    const mext = PROGRAM_EVALUATIONS.find((p) => p.id === 'jp-mext')!;

    // Computer allowance is tracked separately and NEVER reduces initialSettlementGapIdr
    const iusFin = calculateFinancialBreakdown(ius, 'fully_funded', 0);
    assert.equal(iusFin.computerAllowanceIdr, Math.round(1750 * ius.fxToIdr));
    assert.equal(iusFin.initialSettlementRelocationGrantIdr, 0);
    assert.equal(iusFin.initialSettlementGapIdr, Math.round(3100 * ius.fxToIdr));

    // Recurring funding alone NEVER solves one-time initial settlement gap
    const ausRecurringOnly = calculateFinancialBreakdown(
      aus,
      'fully_funded',
      0,
      EMERGENCY_RESERVE_ANNUAL_IDR,
      80_000_000, // huge recurring
      0, // zero one-time
    );
    assert.equal(ausRecurringOnly.netAnnualGapAfterApprovedIdr, 0);
    assert.ok(ausRecurringOnly.netInitialSettlementGapIdr > 0);
    assert.equal(ausRecurringOnly.passesFundedZeroDeficit, false);
    assert.notEqual(ausRecurringOnly.statusTier, 'Sustainable (Additional Funding)');

    // One-time funding alone NEVER solves recurring annual gap
    const ausOneTimeOnly = calculateFinancialBreakdown(
      aus,
      'fully_funded',
      0,
      EMERGENCY_RESERVE_ANNUAL_IDR,
      0,
      60_000_000,
    );
    assert.equal(ausOneTimeOnly.netInitialSettlementGapIdr, 0);
    assert.ok(ausOneTimeOnly.netAnnualGapAfterApprovedIdr > 0);
    assert.equal(ausOneTimeOnly.passesFundedZeroDeficit, false);

    // BOTH dedicated recurring AND dedicated one-time funding unlock Sustainable (Additional Funding)
    const ausBoth = calculateFinancialBreakdown(
      aus,
      'fully_funded',
      0,
      EMERGENCY_RESERVE_ANNUAL_IDR,
      40_000_000,
      45_000_000,
    );
    assert.equal(ausBoth.netAnnualGapAfterApprovedIdr, 0);
    assert.equal(ausBoth.netInitialSettlementGapIdr, 0);
    assert.equal(ausBoth.statusTier, 'Sustainable (Additional Funding)');

    // MEXT requires dedicated one-time funding (NOT emergency reserve) to clear ~Rp 10.2M arrival gap
    const mextBase = calculateFinancialBreakdown(mext, 'fully_funded', 0);
    assert.equal(mextBase.annualGapIdr, 0);
    assert.ok(mextBase.initialSettlementGapIdr > 0 && mextBase.initialSettlementGapIdr < EMERGENCY_RESERVE_ANNUAL_IDR);
    assert.equal(mextBase.statusTier, 'Conditional');
    assert.equal(mextBase.passesFundedZeroDeficit, false);

    const mextFundedArrival = calculateFinancialBreakdown(
      mext,
      'fully_funded',
      0,
      EMERGENCY_RESERVE_ANNUAL_IDR,
      0,
      11_000_000,
    );
    assert.equal(mextFundedArrival.statusTier, 'Sustainable (Additional Funding)');
    assert.equal(mextFundedArrival.passesFundedZeroDeficit, true);
  });

  it('prevents emergency reserve (Rp 20 jt/thn) from ever granting primary eligibility', () => {
    const allBase = evaluatePrograms(
      PROGRAM_EVALUATIONS,
      WEIGHT_PRESETS.baseline.weights,
      'fully_funded',
      0,
      false,
      0,
      0,
    );
    assert.equal(allBase.length, 9);
    // At baseline (no dedicated additional funding), NO program has zero total gap
    assert.equal(
      allBase.filter((p) => p.eligibleForPrimary).length,
      0,
      'No program may be marked eligibleForPrimary using emergency reserve alone',
    );
    const ncku = allBase.find((p) => p.id === 'tw-ncku')!;
    const mext = allBase.find((p) => p.id === 'jp-mext')!;
    assert.equal(ncku.financial.statusTier, 'Conditional');
    assert.equal(ncku.eligibleForPrimary, false);
    assert.equal(mext.financial.statusTier, 'Conditional');
    assert.equal(mext.eligibleForPrimary, false);

    // Once dedicated one-time funding of Rp 12M is supplied, MEXT becomes eligibleForPrimary!
    const eligibleWithOneTime = evaluatePrograms(
      PROGRAM_EVALUATIONS,
      WEIGHT_PRESETS.baseline.weights,
      'fully_funded',
      0,
      true,
      0,
      12_000_000,
    );
    assert.equal(eligibleWithOneTime.length, 1);
    assert.equal(eligibleWithOneTime[0].id, 'jp-mext');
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
    const series = calculateFxStressSeries(ncku, 'fully_funded', EMERGENCY_RESERVE_ANNUAL_IDR, 0, 0);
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

  it('runs deterministic sensitivity analysis tracking both unfiltered and strict eligible-only winners', () => {
    const sensBase = runSensitivityAnalysis(PROGRAM_EVALUATIONS, 0, 0);
    for (const preset of ['baseline', 'funding_first', 'career_first', 'academic_first'] as const) {
      assert.equal(sensBase[preset].ordered.length, 9);
      assert.equal(sensBase[preset].topEligibleId, null);
    }
    const sensWithArrival = runSensitivityAnalysis(PROGRAM_EVALUATIONS, 0, 12_000_000);
    assert.equal(sensWithArrival.baseline.topEligibleId, 'jp-mext');
    assert.equal(sensWithArrival.academic_first.topId, 'nus-ise-ius');
  });

  it('maintains 100% source traceability across citations, audit rows, rubrics, and research portfolio', () => {
    const validIds = new Set(CITATIONS.map((c) => c.id));
    for (const key of CRITERION_KEYS) {
      assert.ok(SCORING_RUBRICS[key].length >= 4, `Rubric missing for ${key}`);
    }
    for (const p of PROGRAM_EVALUATIONS) {
      assert.ok(p.admissionCompetitiveness);
      assert.ok(p.admissionProbabilityNote.length > 10);
      for (const key of CRITERION_KEYS) {
        const rec = p.evidence[key];
        assert.ok(rec.justification.length > 10);
        assert.ok(rec.sourceIds.length >= 1);
        for (const sid of rec.sourceIds) {
          assert.ok(validIds.has(sid), `Missing citation ${sid} in ${p.id}.${key}`);
        }
      }
      const conf = summarizeConfidence(p.evidence);
      assert.equal(conf.high + conf.medium + conf.low, CRITERION_KEYS.length);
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
