import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { FitText } from '@/components/fit-text';
import { IconButton, rise } from '@/components/onboarding-ui';
import { useAuth } from '@/lib/auth';
import { localDateStr } from '@/lib/dates';
import { feedbackStore, useFeedbackAccess } from '@/lib/feedback';
import { album, type Figurita, type NextFigurita } from '@/lib/figuritas';
import { goBack } from '@/lib/nav';
import { fetchProfileStats, peekProfileStats, profileStatsNow, type ProfileStats } from '@/lib/profile-stats';
import { loadProgressSummary, peekProgressSummary, progressSummaryNow, type ProgressSummary } from '@/lib/progress';
import { useStatusBarColor } from '@/lib/status-bar-color';
import { streakStatus } from '@/lib/streak';
import { fetchStreakWeek, useStreakWeekValue } from '@/lib/streak-week';
import { clay, colors, font, pastel, pastelGrad, type PastelName, press, radius, type } from '@/lib/theme';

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
  // This launch's last numbers paint the first frame; the phone's copy, then
  // the real count, follow.
  const [stats, setStats] = useState<ProfileStats | null>(() => (userId ? profileStatsNow(userId) : null));
  const [failed, setFailed] = useState(false);
  // True once the numbers arrived after a skeleton: only then do they fade in.
  const [waited, setWaited] = useState(false);

  // Where she is and what she has actually done (placement skips set apart).
  const [progress, setProgress] = useState<ProgressSummary | null>(() => (userId ? progressSummaryNow(userId) : null));
  useEffect(() => {
    if (!userId) return;
    void peekProgressSummary(userId).then((p) => {
      if (p) setProgress((cur) => cur ?? p);
    });
  }, [userId]);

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
      loadProgressSummary(userId)
        .then(setProgress)
        .catch(() => {});
    }, [userId, load]),
  );

  const status = week ? streakStatus(week.streak) : null;
  const streakDays = status?.kind === 'alive' || status?.kind === 'recovering' ? status.days : 0;
  const best = Math.max(week?.streak?.longest_streak ?? 0, streakDays);
  const fade = waited && !reduced ? FADE : undefined;

  const weekTotal = stats ? stats.minutes.reduce((a, b) => a + b, 0) : 0;
  const activeDays = stats ? stats.minutes.filter((m) => m > 0).length : 0;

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

        {/* Her name, where she is in the course, and the way to move to another section. */}
        <Animated.View entering={rise(0, reduced)} style={styles.heroWrap}>
          <LinearGradient colors={pastelGrad.sage} style={styles.hero}>
            <View style={styles.heroHead}>
              <View style={styles.heroNames}>
                <FitText style={styles.name} lines={1}>
                  {profile?.display_name || 'You'}
                </FitText>
                <FitText style={styles.email} lines={1}>
                  {session?.user.email?.endsWith('@privaterelay.appleid.com')
                    ? 'Signed in with Apple'
                    : (session?.user.email ?? '')}
                </FitText>
              </View>
              <View style={styles.initial} accessible={false}>
                <Text style={styles.initialText}>{(profile?.display_name || 'Y').trim().charAt(0).toUpperCase()}</Text>
              </View>
            </View>
            {progress?.section ? (
              <View style={styles.sectionCard}>
                <View style={styles.sectionText}>
                  <Text style={styles.sectionEyebrow}>Section {progress.section.ordinal}</Text>
                  <FitText style={styles.sectionTitle} lines={1}>
                    {progress.section.title_en}
                  </FitText>
                  {progress.sectionTotal > 0 ? (
                    <Text style={styles.sectionCount}>
                      {progress.sectionDone} of {progress.sectionTotal} lessons
                    </Text>
                  ) : null}
                </View>
                {progress.sectionTotal > 0 ? (
                  <SectionRing done={progress.sectionDone} total={progress.sectionTotal} reduced={reduced} />
                ) : null}
              </View>
            ) : null}
          </LinearGradient>
        </Animated.View>

        {/* Her numbers. The streak tile is the way into the streak calendar. */}
        <Animated.View entering={rise(1, reduced)} style={styles.statsBlock}>
          <View style={styles.stats}>
            <Stat
              icon="flame"
              fill={pastel.flame}
              tone="peach"
              value={week ? streakDays : null}
              label="day streak"
              onPress={week ? () => router.push('/streak') : undefined}
            />
            <Stat
              icon="book"
              fill={pastel.butter}
              tone="butter"
              value={progress?.lessonsDone ?? null}
              label={progress?.lessonsDone === 1 ? 'lesson done' : 'lessons done'}
            />
            <Stat
              icon="chatbubble-ellipses"
              fill={pastel.sky}
              tone="sky"
              value={progress?.wordsPracticed ?? null}
              label="words practiced"
            />
          </View>
          {progress && progress.lessonsSkipped > 0 ? (
            <Text style={styles.skippedNote}>
              +{progress.lessonsSkipped.toLocaleString('en')} {progress.lessonsSkipped === 1 ? 'lesson' : 'lessons'} skipped with a level test
            </Text>
          ) : null}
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

            <Animated.View entering={rise(3, reduced)}>
              <Album stats={stats} progress={progress} best={week ? best : null} reduced={reduced} fade={fade} />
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

// --- Section ring ---------------------------------------------------------------

