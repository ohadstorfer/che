import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { In, Slap } from '@/components/cheer-bits';
import { MASCOT_NAME } from '@/components/mascot';
import { Button } from '@/components/ui';
import { trialLabel } from '@/lib/billing-shared';
import { usePremium } from '@/lib/premium';
import { onboardingReviews, peekReviews, type Review } from '@/lib/remote-config';
import { clay, colors, font, pastel } from '@/lib/theme';

// ---------------------------------------------------------------------------
// Two beats between "Getting your offer ready…" and the paywall (2026-11-23,
// canvas "Pre-paywall screens", 1B and 3A). First the feeling (what Posta
// gets her), then the free trial as a gift from Pancho, then the prices. Going
// straight from the loader to the plans felt like a bill; these make the ask
// land on something she already wants.
// ---------------------------------------------------------------------------

const FLAG = require('@/assets/images/onboarding/pancho-flag.webp');
const GIFT = require('@/assets/images/onboarding/pancho-gift.webp');

const FEEL: { text: string; bg: string; shift: number; tilt: number }[] = [
  { text: 'Understand them', bg: pastel.sage, shift: -12, tilt: -2 },
  { text: 'Sound like them', bg: pastel.lav, shift: 14, tilt: 1.5 },
  { text: 'Feel at home', bg: pastel.peach, shift: -8, tilt: -1 },
];

/** 1B: three stickers slapped down one after another, Pancho waving the flag under them. */
export function FeelScreen({ onNext }: { onNext: () => void }) {
  const { width } = useWindowDimensions();
  // "Understand them" is the longest line: kept clear of the edges on a narrow phone.
  const size = Math.min(36, (width - 48) / 9.4);
  return (
    <SafeAreaView style={styles.page} edges={['top', 'bottom']}>
      <View style={styles.body}>
        <In delay={60}>
          <Text style={styles.kicker}>WITH POSTA YOU’LL</Text>
        </In>
        <View style={styles.stack} accessible accessibilityRole="header" accessibilityLabel="With Posta you'll understand them, sound like them, and feel at home">
          {FEEL.map((f, i) => (
            <View key={f.text} style={{ transform: [{ translateX: f.shift }] }}>
              <Slap delay={160 + i * 110} tilt={f.tilt} style={[styles.sticker, { backgroundColor: f.bg }]}>
                <Text style={[styles.stickerText, { fontSize: size, lineHeight: size * 1.12 }]}>{f.text}</Text>
              </Slap>
            </View>
          ))}
        </View>
        <In delay={560} style={styles.art}>
          <Image
            source={FLAG}
            style={styles.flag}
            contentFit="contain"
            accessibilityLabel={`${MASCOT_NAME} waving the Argentine flag`}
          />
        </In>
      </View>
      <View style={styles.dock}>
        <Button title="I want that" onPress={onNext} />
      </View>
    </SafeAreaView>
  );
}

/** The reassurance line over the button, on the reviews and the gift. */
function CancelNote() {
  return (
    <View style={styles.cancel}>
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
        <Path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" stroke={colors.success} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M8.5 12l2.5 2.5 4.5-5" stroke={colors.success} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      <Text style={styles.cancelText}>No commitment, cancel anytime</Text>
    </View>
  );
}

/** Real reviews only: quotes people actually wrote, where they wrote them.
 *  The list lives in app_config `onboarding_reviews` (no app update to change
 *  it); this one shows when that is empty, broken or not loaded. */
const REVIEWS: Review[] = [
  { title: 'I love it', date: 'Oct 30', text: 'It really teaches the words people use every day, not textbook stuff.', who: 'Dalia W. · Buenos Aires Expats (Facebook)' },
  { title: 'Finally Argentine Spanish!!', date: 'Nov 12', text: 'The best app I found for learning Argentinian Spanish is Posta.', who: 'Rulo · baexpats.org' },
  // A reply on r/SpanishLearning (2026-11-15) to "there's no app for Argentine Spanish".
  { title: 'Recommended on Reddit', date: 'Nov 15', text: 'There is an app now, named Posta. It teaches the Argentinian grammar, slang, accent, culture and speaking.', who: 'AirportBusiness9023 · r/SpanishLearning' },
];


