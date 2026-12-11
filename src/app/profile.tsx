import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FitText } from '@/components/fit-text';
import { IconButton, rise } from '@/components/onboarding-ui';
import { useAuth } from '@/lib/auth';
import { localDateStr } from '@/lib/dates';
import { feedbackStore, useFeedbackAccess } from '@/lib/feedback';
import { album, type Figurita, type NextFigurita } from '@/lib/figuritas';
import { goBack } from '@/lib/nav';
import { fetchProfileStats, peekProfileStats, type ProfileStats } from '@/lib/profile-stats';
import { useStatusBarColor } from '@/lib/status-bar-color';
import { streakStatus } from '@/lib/streak';
import { fetchStreakWeek, useStreakWeekValue } from '@/lib/streak-week';
import { clay, colors, font, pastel, press, radius, type } from '@/lib/theme';

// ---------------------------------------------------------------------------
// Profile — her at a glance: where she is in the course (section, unit and
// level), her streak, the week in minutes, her totals, and the sticker album.
// The avatar in every tab's header leads here; the gear leads on to Account.
//
// Raised stickers can be pressed; flat cards are only read.
//
// Loading: her name and Pancho draw at once (they are on the phone). The
// numbers draw from the phone's last copy, then refresh. With no copy yet,
// every number is a flat block the size of what will land, so nothing moves
// when it does; it fades in over 200 ms. A failed refresh over a copy says
// how old the copy is; with no copy at all, one message and Try again.
// ---------------------------------------------------------------------------

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FADE = FadeIn.duration(200);

const webPress =
  Platform.OS === 'web'
    ? ({
        transitionProperty: 'transform',
        transitionDuration: `${press.duration}ms`,
        transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
      } as unknown as ViewStyle)
    : undefined;

