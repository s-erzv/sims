'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import {
  Calendar,
  Plus,
  X,
  Loader2,
  MapPin,
  Clock,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import {
  formatDateTime,
  statusSidangColor,
  statusSidangLabel,
  tipeSidangLabel,
} from '@/lib/format';
import type { TipeSidang, StatusSidang } from '@/types';

type Jadwal = {
  id_jadwal: number;
  id_mahasiswa: string;
  tipe: TipeSidang;
  waktu_pelaksanaan: string;
  ruangan: string | null;
  status: StatusSidang;
  created_at: string;
  mahasiswa_nama?: string;
  mahasiswa_nim?: string;
};

type MhsOpt = { id: string; nama: string; nim: string; is_incomplete?: boolean };

const TIPE_OPTIONS: TipeSidang[] = ['seminar_proposal', 'seminar_hasil', 'sidang_akhir'];
const STATUS_OPTIONS: StatusSidang[] = ['dijadwalkan', 'selesai', 'dibatalkan'];

const TIPE_COLOR: Record<TipeSidang, string> = {
  seminar_proposal: 'bg-blue-500',
  seminar_hasil: 'bg-amber-500',
  sidang_akhir: 'bg-green-500',
};

export default function JadwalPage() {
  const supabase = useMemo(() => createClient(), []);
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [mhsOptions, setMhsOptions] = useState<MhsOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterTipe, setFilterTipe] = useState<TipeSidang | 'semua'>('semua');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    id_mahasiswa: '',
    tipe: 'seminar_proposal' as TipeSidang,
    waktu_pelaksanaan: '',
    ruangan: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [conflicts, setConflicts] = useState<
    { mahasiswa: string; tipe: TipeSidang; waktu: string }[]
  >([]);
  const [checkingConflicts, setCheckingConflicts] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [jadwalRes, profilesRes, mhsRes] = await Promise.all([
      supabase
        .from('jadwal_sidang')
        .select('*')
        .order('waktu_pelaksanaan', { ascending: false }),
      supabase.from('profiles').select('id, nama').eq('role', 'mahasiswa'),
      supabase.from('mahasiswa').select('id_mahasiswa, nim'),
    ]);

    const profiles = profilesRes.data ?? [];
    const mhsList = mhsRes.data ?? [];

    const merged: Jadwal[] = (jadwalRes.data ?? []).map((j) => {
      const p = profiles.find((x) => x.id === j.id_mahasiswa);
      const m = mhsList.find((x) => x.id_mahasiswa === j.id_mahasiswa);
      return {
        ...j,
        mahasiswa_nama: p?.nama,
        mahasiswa_nim: m?.nim,
      };
    });

    setJadwalList(merged);
    setMhsOptions(
      profiles.map((p) => {
        const m = mhsList.find((x) => x.id_mahasiswa === p.id);
        return {
          id: p.id,
          nama: p.nama,
          nim: m?.nim ?? '',
          is_incomplete: !m,
        };
      }),
    );
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!form.id_mahasiswa || !form.waktu_pelaksanaan) {
      setConflicts([]);
      return;
    }
    let cancelled = false;
    setCheckingConflicts(true);

    (async () => {
      const proposed = new Date(form.waktu_pelaksanaan).getTime();
      if (Number.isNaN(proposed)) {
        setConflicts([]);
        setCheckingConflicts(false);
        return;
      }
      // ±2h window
      const startIso = new Date(proposed - 2 * 60 * 60 * 1000).toISOString();
      const endIso = new Date(proposed + 2 * 60 * 60 * 1000).toISOString();

      const { data: myPenetapan } = await supabase
        .from('penetapan_dosen')
        .select('id_dosen')
        .eq('id_mahasiswa', form.id_mahasiswa);

      const dosenIds = (myPenetapan ?? []).map((p) => p.id_dosen);
      if (dosenIds.length === 0) {
        if (!cancelled) {
          setConflicts([]);
          setCheckingConflicts(false);
        }
        return;
      }

      const { data: otherPenetapan } = await supabase
        .from('penetapan_dosen')
        .select('id_mahasiswa')
        .in('id_dosen', dosenIds)
        .neq('id_mahasiswa', form.id_mahasiswa);

      const otherMhsIds = [...new Set((otherPenetapan ?? []).map((x) => x.id_mahasiswa))];
      if (otherMhsIds.length === 0) {
        if (!cancelled) {
          setConflicts([]);
          setCheckingConflicts(false);
        }
        return;
      }

      const { data: nearbyJadwal } = await supabase
        .from('jadwal_sidang')
        .select('id_mahasiswa, tipe, waktu_pelaksanaan')
        .in('id_mahasiswa', otherMhsIds)
        .gte('waktu_pelaksanaan', startIso)
        .lte('waktu_pelaksanaan', endIso)
        .neq('status', 'dibatalkan');

      const list = (nearbyJadwal ?? []).map((j) => ({
        mahasiswa:
          mhsOptions.find((m) => m.id === j.id_mahasiswa)?.nama ?? 'Mahasiswa lain',
        tipe: j.tipe as TipeSidang,
        waktu: j.waktu_pelaksanaan,
      }));

      if (!cancelled) {
        setConflicts(list);
        setCheckingConflicts(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [form.id_mahasiswa, form.waktu_pelaksanaan, supabase, mhsOptions]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.id_mahasiswa || !form.waktu_pelaksanaan) return;
    setSubmitting(true);
    const { error } = await supabase.from('jadwal_sidang').insert({
      id_mahasiswa: form.id_mahasiswa,
      tipe: form.tipe,
      waktu_pelaksanaan: new Date(form.waktu_pelaksanaan).toISOString(),
      ruangan: form.ruangan.trim() || null,
      status: 'dijadwalkan',
    });
    if (error) {
      if (error.code === '23503') {
        const m = mhsOptions.find(x => x.id === form.id_mahasiswa);
        alert(`Gagal: Mahasiswa "${m?.nama}" belum memiliki data di tabel mahasiswa (NIM kosong). Harap lengkapi profil mahasiswa terlebih dahulu.`);
      } else {
        alert('Gagal: ' + error.message);
      }
    } else {
      setShowModal(false);
      setForm({ id_mahasiswa: '', tipe: 'seminar_proposal', waktu_pelaksanaan: '', ruangan: '' });
      await fetchData();
    }
    setSubmitting(false);
  };

  const handleUpdateStatus = async (id: number, status: StatusSidang) => {
    if (!confirm(`Ubah status menjadi "${statusSidangLabel[status]}"?`)) return;
    setUpdatingId(id);
    await supabase.from('jadwal_sidang').update({ status }).eq('id_jadwal', id);
    setUpdatingId(null);
    await fetchData();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus jadwal ini?')) return;
    setUpdatingId(id);
    await supabase.from('jadwal_sidang').delete().eq('id_jadwal', id);
    setUpdatingId(null);
    await fetchData();
  };

  const counts: Record<string, number> = { semua: jadwalList.length };
  for (const t of TIPE_OPTIONS) counts[t] = jadwalList.filter((j) => j.tipe === t).length;

  const filtered =
    filterTipe === 'semua' ? jadwalList : jadwalList.filter((j) => j.tipe === filterTipe);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-neutral-900">
            Manajemen Jadwal
          </h1>
          <p className="text-neutral-500 mt-1 font-medium text-sm md:text-base">
            Atur jadwal seminar dan sidang skripsi mahasiswa.
          </p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus size={18} /> Tambah Jadwal
        </Button>
      </header>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['semua', ...TIPE_OPTIONS] as const).map((t) => (
          <button
            key={t}
            onClick={() => setFilterTipe(t)}
            className={`p-4 md:p-6 rounded-2xl md:rounded-3xl border text-left transition-all ${
              filterTipe === t
                ? 'border-black bg-black text-white'
                : 'bg-white border-neutral-100 hover:border-neutral-300'
            }`}
          >
            {t !== 'semua' && (
              <div
                className={`w-2 h-8 ${TIPE_COLOR[t]} rounded-full mb-3 ${filterTipe === t ? 'opacity-80' : ''}`}
              />
            )}
            <p
              className={`text-[10px] md:text-xs font-bold uppercase tracking-widest ${filterTipe === t ? 'text-neutral-300' : 'text-neutral-400'}`}
            >
              {t === 'semua' ? 'Semua' : tipeSidangLabel[t]}
            </p>
            <p className="text-2xl md:text-3xl font-black mt-1">{counts[t]}</p>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="animate-spin mx-auto text-neutral-400" size={24} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-14 h-14 bg-neutral-50 rounded-2xl flex items-center justify-center mx-auto text-neutral-300">
                <Calendar size={28} />
              </div>
              <p className="text-neutral-500 font-medium text-sm">Belum ada jadwal.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-neutral-50 text-neutral-400 text-[10px] md:text-xs font-bold uppercase tracking-widest">
                  <th className="px-4 md:px-6 py-3">Mahasiswa</th>
                  <th className="px-4 md:px-6 py-3">Tipe</th>
                  <th className="px-4 md:px-6 py-3">Waktu</th>
                  <th className="px-4 md:px-6 py-3">Ruangan</th>
                  <th className="px-4 md:px-6 py-3">Status</th>
                  <th className="px-4 md:px-6 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {filtered.map((j) => (
                  <tr key={j.id_jadwal} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-4 md:px-6 py-4">
                      <p className="font-bold text-neutral-900 text-sm">{j.mahasiswa_nama ?? '—'}</p>
                      <p className="text-xs text-neutral-400 font-mono">{j.mahasiswa_nim ?? '—'}</p>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${TIPE_COLOR[j.tipe]}`} />
                        <span className="text-xs font-bold text-neutral-700">
                          {tipeSidangLabel[j.tipe]}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-xs text-neutral-600">
                      <div className="flex items-center gap-1.5">
                        <Clock size={13} className="text-neutral-400" />
                        {formatDateTime(j.waktu_pelaksanaan)}
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-xs text-neutral-600">
                      {j.ruangan ? (
                        <div className="flex items-center gap-1.5">
                          <MapPin size={13} className="text-neutral-400" />
                          {j.ruangan}
                        </div>
                      ) : (
                        <span className="text-neutral-400 italic">—</span>
                      )}
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <select
                        className={`text-[10px] font-bold uppercase tracking-wider rounded-full px-2.5 py-1 border-0 outline-none cursor-pointer ${statusSidangColor[j.status]}`}
                        value={j.status}
                        disabled={updatingId === j.id_jadwal}
                        onChange={(e) =>
                          handleUpdateStatus(j.id_jadwal, e.target.value as StatusSidang)
                        }
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {statusSidangLabel[s]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(j.id_jadwal)}
                        disabled={updatingId === j.id_jadwal}
                        className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        {updatingId === j.id_jadwal ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={15} />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center p-0 md:p-4 z-50"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleCreate}
            className="bg-white w-full max-w-lg rounded-t-3xl md:rounded-3xl p-6 md:p-8 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-neutral-900">Tambah Jadwal</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-400"
              >
                <X size={20} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-400 mb-1.5">
                Mahasiswa
              </label>
              <select
                required
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-black outline-none text-sm bg-white"
                value={form.id_mahasiswa}
                onChange={(e) => setForm((p) => ({ ...p, id_mahasiswa: e.target.value }))}
              >
                <option value="">Pilih mahasiswa...</option>
                {mhsOptions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nama} {m.is_incomplete ? '(Profil Belum Lengkap)' : `(${m.nim || 'NIM?'})`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-400 mb-1.5">
                Tipe
              </label>
              <select
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-black outline-none text-sm bg-white"
                value={form.tipe}
                onChange={(e) => setForm((p) => ({ ...p, tipe: e.target.value as TipeSidang }))}
              >
                {TIPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {tipeSidangLabel[t]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-400 mb-1.5">
                Waktu Pelaksanaan
              </label>
              <input
                type="datetime-local"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-black outline-none text-sm"
                value={form.waktu_pelaksanaan}
                onChange={(e) => setForm((p) => ({ ...p, waktu_pelaksanaan: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-400 mb-1.5">
                Ruangan (opsional)
              </label>
              <input
                type="text"
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-black outline-none text-sm"
                placeholder="Contoh: Ruang Sidang B3"
                value={form.ruangan}
                onChange={(e) => setForm((p) => ({ ...p, ruangan: e.target.value }))}
              />
            </div>

            {checkingConflicts && (
              <p className="text-xs text-neutral-400 font-medium">Mengecek konflik jadwal…</p>
            )}

            {conflicts.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 flex items-start gap-2">
                <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={16} />
                <div className="text-xs text-amber-800 space-y-1">
                  <p className="font-bold">
                    {conflicts.length} jadwal dosen berbenturan dalam ±2 jam:
                  </p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {conflicts.slice(0, 4).map((c, i) => (
                      <li key={i}>
                        {c.mahasiswa} — {tipeSidangLabel[c.tipe]} @ {formatDateTime(c.waktu)}
                      </li>
                    ))}
                  </ul>
                  <p className="text-amber-700">
                    Tetap bisa disimpan, tapi pastikan dosen tidak bentrok.
                  </p>
                </div>
              </div>
            )}

            <Button type="submit" className="w-full py-3 mt-2" isLoading={submitting}>
              Buat Jadwal
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
