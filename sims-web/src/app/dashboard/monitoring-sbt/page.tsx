'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Award, ExternalLink, Loader2, Search } from 'lucide-react';
import { formatDate, milestoneNames, inisial } from '@/lib/format';

type SBTRow = {
  id_transaksi: number;
  id_mahasiswa: string;
  token_id: string;
  milestone_type: number;
  transaction_hash: string;
  ipfs_cid: string | null;
  minted_at: string;
  mahasiswa_nama?: string;
  mahasiswa_nim?: string;
};

export default function MonitoringSBTPage() {
  const supabase = useMemo(() => createClient(), []);
  const [rows, setRows] = useState<SBTRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [sbtRes, profilesRes, mhsRes] = await Promise.all([
      supabase
        .from('sbt_transactions')
        .select('*')
        .order('minted_at', { ascending: false }),
      supabase.from('profiles').select('id, nama').eq('role', 'mahasiswa'),
      supabase.from('mahasiswa').select('id_mahasiswa, nim'),
    ]);

    const profiles = profilesRes.data ?? [];
    const mhsList = mhsRes.data ?? [];

    const merged: SBTRow[] = (sbtRes.data ?? []).map((s) => ({
      ...s,
      mahasiswa_nama: profiles.find((p) => p.id === s.id_mahasiswa)?.nama,
      mahasiswa_nim: mhsList.find((m) => m.id_mahasiswa === s.id_mahasiswa)?.nim,
    }));

    setRows(merged);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = rows.filter((r) => {
    if (!search.trim()) return true;
    const n = search.toLowerCase();
    return (
      (r.mahasiswa_nama ?? '').toLowerCase().includes(n) ||
      (r.mahasiswa_nim ?? '').toLowerCase().includes(n)
    );
  });

  const totalByMilestone = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const r of rows) counts[r.milestone_type] = (counts[r.milestone_type] ?? 0) + 1;
    return counts;
  }, [rows]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-neutral-900">
          Monitoring SBT
        </h1>
        <p className="text-neutral-500 mt-1 font-medium text-sm md:text-base">
          Rekap Soulbound Token yang sudah di-mint untuk seluruh mahasiswa.
        </p>
      </header>

      {/* milestone summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {milestoneNames.map((name, i) => (
          <div
            key={i}
            className="bg-white border border-neutral-100 rounded-2xl p-4 shadow-sm text-center"
          >
            <div className="w-8 h-8 bg-neutral-100 rounded-xl flex items-center justify-center mx-auto mb-2">
              <Award size={16} className="text-neutral-500" />
            </div>
            <p className="text-2xl font-black text-neutral-900">{totalByMilestone[i + 1] ?? 0}</p>
            <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mt-1 leading-tight">
              {name}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden">
        <div className="p-4 md:p-6 border-b border-neutral-50">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            <input
              type="text"
              placeholder="Cari mahasiswa..."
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
              Belum ada SBT yang di-mint.
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-neutral-50 text-neutral-400 text-[10px] md:text-xs font-bold uppercase tracking-widest">
                  <th className="px-4 md:px-6 py-3">Mahasiswa</th>
                  <th className="px-4 md:px-6 py-3">Milestone</th>
                  <th className="px-4 md:px-6 py-3">Tanggal Mint</th>
                  <th className="px-4 md:px-6 py-3">Tx Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {filtered.map((r) => (
                  <tr key={r.id_transaksi} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-black rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0">
                          {inisial(r.mahasiswa_nama)}
                        </div>
                        <div>
                          <p className="font-bold text-neutral-900 text-sm">
                            {r.mahasiswa_nama ?? '—'}
                          </p>
                          <p className="text-xs text-neutral-400 font-mono">{r.mahasiswa_nim ?? '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-black rounded-lg flex items-center justify-center">
                          <Award size={12} className="text-white" />
                        </div>
                        <span className="text-sm font-medium text-neutral-700">
                          {milestoneNames[r.milestone_type - 1] ?? `Milestone ${r.milestone_type}`}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-xs text-neutral-500">
                      {formatDate(r.minted_at)}
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <a
                        href={`https://suiscan.xyz/testnet/tx/${r.transaction_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs font-mono text-neutral-500 hover:text-black transition-colors"
                      >
                        <span className="truncate max-w-[120px]">{r.transaction_hash}</span>
                        <ExternalLink size={12} className="shrink-0" />
                      </a>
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
