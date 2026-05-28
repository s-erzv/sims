'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Search, Loader2, UserPlus, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { inisial } from '@/lib/format';
import type { PeranDosen } from '@/types';

type DosenOpt = {
  id_dosen: string;
  nama: string;
  kuota: number;
  is_incomplete?: boolean;
};

type StudentRow = {
  id: string;
  nama: string;
  nim: string | null;
  judul_disetujui: string | null;
  judul_status: string | null;
  pembimbing_1: DosenOpt | null;
  pembimbing_2: DosenOpt | null;
};

const ROLES: PeranDosen[] = ['pembimbing_1', 'pembimbing_2'];

export default function PlottingPage() {
  const supabase = useMemo(() => createClient(), []);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [dosenList, setDosenList] = useState<DosenOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [selection, setSelection] = useState<Record<PeranDosen, string>>({
    pembimbing_1: '',
    pembimbing_2: '',
    penguji_1: '',
    penguji_2: '',
  });

  const fetchAll = useCallback(async () => {
    setLoading(true);

    const [profilesRes, mahasiswaRes, judulRes, dosenProfilesRes, dosenRes, penetapanRes] =
      await Promise.all([
        supabase.from('profiles').select('id, nama').eq('role', 'mahasiswa').order('nama'),
        supabase.from('mahasiswa').select('id_mahasiswa, nim'),
        supabase
          .from('judul')
          .select('id_mahasiswa, status, judul_disetujui, judul_diajukan, tanggal_pengajuan')
          .order('tanggal_pengajuan', { ascending: false }),
        supabase.from('profiles').select('id, nama').eq('role', 'dosen').order('nama'),
        supabase.from('dosen').select('id_dosen, kuota_aktif'),
        supabase
          .from('penetapan_dosen')
          .select('id_mahasiswa, id_dosen, peran'),
      ]);

    const profiles = profilesRes.data ?? [];
    const mhsList = mahasiswaRes.data ?? [];
    const judul = judulRes.data ?? [];
    const dosenProfiles = dosenProfilesRes.data ?? [];
    const dosen = dosenRes.data ?? [];
    const penetapan = penetapanRes.data ?? [];

    const dosenMerged: DosenOpt[] = dosenProfiles.map((p) => {
      const d = dosen.find((x) => x.id_dosen === p.id);
      return {
        id_dosen: p.id,
        nama: p.nama,
        kuota: d?.kuota_aktif ?? 0,
        is_incomplete: !d,
      };
    });

    const latestJudulByMhs = new Map<string, { status: string; judul_disetujui: string | null; judul_diajukan: string }>();
    for (const j of judul) {
      if (!latestJudulByMhs.has(j.id_mahasiswa)) {
        latestJudulByMhs.set(j.id_mahasiswa, {
          status: j.status,
          judul_disetujui: j.judul_disetujui,
          judul_diajukan: j.judul_diajukan,
        });
      }
    }

    const merged: StudentRow[] = profiles.map((p) => {
      const mhs = mhsList.find((m) => m.id_mahasiswa === p.id);
      const j = latestJudulByMhs.get(p.id);
      const p1 = penetapan.find((x) => x.id_mahasiswa === p.id && x.peran === 'pembimbing_1');
      const p2 = penetapan.find((x) => x.id_mahasiswa === p.id && x.peran === 'pembimbing_2');
      return {
        id: p.id,
        nama: p.nama,
        nim: mhs?.nim ?? null,
        judul_disetujui: j?.judul_disetujui ?? j?.judul_diajukan ?? null,
        judul_status: j?.status ?? null,
        pembimbing_1: p1 ? dosenMerged.find((d) => d.id_dosen === p1.id_dosen) ?? null : null,
        pembimbing_2: p2 ? dosenMerged.find((d) => d.id_dosen === p2.id_dosen) ?? null : null,
      };
    });

    setStudents(merged);
    setDosenList(dosenMerged);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const startEdit = (s: StudentRow) => {
    setEditingId(s.id);
    setSelection({
      pembimbing_1: s.pembimbing_1?.id_dosen ?? '',
      pembimbing_2: s.pembimbing_2?.id_dosen ?? '',
      penguji_1: '',
      penguji_2: '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const submit = async () => {
    if (!editingId) return;
    if (
      selection.pembimbing_1 &&
      selection.pembimbing_2 &&
      selection.pembimbing_1 === selection.pembimbing_2
    ) {
      alert('Pembimbing I dan II tidak boleh sama.');
      return;
    }

    setSubmitting(true);

    for (const role of ROLES) {
      const id_dosen = selection[role];
      const student = students.find((s) => s.id === editingId);
      const existing = student?.[role as 'pembimbing_1' | 'pembimbing_2'] ?? null;

      if (id_dosen) {
        if (existing?.id_dosen === id_dosen) continue;

        let res;
        if (existing) {
          res = await supabase
            .from('penetapan_dosen')
            .update({ id_dosen })
            .eq('id_mahasiswa', editingId)
            .eq('peran', role);
        } else {
          res = await supabase
            .from('penetapan_dosen')
            .insert({ id_mahasiswa: editingId, id_dosen, peran: role });
        }

        if (res.error) {
          if (res.error.code === '23503') {
            const d = dosenList.find(x => x.id_dosen === id_dosen);
            alert(`Gagal: Dosen "${d?.nama}" belum memiliki data di tabel dosen (NIDN kosong). Harap lengkapi profil dosen terlebih dahulu.`);
          } else {
            alert(`Error: ${res.error.message}`);
          }
          setSubmitting(false);
          return;
        }
      } else if (existing) {
        await supabase
          .from('penetapan_dosen')
          .delete()
          .eq('id_mahasiswa', editingId)
          .eq('peran', role);
      }
    }

    setEditingId(null);
    await fetchAll();
    setSubmitting(false);
  };

  const filtered = students.filter((s) => {
    if (!search.trim()) return true;
    const needle = search.toLowerCase();
    return (
      s.nama.toLowerCase().includes(needle) ||
      (s.nim ?? '').toLowerCase().includes(needle)
    );
  });

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-neutral-900">
          Plotting Dosen Pembimbing
        </h1>
        <p className="text-neutral-500 mt-1 font-medium text-sm md:text-base">
          Tetapkan Pembimbing I dan II untuk setiap mahasiswa.
        </p>
      </header>

      <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden">
        <div className="p-4 md:p-6 border-b border-neutral-50">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            <input
              type="text"
              placeholder="Cari nama atau NIM..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-black outline-none text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="animate-spin mx-auto text-neutral-400" size={24} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-neutral-400 font-medium text-sm">
              Tidak ada mahasiswa.
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-neutral-50 text-neutral-400 text-[10px] md:text-xs font-bold uppercase tracking-widest">
                  <th className="px-4 md:px-6 py-3">Mahasiswa</th>
                  <th className="px-4 md:px-6 py-3">Pembimbing I</th>
                  <th className="px-4 md:px-6 py-3">Pembimbing II</th>
                  <th className="px-4 md:px-6 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-neutral-50 transition-colors align-top">
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-black text-white rounded-xl flex items-center justify-center font-bold text-[10px]">
                          {inisial(s.nama)}
                        </div>
                        <div>
                          <p className="font-bold text-neutral-900 text-sm">{s.nama}</p>
                          <p className="text-xs text-neutral-400 font-mono mt-0.5">
                            {s.nim ?? '—'}
                          </p>
                          {s.judul_status === 'disetujui' && s.judul_disetujui && (
                            <p className="text-[10px] text-neutral-500 mt-1 line-clamp-1 max-w-[260px]">
                              {s.judul_disetujui}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    {ROLES.map((role) => (
                      <td key={role} className="px-4 md:px-6 py-4">
                        {editingId === s.id ? (
                          <select
                            className="w-full text-sm border border-neutral-200 rounded-lg px-2 py-1.5 outline-none focus:ring-1 focus:ring-black bg-white"
                            value={selection[role]}
                            onChange={(e) =>
                              setSelection((p) => ({ ...p, [role]: e.target.value }))
                            }
                          >
                            <option value="">— tidak ditetapkan —</option>
                            {dosenList.map((d) => (
                              <option key={d.id_dosen} value={d.id_dosen}>
                                {d.nama} {d.is_incomplete ? '(Profil Belum Lengkap)' : `(kuota: ${d.kuota})`}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <p className="text-sm font-medium text-neutral-700">
                            {s[role as 'pembimbing_1' | 'pembimbing_2']?.nama ?? (
                              <span className="text-neutral-400 italic">belum ditetapkan</span>
                            )}
                          </p>
                        )}
                      </td>
                    ))}
                    <td className="px-4 md:px-6 py-4 text-right">
                      {editingId === s.id ? (
                        <div className="flex items-center gap-2 justify-end">
                          <Button
                            variant="outline"
                            className="text-xs"
                            onClick={cancelEdit}
                            disabled={submitting}
                          >
                            <X size={14} /> Batal
                          </Button>
                          <Button className="text-xs" onClick={submit} isLoading={submitting}>
                            Simpan
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          className="text-xs"
                          onClick={() => startEdit(s)}
                        >
                          <UserPlus size={14} />
                          {s.pembimbing_1 || s.pembimbing_2 ? 'Ubah' : 'Tetapkan'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <p className="text-xs text-neutral-400 italic">
        Catatan: kuota_aktif belum di-auto-update di DB. Validasi kuota dilakukan secara
        visual; trigger backend akan ditambahkan terpisah.
      </p>
    </div>
  );
}