const RING = 60;
const RING_STROKE = 7;
const RING_R = (RING - RING_STROKE) / 2;
const RING_C = 2 * Math.PI * RING_R;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** How far through her section she is: a ring that fills once, the % inside. */
function SectionRing({ done, total, reduced }: { done: number; total: number; reduced: boolean | null }) {
  const value = Math.max(0, Math.min(1, done / total));
  const pct = Math.round(value * 100);
  const p = useSharedValue(reduced ? value : 0);
  useEffect(() => {
    p.value = reduced ? value : withDelay(150, withTiming(value, { duration: 500, easing: EASE_OUT }));
  }, [value, reduced, p]);
  const arc = useAnimatedProps(() => ({ strokeDashoffset: RING_C * (1 - p.value) }));
  return (
    <View
      style={styles.ring}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${pct}% of this section done, ${done} of ${total} lessons`}
      accessibilityValue={{ min: 0, max: 100, now: pct }}>
      <Svg width={RING} height={RING} style={StyleSheet.absoluteFill}>
        <Circle cx={RING / 2} cy={RING / 2} r={RING_R} stroke={colors.stone} strokeWidth={RING_STROKE} fill="none" />
        <AnimatedCircle
          cx={RING / 2}
          cy={RING / 2}
          r={RING_R}
          stroke={colors.primary}
          strokeWidth={RING_STROKE}
          strokeLinecap="round"
          strokeDasharray={`${RING_C} ${RING_C}`}
          animatedProps={arc}
          fill="none"
          transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
        />
      </Svg>
      <Text style={styles.ringText}>{pct}%</Text>
    </View>
  );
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

/** The glyphs a stat can wear: each has a filled and an `-outline` cut. */
type StatGlyph = 'flame' | 'book' | 'chatbubble-ellipses';

/** A number of hers on a pastel tile — the same tile Hablar's stats use. A dash until it loads.
 *  Its glyph is drawn the way the header's streak flame is: filled in colour,
 *  outlined in ink, on a little cream sticker. */
function Stat({
  icon,
  fill,
  tone,
  value,
  label,
  onPress,
}: {
  icon: StatGlyph;
  fill: string;
  tone: PastelName;
  value: number | null;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessible
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${value ?? 'Loading'} ${label}`}
      style={({ pressed }) => [
        styles.stat,
        { backgroundColor: pastel[tone], transform: [{ scale: pressed ? press.scale : 1 }] },
        onPress ? webPress : undefined,
      ]}>
      <View style={styles.statBadge}>
        <View style={styles.statGlyph}>
          <Ionicons name={icon} size={17} color={fill} style={StyleSheet.absoluteFill} />
          <Ionicons name={`${icon}-outline`} size={17} color={colors.onPastel} style={StyleSheet.absoluteFill} />
        </View>
      </View>
      {/* Keyed by the value: FitText hides while it measures, and "–" → the number
          in a box of the same size fires no new layout, so it stayed hidden. */}
      <FitText key={value ?? 'loading'} style={styles.statNum} lines={1}>
        {value == null ? '–' : value.toLocaleString('en')}
      </FitText>
      <Text style={styles.statLabel} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

// --- Figuritas ------------------------------------------------------------------------

const TILT = [-2, 2, -1, 2, -2, 1];

function Album({
  stats,
  progress,
  best,
  reduced,
  fade,
}: {
  stats: ProfileStats | null;
  /** Lessons and words she actually did: the tiles' numbers, so the two agree. */
  progress: ProgressSummary | null;
  best: number | null;
  reduced: boolean | null;
  fade: typeof FADE | undefined;
}) {
  const ready = stats && progress && best != null;
  const bands = stats?.bands ?? [];
  const book = ready
    ? album({
        bands: bands.map((b) => b.band),
        bandsDone: bands.filter((b) => b.done >= 1).map((b) => b.band),
        bandProgress: bands.find((b) => b.done < 1)?.done ?? 1,
        bestStreak: best,
        words: progress.wordsPracticed,
        hablarMinutes: stats.hablarMinutes,
        lessons: progress.lessonsDone,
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

  heroWrap: { borderRadius: radius.xl, boxShadow: clay.surface },
  hero: { borderRadius: radius.xl, paddingHorizontal: 20, paddingVertical: 20 },
  heroHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroNames: { flex: 1 },
  email: { ...type.body, color: colors.onPastel, opacity: 0.8, marginTop: 2 },
  initial: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: pastel.butter,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: clay.trough,
  },
  initialText: { ...font.display[900], fontSize: 24, color: colors.onPastel },
  sectionCard: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 12,
    boxShadow: clay.trough,
  },
  sectionText: { flex: 1, gap: 2 },
  sectionEyebrow: { ...type.label, fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.muted },
  sectionTitle: { ...font.display[800], fontSize: 18, lineHeight: 22, color: colors.ink },
  sectionCount: { ...type.caption, color: colors.muted },
  statsBlock: { gap: 10 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, gap: 2, boxShadow: clay.surface },
  statBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: clay.trough,
    marginBottom: 4,
  },
  statGlyph: { width: 17, height: 17 },
  statNum: { ...font.display[800], fontSize: 26, lineHeight: 30, color: colors.onPastel, fontVariant: ['tabular-nums'] },
  statLabel: { ...font.body[800], fontSize: 12, color: colors.onPastel, opacity: 0.8 },
  skippedNote: { ...type.caption, color: colors.muted, paddingHorizontal: 4 },
  name: { ...type.title, fontSize: 28, letterSpacing: -0.5, color: colors.onPastel },
  ring: { width: RING, height: RING, alignItems: 'center', justifyContent: 'center' },
  ringText: { ...font.display[800], fontSize: 15, color: colors.onPastel, fontVariant: ['tabular-nums'] },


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
