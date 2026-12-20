import type { ProgramEvaluationInput } from '../lib/decision-model';

export const RESEARCH_ACCESS_DATE = '20 Desember 2026';

export interface Citation {
  id: string;
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3' | 'Dokumen Awal Siswa';
  org: string;
  title: string;
  url: string;
  updated: string;
  accessed: string;
  scope: string;
}

export interface CountryProfile {
  id: string;
  name: string;
  region: string;
  currency: 'SGD' | 'JPY' | 'KRW' | 'TWD' | 'EUR' | 'HUF';
  fxToIdr: number;
  flagCode: string;
  headline: string;
  educationEcosystem: string;
  keyUniversities: string[];
  recommendedPrograms: string[];
  teachingLanguage: string;
  jobLanguage: string;
  scholarshipSummary: string;
  tuitionRangeAnnual: string;
  livingCostMonthly: string;
  partTimeRule: string;
  postStudyPermit: string;
  workPermitPath: string;
  industrialEcosystem: string;
  safetyEnvironment: string;
  integrationNote: string;
  advantages: string[];
  disadvantages: string[];
  scores: {
    scholarship: number;
    financial: number;
    academic: number;
    curriculum: number;
    employment: number;
    immigration: number;
    language: number;
    industry: number;
    safety: number;
    mobility: number;
  };
  citationIds: string[];
}

export interface ScholarshipItem {
  id: string;
  name: string;
  provider: string;
  country: string;
  type: 'Pemerintah' | 'Universitas';
  tuitionPct: number;
  livingCoveragePct: number;
  housingCoveragePct: number;
  travelCoverage: string;
  insuranceCoverage: string;
  bond: string;
  gpaRenewal: string;
  competitiveness: 'Sangat Tinggi' | 'Tinggi' | 'Menengah-Tinggi' | 'Tidak Tersedia (S1)';
  status: 'Target Utama' | 'Target Sekunder' | 'Alternatif Bersyarat' | 'Tidak Layak Mandiri' | 'Konflik Tujuan (Wajib Pulang)';
  benefitSummary: string;
  terminationRisk: string;
  citationId: string;
}

export interface DisciplineComparisonRow {
  dimension: string;
  mechanical: string;
  industrial: string;
}

export interface RiskItem {
  id: string;
  risk: string;
  probability: number; // 1..5
  impact: number; // 1..5
  affected: string;
  mitigation: string;
}

export interface RoadmapMilestone {
  period: string;
  phase: string;
  actions: string[];
  dependency: string;
  conditionalNote: string;
}

export interface ConflictAuditRow {
  id: string;
  topic: string;
  preliminaryAssumption: string;
  verifiedFinding: string;
  status: 'Dikoreksi' | 'Terverifikasi' | 'Menunggu 2028' | 'Konflik Yuridis';
  sourceId: string;
}

export const FX_RATES: Record<'SGD' | 'JPY' | 'KRW' | 'TWD' | 'EUR' | 'HUF', { rate: number; label: string }> = {
  SGD: { rate: 14150, label: '1 SGD ≈ Rp 14.150' },
  JPY: { rate: 113, label: '1 JPY ≈ Rp 113' },
  KRW: { rate: 13.8, label: '1 KRW ≈ Rp 13,8' },
  TWD: { rate: 562, label: '1 TWD ≈ Rp 562' },
  EUR: { rate: 19650, label: '1 EUR ≈ Rp 19.650' },
  HUF: { rate: 53.5, label: '1 HUF ≈ Rp 53,5' },
};

export const CITATIONS: Citation[] = [
  {
    id: 'C01',
    tier: 'Tier 1',
    org: 'National University of Singapore (NUS)',
    title: 'Science & Technology Undergraduate Scholarship',
    url: 'https://www.nus.edu.sg/oam/scholarships/freshmen-sprs/science-technology-undergraduate-scholarship',
    updated: 'Siklus AY2025/2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Cakupan S$6.000, asrama, laptop S$1.750, settling-in S$200, tiket, bond MOE 3 tahun',
  },
  {
    id: 'C02',
    tier: 'Tier 1',
    org: 'National University of Singapore (NUS)',
    title: 'ASEAN Undergraduate Scholarship',
    url: 'https://www.nus.edu.sg/oam/scholarships/freshmen-sprs/asean-undergraduate-scholarship',
    updated: 'Siklus AY2025/2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Cakupan S$5.800, asrama S$3.000, laptop S$1.750, overseas allowance hingga S$5.000',
  },
  {
    id: 'C03',
    tier: 'Tier 1',
    org: 'NUS Office of the University Registrar',
    title: 'Undergraduate Tuition Fees — Cohort 2025/2026',
    url: 'https://www.nus.edu.sg/registrar/administrative-policies-procedures/undergraduate/undergraduate-fees',
    updated: 'AY2025/2026–2026/2027',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Uang kuliah ASEAN Design & Engineering S$18.050/thn (dengan MOE Tuition Grant)',
  },
  {
    id: 'C04',
    tier: 'Tier 1',
    org: 'NUS Office of Admissions',
    title: 'Indonesia (Ijazah SMA) Admissions & English Requirements',
    url: 'https://www.nus.edu.sg/oam/apply-to-nus/international-qualifications/admissions-requirements',
    updated: 'Siklus 2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Ijazah SMA, IELTS 6.5 (R/W 6.5), TOEFL iBT 92, SAT/ACT opsional',
  },
  {
    id: 'C05',
    tier: 'Tier 1',
    org: 'NUS Dept. of Industrial Systems Engineering & Management',
    title: 'BEng (Industrial & Systems Engineering) Curriculum & Accreditation',
    url: 'https://cde.nus.edu.sg/isem/undergraduate/curriculum-structure/',
    updated: 'AY2025/2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: '160 Units, Common Curriculum 40U, Major 80U, UE 40U, akreditasi EAB/Washington Accord',
  },
  {
    id: 'C06',
    tier: 'Tier 1',
    org: 'Nanyang Technological University (NTU)',
    title: 'Tuition Fees for Academic Year 2026–2027 (Lab-Based Engineering)',
    url: 'https://www.ntu.edu.sg/admissions/undergraduate/financial-matters/tuition-fees',
    updated: 'Cohort 2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'ASEAN lab-based S$18.050/thn (2026), S$17.950 (2025), non-grant S$40.600/thn',
  },
  {
    id: 'C07',
    tier: 'Tier 1',
    org: 'Nanyang Technological University (NTU)',
    title: 'ASEAN Undergraduate Scholarship & Nanyang Global Scholarship',
    url: 'https://www.ntu.edu.sg/admissions/undergraduate/scholarships',
    updated: 'Siklus 2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'AUS (S$5.800 + S$3.000 dorm) & Nanyang Global (S$6.500 + S$2.000 dorm + S$8.000 travel)',
  },
  {
    id: 'C08',
    tier: 'Tier 1',
    org: 'NTU School of Mechanical and Aerospace Engineering',
    title: 'BEng (Mechanical Engineering) — Systems Engineering Specialisation',
    url: 'https://www.ntu.edu.sg/mae/admissions/current-students/undergraduate/mechanical-engineering',
    updated: 'AY2025/2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Tidak ada BEng ISE mandiri; jalur Systems Engineering tersedia sebagai spesialisasi ME',
  },
  {
    id: 'C09',
    tier: 'Tier 1',
    org: 'Ministry of Manpower (MOM) & ICA Singapore',
    title: 'Employment Pass Qualifying Salary, COMPASS & Fresh Graduate LTVP',
    url: 'https://www.mom.gov.sg/passes-and-permits/employment-pass/eligibility',
    updated: '2026 (Efektif Jan 2027)',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'EP floor usia ≤23: S$5.600 (2026) naik ke S$6.000 (1 Jan 2027), COMPASS 40 poin, LTVP 1 thn',
  },
  {
    id: 'C10',
    tier: 'Tier 2',
    org: 'MOE Singapore (Joint Autonomous Universities GES)',
    title: 'Graduate Employment Survey — NUS ISE & NTU ME Salary Benchmarks',
    url: 'https://www.moe.gov.sg/post-secondary/overview/autonomous-universities/ges',
    updated: 'Rilis Terbaru 2024/2025',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Median gaji kotor NUS ISE S$5.000 (P75 S$5.600); NTU ME S$4.500',
  },
  {
    id: 'C11',
    tier: 'Tier 1',
    org: 'Kedutaan Besar Jepang di Indonesia / Study in Japan (MEXT)',
    title: 'Beasiswa MEXT Undergraduate (Gakubu) Guidelines',
    url: 'https://www.id.emb-japan.go.jp/itpr_id/sch_gakubu.html',
    updated: 'Siklus 2026–2027',
    accessed: RESEARCH_ACCESS_DATE,
    scope: '5 thn (1 thn bahasa + 4 thn S1), ¥117.000/bln, tuition penuh, tiket PP, tanpa ikatan dinas',
  },
  {
    id: 'C12',
    tier: 'Tier 1',
    org: 'JASSO / Study in Japan',
    title: 'Average Monthly Living Expenses for International Students',
    url: 'https://www.studyinjapan.go.jp/en/life/cost-of-living/',
    updated: '2025–2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Rata-rata nasional ¥105.000/bln (Tokyo ~¥130.000/bln), kerja paruh waktu 28 jam/minggu',
  },
  {
    id: 'C13',
    tier: 'Tier 1',
    org: 'KAIST Undergraduate Admissions',
    title: 'International Undergraduate Scholarship & Admissions Track',
    url: 'https://admission.kaist.ac.kr/intl-undergraduate/',
    updated: 'Siklus 2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Tuition waiver 8 sem, KRW 350.000/bln, asuransi kesehatan nasional, syarat IPK 2,7/4,3',
  },
  {
    id: 'C14',
    tier: 'Tier 1',
    org: 'KAIST Dept. of Industrial & Systems Engineering',
    title: 'Undergraduate Curriculum & Academic Requirements',
    url: 'https://ise.kaist.ac.kr/',
    updated: '2025–2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Tahun pertama undeclared, pengantar Inggris utama, fokus OR/AI/sistem produksi',
  },
  {
    id: 'C15',
    tier: 'Tier 1',
    org: 'Ministry of Foreign Affairs / Immigration Republic of Korea',
    title: 'D-10-1 Job Seeker Visa & E-7-1 Professional Work Visa',
    url: 'https://www.hikorea.go.kr/',
    updated: '2025–2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'D-10 hingga 2–3 tahun (TOPIK 4+ bebas tabel poin); konversi ke E-7-1 atau jalur Top-Tier',
  },
  {
    id: 'C16',
    tier: 'Tier 1',
    org: 'Ministry of Education Taiwan & NCKU OIA',
    title: 'Taiwan MOE Scholarship & NCKU College of Management Fees',
    url: 'https://oia.ncku.edu.tw/',
    updated: '2025–2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'MOE subsidi NT$40.000/sem + NT$15.000/bln; NCKU IIM ~NT$45.851/sem (pengantar Mandarin)',
  },
  {
    id: 'C17',
    tier: 'Tier 1',
    org: 'National Development Council / WDA Taiwan',
    title: 'Post-Graduation 1+1 Year ARC & 70-Point Work Permit System',
    url: 'https://foreigntalentact.ndc.gov.tw/',
    updated: '2025–2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Perpanjangan ARC 1+1 thn dengan hak kerja terbuka tanpa izin terpisah; sistem 70 poin',
  },
  {
    id: 'C18',
    tier: 'Tier 1',
    org: 'Karlsruhe Institute of Technology (KIT)',
    title: 'International Tuition Fees (Baden-Württemberg LHGebG)',
    url: 'https://www.sle.kit.edu/english/vorstudium/international-tuition-fees.php',
    updated: '2025–2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Biaya kuliah non-EU €1.500/semester + kontribusi admin; SMA RI wajib Studienkolleg',
  },
  {
    id: 'C19',
    tier: 'Tier 1',
    org: 'Make it in Germany (Federal Government)',
    title: 'Blocked Account (€11,904), 18-Month Job Search & EU Blue Card 2026',
    url: 'https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card',
    updated: '2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Sperrkonto €11.904/thn; izin cari kerja 18 bln (§20); Blue Card lulusan baru €45.934,20',
  },
  {
    id: 'C20',
    tier: 'Tier 1',
    org: 'Stipendium Hungaricum / Tempus Public Foundation & Kemdiktisaintek',
    title: 'Programme Guide, Benefits & Indonesia Bilateral Quota',
    url: 'https://stipendiumhungaricum.hu/',
    updated: '2026–2028 Agreement',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Tuition penuh, HUF 43.700/bln, dorm gratis atau HUF 40.000/bln; sending partner Kemdiktisaintek',
  },
  {
    id: 'C21',
    tier: 'Tier 1',
    org: 'Budapest University of Technology and Economics (BME)',
    title: 'English BSc Mechanical Engineering & Engineering Management',
    url: 'https://www.bme.hu/?language=en',
    updated: '2025–2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: '7 semester bahasa Inggris; referensi biaya mandiri €3.500/sem (ME) & €3.200/sem (EM)',
  },
  {
    id: 'C22',
    tier: 'Tier 1',
    org: 'NDGAP / European Union Immigration Portal (Hungary)',
    title: 'Job-Seeking Residence Permit (9 Months) & Student Work Rights',
    url: 'https://oif.gov.hu/',
    updated: '2024–2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Izin cari kerja 9 bulan non-extendable; kerja mahasiswa hingga 30 jam/minggu saat semester',
  },
  {
    id: 'P01',
    tier: 'Dokumen Awal Siswa',
    org: 'Dokumen Riset Awal Siswa (umum.pdf · 19 hlm)',
    title: 'Analisis Strategis Migrasi Studi S1 Teknik Mesin dan Teknik Industri 2028',
    url: '/assets/aistudio/umum_a98346a8.pdf',
    updated: 'Dilampirkan 20 Des 2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Perbandingan 6 negara, akreditasi Washington Accord (IES/JABEE/ABEEK/IEET/ASIIN/MAB), BIM & Garuda S1, security clearance, skenario Hemat/Seimbang/Agresif (sebagian klaim dikoreksi di A2–A7)',
  },
  {
    id: 'P02',
    tier: 'Dokumen Awal Siswa',
    org: 'Dokumen Riset Awal Siswa (NUS.pdf · 7 hlm)',
    title: 'Cetak Biru Strategis Pendaftaran Mandiri NUS Industrial & Systems Engineering',
    url: '/assets/aistudio/NUS_4aab02fc.pdf',
    updated: 'Dilampirkan 20 Des 2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Profil siswa (Informatika >95, Mat/Sains 89–95), reframing 2 riset ke Aptitude-Based Admissions (ABA), target IELTS 7.5 (W/S 7.0), matriks 4 kategori wawancara S&T/AUS',
  },
  {
    id: 'P03',
    tier: 'Dokumen Awal Siswa',
    org: 'Dokumen Riset Awal Siswa (NTU.pdf · 9 hlm)',
    title: 'Strategi Taktis Pembedaan Akademik & Eksekusi Pendaftaran Beasiswa Penuh NTU',
    url: '/assets/aistudio/NTU_08975a99.pdf',
    updated: 'Dilampirkan 20 Des 2026',
    accessed: RESEARCH_ACCESS_DATE,
    scope: 'Mekanisme 2 portal NTU (single-session & Referee Appraisal via URL email guru), kondensasi esai 250–300 kata, sintesis 3 riset (termasuk NATO), lokasi Jurong West/Tuas Mega Port & metode STAR',
  },
];

