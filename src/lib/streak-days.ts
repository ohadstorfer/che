import { useEffect, useState } from 'react';

import { readSnapshot, writeSnapshot } from './snapshot';
import { supabase } from './supabase';

// ---------------------------------------------------------------------------
// Every day she finished a round, for the streak calendar — all of it at once.
//
// It is one short date per day she practised (a few hundred at most), so the
// whole history costs less than one month's worth of round trips, and no month
// she pages to ever has to wait. Three layers, fastest first: the copy already
// in memory this session, the copy kept on the phone (a cold open paints from
// it at once), and the server, read behind both and written back to them.
// The streak chip starts the read as it is pressed, ahead of the screen.
// ---------------------------------------------------------------------------

let memory: { userId: string; days: string[] } | null = null;
const inflight = new Map<string, Promise<string[] | null>>();

/** Read her finished days from the server; safe to call again while one is on its way. */
export function prefetchStreakDays(userId: string): Promise<string[] | null> {
  let p = inflight.get(userId);
  if (p) return p;
  p = (async () => {
    const { data, error } = await supabase
      .from('daily_sessions')
      .select('session_date')
      .eq('user_id', userId)
      .not('completed_at', 'is', null)
      .order('session_date', { ascending: true })
      .range(0, 9999);
    // A failed read keeps what was shown; it is never an empty history.
    if (error) return null;
    const days = (data ?? []).map((r: { session_date: string }) => r.session_date);
    memory = { userId, days };
    writeSnapshot('streak-days', userId, days);
    return days;
  })().finally(() => inflight.delete(userId));
  inflight.set(userId, p);
  return p;
}

/** Her finished days, ascending — null only until the first copy of any kind lands. */
export function useStreakDays(userId: string | undefined): string[] | null {
  const [days, setDays] = useState<string[] | null>(
    userId && memory?.userId === userId ? memory.days : null,
  );
  useEffect(() => {
    if (!userId) return;
    let live = true;
    let fresh = false;
    if (memory?.userId !== userId) {
      void readSnapshot<string[]>('streak-days', userId).then((saved) => {
        if (live && saved && !fresh) setDays(saved);
      });
    }
    void prefetchStreakDays(userId).then((got) => {
      if (!live || !got) return;
      fresh = true;
      setDays(got);
    });
    return () => {
      live = false;
    };
  }, [userId]);
  return days;
}