/** 2A: what people say, between the feeling and the gift. */
export function ReviewsScreen({ onNext }: { onNext: () => void }) {
  const [reviews, setReviews] = useState<Review[]>(() => peekReviews() ?? REVIEWS);
  useEffect(() => {
    let alive = true;
    void onboardingReviews().then((r) => {
      if (alive && r) setReviews(r);
    });
    return () => {
      alive = false;
    };
  }, []);
  return (
    <SafeAreaView style={styles.page} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.reviewsBody} bounces={false} showsVerticalScrollIndicator={false}>
        <In delay={60}>
          <Text style={styles.reviewsTitle} accessibilityRole="header">
            Join the happy{'\n'}
            <Text style={{ color: colors.primary }}>argentinizados</Text>
          </Text>
        </In>
        {reviews.map((r, i) => (
          <In key={r.who} delay={180 + i * 90} style={styles.review}>
            <View style={styles.reviewHead}>
              <View style={styles.medal}>
                <MaterialCommunityIcons name="medal" size={17} color={colors.ink} />
              </View>
              <Text style={styles.reviewTitle}>{r.title}</Text>
              {r.date ? <Text style={styles.reviewDate}>{r.date}</Text> : null}
            </View>
            <Text style={styles.reviewText}>{r.text}</Text>
            <Text style={styles.reviewWho}>{r.who}</Text>
          </In>
        ))}
      </ScrollView>
      <View style={styles.dock}>
        <CancelNote />
        <Button title="Continue" onPress={onNext} />
      </View>
    </SafeAreaView>
  );
}

const PERKS: { text: string; bg: string }[] = [
  { text: 'A full Argentine Spanish course', bg: pastel.sage },
  { text: 'AI speaking practice', bg: pastel.peach },
  { text: 'Real Argentine slang', bg: pastel.sky },
  { text: 'Culture lessons', bg: pastel.lav },
];

/** 3A: the free trial, handed over by Pancho. The length is the yearly plan's
 *  own trial from the store (the plan the paywall picks for her); with no
 *  trial known yet, the copy says "free" without a length. */
export function GiftScreen({ onNext }: { onNext: () => void }) {
  const { height } = useWindowDimensions();
  const { catalog } = usePremium();
  const yearly = catalog?.main?.plans.find((p) => p.period === 'year') ?? null;
  const trial = yearly ? trialLabel(yearly) : null;
  const month = trial?.noun === '1 month';
  const sub = trial
    ? `The whole course, daily speaking, slang and culture. ${month ? 'Your first month' : `${trial.noun[0].toUpperCase()}${trial.noun.slice(1)}`} on us.`
    : 'The whole course, daily speaking, slang and culture.';
  // Plain "Continue": "Start my free trial" read like a commitment, and people
  // who weren't sure tapped everything but the button (2026-12-09 replays).
  // The trial is started on the paywall, not here.
  const cta = 'Continue';
  // One tap only: a quick second one would open the paywall twice.
  const [sent, setSent] = useState(false);
  // Short phones (SE, mini) get a smaller Pancho so the list still fits without scrolling.
  const k = height < 760 ? 0.8 : 1;
  return (
    <SafeAreaView style={styles.page} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.giftBody} bounces={false} showsVerticalScrollIndicator={false}>
        <In delay={60} style={[styles.hero, { height: 236 * k }]}>
          <View style={[styles.disc, { width: 210 * k, height: 210 * k, borderRadius: 105 * k, top: 18 * k }]} />
          <Sparkle size={26 * k} fill={pastel.butter} style={{ left: '14%', top: 30 * k, transform: [{ rotate: '-12deg' }] }} />
          <Sparkle size={18 * k} fill={pastel.peach} style={{ right: '16%', top: 52 * k }} />
          <Sparkle size={20 * k} fill={pastel.lav} style={{ right: '12%', top: 170 * k, transform: [{ rotate: '10deg' }] }} />
          <Image source={GIFT} style={{ width: 164 * k, height: 236 * k }} contentFit="contain" accessibilityLabel={`${MASCOT_NAME} holding out a gift`} />
        </In>
        <In delay={160}>
          <Text style={styles.title} accessibilityRole="header">
            {trial ? (
              <>
                We want you to try Posta <Text style={{ color: colors.primary }}>for free</Text>
              </>
            ) : (
              <>
                Posta is <Text style={{ color: colors.primary }}>ready for you</Text>
              </>
            )}
          </Text>
        </In>
        <In delay={220}>
          <Text style={styles.sub}>{sub}</Text>
        </In>
        <View style={styles.perks}>
          {PERKS.map((p, i) => (
            <In key={p.text} delay={300 + i * 60} style={styles.perk}>
              <View style={[styles.check, { backgroundColor: p.bg }]}>
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                  <Path d="M5 12.5l4.5 4.5L19 7.5" stroke={colors.ink} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
              </View>
              <Text style={styles.perkText}>{p.text}</Text>
            </In>
          ))}
        </View>
      </ScrollView>
      <View style={styles.dock}>
        <CancelNote />
        <Button
          title={cta}
          disabled={sent}
          onPress={() => {
            if (sent) return;
            setSent(true);
            onNext();
          }}
        />
      </View>
    </SafeAreaView>
  );
}

