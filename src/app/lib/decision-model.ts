export type CriterionKey =
  | 'scholarshipFeasibility'
  | 'financialSustainability'
  | 'academicCompatibility'
  | 'employmentPathway'
  | 'immigrationAuthorization'
  | 'industrialExposure'
  | 'languageAccessibility'
  | 'safetyQualityOfLife';

export type ScenarioPresetId =
  | 'baseline'
  | 'funding_first'
  | 'career_first'
  | 'academic_first';

export type FundingScenarioId =
  | 'fully_funded'
  | 'partially_funded'
  | 'scholarship_rejected';

export interface WeightVector {
  scholarshipFeasibility: number;
  financialSustainability: number;
  academicCompatibility: number;
  employmentPathway: number;
  immigrationAuthorization: number;
  industrialExposure: number;
  languageAccessibility: number;
  safetyQualityOfLife: number;
}

export interface ProgramEvaluationInput {
  id: string;
  university: string;
  program: string;
  country: string;
  scholarshipName: string;
  confidence: 'Tinggi' | 'Sedang' | 'Rendah-Sedang';
  scores: WeightVector;
  // Annual costs in local currency
  currency: 'SGD' | 'JPY' | 'KRW' | 'TWD' | 'EUR' | 'HUF';
  fxToIdr: number;
  annualTuitionLocal: number;
  annualLivingLocal: number;
  annualHousingLocal: number;
  annualInsuranceAndVisaLocal: number;
  annualTravelAndMiscLocal: number;
  // Annual guaranteed scholarship coverage under best-case fully funded award
  scholarshipTuitionCoverageRatio: number; // 0..1
  scholarshipStipendAnnualLocal: number;
  scholarshipHousingAnnualLocal: number;
  scholarshipTravelOneOffLocal: number; // amortized over 4 years in annual calc
  hasHardFinancialPassUnderFullAward: boolean;
  hardConstraintNote: string;
  unresolvedNote: string;
  mainDownside: string;
}

export interface FinancialBreakdown {
  grossAnnualIdr: number;
  tuitionIdr: number;
  livingAndHousingIdr: number;
  insuranceVisaTravelIdr: number;
  coveredAnnualIdr: number;
  annualGapIdr: number;
  fourYearGapIdr: number;
  passesEmergencyCap: boolean;
  statusLabel: 'Layak (Mandiri)' | 'Ketat (Perlu Buffer)' | 'Gagal Kendala Keras';
}

export interface EvaluatedProgram extends ProgramEvaluationInput {
  weightedScore: number;
  rank: number;
  financial: FinancialBreakdown;
  normalizedWeights: WeightVector;
}

export const EMERGENCY_RESERVE_ANNUAL_IDR = 20_000_000;

export const WEIGHT_PRESETS: Record<
  ScenarioPresetId,
  { label: string; description: string; weights: WeightVector }
> = {
  baseline: {
    label: 'Baseline Seimbang',
    description: 'Bobot utama sesuai kerangka keputusan PDF 2 (40% finansial & beasiswa, 25% karier & imigrasi).',
    weights: {
      scholarshipFeasibility: 20,
      financialSustainability: 20,
      academicCompatibility: 15,
      employmentPathway: 15,
      immigrationAuthorization: 10,
      industrialExposure: 10,
      languageAccessibility: 5,
      safetyQualityOfLife: 5,
    },
  },
  funding_first: {
    label: 'Funding-First',
    description: 'Prioritas ketat keberlanjutan biaya tanpa utang dan kelayakan beasiswa penuh (60% finansial).',
    weights: {
      scholarshipFeasibility: 30,
      financialSustainability: 30,
      academicCompatibility: 10,
      employmentPathway: 10,
      immigrationAuthorization: 5,
      industrialExposure: 5,
      languageAccessibility: 5,
      safetyQualityOfLife: 5,
    },
  },
  career_first: {
    label: 'Career-First',
    description: 'Mengutamakan serapan kerja lulusan baru, izin tinggal kerja, dan eksposur industri (55% karier).',
    weights: {
      scholarshipFeasibility: 12,
      financialSustainability: 13,
      academicCompatibility: 12,
      employmentPathway: 25,
      immigrationAuthorization: 18,
      industrialExposure: 12,
      languageAccessibility: 4,
      safetyQualityOfLife: 4,
    },
  },
  academic_first: {
    label: 'Academic-Fit-First',
    description: 'Menekankan kecocokan kurikulum Teknik Industri & Sistem murni serta paparan industri.',
    weights: {
      scholarshipFeasibility: 12,
      financialSustainability: 13,
      academicCompatibility: 35,
      employmentPathway: 12,
      immigrationAuthorization: 6,
      industrialExposure: 14,
      languageAccessibility: 4,
      safetyQualityOfLife: 4,
    },
  },
};

