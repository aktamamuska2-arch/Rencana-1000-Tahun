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

export type EvidenceConfidence = 'Tinggi' | 'Sedang' | 'Rendah';

export type FinancialSustainabilityTier =
  | 'Sustainable'
  | 'Sustainable (Additional Funding)'
  | 'Conditional'
  | 'Not Financially Viable';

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

export interface ProgramDurationSpec {
  normalStudyYears: number;
  preparatoryYears: number;
  totalYears: number;
  tuitionPayingYears: number;
  scholarshipCoverageYears: number;
  graduationTimeline: string;
  durationNote: string;
}

export interface CriterionEvidenceRecord {
  justification: string;
  sourceIds: string[];
  confidence: EvidenceConfidence;
  evidenceDate: string;
  unresolved: string;
  quantitative: boolean;
}

export interface ScoringRubricBand {
  range: string;
  definition: string;
}

export interface ProgramEvaluationInput {
  id: string;
  university: string;
  program: string;
  country: string;
  scholarshipName: string;
  scholarshipId: string;
  bondYears: number;
  bondSummary: string;
  employmentGuaranteed: boolean;
  requiresWrittenConfirmation: boolean;
  hasReturnHomeConflict: boolean;
  confidence: 'Tinggi' | 'Sedang' | 'Rendah-Sedang';
  duration: ProgramDurationSpec;
  scores: WeightVector;
  evidence: Record<CriterionKey, CriterionEvidenceRecord>;
  // Local currency reference
  currency: 'SGD' | 'JPY' | 'KRW' | 'TWD' | 'EUR' | 'HUF';
  fxToIdr: number;
  // Recurring annual costs in local currency (strictly separated)
  annualTuitionLocal: number;
  annualLivingLocal: number; // food, local transit, books, personal (excl. housing)
  annualHousingLocal: number;
  annualInsuranceAndVisaLocal: number;
  annualMiscLocal: number;
  // One-time initial settlement costs (flights, deposits, relocation, setup)
  initialSettlementLocal: number;
  // Full-award scholarship components (guaranteed only — NO conditional travel grants)
  scholarshipTuitionCoverageRatio: number; // 0..1
  scholarshipTuitionCapAnnualLocal?: number; // optional hard annual cap (e.g. Taiwan MOE NT$80,000/yr)
  scholarshipStipendAnnualLocal: number;
  scholarshipHousingAnnualLocal: number;
  scholarshipHousingIsInKind: boolean;
  scholarshipOneTimeSettlementGrantLocal: number; // guaranteed cash/ticket at start ONLY
  conditionalTravelNote: string;
  // Explicit partial-funding scenario (NO arbitrary % multipliers!)
  partialTuitionCoveredAnnualLocal: number;
  partialStipendAnnualLocal: number;
  partialHousingAnnualLocal: number;
  partialFundingAssumptionNote: string;
  // Optional non-grant tuition override for scholarship_rejected clarity
  rejectedTuitionAnnualLocal?: number;
  rejectedTuitionNote?: string;
  // Constraints & caveats
  hasHardFinancialPassUnderFullAward: boolean;
  hardConstraintNote: string;
  unresolvedNote: string;
  mainDownside: string;
}

export interface FinancialBreakdown {
  // Duration metadata
  totalYears: number;
  preparatoryYears: number;
  tuitionPayingYears: number;
  scholarshipCoverageYears: number;
  // Recurring annual figures (IDR)
  grossAnnualIdr: number;
  tuitionIdr: number;
  livingIdr: number;
  housingIdr: number;
  livingAndHousingIdr: number;
  insuranceVisaMiscIdr: number;
  coveredTuitionAnnualIdr: number;
  coveredStipendAnnualIdr: number;
  coveredHousingAnnualIdr: number;
  coveredAnnualIdr: number;
  annualGapIdr: number; // Recurring operational gap BEFORE additional funding & BEFORE emergency reserve
  netAnnualGapAfterApprovedIdr: number; // Recurring gap AFTER explicit user-approved additional funding (excl. emergency reserve)
  // One-time settlement figures (IDR)
  initialSettlementGrossIdr: number;
  initialSettlementGrantIdr: number;
  initialSettlementGapIdr: number;
  // Cumulative exposure using ACTUAL programme duration
  cumulativeGrossIdr: number;
  cumulativeRecurringGapIdr: number;
  cumulativeTotalGapIdr: number; // cumulative recurring + one-time settlement gap
  // Emergency reserve exposure (SEPARATE risk buffer — never treated as income)
  emergencyReserveAnnualIdr: number;
  emergencyReserveExposureAnnualIdr: number;
  emergencyReserveExceededByIdr: number;
  // Classification & checks
  passesStrictZeroDeficit: boolean;
  passesEmergencyCap: boolean;
  statusTier: FinancialSustainabilityTier;
  statusLabel:
    | 'Berkelanjutan'
    | 'Berkelanjutan (Dana Tambahan)'
    | 'Bersyarat (Defisit / Buffer)'
    | 'Tidak Layak Finansial';
  fundingAssumptionNote: string;
}