export const DISCIPLINE_MATRIX: DisciplineComparisonRow[] = [
  {
    dimension: 'Fokus Inti Rekayasa',
    mechanical: 'Sistem fisik, energi, material, fluida, desain mekanis, dan perangkat keras bergerak (mesin, robot, termal).',
    industrial: 'Optimasi sistem terintegrasi (manusia, mesin, data, modal, rantai pasok) untuk efisiensi, kualitas, dan keputusan.',
  },
  {
    dimension: 'Fondasi Matematika Utama',
    mechanical: 'Kalkulus multivariabel, persamaan diferensial parsial, aljabar linear, analisis numerik untuk fenomena kontinu.',
    industrial: 'Probabilitas & statistika lanjut, proses stokastik, riset operasi (optimasi linear/non-linear/integer), teori antrean.',
  },
  {
    dimension: 'Komputasi & Perangkat Lunak',
    mechanical: 'CAD/CAM (SolidWorks, CATIA), simulasi elemen hingga (FEA), CFD (ANSYS), MATLAB/Simulink, kontrol embedded.',
    industrial: 'Python, SQL, R, solver optimasi (Gurobi/CPLEX), simulasi diskrit (AnyLogic/Arena), analitik data & ML terapan.',
  },
  {
    dimension: 'Mata Kuliah Khas Inti',
    mechanical: 'Mekanika Teknik, Termodinamika, Mekanika Fluida, Ilmu Material, Perpindahan Panas, Mekatronika, Robotika.',
    industrial: 'Riset Operasi, Supply Chain Management, Sistem Produksi, Ergonomi/Human Factors, Decision Science, Simulasi Sistem.',
  },
  {
    dimension: 'Sektor Karier Utama',
    mechanical: 'Otomotif, semikonduktor (hardware/peralatan), dirgantara, energi & HVAC, otomasi pabrik, desain produk.',
    industrial: 'Logistik & rantai pasok global, manufaktur presisi, e-commerce ops, konsultansi manajemen/analitik, fin-tech ops, semikonduktor fab ops.',
  },
  {
    dimension: 'Kecocokan Jangka Panjang (Lulusan Langsung Kerja)',
    mechanical: 'Sangat kuat di negara manufaktur berat (Jepang, Jerman, Korea) dengan syarat penguasaan alat fisik & bahasa lokal pabrik.',
    industrial: 'Sangat kuat di hub regional (Singapura, Taiwan, Korea) dan lintas sektor jasa-manufaktur karena orientasi data & operasi.',
  },
];