/** "45 min", "1 h 20 min". */
function formatMinutes(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${h} h ${rest} min` : `${h} h`;
}

const num = (v: number) => v.toLocaleString('en-US');

const dayLetter = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return DAY_LETTERS[new Date(y, m - 1, d).getDay()];
};

/** "today", "yesterday", "Nov 28". */
function whenSaved(iso: string): string {
  const d = new Date(iso);
  const day = localDateStr(d);
  const today = new Date();
  if (day === localDateStr(today)) return 'today';
  if (day === localDateStr(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1))) return 'yesterday';
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export default function ProfileScreen() {
  useStatusBarColor(colors.bg);
  const reduced = useReducedMotion();
  const { session, profile } = useAuth();
  const userId = session?.user.id;
  const feedback = useFeedbackAccess();
  const week = useStreakWeekValue(userId);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [failed, setFailed] = useState(false);
  // True once the numbers arrived after a skeleton: only then do they fade in.
  const [waited, setWaited] = useState(false);

  const load = useCallback(() => {
    if (!userId) return;
    setFailed(false);
    fetchProfileStats(userId)
      .then((s) => {
        setStats((cur) => {
          if (!cur) setWaited(true);
          return s;
        });
        setFailed(false);
      })
      .catch(() => setFailed(true));
  }, [userId]);

  // The phone's copy first, then the real numbers on every visit.
  useEffect(() => {
    if (!userId) return;
    void peekProfileStats(userId).then((s) => {
      if (s?.place !== undefined) setStats((cur) => cur ?? s);
    });
  }, [userId]);
  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      void feedbackStore.refresh();
      void fetchStreakWeek(userId).catch(() => {});
      load();
    }, [userId, load]),
  );

  const status = week ? streakStatus(week.streak) : null;
  const streakDays = status?.kind === 'alive' || status?.kind === 'recovering' ? status.days : 0;
  const best = Math.max(week?.streak?.longest_streak ?? 0, streakDays);
  const joined = session?.user.created_at ? new Date(session.user.created_at) : null;
  const fade = waited && !reduced ? FADE : undefined;

  const weekTotal = stats ? stats.minutes.reduce((a, b) => a + b, 0) : 0;
  const activeDays = stats ? stats.minutes.filter((m) => m > 0).length : 0;

  const streakTitle =
    streakDays > 0 ? `${streakDays}-day streak` : 'Start a new streak today';
  const streakSub =
    streakDays > 0
      ? status?.kind === 'alive' && !status.today
        ? 'Practice today to keep it going'
        : best > streakDays
          ? `Done for today. Your best is ${best} days`
          : 'Done for today'
      : best > 0
        ? `Your best is ${best} days`
        : 'One lesson starts it';

  const noData = !stats && failed;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.topBar}>
        <IconButton icon="chevron-back" label="Back" onPress={() => goBack('/home')} />
        <Text style={styles.topTitle} accessibilityRole="header">
          Profile
        </Text>
        <View>
          <IconButton icon="settings-outline" label="Account settings" onPress={() => router.push('/account')} />
          {feedback.unread > 0 ? <View style={styles.gearDot} pointerEvents="none" /> : null}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {failed && stats ? (
          <Animated.View entering={reduced ? undefined : FADE} style={styles.stale}>
            <Ionicons name="cloud-offline-outline" size={18} color={colors.ink} />
            <Text style={styles.staleText}>Couldn't refresh. Numbers from {whenSaved(stats.savedAt)}.</Text>
          </Animated.View>
        ) : null}

        {/* Pancho, her name, and where she is in the course. */}
        <Animated.View entering={rise(0, reduced)} style={styles.hero}>
          <View style={styles.heroTop}>
            <Image
              source={require('@/assets/images/capybara-avatar.png')}
              style={styles.avatar}
              contentFit="cover"
              accessible={false}
            />
            <View style={styles.heroText}>
              <FitText style={styles.name} lines={1}>
                {profile?.display_name || 'You'}
              </FitText>
              {joined ? (
                <Text style={styles.joined}>
                  Joined {MONTHS[joined.getMonth()]} {joined.getFullYear()}
                </Text>
              ) : null}
            </View>
            {stats?.place ? (
              <Animated.View entering={fade} style={styles.bandBox}>
                <Text style={styles.band}>{stats.place.band}</Text>
                <Text style={styles.bandLabel}>Level</Text>
              </Animated.View>
            ) : noData ? null : (
              <View style={[styles.bandBox, { gap: 6 }]}>
                <Bone w={44} h={24} onPastel reduced={reduced} />
                <Bone w={36} h={12} onPastel reduced={reduced} />
              </View>
            )}
          </View>

          {noData ? null : (
            <View style={{ gap: 8 }}>
              <BandBar stats={stats} reduced={reduced} />
              {stats?.place ? (
                <Animated.Text entering={fade} style={styles.place}>
                  <Text style={styles.placeStrong}>Section {stats.place.section}</Text> of {stats.place.sections} · Unit{' '}
                  {stats.place.unit} of {stats.place.units}
                </Animated.Text>
              ) : (
                <Bone w={200} h={14} onPastel reduced={reduced} style={{ marginVertical: 3 }} />
              )}
            </View>
          )}
        </Animated.View>

        {noData ? (
          <Animated.View entering={reduced ? undefined : FADE} style={styles.error}>
            <Image
              source={require('@/assets/images/capybara/capybara-sad-figure.png')}
              style={styles.errorArt}
              contentFit="contain"
              accessible={false}
            />
            <Text style={styles.errorTitle}>We couldn't load your numbers</Text>
            <Text style={styles.errorBody}>Your progress is safe. Check your connection and try again.</Text>
            <Pressable
              onPress={load}
              accessibilityRole="button"
              style={({ pressed }) => [styles.retry, { transform: [{ scale: pressed ? press.scale : 1 }] }, webPress]}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </Animated.View>
        ) : (
          <>
            {/* The streak: the one sticker here she can press. */}
            <Animated.View entering={rise(1, reduced)}>
              <Pressable
                onPress={() => router.push('/streak')}
                disabled={!week}
                accessibilityRole="button"
                accessibilityLabel={week ? `${streakTitle}. ${streakSub}` : 'Streak, loading'}
                style={({ pressed }) => [
                  styles.streak,
                  !week && styles.flat,
                  { transform: [{ scale: pressed ? press.scale : 1 }] },
                  webPress,
                ]}>
                <View style={[styles.streakIcon, { backgroundColor: streakDays > 0 ? pastel.flame : pastel.peach }]}>
                  <Ionicons name="flame" size={22} color={colors.onPastel} />
                </View>
                {week ? (
                  <Animated.View entering={fade} style={{ flex: 1 }}>
                    <Text style={styles.streakTitle} numberOfLines={1}>
                      {streakTitle}
                    </Text>
                    <Text style={styles.streakSub} numberOfLines={1}>
                      {streakSub}
                    </Text>
                  </Animated.View>
                ) : (
                  <View style={{ flex: 1, gap: 8 }}>
                    <Bone w={180} h={16} reduced={reduced} />
                    <Bone w={120} h={12} reduced={reduced} />
                  </View>
                )}
                <Ionicons name="chevron-forward" size={20} color={colors.ink} />
              </Pressable>
            </Animated.View>

            {/* The last seven days, in minutes. */}
            <Animated.View entering={rise(2, reduced)} style={styles.card}>
              <View style={styles.weekHead}>
                <Text style={styles.cardTitle}>Last 7 days</Text>
                {stats ? (
                  <Animated.Text entering={fade} style={styles.weekTotal}>
                    {formatMinutes(weekTotal)}
                  </Animated.Text>
                ) : (
                  <Bone w={84} h={16} reduced={reduced} />
                )}
              </View>
              {stats ? (
                <Animated.Text entering={fade} style={styles.weekSub}>
                  {activeDays === 0
                    ? 'Classes, Words, culture and calls with Pancho all count here.'
                    : `You practiced ${activeDays} of 7 days, about ${Math.round(weekTotal / activeDays)} min a day.`}
                </Animated.Text>
              ) : (
                <Bone w={230} h={14} reduced={reduced} style={styles.weekSubBone} />
              )}
              <WeekBars stats={stats} reduced={reduced} />
            </Animated.View>

            {/* Totals, read only. */}
            <Animated.View entering={rise(3, reduced)} style={styles.list}>
              <TotalRow label="Words learned" value={stats ? num(stats.words) : null} fade={fade} reduced={reduced} />
              <TotalRow
                label="Talking with Pancho"
                value={stats ? formatMinutes(stats.hablarMinutes) : null}
                fade={fade}
                reduced={reduced}
              />
              <TotalRow label="Lessons done" value={stats ? num(stats.lessons) : null} fade={fade} reduced={reduced} last />
            </Animated.View>

            <Animated.View entering={rise(4, reduced)}>
              <Album stats={stats} best={week ? best : null} reduced={reduced} fade={fade} />
            </Animated.View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Loading blocks -----------------------------------------------------------

/** A flat block the size of what will land; it breathes unless motion is reduced. */
function Bone({
  w,
  h,
  onPastel,
  reduced,
  style,
}: {
  w: number | `${number}%`;
  h: number;
  onPastel?: boolean;
  reduced: boolean | null;
  style?: ViewStyle;
}) {
  const o = useSharedValue(1);
  useEffect(() => {
    if (reduced) return;
    o.value = withRepeat(withTiming(0.5, { duration: 600, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [reduced, o]);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View
      accessible={false}
      style={[
        { width: w, height: h, borderRadius: h / 2, backgroundColor: onPastel ? 'rgba(58, 42, 32, 0.18)' : colors.stone },
        anim,
        style,
      ]}
    />
  );
}

// --- Level bar ------------------------------------------------------------------

/** The whole course as its levels, each as wide as its share of the road. */
function BandBar({ stats, reduced }: { stats: ProfileStats | null; reduced: boolean | null }) {
  const bands = stats?.bands?.length ? stats.bands : ['A1', 'A2', 'B1', 'B2'].map((band) => ({ band, share: 0.25, done: 0 }));
  return (
    <View>
      <View style={styles.bandRow}>
        {bands.map((b, i) => (
          <View key={b.band} style={[styles.bandSeg, { flex: b.share }]}>
            <BandFill value={stats ? b.done : 0} delay={i * 60} reduced={reduced} />
          </View>
        ))}
      </View>
      <View style={styles.bandRow}>
        {bands.map((b) => (
          <Text key={b.band} style={[styles.bandName, { flex: b.share }]}>
            {b.band}
          </Text>
        ))}
      </View>
    </View>
  );
}

function BandFill({ value, delay, reduced }: { value: number; delay: number; reduced: boolean | null }) {
  const p = useSharedValue(reduced ? value : 0);
  useEffect(() => {
    p.value = reduced ? value : withDelay(150 + delay, withTiming(value, { duration: 500, easing: EASE_OUT }));
  }, [value, delay, reduced, p]);
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: p.value }] }));
  return <Animated.View style={[styles.bandFill, fill]} />;
}

// --- Week -------------------------------------------------------------------------

const BAR_MAX = 74;

function WeekBars({ stats, reduced }: { stats: ProfileStats | null; reduced: boolean | null }) {
  const max = stats ? Math.max(15, ...stats.minutes) : 15;
  return (
    <View style={styles.bars}>
      {(stats?.days ?? Array.from({ length: 7 }, (_, i) => String(i))).map((d, i) => {
        const m = stats?.minutes[i] ?? 0;
        const today = i === 6;
        return (
          <View key={d} style={styles.barCol}>
            {/* The number rides just on top of its bar. */}
            <View style={styles.barWell}>
              {stats ? (
                <>
                  {m > 0 ? <Text style={styles.barValue}>{m}</Text> : null}
                  <Bar height={(m / max) * BAR_MAX} today={today} delay={i * 40} reduced={reduced} />
                </>
              ) : (
                <Bone w={22} h={32} reduced={reduced} style={{ borderRadius: 8 }} />
              )}
            </View>
            <Text style={[styles.barDay, today && styles.barDayToday]}>{stats ? dayLetter(d) : ' '}</Text>
          </View>
        );
      })}
    </View>
  );
}

function Bar({ height, today, delay, reduced }: { height: number; today: boolean; delay: number; reduced: boolean | null }) {
  // Grows up from the floor: scaled, not resized, so it never re-lays the row.
  const s = useSharedValue(reduced ? 1 : 0.6);
  useEffect(() => {
    s.value = reduced ? 1 : withDelay(150 + delay, withTiming(1, { duration: 350, easing: EASE_OUT }));
  }, [height, delay, reduced, s]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scaleY: s.value }] }));
  if (height <= 0) return <View style={styles.barEmpty} />;
  return (
    <Animated.View
      style={[styles.bar, { height: Math.max(8, height), backgroundColor: today ? colors.primary : pastel.lav }, anim]}
    />
  );
}

// --- Totals -------------------------------------------------------------------------

function TotalRow({
  label,
  value,
  fade,
  reduced,
  last,
}: {
  label: string;
  value: string | null;
  fade: typeof FADE | undefined;
  reduced: boolean | null;
  last?: boolean;
}) {
  return (
    <View
      style={[styles.row, !last && styles.rowLine]}
      accessible
      accessibilityLabel={value ? `${label}: ${value}` : `${label}, loading`}>
      <Text style={styles.rowLabel}>{label}</Text>
      {value ? (
        <Animated.Text entering={fade} style={styles.rowValue}>
          {value}
        </Animated.Text>
      ) : (
        <Bone w={70} h={20} reduced={reduced} />
      )}
    </View>
  );
}

// --- Figuritas ------------------------------------------------------------------------

const TILT = [-2, 2, -1, 2, -2, 1];

function Album({
  stats,
  best,
  reduced,
  fade,
}: {
  stats: ProfileStats | null;
  best: number | null;
  reduced: boolean | null;
  fade: typeof FADE | undefined;
}) {
  const ready = stats && best != null;
  const bands = stats?.bands ?? [];
  const book = ready
    ? album({
        bands: bands.map((b) => b.band),
        bandsDone: bands.filter((b) => b.done >= 1).map((b) => b.band),
        bandProgress: bands.find((b) => b.done < 1)?.done ?? 1,
        bestStreak: best,
        words: stats.words,
        hablarMinutes: stats.hablarMinutes,
        lessons: stats.lessons,
      })
    : null;

  return (
    <View style={{ gap: 14 }}>
      <View style={styles.albumHead}>
        <Text style={styles.albumTitle} accessibilityRole="header">
          Your figuritas
        </Text>
        {book ? (
          <Animated.Text entering={fade} style={styles.albumCount}>
            {book.have} of {book.total}
          </Animated.Text>
        ) : (
          <Bone w={60} h={16} reduced={reduced} />
        )}
      </View>
      <View style={styles.grid}>
        {book
          ? [
              ...book.earned.map((f, i) => <Sticker key={f.key} f={f} tilt={TILT[i % TILT.length]} fade={fade} />),
              ...book.next.map((f, i) => <Slot key={f.key} f={f} first={i === 0} fade={fade} />),
            ]
          : Array.from({ length: 6 }, (_, i) => (
              <View key={i} style={styles.cell}>
                <Bone w={STICKER_W} h={STICKER_H} reduced={reduced} style={{ borderRadius: 18 }} />
                <Bone w={70} h={12} reduced={reduced} />
              </View>
            ))}
      </View>
    </View>
  );
}

const STICKER_W = 88;
const STICKER_H = 96;

function Sticker({ f, tilt, fade }: { f: Figurita; tilt: number; fade: typeof FADE | undefined }) {
  return (
    <Animated.View entering={fade} style={styles.cell} accessible accessibilityLabel={`Figurita: ${f.label}`}>
      <View style={[styles.sticker, { backgroundColor: f.tone, transform: [{ rotate: `${tilt}deg` }] }]}>
        <Image source={f.art} style={styles.stickerArt} contentFit="contain" accessible={false} />
      </View>
      <Text style={styles.cellLabel} numberOfLines={2}>
        {f.label}
      </Text>
    </Animated.View>
  );
}

function Slot({ f, first, fade }: { f: NextFigurita; first: boolean; fade: typeof FADE | undefined }) {
  return (
    <Animated.View
      entering={fade}
      style={styles.cell}
      accessible
      accessibilityLabel={`Next figurita: ${f.label}. ${f.now}, ${Math.round(f.progress * 100)} percent`}>
      <View style={[styles.slot, first && styles.slotFirst]}>
        <Text style={[styles.slotNow, first && { color: colors.primary }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
          {f.now}
        </Text>
        <View style={[styles.slotTrack, first && { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.slotFill,
              { width: `${Math.round(Math.min(1, f.progress) * 100)}%`, backgroundColor: first ? colors.primary : colors.muted },
            ]}
          />
        </View>
      </View>
      <Text style={styles.cellLabel} numberOfLines={2}>
        {f.label}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  topTitle: { ...type.section, fontSize: 22, color: colors.ink },
  gearDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  body: { padding: 20, gap: 18, paddingBottom: 48 },

  stale: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.stone,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    boxShadow: clay.flat,
  },
  staleText: { ...type.body, fontSize: 14, lineHeight: 19, color: colors.ink, flex: 1 },

  hero: {
    backgroundColor: pastel.lav,
    borderRadius: radius.lg,
    padding: 18,
    gap: 16,
    boxShadow: clay.trough,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.card, boxShadow: clay.trough },
  heroText: { flex: 1 },
  name: { ...type.title, letterSpacing: -0.4, color: colors.onPastel },
  joined: { ...type.caption, fontSize: 13, color: colors.onPastel, marginTop: 1 },
  bandBox: { alignItems: 'flex-end' },
  band: { ...type.title, color: colors.onPastel, fontVariant: ['tabular-nums'] },
  bandLabel: { ...type.caption, fontSize: 13, color: colors.onPastel },
  bandRow: { flexDirection: 'row', gap: 6 },
  bandSeg: {
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.card,
    boxShadow: clay.trough,
    overflow: 'hidden',
  },
  bandFill: { flex: 1, backgroundColor: colors.primary, transformOrigin: 'left' },
  bandName: { ...type.caption, color: colors.onPastel, marginTop: 6 },
  place: { ...type.body, color: colors.onPastel },
  placeStrong: { ...font.body[800] },

  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingHorizontal: 16,
    paddingVertical: 14,
    boxShadow: clay.surface,
  },
  flat: { boxShadow: clay.flat },
  streakIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: clay.trough,
  },
  streakTitle: { ...type.section, fontSize: 18, color: colors.ink },
  streakSub: { ...type.body, fontSize: 14, lineHeight: 19, color: colors.muted },

  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 18,
    boxShadow: clay.flat,
  },
  cardTitle: { ...type.section, color: colors.ink },
  weekHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  weekTotal: { ...font.display[800], fontSize: 18, color: colors.primary, fontVariant: ['tabular-nums'] },
  weekSub: { ...type.body, color: colors.muted, marginTop: 4, marginBottom: 14 },
  weekSubBone: { marginTop: 8, marginBottom: 17 },
  bars: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  barCol: { flex: 1, alignItems: 'center', gap: 6 },
  barValue: { ...type.caption, color: colors.muted, fontVariant: ['tabular-nums'] },
  barWell: { height: BAR_MAX + 22, justifyContent: 'flex-end', alignItems: 'center', gap: 4 },
  bar: { width: 22, borderRadius: 8, boxShadow: clay.trough, transformOrigin: 'bottom' },
  barEmpty: { width: 22, height: 6, borderRadius: 3, backgroundColor: colors.border },
  barDay: { ...type.label, color: colors.muted },
  barDayToday: { color: colors.primary },

  list: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingHorizontal: 18,
    paddingVertical: 4,
    boxShadow: clay.flat,
  },
  row: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowLine: { borderBottomWidth: 2, borderBottomColor: colors.border },
  rowLabel: { ...type.body, color: colors.ink },
  rowValue: { ...font.display[900], fontSize: 22, color: colors.ink, fontVariant: ['tabular-nums'] },

  albumHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 6 },
  albumTitle: { ...type.section, fontSize: 22, color: colors.ink },
  albumCount: { ...font.display[800], fontSize: 18, color: colors.primary, fontVariant: ['tabular-nums'] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 22, justifyContent: 'space-between' },
  cell: { width: '31%', alignItems: 'center', gap: 12 },
  cellLabel: { ...type.label, color: colors.ink, textAlign: 'center' },
  sticker: {
    width: STICKER_W,
    height: STICKER_H,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0 0 0 4px ${colors.card}, 0 0 0 6px ${colors.ink}, 2px 3px 0 6px ${colors.ink}`,
  },
  stickerArt: { width: 76, height: 82 },
  slot: {
    width: STICKER_W + 8,
    height: STICKER_H + 8,
    marginVertical: -4,
    borderRadius: 20,
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: colors.muted,
    backgroundColor: colors.stone,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 8,
  },
  slotFirst: { borderColor: colors.primary, backgroundColor: colors.card },
  slotNow: { ...font.display[900], fontSize: 20, color: colors.ink, fontVariant: ['tabular-nums'] },
  slotTrack: { width: 64, height: 8, borderRadius: 4, backgroundColor: colors.card, overflow: 'hidden' },
  slotFill: { height: 8 },

  error: { alignItems: 'center', gap: 10, paddingTop: 24, paddingHorizontal: 12 },
  errorArt: { width: 150, height: 190 },
  errorTitle: { ...type.title, color: colors.ink, textAlign: 'center' },
  errorBody: { ...type.body, color: colors.muted, textAlign: 'center' },
  retry: {
    marginTop: 10,
    minHeight: 54,
    paddingHorizontal: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: clay.button,
  },
  retryText: { ...font.display[900], fontSize: 18, color: colors.onPrimary },
});
