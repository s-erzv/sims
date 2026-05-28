'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/providers/AuthProvider';
import { Loader2, FileText, User } from 'lucide-react';
import {
  formatDate,
  statusJudulColor,
  statusJudulLabel,
  peranDosenLabel,
} from '@/lib/format';
import type { StatusJudul, PeranDosen } from '@/types';

type Row = {
  id_mahasiswa: string;
  nama: string;
  nim: string;
  peran: PeranDosen;
  judul_diajukan: string | null;
  judul_disetujui: string | null;
  judul_status: StatusJudul | null;
  tanggal_pengajuan: string | null;
  total_bimbingan: number;
};

export default function ReviewJudulPage() {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    const [penetapanRes, profilesRes, mhsRes, judulRes, bimbinganCountRes] = await Promise.all([
      supabase
        .from('penetapan_dosen')
        .select('id_mahasiswa, peran')
        .eq('id_dosen', user.id)
        .in('peran', ['pembimbing_1', 'pembimbing_2']),
      supabase.from('profiles').select('id, nama').eq('role', 'mahasiswa'),
      supabase.from('mahasiswa').select('id_mahasiswa, nim'),
      supabase
        .from('judul')
        .select('id_mahasiswa, status, judul_diajukan, judul_disetujui, tanggal_pengajuan')
        .order('tanggal_pengajuan', { ascending: false }),
      supabase
        .from('bimbingan')
        .select('id_mahasiswa')
        .eq('id_dosen', user.id),
    ]);

    const penetapan = penetapanRes.data ?? [];
    const profiles = profilesRes.data ?? [];
    const mhsList = mhsRes.data ?? [];
    const judulList = judulRes.data ?? [];
    const bimbinganRaw = bimbinganCountRes.data ?? [];

    const latestJudul = new Map<string, (typeof judulList)[0]>();
    for (const j of judulList) {
      if (!latestJudul.has(j.id_mahasiswa)) latestJudul.set(j.id_mahasiswa, j);
    }

    const bimbinganCount = new Map<string, number>();
    for (const b of bimbinganRaw) {
      bimbinganCount.set(b.id_mahasiswa, (bimbinganCount.get(b.id_mahasiswa) ?? 0) + 1);
    }

    const result: Row[] = penetapan.map((p) => {
      const profile = profiles.find((x) => x.id === p.id_mahasiswa);
      const mhs = mhsList.find((x) => x.id_mahasiswa === p.id_mahasiswa);
      const j = latestJudul.get(p.id_mahasiswa);
      return {
        id_mahasiswa: p.id_mahasiswa,
        nama: profile?.nama ?? '—',
        nim: mhs?.nim ?? '—',
        peran: p.peran as PeranDosen,
        judul_diajukan: j?.judul_diajukan ?? null,
        judul_disetujui: j?.judul_disetujui ?? null,
        judul_status: (j?.status as StatusJudul) ?? null,
        tanggal_pengajuan: j?.tanggal_pengajuan ?? null,
        total_bimbingan: bimbinganCount.get(p.id_mahasiswa) ?? 0,
      };
    });

    setRows(result);
    setLoading(false);
  }, [user, supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900">
          Review Judul Mahasiswa
        </h1>
        <p className="text-neutral-500 mt-1 text-sm md:text-base">
          Status judul skripsi mahasiswa dalam bimbingan Anda.
        </p>
      </header>

      {loading ? (
        <div className="p-12 text-center">
          <Loader2 className="animate-spin mx-auto text-neutral-400" size={24} />
        </div>
      ) : rows.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-12 text-center">
          <div className="w-14 h-14 bg-neutral-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-neutral-300">
            <User size={28} />
          </div>
          <p className="text-neutral-500 font-medium">
            Anda belum ditugaskan sebagai pembimbing untuk mahasiswa manapun.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((r) => (
            <div
              key={r.id_mahasiswa + r.peran}
              className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 md:p-6"
            >
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="w-11 h-11 bg-neutral-100 rounded-xl flex items-center justify-center font-bold text-neutral-600 text-sm uppercase">
                    {r.nama.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-neutral-900">{r.nama}</p>
                    <p className="text-xs text-neutral-400 font-mono">{r.nim}</p>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                      {peranDosenLabel[r.peran]}
                    </span>
                  </div>
                </div>

                <div className="flex-1 min-w-0 space-y-3">
                  {r.judul_diajukan ? (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        {r.judul_status && (
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusJudulColor[r.judul_status]}`}
                          >
                            {statusJudulLabel[r.judul_status]}
                          </span>
                        )}
                        {r.tanggal_pengajuan && (
                          <span className="text-xs text-neutral-400">
                            Diajukan {formatDate(r.tanggal_pengajuan)}
                          </span>
                        )}
                      </div>
                      <div className="bg-neutral-50 rounded-xl border border-neutral-100 p-4">
                        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">
                          {r.judul_status === 'disetujui' ? 'Judul Disetujui' : 'Judul Diajukan'}
                        </p>
                        <p className="text-sm font-medium text-neutral-800 leading-relaxed">
                          {r.judul_status === 'disetujui'
                            ? (r.judul_disetujui ?? r.judul_diajukan)
                            : r.judul_diajukan}
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-neutral-400 text-sm">
                      <FileText size={16} />
                      <span>Belum mengajukan judul</span>
                    </div>
                  )}

                  <div className="text-xs text-neutral-500 font-medium">
                    Total bimbingan bersama Anda:{' '}
                    <span className="font-bold text-neutral-900">{r.total_bimbingan} sesi</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