export const COUNTRIES: CountryProfile[] = [
  {
    id: 'sg',
    name: 'Singapura',
    region: 'Asia Tenggara',
    currency: 'SGD',
    fxToIdr: FX_RATES.SGD.rate,
    flagCode: 'SG',
    headline: 'Hub rekayasa berbahasa Inggris dengan kompatibilitas ISE tertinggi dan aturan EP ketat 2027',
    educationEcosystem: 'Dua universitas riset otonom kelas dunia (NUS & NTU) dengan struktur 4 tahun Direct Honours, kurikulum modular, dan keterlibatan industri multinasional yang sangat rapat.',
    keyUniversities: ['National University of Singapore (NUS)', 'Nanyang Technological University (NTU)'],
    recommendedPrograms: ['NUS BEng (Industrial & Systems Engineering) — EAB/Washington Accord', 'NTU BEng (Mechanical Engineering) + Systems Engineering Specialisation'],
    teachingLanguage: '100% Bahasa Inggris (IELTS 6.5 / TOEFL iBT 90–92 untuk SMA RI).',
    jobLanguage: 'Bahasa Inggris dominan di MNC/tech/konsultansi; Mandarin menjadi nilai tambah di sebagian sektor lokal.',
    scholarshipSummary: 'NUS S&T Undergraduate Scholarship, NUS/NTU ASEAN Undergraduate Scholarship, Nanyang Global Scholarship. Semua mewajibkan MOE Tuition Grant (ikatan kerja 3 tahun di entitas terdaftar Singapura).',
    tuitionRangeAnnual: 'S$18.050 (ASEAN + Tuition Grant 2026) | S$40.600+ (tanpa grant)',
    livingCostMonthly: 'S$900 – S$1.500 (asrama kampus + kantin/hawker); swasta jauh lebih mahal',
    partTimeRule: 'Maks. 16 jam/minggu saat semester; penuh waktu saat liburan resmi bagi mahasiswa IHL resmi.',
    postStudyPermit: 'LTVP (Long-Term Visit Pass) pencari kerja 1 tahun non-renewable bagi lulusan IHL.',
    workPermitPath: 'Employment Pass (EP): gaji minimum usia ≤23 naik dari S$5.600 (2026) menjadi S$6.000/bln (efektif 1 Jan 2027) + 40 poin COMPASS. S Pass tersedia sebagai jalur alternatif bersubjek kuota.',
    industrialEcosystem: 'Semikonduktor (Micron, Applied Materials), logistik/maritim (PSA, DHL), konsultansi, e-commerce, aviasi & energi bersih.',
    safetyEnvironment: 'Tingkat kriminalitas sangat rendah, transportasi publik MRT/bus sangat efisien, biaya sewa privat tinggi.',
    integrationNote: 'Komunitas mahasiswa Indonesia besar; adaptasi bahasa relatif mulus dibanding Asia Timur/Eropa kontinental.',
    advantages: [
      'Satu-satunya destinasi dengan program BEng ISE murni berbahasa Inggris & berakreditasi Washington Accord.',
      'Kedekatan geografis dari Indonesia mengurangi biaya perjalanan darurat.',
      'Median gaji awal NUS ISE S$5.000/bln — tertinggi di antara opsi Asia.',
    ],
    disadvantages: [
      'Persaingan beasiswa penuh (S&T / AUS) sangat ketat bagi pelamar Ijazah SMA.',
      'Kenaikan ambang gaji EP 2027 (S$6.000) berada di atas median gaji awal lulusan teknik (S$4.500–5.000).',
      'Ikatan kerja MOE 3 tahun bukan jaminan pekerjaan otomatis.',
    ],
    scores: {
      scholarship: 6.5, financial: 8.4, academic: 9.5, curriculum: 9.6, employment: 9.0,
      immigration: 7.4, language: 9.5, industry: 9.4, safety: 9.5, mobility: 9.2,
    },
    citationIds: ['C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09', 'C10'],
  },
  {
    id: 'jp',
    name: 'Jepang',
    region: 'Asia Timur',
    currency: 'JPY',
    fxToIdr: FX_RATES.JPY.rate,
    flagCode: 'JP',
    headline: 'Beasiswa penuh tanpa ikatan dinas paling aman secara finansial, dengan kurva bahasa curam',
    educationEcosystem: 'Universitas nasional riset kuat di bidang mekanika, robotika, dan sistem manufaktur. Program S1 MEXT mencakup 1 tahun sekolah bahasa Jepang & persiapan akademik intensif.',
    keyUniversities: ['Universitas Nasional Jepang (penempatan MEXT: Univ. of Tokyo, Science Tokyo, Osaka, Tohoku, Nagoya, Kyushu)'],
    recommendedPrograms: ['IPA-A: Mechanical Engineering / Precision & Systems Engineering (BEng)'],
    teachingLanguage: 'Mayoritas Bahasa Jepang (setelah 1 tahun persiapan intensif MEXT).',
    jobLanguage: 'JLPT N2–N1 mutlak esensial untuk rekrutmen fresh graduate manufaktur & korporasi Jepang.',
    scholarshipSummary: 'MEXT Undergraduate (Gakubu) jalur Kedutaan: 100% uang kuliah + tunjangan ¥117.000/bln + tiket PP + bebas visa, TANPA ikatan dinas.',
    tuitionRangeAnnual: '¥535.800 (universitas nasional) | ¥0 bagi penerima MEXT',
    livingCostMonthly: 'Rata-rata nasional ¥105.000/bln (Tokyo ~¥130.000/bln menurut JASSO)',
    partTimeRule: 'Maks. 28 jam/minggu dengan izin Shikakugai-katsudō kyoka.',
    postStudyPermit: 'Designated Activities (Job Hunting): 6 bulan awal + 1x perpanjangan 6 bulan (maks. 1 tahun).',
    workPermitPath: 'Engineer / Specialist in Humanities / International Services (tanpa kuota nationality ketat; syarat kecocokan jurusan & gaji setara lokal).',
    industrialEcosystem: 'Otomotif (Toyota, Honda, Denso), robotika & otomasi (Fanuc, Keyence), semikonduktor equipment (Tokyo Electron), elektronik presisi.',
    safetyEnvironment: 'Sangat aman, infrastruktur publik tepat waktu, kualitas hidup tinggi di kota kampus regional.',
    integrationNote: 'Populasi menua membuka permintaan tenaga teknik asing; namun budaya kerja & komunikasi formal Jepang menuntut adaptasi serius.',
    advantages: [
      'Cakupan beasiswa penuh paling stabil (¥117.000/bln melebihi rata-rata nasional JASSO ¥105.000/bln) tanpa ikatan dinas.',
      'Keseimbangan kuat untuk bidang Teknik Mesin dan sistem manufaktur kelas dunia.',
      'Biaya kota regional jauh lebih terkendali dibanding Tokyo atau Singapura.',
    ],
    disadvantages: [
      'Menambah 1 tahun persiapan bahasa (total 5 tahun).',
      'Program S1 Teknik Industri murni lebih jarang di jalur Gakubu dibanding Teknik Mesin.',
      'Seleksi tertulis Kedutaan (Matematika, Fisika/Kimia, Inggris, Jepang) menuntut persiapan disiplin.',
    ],
    scores: {
      scholarship: 6.8, financial: 9.8, academic: 8.6, curriculum: 7.4, employment: 8.0,
      immigration: 7.8, language: 4.5, industry: 9.1, safety: 9.3, mobility: 7.8,
    },
    citationIds: ['C11', 'C12'],
  },
  {
    id: 'kr',
    name: 'Korea Selatan',
    region: 'Asia Timur',
    currency: 'KRW',
    fxToIdr: FX_RATES.KRW.rate,
    flagCode: 'KR',
    headline: 'Akses kuliah ISE berbahasa Inggris di KAIST dengan risiko celah biaya hidup kecil',
    educationEcosystem: 'KAIST merupakan institut sains & teknologi terkemuka yang memperbolehkan mahasiswa masuk tanpa jurusan tetap (undeclared) pada tahun pertama sebelum memilih ISE.',
    keyUniversities: ['KAIST (Korea Advanced Institute of Science and Technology)'],
    recommendedPrograms: ['B.S. in Industrial and Systems Engineering (College of Engineering)', 'B.S. in Mechanical Engineering'],
    teachingLanguage: 'Mayoritas Bahasa Inggris di KAIST (namun sebagian mata kuliah pilihan tetap tersedia dalam Bahasa Korea).',
    jobLanguage: 'TOPIK Level 4+ sangat krusial untuk menembus chaebol/perusahaan lokal dan mempermudah visa.',
    scholarshipSummary: 'KAIST International Undergraduate Scholarship (otomatis dipertimbangkan saat daftar): 100% uang kuliah 8 semester + KRW 350.000/bln + asuransi kesehatan nasional (wajib IPK ≥2,7/4,3).',
    tuitionRangeAnnual: 'KRW ~6.800.000–8.000.000 | KRW 0 bagi penerima beasiswa KAIST',
    livingCostMonthly: 'Daejeon hemat KRW 550.000–750.000/bln (asrama KRW 94k–140k/bln + makan kantin KRW 3k–7k/kali)',
    partTimeRule: 'Diizinkan terbatas di bawah visa D-2 (aturan jam berdasarkan IPK & TOPIK; asisten lab/TA kampus lebih umum).',
    postStudyPermit: 'D-10-1 Job Seeker Visa (perpanjangan 6 bln, hingga 2–3 tahun; lulusan TOPIK 4+ bebas tabel poin).',
    workPermitPath: 'E-7-1 Professional Work Visa (atau jalur khusus high-tech D-10-T / E-7-T untuk bidang semikonduktor, baterai, robotika).',
    industrialEcosystem: 'Semikonduktor (Samsung, SK hynix), otomotif & baterai (Hyundai, LG Energy Solution), AI & platform digital (Naver, Coupang).',
    safetyEnvironment: 'Sangat aman, biaya Daejeon jauh lebih bersahabat daripada Seoul, konektivitas KTX cepat.',
    integrationNote: 'Tekanan akademik di KAIST terkenal tinggi; syarat mempertahankan IPK 2,7/4,3 wajib dikelola sejak semester awal.',
    advantages: [
      'Akses program ISE sangat kuat (OR, AI, Data, Sistem Produksi) dengan pengantar Inggris.',
      'Beasiswa kuliah otomatis untuk mahasiswa internasional yang diterima tanpa formulir terpisah.',
      'Jalur D-10 yang cukup panjang (hingga 2–3 tahun) untuk mencari kerja atau magang berbayar.',
    ],
    disadvantages: [
      'Tunjangan KRW 350.000/bln (~Rp 4,8 jt) tidak menutup 100% biaya makan, buku, dan tiket pulang-pergi.',
      'Ketergantungan tinggi pada penguasaan bahasa Korea (TOPIK 4+) saat melamar kerja.',
      'Risiko kehilangan beasiswa jika IPK jatuh di bawah 2,7/4,3.',
    ],
    scores: {
      scholarship: 6.2, financial: 6.8, academic: 9.2, curriculum: 9.2, employment: 7.3,
      immigration: 7.5, language: 6.2, industry: 8.8, safety: 8.9, mobility: 8.1,
    },
    citationIds: ['C13', 'C14', 'C15'],
  },
  {
    id: 'tw',
    name: 'Taiwan',
    region: 'Asia Timur',
    currency: 'TWD',
    fxToIdr: FX_RATES.TWD.rate,
    flagCode: 'TW',
    headline: 'Kebijakan kerja pasca-lulus paling terbuka di Asia (1+1 tahun open work) dengan kendala bahasa Mandarin',
    educationEcosystem: 'Universitas negeri terkemuka seperti NCKU memiliki hubungan erat dengan rantai pasok elektronik & semikonduktor Taiwan selatan (Tainan Science Park).',
    keyUniversities: ['National Cheng Kung University (NCKU)', 'National Tsing Hua University (NTHU)', 'National Yang Ming Chiao Tung University (NYCU)'],
    recommendedPrograms: ['NCKU B.S. in Industrial and Information Management (College of Management)'],
    teachingLanguage: 'Mayoritas Bahasa Mandarin dengan buku teks Bahasa Inggris (NCKU mensyaratkan kesiapan dwibahasa / TOCFL).',
    jobLanguage: 'Bahasa Mandarin (TOCFL B1–B2) sangat penting di hampir seluruh posisi teknik industri & manufaktur.',
    scholarshipSummary: 'Taiwan MOE Scholarship: subsidi kuliah s.d. NT$40.000/sem + tunjangan hidup NT$15.000/bln (maks. 4 thn). Tidak bisa digabung dengan beasiswa penuh universitas.',
    tuitionRangeAnnual: 'NT$91.702/thn (~NT$45.851/sem di NCKU Management)',
    livingCostMonthly: 'Tainan NT$8.400 – NT$16.000/bln + asrama NT$6.700 – NT$16.000/sem',
    partTimeRule: 'Maks. 20 jam/minggu saat semester (tanpa batas jam saat liburan) dengan Work Permit resmi WDA.',
    postStudyPermit: 'Perpanjangan ARC 1+1 tahun (maks. 2 tahun) dengan HAK KERJA TERBUKA tanpa izin kerja terpisah.',
    workPermitPath: 'Sistem 70 Poin Kementerian Tenaga Kerja (S1=10 poin, gaji NT$47.971+=40 poin, plus poin bahasa & magang). Tahun studi ikut mengurangi masa tunggu APRC.',
    industrialEcosystem: 'Semikonduktor dunia (TSMC, ASE, UMC), ICT & manufaktur pintar (Foxconn, Delta Electronics).',
    safetyEnvironment: 'Sangat aman, biaya hidup Tainan relatif rendah, komunitas diaspora & mahasiswa Indonesia sangat besar.',
    integrationNote: 'Perlu memperhatikan risiko geopolitik jangka panjang dan perbedaan standar gaji awal dibanding Singapura.',
    advantages: [
      'Jalur ARC 1+1 tahun dengan hak kerja terbuka sangat ramah bagi lulusan baru.',
      'Biaya hidup Tainan terjangkau dan banyak peluang kerja sama kampus dengan industri teknologi.',
      'Komunitas pelajar Indonesia solid sehingga memudahkan adaptasi sosial.',
    ],
    disadvantages: [
      'Pengajaran S1 IIM NCKU didominasi Bahasa Mandarin (beban belajar dwibahasa berat untuk pemula).',
      'Ada celah uang kuliah ~NT$11.702/thn antara subsidi MOE (NT$40k/sem) dan tagihan NCKU (NT$45,85k/sem).',
      'Standar gaji lulusan baru lebih rendah dibanding Singapura, Jerman, atau Jepang.',
    ],
    scores: {
      scholarship: 6.4, financial: 7.4, academic: 7.8, curriculum: 8.3, employment: 7.5,
      immigration: 8.8, language: 4.8, industry: 8.5, safety: 8.8, mobility: 7.2,
    },
    citationIds: ['C16', 'C17'],
  },
  {
    id: 'de',
    name: 'Jerman',
    region: 'Eropa Barat',
    currency: 'EUR',
    fxToIdr: FX_RATES.EUR.rate,
    flagCode: 'DE',
    headline: 'Jalur imigrasi & industri terbaik di Eropa, namun gagal kendala finansial S1 bagi SMA RI',
    educationEcosystem: 'Universitas teknik unggul (TU9 seperti KIT) terkenal dengan standar akademik ketat. Namun ijazah SMA RI tidak setara Abitur sehingga wajib 1 tahun Studienkolleg + FSP.',
    keyUniversities: ['Karlsruhe Institute of Technology (KIT)', 'RWTH Aachen', 'TU Munich'],
    recommendedPrograms: ['B.Sc. Wirtschaftsingenieurwesen (Bahasa Jerman)', 'B.Sc. Maschinenbau (Bahasa Jerman)'],
    teachingLanguage: 'Hampir seluruh program S1 negeri diajarkan dalam Bahasa Jerman (wajib sertifikat C1: DSH-2 / TestDaF 4x4).',
    jobLanguage: 'Bahasa Jerman C1 umumnya menjadi prasyarat mutlak untuk posisi insinyur lapangan & lulusan S1.',
    scholarshipSummary: 'Beasiswa penuh S1 dari DAAD untuk lulusan baru SMA hampir tidak tersedia. Negara bagian Baden-Württemberg (KIT) juga memungut €1.500/semester untuk non-EU.',
    tuitionRangeAnnual: '€3.000/thn di KIT (non-EU) + biaya admin €350+ | Beberapa negara bagian lain ~€0 kuliah',
    livingCostMonthly: '€992/bln menurut patokan wajib Blocked Account (Sperrkonto €11.904/thn ≈ Rp 234 jt/thn)',
    partTimeRule: '140 hari penuh atau 280 setengah hari per tahun kalender (atau maks. 20 jam/minggu).',
    postStudyPermit: 'Izin tinggal cari kerja 18 bulan (§20) dengan hak kerja penuh tanpa batasan jam.',
    workPermitPath: 'EU Blue Card 2026: ambang gaji lulusan baru/shortage €45.934,20/thn. Izin tinggal permanen cepat: 21 bulan (B1) atau 27 bulan (A1).',
    industrialEcosystem: 'Otomotif (Mercedes-Benz, BMW, Bosch), mesin industri (Siemens, Trumpf), logistik & manufaktur Eropa.',
    safetyEnvironment: 'Keamanan publik baik, hak pekerja sangat terlindungi, birokrasi Ausländerbehörde kerap lambat.',
    integrationNote: 'Jauh lebih rasional dijadikan target S2 (Master) berbahasa Inggris dengan beasiswa DAAD/self-saved setelah S1.',
    advantages: [
      'Jalur izin kerja & permanent residency (EU Blue Card -> 21 bulan) terkuat di seluruh daftar.',
      'Reputasi teknik mesin & Wirtschaftsingenieurwesen kelas dunia dengan hak kerja mahasiswa fleksibel.',
    ],
    disadvantages: [
      'GAGAL kendala finansial keras: wajib deposit Sperrkonto €11.904/thn + €3.000/thn tuition KIT tanpa beasiswa penuh S1.',
      'Wajib 1 tahun Studienkolleg + Bahasa Jerman C1 sebelum memulai perkuliahan.',
      'Tingkat drop-out tahap awal program teknik TU9 terkenal tinggi.',
    ],
    scores: {
      scholarship: 1.5, financial: 2.2, academic: 8.8, curriculum: 8.6, employment: 8.6,
      immigration: 9.4, language: 3.5, industry: 9.2, safety: 8.7, mobility: 9.3,
    },
    citationIds: ['C18', 'C19'],
  },
  {
    id: 'hu',
    name: 'Hungaria',
    region: 'Eropa Tengah',
    currency: 'HUF',
    fxToIdr: FX_RATES.HUF.rate,
    flagCode: 'HU',
    headline: 'Pintu masuk S1 teknik berbahasa Inggris di Uni Eropa dengan celah tunjangan biaya hidup nyata',
    educationEcosystem: 'BME Budapest merupakan salah satu universitas teknik tertua dan tersohor di Eropa Tengah, menawarkan jalur S1 berbahasa Inggris dengan kuota bilateral Indonesia (~110 beasiswa/tahun via Kemdiktisaintek).',
    keyUniversities: ['Budapest University of Technology and Economics (BME)'],
    recommendedPrograms: ['B.Sc. Mechanical Engineering (7 sem, Inggris)', 'B.Sc. Engineering Management (7 sem, Inggris)'],
    teachingLanguage: '100% Bahasa Inggris (IELTS 5.0–5.5 / TOEFL iBT 72 + ujian masuk Matematika/Fisika).',
    jobLanguage: 'Bahasa Inggris cukup di pusat jasa global (SSC/MNC) Budapest; Bahasa Hungaria membantu di pabrik lokal.',
    scholarshipSummary: 'Stipendium Hungaricum: 100% uang kuliah + tunjangan HUF 43.700/bln + asrama gratis (kapasitas terbatas) ATAU bantuan sewa HUF 40.000/bln + asuransi kesehatan.',
    tuitionRangeAnnual: '€6.400–7.000/thn (referensi mandiri) | €0 bagi penerima Stipendium Hungaricum',
    livingCostMonthly: 'Realistis Budapest hemat €500–700/bln (asrama terbatas €70–100; kamar sewa bersama €250–450)',
    partTimeRule: 'Maks. 30 jam/minggu saat semester; penuh waktu maks. 90 hari di luar masa kuliah.',
    postStudyPermit: 'Job-Seeking Residence Permit maks. 9 bulan (TIDAK dapat diperpanjang).',
    workPermitPath: 'Employment Permit / Hungarian Card (pekerja terampil) / EU Blue Card melalui sponsor perusahaan.',
    industrialEcosystem: 'Pusat manufaktur otomotif/EV Eropa Timur (Audi, Mercedes-Benz, Suzuki, CATL, Bosch) dan shared-service centers MNC.',
    safetyEnvironment: 'Budapest cukup aman dengan transportasi publik murah (pas bulanan mahasiswa ~HUF 3.450 ≈ €9).',
    integrationNote: 'Tunjangan Stipendium (total HUF 43.700–83.700/bln ≈ €110–210) jauh di bawah biaya hidup aktual €500–700/bln.',
    advantages: [
      'Ujian bahasa Inggris lebih terjangkau & program S1 sepenuhnya berbahasa Inggris.',
      'Kuota bilateral resmi Indonesia melalui Kemdiktisaintek (~110 kuota STEM-heavy).',
      'Gerbang akademik Uni Eropa dengan biaya kuliah nol bagi penerima beasiswa.',
    ],
    disadvantages: [
      'Celah biaya hidup bulanan sangat besar jika tidak mendapat asrama gratis atau dukungan dana tambahan.',
      'Izin cari kerja hanya 9 bulan dan tidak bisa diperpanjang.',
      'Standar gaji awal teknik di Hungaria lebih rendah dibanding Jerman/Singapura.',
    ],
    scores: {
      scholarship: 7.4, financial: 5.5, academic: 7.6, curriculum: 7.8, employment: 6.2,
      immigration: 6.0, language: 8.2, industry: 7.1, safety: 7.9, mobility: 7.6,
    },
    citationIds: ['C20', 'C21', 'C22'],
  },
];

