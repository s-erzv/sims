// Mirror of public.* enums + tables. Update if schema changes.

export type UserRole = 'mahasiswa' | 'dosen' | 'koordinator' | 'staf';
export type StatusJudul = 'menunggu' | 'disetujui' | 'ditolak' | 'revisi';
export type StatusBimbingan = 'menunggu_review' | 'perlu_revisi' | 'disetujui';
export type StatusSidang = 'dijadwalkan' | 'selesai' | 'dibatalkan';
export type TipeSidang = 'seminar_proposal' | 'seminar_hasil' | 'sidang_akhir';
export type PeranDosen = 'pembimbing_1' | 'pembimbing_2' | 'penguji_1' | 'penguji_2';

export interface Profile {
  id: string;
  username: string;
  email: string;
  nama: string;
  role: UserRole;
  created_at: string;
}

export interface Mahasiswa {
  id_mahasiswa: string;
  nim: string;
  angkatan: number;
  status_skripsi: string;
  profile?: Profile;
}

export interface Dosen {
  id_dosen: string;
  nidn: string;
  bidang_keahlian: string | null;
  kuota_aktif: number;
  kuota_bimbingan: number;
  profile?: Profile;
}

export interface Judul {
  id_judul: number;
  id_mahasiswa: string;
  judul_diajukan: string;
  judul_disetujui: string | null;
  status: StatusJudul;
  catatan_koordinator: string | null;
  tanggal_pengajuan: string;
}

export interface PenetapanDosen {
  id_penetapan: number;
  id_mahasiswa: string;
  id_dosen: string;
  peran: PeranDosen;
  ditetapkan_pada: string;
}

export interface Bimbingan {
  id_bimbingan: number;
  id_mahasiswa: string;
  id_dosen: string;
  catatan_mahasiswa: string;
  catatan_dosen: string | null;
  status: StatusBimbingan;
  tanggal_bimbingan: string;
}

export interface Dokumen {
  id_dokumen: number;
  id_bimbingan: number;
  nama_file_asli: string;
  path_file: string;
  versi: number;
  anotasi_json: AnotasiItem[] | null;
  diunggah_pada: string;
}

export interface AnotasiItem {
  page: number;
  x: number;
  y: number;
  text: string;
  color: string;
  type: 'highlight' | 'comment' | 'underline';
}

export interface JadwalSidang {
  id_jadwal: number;
  id_mahasiswa: string;
  tipe: TipeSidang;
  waktu_pelaksanaan: string;
  ruangan: string | null;
  status: StatusSidang;
  created_at: string;
}

export interface Penilaian {
  id_penilaian: number;
  id_jadwal: number;
  id_dosen_penilai: string;
  nilai_penguasaan: number;
  nilai_metodologi: number;
  nilai_presentasi: number;
  nilai_dokumen: number;
  nilai_total: number;
  dinilai_pada: string;
}

export interface Notifikasi {
  id_notifikasi: number;
  id_user: string;
  judul: string;
  pesan: string;
  is_read: boolean;
  created_at: string;
}

export interface SbtTransaction {
  id_transaksi: number;
  id_mahasiswa: string;
  token_id: string;
  milestone_type: number;
  transaction_hash: string;
  ipfs_cid: string | null;
  minted_at: string;
}
