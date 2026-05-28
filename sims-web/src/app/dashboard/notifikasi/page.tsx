'use client';

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { createClient } from '@/lib/supabase/client';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { Notifikasi } from '@/types';

export default function NotifikasiPage() {
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [items, setItems] = useState<Notifikasi[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const load = async () => {
      const { data } = await supabase
        .from('notifikasi')
        .select('*')
        .eq('id_user', user.id)
        .order('created_at', { ascending: false })
        .limit(100);
      if (!cancelled) {
        setItems((data as Notifikasi[] | null) ?? []);
        setLoading(false);
      }
    };

    load();

    const channel = supabase
      .channel(`notif-page:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifikasi',
          filter: `id_user=eq.${user.id}`,
        },
        () => load(),
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [user, supabase]);

  const filtered = filter === 'unread' ? items.filter((n) => !n.is_read) : items;
  const unreadCount = items.filter((n) => !n.is_read).length;

  const markOne = async (id: number) => {
    setItems((p) => p.map((n) => (n.id_notifikasi === id ? { ...n, is_read: true } : n)));
    await supabase.from('notifikasi').update({ is_read: true }).eq('id_notifikasi', id);
  };

  const markAll = async () => {
    if (!user || unreadCount === 0) return;
    setMarking(true);
    setItems((p) => p.map((n) => ({ ...n, is_read: true })));
    await supabase
      .from('notifikasi')
      .update({ is_read: true })
      .eq('id_user', user.id)
      .eq('is_read', false);
    setMarking(false);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <PageHeader
        title="Notifikasi"
        description="Update terbaru dari sistem dan dosen pembimbing."
        action={
          unreadCount > 0 && (
            <Button variant="outline" onClick={markAll} isLoading={marking}>
              <CheckCheck size={16} />
              Tandai semua dibaca
            </Button>
          )
        }
      />

      <div className="flex items-center gap-2">
        <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
          Semua · {items.length}
        </FilterChip>
        <FilterChip active={filter === 'unread'} onClick={() => setFilter('unread')}>
          Belum dibaca · {unreadCount}
        </FilterChip>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-20 bg-neutral-100 rounded-2xl" />
          <div className="h-20 bg-neutral-100 rounded-2xl" />
          <div className="h-20 bg-neutral-100 rounded-2xl" />
        </div>
      ) : filtered.length === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={Bell}
            title={filter === 'unread' ? 'Tidak ada notifikasi belum dibaca' : 'Belum ada notifikasi'}
            description="Notifikasi sistem dan dosen akan muncul di sini."
          />
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((n) => (
            <button
              key={n.id_notifikasi}
              onClick={() => !n.is_read && markOne(n.id_notifikasi)}
              className={cn(
                'w-full text-left bg-white border rounded-2xl p-5 transition-all hover:shadow-sm',
                n.is_read
                  ? 'border-neutral-100'
                  : 'border-indigo-200 bg-indigo-50/30 cursor-pointer',
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                    n.is_read ? 'bg-neutral-100 text-neutral-400' : 'bg-indigo-600 text-white',
                  )}
                >
                  <Bell size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-neutral-900 text-sm">{n.judul}</h4>
                    {!n.is_read && (
                      <Badge variant="indigo" size="sm">
                        Baru
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-neutral-600 mt-1 leading-relaxed">{n.pesan}</p>
                  <p className="text-[11px] text-neutral-400 font-medium mt-2">
                    {formatDateTime(n.created_at)}
                  </p>
                </div>
                {!n.is_read && (
                  <Check size={16} className="text-indigo-500 shrink-0 mt-1" />
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors',
        active
          ? 'bg-neutral-900 text-white'
          : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200',
      )}
    >
      {children}
    </button>
  );
}