export const SCHOLARSHIPS: ScholarshipItem[] = [
  {
    id: 'nus-st',
    name: 'NUS Science & Technology Undergraduate Scholarship',
    provider: 'NUS',
    country: 'Singapura',
    type: 'Universitas',
    tuitionPct: 100,
    livingCoveragePct: 95,
    housingCoveragePct: 95,
    travelCoverage: 'Tiket masuk & pulang kelulusan',
    insuranceCoverage: 'Standar layanan kesehatan kampus',
    bond: 'Wajib MOE Tuition Grant (3 tahun kerja di SG)',
    gpaRenewal: 'IPK minimal ≥ 3.5/5.0 & perilaku baik',
    competitiveness: 'Sangat Tinggi',
    status: 'Target Utama',
    benefitSummary: '100% kuliah tersubsidi + S$6.000/thn + asrama double-room termurah + laptop S$1.750 + settling-in S$200.',
    terminationRisk: 'Pemutusan beasiswa & kewajiban membayar penuh uang kuliah tersisa atau pelanggaran bond MOE.',
    citationId: 'C01',
  },
  {
    id: 'nus-aus',
    name: 'NUS ASEAN Undergraduate Scholarship (AUS)',
    provider: 'NUS',
    country: 'Singapura',
    type: 'Universitas',
    tuitionPct: 100,
    livingCoveragePct: 90,
    housingCoveragePct: 70,
    travelCoverage: 'Overseas programme allowance s.d. S$5.000',
    insuranceCoverage: 'Standar kampus',
    bond: 'Wajib MOE Tuition Grant (3 tahun kerja di SG)',
    gpaRenewal: 'IPK minimal ≥ 3.5/5.0',
    competitiveness: 'Sangat Tinggi',
    status: 'Target Utama',
    benefitSummary: '100% kuliah tersubsidi + S$5.800/thn + asrama S$3.000/thn + laptop S$1.750.',
    terminationRisk: 'Batas asrama S$3.000 dapat menimbulkan selisih sewa Rp 20–30 jt/thn tergantung tipe kamar.',
    citationId: 'C02',
  },
  {
    id: 'ntu-aus',
    name: 'NTU ASEAN Undergraduate Scholarship (AUS)',
    provider: 'NTU',
    country: 'Singapura',
    type: 'Universitas',
    tuitionPct: 100,
    livingCoveragePct: 90,
    housingCoveragePct: 75,
    travelCoverage: 'Tidak termasuk tiket awal reguler',
    insuranceCoverage: 'Standar kampus',
    bond: 'Wajib MOE Tuition Grant (3 tahun kerja di SG)',
    gpaRenewal: 'IPK minimal ≥ 3.5/5.0',
    competitiveness: 'Sangat Tinggi',
    status: 'Target Sekunder',
    benefitSummary: '100% kuliah tersubsidi + S$5.800/thn + asrama S$3.000/thn + laptop S$1.750.',
    terminationRisk: 'Selisih asrama & tidak ada tiket PP; program di NTU bukan BEng ISE murni.',
    citationId: 'C07',
  },
  {
    id: 'ntu-ngs',
    name: 'NTU Nanyang Global Scholarship',
    provider: 'NTU',
    country: 'Singapura',
    type: 'Universitas',
    tuitionPct: 100,
    livingCoveragePct: 98,
    housingCoveragePct: 55,
    travelCoverage: 'Travel grant s.d. S$8.000 (program luar negeri)',
    insuranceCoverage: 'Standar kampus',
    bond: 'Wajib MOE Tuition Grant (3 tahun kerja di SG)',
    gpaRenewal: 'IPK minimal ≥ 3.5/5.0',
    competitiveness: 'Sangat Tinggi',
    status: 'Target Sekunder',
    benefitSummary: '100% kuliah tersubsidi + S$6.500/thn + asrama s.d. S$2.000/thn + laptop S$2.000.',
    terminationRisk: 'Sangat selektif secara global; perlu tambahan biaya bila sewa asrama > S$2.000/thn.',
    citationId: 'C07',
  },
  {
    id: 'mext-ug',
    name: 'MEXT Undergraduate (Gakubu) — Embassy Track',
    provider: 'Pemerintah Jepang',
    country: 'Jepang',
    type: 'Pemerintah',
    tuitionPct: 100,
    livingCoveragePct: 100,
    housingCoveragePct: 100,
    travelCoverage: 'Tiket PP ekonomi penuh (datang & pulang)',
    insuranceCoverage: 'Bebas biaya visa; NHI dibayar mandiri (~¥1.500–2.500/bln)',
    bond: 'TIDAK ADA ikatan dinas',
    gpaRenewal: 'Evaluasi tahunan kehadiran & progres akademik',
    competitiveness: 'Sangat Tinggi',
    status: 'Target Utama',
    benefitSummary: '100% ujian, daftar & kuliah + ¥117.000/bln (+¥2k–3k regional) selama 5 tahun termasuk 1 thn bahasa.',
    terminationRisk: 'Gagal naik kelas, absensi berkepanjangan, atau pelanggaran disiplin menghentikan tunjangan.',
    citationId: 'C11',
  },
  {
    id: 'kaist-intl',
    name: 'KAIST International Undergraduate Scholarship',
    provider: 'KAIST',
    country: 'Korea Selatan',
    type: 'Universitas',
    tuitionPct: 100,
    livingCoveragePct: 60,
    housingCoveragePct: 80,
    travelCoverage: 'Tidak termasuk',
    insuranceCoverage: 'Asuransi Kesehatan Nasional Korea termasuk',
    bond: 'TIDAK ADA ikatan dinas',
    gpaRenewal: 'IPK minimal ≥ 2.7/4.3 (setelah tahun pertama)',
    competitiveness: 'Tinggi',
    status: 'Alternatif Bersyarat',
    benefitSummary: '100% kuliah 8 semester + KRW 350.000/bln + asuransi kesehatan nasional.',
    terminationRisk: 'Celah biaya hidup riil (~Rp 30–48 jt/thn) jika tidak ditunjang gaji lab/asisten atau tabungan.',
    citationId: 'C13',
  },
  {
    id: 'tw-moe',
    name: 'Taiwan MOE Scholarship',
    provider: 'MOE Taiwan',
    country: 'Taiwan',
    type: 'Pemerintah',
    tuitionPct: 87,
    livingCoveragePct: 85,
    housingCoveragePct: 60,
    travelCoverage: 'Tidak termasuk',
    insuranceCoverage: 'NHI dibayar mandiri setelah 6 bulan',
    bond: 'TIDAK ADA ikatan dinas',
    gpaRenewal: 'Rata-rata nilai semester sesuai batas kampus/MOE',
    competitiveness: 'Menengah-Tinggi',
    status: 'Alternatif Bersyarat',
    benefitSummary: 'Subsidi kuliah s.d. NT$40.000/sem + tunjangan NT$15.000/bln selama maks. 4 tahun.',
    terminationRisk: 'Selisih tuition NCKU ~NT$11.702/thn + risiko beban bahasa Mandarin menurunkan IPK.',
    citationId: 'C16',
  },
  {
    id: 'hu-sh',
    name: 'Stipendium Hungaricum',
    provider: 'Tempus / Kemdiktisaintek',
    country: 'Hungaria',
    type: 'Pemerintah',
    tuitionPct: 100,
    livingCoveragePct: 35,
    housingCoveragePct: 45,
    travelCoverage: 'Tidak termasuk',
    insuranceCoverage: 'Layanan kesehatan nasional + HUF 65.000/thn tambahan',
    bond: 'Ketentuan partner pengirim (cek pedoman Kemdiktisaintek)',
    gpaRenewal: 'Kredit minimum per tahun (aturan kontrak SH)',
    competitiveness: 'Menengah-Tinggi',
    status: 'Alternatif Bersyarat',
    benefitSummary: '100% kuliah + HUF 43.700/bln + dorm gratis (terbatas) ATAU HUF 40.000/bln bantuan sewa.',
    terminationRisk: 'Celah biaya hidup Budapest aktual €300–500/bln (Rp 70–115 jt/thn) jika tanpa dorm & dana keluarga.',
    citationId: 'C20',
  },
  {
    id: 'de-daad',
    name: 'DAAD Undergraduate Funding (SMA RI)',
    provider: 'DAAD',
    country: 'Jerman',
    type: 'Pemerintah',
    tuitionPct: 0,
    livingCoveragePct: 0,
    housingCoveragePct: 0,
    travelCoverage: 'Tidak tersedia untuk S1 murni SMA RI',
    insuranceCoverage: 'Mandiri (~€120–140/bln)',
    bond: 'Tidak berlaku',
    gpaRenewal: 'Tidak berlaku',
    competitiveness: 'Tidak Tersedia (S1)',
    status: 'Tidak Layak Mandiri',
    benefitSummary: 'DAAD umumnya fokus pada S2/S3/riset; hampir tidak ada skema penuh S1 langsung bagi lulusan SMA.',
    terminationRisk: 'Gagal memenuhi syarat Sperrkonto €11.904/thn tanpa sponsor eksternal penuh.',
    citationId: 'C19',
  },
  {
    id: 'id-bim',
    name: 'Beasiswa Indonesia Maju (BIM) Bergelar S1',
    provider: 'Kemdiktisaintek RI',
    country: 'Multi-negara',
    type: 'Pemerintah',
    tuitionPct: 100,
    livingCoveragePct: 100,
    housingCoveragePct: 100,
    travelCoverage: 'Tiket PP & visa penuh',
    insuranceCoverage: 'Asuransi kesehatan termasuk',
    bond: 'WAJIB KEMBALI ke Indonesia pasca-lulus (konflik tujuan kerja luar negeri)',
    gpaRenewal: 'Ketentuan kontrak resmi BIM',
    competitiveness: 'Sangat Tinggi',
    status: 'Konflik Tujuan (Wajib Pulang)',
    benefitSummary: '100% uang kuliah, biaya hidup, visa, & tiket untuk WNI berprestasi tinggi.',
    terminationRisk: 'Bekerja langsung di luar negeri setelah lulus melanggar kontrak wajib kembali dan berisiko sanksi pengembalian dana.',
    citationId: 'P01',
  },
  {
    id: 'id-garuda',
    name: 'Beasiswa Garuda S1',
    provider: 'Kemenkeu / LPDP / Kemendiktisaintek',
    country: 'Multi-negara',
    type: 'Pemerintah',
    tuitionPct: 100,
    livingCoveragePct: 100,
    housingCoveragePct: 100,
    travelCoverage: 'Tiket PP & asuransi termasuk',
    insuranceCoverage: 'Termasuk penuh',
    bond: 'WAJIB KEMBALI ke Indonesia pasca-lulus (konflik tujuan kerja luar negeri)',
    gpaRenewal: 'Ketentuan kontrak resmi LPDP/Garuda',
    competitiveness: 'Sangat Tinggi',
    status: 'Konflik Tujuan (Wajib Pulang)',
    benefitSummary: '100% biaya kuliah, tunjangan hidup, & asuransi untuk studi S1 luar negeri.',
    terminationRisk: 'Klausul wajib pulang bertentangan secara hukum dengan target langsung bekerja di negara tujuan.',
    citationId: 'P01',
  },
];

