'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/ui/PageHeader';
import { FileText, Clock, CheckCircle2, Send, AlertTriangle, XCircle, RefreshCcw } from 'lucide-react';
import { formatDate, statusJudulLabel } from '@/lib/format';
import type { StatusJudul, Judul } from '@/types';
import { cn } from '@/lib/cn';

const MAX_LEN = 250;

const STEPS: { key: 'diajukan' | 'direview' | 'keputusan'; label: string }[] = [
  { key: 'diajukan', label: 'Diajukan' },
  { key: 'direview', label: 'Direview Koordinator' },
  { key: 'keputusan', label: 'Keputusan' },
];

export default function JudulPage() {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);

  const [judul, setJudul] = useState<Judul | null>(null);
  const [isMahasiswaRegistered, setIsMahasiswaRegistered] = useState(true);
  const [approvedTitles, setApprovedTitles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newJudul, setNewJudul] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      const [myRes, approvedRes, mhsRes] = await Promise.all([
        supabase
          .from('judul')
          .select('*')
          .eq('id_mahasiswa', user.id)
          .order('tanggal_pengajuan', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('judul')
          .select('judul_disetujui')
          .eq('status', 'disetujui')
          .not('judul_disetujui', 'is', null),
        supabase
          .from('mahasiswa')
          .select('id_mahasiswa')
          .eq('id_mahasiswa', user.id)
          .maybeSingle(),
      ]);

      if (cancelled) return;
      setJudul((myRes.data as Judul | null) ?? null);
      setApprovedTitles(
        ((approvedRes.data as { judul_disetujui: string }[] | null) ?? []).map(
          (r) => r.judul_disetujui,
        ),
      );
      setIsMahasiswaRegistered(!!mhsRes.data);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [user, supabase]);

  const dupMatches = useMemo(() => {
    const text = newJudul.toLowerCase().trim();
    if (text.length < 8) return [] as string[];
    const tokens = text.split(/\s+/).filter((t) => t.length > 3);
    if (tokens.length === 0) return [];
    return approvedTitles
      .filter((t) => {
        const hay = t.toLowerCase();
        return tokens.some((tok) => hay.includes(tok));
      })
      .slice(0, 3);
  }, [newJudul, approvedTitles]);

  const showForm = !judul || judul.status === 'ditolak';
  const canResubmit = judul?.status === 'ditolak' || judul?.status === 'revisi';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) return;
    if (newJudul.trim().length < 10) {
      setError('Judul minimal 10 karakter.');
      return;
    }
    setSubmitting(true);

    const { error: insertError } = await supabase.from('judul').insert({
      id_mahasiswa: user.id,
      judul_diajukan: newJudul.trim(),
      status: 'menunggu',
    });

    if (insertError) {
      if (insertError.code === '23503') {
        setError('Gagal: Profil Anda belum lengkap di tabel mahasiswa (NIM kosong). Silakan hubungi admin untuk melengkapi data Anda.');
      } else {
        setError(insertError.message);
      }
      setSubmitting(false);
      return;
    }

    setNewJudul('');
    const { data: refreshed } = await supabase
      .from('judul')
      .select('*')
      .eq('id_mahasiswa', user.id)
      .order('tanggal_pengajuan', { ascending: false })
      .limit(1)
      .maybeSingle();
    setJudul((refreshed as Judul | null) ?? null);
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 bg-neutral-100 rounded-lg w-1/3" />
        <div className="h-64 bg-neutral-100 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <PageHeader
        title="Judul Skripsi"
        description="Ajukan dan pantau status judul skripsi Anda."
      />

      {judul && <StatusTracker status={judul.status as StatusJudul} />}

      {showForm ? (
        <Card padding="lg">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileText size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-900">
                {canResubmit ? 'Ajukan Ulang Judul' : 'Ajukan Judul Baru'}
              </h2>
              <p className="text-xs text-neutral-500 font-medium">
                Tuliskan judul yang spesifik dan jelas.
              </p>
            </div>
          </div>

          {judul?.status === 'ditolak' && judul.catatan_koordinator && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-100 flex items-start gap-3">
              <XCircle className="text-red-600 shrink-0 mt-0.5" size={18} />
              <div>
                <p className="text-sm font-bold text-red-800">
                  Pengajuan sebelumnya ditolak
                </p>
                <p className="text-sm text-red-700 mt-1 italic">
                  &ldquo;{judul.catatan_koordinator}&rdquo;
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-widest text-neutral-400">
                  Judul yang Diajukan
                </label>
                <span
                  className={cn(
                    'text-xs font-medium',
                    newJudul.length > MAX_LEN ? 'text-red-500' : 'text-neutral-400',
                  )}
                >
                  {newJudul.length} / {MAX_LEN}
                </span>
              </div>
              <textarea
                required
                maxLength={MAX_LEN}
                className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-neutral-900 min-h-[140px]"
                placeholder="Contoh: Implementasi Smart Contract pada Sistem Manajemen Kredensial Akademik Berbasis Sui Blockchain"
                value={newJudul}
                onChange={(e) => setNewJudul(e.target.value)}
              />
            </div>

            {dupMatches.length > 0 && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 space-y-2">
                <div className="flex items-center gap-2 text-amber-700 text-sm font-bold">
                  <AlertTriangle size={16} />
                  Mirip dengan {dupMatches.length} judul yang sudah disetujui
                </div>
                <ul className="text-xs text-amber-800 list-disc pl-5 space-y-1">
                  {dupMatches.map((m, i) => (
                    <li key={i} className="line-clamp-2">{m}</li>
                  ))}
                </ul>
                <p className="text-xs text-amber-700">
                  Pertimbangkan untuk membuat judul lebih spesifik atau ambil sudut pandang yang berbeda.
                </p>
              </div>
            )}

            {!isMahasiswaRegistered && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-100 flex items-start gap-3">
                <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={18} />
                <div className="text-sm text-red-800">
                  <p className="font-bold">Profil Belum Lengkap</p>
                  <p className="mt-1">
                    Anda belum terdaftar di tabel mahasiswa. Silakan hubungi admin atau lengkapi
                    profil Anda agar bisa mengajukan judul.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full py-3"
              isLoading={submitting}
            >
              <Send size={18} />
              Kirim Pengajuan
            </Button>
          </form>
        </Card>
      ) : (
        <Card padding="lg">
          <div className="flex items-center justify-between mb-6">
            <Badge
              variant={
                judul!.status === 'disetujui'
                  ? 'success'
                  : judul!.status === 'revisi'
                    ? 'warning'
                    : 'info'
              }
            >
              {statusJudulLabel[judul!.status as StatusJudul]}
            </Badge>
            <span className="text-xs text-neutral-400 font-medium">
              Diajukan {formatDate(judul!.tanggal_pengajuan)}
            </span>
          </div>

          <p className="text-xs font-bold uppercase tracking-widest text-neutral-400">
            Judul Skripsi
          </p>
          <p className="text-base md:text-lg font-bold text-neutral-900 leading-relaxed mt-2">
            {judul!.status === 'disetujui' && judul!.judul_disetujui
              ? judul!.judul_disetujui
              : judul!.judul_diajukan}
          </p>

          {judul!.judul_disetujui &&
            judul!.judul_disetujui !== judul!.judul_diajukan && (
              <div className="mt-3 p-3 rounded-xl bg-neutral-50 border border-neutral-100">
                <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                  Judul Awal
                </p>
                <p className="text-sm text-neutral-600 mt-1">{judul!.judul_diajukan}</p>
              </div>
            )}

          {judul!.catatan_koordinator && (
            <div className="mt-6 p-4 rounded-2xl bg-neutral-50 border border-neutral-100">
              <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-1">
                Catatan Koordinator
              </p>
              <p className="text-sm text-neutral-700 italic">
                &ldquo;{judul!.catatan_koordinator}&rdquo;
              </p>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-neutral-100 flex items-center gap-2 text-sm">
            {judul!.status === 'disetujui' ? (
              <>
                <CheckCircle2 className="text-emerald-600" size={18} />
                <span className="text-neutral-700 font-medium">
                  Judul Anda disetujui. Silakan mulai bimbingan.
                </span>
              </>
            ) : judul!.status === 'revisi' ? (
              <>
                <RefreshCcw className="text-amber-600" size={18} />
                <span className="text-neutral-700 font-medium">
                  Koordinator meminta revisi judul.
                </span>
              </>
            ) : (
              <>
                <Clock className="text-blue-600" size={18} />
                <span className="text-neutral-700 font-medium">
                  Menunggu review dari Koordinator Skripsi.
                </span>
              </>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

function StatusTracker({ status }: { status: StatusJudul }) {
  const activeIdx =
    status === 'menunggu' ? 1 : status === 'disetujui' || status === 'ditolak' || status === 'revisi' ? 2 : 0;

  return (
    <div className="flex items-center gap-2">
      {STEPS.map((step, i) => {
        const reached = i <= activeIdx;
        const isFinal = i === STEPS.length - 1 && i === activeIdx;
        return (
          <div key={step.key} className="flex items-center gap-2 flex-1">
            <div
              className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0',
                isFinal && status === 'disetujui' && 'bg-emerald-500 text-white',
                isFinal && status === 'ditolak' && 'bg-red-500 text-white',
                isFinal && status === 'revisi' && 'bg-amber-500 text-white',
                !isFinal && reached && 'bg-indigo-600 text-white',
                !reached && 'bg-neutral-200 text-neutral-500',
              )}
            >
              {i + 1}
            </div>
            <span
              className={cn(
                'text-[11px] font-bold uppercase tracking-wider',
                reached ? 'text-neutral-900' : 'text-neutral-400',
              )}
            >
              {isFinal ? statusJudulLabel[status] : step.label}
            </span>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  'flex-1 h-px',
                  i < activeIdx ? 'bg-indigo-600' : 'bg-neutral-200',
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
