// First import: Sentry starts before anything else can throw.
import { CrashReportUser, wrapRoot } from '@/lib/sentry';
// Before anything renders: caps how far the phone's text size grows the app's text.
import '@/lib/font-scale-cap';

import {
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
  Figtree_800ExtraBold,
} from '@expo-google-fonts/figtree';
import { Gabarito_600SemiBold, Gabarito_700Bold, Gabarito_800ExtraBold, Gabarito_900Black } from '@expo-google-fonts/gabarito';
import { useFonts } from 'expo-font';
import { DefaultTheme, router, Stack, ThemeProvider, usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { BootSplash } from '@/components/boot-splash';
import { applyUpdateOnLaunch, useUpdatePhase } from '@/lib/app-updates';
import { UpdatingScreen } from '@/components/updating-screen';
import { AdminExit } from '@/components/admin-exit';
import { FeedbackLayer } from '@/components/feedback';
import { ScreenBackground } from '@/components/ui';
import { AnalyticsProvider, AnalyticsTracker } from '@/lib/analytics';
import { AuthProvider, useAuth } from '@/lib/auth';
import { useBootReady } from '@/lib/boot';
import { useKeyboardViewportFit } from '@/lib/keyboard-viewport';
import { useOnboardingOpen } from '@/lib/onboarding';
import { prefetchTabs } from '@/lib/prefetch';
import { PremiumProvider, usePremium } from '@/lib/premium';
import { listenForFreeUnitReminder } from '@/lib/free-unit-reminder';
import { firstAutoShow, winbackOfferUntil } from '@/lib/winback-offer';
import { colors } from '@/lib/theme';

// React Navigation paints its own opaque screen background (#f2f2f2 by
// default), which would sit on top of the gradient. Handing it a transparent
// background lets the one root gradient show through every screen, and lines
// its remaining colours up with the app palette.
const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
    card: colors.card,
    text: colors.ink,
    border: colors.border,
    primary: colors.primary,
    notification: colors.danger,
  },
};

export default wrapRoot(RootLayout);

