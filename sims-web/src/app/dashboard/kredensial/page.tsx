'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Award, ExternalLink, Hash, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { milestoneNames, formatDate, inisial } from '@/lib/format';
import { suiExplorerObjectUrl } from '@/lib/sui';
import type { SbtTransaction } from '@/types';

type ProfileData = {
  nama: string;
  email: string;
  role: string;
  username: string;
};

type MahasiswaData = {
  nim: string;
  angkatan: number;
  status_skripsi: string;
};

export default function KredensialPage() {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [mhs, setMhs] = useState<MahasiswaData | null>(null);
  const [tokens, setTokens] = useState<SbtTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    (async () => {
      const [profileRes, mhsRes, tokenRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('nama, email, role, username')
          .eq('id', user.id)
          .single(),
        supabase
          .from('mahasiswa')
          .select('nim, angkatan, status_skripsi')
          .eq('id_mahasiswa', user.id)
          .maybeSingle(),
        supabase
          .from('sbt_transactions')
          .select('*')
          .eq('id_mahasiswa', user.id)
          .order('milestone_type', { ascending: true }),
      ]);

      if (cancelled) return;
      setProfile(profileRes.data as ProfileData | null);
      setMhs(mhsRes.data as MahasiswaData | null);
      setTokens((tokenRes.data as SbtTransaction[] | null) ?? []);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [user, supabase]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 bg-neutral-100 rounded-lg w-1/3" />
        <div className="h-40 bg-neutral-100 rounded-3xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-72 bg-neutral-100 rounded-3xl" />
          <div className="h-72 bg-neutral-100 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Profil & Kredensial"
        description="Identitas akademik dan sertifikat SBT yang bisa diverifikasi pihak ketiga."
      />

      <Card padding="lg">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white text-2xl font-black flex items-center justify-center shrink-0">
            {inisial(profile?.nama)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge variant="indigo" size="sm">
                {profile?.role}
              </Badge>
              {mhs && (
                <Badge variant="neutral" size="sm">
                  {mhs.status_skripsi}
                </Badge>
              )}
            </div>
            <h2 className="text-2xl font-black tracking-tight text-neutral-900">
              {profile?.nama}
            </h2>
            <p className="text-sm text-neutral-500 font-medium">{profile?.email}</p>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-neutral-100 grid grid-cols-2 md:grid-cols-3 gap-4">
          <InfoCell label="Username" value={profile?.username ?? '—'} />
          {mhs && (
            <>
              <InfoCell label="NIM" value={mhs.nim} mono />
              <InfoCell label="Angkatan" value={mhs.angkatan.toString()} />
            </>
          )}
        </div>
      </Card>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-neutral-900">Sertifikat SBT</h3>
          <span className="text-xs font-medium text-neutral-500">
            {tokens.length} dari 6 milestone
          </span>
        </div>

        {tokens.length === 0 ? (
          <Card padding="none">
            <EmptyState
              icon={Award}
              title="Belum ada kredensial"
              description="Sertifikat SBT Anda akan muncul setelah milestone diselesaikan."
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tokens.map((token) => (
              <CredentialCard key={token.id_transaksi} token={token} ownerName={profile?.nama} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoCell({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">{label}</p>
      <p
        className={
          'text-sm font-bold text-neutral-900 mt-0.5 truncate' + (mono ? ' font-mono' : '')
        }
      >
        {value}
      </p>
    </div>
  );
}

function CredentialCard({
  token,
  ownerName,
}: {
  token: SbtTransaction;
  ownerName: string | undefined;
}) {
  const explorerUrl = suiExplorerObjectUrl(token.token_id);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=0&data=${encodeURIComponent(
    explorerUrl,
  )}`;

  return (
    <Card padding="lg" hover>
      <div className="flex items-start gap-4">
        <div className="w-20 h-20 rounded-2xl bg-white border border-neutral-100 p-1.5 shrink-0">
          {/* QR via public API — no extra dep */}
          <img
            src={qrUrl}
            alt={`QR untuk ${milestoneNames[token.milestone_type] ?? 'milestone'}`}
            className="w-full h-full"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="success" size="sm">
              <ShieldCheck size={10} /> Verified
            </Badge>
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
              #{token.milestone_type + 1}
            </span>
          </div>
          <h4 className="text-sm font-bold text-neutral-900 leading-snug">
            {milestoneNames[token.milestone_type] ?? `Milestone ${token.milestone_type + 1}`}
          </h4>
          {ownerName && (
            <p className="text-xs text-neutral-500 font-medium mt-0.5">{ownerName}</p>
          )}
          <p className="text-[10px] text-neutral-400 mt-1">
            Diterbitkan {formatDate(token.minted_at)}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-neutral-100 space-y-2">
        <div className="flex items-center gap-2 text-[11px] text-neutral-500 font-mono">
          <Hash size={11} className="text-neutral-400 shrink-0" />
          <span className="truncate">{token.token_id}</span>
        </div>
        <Link
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700"
        >
          Verifikasi di Sui Explorer <ExternalLink size={11} />
        </Link>
      </div>
    </Card>
  );
}