export const STUDENT_PROFILE_AUDIT = {
  verificationStatus: 'Sebagian Terverifikasi (berdasarkan NUS.pdf & NTU.pdf; rapor resmi legalisir & sertifikat IELTS belum diunggah)',
  informaticsScore: 'Konsisten > 95',
  mathScienceScore: 'Rentang 89–95 (target dorongan semester akhir: 93–96)',
  ieltsTargetCompetitive: 'Overall ≥ 7.5 (Writing ≥ 7.0, Speaking ≥ 7.0) untuk bersaing beasiswa NUS/NTU; minimum masuk 6.5',
  uvp: 'Computational Operations Research / Quantitative Systems Modeler — menggabungkan komputasi (Informatika >95) dan matematika murni untuk optimasi sistem, pemrograman kombinatorial, & simulasi Monte Carlo.',
  researchPortfolios: [
    {
      title: 'Eco-Paving Block Poliolefin (HDPE/PP)',
      reframing: 'Optimasi komposit termoplastik tanpa semen (cement-free binding), rasio densitas & batas beban tutup botol PET vs. efisiensi logistik bahan baku manufaktur.',
    },
    {
      title: 'Dinamika Live Commerce & Lonjakan Permintaan',
      reframing: 'Pemodelan stokastik berbasis data pasar e-commerce Indonesia 2024 (Rp 487,01 T; tumbuh 7,33%): dampak social proof, kelangkaan, & FOMO terhadap demand spikes dan bullwhip effect.',
    },
    {
      title: 'Resiliensi Rantai Pasok Geopolitik (Studi Kasus NATO)',
      reframing: 'Pemodelan propagasi guncangan (shock propagation) pada jaringan logistik skala besar sebagai pembanding resiliensi rantai pasok global.',
    },
  ],
  nusPlaybook: [
    '5 esai singkat Aptitude-Based Admissions (ABA): wajib membingkai riset sebagai pemodelan matematis, variabel keputusan, & system constraints — bukan aktivisme lingkungan deskriptif.',
    'Centang opsi ASEAN Undergraduate Scholarship (AUS), Science & Technology (S&T), dan MOE Tuition Grant secara akurat pada portal admisi utama.',
    '4 kategori panel wawancara: Visi Disiplin (ISE vs CS/ME), Validasi Metodologi Riset, Komitmen Ikatan Dinas MOE (3 thn S1), serta Adaptabilitas Budaya & Resiliensi.',
  ],
  ntuPlaybook: [
    'Peringatan prosedural 2 portal: formulir admisi utama bersifat single-session (tanpa save & return later); portal beasiswa dibuka terpisah memakai Application Number aktif.',
    'Kawal ketat Referee Appraisal online yang dikirim otomatis ke email guru (cek folder spam & konfirmasi selesai sebelum tenggat; catatan: klaim tenggat 15 Okt–15 Des di P03 wajib dicek ulang terhadap portal resmi).',
    'Esai beasiswa 250–300 kata: kondensasikan 3 riset ke satu payung "Complex Systems Modeling & Stochastic Optimization" + gunakan metode STAR saat wawancara.',
  ],
  accreditationCodes: [
    { country: 'Singapura', body: 'IES (Washington Accord)' },
    { country: 'Jepang', body: 'JABEE (Washington Accord)' },
    { country: 'Korea Selatan', body: 'ABEEK (Washington Accord)' },
    { country: 'Taiwan', body: 'IEET (Washington Accord)' },
    { country: 'Jerman', body: 'ASIIN / EUR-ACE' },
    { country: 'Hungaria', body: 'MAB / EUR-ACE' },
  ],
};

