'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { UploadZone } from '@/components/bimbingan/UploadZone';
import { Card } from '@/components/ui/Card';
import { peranDosenLabel } from '@/lib/format';
import type { PeranDosen } from '@/types';

type DosenOption = {
  id_dosen: string;
  nama: string;
  peran: PeranDosen;
};

const STORAGE_BUCKET = 'sims-documents';

export default function BaruBimbinganPage() {
  const { user } = useAuth();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [dosenList, setDosenList] = useState<DosenOption[]>([]);
  const [isMahasiswaRegistered, setIsMahasiswaRegistered] = useState(true);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    id_dosen: '',
    catatan: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      const [penetapanRes, mhsRes] = await Promise.all([
        supabase
          .from('penetapan_dosen')
          .select('id_dosen, peran')
          .eq('id_mahasiswa', user.id)
          .in('peran', ['pembimbing_1', 'pembimbing_2']),
        supabase
          .from('mahasiswa')
          .select('id_mahasiswa')
          .eq('id_mahasiswa', user.id)
          .maybeSingle(),
      ]);

      const penetapan = penetapanRes.data;
      const dosenIds = (penetapan ?? []).map((p) => p.id_dosen);

      if (dosenIds.length === 0) {
        if (!cancelled) {
          setDosenList([]);
          setIsMahasiswaRegistered(!!mhsRes.data);
          setLoading(false);
        }
        return;
      }

      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, nama')
        .in('id', dosenIds);

      const profileMap = new Map((profiles ?? []).map((p) => [p.id, p.nama]));
      const merged: DosenOption[] = (penetapan ?? []).map((p) => ({
        id_dosen: p.id_dosen,
        peran: p.peran as PeranDosen,
        nama: profileMap.get(p.id_dosen) ?? '—',
      }));

      if (!cancelled) {
        setDosenList(merged);
        setIsMahasiswaRegistered(!!mhsRes.data);
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!user) return;
    if (!formData.id_dosen) {
      setFormError('Pilih dosen pembimbing terlebih dulu.');
      return;
    }
    if (!formData.catatan.trim()) {
      setFormError('Tulis catatan untuk dosen.');
      return;
    }
    if (!file) {
      setFormError('Lampirkan dokumen draf skripsi.');
      return;
    }

    setSubmitting(true);
    try {
      // 1. Create bimbingan row first to get id_bimbingan
      const { data: bimbinganRow, error: bimbinganError } = await supabase
        .from('bimbingan')
        .insert({
          id_mahasiswa: user.id,
          id_dosen: formData.id_dosen,
          catatan_mahasiswa: formData.catatan.trim(),
          status: 'menunggu_review',
        })
        .select()
        .single();

      if (bimbinganError || !bimbinganRow) {
        if (bimbinganError?.code === '23503') {
          throw new Error('Profil Anda belum lengkap di tabel mahasiswa (NIM kosong). Harap hubungi admin.');
        }
        throw bimbinganError || new Error('Gagal membuat bimbingan.');
      }

      const id_bimbingan = bimbinganRow.id_bimbingan as number;
      const versi = 1;
      const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
      const path = `bimbingan/${id_bimbingan}/v${versi}_${safeName}`;

      // 2. Upload file
      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, { upsert: false });

      if (uploadError) {
        // Roll back bimbingan if upload fails
        await supabase.from('bimbingan').delete().eq('id_bimbingan', id_bimbingan);
        throw uploadError;
      }

      // 3. Create dokumen row
      const { error: docError } = await supabase.from('dokumen').insert({
        id_bimbingan,
        nama_file_asli: file.name,
        path_file: path,
        versi,
      });

      if (docError) throw docError;

      router.push('/dashboard/bimbingan');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan.';
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <Link
          href="/dashboard/bimbingan"
          className="inline-flex items-center gap-2 text-neutral-500 hover:text-indigo-600 text-sm font-medium mb-4 transition-colors"
        >
          <ArrowLeft size={16} />
          Kembali ke Bimbingan
        </Link>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-neutral-900">
          Mulai Sesi Bimbingan
        </h1>
        <p className="text-neutral-500 mt-1 font-medium text-sm">
          Unggah draf skripsi dan berikan catatan untuk dosen pembimbing.
        </p>
      </div>

      <Card padding="lg">
        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-neutral-100 rounded-lg" />
            <div className="h-24 bg-neutral-100 rounded-lg" />
            <div className="h-32 bg-neutral-100 rounded-lg" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isMahasiswaRegistered && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
                <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={18} />
                <div className="text-sm text-red-800">
                  <p className="font-bold">Profil Belum Lengkap.</p>
                  <p className="mt-1">
                    Anda belum terdaftar di tabel mahasiswa. Sesi bimbingan mungkin gagal disimpan.
                  </p>
                </div>
              </div>
            )}

            {dosenList.length === 0 ? (
              <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-3">
                <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={18} />
                <div className="text-sm text-amber-800">
                  <p className="font-bold">Dosen pembimbing belum ditetapkan.</p>
                  <p className="mt-1">
                    Anda baru bisa mengajukan bimbingan setelah Koordinator menetapkan Pembimbing I/II.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                    Dosen Pembimbing
                  </label>
...
              <select
                required
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm bg-white"
                value={formData.id_dosen}
                onChange={(e) => setFormData({ ...formData, id_dosen: e.target.value })}
              >
                <option value="">Pilih dosen...</option>
                {dosenList.map((d) => (
                  <option key={d.id_dosen} value={d.id_dosen}>
                    {d.nama} · {peranDosenLabel[d.peran]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                Catatan Mahasiswa
              </label>
              <textarea
                required
                className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm min-h-[120px]"
                placeholder="Bagian mana yang ingin direview? Apa progress sejak bimbingan sebelumnya?"
                value={formData.catatan}
                onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                Dokumen Skripsi
              </label>
              <UploadZone file={file} onChange={setFile} />
            </div>

            {formError && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2">
                <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={16} />
                <p className="text-sm text-red-700">{formError}</p>
              </div>
            )}

            <Button type="submit" className="w-full py-3" isLoading={submitting}>
              Ajukan Bimbingan
            </Button>
          </>
        )}
      </form>
    )}
  </Card>
</div>
  );
}
