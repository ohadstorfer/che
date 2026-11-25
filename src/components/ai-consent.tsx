import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { POSE } from '@/components/mascot';
import { Button } from '@/components/ui';
import { PRIVACY_URL } from '@/lib/legal';
import { clay, colors, font, radius } from '@/lib/theme';

// ---------------------------------------------------------------------------
// Before the first chat with Pancho: who hears her. Her voice goes to
// ElevenLabs to be written down and the conversation to Anthropic's Claude for
// Pancho's replies. App Review (5.1.2(i)) wants that said, and agreed to,
// before any of it is sent. Asked once per phone; "Not now" just doesn't start.
// ---------------------------------------------------------------------------

const KEY = 'ai-consent-v1';

export async function hasAiConsent(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEY).catch(() => null)) === 'yes';
}

export async function giveAiConsent(): Promise<void> {
  await AsyncStorage.setItem(KEY, 'yes').catch(() => {});
}

export function AiConsentSheet({ open, onAgree, onCancel }: { open: boolean; onAgree: () => void; onCancel: () => void }) {
  const inset = useSafeAreaInsets().bottom;
  // Drawn inside the screen, not a native Modal (see QuitSheet).
  if (!open) return null;
  return (
    <View style={[StyleSheet.absoluteFill, styles.layer]}>
      <View style={styles.dock}>
        <Animated.View entering={FadeIn.duration(200)} style={[StyleSheet.absoluteFill, styles.scrim]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityLabel="Not now" />
        </Animated.View>
        <Animated.View
          entering={SlideInDown.duration(300).easing(Easing.bezier(0.32, 0.72, 0, 1))}
          style={[styles.sheet, { paddingBottom: 20 + inset }]}>
          <Image source={POSE.sip} style={styles.figure} contentFit="contain" accessible={false} />
          <Text style={styles.title} accessibilityRole="header">
            Before you talk to Pancho
          </Text>
          <Text style={styles.body}>
            Pancho is powered by AI. To hear you and answer, Posta sends what you say (your voice recordings and the
            chat) to ElevenLabs, which turns speech into text and back, and to Anthropic, whose Claude writes Pancho’s
            replies. They use it only to run the chat, not to advertise to you.
          </Text>
          <Text
            style={styles.link}
            accessibilityRole="link"
            onPress={() => void WebBrowser.openBrowserAsync(PRIVACY_URL)}>
            Privacy policy
          </Text>
          <Button title="I agree" onPress={onAgree} />
          <Button title="Not now" variant="ghost" onPress={onCancel} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { zIndex: 10, elevation: 10 },
  dock: { flex: 1, justifyContent: 'flex-end' },
  scrim: { backgroundColor: 'rgba(58, 42, 32, 0.38)' },
  sheet: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    alignItems: 'stretch',
    gap: 10,
    padding: 24,
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    boxShadow: clay.float,
  },
  figure: { width: 96, height: 96, alignSelf: 'center' },
  title: { ...font.display[800], fontSize: 24, letterSpacing: -0.3, color: colors.ink, textAlign: 'center' },
  body: { ...font.body[600], fontSize: 15, lineHeight: 21, color: colors.muted, textAlign: 'center' },
  link: { ...font.body[700], fontSize: 15, color: colors.primary, textAlign: 'center', textDecorationLine: 'underline', marginBottom: 8 },
});
