export type ShowroomDocId = 'vol1' | 'vol2' | 'p01' | 'p02' | 'p03';

export interface ShowroomDocument {
  id: ShowroomDocId;
  code: string;
  category: 'Publikasi Utama' | 'Dokumen Awal Siswa';
  title: string;
  subtitle: string;
  fileName: string;
  url: string;
  pages: number;
  sizeLabel: string;
  accent: 'lapis' | 'forest' | 'ochre';
}

export const SHOWROOM_DOCUMENTS: ShowroomDocument[] = [
  {
    id: 'vol1',
    code: 'VOL 01',
    category: 'Publikasi Utama',
    title: 'International Study Landscape 2028',
    subtitle: 'Referensi makro 10 bab: ME vs ISE, 6 negara, 14 beasiswa (bond/restriksi), 7 mekanisme visa & 33 sumber (30 resmi + 3 awal).',
    fileName: '01_International_Study_Landscape_2028.pdf',
    url: '/downloads/01_International_Study_Landscape_2028.pdf',
    pages: 16,
    sizeLabel: '717 KB',
    accent: 'lapis',
  },
  {
    id: 'vol2',
    code: 'VOL 02',
    category: 'Publikasi Utama',
    title: 'Optimal Undergraduate Pathway 2028',
    subtitle: '9 jalur (NUS IUS/AUS/S&T dipisah), riset jujur 9 bagian, uji kurs +5/+10/+15%, laptop ≠ relokasi, rubrik & audit A1–A15.',
    fileName: '02_Optimal_Undergraduate_Pathway_2028.pdf',
    url: '/downloads/02_Optimal_Undergraduate_Pathway_2028.pdf',
    pages: 13,
    sizeLabel: '828 KB',
    accent: 'forest',
  },
  {
    id: 'p01',
    code: 'P01',
    category: 'Dokumen Awal Siswa',
    title: 'umum.pdf — Riset Awal 6 Negara',
    subtitle: 'Analisis Strategis Migrasi Studi S1 Teknik Mesin & Teknik Industri 2028 (diaudit silang di A1–A15).',
    fileName: 'umum_a98346a8.pdf',
    url: '/assets/aistudio/umum_a98346a8.pdf',
    pages: 19,
    sizeLabel: '331 KB',
    accent: 'ochre',
  },
  {
    id: 'p02',
    code: 'P02',
    category: 'Dokumen Awal Siswa',
    title: 'NUS.pdf — Cetak Biru NUS ISE',
    subtitle: 'Strategi Aptitude-Based Admissions (ABA), target IELTS 7.5, dan matriks wawancara S&T / AUS.',
    fileName: 'NUS_4aab02fc.pdf',
    url: '/assets/aistudio/NUS_4aab02fc.pdf',
    pages: 7,
    sizeLabel: '148 KB',
    accent: 'ochre',
  },
  {
    id: 'p03',
    code: 'P03',
    category: 'Dokumen Awal Siswa',
    title: 'NTU.pdf — Strategi Taktis NTU',
    subtitle: 'Mekanisme 2 portal NTU, Referee Appraisal, kondensasi esai 250–300 kata & metode STAR.',
    fileName: 'NTU_08975a99.pdf',
    url: '/assets/aistudio/NTU_08975a99.pdf',
    pages: 9,
    sizeLabel: '175 KB',
    accent: 'ochre',
  },
];