export const PROGRAM_EVALUATIONS: ProgramEvaluationInput[] = [
  {
    id: 'nus-ise',
    university: 'NUS',
    program: 'B.Eng. Industrial & Systems Engineering',
    country: 'Singapura',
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
    fxToIdr: FX_RATES.SGD.rate,
    annualTuitionLocal: 18050,
    annualLivingLocal: 6000,
    annualHousingLocal: 4500,
    annualInsuranceAndVisaLocal: 550,
    annualTravelAndMiscLocal: 750,
    scholarshipTuitionCoverageRatio: 1,
    scholarshipStipendAnnualLocal: 6000,
    scholarshipHousingAnnualLocal: 4500,
    scholarshipTravelOneOffLocal: 1950, // laptop 1750 + settling 200
    hasHardFinancialPassUnderFullAward: true,
    hardConstraintNote: 'Lulus bila meraih S&T (celah operasional ~Rp 11,5 jt/thn, di bawah batas darurat Rp 20 jt).',
    unresolvedNote: 'Jadwal & kuota siklus 2028; dampak kenaikan EP S$6.000 (2027) terhadap serapan fresh grad.',
    mainDownside: 'Kompetisi beasiswa ekstrem & ikatan kerja MOE 3 tahun tanpa jaminan penempatan kerja.',
  },
  {
    id: 'jp-mext',
    university: 'Jepang (MEXT)',
    program: 'Gakubu IPA-A (Mechanical / Systems Eng.)',
    country: 'Jepang',
    scholarshipName: 'MEXT Undergraduate (Gakubu)',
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
    fxToIdr: FX_RATES.JPY.rate,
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
    hardConstraintNote: 'Lulus kuat — tunjangan ¥117.000/bln melampaui rata-rata nasional JASSO ¥105.000/bln tanpa bond.',
    unresolvedNote: 'Penempatan universitas akhir ditentukan MEXT; tidak semua kampus nasional punya jurusan IE murni.',
    mainDownside: 'Durasi 5 tahun (+1 thn bahasa) & kewajiban fasih bahasa Jepang untuk kuliah maupun karier.',
  },
  {
    id: 'ntu-me',
    university: 'NTU',
    program: 'B.Eng. Mechanical Eng. (Systems Spec.)',
    country: 'Singapura',
    scholarshipName: 'ASEAN Undergraduate Scholarship',
    confidence: 'Tinggi',
    scores: {
      scholarshipFeasibility: 6.5,
      financialSustainability: 8.1,
      academicCompatibility: 7.9,
      employmentPathway: 8.6,
      immigrationAuthorization: 7.4,
      industrialExposure: 9.0,
      languageAccessibility: 9.5,
      safetyQualityOfLife: 9.4,
    },
    currency: 'SGD',
    fxToIdr: FX_RATES.SGD.rate,
    annualTuitionLocal: 18050,
    annualLivingLocal: 6000,
    annualHousingLocal: 4200,
    annualInsuranceAndVisaLocal: 550,
    annualTravelAndMiscLocal: 800,
    scholarshipTuitionCoverageRatio: 1,
    scholarshipStipendAnnualLocal: 5800,
    scholarshipHousingAnnualLocal: 3000,
    scholarshipTravelOneOffLocal: 1750,
    hasHardFinancialPassUnderFullAward: false,
    hardConstraintNote: 'Ketat — selisih asrama S$1.200 + hidup/tiket menimbulkan celah ~Rp 32 jt/thn (sedikit di atas Rp 20 jt).',
    unresolvedNote: 'Struktur MPE spesialisasi Systems 2028; median gaji NTU ME S$4.500 vs EP floor S$6.000 (2027).',
    mainDownside: 'Bukan BEng ISE mandiri (IEM di NTU adalah Information Engineering & Media).',
  },
  {
    id: 'kr-kaist',
    university: 'KAIST',
    program: 'B.S. Industrial & Systems Engineering',
    country: 'Korea Selatan',
    scholarshipName: 'KAIST International Scholarship',
    confidence: 'Sedang',
    scores: {
      scholarshipFeasibility: 6.2,
      financialSustainability: 6.5,
      academicCompatibility: 9.2,
      employmentPathway: 7.3,
      immigrationAuthorization: 7.5,
      industrialExposure: 8.6,
      languageAccessibility: 6.2,
      safetyQualityOfLife: 8.9,
    },
    currency: 'KRW',
    fxToIdr: FX_RATES.KRW.rate,
    annualTuitionLocal: 7200000,
    annualLivingLocal: 5400000, // ~KRW 450k/bln food + personal
    annualHousingLocal: 1560000, // ~KRW 130k/bln shared dorm
    annualInsuranceAndVisaLocal: 480000,
    annualTravelAndMiscLocal: 900000,
    scholarshipTuitionCoverageRatio: 1,
    scholarshipStipendAnnualLocal: 4200000, // KRW 350k * 12
    scholarshipHousingAnnualLocal: 0,
    scholarshipTravelOneOffLocal: 0,
    hasHardFinancialPassUnderFullAward: false,
    hardConstraintNote: 'Gagal tipis kendala keras tanpa kerja lab/TA: celah riil ~Rp 50 jt/thn.',
    unresolvedNote: 'Kebijakan tunjangan makan/asrama & status kuota TOPIK 2028.',
    mainDownside: 'Tunjangan KRW 350k/bln tidak menutup penuh makan & tiket; bahasa Korea tetap penting untuk kerja.',
  },
  {
    id: 'tw-ncku',
    university: 'NCKU',
    program: 'B.S. Industrial & Information Mgmt.',
    country: 'Taiwan',
    scholarshipName: 'Taiwan MOE Scholarship',
    confidence: 'Sedang',
    scores: {
      scholarshipFeasibility: 6.4,
      financialSustainability: 6.8,
      academicCompatibility: 8.1,
      employmentPathway: 7.5,
      immigrationAuthorization: 8.8,
      industrialExposure: 8.1,
      languageAccessibility: 4.8,
      safetyQualityOfLife: 8.8,
    },
    currency: 'TWD',
    fxToIdr: FX_RATES.TWD.rate,
    annualTuitionLocal: 91702,
    annualLivingLocal: 144000, // NT$12k/mo
    annualHousingLocal: 24000, // shared dorm avg
    annualInsuranceAndVisaLocal: 10000,
    annualTravelAndMiscLocal: 22000,
    scholarshipTuitionCoverageRatio: 0.872, // 80k / 91.7k
    scholarshipStipendAnnualLocal: 180000, // NT$15k * 12
    scholarshipHousingAnnualLocal: 0,
    scholarshipTravelOneOffLocal: 0,
    hasHardFinancialPassUnderFullAward: true,
    hardConstraintNote: 'Lulus tipis bila tinggal di dorm hemat (~Rp 17,8 jt/thn celah operasional, mepet batas Rp 20 jt).',
    unresolvedNote: 'Persyaratan TOCFL tepat untuk angkatan 2028; pembaruan subsidi tuition MOE.',
    mainDownside: 'Pengajaran mayoritas Bahasa Mandarin; risiko akademik tinggi bila masuk tanpa bekal Mandarin.',
  },
  {
    id: 'hu-bme',
    university: 'BME Budapest',
    program: 'B.Sc. Engineering Management / ME',
    country: 'Hungaria',
    scholarshipName: 'Stipendium Hungaricum',
    confidence: 'Sedang',
    scores: {
      scholarshipFeasibility: 7.4,
      financialSustainability: 5.0,
      academicCompatibility: 7.8,
      employmentPathway: 6.2,
      immigrationAuthorization: 6.0,
      industrialExposure: 7.1,
      languageAccessibility: 8.2,
      safetyQualityOfLife: 7.9,
    },
    currency: 'HUF',
    fxToIdr: FX_RATES.HUF.rate,
    annualTuitionLocal: 2460000, // ~€6,400/yr reference
    annualLivingLocal: 1920000, // ~HUF 160k/mo frugal food+transport+personal
    annualHousingLocal: 1080000, // ~HUF 90k/mo shared flat fallback if no dorm
    annualInsuranceAndVisaLocal: 90000,
    annualTravelAndMiscLocal: 380000,
    scholarshipTuitionCoverageRatio: 1,
    scholarshipStipendAnnualLocal: 524400, // HUF 43,700 * 12
    scholarshipHousingAnnualLocal: 480000, // HUF 40,000 * 12
    scholarshipTravelOneOffLocal: 0,
    hasHardFinancialPassUnderFullAward: false,
    hardConstraintNote: 'Gagal kendala keras bila tanpa asrama gratis (celah riil >Rp 120 jt/thn; bahkan dengan dorm tetap ~Rp 70 jt/thn).',
    unresolvedNote: 'Kapasitas asrama BME 2028 & syarat pengembalian/kontrak sending partner Kemdiktisaintek.',
    mainDownside: 'Tunjangan bulanan HUF 43.700 (~€110) jauh tertinggal dari inflasi biaya hidup Budapest.',
  },
  {
    id: 'de-kit',
    university: 'KIT Karlsruhe',
    program: 'B.Sc. Wirtschaftsingenieurwesen',
    country: 'Jerman',
    scholarshipName: 'Tidak Ada Beasiswa Penuh S1',
    confidence: 'Tinggi',
    scores: {
      scholarshipFeasibility: 1.5,
      financialSustainability: 2.2,
      academicCompatibility: 8.6,
      employmentPathway: 8.6,
      immigrationAuthorization: 9.4,
      industrialExposure: 9.0,
      languageAccessibility: 3.5,
      safetyQualityOfLife: 8.7,
    },
    currency: 'EUR',
    fxToIdr: FX_RATES.EUR.rate,
    annualTuitionLocal: 3000,
    annualLivingLocal: 6504,
    annualHousingLocal: 5400,
    annualInsuranceAndVisaLocal: 1680,
    annualTravelAndMiscLocal: 1100,
    scholarshipTuitionCoverageRatio: 0,
    scholarshipStipendAnnualLocal: 0,
    scholarshipHousingAnnualLocal: 0,
    scholarshipTravelOneOffLocal: 0,
    hasHardFinancialPassUnderFullAward: false,
    hardConstraintNote: 'DITOLAK kendala keras: membutuhkan >Rp 340 jt/thn termasuk Sperrkonto €11.904.',
    unresolvedNote: 'Perubahan kebijakan biaya non-EU Baden-Württemberg & biaya Studienkolleg.',
    mainDownside: 'Tanpa beasiswa penuh S1, melanggar kendala finansial keluarga lebih dari 15× lipat.',
  },
];

