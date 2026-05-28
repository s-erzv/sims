'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/providers/AuthProvider';
import { Button } from '@/components/ui/Button';
import {
  Calendar,
  MapPin,
  Clock,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Loader2,
} from 'lucide-react';
import {
  formatDateTime,
  statusSidangColor,
  statusSidangLabel,
  tipeSidangLabel,
  hitungNilaiTotal,
} from '@/lib/format';
import type { TipeSidang, StatusSidang } from '@/types';

type Jadwal = {
  id_jadwal: number;
  id_mahasiswa: string;
  tipe: TipeSidang;
  waktu_pelaksanaan: string;
  ruangan: string | null;
  status: StatusSidang;
  mahasiswa_nama?: string;
  mahasiswa_nim?: string;
  penilaian_saya?: PenilaianRow | null;
};

type PenilaianRow = {
  id_penilaian: number;
  nilai_penguasaan: number;
  nilai_metodologi: number;
  nilai_presentasi: number;
  nilai_dokumen: number;
  nilai_total: number;
};

type SliderKey = 'nilai_penguasaan' | 'nilai_metodologi' | 'nilai_presentasi' | 'nilai_dokumen';

const SLIDER_FIELDS: { key: SliderKey; label: string; bobot: number }[] = [
  { key: 'nilai_penguasaan', label: 'Penguasaan Materi', bobot: 30 },
  { key: 'nilai_metodologi', label: 'Metodologi', bobot: 30 },
  { key: 'nilai_presentasi', label: 'Presentasi', bobot: 20 },
  { key: 'nilai_dokumen', label: 'Dokumen', bobot: 20 },
];

