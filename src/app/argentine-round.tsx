import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type Cheer, cheerFor, CheerUpContext, LessonCheer, makeCheer } from '@/components/lesson-cheer';
import { PerfectLesson } from '@/components/perfect-lesson';
import type { RoundStatsData } from '@/components/round-stats';
import { StreakAlmost } from '@/components/streak-almost';
import { StreakCelebration } from '@/components/streak-celebration';
import { LessonEnd } from '@/components/unit-progress';
import { Exercise } from '@/components/exercises';
import { PathLessonDone } from '@/components/path-lesson-done';
import { SlangOpener } from '@/components/slang-opener';
import { Button } from '@/components/ui';
import { WordIntro } from '@/components/word-intro';
import {
  type ArPack,
  type ArWord,
  type PackItem,
  buildPackRound,
  decoyWords,
  findPack,
  knownIn,
  loadCourseWords,
  toForm,
  toGapForm,
  WORDS_MAX,
  WORDS_RETRIES,
} from '@/lib/argentine';
import { savePackScore, usePackScores } from '@/lib/argentine-scores';
import { artOf, clipsOf, drawWordRound, packOfWord, saveWordTries, takeWordRound } from '@/lib/argentine-words';
import { useAuth } from '@/lib/auth';
import { lessonWithUnit } from '@/lib/lesson';
import { goBack } from '@/lib/nav';
import type { FinishResult } from '@/lib/round';
import { useStatusBarColor } from '@/lib/status-bar-color';
import { clay, colors, font, pastel } from '@/lib/theme';
import { finishPathLesson, finishSideRound, unitSlang, unitSlangCourse } from '@/lib/unit-extras';
import { holdAudio, preloadAudio, releaseAudio } from '@/lib/audio';
import { success } from '@/lib/haptics';
import { preloadPackArt } from '@/lib/word-art';
import { useStudyTime } from '@/lib/study-time';

// ---------------------------------------------------------------------------
// One play of an Argentine pack (?pack=<slug>). The course's own exercises,
// a round as long as a course lesson (buildPackRound, long), graded here and
// nowhere else: nothing is scheduled, and all that is kept is the share she
// got right on the first try. A miss comes back once at the end,
// the way a lesson re-asks, without counting toward the score.
//
// The Words tab's two buttons play the same round over words from any pack
// (?mode=practice: the learned words that need it most; ?mode=shuffle: any
// words, the unlearned ones taught on the spot). Nothing is saved but each
// word's first tries (argentine-words.ts), which every round here adds to.
//
// A unit's slang class on the road (?lesson=<id>) is the same round over the
// unit's cards (unit-extras.ts), taught the first-time way; finishing it
// finishes the lesson and goes back to the path. Where the unit also teaches
// slang as course words, the cards are the first half: the lesson goes on in
// /practice, which drills those words and finishes it.
// ---------------------------------------------------------------------------

/** Each word once: the packs of a slang class share their theme's words. */
const uniqueWords = (words: ArWord[]) => [...new Map(words.map((w) => [w.id, w])).values()];

