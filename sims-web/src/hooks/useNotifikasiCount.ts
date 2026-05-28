'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useNotifikasiCount(userId: string | undefined) {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setCount(0);
      setLoading(false);
      return;
    }

    const supabase = createClient();
    let cancelled = false;

    const fetchCount = async () => {
      const { count: c } = await supabase
        .from('notifikasi')
        .select('*', { count: 'exact', head: true })
        .eq('id_user', userId)
        .eq('is_read', false);
      if (!cancelled) {
        setCount(c ?? 0);
        setLoading(false);
      }
    };

    fetchCount();

    const channel = supabase
      .channel(`notifikasi:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifikasi',
          filter: `id_user=eq.${userId}`,
        },
        () => fetchCount(),
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [userId]);

  return { count, loading };
}
