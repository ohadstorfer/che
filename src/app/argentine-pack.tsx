import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import {
  type ArWord,
  cachedCourseWords,
  findPack,
  findTheme,
  knownIn,
  loadCourseWords,
  packsOf,
} from '@/lib/argentine';
import { usePackScores } from '@/lib/argentine-scores';
import { type Strength, strengthOf, useWordStats } from '@/lib/argentine-words';
import { useAuth } from '@/lib/auth';
import { goBack } from '@/lib/nav';
import { useStatusBarColor } from '@/lib/status-bar-color';
import { clay, colors, font, pastel, radius } from '@/lib/theme';
import { FitText } from '@/components/fit-text';

// ---------------------------------------------------------------------------
// One Argentine pack (?pack=<slug>), just before she plays it: what it is, how
// she did last time, and every word in it — a tap opens a word's note and its
// example. Words she has already learned in the course (answered there, not
// just skipped past by a placement) are marked "learned" and
// left out of the play — unless she knows them all, and then the button
// plays the whole pack as a review. The button stays pinned at the bottom,
// however long the list, so starting is always one tap.
// ---------------------------------------------------------------------------

export default function ArgentinePack() {
  useStatusBarColor(colors.bg);
  const { pack: slug } = useLocalSearchParams<{ pack?: string }>();
  const pack = slug ? findPack(slug) : null;
  const { profile } = useAuth();
  const scores = usePackScores();
  const bottom = useSafeAreaInsets().bottom;
  // The set kept from the Words tab paints the first frame; a fresh one
  // replaces it behind the screen.
  const [known, setKnown] = useState<Set<string> | null>(() =>
    profile?.id ? cachedCourseWords(profile.id) : null,
  );
  const [open, setOpen] = useState<string | null>(null);
  const stats = useWordStats();

  useEffect(() => {
    if (!profile?.id) return;
    let cancelled = false;
    loadCourseWords(profile.id)
      .then((set) => !cancelled && setKnown(set))
      .catch(() => !cancelled && setKnown((had) => had ?? new Set()));
    return () => {
      cancelled = true;
    };
  }, [profile?.id]);

  if (!pack) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.missing}>
          <Text style={styles.missingText}>This pack doesn't exist.</Text>
          <Button title="Back to words" onPress={() => router.dismissTo('/words')} />
        </View>
      </SafeAreaView>
    );
  }

  const theme = findTheme(pack.theme);
  const siblings = packsOf(pack.theme);
  const score = scores[pack.slug];
  const isKnown = (w: ArWord) => !!known && knownIn(known, w);
  const knownCount = pack.words.filter(isKnown).length;
  const toLearn = pack.words.length - knownCount;
  // Every word already known from the course: the pack is still hers to play,
  // as a quick review of all of it, never a button that does nothing.
  const allKnown = known !== null && toLearn === 0;
  // A play is about as long as a course lesson (13–17 screens) however many
  // words are new: roughly two and a half minutes, a little less with no
  // cards to read.
  const minutes = score || allKnown ? 2 : 3;
  // How she holds each word: her Words rounds first, the course second.
  const strengths: Strength[] = pack.words.map((w) => strengthOf(stats?.[w.id], isKnown(w)));
  const play = () => {
    if (allKnown) router.push(`/argentine-round?pack=${pack.slug}&all=1`);
    else router.push(`/argentine-round?pack=${pack.slug}${score ? '' : '&first=1'}`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Pressable
          onPress={() => goBack(`/argentine-theme?theme=${pack.theme}`)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Back to ${theme?.title ?? 'Argentine'}`}
          style={styles.back}>
          <Ionicons name="chevron-back" size={24} color={colors.muted} />
          <Text style={styles.backText}>
            {theme?.title ?? 'Argentine'}
            {siblings.length > 1 ? ` · Pack ${siblings.indexOf(pack) + 1} of ${siblings.length}` : ''}
          </Text>
        </Pressable>

        {pack.vulgar ? <Text style={styles.adult}>18+ · Rude words</Text> : null}

        <Guide strengths={strengths} />

        <View style={styles.list}>
          {pack.words.map((w, i) => {
            const expanded = open === w.id;
            const strength = strengths[i];
            return (
              <Pressable
                key={w.id}
                onPress={() => setOpen(expanded ? null : w.id)}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                accessibilityHint="Shows how the word is used"
                style={({ pressed }) => [
                  styles.row,
                  i > 0 && styles.rowRule,
                  expanded && styles.rowOpen,
                  pressed && !expanded && { backgroundColor: colors.bg },
                ]}>
                <View style={styles.rowTop}>
                  <View style={styles.rowWord}>
                    <View
                      style={[styles.dot, { backgroundColor: STRENGTH_COLOR[strength] }]}
                      accessibilityLabel={STRENGTH_LABEL[strength]}
                    />
                    <Text style={[styles.es, expanded && styles.esOpen]}>{w.es}</Text>
                  </View>
                  <FitText
                    style={[styles.en, expanded && styles.enOpen]}
                    lines={expanded ? 2 : 1}>
                    {w.en}
                  </FitText>
                </View>
                {expanded ? (
                  <View style={{ gap: 10 }}>
                    <Text style={styles.note}>{w.note}</Text>
                    <View style={styles.example}>
                      <Text style={styles.exEs}>
                        <Highlighted text={w.example.es} part={w.gap} />
                      </Text>
                      <Text style={styles.exEn}>{w.example.en}</Text>
                    </View>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.dock, { paddingBottom: 16 + bottom }]}>
        {/* Until the known words are in, the count isn't real yet: the button
            says it's checking (with its spinner) instead of offering a
            number it can't keep. */}
        <Button
          title={allKnown || score ? 'Practice this pack' : `Learn ${toLearn} new ${toLearn === 1 ? 'word' : 'words'}`}
          onPress={play}
          loading={known === null}
        />
        <Text style={styles.dockNote}>
          {`About ${minutes} minutes`}
          {score ? ` · Best ${score.best}%` : ' · tap a word to see how it\'s used'}
        </Text>
      </View>
    </SafeAreaView>
  );
}

/** The deep sage of a word she holds well: the pastel is too pale for a dot. */
const STRONG_GREEN = '#7FB98F';

const STRENGTH_COLOR: Record<Strength, string> = {
  strong: STRONG_GREEN,
  practicing: pastel.peach,
  new: colors.card,
};
const STRENGTH_LABEL: Record<Strength, string> = { strong: 'Strong', practicing: 'Practicing', new: 'New' };

/**
 * The pack at a glance: a segment per word in its colour, and how many of each
 * underneath — the key to the dots in the list.
 */
function Guide({ strengths }: { strengths: Strength[] }) {
  const count = (k: Strength) => strengths.filter((x) => x === k).length;
  // All three, even at 0: the guide is the key to the colours, not just a tally.
  const parts = ['strong', 'practicing', 'new'] as const;
  return (
    <View
      style={styles.guide}
      accessible
      accessibilityLabel={parts.map((k) => `${count(k)} ${STRENGTH_LABEL[k].toLowerCase()}`).join(', ')}>
      <View style={styles.bar}>
        {strengths.map((k, i) => (
          <View key={i} style={[styles.segment, { backgroundColor: STRENGTH_COLOR[k] }]} />
        ))}
      </View>
      <View style={styles.legend}>
        {parts.map((k) => (
          <View key={k} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: STRENGTH_COLOR[k] }]} />
            <Text style={styles.legendText}>
              {count(k)} {STRENGTH_LABEL[k].toLowerCase()}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** The example with the word itself set in bold. */
function Highlighted({ text, part }: { text: string; part: string }) {
  const at = text.toLocaleLowerCase('es').indexOf(part.toLocaleLowerCase('es'));
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <Text style={styles.exWord}>{text.slice(at, at + part.length)}</Text>
      {text.slice(at + part.length)}
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 20, paddingTop: 12, gap: 18, maxWidth: 560, width: '100%', alignSelf: 'center', paddingBottom: 32 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start', minHeight: 44, marginLeft: -6 },
  backText: { ...font.body[700], fontSize: 15, color: colors.muted },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  missingText: { ...font.body[600], fontSize: 16, color: colors.muted },

  adult: {
    ...font.body[800],
    alignSelf: 'flex-start',
    fontSize: 13,
    color: colors.card,
    backgroundColor: colors.dangerInk,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    overflow: 'hidden',
  },
  guide: { gap: 12, padding: 16, borderRadius: radius.lg, backgroundColor: colors.card, boxShadow: clay.surface },
  bar: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 14, borderRadius: radius.pill, boxShadow: clay.trough },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 6, columnGap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { ...font.body[800], fontSize: 14, color: colors.ink, fontVariant: ['tabular-nums'] },
  dot: { width: 12, height: 12, borderRadius: 6, boxShadow: `0 0 0 1.5px ${colors.ink}` },
  list: { borderRadius: radius.lg, backgroundColor: colors.card, overflow: 'hidden', boxShadow: clay.surface },
  row: { minHeight: 52, paddingHorizontal: 16, paddingVertical: 14, gap: 10, justifyContent: 'center' },
  rowRule: { borderTopWidth: 1, borderTopColor: colors.stone },
  rowOpen: { backgroundColor: colors.bg },
  rowTop: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  rowWord: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  es: { ...font.body[700], fontSize: 17, color: colors.ink, flexShrink: 1 },
  esOpen: { ...font.display[800], fontSize: 20 },
  en: { ...font.body[600], fontSize: 15, color: colors.muted, flexShrink: 1, textAlign: 'right' },
  enOpen: { ...font.body[700], color: colors.primary },
  note: { ...font.body[600], fontSize: 14, lineHeight: 20, color: colors.ink, opacity: 0.8 },
  example: { gap: 2, paddingVertical: 10, paddingHorizontal: 12, borderRadius: radius.sm, backgroundColor: colors.stone },
  exEs: { ...font.body[600], fontSize: 15, lineHeight: 21, color: colors.ink },
  exWord: { ...font.body[800], color: colors.primary },
  exEn: { ...font.body[500], fontSize: 15, lineHeight: 20, fontStyle: 'italic', color: colors.muted },

  dock: {
    gap: 8,
    paddingTop: 14,
    paddingHorizontal: 20,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  dockNote: { ...font.body[600], textAlign: 'center', fontSize: 13, color: colors.muted },
});
