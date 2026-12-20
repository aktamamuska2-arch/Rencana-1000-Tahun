import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WEIGHT_PRESETS,
  normalizeWeights,
  calculateWeightedScore,
  calculateFinancialBreakdown,
  evaluatePrograms,
  runSensitivityAnalysis,
  type ProgramEvaluationInput,
} from './decision-model';

const SAMPLE_PROGRAMS: ProgramEvaluationInput[] = [
  {
    id: 'nus-ise',
    university: 'NUS',
    program: 'BEng ISE',
    country: 'Singapore',
    scholarshipName: 'S&T Undergraduate Scholarship',
    confidence: 'Tinggi',
    scores: {
      scholarshipFeasibility: 6.5,
      financialSustainability: 8.8,
      academicCompatibility: 9.6,
      employmentPathway: 9.0,
      immigrationAuthorization: 7.4,
      industrialExposure: 9.4,
      languageAccessibility: 9.5,
      safetyQualityOfLife: 9.5,
    },
    currency: 'SGD',
    fxToIdr: 14150,
    annualTuitionLocal: 18050,
    annualLivingLocal: 6000,
    annualHousingLocal: 4500,
    annualInsuranceAndVisaLocal: 600,
    annualTravelAndMiscLocal: 700,
    scholarshipTuitionCoverageRatio: 1,
    scholarshipStipendAnnualLocal: 6000,
    scholarshipHousingAnnualLocal: 4500,
    scholarshipTravelOneOffLocal: 1950,
    hasHardFinancialPassUnderFullAward: true,
    hardConstraintNote: 'Pass if S&T awarded',
    unresolvedNote: '2027 EP floor hike',
    mainDownside: '3-year bond & competition',
  },
  {
    id: 'jp-mext',
    university: 'Japan (MEXT)',
    program: 'Gakubu ME/Systems',
    country: 'Japan',
    scholarshipName: 'MEXT Undergraduate',
    confidence: 'Tinggi',
    scores: {
      scholarshipFeasibility: 6.8,
      financialSustainability: 9.8,
      academicCompatibility: 7.2,
      employmentPathway: 8.0,
      immigrationAuthorization: 7.8,
      industrialExposure: 8.2,
      languageAccessibility: 4.5,
      safetyQualityOfLife: 9.2,
    },
    currency: 'JPY',
    fxToIdr: 113,
    annualTuitionLocal: 535800,
    annualLivingLocal: 768000,
    annualHousingLocal: 492000,
    annualInsuranceAndVisaLocal: 35000,
    annualTravelAndMiscLocal: 60000,
    scholarshipTuitionCoverageRatio: 1,
    scholarshipStipendAnnualLocal: 1404000,
    scholarshipHousingAnnualLocal: 0,
    scholarshipTravelOneOffLocal: 150000,
    hasHardFinancialPassUnderFullAward: true,
    hardConstraintNote: 'Zero bond full funding',
    unresolvedNote: 'University placement varies',
    mainDownside: 'Japanese language barrier',
  },
  {
    id: 'de-kit',
    university: 'KIT',
    program: 'BSc Wirtschaftsingenieurwesen',
    country: 'Germany',
    scholarshipName: 'No Full Undergrad Grant',
    confidence: 'Tinggi',
    scores: {
      scholarshipFeasibility: 1.5,
      financialSustainability: 2.5,
      academicCompatibility: 8.5,
      employmentPathway: 8.6,
      immigrationAuthorization: 9.4,
      industrialExposure: 9.0,
      languageAccessibility: 3.5,
      safetyQualityOfLife: 8.7,
    },
    currency: 'EUR',
    fxToIdr: 19650,
    annualTuitionLocal: 3000,
    annualLivingLocal: 6504,
    annualHousingLocal: 5400,
    annualInsuranceAndVisaLocal: 1500,
    annualTravelAndMiscLocal: 1200,
    scholarshipTuitionCoverageRatio: 0,
    scholarshipStipendAnnualLocal: 0,
    scholarshipHousingAnnualLocal: 0,
    scholarshipTravelOneOffLocal: 0,
    hasHardFinancialPassUnderFullAward: false,
    hardConstraintNote: 'Fails blocked account requirement',
    unresolvedNote: 'DAAD rarely funds BSc',
    mainDownside: 'Self-funding >Rp 300jt/yr',
  },
];

test('normalizeWeights sums cleanly to 100', () => {
  const norm = normalizeWeights(WEIGHT_PRESETS.baseline.weights);
  const total = Object.values(norm).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(total - 100) < 0.0001);
});

test('calculateWeightedScore produces exact manual calculation', () => {
  const nus = SAMPLE_PROGRAMS[0];
  const score = calculateWeightedScore(nus.scores, WEIGHT_PRESETS.baseline.weights);
  const expected =
    6.5 * 0.2 +
    8.8 * 0.2 +
    9.6 * 0.15 +
    9.0 * 0.15 +
    7.4 * 0.1 +
    9.4 * 0.1 +
    9.5 * 0.05 +
    9.5 * 0.05;
  assert.equal(score, Math.round(expected * 100) / 100);
});

test('calculateFinancialBreakdown respects FX shock and emergency cap', () => {
  const kit = SAMPLE_PROGRAMS[2];
  const baseFin = calculateFinancialBreakdown(kit, 'fully_funded', 0);
  const shockFin = calculateFinancialBreakdown(kit, 'fully_funded', 10);
  assert.equal(baseFin.passesEmergencyCap, false);
  assert.equal(baseFin.statusLabel, 'Gagal Kendala Keras');
  assert.ok(shockFin.annualGapIdr > baseFin.annualGapIdr);

  const nusFull = calculateFinancialBreakdown(SAMPLE_PROGRAMS[0], 'fully_funded', 0);
  assert.equal(nusFull.passesEmergencyCap, true);

  const nusRejected = calculateFinancialBreakdown(SAMPLE_PROGRAMS[0], 'scholarship_rejected', 0);
  assert.equal(nusRejected.passesEmergencyCap, false);
});

test('evaluatePrograms filters hard constraints and ranks descending', () => {
  const unfiltered = evaluatePrograms(SAMPLE_PROGRAMS, WEIGHT_PRESETS.baseline.weights, 'fully_funded', 0, false);
  assert.equal(unfiltered.length, 3);
  assert.equal(unfiltered[0].rank, 1);
  assert.ok(unfiltered[0].weightedScore >= unfiltered[1].weightedScore);

  const filtered = evaluatePrograms(SAMPLE_PROGRAMS, WEIGHT_PRESETS.baseline.weights, 'fully_funded', 0, true);
  assert.equal(filtered.length, 2);
  assert.ok(filtered.every((p) => p.id !== 'de-kit'));
});

test('runSensitivityAnalysis shifts relative scores across presets', () => {
  const result = runSensitivityAnalysis(SAMPLE_PROGRAMS);
  assert.equal(result.academic_first.topId, 'nus-ise');
  const mextFunding = result.funding_first.ordered.find((o) => o.id === 'jp-mext')!.score;
  const mextAcademic = result.academic_first.ordered.find((o) => o.id === 'jp-mext')!.score;
  const nusFunding = result.funding_first.ordered.find((o) => o.id === 'nus-ise')!.score;
  const nusAcademic = result.academic_first.ordered.find((o) => o.id === 'nus-ise')!.score;
  assert.ok(mextFunding > mextAcademic);
  assert.ok(nusFunding - mextFunding < nusAcademic - mextAcademic);
});
