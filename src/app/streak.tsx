import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Reanimated, {
  cancelAnimation,
  Easing as REasing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { useAuth } from '@/lib/auth';
import { localDateStr } from '@/lib/dates';
import { goBack } from '@/lib/nav';
import { streakStatus } from '@/lib/streak';
import { fetchStreakWeek, useStreakWeekValue } from '@/lib/streak-week';
import { useStatusBarColor } from '@/lib/status-bar-color';
import { useStreakDays } from '@/lib/streak-days';
import { clay, colors, font, frost, pastel, path, press, radius } from '@/lib/theme';

// ---------------------------------------------------------------------------
// Streak — the count up top, then her month: every day she practised, runs of
// days joined into one band, days gone by without a round frozen over.
// Opened from the streak chip in the header (posta://streak).
//
// The week runs Monday first, like the strip in the header.
// ---------------------------------------------------------------------------

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

type Month = { y: number; m: number }; // m: 0–11

const monthKey = ({ y, m }: Month) => `${y}-${m}`;
const shiftMonth = ({ y, m }: Month, by: number): Month => {
  const d = new Date(y, m + by, 1);
  return { y: d.getFullYear(), m: d.getMonth() };
};
const before = (a: Month, b: Month) => a.y < b.y || (a.y === b.y && a.m < b.m);

interface Cell {
  date: string;
  day: number;
  inMonth: boolean;
}

/** The month as full Monday-first weeks, spilling into the months either side. */
function monthGrid({ y, m }: Month): Cell[][] {
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const dim = new Date(y, m + 1, 0).getDate();
  const rows = Math.ceil((offset + dim) / 7);
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: 7 }, (_, c) => {
      // Walked by calendar day, never in 24h steps (DST).
      const d = new Date(y, m, 1 - offset + r * 7 + c);
      return { date: localDateStr(d), day: d.getDate(), inMonth: d.getMonth() === m };
    }),
  );
}

/** Runs of practised days inside one week row, as [first column, last column]. */
function bands(row: Cell[], done: Set<string>): [number, number][] {
  // Runs stay on this month's days, so no band sits under an empty cell.
  const out: [number, number][] = [];
  let start = -1;
  row.forEach((cell, c) => {
    if (cell.inMonth && done.has(cell.date)) {
      if (start < 0) start = c;
    } else if (start >= 0) {
      out.push([start, c - 1]);
      start = -1;
    }
  });
  if (start >= 0) out.push([start, 6]);
  return out;
}