export const CRITERION_LABELS: Record<CriterionKey, string> = {
  scholarshipFeasibility: 'Kelayakan Beasiswa Penuh',
  financialSustainability: 'Keberlanjutan Finansial',
  academicCompatibility: 'Kecocokan Kurikulum',
  employmentPathway: 'Jalur Kerja Pasca-Lulus',
  immigrationAuthorization: 'Imigrasi & Izin Kerja',
  industrialExposure: 'Eksposur Industri & Magang',
  languageAccessibility: 'Aksesibilitas Bahasa',
  safetyQualityOfLife: 'Keamanan & Kualitas Hidup',
};

export const CRITERION_KEYS: CriterionKey[] = [
  'scholarshipFeasibility',
  'financialSustainability',
  'academicCompatibility',
  'employmentPathway',
  'immigrationAuthorization',
  'industrialExposure',
  'languageAccessibility',
  'safetyQualityOfLife',
];

export function normalizeWeights(weights: WeightVector): WeightVector {
  const sum = CRITERION_KEYS.reduce((acc, k) => acc + Math.max(0, weights[k]), 0);
  if (sum === 0) {
    const even = 100 / CRITERION_KEYS.length;
    return {
      scholarshipFeasibility: even,
      financialSustainability: even,
      academicCompatibility: even,
      employmentPathway: even,
      immigrationAuthorization: even,
      industrialExposure: even,
      languageAccessibility: even,
      safetyQualityOfLife: even,
    };
  }
  return {
    scholarshipFeasibility: (Math.max(0, weights.scholarshipFeasibility) / sum) * 100,
    financialSustainability: (Math.max(0, weights.financialSustainability) / sum) * 100,
    academicCompatibility: (Math.max(0, weights.academicCompatibility) / sum) * 100,
    employmentPathway: (Math.max(0, weights.employmentPathway) / sum) * 100,
    immigrationAuthorization: (Math.max(0, weights.immigrationAuthorization) / sum) * 100,
    industrialExposure: (Math.max(0, weights.industrialExposure) / sum) * 100,
    languageAccessibility: (Math.max(0, weights.languageAccessibility) / sum) * 100,
    safetyQualityOfLife: (Math.max(0, weights.safetyQualityOfLife) / sum) * 100,
  };
}

export function calculateWeightedScore(scores: WeightVector, weights: WeightVector): number {
  const norm = normalizeWeights(weights);
  const total = CRITERION_KEYS.reduce((acc, k) => acc + scores[k] * (norm[k] / 100), 0);
  return Math.round(total * 100) / 100;
}

