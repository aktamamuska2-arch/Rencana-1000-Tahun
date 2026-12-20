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

export type AdmissionCompetitiveness =
  | 'Sangat Tinggi'
  | 'Tinggi'
  | 'Menengah-Tinggi'
  | 'Rendah';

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
  admissionCompetitiveness: AdmissionCompetitiveness;
  admissionProbabilityNote: string;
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
  /** Guaranteed arrival ticket / settling-in cash ONLY. NEVER put computer allowance here. */
  scholarshipRelocationGrantLocal: number;
  /** One-time laptop/computer allowance — tracked separately, NEVER offsets relocation or living costs. */
  scholarshipComputerAllowanceLocal: number;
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

export interface YearlyFinancialRow {
  yearNumber: number;
  yearWeight: number; // 1 for full year, 0.5 for single semester (e.g. BME Year 4 Sem 7)
  label: string;
  phase: 'preparatory' | 'degree';
  tuitionLocal: number;
  livingAndHousingLocal: number;
  insuranceVisaMiscLocal: number;
  grossLocal: number;
  coveredTuitionLocal: number;
  coveredStipendLocal: number;
  coveredHousingLocal: number;
  coveredTotalLocal: number;
  recurringGapBeforeAdditionalIdr: number;
  approvedAdditionalAppliedIdr: number;
  netRecurringGapIdr: number;
  initialSettlementGapIdr: number;
  approvedOneTimeAppliedIdr: number;
  netInitialSettlementGapIdr: number;
  totalOutOfPocketYearIdr: number;
}

export interface FinancialBreakdown {
  // Duration metadata
  totalYears: number;
  preparatoryYears: number;
  tuitionPayingYears: number;
  scholarshipCoverageYears: number;
  // Year-by-year schedule (source of truth for cumulative totals)
  yearlySchedule: YearlyFinancialRow[];
  // Standard full degree-year recurring figures (IDR)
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
  annualGapIdr: number; // Degree-year recurring operational gap BEFORE dedicated additional funding & BEFORE emergency reserve
  maxAnnualRecurringGapIdr: number; // Worst single-year recurring gap AFTER dedicated additional funding
  netAnnualGapAfterApprovedIdr: number; // Degree-year recurring gap AFTER dedicated additional funding (excl. emergency reserve)
  // One-time settlement & separate hardware allowance (IDR)
  initialSettlementGrossIdr: number;
  initialSettlementRelocationGrantIdr: number;
  initialSettlementGapIdr: number; // One-time gap BEFORE dedicated one-time funding (laptop allowance excluded!)
  netInitialSettlementGapIdr: number; // One-time gap AFTER dedicated one-time funding
  computerAllowanceIdr: number; // Strictly separate hardware allowance — NEVER offsets settlement/living
  // Dedicated additional funding inputs echoed for transparency
  approvedAdditionalAnnualIdr: number;
  approvedAdditionalOneTimeIdr: number;
  approvedAdditionalYears: number;
  // Cumulative exposure summed directly from yearlySchedule
  cumulativeGrossIdr: number;
  cumulativeRecurringGapIdr: number;
  cumulativeNetRecurringGapAfterApprovedIdr: number;
  cumulativeTotalGapIdr: number; // cumulative recurring gap (before additional) + one-time settlement gap (before one-time)
  cumulativeNetTotalGapIdr: number; // cumulative net recurring + net one-time settlement gap
  // Emergency reserve exposure (RISK BUFFER ONLY — NEVER treated as funding or eligibility!)
  emergencyReserveAnnualIdr: number;
  emergencyReserveExposureAnnualIdr: number;
  emergencyReserveExceededByIdr: number;
  withinEmergencyReserveReferenceOnly: boolean;
  // Classification & strict eligibility checks
  passesStrictZeroDeficit: boolean;
  passesFundedZeroDeficit: boolean;
  statusTier: FinancialSustainabilityTier;
  statusLabel:
    | 'Berkelanjutan'
    | 'Berkelanjutan (Dana Tambahan)'
    | 'Bersyarat (Defisit / Menunggu Dana)'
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
  netInitialSettlementGapIdr: number;
  cumulativeTotalGapIdr: number;
  cumulativeNetTotalGapIdr: number;
  statusTier: FinancialSustainabilityTier;
  passesFundedZeroDeficit: boolean;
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
  referenceDate: '21 Desember 2026',
  sourceNote:
    'Kurs referensi indikatif perencanaan (rentang tengah Bank Indonesia / XE / pasar valas per Desember 2026 — bukan jaminan nilai tukar masa depan 2028–2034). Wajib diverifikasi ulang saat penandatanganan tawaran akhir.',
  disclaimer:
    'Uji stres +5%, +10%, dan +15% memodelkan pelemahan Rupiah terhadap mata uang lokal tanpa mengasumsikan kompensasi inflasi beasiswa.',
};