export default function StreakScreen() {
  useStatusBarColor(colors.bg);
  const { session } = useAuth();
  const userId = session?.user.id;
  const week = useStreakWeekValue(userId);
  const today = localDateStr();
  const status = week ? streakStatus(week.streak, today) : null;
  const reduced = useReduced();

  const now = new Date();
  const thisMonth: Month = { y: now.getFullYear(), m: now.getMonth() };
  const [month, setMonth] = useState<Month>(thisMonth);
  // Her whole history at once (streak-days.ts): no month she pages to waits.
  const history = useStreakDays(userId);
  const loaded = history != null;
  const sessions = useMemo(() => new Set(history ?? []), [history]);
  const firstDate = history?.[0] ?? null;
  const first: Month | null = !loaded
    ? null
    : firstDate
      ? { y: Number(firstDate.slice(0, 4)), m: Number(firstDate.slice(5, 7)) - 1 }
      : thisMonth;

  const grid = useMemo(() => monthGrid(month), [month]);
  const key = monthKey(month);
  // Finished days, plus the run the streak row stands on: the count up top and
  // the days below must never disagree, even where a day's session row is
  // missing (a guest's first class, a staff edit).
  const streakRow = week?.streak;
  const done = useMemo(() => {
    const set = new Set(sessions);
    const last = streakRow?.last_practice_date;
    if (last) {
      const [y, m, d] = last.split('-').map(Number);
      for (let i = 0; i < (streakRow?.current_streak ?? 0); i++) {
        set.add(localDateStr(new Date(y, m - 1, d - i)));
      }
    }
    return set;
  }, [sessions, streakRow]);
  // Frozen: a day gone by with no round in it, from her first day on. Inside a
  // run it is a day she won back (two rounds on the comeback day), so the band
  // carries on through it — the ice sits on top, like a freeze used.
  const frozen = useMemo(
    () => (date: string) => firstDate != null && date >= firstDate && date < today && !sessions.has(date),
    [sessions, firstDate, today],
  );

  useEffect(() => {
    if (userId) void fetchStreakWeek(userId).catch(() => {});
  }, [userId]);

  // The month slides in from the side it came from. Paging is occasional, so it
  // earns a short movement; reduced motion keeps only the fade.
  const shift = useRef(new Animated.Value(1)).current;
  const dir = useRef(0);
  const go = (by: number) => {
    dir.current = by;
    void Haptics.selectionAsync().catch(() => {});
    setMonth((cur) => shiftMonth(cur, by));
  };
  useEffect(() => {
    if (dir.current === 0) return;
    shift.setValue(0);
    Animated.timing(shift, {
      toValue: 1,
      duration: 220,
      easing: Easing.bezier(0.23, 1, 0.32, 1),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [key, shift]);
  const slide = shift.interpolate({
    inputRange: [0, 1],
    outputRange: [reduced ? 0 : dir.current * 16, 0],
  });

  const canBack = first != null && before(first, month);
  const canNext = before(month, thisMonth);
  const inMonth = grid.flat().filter((c) => c.inMonth);
  const practised = inMonth.filter((c) => done.has(c.date) && !frozen(c.date)).length;
  const frozenDays = inMonth.filter((c) => frozen(c.date)).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.bar}>
        <Pressable
          onPress={() => goBack('/home')}
          accessibilityRole="button"
          accessibilityLabel="Close"
          hitSlop={10}
          style={({ pressed }) => [styles.close, pressed && { transform: [{ scale: press.scale }] }]}
        >
          <Ionicons name="close" size={30} color={colors.muted} />
        </Pressable>
        <Text style={styles.barTitle} accessibilityRole="header">
          Streak
        </Text>
        <View style={styles.close} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Hero status={status} />

        <View style={styles.monthHead}>
          <Text style={styles.monthTitle}>
            {MONTHS[month.m]} {month.y}
          </Text>
          <View style={styles.arrows}>
            <Arrow icon="chevron-back" label="Previous month" disabled={!canBack} onPress={() => go(-1)} />
            <Arrow icon="chevron-forward" label="Next month" disabled={!canNext} onPress={() => go(1)} />
          </View>
        </View>

        <View style={styles.stats}>
          <Stat
            icon={<Ionicons name="checkmark-circle" size={24} color={pastel.flame} />}
            value={loaded ? practised : null}
            label={practised === 1 ? 'Day practiced' : 'Days practiced'}
          />
          <Stat
            icon={<IceDrop size={24} />}
            value={loaded ? frozenDays : null}
            label={frozenDays === 1 ? 'Day frozen' : 'Days frozen'}
          />
        </View>

        <View style={styles.card}>
          <View style={styles.weekdays}>
            {WEEKDAYS.map((d) => (
              <Text key={d} style={styles.weekday}>
                {d}
              </Text>
            ))}
          </View>
          <Animated.View style={{ opacity: shift, transform: [{ translateX: slide }] }}>
            {grid.map((row) => (
              <WeekRow key={row[0].date} row={row} done={done} frozen={frozen} today={today} />
            ))}
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Hero({ status }: { status: ReturnType<typeof streakStatus> | null }) {
  const days =
    status?.kind === 'alive' || status?.kind === 'recovering' ? status.days : 0;
  const lit = status?.kind === 'alive' && status.today;
  const frozen = status?.kind === 'frozen' || status?.kind === 'recovering';
  const note =
    status == null
      ? ' '
      : status.kind === 'frozen'
        ? `Your ${status.lost}-day streak is frozen. Do two lessons today to save it.`
        : status.kind === 'recovering'
          ? `One more lesson today saves your ${status.lost}-day streak.`
          : status.kind === 'alive' && !status.today
            ? 'Do a lesson today to keep it going.'
            : status.kind === 'none'
              ? 'Do a lesson today to start one.'
              : 'You practiced today. See you tomorrow!';

  const bg = frozen ? frost.bg : lit ? pastel.butter : colors.stone;
  const ink = frozen ? frost.chipText : colors.ink;
  return (
    <View
      style={[styles.hero, { backgroundColor: bg }]}
      accessible
      accessibilityLabel={`${days} day streak. ${note}`}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.heroCount, { color: ink }]}>{days}</Text>
        <Text style={[styles.heroLabel, { color: ink }]}>day streak!</Text>
        <Text style={[styles.heroNote, { color: frozen ? frost.chipSub : colors.muted }]}>{note}</Text>
      </View>
      <View style={styles.heroFlame}>
        {frozen ? (
          <Ionicons name="snow" size={96} color={frost.ink} />
        ) : (
          <BurningFlame lit={lit} />
        )}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// BurningFlame — the hero's flame, alive while the run is lit.
//
// Drawn, not an icon, so the line itself can burn. The flame is built each
// frame from a handful of points — base, the two bottom corners, a neck on each
// side, the tip — joined with smooth curves (sharp only at the tip). Two slow
// waves lean the tip side to side; as it leans, the neck on that side tucks in
// and the far one swells, so the curl travels across with it. Faster waves
// flicker its height. Every wave is a sine on one shared clock, so nothing
// stops or snaps, and their periods never line up, so it doesn't read as a
// loop. The base never moves. Unlit it is ash and holds still; reduced motion
// holds it still too. Runs on the UI thread (Reanimated animating the path).
// ---------------------------------------------------------------------------
const FLAME_W = 100;
const FLAME_H = 120;
/** One full turn of the clock; every wave fits a whole number of times into it. */
const CLOCK_MS = 6000;
const TAU = Math.PI * 2;

/**
 * A closed curve through `pts` (x, y pairs): Catmull-Rom smooth everywhere
 * except at index `sharp`, where both handles collapse into a point.
 */
function smoothClosed(pts: number[], sharp: number): string {
  'worklet';
  const n = pts.length / 2;
  const X = (i: number) => pts[((i + n) % n) * 2];
  const Y = (i: number) => pts[((i + n) % n) * 2 + 1];
  const tx = (i: number) => (i === sharp ? 0 : (X(i + 1) - X(i - 1)) / 6);
  const ty = (i: number) => (i === sharp ? 0 : (Y(i + 1) - Y(i - 1)) / 6);
  let d = `M${X(0).toFixed(2)} ${Y(0).toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const j = i + 1;
    d += `C${(X(i) + tx(i)).toFixed(2)} ${(Y(i) + ty(i)).toFixed(2)} ${(X(j) - tx(j)).toFixed(2)} ${(
      Y(j) - ty(j)
    ).toFixed(2)} ${X(j).toFixed(2)} ${Y(j).toFixed(2)}`;
  }
  return d + 'Z';
}

/** The outline at clock `t` (0–1). `amp` 0 is the still flame. */
function outerPath(t: number, amp: number): string {
  'worklet';
  // A wave, not a jump: one slow sway (6 s) with a softer one on top (3 s),
  // and only a whisper of height. The neck runs a step ahead of the tip, so
  // the bend climbs the flame instead of the whole thing tilting at once.
  const sway = (x: number) => 0.75 * Math.sin(TAU * x) + 0.25 * Math.sin(TAU * 2 * x + 1);
  const lean = amp * sway(t);
  const neckLean = amp * sway(t + 0.08);
  // Height breathes once a clock: up a little, down a little, slowly.
  const lift = amp * Math.sin(TAU * t + 2);
  const breathe = amp * 0.6 * Math.sin(TAU * 2 * t + 0.7);
  // Leaning right tucks the right neck in (the curl) and lets the left swell.
  // Gentle enough that the curve never folds into a corner at full sway.
  const lx = 31 - 3.5 * neckLean;
  const rx = 69 - 3.5 * neckLean;
  // The bottom is a circle (centre 50,80, radius 35); the sides rise off it.
  return smoothClosed(
    [
      50, 115, // base
      25.3, 104.7,
      15 - breathe, 80,
      lx, 42 - 1.5 * lift, // left neck
      50 + 5.5 * lean, 6 - 3 * lift, // tip
      rx, 42 - 1.5 * lift, // right neck
      85 + breathe, 80,
      74.7, 104.7,
    ],
    4,
  );
}

/** The hot inner drop, on waves of its own. */
function innerPath(t: number, amp: number): string {
  'worklet';
  // Calmer than the outline: slower waves, smaller reach — the heart glows, it doesn't dance.
  const lean = amp * (0.75 * Math.sin(TAU * 2 * t + 0.5) + 0.25 * Math.sin(TAU * 3 * t));
  const lift = amp * Math.sin(TAU * 5 * t + 1.3);
  return smoothClosed(
    [
      50, 105,
      40, 102,
      35.5, 93,
      39 + 0.8 * lean, 80,
      50 + 2.5 * lean, 61 - 2 * lift, // tip
      61 + 0.8 * lean, 80,
      64.5, 93,
      60, 102,
    ],
    4,
  );
}

const AnimatedPath = Reanimated.createAnimatedComponent(Path);

function BurningFlame({ lit }: { lit: boolean }) {
  const reduced = useReducedMotion();
  const live = lit && !reduced;
  const clock = useSharedValue(0);
  const amp = useSharedValue(0);

  useEffect(() => {
    if (!live) {
      cancelAnimation(clock);
      amp.value = withTiming(0, { duration: 250 });
      return;
    }
    clock.value = 0;
    clock.value = withRepeat(withTiming(1, { duration: CLOCK_MS, easing: REasing.linear }), -1);
    // Catches fire gently instead of starting mid-sway.
    amp.value = withTiming(1, { duration: 500, easing: REasing.out(REasing.cubic) });
  }, [live, clock, amp]);

  const outerProps = useAnimatedProps(() => ({ d: outerPath(clock.value, amp.value) }));
  const innerProps = useAnimatedProps(() => ({ d: innerPath(clock.value, amp.value) }));

  return (
    <View style={styles.flameBody}>
      <Svg width={FLAME_W} height={FLAME_H} viewBox={`0 0 ${FLAME_W} ${FLAME_H}`}>
        <AnimatedPath
          animatedProps={outerProps}
          d={outerPath(0, 0)}
          fill={lit ? pastel.flame : pastel.flameOff}
          stroke={colors.onPastel}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        {/* The hot heart: cream while lit, the card's own colour (a hole) as ash. */}
        <AnimatedPath
          animatedProps={innerProps}
          d={innerPath(0, 0)}
          fill={lit ? colors.card : colors.stone}
          stroke={colors.onPastel}
          strokeWidth={6}
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

function WeekRow({
  row,
  done,
  frozen,
  today,
}: {
  row: Cell[];
  done: Set<string>;
  frozen: (date: string) => boolean;
  today: string;
}) {
  const runs = bands(row, done);
  return (
    <View style={styles.row}>
      {runs.map(([a, b]) => {
        return (
          <View
            key={a}
            pointerEvents="none"
            style={[
              styles.band,
              styles.bandRun,
              { left: `${(a / 7) * 100}%`, width: `${((b - a + 1) / 7) * 100}%` },
            ]}
          />
        );
      })}
      {row.map((cell) => {
        const isFrozen = frozen(cell.date);
        const isDone = done.has(cell.date) && !isFrozen;
        const isToday = cell.date === today;
        const future = cell.date > today;
        return (
          <View
            key={cell.date}
            style={styles.cell}
            accessible={cell.inMonth}
            accessibilityLabel={
              cell.inMonth
                ? `${MONTHS[Number(cell.date.slice(5, 7)) - 1]} ${cell.day}: ${
                    isFrozen ? (done.has(cell.date) ? 'frozen, streak saved' : 'frozen') : isDone ? 'practiced' : future ? 'ahead' : isToday ? 'today, not yet' : 'not practiced'
                  }`
                : undefined
            }
          >
            {cell.inMonth && isFrozen ? (
              <View style={styles.iceDay}>
                <Text style={styles.iceNum}>{cell.day}</Text>
                <View style={styles.iceBadge}>
                  <Ionicons name="snow" size={12} color={frost.ink} />
                </View>
              </View>
            ) : cell.inMonth ? (
              <View style={[styles.dayWrap, isToday && !isDone && styles.today]}>
                <Text
                  style={[
                    styles.day,
                    isDone && styles.dayDone,
                    !isDone && future && styles.dayAhead,
                    isToday && !isDone && styles.dayToday,
                  ]}
                >
                  {cell.day}
                </Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

/** The stat's mark: a sticker drop of ice. */
function IceDrop({ size }: { size: number }) {
  return (
    <View style={[styles.drop, { width: size, height: size, borderRadius: size / 2 }]}>
      <Ionicons name="snow" size={size * 0.62} color={frost.ink} />
    </View>
  );
}

function Stat({ icon, value, label }: { icon: ReactNode; value: number | null; label: string }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${value ?? ''} ${label}`}>
      <View style={styles.statTop}>
        {icon}
        <Text style={styles.statValue}>{value ?? '–'}</Text>
      </View>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Arrow({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: 'chevron-back' | 'chevron-forward';
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={8}
      style={({ pressed }) => [styles.arrow, pressed && { transform: [{ scale: 0.92 }] }]}
    >
      <Ionicons name={icon} size={24} color={disabled ? path.lockedGlyph : colors.ink} style={{ opacity: disabled ? 0.45 : 1 }} />
    </Pressable>
  );
}

function useReduced() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => sub.remove();
  }, []);
  return reduced;
}

