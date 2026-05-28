'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import {
  ClipboardCheck,
  Search,
  Loader2,
  CheckCircle,
  Clock,
} from 'lucide-react';
import { inisial } from '@/lib/format';

type Row = {
  id: string;
  nama: string;
  nim: string;
  angkatan: number;
  status_skripsi: string;
  sudah_setor: boolean;
};

export default function TandaBuktiPage() {
  const supabase = useMemo(() => createClient(), []);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [confirming, setConfirming] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [profilesRes, mhsRes] = await Promise.all([
      supabase.from('profiles').select('id, nama').eq('role', 'mahasiswa').order('nama'),
      supabase.from('mahasiswa').select('id_mahasiswa, nim, angkatan, status_skripsi'),
    ]);

    const profiles = profilesRes.data ?? [];
    const mhsList = mhsRes.data ?? [];

    const result: Row[] = profiles.map((p) => {
      const m = mhsList.find((x) => x.id_mahasiswa === p.id);
      return {
        id: p.id,
        nama: p.nama,
        nim: m?.nim ?? '—',
        angkatan: m?.angkatan ?? 0,
        status_skripsi: m?.status_skripsi ?? 'aktif',
        sudah_setor: m?.status_skripsi === 'selesai',
      };
    });

    setRows(result);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleKonfirmasi = async (id: string) => {
    if (!confirm('Konfirmasi penyerahan naskah final mahasiswa ini?')) return;
    setConfirming(id);
    const { error } = await supabase
      .from('mahasiswa')
      .update({ status_skripsi: 'selesai' })
      .eq('id_mahasiswa', id);
    if (error) {
      alert('Gagal: ' + error.message);
    } else {
      await fetchData();
    }
    setConfirming(null);
  };

  const filtered = rows.filter((r) => {
    if (!search.trim()) return true;
    const n = search.toLowerCase();
    return r.nama.toLowerCase().includes(n) || r.nim.toLowerCase().includes(n);
  });

  const selesaiCount = rows.filter((r) => r.sudah_setor).length;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-neutral-900">
          Tanda Bukti Penyerahan
        </h1>
        <p className="text-neutral-500 mt-1 font-medium text-sm md:text-base">
          Konfirmasi penyerahan naskah final mahasiswa.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-neutral-100 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Sudah Setor</p>
          <p className="text-3xl font-black text-green-600 mt-1">{selesaiCount}</p>
        </div>
        <div className="bg-white border border-neutral-100 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Belum Setor</p>
          <p className="text-3xl font-black text-amber-600 mt-1">{rows.length - selesaiCount}</p>
        </div>
      </div>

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
              Tidak ada data.
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="bg-neutral-50 text-neutral-400 text-[10px] md:text-xs font-bold uppercase tracking-widest">
                  <th className="px-4 md:px-6 py-3">Mahasiswa</th>
                  <th className="px-4 md:px-6 py-3">Angkatan</th>
                  <th className="px-4 md:px-6 py-3">Status</th>
                  <th className="px-4 md:px-6 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-neutral-50 transition-colors">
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
                    <td className="px-4 md:px-6 py-4 text-sm text-neutral-600">{r.angkatan || '—'}</td>
                    <td className="px-4 md:px-6 py-4">
                      {r.sudah_setor ? (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-green-700">
                          <CheckCircle size={14} /> Sudah Diserahkan
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                          <Clock size={14} /> Belum Diserahkan
                        </span>
                      )}
                    </td>
                    <td className="px-4 md:px-6 py-4 text-right">
                      {!r.sudah_setor && (
                        <Button
                          variant="outline"
                          className="text-xs"
                          isLoading={confirming === r.id}
                          onClick={() => handleKonfirmasi(r.id)}
                        >
                          <ClipboardCheck size={14} /> Konfirmasi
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
    </div>
  );
}
