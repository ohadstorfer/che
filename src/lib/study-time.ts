import { useEffect } from 'react';
import { AppState } from 'react-native';

import { localDateStr } from './dates';
import { send } from './outbox';
import { supabase } from './supabase';

// ---------------------------------------------------------------------------
// The study clock — how long she spends on a study screen, for the profile's
// minutes per day (study_time migration).
//
// A screen that teaches calls useStudyTime(area). The clock runs while the
// screen is mounted and the app is in front; when she leaves the screen, or
// the app goes to the background, the stretch so far is written as one row
// (through the outbox, so a dead network doesn't lose it). Short blips are
// dropped and long ones capped: a phone left on a card all night is one hour.
// ---------------------------------------------------------------------------

export type StudyArea = 'course' | 'pancho' | 'words' | 'culture';

const MIN_SECONDS = 3;
const MAX_SECONDS = 3600;

function record(area: StudyArea, startedAt: number) {
  const seconds = Math.round((Date.now() - startedAt) / 1000);
  if (seconds < MIN_SECONDS) return;
  void supabase.auth.getSession().then(({ data }) => {
    if (!data.session) return;
    void send({
      kind: 'insert',
      table: 'study_time',
      rows: { area, local_date: localDateStr(), seconds: Math.min(seconds, MAX_SECONDS) },
    });
  });
}

/** Times this screen as study in `area`. Pass null to leave it untimed. */
export function useStudyTime(area: StudyArea | null) {
  useEffect(() => {
    if (!area) return;
    let startedAt: number | null = AppState.currentState === 'active' ? Date.now() : null;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        if (startedAt == null) startedAt = Date.now();
      } else if (startedAt != null) {
        record(area, startedAt);
        startedAt = null;
      }
    });
    return () => {
      sub.remove();
      if (startedAt != null) record(area, startedAt);
    };
  }, [area]);
}