const ROW = 46;
const BAND = 38;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 52,
  },
  close: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  barTitle: { ...font.display[900], fontSize: 20, color: colors.ink },
  scroll: { paddingHorizontal: 20, paddingBottom: 40, gap: 18, maxWidth: 560, width: '100%', alignSelf: 'center' },

  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    paddingVertical: 22,
    paddingLeft: 24,
    paddingRight: 16,
    boxShadow: clay.surface,
    marginTop: 4,
  },
  heroCount: {
    ...font.display[900],
    fontSize: 72,
    lineHeight: 76,
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
  },
  heroLabel: { ...font.display[900], fontSize: 22, marginTop: -2 },
  heroNote: { ...font.body[600], fontSize: 14, lineHeight: 19, marginTop: 8, paddingRight: 8 },
  flameBody: { width: FLAME_W, height: FLAME_H },
  heroFlame: { width: 110, height: 120, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '6deg' }] },

  monthHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  monthTitle: { ...font.display[900], fontSize: 26, letterSpacing: -0.3, color: colors.ink },
  arrows: { flexDirection: 'row', gap: 6 },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stats: { flexDirection: 'row', gap: 12 },
  stat: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    boxShadow: clay.surface,
    gap: 2,
  },
  statTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statValue: { ...font.display[900], fontSize: 24, color: colors.ink, fontVariant: ['tabular-nums'] },
  statLabel: { ...font.body[600], fontSize: 13, color: colors.muted },

  card: {
    paddingTop: 16,
    paddingBottom: 12,
    paddingHorizontal: 10,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    boxShadow: clay.surface,
  },
  weekdays: { flexDirection: 'row', marginBottom: 8 },
  weekday: { flex: 1, textAlign: 'center', ...font.body[700], fontSize: 13, color: colors.muted },
  row: { flexDirection: 'row', height: ROW, marginVertical: 3, alignItems: 'center' },
  band: {
    position: 'absolute',
    top: (ROW - BAND) / 2,
    height: BAND,
    borderRadius: radius.pill,
  },
  /** A run of days: one soft peach band behind them. */
  bandRun: { backgroundColor: colors.accentSoft },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  dayWrap: { width: BAND, height: BAND, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  /** Today, still open: the same dashed ring as the header's week. */
  today: { borderWidth: 2.5, borderStyle: 'dashed', borderColor: colors.accent },
  day: { ...font.display[800], fontSize: 16, color: colors.muted, fontVariant: ['tabular-nums'] },
  dayDone: { color: colors.accent, ...font.display[900] },
  /** A frozen day: flat sky ice, quieter than the fire — it is the day that
   *  didn't happen, not the thing to look at. */
  iceDay: {
    width: BAND - 2,
    height: BAND - 2,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: frost.face,
    borderWidth: 1.5,
    borderColor: pastel.sky,
  },
  iceNum: { ...font.display[900], fontSize: 16, color: frost.ink, fontVariant: ['tabular-nums'] },
  iceBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
  },
  drop: { alignItems: 'center', justifyContent: 'center', backgroundColor: frost.face, boxShadow: `0 0 0 2px ${frost.ink}` },
  dayAhead: { color: path.lockedGlyph, opacity: 0.6 },
  dayToday: { color: colors.ink, ...font.display[900] },
});