export interface ConfidenceSummary {
  high: number;
  medium: number;
  low: number;
  overall: EvidenceConfidence;
}

export interface EvaluatedProgram extends ProgramEvaluationInput {
  weightedScore: number;
  rank: number;
  rankAmongEligible: number | null;
  eligibleForPrimary: boolean;
  eligibilityReason: string;
  confidenceSummary: ConfidenceSummary;
  financial: FinancialBreakdown;
  normalizedWeights: WeightVector;
}

export interface FxStressPoint {
  shockPct: 0 | 5 | 10 | 15;
  annualGapIdr: number;
  initialSettlementGapIdr: number;
  cumulativeTotalGapIdr: number;
  statusTier: FinancialSustainabilityTier;
  passesEmergencyCap: boolean;
}

export interface SensitivityPresetSummary {
  topId: string;
  topName: string;
  topScore: number;
  topEligibleId: string | null;
  topEligibleName: string;
  topEligibleScore: number | null;
  ordered: {
    id: string;
    label: string;
    score: number;
    rank: number;
    deltaVsBaseline: number;
    rankShiftVsBaseline: number;
    eligible: boolean;
    overallConfidence: EvidenceConfidence;
    statusTier: FinancialSustainabilityTier;
  }[];
  explanation: string;
}

export const EMERGENCY_RESERVE_ANNUAL_IDR = 20_000_000;

export const FX_REFERENCE_METADATA = {
  referenceDate: '20 Desember 2026',
  sourceNote:
    'Kurs referensi indikatif perencanaan (bukan jaminan nilai tukar masa depan 2028–2034). Wajib diverifikasi ulang saat penandatanganan tawaran akhir.',
  disclaimer:
    'Uji stres +5%, +10%, dan +15% memodelkan pelemahan Rupiah terhadap mata uang lokal tanpa mengasumsikan kompensasi inflasi beasiswa.',
};

export const WEIGHT_PRESETS: Record<
  ScenarioPresetId,
  { label: string; description: string; weights: WeightVector }