export const MODEL_METHODOLOGY_DISCLOSURE = {
  weightedScoreNote:
    'Skor berbobot (0–10) adalah indeks daya tarik strategis berbasis rubrik subjektif yang terdokumentasi — BUKAN probabilitas diterima kuliah maupun probabilitas lolos beasiswa.',
  admissionProbabilityNote:
    'Probabilitas penerimaan tidak dapat dihitung secara andal tanpa data resmi jumlah pelamar, kuota per negara, dan tingkat penerimaan aktual.',
  emergencyReserveRule:
    'Cadangan darurat keluarga (Rp 20.000.000/thn) HANYA berupa penyangga risiko tak terduga. Dana ini tidak pernah dihitung sebagai pendapatan rutin, tidak menutup celah tahunan maupun biaya kedatangan awal, dan tidak pernah membuat program layak secara finansial.',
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
    { range: '3–4', definition: 'Defisit berulang Rp 40–100 jt/thn; tidak layak tanpa sponsor eksternal besar.' },
    { range: '5–6', definition: 'Defisit berulang Rp 20–40 jt/thn; memerlukan dana tambahan rutin terdokumentasi.' },
    { range: '7–8', definition: 'Defisit rutin kecil (>Rp 0 s.d. ≤Rp 20 jt/thn) atau biaya awal belum tertutup — tetap BELUM layak tanpa dana khusus (cadangan darurat tidak boleh dihitung).' },
    { range: '9–10', definition: 'Seluruh biaya rutin & kedatangan awal tertutup beasiswa/dana khusus terjamin tanpa memakai cadangan darurat.' },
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
  approvedAdditionalOneTimeIdr = 0,
  approvedAdditionalYears?: number,
): FinancialBreakdown {
  const fxFactor = 1 + fxShockPercent / 100;
  const fx = program.fxToIdr * fxFactor;
  const totalYears = program.duration.totalYears;
  const preparatoryYears = program.duration.preparatoryYears;
  const tuitionPayingYears = program.duration.tuitionPayingYears;
  const coverageYears = Math.min(totalYears, program.duration.scholarshipCoverageYears);
  const dedicatedAnnual = Math.max(0, approvedAdditionalAnnualIdr);
  const dedicatedOneTime = Math.max(0, approvedAdditionalOneTimeIdr);
  const effectiveAdditionalYears =
    approvedAdditionalYears !== undefined
      ? Math.max(0, approvedAdditionalYears)
      : totalYears;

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

  // Separate scholarship benefit components (NO double-counting, NO conditional travel grants, NO computer->relocation mixing!)
  let fullCoveredTuitionLocal = 0;
  let fullCoveredStipendLocal = 0;
  let fullCoveredHousingLocal = 0;
  let relocationGrantLocal = 0;
  let computerAllowanceLocal = 0;
  let fundingAssumptionNote = '';

  if (scenario === 'fully_funded') {
    const uncappedTuition =
      effectiveTuitionLocal * Math.max(0, Math.min(1, program.scholarshipTuitionCoverageRatio));
    fullCoveredTuitionLocal =
      program.scholarshipTuitionCapAnnualLocal !== undefined
        ? Math.min(effectiveTuitionLocal, program.scholarshipTuitionCapAnnualLocal, uncappedTuition)
        : uncappedTuition;
    fullCoveredStipendLocal = Math.max(0, program.scholarshipStipendAnnualLocal);
    fullCoveredHousingLocal = program.scholarshipHousingIsInKind
      ? Math.min(housingLocal, Math.max(0, program.scholarshipHousingAnnualLocal))
      : Math.max(0, program.scholarshipHousingAnnualLocal);
    relocationGrantLocal = Math.max(0, program.scholarshipRelocationGrantLocal);
    computerAllowanceLocal = Math.max(0, program.scholarshipComputerAllowanceLocal);
    fundingAssumptionNote =
      computerAllowanceLocal > 0
        ? `Beasiswa penuh terjamin (${coverageYears} thn): tunjangan perjalanan kondisional & tunjangan laptop/komputer dipisahkan dari kas relokasi.`
        : `Beasiswa penuh terjamin (${coverageYears} thn): tunjangan perjalanan kondisional tidak dihitung sebagai kas pasti.`;
  } else if (scenario === 'partially_funded') {
    fullCoveredTuitionLocal = Math.min(
      effectiveTuitionLocal,
      Math.max(0, program.partialTuitionCoveredAnnualLocal),
    );
    fullCoveredStipendLocal = Math.max(0, program.partialStipendAnnualLocal);
    fullCoveredHousingLocal = Math.max(0, program.partialHousingAnnualLocal);
    relocationGrantLocal = 0;
    computerAllowanceLocal = 0;
    fundingAssumptionNote = program.partialFundingAssumptionNote;
  } else {
    fullCoveredTuitionLocal = 0;
    fullCoveredStipendLocal = 0;
    fullCoveredHousingLocal = 0;
    relocationGrantLocal = 0;
    computerAllowanceLocal = 0;
    fundingAssumptionNote =
      program.rejectedTuitionNote ??
      'Skenario penolakan beasiswa: seluruh biaya kuliah, hidup, hunian, asuransi, dan relokasi ditanggung mandiri.';
  }

  // One-time initial settlement (STRICTLY excludes computer allowance & NEVER amortized into annual recurring)
  const initialSettlementGrossIdr = Math.round(program.initialSettlementLocal * fx);
  const initialSettlementRelocationGrantIdr = Math.round(
    Math.min(program.initialSettlementLocal, relocationGrantLocal) * fx,
  );
  const initialSettlementGapIdr = Math.round(
    Math.max(0, program.initialSettlementLocal - relocationGrantLocal) * fx,
  );
  const netInitialSettlementGapIdr = Math.max(0, initialSettlementGapIdr - dedicatedOneTime);
  const computerAllowanceIdr = Math.round(computerAllowanceLocal * fx);

  // Build TRUE year-by-year schedule
  const yearlySchedule: YearlyFinancialRow[] = [];
  let remainingYears = totalYears;
  let remainingPrep = preparatoryYears;
  let remainingScholarship = coverageYears;
  let remainingAdditional = effectiveAdditionalYears;
  let yearIndex = 1;

  while (remainingYears > 1e-9) {
    const yearWeight = Math.min(1, remainingYears);
    const isPrep = remainingPrep > 1e-9;
    // Tuition-free prep year when tuitionPayingYears === normalStudyYears (e.g. KIT Studienkolleg)
    const paysTuitionThisYear =
      !isPrep || tuitionPayingYears > program.duration.normalStudyYears;
    const schFraction = Math.min(yearWeight, remainingScholarship);
    const addFraction = Math.min(yearWeight, remainingAdditional);

    const tuitionY = paysTuitionThisYear ? effectiveTuitionLocal * yearWeight : 0;
    const livingAndHousingY = livingAndHousingLocal * yearWeight;
    const insuranceY = insuranceVisaMiscLocal * yearWeight;
    const grossY = tuitionY + livingAndHousingY + insuranceY;

    const schRatio = yearWeight > 0 ? schFraction / yearWeight : 0;
    const coveredTuitionY = paysTuitionThisYear ? fullCoveredTuitionLocal * yearWeight * schRatio : 0;
    const coveredStipendY = fullCoveredStipendLocal * yearWeight * schRatio;
    const coveredHousingY = fullCoveredHousingLocal * yearWeight * schRatio;
    const rawCoveredY = coveredTuitionY + coveredStipendY + coveredHousingY;
    const coveredTotalY = Math.min(grossY, rawCoveredY);

    const recurringGapBeforeIdr = Math.round(Math.max(0, grossY - rawCoveredY) * fx);
    const maxAdditionalThisYearIdr = Math.round(dedicatedAnnual * addFraction);
    const appliedAdditionalIdr = Math.min(recurringGapBeforeIdr, maxAdditionalThisYearIdr);
    const netRecurringGapYIdr = Math.max(0, recurringGapBeforeIdr - appliedAdditionalIdr);

    const settleGapBeforeY = yearIndex === 1 ? initialSettlementGapIdr : 0;
    const appliedOneTimeY = yearIndex === 1 ? Math.min(settleGapBeforeY, dedicatedOneTime) : 0;
    const netSettleGapY = yearIndex === 1 ? netInitialSettlementGapIdr : 0;

    const phaseLabel = isPrep
      ? `Tahun ${yearIndex} (Persiapan)`
      : yearWeight < 1
        ? `Tahun ${yearIndex} (1 Semester)`
        : `Tahun ${yearIndex} (S1)`;

    yearlySchedule.push({
      yearNumber: yearIndex,
      yearWeight,
      label: phaseLabel,
      phase: isPrep ? 'preparatory' : 'degree',
      tuitionLocal: Math.round(tuitionY),
      livingAndHousingLocal: Math.round(livingAndHousingY),
      insuranceVisaMiscLocal: Math.round(insuranceY),
      grossLocal: Math.round(grossY),
      coveredTuitionLocal: Math.round(coveredTuitionY),
      coveredStipendLocal: Math.round(coveredStipendY),
      coveredHousingLocal: Math.round(coveredHousingY),
      coveredTotalLocal: Math.round(coveredTotalY),
      recurringGapBeforeAdditionalIdr: recurringGapBeforeIdr,
      approvedAdditionalAppliedIdr: appliedAdditionalIdr,
      netRecurringGapIdr: netRecurringGapYIdr,
      initialSettlementGapIdr: settleGapBeforeY,
      approvedOneTimeAppliedIdr: appliedOneTimeY,
      netInitialSettlementGapIdr: netSettleGapY,
      totalOutOfPocketYearIdr: netRecurringGapYIdr + netSettleGapY,
    });

    remainingYears = Math.max(0, remainingYears - yearWeight);
    remainingPrep = Math.max(0, remainingPrep - yearWeight);
    remainingScholarship = Math.max(0, remainingScholarship - schFraction);
    remainingAdditional = Math.max(0, remainingAdditional - addFraction);
    yearIndex++;
  }

  // Standard full degree-year reference figures (IDR)
  const rawCoveredLocal = fullCoveredTuitionLocal + fullCoveredStipendLocal + fullCoveredHousingLocal;
  const effectiveCoveredLocal = Math.min(grossLocal, rawCoveredLocal);

  const grossAnnualIdr = Math.round(grossLocal * fx);
  const tuitionIdr = Math.round(effectiveTuitionLocal * fx);
  const livingIdr = Math.round(livingLocal * fx);
  const housingIdr = Math.round(housingLocal * fx);
  const livingAndHousingIdr = Math.round(livingAndHousingLocal * fx);
  const insuranceVisaMiscIdr = Math.round(insuranceVisaMiscLocal * fx);
  const coveredTuitionAnnualIdr = Math.round(fullCoveredTuitionLocal * fx);
  const coveredStipendAnnualIdr = Math.round(fullCoveredStipendLocal * fx);
  const coveredHousingAnnualIdr = Math.round(fullCoveredHousingLocal * fx);
  const coveredAnnualIdr = Math.round(effectiveCoveredLocal * fx);

  const annualGapIdr = Math.round(Math.max(0, grossLocal - rawCoveredLocal) * fx);
  const maxAnnualRecurringGapIdr = yearlySchedule.reduce(
    (max, r) => Math.max(max, r.netRecurringGapIdr),
    0,
  );
  const netAnnualGapAfterApprovedIdr = maxAnnualRecurringGapIdr;

  // Cumulative totals derived strictly from yearlySchedule
  const cumulativeGrossIdr = yearlySchedule.reduce((s, r) => s + Math.round(r.grossLocal * fx), 0);
  const cumulativeRecurringGapIdr = yearlySchedule.reduce(
    (s, r) => s + r.recurringGapBeforeAdditionalIdr,
    0,
  );
  const cumulativeNetRecurringGapAfterApprovedIdr = yearlySchedule.reduce(
    (s, r) => s + r.netRecurringGapIdr,
    0,
  );
  const cumulativeTotalGapIdr = cumulativeRecurringGapIdr + initialSettlementGapIdr;
  const cumulativeNetTotalGapIdr =
    cumulativeNetRecurringGapAfterApprovedIdr + netInitialSettlementGapIdr;

  // Emergency reserve exposure (RISK BUFFER ONLY — never treated as income or eligibility!)
  const emergencyReserveExposureAnnualIdr = Math.min(
    emergencyReserveIdr,
    netAnnualGapAfterApprovedIdr,
  );
  const emergencyReserveExceededByIdr = Math.max(
    0,
    netAnnualGapAfterApprovedIdr - emergencyReserveIdr,
  );
  const uncoveredCoverageYearsGap = Math.max(0, totalYears - coverageYears);
  const withinEmergencyReserveReferenceOnly =
    netAnnualGapAfterApprovedIdr <= emergencyReserveIdr &&
    netInitialSettlementGapIdr <= emergencyReserveIdr &&
    uncoveredCoverageYearsGap === 0;

  // Strict zero-deficit checks (annual & one-time examined SEPARATELY)
  const passesStrictZeroDeficit =
    cumulativeRecurringGapIdr === 0 &&
    initialSettlementGapIdr === 0 &&
    uncoveredCoverageYearsGap === 0;

  const passesFundedZeroDeficit =
    cumulativeNetRecurringGapAfterApprovedIdr === 0 &&
    netInitialSettlementGapIdr === 0 &&
    uncoveredCoverageYearsGap === 0;

  let statusTier: FinancialSustainabilityTier;
  let statusLabel: FinancialBreakdown['statusLabel'];

  if (passesStrictZeroDeficit) {
    statusTier = 'Sustainable';
    statusLabel = 'Berkelanjutan';
  } else if (passesFundedZeroDeficit) {
    statusTier = 'Sustainable (Additional Funding)';
    statusLabel = 'Berkelanjutan (Dana Tambahan)';
  } else if (withinEmergencyReserveReferenceOnly) {
    // Still NOT eligible for primary! Emergency reserve does NOT cover gaps.
    statusTier = 'Conditional';
    statusLabel = 'Bersyarat (Defisit / Menunggu Dana)';
  } else {
    statusTier = 'Not Financially Viable';
    statusLabel = 'Tidak Layak Finansial';
  }

  return {
    totalYears,
    preparatoryYears,
    tuitionPayingYears,
    scholarshipCoverageYears: coverageYears,
    yearlySchedule,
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
    maxAnnualRecurringGapIdr,
    netAnnualGapAfterApprovedIdr,
    initialSettlementGrossIdr,
    initialSettlementRelocationGrantIdr,
    initialSettlementGapIdr,
    netInitialSettlementGapIdr,
    computerAllowanceIdr,
    approvedAdditionalAnnualIdr: dedicatedAnnual,
    approvedAdditionalOneTimeIdr: dedicatedOneTime,
    approvedAdditionalYears: effectiveAdditionalYears,
    cumulativeGrossIdr,
    cumulativeRecurringGapIdr,
    cumulativeNetRecurringGapAfterApprovedIdr,
    cumulativeTotalGapIdr,
    cumulativeNetTotalGapIdr,
    emergencyReserveAnnualIdr: emergencyReserveIdr,
    emergencyReserveExposureAnnualIdr,
    emergencyReserveExceededByIdr,
    withinEmergencyReserveReferenceOnly,
    passesStrictZeroDeficit,
    passesFundedZeroDeficit,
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
  approvedAdditionalOneTimeIdr = 0,
): FxStressPoint[] {
  const shocks: (0 | 5 | 10 | 15)[] = [0, 5, 10, 15];
  return shocks.map((shockPct) => {
    const fin = calculateFinancialBreakdown(
      program,
      scenario,
      shockPct,
      emergencyReserveIdr,
      approvedAdditionalAnnualIdr,
      approvedAdditionalOneTimeIdr,
    );
    return {
      shockPct,
      annualGapIdr: fin.netAnnualGapAfterApprovedIdr,
      initialSettlementGapIdr: fin.initialSettlementGapIdr,
      netInitialSettlementGapIdr: fin.netInitialSettlementGapIdr,
      cumulativeTotalGapIdr: fin.cumulativeTotalGapIdr,
      cumulativeNetTotalGapIdr: fin.cumulativeNetTotalGapIdr,
      statusTier: fin.statusTier,
      passesFundedZeroDeficit: fin.passesFundedZeroDeficit,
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
  approvedAdditionalOneTimeIdr = 0,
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
      approvedAdditionalOneTimeIdr,
    );
    const confidenceSummary = summarizeConfidence(p.evidence);

    // STRICT rule: emergency reserve NEVER grants eligibility.
    // Primary eligibility requires zero uncovered recurring gap AND zero uncovered initial gap
    // (covered either by guaranteed scholarship or explicit dedicated funding) + no return-home conflict.
    const eligibleForPrimary =
      financial.passesFundedZeroDeficit &&
      !p.hasReturnHomeConflict;

    let eligibilityReason = '';
    if (p.hasReturnHomeConflict) {
      eligibilityReason =
        'Konflik yuridis: kewajiban pulang bertentangan dengan target kerja luar negeri.';
    } else if (financial.statusTier === 'Sustainable') {
      eligibilityReason =
        'Layak primer: seluruh defisit rutin & biaya kedatangan awal tertutup beasiswa terjamin tanpa cadangan darurat.';
    } else if (financial.statusTier === 'Sustainable (Additional Funding)') {
      eligibilityReason =
        'Layak primer (dengan dana khusus): defisit rutin & biaya awal tertutup dana tambahan terdokumentasi di luar cadangan darurat.';
    } else {
      const reasons: string[] = [];
      if (financial.scholarshipCoverageYears < financial.totalYears) {
        reasons.push('durasi cakupan beasiswa lebih pendek dari durasi studi');
      }
      if (financial.netAnnualGapAfterApprovedIdr > 0) {
        reasons.push(
          `defisit rutin ${formatIdrMillions(financial.netAnnualGapAfterApprovedIdr)}/thn belum tertutup dana khusus`,
        );
      }
      if (financial.netInitialSettlementGapIdr > 0) {
        reasons.push(
          `biaya awal satu kali ${formatIdrMillions(financial.netInitialSettlementGapIdr)} belum tertutup dana khusus`,
        );
      }
      eligibilityReason = `BELUM layak primer (cadangan darurat tidak dihitung sebagai pembiayaan): ${reasons.join('; ')}.`;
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

  // Sort ALL descending by weightedScore to compute strategic-attractiveness rank transparently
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
  approvedAdditionalOneTimeIdr = 0,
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
    approvedAdditionalOneTimeIdr,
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
      approvedAdditionalOneTimeIdr,
    );
    const first = evaluated[0];
    const firstEligible = evaluated.find((e) => e.eligibleForPrimary) ?? null;

    let explanation = '';
    if (preset === 'baseline') {
      explanation = firstEligible
        ? `Pada bobot seimbang, opsi teratas yang lolos kendala finansial ketat adalah ${firstEligible.university} (${firstEligible.weightedScore.toFixed(2)}).`
        : `Belum ada program yang lolos kendala finansial ketat tanpa dana tambahan khusus (kandidat terdekat: ${first.university}, masih menyisakan biaya awal/rutin yang belum tertutup).`;
    } else if (preset === 'funding_first') {
      explanation =
        'Menaikkan bobot finansial ke 60% mendorong jalur tanpa defisit rutin & tanpa bond panjang naik tajam (bukan probabilitas diterima).';
    } else if (preset === 'career_first') {
      explanation =
        'Menaikkan bobot kerja & imigrasi ke 43% menguntungkan hub berbahasa Inggris dan jalur izin kerja terbuka.';
    } else {
      explanation =
        'Menaikkan bobot akademik ke 35% menempatkan program ISE murni di puncak indeks daya tarik, terlepas dari status kendala finansial.';
    }

    output[preset] = {
      topId: first.id,
      topName: `${first.university} — ${first.program}`,
      topScore: first.weightedScore,
      topEligibleId: firstEligible ? firstEligible.id : null,
      topEligibleName: firstEligible
        ? `${firstEligible.university} — ${firstEligible.program}`
        : 'Tidak ada yang lolos tanpa dana khusus',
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