export const RISK_REGISTER: RiskItem[] = [
  {
    id: 'R1',
    risk: 'Penolakan beasiswa penuh (diterima kuliah tapi tanpa beasiswa)',
    probability: 5,
    impact: 5,
    affected: 'NUS, NTU, KAIST, MEXT',
    mitigation: 'Bangun portofolio berlapis (MEXT + NUS + KAIST + NCKU) & tetapkan PTN top Indonesia (UI/ITB/UGM) sebagai jaring pengaman nol utang.',
  },
  {
    id: 'R2',
    risk: 'Kenaikan ambang gaji EP Singapura (S$6.000 pada 2027) melampaui tawaran fresh grad',
    probability: 4,
    impact: 4,
    affected: 'NUS, NTU (bond 3 tahun)',
    mitigation: 'Targetkan magang di MNC/tech/semikonduktor berbayar tinggi & kuasai Python/SQL/OR/ML untuk menembus persentil ke-75 gaji awal.',
  },
  {
    id: 'R3',
    risk: 'Celah biaya hidup riil melebihi tunjangan beasiswa (terutama Hungaria & Korea)',
    probability: 4,
    impact: 4,
    affected: 'BME, KAIST, NCKU',
    mitigation: 'Jangan perlakukan kerja paruh waktu sebagai dana terjamin; pastikan cadangan likuid atau targetkan asrama kampus termurah sejak awal.',
  },
  {
    id: 'R4',
    risk: 'Hambatan bahasa lokal menekan peluang kerja & integrasi akademik',
    probability: 4,
    impact: 3,
    affected: 'Jepang, Taiwan, Jerman, Korea',
    mitigation: 'Mulai belajar bahasa lokal minimal 18 bulan sebelum berangkat (target JLPT N3 / TOPIK 3–4 / TOCFL B1 sebelum lulus).',
  },
  {
    id: 'R5',
    risk: 'Skor IELTS/TOEFL sub-skor (Reading/Writing/Speaking) gagal memenuhi syarat',
    probability: 3,
    impact: 5,
    affected: 'NUS (R/W 6.5), NTU (W/S 6.5)',
    mitigation: 'Ambil simulasi diagnostik lebih awal & jadwalkan ujian resmi paling lambat 6 bulan sebelum tenggat pendaftaran.',
  },
  {
    id: 'R6',
    risk: 'IPK jatuh di bawah ambang perpanjangan beasiswa',
    probability: 2,
    impact: 5,
    affected: 'NUS/NTU (3.5/5.0), KAIST (2.7/4.3)',
    mitigation: 'Perkuat kalkulus, probabilitas, fisika dasar & Python sebelum masuk; kelola beban SKS semester 1 secara konservatif.',
  },
  {
    id: 'R7',
    risk: 'Perubahan kebijakan imigrasi & kuota visa pasca-lulus antara 2026–2032',
    probability: 3,
    impact: 3,
    affected: 'Semua destinasi',
    mitigation: 'Bangun portofolio pengalaman kerja & akreditasi global (Washington Accord) agar tetap mobile lintas negara bila aturan berubah.',
  },
  {
    id: 'R8',
    risk: 'Komplikasi hukum/finansial ikatan kerja (MOE Tuition Grant)',
    probability: 2,
    impact: 4,
    affected: 'NUS, NTU',
    mitigation: 'Pahami kontrak penjamin (2 sureties), konsekuensi gagal memenuhi bond (denda + bunga), dan syarat pengajuan penangguhan/pelepasan.',
  },
];

export const ROADMAP_2028: RoadmapMilestone[] = [
  {
    period: 'Q4 2026 – Q1 2027',
    phase: 'Fondasi Akademik & Audit Profil',
    actions: [
      'Pertahankan Informatika >95 dan dorong Matematika murni/Fisika/Kimia dari rentang 89–95 ke 93–96.',
      'Unggah/arsipkan rapor legalisir SMA & susun ringkasan teknis 1 halaman untuk 3 riset (Eco-paving HDPE/PP, Live Commerce, Rantai Pasok NATO).',
      'Ambil tes diagnostik IELTS & mulai latihan soal Matematika/Fisika MEXT Gakubu.',
    ],
    dependency: 'Transkrip semester berjalan, paspor aktif (masa berlaku ≥5 thn), dan kesepakatan guru STEM referee.',
    conditionalNote: 'Periksa pembaruan pedoman 2027/2028 pada situs resmi masing-masing.',
  },
  {
    period: 'Q2 – Q3 2027',
    phase: 'Sertifikasi Bahasa & Reframing Portofolio',
    actions: [
      'Ujian resmi IELTS Academic: target kompetitif overall ≥7.5 (Writing & Speaking ≥7.0) untuk beasiswa NUS/NTU; batas minimum keras 6.5.',
      'Reformulasi 3 portofolio riset ke kerangka systems thinking, variabel keputusan, dan simulasi stokastik (untuk esai ABA NUS 5 bagian & esai NTU 250–300 kata).',
      'Mulai dasar bahasa ketiga (Jepang N5/N4 atau Korea Hangul/TOPIK dasar) sesuai opsi prioritas.',
    ],
    dependency: 'Skor IELTS berlaku 2 tahun — ideal diambil pertengahan 2027.',
    conditionalNote: 'Jika membidik KAIST, pertimbangkan persiapan SAT (>1350) atau AP Calculus sebagai penguat kuantitatif.',
  },
  {
    period: 'Q4 2027 – Q1 2028',
    phase: 'Eksekusi Pendaftaran Beasiswa & Kampus',
    actions: [
      'Siapkan dokumen terjemahan tersumpah, konfirmasi email guru penilai (Referee Appraisal NTU wajib dipantau agar tidak masuk spam), dan selesaikan portal single-session NTU dalam satu sesi penuh.',
      'Kirim aplikasi KAIST (Early/Regular) & Stipendium Hungaricum (cek Kemdiktisaintek).',
      'Kirim aplikasi NCKU & Taiwan MOE serta NUS (centang AUS, S&T, dan MOE Tuition Grant pada portal utama).',
    ],
    dependency: 'Rapor Kelas 11 Sem 2 & Kelas 12 Sem 1 + sertifikat IELTS resmi.',
    conditionalNote: 'Catatan audit A7: dokumen NTU.pdf menyebut tenggat 15 Okt–15 Des, sedangkan pola umum internasional kerap hingga Maret — wajib verifikasi kalender resmi 2028 saat portal dibuka.',
  },
  {
    period: 'Q2 2028',
    phase: 'Wawancara, Ujian Tulis & Seleksi Akhir',
    actions: [
      'Pendaftaran & ujian tulis MEXT Gakubu Kedutaan Jepang (pola tahunan: buka April, ujian Juni–Juli).',
      'Ikuti wawancara beasiswa NUS S&T / AUS, NTU, dan seleksi internal kampus lain.',
      'Ambil jalur SNBP/SNBT PTN top Indonesia sebagai jaring pengaman wajib.',
    ],
    dependency: 'Undangan shortlist masing-masing institusi.',
    conditionalNote: 'Perhatikan jadwal bentrok antara pengumuman penerimaan NUS/NTU dan hasil akhir MEXT.',
  },
  {
    period: 'Q3 2028 (atau Apr 2029 MEXT)',
    phase: 'Keputusan Akhir, Visa & Relokasi',
    actions: [
      'Audit ulang penawaran: hanya terima jika cakupan finansial terjamin & celah biaya ≤ Rp 20 jt/thn (atau terverifikasi).',
      'Urus Student Pass / visa, pemeriksaan medis, tiket, dan asrama kampus.',
      'Siapkan cadangan darurat Rp 20 jt/thn secara terpisah (bukan dana operasional harian).',
    ],
    dependency: 'LoA final + surat resmi beasiswa (Letter of Award).',
    conditionalNote: 'Keberangkatan MEXT Gakubu umumnya dimulai April tahun berikutnya.',
  },
];

