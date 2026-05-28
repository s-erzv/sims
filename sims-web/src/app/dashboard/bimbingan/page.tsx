'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Plus, MessageSquare, FileText } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { formatDateTime, statusBimbinganLabel } from '@/lib/format';
import type { StatusBimbingan } from '@/types';

type BimbinganRow = {
  id_bimbingan: number;
  id_dosen: string;
  catatan_mahasiswa: string;
  catatan_dosen: string | null;
  status: StatusBimbingan;
  tanggal_bimbingan: string;
  dosen_nama: string;
  latest_doc?: { nama: string; versi: number };
};

const badgeFor = (s: StatusBimbingan) =>
  s === 'disetujui' ? 'success' : s === 'perlu_revisi' ? 'danger' : 'warning';

export default function BimbinganPage() {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [sessions, setSessions] = useState<BimbinganRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      const { data: bimb } = await supabase
        .from('bimbingan')
        .select('*')
        .eq('id_mahasiswa', user.id)
        .order('tanggal_bimbingan', { ascending: false });

      const rows = (bimb ?? []) as BimbinganRow[];
      const dosenIds = [...new Set(rows.map((r) => r.id_dosen))];
      const bimbinganIds = rows.map((r) => r.id_bimbingan);

      const [profilesRes, docsRes] = await Promise.all([
        dosenIds.length
          ? supabase.from('profiles').select('id, nama').in('id', dosenIds)
          : Promise.resolve({ data: [] }),
        bimbinganIds.length
          ? supabase
              .from('dokumen')
              .select('id_bimbingan, nama_file_asli, versi, diunggah_pada')
              .in('id_bimbingan', bimbinganIds)
              .order('versi', { ascending: false })
          : Promise.resolve({ data: [] }),
      ]);

      const dosenMap = new Map(
        ((profilesRes.data as { id: string; nama: string }[]) ?? []).map((p) => [p.id, p.nama]),
      );

      const docs = (docsRes.data as
        | { id_bimbingan: number; nama_file_asli: string; versi: number }[]
        | null) ?? [];

      const latestDocByBimb = new Map<number, { nama: string; versi: number }>();
      for (const d of docs) {
        if (!latestDocByBimb.has(d.id_bimbingan)) {
          latestDocByBimb.set(d.id_bimbingan, { nama: d.nama_file_asli, versi: d.versi });
        }
      }

      const merged = rows.map((r) => ({
        ...r,
        dosen_nama: dosenMap.get(r.id_dosen) ?? '—',
        latest_doc: latestDocByBimb.get(r.id_bimbingan),
      }));

      if (!cancelled) {
        setSessions(merged);
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, supabase]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 bg-neutral-100 rounded-lg w-1/3" />
        <div className="h-32 bg-neutral-100 rounded-3xl" />
        <div className="h-32 bg-neutral-100 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Bimbingan Skripsi"
        description="Kelola sesi bimbingan dan unggah dokumen revisi."
        action={
          <Link href="/dashboard/bimbingan/baru">
            <Button>
              <Plus size={18} />
              Mulai Bimbingan
            </Button>
          </Link>
        }
      />

      {sessions.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={MessageSquare}
            title="Belum ada sesi bimbingan"
            description='Klik "Mulai Bimbingan" untuk mengajukan sesi pertama Anda.'
          />
        </Card>
      ) : (
        <div className="grid gap-4">
          {sessions.map((session) => (
            <Card key={session.id_bimbingan} hover padding="lg">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <FileText size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                      Pembimbing
                    </p>
                    <h3 className="font-bold text-neutral-900">{session.dosen_nama}</h3>
                    <p className="text-xs text-neutral-500 font-medium">
                      {formatDateTime(session.tanggal_bimbingan)}
                    </p>
                  </div>
                </div>
                <Badge variant={badgeFor(session.status)} size="sm">
                  {statusBimbinganLabel[session.status]}
                </Badge>
              </div>

              <div className="space-y-3">
                <div className="bg-neutral-50 p-4 rounded-2xl">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-1">
                    Catatan Anda
                  </p>
                  <p className="text-sm text-neutral-700 whitespace-pre-line">
                    {session.catatan_mahasiswa}
                  </p>
                </div>

                {session.catatan_dosen && (
                  <div className="bg-neutral-900 text-white p-4 rounded-2xl">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-1">
                      Feedback Dosen
                    </p>
                    <p className="text-sm whitespace-pre-line">{session.catatan_dosen}</p>
                  </div>
                )}

                {session.latest_doc && (
                  <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
                    <FileText size={13} />
                    <span className="truncate">{session.latest_doc.nama}</span>
                    <Badge variant="indigo" size="sm">v{session.latest_doc.versi}</Badge>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