export default function ArgentineRound() {
  // Time here counts toward her minutes on the profile.
  useStudyTime('words');
  const { pack: slug, first, all, lesson: lessonId, mode: rawMode, adult: rawAdult } = useLocalSearchParams<{
    pack?: string;
    first?: string;
    all?: string;
    lesson?: string;
    mode?: string;
    /** The tab's 18+ switch, passed along: the stored one reads too late for the draw. */
    adult?: string;
  }>();
  const pack = slug ? findPack(slug) : null;
  const mode = rawMode === 'practice' || rawMode === 'shuffle' ? rawMode : null;
  const scores = usePackScores();
  const adult = rawAdult === '1';
  // A practice or a shuffle is drawn before the first frame — mostly by the
  // Words tab, ahead of the tap — so the round opens on its first card.
  const [firstDraw] = useState(() => (mode ? takeWordRound(mode, scores, adult) : null));
  /** The words a practice or a shuffle drew; their packs give the wrong answers. */
  const [drawn, setDrawn] = useState<ArWord[] | null>(firstDraw?.words ?? null);
  /** Each word's first try this round, saved at the end. */
  const wordTries = useRef<{ id: string; right: boolean }[]>([]);
  /** The unit's slang class, once its unit is known; null if it has none. */
  const [slang, setSlang] = useState<{ words: ArWord[]; packs: ArPack[] } | null | undefined>(undefined);
  const [ended, setEnded] = useState<{ result: FinishResult | null } | null>(null);
  /** The lesson goes on in /practice after the cards: its unit teaches slang as course words. */
  const [goesOn, setGoesOn] = useState(false);
  /** The unit couldn't be read at all, which says nothing about whether the class exists. */
  const [unreachable, setUnreachable] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const { profile } = useAuth();
  const userId = profile?.id;

  const [queue, setQueue] = useState<PackItem[] | null>(firstDraw?.queue ?? null);
  // Load the round's pictures while the opener is up, before the first card.
  useEffect(() => {
    if (queue) preloadPackArt(queue.flatMap(artOf));
  }, [queue]);
  const [index, setIndex] = useState(0);
  // The clips of the screen she is on and the two after it, ahead of the
  // press (the course's way, practice.tsx); then the rest of the round, once.
  useEffect(() => {
    if (!queue) return;
    for (const it of queue.slice(index, index + 3)) for (const clip of clipsOf(it)) void preloadAudio(clip);
  }, [queue, index]);
  const warmedAll = useRef(false);
  useEffect(() => {
    if (!queue || index < 1 || warmedAll.current) return;
    warmedAll.current = true;
    for (const it of queue) for (const clip of clipsOf(it)) void preloadAudio(clip);
  }, [queue, index]);
  /** A Words round's end, the course's way: perfect screen, lesson end, streak. */
  const [over, setOver] = useState<{ result: FinishResult | null; stats: RoundStatsData } | null>(null);
  const [perfectSeen, setPerfectSeen] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const startedAt = useRef<number | null>(null);
  const ending = useRef(false);
  /** First tries on graded screens: how the score is worked out. */
  const firstTries = useRef<boolean[]>([]);
  const retried = useRef(new Set<number>());
  /** Past the opener: the butter screen that says this round is slang. */
  const [started, setStarted] = useState(false);
  // The butter "Slang" opener belongs to a unit's slang class on the road,
  // where it says what kind of step this is. A Words round goes straight in.
  const opening = !!lessonId && !started && !over && !ended && !!queue?.length;
  useEffect(() => {
    if (!lessonId && queue?.length && startedAt.current == null) startedAt.current = Date.now();
  }, [lessonId, queue]);

  // Answers in a row, for the course's mid-lesson cheers (practice.tsx): at
  // most one every 3 questions, never on the last one.
  const inRow = useRef({ run: 0, comeback: false, lastAt: -10 });
  const [cheer, setCheer] = useState<Cheer | null>(null);
  const clearCheer = useCallback(() => {
    setCheer(null);
    releaseAudio();
  }, []);
  useEffect(() => () => releaseAudio(false), []);

  useStatusBarColor(opening ? pastel.butter : colors.bg);

  // Wrong answers come from the pack, its theme, then any clean word; the gap
  // draws from the same words as they appear in their examples.
  const decoys = useMemo(() => {
    if (pack) return decoyWords(pack);
    if (slang) return uniqueWords(slang.packs.flatMap(decoyWords));
    if (drawn) {
      const packs = [...new Set(drawn.map((w) => packOfWord(w.id)).filter((p): p is ArPack => !!p))];
      return uniqueWords([...drawn, ...packs.flatMap(decoyWords)]);
    }
    return [];
  }, [pack, slang, drawn]);
  const forms = useMemo(() => decoys.map(toForm), [decoys]);
  const gapForms = useMemo(() => decoys.map(toGapForm), [decoys]);

  useEffect(() => {
    if (!lessonId) return;
    let cancelled = false;
    lessonWithUnit(lessonId)
      .then(
        ({ unit }) => ({ found: unitSlang(unit.slug), course: unitSlangCourse(unit.slug) }),
        () => {
          if (!cancelled) setUnreachable(true);
          return { found: null, course: false };
        },
      )
      .then(({ found, course }) => {
        if (cancelled) return;
        // No cards, but course words to drill: the lesson is all in /practice.
        if (!found && course) return void router.replace(`/practice?lesson=${lessonId}`);
        setGoesOn(course);
        setSlang(found);
        if (found) setQueue(buildPackRound(found.words, true));
      });
    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  useEffect(() => {
    if (!pack || !userId) return;
    let cancelled = false;
    loadCourseWords(userId)
      .catch(() => new Set<string>())
      .then((known) => {
        if (cancelled) return;
        // all=1: she knows every word from the course and chose to review the
        // pack anyway, so none are left out (and none are taught from zero).
        const fresh = all === '1' ? pack.words : pack.words.filter((w) => !knownIn(known, w));
        const words = fresh.length ? fresh : pack.words;
        // The words the course taught her stay in the pack's passes when too
        // few are left to learn — never another pack's.
        const review = pack.words.filter((w) => !words.includes(w));
        setQueue(buildPackRound(words, first === '1', { long: true, review }));
      });
    return () => {
      cancelled = true;
    };
  }, [pack, userId, first, all]);

  // Drawn above when it could be; otherwise once her stats are read, on the
  // scores the tab showed.
  const drew = useRef(!!firstDraw);
  useEffect(() => {
    if (!mode || drew.current) return;
    drew.current = true;
    void drawWordRound(mode, scores, adult).then(({ words, queue: q }) => {
      setDrawn(words);
      setQueue(q);
    });
  }, [mode, scores, adult]);

  if (lessonId) {
    if (ended) return <PathLessonDone lessonId={lessonId} result={ended.result} />;
    if (slang === null) {
      // The road can hold a class this build has no words for (the plan ships in
      // the app, the road in the database). It is skipped rather than left as a
      // step she can never finish.
      const skip = () => {
        setSkipping(true);
        void finishPathLesson(lessonId, null).then((result) => (result ? setEnded({ result }) : setSkipping(false)));
      };
      return (
        <SafeAreaView style={styles.safe}>
          <View style={styles.center}>
            <Text style={styles.centerText}>
              {unreachable ? "Couldn't load this class. Check your connection and try again." : "This class isn't in this version of the app."}
            </Text>
            {unreachable ? null : <Button title="Skip it" loading={skipping} onPress={skip} />}
            <Button title="Back to the course" variant={unreachable ? 'primary' : 'ghost'} onPress={() => goBack('/home')} />
          </View>
        </SafeAreaView>
      );
    }
  } else if (!pack && !mode) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.centerText}>This pack doesn't exist.</Text>
          <Button title="Back to words" onPress={() => router.dismissTo('/words')} />
        </View>
      </SafeAreaView>
    );
  }

  // Still loading: the round's own frame, so the screen it opens into is
  // already the right one, and only after a beat a sign that it is working.
  if (!queue) return <RoundLoading onClose={() => goBack(lessonId ? '/home' : '/words')} />;

  if (queue.length === 0 && mode) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.emoji}>🧉</Text>
          <Text style={styles.centerTitle}>Nothing to practice yet</Text>
          <Text style={styles.centerText}>Finish a pack first, then come back here to go over its words.</Text>
          <Button title="Back" onPress={() => goBack('/words')} />
        </View>
      </SafeAreaView>
    );
  }

  if (queue.length === 0 && pack) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.emoji}>🧉</Text>
          <Text style={styles.centerTitle}>You know all of these already</Text>
          <Text style={styles.centerText}>The course taught you every word in this pack.</Text>
          <Button title="Back" onPress={() => goBack('/words')} />
        </View>
      </SafeAreaView>
    );
  }

  // Where a Words round goes when it's over: back to the tab, or past a
  // pack's own page (which would only offer it again) to where she picked it.
  const leave = () => {
    if (mode || !pack) return goBack('/words');
    if (router.canDismiss()) router.dismiss(2);
    else router.replace(`/argentine-theme?theme=${pack.theme}`);
  };
  const again = () =>
    router.replace(mode ? `/argentine-round?mode=${mode}${adult ? '&adult=1' : ''}` : `/argentine-round?pack=${pack?.slug}`);

  // The course's end, screen for screen (practice.tsx): a flawless round opens
  // on PerfectLesson, then the lesson's end with how it went, then the streak
  // celebration when this was the round that moved it.
  if (over) {
    const r = over.result;
    const streak = r?.current_streak ?? 0;
    const oneMore = r && r.recoverable_streak > 0 ? r.recoverable_streak : null;
    const celebrate = !!r && (oneMore != null || (streak > 0 && streak !== r.previous_streak));
    if (over.stats.accuracy === 100 && !perfectSeen) return <PerfectLesson onNext={() => setPerfectSeen(true)} />;
    if (celebrating && oneMore != null) {
      return <StreakAlmost lost={oneMore} moreLabel="One more round" onMore={again} onHome={leave} />;
    }
    if (celebrating && r) {
      return (
        <SafeAreaView style={styles.safe}>
          <StreakCelebration previous={r.previous_streak} streak={streak} onDone={leave} />
        </SafeAreaView>
      );
    }
    return (
      <SafeAreaView style={styles.safe}>
        <LessonEnd
          lessonId={null}
          streak={streak}
          celebrate={celebrate}
          stats={over.stats}
          onNext={() => (celebrate ? setCelebrating(true) : leave())}
        />
      </SafeAreaView>
    );
  }

  const current = queue[index];

  const next = (q: PackItem[]) => {
    if (index + 1 < q.length) {
      setIndex(index + 1);
      return;
    }
    const tries = firstTries.current;
    const score = tries.length ? Math.round((tries.filter(Boolean).length / tries.length) * 100) : 100;
    void saveWordTries(wordTries.current);
    wordTries.current = [];
    // The second half, where there is one, finishes the lesson.
    if (lessonId && goesOn) return void router.replace(`/practice?lesson=${lessonId}`);
    if (lessonId) return void finishPathLesson(lessonId, score).then((result) => setEnded({ result }));
    if (!pack && !mode) return;
    if (ending.current) return;
    ending.current = true;
    const stats: RoundStatsData = {
      accuracy: tries.length ? score : null,
      seconds: startedAt.current ? (Date.now() - startedAt.current) / 1000 : 0,
      words: new Set(q.map((it) => (it.kind === 'intro' ? it.word.id : it.item.form.id.replace(/^ar:/, '')))).size,
      newWords: q.filter((it) => it.kind === 'intro').length,
    };
    // The day counts like a lesson's (finish_lesson), so the streak moves and
    // is celebrated the same way.
    void Promise.all([finishSideRound(score), pack ? savePackScore(pack.slug, score) : null]).then(([result]) =>
      setOver({ result, stats }),
    );
  };

  const onAnswered = (wrongIds: string[]) => {
    if (current.kind !== 'exercise') return;
    const right = wrongIds.length === 0;
    let q = queue;
    // A cheer for a run of right answers, the course's way.
    const r = inRow.current;
    if (!right) {
      r.run = 0;
      r.comeback = true;
    } else {
      r.run += 1;
      const pick = cheerFor(r.run, r.comeback);
      if (pick && index + 1 < queue.length && index - r.lastAt >= 3) {
        r.lastAt = index;
        if (pick === 'back') r.comeback = false;
        success();
        holdAudio();
        setCheer(makeCheer(pick, r.run));
      }
    }
    if (!current.item.isRetry) {
      firstTries.current.push(right);
      // Word by word: a matching screen asks each of its words at once.
      const ids = current.item.group?.length ? current.item.group.map((f) => f.id) : [current.item.form.id];
      for (const id of ids)
        if (id.startsWith('ar:')) wordTries.current.push({ id: id.slice(3), right: !wrongIds.includes(id) });
    }
    // A miss is asked again at the end — once, and only while the round stays
    // within the course's size: WORDS_RETRIES re-asks, WORDS_MAX screens.
    if (
      !right &&
      !current.item.isRetry &&
      !retried.current.has(index) &&
      retried.current.size < WORDS_RETRIES &&
      queue.length < WORDS_MAX
    ) {
      retried.current.add(index);
      q = [...queue, { kind: 'exercise', item: { ...current.item, isRetry: true } }];
      setQueue(q);
    }
    next(q);
  };

  return (
    <SafeAreaView style={[styles.safe, opening && styles.opening]} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable onPress={() => goBack(lessonId ? '/home' : '/words')} hitSlop={12} accessibilityLabel="Close">
          <Ionicons name="close" size={26} color={opening ? colors.ink : colors.muted} />
        </Pressable>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${opening ? 0 : Math.max((index / queue.length) * 100, 3)}%` },
            ]}
          />
        </View>
        <Text style={[styles.counter, opening && { color: colors.ink }]}>
          {opening ? 0 : index + 1}/{queue.length}
        </Text>
      </View>

      {opening ? (
        <SlangOpener
          onStart={() => {
            startedAt.current = Date.now();
            setStarted(true);
          }}
        />
      ) : current.kind === 'intro' ? (
        <WordIntro
          key={`intro-${index}`}
          word={current.word}
          onDone={() => next(queue)}
        />
      ) : (
        <CheerUpContext.Provider value={cheer !== null}>
          <Exercise
            key={`${current.item.form.id}-${index}`}
            item={current.item}
            allForms={current.item.mode.startsWith('sentence_gap') ? gapForms : forms}
            allSentences={[]}
            onIntroDone={() => next(queue)}
            onAnswered={onAnswered}
          />
        </CheerUpContext.Provider>
      )}
      <LessonCheer cheer={cheer} onDone={clearCheer} />
    </SafeAreaView>
  );
}

/** Past this, a round still loading says so; before it, the frame alone. */
const LOADING_SHOWN_MS = 400;

function RoundLoading({ onClose }: { onClose: () => void }) {
  const [slow, setSlow] = useState(false);
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const t = setTimeout(() => {
      setSlow(true);
      Animated.timing(fade, { toValue: 1, duration: 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    }, LOADING_SHOWN_MS);
    return () => clearTimeout(t);
  }, [fade]);
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Close">
          <Ionicons name="close" size={26} color={colors.muted} />
        </Pressable>
        <View style={styles.progressTrack} />
        <View style={styles.counterSpace} />
      </View>
      {slow ? (
        <Animated.View style={[styles.center, { opacity: fade }]} accessibilityLabel="Loading">
          <ActivityIndicator color={colors.muted} />
        </Animated.View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  opening: { backgroundColor: pastel.butter },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },
  progressTrack: {
    flex: 1,
    height: 18,
    borderRadius: 99,
    backgroundColor: colors.trough,
    boxShadow: clay.trough,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 99, backgroundColor: colors.progress },
  counter: { ...font.body[800], fontSize: 13, color: colors.muted, minWidth: 40, textAlign: 'right' },
  counterSpace: { minWidth: 40 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    padding: 24,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  emoji: { fontSize: 56 },
  centerTitle: { ...font.display[800], fontSize: 22, color: colors.ink, textAlign: 'center' },
  centerText: { ...font.body[600], fontSize: 15, color: colors.muted, textAlign: 'center', lineHeight: 21 },
});
