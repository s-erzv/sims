'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Loader2, Search, ScrollText } from 'lucide-react';
import { formatDate, inisial, peranDosenLabel } from '@/lib/format';
import type { PeranDosen } from '@/types';

type SKRow = {
  id_penetapan: number;
  id_mahasiswa: string;
  id_dosen: string;
  peran: PeranDosen;
  ditetapkan_pada: string;
  mahasiswa_nama: string;
  mahasiswa_nim: string;
  dosen_nama: string;
};

export default function SKPage() {
  const supabase = useMemo(() => createClient(), []);
  const [rows, setRows] = useState<SKRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [penetapanRes, profilesRes, mhsRes] = await Promise.all([
      supabase
        .from('penetapan_dosen')
        .select('*')
        .in('peran', ['pembimbing_1', 'pembimbing_2'])
        .order('ditetapkan_pada', { ascending: false }),
      supabase.from('profiles').select('id, nama, role'),
      supabase.from('mahasiswa').select('id_mahasiswa, nim'),
    ]);

    const profiles = profilesRes.data ?? [];
    const mhsList = mhsRes.data ?? [];

    const result: SKRow[] = (penetapanRes.data ?? []).map((p) => ({
      ...p,
      mahasiswa_nama: profiles.find((x) => x.id === p.id_mahasiswa)?.nama ?? '—',
      mahasiswa_nim: mhsList.find((x) => x.id_mahasiswa === p.id_mahasiswa)?.nim ?? '—',
      dosen_nama: profiles.find((x) => x.id === p.id_dosen)?.nama ?? '—',
    }));

    setRows(result);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = rows.filter((r) => {
    if (!search.trim()) return true;
    const n = search.toLowerCase();
    return (
      r.mahasiswa_nama.toLowerCase().includes(n) ||
      r.mahasiswa_nim.toLowerCase().includes(n) ||
      r.dosen_nama.toLowerCase().includes(n)
    );
  });

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-neutral-900">
          SK Pembimbing
        </h1>
        <p className="text-neutral-500 mt-1 font-medium text-sm md:text-base">
          Rekap penetapan dosen pembimbing aktif (sebagai referensi SK).
        </p>
      </header>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800">
        <strong>Catatan:</strong> Generasi PDF SK otomatis membutuhkan Edge Function yang belum terpasang. Tabel ini menampilkan data penetapan sebagai referensi untuk penerbitan SK manual.
      </div>

      <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden">
        <div className="p-4 md:p-6 border-b border-neutral-50">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            <input
              type="text"
              placeholder="Cari mahasiswa atau dosen..."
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
            <div className="p-12 text-center space-y-3">
              <div className="w-14 h-14 bg-neutral-50 rounded-2xl flex items-center justify-center mx-auto text-neutral-300">
                <ScrollText size={28} />
              </div>
              <p className="text-neutral-500 font-medium text-sm">
                Belum ada penetapan pembimbing.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[520px]">
              <thead>
                <tr className="bg-neutral-50 text-neutral-400 text-[10px] md:text-xs font-bold uppercase tracking-widest">
                  <th className="px-4 md:px-6 py-3">Mahasiswa</th>
                  <th className="px-4 md:px-6 py-3">Dosen</th>
                  <th className="px-4 md:px-6 py-3">Peran</th>
                  <th className="px-4 md:px-6 py-3">Tanggal Penetapan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {filtered.map((r) => (
                  <tr key={r.id_penetapan} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center font-bold text-neutral-600 text-[10px] shrink-0">
                          {inisial(r.mahasiswa_nama)}
                        </div>
                        <div>
                          <p className="font-bold text-neutral-900 text-sm">{r.mahasiswa_nama}</p>
                          <p className="text-xs text-neutral-400 font-mono">{r.mahasiswa_nim}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-sm font-medium text-neutral-700">
                      {r.dosen_nama}
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-neutral-100 text-neutral-600">
                        {peranDosenLabel[r.peran]}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-xs text-neutral-500">
                      {formatDate(r.ditetapkan_pada)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
