'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { CheckCircle, XCircle, Loader2, Search, FileText, AlertTriangle } from 'lucide-react';
import { formatDate, statusJudulColor, statusJudulLabel } from '@/lib/format';
import type { StatusJudul } from '@/types';

type Row = {
  id_judul: number;
  id_mahasiswa: string;
  judul_diajukan: string;
  judul_disetujui: string | null;
  status: StatusJudul;
  catatan_koordinator: string | null;
  tanggal_pengajuan: string;
  profiles: { nama: string } | null;
  mahasiswa: { nim: string } | null;
};

type ActionState = {
  id: number | null;
  mode: 'approve' | 'reject' | null;
  judulFinal: string;
  catatan: string;
};

export default function ValidasiJudulPage() {
  const supabase = useMemo(() => createClient(), []);
  const [rows, setRows] = useState<Row[]>([]);
  const [approvedTitles, setApprovedTitles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusJudul | 'semua'>('menunggu');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState<number | null>(null);
  const [action, setAction] = useState<ActionState>({
    id: null,
    mode: null,
    judulFinal: '',
    catatan: '',
  });

  const fetchData = useCallback(async () => {
    setLoading(true);

    // PostgREST can't auto-detect a FK from judul → profiles (the FK is
    // judul.id_mahasiswa → mahasiswa.id_mahasiswa → profiles.id, a 2-hop
    // path). Fetching the three tables and merging in JS is the consistent
    // pattern used elsewhere (see dashboard/mahasiswa/page.tsx).
    const [judulRes, profilesRes, mhsRes, approvedRes] = await Promise.all([
      supabase
        .from('judul')
        .select('id_judul, id_mahasiswa, judul_diajukan, judul_disetujui, status, catatan_koordinator, tanggal_pengajuan')
        .order('tanggal_pengajuan', { ascending: false }),
      supabase.from('profiles').select('id, nama').eq('role', 'mahasiswa'),
      supabase.from('mahasiswa').select('id_mahasiswa, nim'),
      supabase
        .from('judul')
        .select('judul_disetujui')
        .eq('status', 'disetujui')
        .not('judul_disetujui', 'is', null),
    ]);

    const profiles = profilesRes.data ?? [];
    const mhsList = mhsRes.data ?? [];

    const merged: Row[] = (judulRes.data ?? []).map((j) => ({
      ...j,
      profiles: { nama: profiles.find((p) => p.id === j.id_mahasiswa)?.nama ?? '—' },
      mahasiswa: { nim: mhsList.find((m) => m.id_mahasiswa === j.id_mahasiswa)?.nim ?? '—' },
    }));

    setRows(merged);
    setApprovedTitles(
      ((approvedRes.data ?? []) as { judul_disetujui: string }[]).map((r) => r.judul_disetujui),
    );
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (filter !== 'semua' && r.status !== filter) return false;
      if (search.trim()) {
        const needle = search.toLowerCase();
        const nama = r.profiles?.nama?.toLowerCase() ?? '';
        const judul = r.judul_diajukan.toLowerCase();
        return nama.includes(needle) || judul.includes(needle);
      }
      return true;
    });
  }, [rows, filter, search]);

  const similar = (s: string) => {
    const needle = s.toLowerCase();
    const tokens = needle.split(/\s+/).filter((t) => t.length > 3);
    return approvedTitles.filter((title) => {
      const hay = title.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    });
  };

  const startApprove = (row: Row) => {
    setAction({
      id: row.id_judul,
      mode: 'approve',
      judulFinal: row.judul_disetujui ?? row.judul_diajukan,
      catatan: '',
    });
  };

  const startReject = (row: Row) => {
    setAction({ id: row.id_judul, mode: 'reject', judulFinal: '', catatan: '' });
  };

  const cancelAction = () => setAction({ id: null, mode: null, judulFinal: '', catatan: '' });

  const submitAction = async () => {
    if (!action.id || !action.mode) return;
    setBusy(action.id);

    const update =
      action.mode === 'approve'
        ? {
            status: 'disetujui' as StatusJudul,
            judul_disetujui: action.judulFinal.trim() || null,
            catatan_koordinator: action.catatan.trim() || null,
          }
        : {
            status: 'ditolak' as StatusJudul,
            catatan_koordinator: action.catatan.trim() || null,
          };

    const { error } = await supabase.from('judul').update(update).eq('id_judul', action.id);

    if (error) {
      alert('Gagal menyimpan: ' + error.message);
    } else {
      cancelAction();
      await fetchData();
    }
    setBusy(null);
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-neutral-900">
          Validasi Judul Skripsi
        </h1>
        <p className="text-neutral-500 mt-1 font-medium text-sm md:text-base">
          Review pengajuan judul mahasiswa dan tetapkan keputusan koordinator.
        </p>
      </header>

      <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden">
        <div className="p-4 md:p-6 border-b border-neutral-50 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            <input
              type="text"
              placeholder="Cari nama mahasiswa atau judul..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-black outline-none text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(['menunggu', 'disetujui', 'ditolak', 'revisi', 'semua'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                  filter === s
                    ? 'bg-black text-white'
                    : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
                }`}
              >
                {s === 'semua' ? 'Semua' : statusJudulLabel[s as StatusJudul]}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="animate-spin mx-auto text-neutral-400" size={24} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-neutral-400 font-medium text-sm">
              Tidak ada pengajuan judul pada filter ini.
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-neutral-50 text-neutral-400 text-[10px] md:text-xs font-bold uppercase tracking-widest">
                  <th className="px-4 md:px-6 py-3">Mahasiswa</th>
                  <th className="px-4 md:px-6 py-3">Judul</th>
                  <th className="px-4 md:px-6 py-3">Tanggal</th>
                  <th className="px-4 md:px-6 py-3">Status</th>
                  <th className="px-4 md:px-6 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {filtered.map((r) => {
                  const matches = similar(r.judul_diajukan);
                  return (
                    <tr key={r.id_judul} className="hover:bg-neutral-50 transition-colors align-top">
                      <td className="px-4 md:px-6 py-4">
                        <p className="font-bold text-neutral-900 text-sm">{r.profiles?.nama ?? '—'}</p>
                        <p className="text-xs text-neutral-400 font-mono mt-0.5">{r.mahasiswa?.nim ?? '—'}</p>
                      </td>
                      <td className="px-4 md:px-6 py-4 max-w-md">
                        <p className="text-sm text-neutral-700 line-clamp-2">{r.judul_diajukan}</p>
                        {r.judul_disetujui && r.judul_disetujui !== r.judul_diajukan && (
                          <p className="text-xs text-green-700 mt-1 line-clamp-2">
                            <FileText className="inline" size={12} /> Disetujui sebagai:{' '}
                            <span className="font-medium">{r.judul_disetujui}</span>
                          </p>
                        )}
                        {r.status === 'menunggu' && matches.length > 0 && (
                          <p className="text-xs text-amber-700 mt-1 flex items-start gap-1">
                            <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                            <span>Mirip dengan {matches.length} judul yang sudah disetujui</span>
                          </p>
                        )}
                        {r.catatan_koordinator && (
                          <p className="text-xs text-neutral-500 mt-1 italic">&quot;{r.catatan_koordinator}&quot;</p>
                        )}
                      </td>
                      <td className="px-4 md:px-6 py-4 text-xs text-neutral-500">
                        {formatDate(r.tanggal_pengajuan)}
                      </td>
                      <td className="px-4 md:px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusJudulColor[r.status]}`}
                        >
                          {statusJudulLabel[r.status]}
                        </span>
                      </td>
                      <td className="px-4 md:px-6 py-4 text-right">
                        {r.status === 'menunggu' || r.status === 'revisi' ? (
                          <div className="flex items-center gap-2 justify-end">
                            <Button
                              variant="outline"
                              className="text-green-600 border-green-100 hover:bg-green-50 text-xs"
                              onClick={() => startApprove(r)}
                            >
                              <CheckCircle size={14} /> Setujui
                            </Button>
                            <Button
                              variant="outline"
                              className="text-red-600 border-red-100 hover:bg-red-50 text-xs"
                              onClick={() => startReject(r)}
                            >
                              <XCircle size={14} /> Tolak
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-neutral-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {action.id !== null && (
        <div
          className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center p-0 md:p-4 z-50"
          onClick={cancelAction}
        >
          <div
            className="bg-white w-full max-w-lg rounded-t-3xl md:rounded-3xl p-6 md:p-8 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold text-neutral-900">
              {action.mode === 'approve' ? 'Setujui Judul' : 'Tolak Judul'}
            </h2>

            {action.mode === 'approve' && (
              <div>
                <label className="block text-xs font-bold uppercase text-neutral-400 mb-1.5">
                  Judul Final (boleh diedit)
                </label>
                <textarea
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-black outline-none text-sm min-h-[100px]"
                  value={action.judulFinal}
                  onChange={(e) => setAction((p) => ({ ...p, judulFinal: e.target.value }))}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-400 mb-1.5">
                Catatan {action.mode === 'reject' ? '(wajib)' : '(opsional)'}
              </label>
              <textarea
                className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-black outline-none text-sm min-h-[80px]"
                placeholder={
                  action.mode === 'reject'
                    ? 'Jelaskan alasan penolakan...'
                    : 'Catatan tambahan untuk mahasiswa...'
                }
                value={action.catatan}
                onChange={(e) => setAction((p) => ({ ...p, catatan: e.target.value }))}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={cancelAction}>
                Batal
              </Button>
              <Button
                className="flex-1"
                isLoading={busy === action.id}
                onClick={submitAction}
                disabled={action.mode === 'reject' && !action.catatan.trim()}
              >
                {action.mode === 'approve' ? 'Setujui' : 'Tolak'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
