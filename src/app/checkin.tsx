import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { usePostHog } from 'posthog-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, SlideInDown, SlideOutDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { POSE } from '@/components/mascot';
import { Button } from '@/components/ui';
import { openFeedback } from '@/lib/feedback';
import { tap } from '@/lib/haptics';
import { goBack } from '@/lib/nav';
import type { CheckInMoment } from '@/lib/review-prompt';
import { clay, colors, font, pastel, radius } from '@/lib/theme';

// ---------------------------------------------------------------------------
// "How's Posta going?" (posta://checkin?moment=…), raised over the course by
// practice.tsx after a hard moment or a while away (review-rules.ts). A
// "not great" goes to the chat with the team; a "loving it" just gets a thank
// you. Never a link to the store from here: asking only the happy ones for a
// review is review gating, which Google and Apple ban.
// ---------------------------------------------------------------------------

type Mood = 'great' | 'okay' | 'bad';

const MOODS: { mood: Mood; label: string; tint: string }[] = [
  { mood: 'great', label: 'Loving it', tint: pastel.sage },
  { mood: 'okay', label: "It's okay", tint: pastel.butter },
  { mood: 'bad', label: 'Not great', tint: pastel.peach },
];

/** A face drawn in ink strokes (emoji don't draw in our fonts everywhere). */
function Face({ mood, tint }: { mood: Mood; tint: string }) {
  return (
    <View style={[styles.face, { backgroundColor: tint }]}>
      <View style={styles.eyes}>
        <View style={styles.eye} />
        <View style={styles.eye} />
      </View>
      <View style={mood === 'great' ? styles.smile : mood === 'bad' ? styles.frown : styles.flat} />
    </View>
  );
}

const TITLE: Record<CheckInMoment, string> = {
  check_retry: "That check's a tough one",
  comeback: 'Good to see you back!',
  week_one: 'Quick question',
};

const DRAWER = Easing.bezier(0.32, 0.72, 0, 1);
const OUT_MS = 200;
const AFTER_LEAVE_MS = 450;

export default function CheckInScreen() {
  const { moment: raw } = useLocalSearchParams<{ moment?: string }>();
  const moment: CheckInMoment = raw === 'check_retry' || raw === 'comeback' ? raw : 'week_one';
  const posthog = usePostHog();
  const inset = useSafeAreaInsets().bottom;
  const reduced = useReducedMotion();
  const [mood, setMood] = useState<Mood | null>(null);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    posthog?.capture('checkin_shown', { moment });
    // Once, when it goes up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Slides the sheet away, then leaves; `then` runs once it's gone. */
  const close = (then?: () => void) => {
    if (!open) return;
    setOpen(false);
    setTimeout(() => {
      goBack('/home');
      // The chat is a native Modal: iOS drops one presented while this screen
      // is still going away, so it waits for that.
      if (then) setTimeout(then, AFTER_LEAVE_MS);
    }, reduced ? 0 : OUT_MS);
  };

  const answer = (m: Mood) => {
    tap();
    setMood(m);
    posthog?.capture('checkin_answered', { moment, mood: m, $set: { last_checkin_mood: m } });
  };

  const dismiss = () => {
    if (!mood) posthog?.capture('checkin_dismissed', { moment });
    close();
  };

  const toTeam = () => {
    posthog?.capture('checkin_chat', { moment, mood });
    close(() => openFeedback('checkin'));
  };

  return (
    <View style={styles.dock}>
      {open ? (
        <>
          <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(OUT_MS)} style={[StyleSheet.absoluteFill, styles.scrim]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} accessibilityLabel="Close" />
          </Animated.View>
          <Animated.View
            entering={reduced ? FadeIn.duration(180) : SlideInDown.duration(320).easing(DRAWER)}
            exiting={reduced ? FadeOut.duration(120) : SlideOutDown.duration(OUT_MS).easing(Easing.in(Easing.quad))}
            style={[styles.sheet, { paddingBottom: 20 + inset }]}>
            {mood === null ? (
              <>
                <Image source={POSE.wave} style={styles.figure} contentFit="contain" accessible={false} />
                <Text style={styles.title}>{TITLE[moment]}</Text>
                <Text style={styles.body}>How&apos;s Posta going for you?</Text>
                <View style={styles.moods}>
                  {MOODS.map((m) => (
                    <Pressable
                      key={m.mood}
                      onPress={() => answer(m.mood)}
                      accessibilityRole="button"
                      accessibilityLabel={m.label}
                      style={({ pressed }) => [styles.mood, pressed && styles.pressed]}>
                      <Face mood={m.mood} tint={m.tint} />
                      <Text style={styles.moodLabel}>{m.label}</Text>
                    </Pressable>
                  ))}
                </View>
                <Button title="Not now" variant="ghost" onPress={dismiss} />
              </>
            ) : mood === 'great' ? (
              <Animated.View key="great" entering={FadeIn.duration(180)} style={styles.after}>
                <Image source={POSE.gol} style={styles.figure} contentFit="contain" accessible={false} />
                <Text style={styles.title}>That made our day!</Text>
                <Text style={styles.body}>Thanks for telling us. Now, back to your Spanish.</Text>
                <Button title="Back to Posta" onPress={() => close()} />
              </Animated.View>
            ) : (
              <Animated.View key="better" entering={FadeIn.duration(180)} style={styles.after}>
                <Image source={POSE.sip} style={styles.figure} contentFit="contain" accessible={false} />
                <Text style={styles.title}>{mood === 'bad' ? "Sorry it's not clicking" : 'What would make it better?'}</Text>
                <Text style={styles.body}>
                  Tell us what&apos;s off. A real person on the team reads every message and writes back.
                </Text>
                <Button title="Tell the team" onPress={toTeam} />
                <Button title="Not now" variant="ghost" onPress={() => close()} />
              </Animated.View>
            )}
          </Animated.View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  dock: { flex: 1, justifyContent: 'flex-end' },
  scrim: { backgroundColor: 'rgba(58, 42, 32, 0.38)' },
  sheet: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    gap: 10,
    padding: 24,
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    boxShadow: clay.float,
  },
  after: { gap: 10 },
  figure: { width: 104, height: 104, alignSelf: 'center' },
  title: { ...font.display[800], fontSize: 24, letterSpacing: -0.3, color: colors.ink, textAlign: 'center' },
  body: { ...font.body[600], fontSize: 15, lineHeight: 21, color: colors.muted, textAlign: 'center', marginBottom: 6 },
  moods: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  mood: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    boxShadow: clay.surface,
  },
  pressed: { transform: [{ scale: 0.97 }] },
  face: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', gap: 6, boxShadow: clay.chip },
  eyes: { flexDirection: 'row', gap: 12 },
  eye: { width: 6, height: 7, borderRadius: 3.5, backgroundColor: colors.ink },
  smile: { width: 20, height: 9, borderWidth: 2.5, borderTopWidth: 0, borderColor: colors.ink, borderBottomLeftRadius: 10, borderBottomRightRadius: 10 },
  frown: { width: 18, height: 8, marginTop: 2, borderWidth: 2.5, borderBottomWidth: 0, borderColor: colors.ink, borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  flat: { width: 18, height: 2.5, marginVertical: 3, borderRadius: 2, backgroundColor: colors.ink },
  moodLabel: { ...font.body[700], fontSize: 14, color: colors.ink },
});