export default function SidangPage() {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [nilaiForm, setNilaiForm] = useState<Record<SliderKey, number>>({
    nilai_penguasaan: 75,
    nilai_metodologi: 75,
    nilai_presentasi: 75,
    nilai_dokumen: 75,
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    const [penetapanRes, profilesRes, mhsRes] = await Promise.all([
      supabase.from('penetapan_dosen').select('id_mahasiswa').eq('id_dosen', user.id),
      supabase.from('profiles').select('id, nama').eq('role', 'mahasiswa'),
      supabase.from('mahasiswa').select('id_mahasiswa, nim'),
    ]);

    const assignedIds = (penetapanRes.data ?? []).map((r) => r.id_mahasiswa);

    if (assignedIds.length === 0) {
      setJadwalList([]);
      setLoading(false);
      return;
    }

    const [jadwalRes, penilaianRes] = await Promise.all([
      supabase
        .from('jadwal_sidang')
        .select('*')
        .in('id_mahasiswa', assignedIds)
        .order('waktu_pelaksanaan', { ascending: false }),
      supabase
        .from('penilaian')
        .select('*')
        .eq('id_dosen_penilai', user.id),
    ]);

    const profiles = profilesRes.data ?? [];
    const mhsList = mhsRes.data ?? [];

    const merged: Jadwal[] = (jadwalRes.data ?? []).map((j) => ({
      ...j,
      mahasiswa_nama: profiles.find((p) => p.id === j.id_mahasiswa)?.nama,
      mahasiswa_nim: mhsList.find((m) => m.id_mahasiswa === j.id_mahasiswa)?.nim,
      penilaian_saya: (penilaianRes.data ?? []).find((p) => p.id_jadwal === j.id_jadwal) ?? null,
    }));

    setJadwalList(merged);
    setLoading(false);
  }, [user, supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleExpand = (id: number, existing?: PenilaianRow | null) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);
    if (existing) {
      setNilaiForm({
        nilai_penguasaan: existing.nilai_penguasaan,
        nilai_metodologi: existing.nilai_metodologi,
        nilai_presentasi: existing.nilai_presentasi,
        nilai_dokumen: existing.nilai_dokumen,
      });
    } else {
      setNilaiForm({ nilai_penguasaan: 75, nilai_metodologi: 75, nilai_presentasi: 75, nilai_dokumen: 75 });
    }
  };

  const submitNilai = async (jadwal: Jadwal) => {
    if (!user) return;
    setSubmitting(true);

    const payload = {
      id_jadwal: jadwal.id_jadwal,
      id_dosen_penilai: user.id,
      ...nilaiForm,
    };

    const { error } = jadwal.penilaian_saya
      ? await supabase
          .from('penilaian')
          .update(payload)
          .eq('id_penilaian', jadwal.penilaian_saya.id_penilaian)
      : await supabase.from('penilaian').insert(payload);

    if (error) {
      alert('Gagal menyimpan nilai: ' + error.message);
    } else {
      setExpandedId(null);
      await fetchData();
    }
    setSubmitting(false);
  };

  const previewTotal = hitungNilaiTotal(
    nilaiForm.nilai_penguasaan,
    nilaiForm.nilai_metodologi,
    nilaiForm.nilai_presentasi,
    nilaiForm.nilai_dokumen,
  );

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900">
          Jadwal Sidang
        </h1>
        <p className="text-neutral-500 mt-1 text-sm md:text-base">
          Jadwal sidang mahasiswa bimbingan Anda. Klik untuk input nilai.
        </p>
      </header>

      {loading ? (
        <div className="p-12 text-center">
          <Loader2 className="animate-spin mx-auto text-neutral-400" size={24} />
        </div>
      ) : jadwalList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-12 text-center">
          <div className="w-14 h-14 bg-neutral-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-neutral-300">
            <Calendar size={28} />
          </div>
          <p className="text-neutral-500 font-medium">Belum ada jadwal sidang.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jadwalList.map((j) => {
            const isOpen = expandedId === j.id_jadwal;
            const sudahNilai = !!j.penilaian_saya;
            return (
              <div
                key={j.id_jadwal}
                className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden"
              >
                <div className="p-5 md:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
                          {tipeSidangLabel[j.tipe]}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusSidangColor[j.status]}`}
                        >
                          {statusSidangLabel[j.status]}
                        </span>
                        {sudahNilai && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-100 text-green-700">
                            Nilai: {j.penilaian_saya!.nilai_total.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <p className="font-bold text-neutral-900">{j.mahasiswa_nama ?? '—'}</p>
                      <p className="text-xs text-neutral-400 font-mono mt-0.5">{j.mahasiswa_nim ?? '—'}</p>
                      <div className="flex flex-wrap gap-4 mt-3 text-xs text-neutral-500">
                        <span className="flex items-center gap-1.5">
                          <Clock size={13} /> {formatDateTime(j.waktu_pelaksanaan)}
                        </span>
                        {j.ruangan && (
                          <span className="flex items-center gap-1.5">
                            <MapPin size={13} /> {j.ruangan}
                          </span>
                        )}
                      </div>
                    </div>
                    {j.status !== 'dibatalkan' && (
                      <button
                        onClick={() => toggleExpand(j.id_jadwal, j.penilaian_saya)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-neutral-600 bg-neutral-100 hover:bg-black hover:text-white rounded-lg transition-colors shrink-0"
                      >
                        {sudahNilai ? 'Edit Nilai' : 'Input Nilai'}
                        {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-neutral-100 bg-neutral-50 p-5 md:p-6 space-y-5">
                    {SLIDER_FIELDS.map(({ key, label, bobot }) => (
                      <div key={key}>
                        <div className="flex justify-between mb-1.5">
                          <label className="text-xs font-bold text-neutral-700">
                            {label}{' '}
                            <span className="text-neutral-400 font-normal">({bobot}%)</span>
                          </label>
                          <span className="text-sm font-black text-neutral-900 w-8 text-right">
                            {nilaiForm[key]}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={nilaiForm[key]}
                          onChange={(e) =>
                            setNilaiForm((p) => ({ ...p, [key]: Number(e.target.value) }))
                          }
                          className="w-full accent-black h-2 rounded-full"
                        />
                      </div>
                    ))}

                    <div className="flex items-center justify-between p-4 bg-black rounded-2xl text-white">
                      <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">
                        Nilai Total
                      </span>
                      <span className="text-3xl font-black">{previewTotal.toFixed(1)}</span>
                    </div>

                    <Button
                      className="w-full py-3"
                      onClick={() => submitNilai(j)}
                      isLoading={submitting}
                    >
                      <CheckCircle size={18} />
                      {j.penilaian_saya ? 'Perbarui Nilai' : 'Simpan Nilai'}
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