> = {
  baseline: {
    label: 'Baseline Seimbang',
    description:
      'Bobot utama kerangka keputusan (40% beasiswa & finansial, 25% karier & imigrasi, 15% akademik).',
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
    description:
      'Prioritas ketat keberlanjutan biaya tanpa utang dan kelayakan beasiswa penuh (60% finansial).',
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
    description:
      'Mengutamakan serapan kerja lulusan baru, izin tinggal kerja, dan eksposur industri (55% karier).',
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
    description:
      'Menekankan kecocokan kurikulum Teknik Industri & Sistem murni serta paparan industri.',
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

export const SCORING_RUBRICS: Record<CriterionKey, ScoringRubricBand[]> = {
  scholarshipFeasibility: [
    { range: '1–2', definition: 'Tidak ada jalur beasiswa penuh realistis untuk lulusan SMA RI.' },
    { range: '3–4', definition: 'Jalur sangat terbatas, bersyarat sempit, atau tertutup kuota.' },
    { range: '5–6', definition: 'Tersedia, tetapi sangat kompetitif atau memuat ikatan panjang / ketidakpastian tinggi.' },
    { range: '7–8', definition: 'Jalur beasiswa terverifikasi, kuota jelas, dan syarat akademik dapat dicapai.' },
    { range: '9–10', definition: 'Beasiswa penuh terjamin otomatis dengan hambatan kompetitif dan hukum minimal.' },
  ],
  financialSustainability: [
    { range: '1–2', definition: 'Defisit berulang >Rp 100 jt/thn atau wajib deposit besar tanpa beasiswa.' },
    { range: '3–4', definition: 'Defisit berulang Rp 40–100 jt/thn; tidak dapat ditopang cadangan keluarga.' },
    { range: '5–6', definition: 'Ada celah berulang Rp 20–40 jt/thn; memerlukan dana tambahan terdokumentasi.' },
    { range: '7–8', definition: 'Celah kecil ≤Rp 20 jt/thn (bersyarat buffer) atau bergantung tipe asrama.' },
    { range: '9–10', definition: 'Seluruh biaya rutin & kedatangan tertutup beasiswa terjamin tanpa memakai cadangan darurat.' },
  ],
  academicCompatibility: [
    { range: '1–2', definition: 'Tidak sesuai bidang Teknik Industri maupun Teknik Mesin.' },
    { range: '3–4', definition: 'Arah teknik jauh dari sistem/optimasi atau tanpa akreditasi diakui.' },
    { range: '5–6', definition: 'Program umum terkait tetapi pilihan mata kuliah sistem/OR terbatas.' },
    { range: '7–8', definition: 'Teknik Mesin kuat dengan jalur spesialisasi Sistem/Manufaktur (Washington Accord).' },
    { range: '9–10', definition: 'Program B.Eng./B.S. Industrial & Systems Engineering murni terakreditasi global.' },
  ],
  employmentPathway: [
    { range: '1–2', definition: 'Pasar kerja tertutup bagi lulusan asing atau wajib kembali ke negara asal.' },
    { range: '3–4', definition: 'Peluang rekrutmen rendah atau syarat bahasa/kewarganegaraan ekstrem.' },
    { range: '5–6', definition: 'Ada jalur kerja terbatas di MNC/SSC dengan standar gaji lebih rendah.' },
    { range: '7–8', definition: 'Permintaan teknik kuat; butuh magang relevan & penguasaan bahasa lokal.' },
    { range: '9–10', definition: 'Hub industri utama, survei serapan & gaji tinggi, namun tetap tanpa jaminan otomatis.' },
  ],
  immigrationAuthorization: [
    { range: '1–2', definition: 'Tidak ada izin tinggal cari kerja pasca-lulus.' },
    { range: '3–4', definition: 'Izin sangat singkat (<6 bln) dengan restriksi sponsor tinggi.' },
    { range: '5–6', definition: 'Izin cari kerja 6–9 bln non-extendable atau terikat ambang gaji ketat.' },
    { range: '7–8', definition: 'Izin cari kerja 1–2 thn dengan jalur kerja jelas, namun ada risiko kenaikan ambang gaji.' },
    { range: '9–10', definition: 'Izin cari kerja terbuka 18–24 bln & jalur residensi permanen terstruktur jelas.' },
  ],
  industrialExposure: [
    { range: '1–2', definition: 'Minim hubungan industri atau tidak ada skema magang.' },
    { range: '3–4', definition: 'Jaringan lokal terbatas di luar sektor manufaktur/teknologi.' },
    { range: '5–6', definition: 'Koneksi industri sedang, magang bersifat opsional.' },
    { range: '7–8', definition: 'Magang terstruktur / kerja sama pabrik & otomotif regional kuat.' },
    { range: '9–10', definition: 'Ekosistem MNC/semikonduktor/logistik kelas dunia terintegrasi dalam kurikulum.' },
  ],
  languageAccessibility: [
    { range: '1–2', definition: 'Wajib bahasa lokal C1 sejak hari pertama tanpa masa persiapan terdanai.' },
    { range: '3–4', definition: 'Kuliah & kerja didominasi bahasa lokal; kurva belajar curam (dengan/tanpa prep).' },
    { range: '5–6', definition: 'Kuliah Inggris, tetapi bahasa lokal penting untuk magang & rekrutmen kerja.' },
    { range: '7–8', definition: 'Kuliah 100% Inggris; pasar kerja MNC sebagian menerima Inggris.' },
    { range: '9–10', definition: 'Kuliah dan lingkungan kerja utama sepenuhnya berbahasa Inggris.' },
  ],
  safetyQualityOfLife: [
    { range: '1–2', definition: 'Risiko keamanan tinggi atau akses layanan dasar lemah.' },
    { range: '3–4', definition: 'Keterbatasan transportasi/kesehatan signifikan.' },
    { range: '5–6', definition: 'Cukup aman dengan tantangan biaya/adaptasi moderat.' },
    { range: '7–8', definition: 'Aman, layanan publik baik, komunitas internasional berkembang.' },
    { range: '9–10', definition: 'Sangat aman, transportasi kelas dunia, akses kesehatan & komunitas RI sangat solid.' },
  ],
};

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

export function summarizeConfidence(
  evidence: Record<CriterionKey, CriterionEvidenceRecord>,
): ConfidenceSummary {
  let high = 0;
  let medium = 0;
  let low = 0;
  for (const k of CRITERION_KEYS) {
    const c = evidence[k]?.confidence ?? 'Sedang';
    if (c === 'Tinggi') high++;
    else if (c === 'Sedang') medium++;
    else low++;
  }
  const overall: EvidenceConfidence =
    low >= 2 || (low >= 1 && high < 4)
      ? 'Rendah'
      : high >= 5 && low === 0
        ? 'Tinggi'
        : 'Sedang';
  return { high, medium, low, overall };
}

export function calculateFinancialBreakdown(
  program: ProgramEvaluationInput,
  scenario: FundingScenarioId,
  fxShockPercent = 0,
  emergencyReserveIdr = EMERGENCY_RESERVE_ANNUAL_IDR,
  approvedAdditionalAnnualIdr = 0,
): FinancialBreakdown {
  const fxFactor = 1 + fxShockPercent / 100;
  const fx = program.fxToIdr * fxFactor;
  const totalYears = program.duration.totalYears;
  const tuitionPayingYears = program.duration.tuitionPayingYears;
  const coverageYears = Math.min(totalYears, program.duration.scholarshipCoverageYears);

  // Tuition varies cleanly by scenario when explicit override exists (e.g., MOE Grant vs unsubsidised)
  const effectiveTuitionLocal =
    scenario === 'scholarship_rejected' && program.rejectedTuitionAnnualLocal !== undefined
      ? program.rejectedTuitionAnnualLocal
      : program.annualTuitionLocal;

  const livingLocal = program.annualLivingLocal;
  const housingLocal = program.annualHousingLocal;
  const livingAndHousingLocal = livingLocal + housingLocal;
  const insuranceVisaMiscLocal = program.annualInsuranceAndVisaLocal + program.annualMiscLocal;
  const grossLocal = effectiveTuitionLocal + livingAndHousingLocal + insuranceVisaMiscLocal;

  // Separate scholarship benefit components (NO double-counting, NO conditional travel grants!)
  let coveredTuitionLocal = 0;
  let coveredStipendLocal = 0;
  let coveredHousingLocal = 0;
  let settlementGrantLocal = 0;
  let fundingAssumptionNote = '';

  if (scenario === 'fully_funded') {
    const uncappedTuition = effectiveTuitionLocal * Math.max(0, Math.min(1, program.scholarshipTuitionCoverageRatio));
    coveredTuitionLocal =
      program.scholarshipTuitionCapAnnualLocal !== undefined
        ? Math.min(effectiveTuitionLocal, program.scholarshipTuitionCapAnnualLocal, uncappedTuition)
        : uncappedTuition;
    coveredStipendLocal = Math.max(0, program.scholarshipStipendAnnualLocal);
    // Prevent housing allowance from exceeding actual housing expense when treated as in-kind room offset,
    // while still avoiding double-counting stipend against housing.
    coveredHousingLocal = program.scholarshipHousingIsInKind
      ? Math.min(housingLocal, Math.max(0, program.scholarshipHousingAnnualLocal))
      : Math.max(0, program.scholarshipHousingAnnualLocal);
    settlementGrantLocal = Math.max(0, program.scholarshipOneTimeSettlementGrantLocal);
    fundingAssumptionNote = `Beasiswa penuh terjamin (${coverageYears} thn): tunjangan perjalanan kondisional tidak dihitung sebagai kas pasti.`;
  } else if (scenario === 'partially_funded') {
    coveredTuitionLocal = Math.min(effectiveTuitionLocal, Math.max(0, program.partialTuitionCoveredAnnualLocal));
    coveredStipendLocal = Math.max(0, program.partialStipendAnnualLocal);
    coveredHousingLocal = Math.max(0, program.partialHousingAnnualLocal);
    settlementGrantLocal = 0;
    fundingAssumptionNote = program.partialFundingAssumptionNote;
  } else {
    coveredTuitionLocal = 0;
    coveredStipendLocal = 0;
    coveredHousingLocal = 0;
    settlementGrantLocal = 0;
    fundingAssumptionNote =
      program.rejectedTuitionNote ??
      'Skenario penolakan beasiswa: seluruh biaya kuliah, hidup, hunian, asuransi, dan relokasi ditanggung mandiri.';
  }

  // Cap total recurring coverage at gross recurring local cost so surplus stipend doesn't create negative gap
  // (surplus notes can be inspected via raw covered amounts).
  const rawCoveredLocal = coveredTuitionLocal + coveredStipendLocal + coveredHousingLocal;
  const effectiveCoveredLocal = Math.min(grossLocal, rawCoveredLocal);

  const grossAnnualIdr = Math.round(grossLocal * fx);
  const tuitionIdr = Math.round(effectiveTuitionLocal * fx);
  const livingIdr = Math.round(livingLocal * fx);
  const housingIdr = Math.round(housingLocal * fx);
  const livingAndHousingIdr = Math.round(livingAndHousingLocal * fx);
  const insuranceVisaMiscIdr = Math.round(insuranceVisaMiscLocal * fx);
  const coveredTuitionAnnualIdr = Math.round(coveredTuitionLocal * fx);
  const coveredStipendAnnualIdr = Math.round(coveredStipendLocal * fx);
  const coveredHousingAnnualIdr = Math.round(coveredHousingLocal * fx);
  const coveredAnnualIdr = Math.round(effectiveCoveredLocal * fx);

  const annualGapIdr = Math.round(Math.max(0, grossLocal - rawCoveredLocal) * fx);
  const netAnnualGapAfterApprovedIdr = Math.max(0, annualGapIdr - Math.max(0, approvedAdditionalAnnualIdr));

  // One-time initial settlement (NEVER amortized/hidden inside annual operating cost)
  const initialSettlementGrossIdr = Math.round(program.initialSettlementLocal * fx);
  const initialSettlementGrantIdr = Math.round(
    Math.min(program.initialSettlementLocal, settlementGrantLocal) * fx,
  );
  const initialSettlementGapIdr = Math.round(
    Math.max(0, program.initialSettlementLocal - settlementGrantLocal) * fx,
  );

  // Cumulative cost across ACTUAL programme duration (not hardcoded 4 years!)
  const uncoveredCoverageYearsGap = Math.max(0, totalYears - coverageYears);
  const coveredYearsPortion = Math.min(totalYears, coverageYears);
  const fullSelfYearLocal = effectiveTuitionLocal + livingAndHousingLocal + insuranceVisaMiscLocal;
  const cumulativeGrossIdr = Math.round(
    (effectiveTuitionLocal * tuitionPayingYears +
      (livingAndHousingLocal + insuranceVisaMiscLocal) * totalYears) *
      fx,
  );
  const cumulativeRecurringGapIdr = Math.round(
    (Math.max(0, grossLocal - rawCoveredLocal) * coveredYearsPortion +
      fullSelfYearLocal * uncoveredCoverageYearsGap) *
      fx,
  );
  const cumulativeTotalGapIdr = cumulativeRecurringGapIdr + initialSettlementGapIdr;

  // Emergency reserve exposure (risk buffer — NEVER counted as recurring income!)
  const emergencyReserveExposureAnnualIdr = Math.min(
    emergencyReserveIdr,
    netAnnualGapAfterApprovedIdr,
  );
  const emergencyReserveExceededByIdr = Math.max(
    0,
    netAnnualGapAfterApprovedIdr - emergencyReserveIdr,
  );

  const passesStrictZeroDeficit =
    annualGapIdr === 0 && initialSettlementGapIdr === 0 && uncoveredCoverageYearsGap === 0;
  const passesEmergencyCap =
    netAnnualGapAfterApprovedIdr <= emergencyReserveIdr &&
    initialSettlementGapIdr <= emergencyReserveIdr &&
    uncoveredCoverageYearsGap === 0;

  let statusTier: FinancialSustainabilityTier;
  let statusLabel: FinancialBreakdown['statusLabel'];

  if (annualGapIdr === 0 && initialSettlementGapIdr === 0 && uncoveredCoverageYearsGap === 0) {
    statusTier = 'Sustainable';
    statusLabel = 'Berkelanjutan';
  } else if (
    netAnnualGapAfterApprovedIdr === 0 &&
    approvedAdditionalAnnualIdr > 0 &&
    (initialSettlementGapIdr === 0 ||
      approvedAdditionalAnnualIdr >= annualGapIdr + initialSettlementGapIdr) &&
    uncoveredCoverageYearsGap === 0
  ) {
    statusTier = 'Sustainable (Additional Funding)';
    statusLabel = 'Berkelanjutan (Dana Tambahan)';
  } else if (passesEmergencyCap) {
    statusTier = 'Conditional';
    statusLabel = 'Bersyarat (Defisit / Buffer)';
  } else {
    statusTier = 'Not Financially Viable';
    statusLabel = 'Tidak Layak Finansial';
  }

  return {
    totalYears,
    preparatoryYears: program.duration.preparatoryYears,
    tuitionPayingYears,
    scholarshipCoverageYears: coverageYears,
    grossAnnualIdr,
    tuitionIdr,
    livingIdr,
    housingIdr,
    livingAndHousingIdr,
    insuranceVisaMiscIdr,
    coveredTuitionAnnualIdr,
    coveredStipendAnnualIdr,
    coveredHousingAnnualIdr,
    coveredAnnualIdr,
    annualGapIdr,
    netAnnualGapAfterApprovedIdr,
    initialSettlementGrossIdr,
    initialSettlementGrantIdr,
    initialSettlementGapIdr,
    cumulativeGrossIdr,
    cumulativeRecurringGapIdr,
    cumulativeTotalGapIdr,
    emergencyReserveAnnualIdr: emergencyReserveIdr,
    emergencyReserveExposureAnnualIdr,
    emergencyReserveExceededByIdr,
    passesStrictZeroDeficit,
    passesEmergencyCap,
    statusTier,
    statusLabel,
    fundingAssumptionNote,
  };
}

export function calculateFxStressSeries(
  program: ProgramEvaluationInput,
  scenario: FundingScenarioId,
  emergencyReserveIdr = EMERGENCY_RESERVE_ANNUAL_IDR,
  approvedAdditionalAnnualIdr = 0,
): FxStressPoint[] {
  const shocks: (0 | 5 | 10 | 15)[] = [0, 5, 10, 15];
  return shocks.map((shockPct) => {
    const fin = calculateFinancialBreakdown(
      program,
      scenario,
      shockPct,
      emergencyReserveIdr,
      approvedAdditionalAnnualIdr,
    );
    return {
      shockPct,
      annualGapIdr: fin.netAnnualGapAfterApprovedIdr,
      initialSettlementGapIdr: fin.initialSettlementGapIdr,
      cumulativeTotalGapIdr: fin.cumulativeTotalGapIdr,
      statusTier: fin.statusTier,
      passesEmergencyCap: fin.passesEmergencyCap,
    };
  });
}

export function evaluatePrograms(
  programs: ProgramEvaluationInput[],
  weights: WeightVector,
  scenario: FundingScenarioId,
  fxShockPercent = 0,
  respectHardConstraints = false,
  approvedAdditionalAnnualIdr = 0,
): EvaluatedProgram[] {
  const normalizedWeights = normalizeWeights(weights);
  const list = programs.map((p) => {
    const weightedScore = calculateWeightedScore(p.scores, weights);
    const financial = calculateFinancialBreakdown(
      p,
      scenario,
      fxShockPercent,
      EMERGENCY_RESERVE_ANNUAL_IDR,
      approvedAdditionalAnnualIdr,
    );
    const confidenceSummary = summarizeConfidence(p.evidence);
    const eligibleForPrimary = financial.passesEmergencyCap && !p.hasReturnHomeConflict;
    let eligibilityReason = 'Memenuhi batas kendala keras (bersyarat surat beasiswa resmi).';
    if (p.hasReturnHomeConflict) {
      eligibilityReason = 'Konflik yuridis: kewajiban pulang bertentangan dengan target kerja luar negeri.';
    } else if (!financial.passesEmergencyCap) {
      eligibilityReason =
        financial.netAnnualGapAfterApprovedIdr > EMERGENCY_RESERVE_ANNUAL_IDR
          ? `Defisit tahunan (${formatIdrMillions(financial.netAnnualGapAfterApprovedIdr)}) melewati cadangan darurat Rp 20 jt/thn.`
          : financial.initialSettlementGapIdr > EMERGENCY_RESERVE_ANNUAL_IDR
            ? `Biaya kedatangan awal (${formatIdrMillions(financial.initialSettlementGapIdr)}) melewati batas Rp 20 jt.`
            : 'Durasi cakupan beasiswa lebih pendek dari durasi studi standar.';
    } else if (financial.statusTier === 'Sustainable') {
      eligibilityReason = 'Berkelanjutan penuh: defisit rutin & biaya awal tertutup beasiswa terjamin.';
    } else if (financial.statusTier === 'Conditional') {
      eligibilityReason =
        'Bersyarat: ada defisit rutin/awal yang memerlukan cadangan darurat atau dana tambahan terdokumentasi.';
    }

    return {
      ...p,
      weightedScore,
      rank: 0,
      rankAmongEligible: null as number | null,
      eligibleForPrimary,
      eligibilityReason,
      confidenceSummary,
      financial,
      normalizedWeights,
    };
  });

  // Sort ALL descending by weightedScore to compute baseline rank transparently
  list.sort((a, b) => b.weightedScore - a.weightedScore || a.id.localeCompare(b.id));
  const withRanks = list.map((item, idx) => ({ ...item, rank: idx + 1 }));

  let eligibleIdx = 1;
  const annotated = withRanks.map((item) => {
    if (item.eligibleForPrimary) {
      return { ...item, rankAmongEligible: eligibleIdx++ };
    }
    return item;
  });

  if (!respectHardConstraints) {
    return annotated;
  }

  return annotated
    .filter((item) => item.eligibleForPrimary)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));
}