function RootLayout() {
  // Every screen is set in these; drawing before they land would flash the
  // system font and then reflow.
  const [fontsLoaded, fontError] = useFonts({
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
    Figtree_800ExtraBold,
    Gabarito_600SemiBold,
    Gabarito_700Bold,
    Gabarito_800ExtraBold,
    Gabarito_900Black,
  });

  // On the web, keep the app inside whatever the keyboard leaves visible.
  useKeyboardViewportFit();

  // Register the service worker early so the PWA is installable and can
  // receive pushes even before notifications are enabled from the home screen.
  useEffect(() => {
    if (Platform.OS === 'web' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  const fontsReady = fontsLoaded || !!fontError;

  return (
    // Gestures — the tiles she drags into order — do nothing at all, and say
    // nothing about why, unless this sits above everything that uses them.
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* The keyboard's height, frame by frame, on iOS and Android alike —
          Android 15 no longer shrinks the screen for it, so nothing else says. */}
      <KeyboardProvider>
      {/* Session replay and screen views (PostHog), from the first frame. */}
      <AnalyticsProvider>
      {/* Above the font gate: her session is read from storage while the
          fonts load, not after. */}
      <AuthProvider>
        <AnalyticsTracker />
        <CrashReportUser />
        <PremiumProvider>
        {/* The icon's gradient is painted once, edge to edge, and every screen
            sits on it transparently — so it never seams at the status bar and
            never re-renders on navigation. */}
        <View style={{ flex: 1, backgroundColor: colors.bg }}>
          {fontsReady ? (
            <>
              <ScreenBackground />
              <ThemeProvider value={navigationTheme}>
                <Stack
                  screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: 'transparent' },
                  }}>
                  <Stack.Screen name="practice" options={{ gestureEnabled: false }} />
                  {/* The paywall rises over whatever asked for it; closing it is
                      its own button (which may first show the one-time offer),
                      so no swipe can skip past that. */}
                  <Stack.Screen name="paywall" options={{ gestureEnabled: false, animation: 'slide_from_bottom' }} />
                  {/* The sections map drops in from the top; the screen animates
                      itself (no native slide goes that way), over what's behind. */}
                  <Stack.Screen
                    name="sections"
                    options={{ presentation: 'transparentModal', animation: 'none', gestureEnabled: false }}
                  />
                  {/* "How's Posta going?" slides up over the course; the screen animates itself. */}
                  <Stack.Screen
                    name="checkin"
                    options={{ presentation: 'transparentModal', animation: 'none', gestureEnabled: false }}
                  />
                  {/* Her words rise from the bottom, over the road, and close back down. */}
                  <Stack.Screen name="my-words" options={{ animation: 'slide_from_bottom' }} />
                  <Stack.Screen name="streak" options={{ animation: 'slide_from_bottom' }} />
                  <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
                  <Stack.Screen name="ready" options={{ gestureEnabled: false }} />
                </Stack>
              </ThemeProvider>
              {/* The testers' feedback bubble, over every screen but under the splash. */}
              <FeedbackLayer />
              {/* The admin's X out of a paywall / onboarding preview. */}
              <AdminExit />
            </>
          ) : null}
          {/* A launch that must wait for an update (lib/app-updates.ts):
              under the splash, so it shows as the splash lets go. */}
          {fontsReady ? <UpdatingScreen /> : null}
          {/* One place in the tree from the first render on, so the splash
              never remounts (and restarts) when the fonts land. */}
          <BootGate fontsReady={fontsReady} />
        </View>
        </PremiumProvider>
      </AuthProvider>
      </AnalyticsProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

/** The other tabs are read once the splash has finished leaving. */
const PREFETCH_DELAY_MS = 400;

/**
 * Holds the launch splash until the first screen is standing: the fonts, her
 * session, and — signed in and headed for Course — the road placed on her
 * step (lib/boot.ts). Anywhere else she lands (welcome, onboarding, the
 * paywall, a deep link) has nothing to wait for. Once it lets go, the other
 * tabs are made ready behind Course (lib/prefetch.ts).
 */
// Asked as the JS starts, so a new update can be in place before the splash goes.
applyUpdateOnLaunch();

function BootGate({ fontsReady }: { fontsReady: boolean }) {
  const { session, loading } = useAuth();
  const { limited } = usePremium();
  const pathname = usePathname();
  const ready = useBootReady();
  const toCourse = pathname === '/' || pathname === '/home';
  // A fresh install (or a critical update) asking whether there is a new
  // version keeps the splash up; the splash's own cap still applies.
  const updateChecking = useUpdatePhase() === 'checking';
  const hold = !fontsReady || loading || updateChecking || (!!session && toCourse && !ready);
  const userId = session?.user.id;

  // Not during onboarding: her guest account is made as the course builds, and
  // the tabs' several MB of downloads would land on top of the first class
  // (which runs off its bundled fixture) — or on its call with Pancho, which
  // opens the Hablar chat over onboarding. They come once she leaves it.
  const inOnboarding = useOnboardingOpen();
  useEffect(() => {
    if (hold || !userId || inOnboarding) return;
    // After the splash's fade, so reading the lexicon can't stutter it.
    const t = setTimeout(() => prefetchTabs(userId, limited), PREFETCH_DELAY_MS);
    return () => clearTimeout(t);
  }, [hold, userId, limited, inOnboarding]);

  // The day-30 win-back offer is hers this week (the server says so): the
  // first time she opens the app on her own, on the Course, it shows itself.
  const askedOffer = useRef<string | null>(null);
  useEffect(() => {
    if (hold || !userId || !limited || pathname !== '/home' || askedOffer.current === userId) return;
    askedOffer.current = userId;
    void (async () => {
      if (!(await winbackOfferUntil()) || !(await firstAutoShow(userId))) return;
      router.push('/paywall?from=winback&offer=winback');
    })().catch(() => {});
  }, [hold, userId, limited, pathname]);

  // The day-1 notification (hard paywall): tapping it opens the free week.
  useEffect(() => {
    if (hold || !userId) return;
    return listenForFreeUnitReminder(() => router.push('/free-unit'));
  }, [hold, userId]);

  return <BootSplash hold={hold} />;
}