export function calculateFinancialBreakdown(
  program: ProgramEvaluationInput,
  scenario: FundingScenarioId,
  fxShockPercent = 0,
  emergencyReserveIdr = EMERGENCY_RESERVE_ANNUAL_IDR,
): FinancialBreakdown {
  const fxFactor = 1 + fxShockPercent / 100;
  const fx = program.fxToIdr * fxFactor;

  const tuitionLocal = program.annualTuitionLocal;
  const livingAndHousingLocal = program.annualLivingLocal + program.annualHousingLocal;
  const insuranceVisaTravelLocal = program.annualInsuranceAndVisaLocal + program.annualTravelAndMiscLocal;
  const grossLocal = tuitionLocal + livingAndHousingLocal + insuranceVisaTravelLocal;

  let coveredLocal = 0;
  if (scenario === 'fully_funded') {
    coveredLocal =
      tuitionLocal * program.scholarshipTuitionCoverageRatio +
      program.scholarshipStipendAnnualLocal +
      program.scholarshipHousingAnnualLocal +
      program.scholarshipTravelOneOffLocal / 4;
  } else if (scenario === 'partially_funded') {
    // Realistic partial award: full tuition coverage (if grant/waiver exists) + zero/half stipend
    coveredLocal =
      tuitionLocal * Math.min(1, Math.max(0.5, program.scholarshipTuitionCoverageRatio)) +
      program.scholarshipStipendAnnualLocal * 0.35;
  } else {
    coveredLocal = 0;
  }

  const grossAnnualIdr = Math.round(grossLocal * fx);
  const tuitionIdr = Math.round(tuitionLocal * fx);
  const livingAndHousingIdr = Math.round(livingAndHousingLocal * fx);
  const insuranceVisaTravelIdr = Math.round(insuranceVisaTravelLocal * fx);
  const coveredAnnualIdr = Math.round(Math.min(grossLocal, coveredLocal) * fx);
  const rawGapLocal = Math.max(0, grossLocal - coveredLocal);
  const annualGapIdr = Math.round(rawGapLocal * fx);
  const fourYearGapIdr = annualGapIdr * 4;

  // Hard financial check: operating gap must stay within emergency reserve only if NOT structurally funded,
  // or <= 0 for pure full-funded compliance; <= emergencyReserveIdr counts as tight buffer.
  const passesEmergencyCap = annualGapIdr <= emergencyReserveIdr;
  let statusLabel: FinancialBreakdown['statusLabel'];
  if (annualGapIdr <= 5_000_000) {
    statusLabel = 'Layak (Mandiri)';
  } else if (passesEmergencyCap) {
    statusLabel = 'Ketat (Perlu Buffer)';
  } else {
    statusLabel = 'Gagal Kendala Keras';
  }

  return {
    grossAnnualIdr,
    tuitionIdr,
    livingAndHousingIdr,
    insuranceVisaTravelIdr,
    coveredAnnualIdr,
    annualGapIdr,
    fourYearGapIdr,
    passesEmergencyCap,
    statusLabel,
  };
}

export function evaluatePrograms(
  programs: ProgramEvaluationInput[],
  weights: WeightVector,
  scenario: FundingScenarioId,
  fxShockPercent = 0,
  respectHardConstraints = false,
): EvaluatedProgram[] {
  const normalizedWeights = normalizeWeights(weights);
  const list = programs.map((p) => {
    const weightedScore = calculateWeightedScore(p.scores, weights);
    const financial = calculateFinancialBreakdown(p, scenario, fxShockPercent);
    return {
      ...p,
      weightedScore,
      rank: 0,
      financial,
      normalizedWeights,
    };
  });

  const filtered = respectHardConstraints
    ? list.filter((item) => item.financial.passesEmergencyCap)
    : list;

  filtered.sort((a, b) => b.weightedScore - a.weightedScore);
  return filtered.map((item, idx) => ({ ...item, rank: idx + 1 }));
}

export function runSensitivityAnalysis(
  programs: ProgramEvaluationInput[],
): Record<ScenarioPresetId, { topId: string; topName: string; topScore: number; ordered: { id: string; label: string; score: number }[] }> {
  const presets: ScenarioPresetId[] = [
    'baseline',
    'funding_first',
    'career_first',
    'academic_first',
  ];

  const output = {} as Record<
    ScenarioPresetId,
    { topId: string; topName: string; topScore: number; ordered: { id: string; label: string; score: number }[] }
  >;

  for (const preset of presets) {
    const evaluated = evaluatePrograms(programs, WEIGHT_PRESETS[preset].weights, 'fully_funded', 0, false);
    const first = evaluated[0];
    output[preset] = {
      topId: first.id,
      topName: `${first.university} — ${first.program}`,
      topScore: first.weightedScore,
      ordered: evaluated.map((e) => ({
        id: e.id,
        label: e.university,
        score: e.weightedScore,
      })),
    };
  }
  return output;
}

export function formatIdrMillions(value: number): string {
  const millions = value / 1_000_000;
  return `Rp ${millions.toFixed(1).replace('.', ',')} jt`;
}

export function formatIdrExact(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}
