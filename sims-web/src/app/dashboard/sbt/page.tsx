'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { createClient } from '@/lib/supabase/client';
import { Award, ExternalLink, ShieldCheck, Hash, Calendar } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { milestoneNames, formatDate } from '@/lib/format';
import { suiExplorerObjectUrl, suiscanTxUrl } from '@/lib/sui';
import type { SbtTransaction } from '@/types';

export default function SBTPage() {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [tokens, setTokens] = useState<SbtTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('sbt_transactions')
        .select('*')
        .eq('id_mahasiswa', user.id)
        .order('milestone_type', { ascending: true });
      if (!cancelled) {
        setTokens((data as SbtTransaction[] | null) ?? []);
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-64 bg-neutral-100 rounded-3xl" />
          <div className="h-64 bg-neutral-100 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Sertifikat Digital (SBT)"
        description="Kredensial akademik Anda yang tercatat permanen di Sui Network."
      />

      {tokens.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={Award}
            title="Belum ada sertifikat"
            description="Milestone Anda akan muncul di sini setelah di-mint oleh koordinator."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tokens.map((token) => (
            <Card key={token.id_transaksi} hover padding="none">
              <div className="p-6 md:p-8">
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-700 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                    <Award size={22} />
                  </div>
                  <Badge variant="success" size="sm">
                    <ShieldCheck size={11} /> Verified
                  </Badge>
                </div>

                <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                  Milestone {token.milestone_type + 1}
                </p>
                <h3 className="text-lg font-bold text-neutral-900 leading-snug mt-1">
                  {milestoneNames[token.milestone_type] ??
                    `Milestone ${token.milestone_type + 1}`}
                </h3>

                <div className="mt-6 space-y-3">
                  <DetailRow
                    icon={Calendar}
                    label="Diterbitkan"
                    value={formatDate(token.minted_at)}
                  />
                  <DetailRow
                    icon={Hash}
                    label="Token ID"
                    value={
                      <span className="font-mono text-[11px]">
                        {short(token.token_id)}
                      </span>
                    }
                  />
                  {token.ipfs_cid && (
                    <DetailRow
                      icon={Hash}
                      label="IPFS"
                      value={
                        <span className="font-mono text-[11px]">{short(token.ipfs_cid)}</span>
                      }
                    />
                  )}
                </div>
              </div>

              <div className="px-6 md:px-8 py-4 bg-neutral-50 border-t border-neutral-100 flex items-center justify-between gap-2">
                <Link
                  href={suiExplorerObjectUrl(token.token_id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-700 hover:text-indigo-600 transition-colors"
                >
                  <ExternalLink size={12} /> Sui Explorer
                </Link>
                <Link
                  href={suiscanTxUrl(token.transaction_hash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-indigo-600 transition-colors"
                >
                  <ExternalLink size={12} /> Transaksi
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-7 h-7 rounded-lg bg-neutral-100 text-neutral-500 flex items-center justify-center">
        <Icon size={13} />
      </div>
      <div className="flex items-baseline justify-between flex-1 gap-2 min-w-0">
        <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
          {label}
        </span>
        <span className="text-sm font-medium text-neutral-700 truncate">{value}</span>
      </div>
    </div>
  );
}

function short(s: string, len = 8) {
  if (s.length <= 2 * len + 3) return s;
  return `${s.slice(0, len)}…${s.slice(-len)}`;
}