export function runSensitivityAnalysis(
  programs: ProgramEvaluationInput[],
  approvedAdditionalAnnualIdr = 0,
): Record<ScenarioPresetId, SensitivityPresetSummary> {
  const presets: ScenarioPresetId[] = [
    'baseline',
    'funding_first',
    'career_first',
    'academic_first',
  ];

  const baseEval = evaluatePrograms(
    programs,
    WEIGHT_PRESETS.baseline.weights,
    'fully_funded',
    0,
    false,
    approvedAdditionalAnnualIdr,
  );
  const baseScoreMap = new Map(baseEval.map((e) => [e.id, e.weightedScore]));
  const baseRankMap = new Map(baseEval.map((e) => [e.id, e.rank]));

  const output = {} as Record<ScenarioPresetId, SensitivityPresetSummary>;

  for (const preset of presets) {
    const evaluated = evaluatePrograms(
      programs,
      WEIGHT_PRESETS[preset].weights,
      'fully_funded',
      0,
      false,
      approvedAdditionalAnnualIdr,
    );
    const first = evaluated[0];
    const firstEligible = evaluated.find((e) => e.eligibleForPrimary) ?? null;

    let explanation = '';
    if (preset === 'baseline') {
      explanation = firstEligible
        ? `Pada bobot seimbang, opsi teratas yang lolos kendala keras adalah ${firstEligible.university} (${firstEligible.weightedScore.toFixed(2)}).`
        : 'Tidak ada program yang lolos kendala keras pada skenario baseline.';
    } else if (preset === 'funding_first') {
      explanation =
        'Menaikkan bobot finansial ke 60% mendorong jalur tanpa defisit & tanpa bond panjang naik tajam.';
    } else if (preset === 'career_first') {
      explanation =
        'Menaikkan bobot kerja & imigrasi ke 43% menguntungkan hub berbahasa Inggris dan jalur izin kerja terbuka.';
    } else {
      explanation =
        'Menaikkan bobot akademik ke 35% menempatkan program ISE murni di puncak, terlepas dari status kendala finansial.';
    }

    output[preset] = {
      topId: first.id,
      topName: `${first.university} — ${first.program}`,
      topScore: first.weightedScore,
      topEligibleId: firstEligible ? firstEligible.id : null,
      topEligibleName: firstEligible
        ? `${firstEligible.university} — ${firstEligible.program}`
        : 'Tidak ada yang lolos kendala keras',
      topEligibleScore: firstEligible ? firstEligible.weightedScore : null,
      ordered: evaluated.map((e) => ({
        id: e.id,
        label: e.university,
        score: e.weightedScore,
        rank: e.rank,
        deltaVsBaseline: Math.round((e.weightedScore - (baseScoreMap.get(e.id) ?? 0)) * 100) / 100,
        rankShiftVsBaseline: (baseRankMap.get(e.id) ?? e.rank) - e.rank,
        eligible: e.eligibleForPrimary,
        overallConfidence: e.confidenceSummary.overall,
        statusTier: e.financial.statusTier,
      })),
      explanation,
    };
  }
  return output;
}

export function formatIdrMillions(value: number): string {
  const millions = value / 1_000_000;
  const formatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(millions);
  return `Rp ${formatted} jt`;
}

export function formatIdrExact(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}