/** A four-point sparkle with the sticker outline. */
function Sparkle({ size, fill, style }: { size: number; fill: string; style: object }) {
  return (
    <View style={[{ position: 'absolute' }, style]} pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill={fill} stroke={colors.ink} strokeWidth={1.9} strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, paddingHorizontal: 24, paddingTop: 40, maxWidth: 560, width: '100%', alignSelf: 'center' },
  kicker: { ...font.display[800], fontSize: 15, letterSpacing: 1.4, color: colors.muted, textAlign: 'center' },
  stack: { alignItems: 'center', gap: 16, marginTop: 18 },
  sticker: { borderRadius: 20, paddingHorizontal: 20, paddingVertical: 10, boxShadow: clay.surface },
  stickerText: { ...font.display[900], letterSpacing: -0.6, color: colors.ink },
  art: { flex: 1, minHeight: 140, marginTop: 22, marginBottom: 12 },
  // About four fifths of the free space: on a tall phone the full height made him crowd the stickers.
  flag: { position: 'absolute', left: '11%', right: '11%', top: '6%', bottom: '6%' },
  giftBody: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12, gap: 16, maxWidth: 560, width: '100%', alignSelf: 'center' },
  hero: { alignItems: 'center', justifyContent: 'flex-start' },
  disc: { position: 'absolute', alignSelf: 'center', backgroundColor: pastel.butter, boxShadow: `0 0 0 2.5px ${colors.ink}` },
  title: { ...font.display[900], fontSize: 32, lineHeight: 35, letterSpacing: -0.5, color: colors.ink, textAlign: 'center' },
  sub: { ...font.body[600], fontSize: 16, lineHeight: 22, color: colors.muted, textAlign: 'center' },
  perks: { gap: 16, marginTop: 4, paddingHorizontal: 20, paddingVertical: 22, borderRadius: 30, backgroundColor: colors.card, boxShadow: clay.surface },
  perk: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  check: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 2.5px ${colors.ink}` },
  perkText: { flex: 1, ...font.body[800], fontSize: 17, color: colors.ink },
  dock: { gap: 14, paddingHorizontal: 24, paddingTop: 8, paddingBottom: 12, maxWidth: 560, width: '100%', alignSelf: 'center' },
  cancel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  cancelText: { ...font.body[600], fontSize: 15, color: colors.success },
  reviewsBody: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12, gap: 16, maxWidth: 560, width: '100%', alignSelf: 'center' },
  reviewsTitle: { ...font.display[900], fontSize: 32, lineHeight: 35, letterSpacing: -0.5, color: colors.ink, textAlign: 'center', marginBottom: 6 },
  review: { gap: 6, paddingHorizontal: 18, paddingVertical: 14, borderRadius: 22, backgroundColor: colors.card, boxShadow: clay.surface },
  reviewHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  medal: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: pastel.butter, boxShadow: `0 0 0 2px ${colors.ink}` },
  reviewTitle: { flex: 1, ...font.display[800], fontSize: 17, color: colors.ink },
  reviewDate: { ...font.body[600], fontSize: 12, color: colors.muted },
  reviewText: { ...font.body[600], fontSize: 15, lineHeight: 21, color: colors.ink },
  reviewWho: { ...font.body[700], fontSize: 13, color: colors.muted },
});
