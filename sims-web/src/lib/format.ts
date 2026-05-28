import type {
  StatusJudul,
  StatusBimbingan,
  StatusSidang,
  TipeSidang,
  PeranDosen,
} from '@/types';

export const formatDate = (iso: string, withTime = false) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
};

export const formatDateTime = (iso: string) => formatDate(iso, true);

export const statusJudulLabel: Record<StatusJudul, string> = {
  menunggu: 'Menunggu',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak',
  revisi: 'Revisi',
};

export const statusJudulColor: Record<StatusJudul, string> = {
  menunggu: 'bg-amber-100 text-amber-700',
  disetujui: 'bg-green-100 text-green-700',
  ditolak: 'bg-red-100 text-red-700',
  revisi: 'bg-orange-100 text-orange-700',
};

export const statusBimbinganLabel: Record<StatusBimbingan, string> = {
  menunggu_review: 'Menunggu Review',
  perlu_revisi: 'Perlu Revisi',
  disetujui: 'Disetujui',
};

export const statusBimbinganColor: Record<StatusBimbingan, string> = {
  menunggu_review: 'bg-amber-100 text-amber-700',
  perlu_revisi: 'bg-red-100 text-red-700',
  disetujui: 'bg-green-100 text-green-700',
};

export const statusSidangLabel: Record<StatusSidang, string> = {
  dijadwalkan: 'Dijadwalkan',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
};

export const statusSidangColor: Record<StatusSidang, string> = {
  dijadwalkan: 'bg-blue-100 text-blue-700',
  selesai: 'bg-green-100 text-green-700',
  dibatalkan: 'bg-neutral-200 text-neutral-600',
};

export const tipeSidangLabel: Record<TipeSidang, string> = {
  seminar_proposal: 'Seminar Proposal',
  seminar_hasil: 'Seminar Hasil',
  sidang_akhir: 'Sidang Akhir',
};

export const peranDosenLabel: Record<PeranDosen, string> = {
  pembimbing_1: 'Pembimbing I',
  pembimbing_2: 'Pembimbing II',
  penguji_1: 'Penguji I',
  penguji_2: 'Penguji II',
};

export const milestoneNames = [
  'Persetujuan Judul',
  'Lulus Seminar Proposal',
  'Selesai Penelitian',
  'Lulus Seminar Hasil',
  'Lulus Sidang Akhir',
  'Pengumpulan Naskah Final',
];

export const hitungNilaiTotal = (
  penguasaan: number,
  metodologi: number,
  presentasi: number,
  dokumen: number,
) => penguasaan * 0.3 + metodologi * 0.3 + presentasi * 0.2 + dokumen * 0.2;

export const inisial = (nama?: string | null) => {
  if (!nama) return '?';
  const parts = nama.trim().split(/\s+/);
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
};