export const CONFLICT_AUDIT: ConflictAuditRow[] = [
  {
    id: 'A1',
    topic: 'Tiga dokumen awal (umum.pdf, NUS.pdf, NTU.pdf)',
    preliminaryAssumption: 'Disebut sebagai bahan riset awal siswa dalam berkas rencana proyek.',
    verifiedFinding: 'TERLAMPIR & DIAUDIT PENUH (20 Des 2026): ketiga berkas kini tersimpan sebagai sumber P01 (umum.pdf, 19 hlm), P02 (NUS.pdf, 7 hlm), dan P03 (NTU.pdf, 9 hlm). Seluruh poin strategis dan profil siswa telah disinkronkan serta diaudit silang terhadap 22 sumber resmi Tier 1 & 2.',
    status: 'Terverifikasi',
    sourceId: 'P01',
  },
  {
    id: 'A2',
    topic: 'Program Industrial & Systems Engineering (ISE) di NTU',
    preliminaryAssumption: 'NTU.pdf (P03) menargetkan "NTU Industrial & Systems Engineering" dan umum.pdf (P01) mencantumkan "B.Eng in Maritime Studies / IE Track".',
    verifiedFinding: 'KOREKSI PENTING: NTU TIDAK memiliki program S1 mandiri BEng (Industrial & Systems Engineering). Kode "IEM" adalah Information Engineering and Media (EEE), dan Maritime Studies bukan gelar BEng IE. Jalur rekayasa terdekat di NTU adalah BEng Mechanical Engineering (MAE) dengan spesialisasi Systems Engineering.',
    status: 'Dikoreksi',
    sourceId: 'C08',
  },
  {
    id: 'A3',
    topic: 'Biaya kuliah ASEAN & non-subsidi NUS/NTU (2026 Cohort)',
    preliminaryAssumption: 'umum.pdf (P01) menulis tarif penuh non-subsidi S$39.250 (NUS) / S$38.800 (NTU) & grant S$18.050 / S$17.900.',
    verifiedFinding: 'Tarif dengan MOE Tuition Grant di P01 sudah dekat dengan realitas 2026 (S$18.050/thn di KEDUA kampus; NTU 2025: S$17.950). Namun tarif penuh non-grant kini telah naik menjadi ~S$40.600+/thn.',
    status: 'Dikoreksi',
    sourceId: 'C03',
  },
  {
    id: 'A4',
    topic: 'MOE Tuition Grant vs. jaminan pekerjaan otomatis & durasi bond',
    preliminaryAssumption: 'umum.pdf (P01) mengklaim MOE Bond "menjamin penempatan kerja otomatis" (skor 10.0), dan NUS.pdf (P02) menyebut bond "3 hingga 6 tahun".',
    verifiedFinding: 'KOREKSI KRITIS: Bond S1 teknik adalah 3 tahun (bukan 6 tahun; 6 tahun umumnya kedokteran/gigi), dan merupakan kewajiban hukum bekerja di perusahaan terdaftar SG — BUKAN jaminan pekerjaan. Lulusan tetap wajib memenuhi syarat EP (S$5.600 pada 2026 → NAIK ke S$6.000 mulai 1 Jan 2027) + COMPASS 40 poin, sedangkan median gaji NUS ISE S$5.000 dan NTU ME S$4.500.',
    status: 'Dikoreksi',
    sourceId: 'C09',
  },
  {
    id: 'A5',
    topic: 'Jerman "kuliah gratis" & Carl Benz School (KIT)',
    preliminaryAssumption: 'umum.pdf (P01) menyebut Carl Benz School berbahasa Inggris (€18.402–23.560/thn) dan menyarankan Blocked Account €11.904 ditutup melalui kerja paruh waktu.',
    verifiedFinding: 'GAGAL KENDALA KERAS: €11.904 wajib disetor di muka untuk pengajuan visa awal (tidak dapat mengandalkan kerja paruh waktu), dan biaya kuliah Carl Benz School maupun Baden-Württemberg (€1.500/sem) jauh melampaui batas darurat Rp 20 jt/thn tanpa beasiswa penuh DAAD S1.',
    status: 'Dikoreksi',
    sourceId: 'C18',
  },
  {
    id: 'A6',
    topic: 'Klaim "Zero Out-of-Pocket" Hungaria, KAIST & Taiwan MOE',
    preliminaryAssumption: 'umum.pdf (P01) memberi skor 9.5/10 untuk biaya Hungaria/KAIST dan menyebut NCKU NT$110.000/thn ditutup penuh MOE.',
    verifiedFinding: 'KOREKSI BIAYA RIIL: Stipendium Hungaricum hanya memberi HUF 43.700/bln (~€110) vs biaya hidup hemat Budapest €500–700/bln; KAIST hanya memberi KRW 350.000/bln (~Rp 4,8 jt); dan Taiwan MOE membatasi subsidi kuliah NT$40.000/sem (NT$80.000/thn) sehingga menyisakan selisih pada tagihan NCKU (~NT$91.702/thn).',
    status: 'Dikoreksi',
    sourceId: 'C20',
  },
  {
    id: 'A7',
    topic: 'Tenggat waktu 2028 & saran pinjaman studi (Risk B Loan)',
    preliminaryAssumption: 'NTU.pdf (P03) mencantumkan batas 15 Okt–15 Des, dan umum.pdf (P01) menyarankan Tuition Fee Loan + kerja paruh waktu bila gagal beasiswa SG.',
    verifiedFinding: 'Tenggat resmi 2028 belum diterbitkan (pola NUS/NTU jalur internasional umumnya tutup sekitar Maret — wajib verifikasi saat portal dibuka). Selain itu, rekomendasi Tuition Fee Loan di P01 DITOLAK karena melanggar kendala keras keluarga bebas utang dan prinsip tidak mengandalkan kerja paruh waktu terjamin.',
    status: 'Menunggu 2028',
    sourceId: 'C04',
  },
  {
    id: 'A8',
    topic: 'Profil akademik & portofolio riset pribadi siswa',
    preliminaryAssumption: 'Kini diperoleh dari NUS.pdf (P02) & NTU.pdf (P03): Informatika >95, Mat/Sains 89–95, dan 3 riset mandiri.',
    verifiedFinding: 'SEBAGIAN TERVERIFIKASI: data profil dan 3 portofolio riset (Eco-paving HDPE/PP, Live Commerce Rp 487,01 T, Rantai Pasok NATO) telah dimasukkan ke Volume 02. Namun bukti rapor legalisir resmi dan sertifikat IELTS belum diunggah.',
    status: 'Menunggu 2028',
    sourceId: 'P02',
  },
  {
    id: 'A9',
    topic: 'Konflik yuridis BIM & Beasiswa Garuda S1 terhadap tujuan kerja luar negeri',
    preliminaryAssumption: 'Diangkat dalam umum.pdf (P01) sebagai perbandingan dengan beasiswa negara tujuan.',
    verifiedFinding: 'KONFLIK YURIDIS: Beasiswa Indonesia Maju (BIM) dan Beasiswa Garuda S1 mewajibkan penerimanya kembali ke Indonesia pasca-lulus. Mengambil kerja penuh waktu di luar negeri melanggar kontrak dan berisiko sanksi pengembalian dana.',
    status: 'Konflik Yuridis',
    sourceId: 'P01',
  },
];

export const SEVEN_DECISION_QUESTIONS = [
  {
    q: '1. Disiplin ilmu mana yang sebaiknya diprioritaskan?',
    a: 'Prioritaskan Industrial & Systems Engineering (ISE) apabila target utamanya adalah karier analitik operasi, rantai pasok, optimasi, dan manufaktur presisi di hub regional. Jadikan Mechanical Engineering (dengan spesialisasi Systems/Otomasi) sebagai opsi kedua yang sah — terutama bila mengejar beasiswa MEXT Jepang.',
  },
  {
    q: '2. Universitas mana yang menawarkan kecocokan akademik terkuat?',
    a: 'NUS (B.Eng. Industrial & Systems Engineering) memimpin secara struktural: kurikulum ISE murni 160 Units, terakreditasi EAB/Washington Accord, menggabungkan OR, statistika, Python, simulasi, dan Systems Design Project nyata bersama industri.',
  },
  {
    q: '3. Negara tujuan mana yang memiliki jalur karier & imigrasi terbaik?',
    a: 'Secara imigrasi murni, Jerman unggul (18 bln + EU Blue Card -> PR 21 bln), diikuti Taiwan (1+1 thn open work). Namun jika digabung dengan bahasa Inggris dan gaji lulusan baru, Singapura tetap paling kompetitif — dengan catatan serius atas kenaikan EP S$6.000 pada 2027.',
  },
  {
    q: '4. Beasiswa mana yang benar-benar layak secara finansial?',
    a: 'Hanya dua skema yang secara realistis mendekati nol utang di bawah cadangan darurat Rp 20 jt/thn: (1) MEXT Undergraduate (Gakubu) karena tunjangan ¥117.000/bln melampaui rata-rata nasional & tanpa bond, dan (2) NUS S&T Undergraduate Scholarship (bila berhasil diperoleh).',
  },
  {
    q: '5. Apa yang wajib dituntaskan sebelum mendaftar?',
    a: 'Rapor SMA konsisten unggul (Matematika, Fisika, Inggris), skor IELTS resmi (target ≥7.0 dengan tiap sub-skor ≥6.5), 1–2 proyek portofolio terukur berbasis data/optimasi, dan keputusan eksplisit kesiapan bahasa Jepang (bila maju ke MEXT) atau Mandarin (bila maju ke NCKU).',
  },
  {
    q: '6. Risiko apa saja yang bisa menggagalkan jalur utama?',
    a: 'Diterima kuliah tanpa beasiswa (gagal kendala finansial), gagal sub-skor IELTS Reading/Writing 6.5, tidak mendapat tawaran gaji di atas ambang EP Singapura pasca-lulus, atau penurunan IPK di bawah 3.5/5.0 saat studi.',
  },
  {
    q: '7. Syarat mutlak apa sebelum menerima tawaran akhir (offer)?',
    a: 'Pastikan ada surat resmi beasiswa tertulis (bukan sekadar LoA), hitung ulang celah biaya tahunan dengan kurs konservatif (+10%) agar tidak melewati Rp 20 jt/thn, pahami isi hukum ikatan kerja (jika ada), dan bandingkan dengan penawaran PTN terbaik di Indonesia.',
  },
];
