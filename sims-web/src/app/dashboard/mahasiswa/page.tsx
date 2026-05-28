'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Search, Loader2, GraduationCap } from 'lucide-react';
import { statusJudulColor, statusJudulLabel, inisial } from '@/lib/format';
import type { StatusJudul } from '@/types';

type MhsRow = {
  id: string;
  nama: string;
  nim: string;
  angkatan: number;
  judul_status: StatusJudul | null;
  judul_text: string | null;
  pembimbing_1: string | null;
  pembimbing_2: string | null;
};

export default function DataMahasiswaPage() {
  const supabase = useMemo(() => createClient(), []);
  const [rows, setRows] = useState<MhsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [profilesRes, mhsRes, judulRes, penetapanRes, dosenProfilesRes] = await Promise.all([
      supabase.from('profiles').select('id, nama').eq('role', 'mahasiswa').order('nama'),
      supabase.from('mahasiswa').select('id_mahasiswa, nim, angkatan'),
      supabase
        .from('judul')
        .select('id_mahasiswa, status, judul_disetujui, judul_diajukan, tanggal_pengajuan')
        .order('tanggal_pengajuan', { ascending: false }),
      supabase
        .from('penetapan_dosen')
        .select('id_mahasiswa, id_dosen, peran')
        .in('peran', ['pembimbing_1', 'pembimbing_2']),
      supabase.from('profiles').select('id, nama').eq('role', 'dosen'),
    ]);

    const profiles = profilesRes.data ?? [];
    const mhsList = mhsRes.data ?? [];
    const judulList = judulRes.data ?? [];
    const penetapan = penetapanRes.data ?? [];
    const dosenProfiles = dosenProfilesRes.data ?? [];

    const latestJudul = new Map<string, (typeof judulList)[0]>();
    for (const j of judulList) {
      if (!latestJudul.has(j.id_mahasiswa)) latestJudul.set(j.id_mahasiswa, j);
    }

    const result: MhsRow[] = profiles.map((p) => {
      const mhs = mhsList.find((m) => m.id_mahasiswa === p.id);
      const j = latestJudul.get(p.id);
      const p1 = penetapan.find((x) => x.id_mahasiswa === p.id && x.peran === 'pembimbing_1');
      const p2 = penetapan.find((x) => x.id_mahasiswa === p.id && x.peran === 'pembimbing_2');

      return {
        id: p.id,
        nama: p.nama,
        nim: mhs?.nim ?? '—',
        angkatan: mhs?.angkatan ?? 0,
        judul_status: j ? (j.status as StatusJudul) : null,
        judul_text: j ? (j.judul_disetujui ?? j.judul_diajukan) : null,
        pembimbing_1: p1 ? dosenProfiles.find((d) => d.id === p1.id_dosen)?.nama ?? null : null,
        pembimbing_2: p2 ? dosenProfiles.find((d) => d.id === p2.id_dosen)?.nama ?? null : null,
      };
    });

    setRows(result);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = rows.filter((r) => {
    if (!search.trim()) return true;
    const n = search.toLowerCase();
    return r.nama.toLowerCase().includes(n) || r.nim.toLowerCase().includes(n);
  });

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-neutral-900">
          Data Mahasiswa
        </h1>
        <p className="text-neutral-500 mt-1 font-medium text-sm md:text-base">
          Seluruh mahasiswa yang terdaftar dan status skripsi mereka.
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
            <div className="p-12 text-center text-neutral-400 text-sm font-medium">
              Tidak ada data mahasiswa.
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-neutral-50 text-neutral-400 text-[10px] md:text-xs font-bold uppercase tracking-widest">
                  <th className="px-4 md:px-6 py-3">Mahasiswa</th>
                  <th className="px-4 md:px-6 py-3">Angkatan</th>
                  <th className="px-4 md:px-6 py-3">Status Judul</th>
                  <th className="px-4 md:px-6 py-3">Pembimbing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-neutral-50 transition-colors align-top">
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-neutral-100 rounded-xl flex items-center justify-center font-bold text-neutral-600 text-xs shrink-0">
                          {inisial(r.nama)}
                        </div>
                        <div>
                          <p className="font-bold text-neutral-900 text-sm">{r.nama}</p>
                          <p className="text-xs text-neutral-400 font-mono">{r.nim}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-1.5 text-xs text-neutral-600">
                        <GraduationCap size={14} className="text-neutral-400" />
                        {r.angkatan || '—'}
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      {r.judul_status ? (
                        <div>
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusJudulColor[r.judul_status]}`}
                          >
                            {statusJudulLabel[r.judul_status]}
                          </span>
                          {r.judul_text && (
                            <p className="text-[11px] text-neutral-500 mt-1 max-w-[240px] line-clamp-2">
                              {r.judul_text}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-neutral-400 italic">Belum mengajukan</span>
                      )}
                    </td>
                    <td className="px-4 md:px-6 py-4 text-sm">
                      {r.pembimbing_1 || r.pembimbing_2 ? (
                        <div className="space-y-1">
                          {r.pembimbing_1 && (
                            <p className="text-xs text-neutral-700">
                              <span className="text-[10px] text-neutral-400 font-bold uppercase">I:</span>{' '}
                              {r.pembimbing_1}
                            </p>
                          )}
                          {r.pembimbing_2 && (
                            <p className="text-xs text-neutral-700">
                              <span className="text-[10px] text-neutral-400 font-bold uppercase">II:</span>{' '}
                              {r.pembimbing_2}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-neutral-400 italic">Belum diplot</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="px-4 md:px-6 py-3 bg-neutral-50 border-t border-neutral-100 text-xs text-neutral-400 font-medium">
          {filtered.length} dari {rows.length} mahasiswa
        </div>
      </div>
    </div>
  );
}
