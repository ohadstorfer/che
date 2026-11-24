/**
 * A ceiling on how far the phone's text size setting can grow the app's text.
 *
 * At the largest accessibility sizes (iOS Dynamic Type, Android font scale)
 * text grows ~3x and clips inside the fixed-height tab bar, buttons and
 * paywall cards. 1.5x still honours a "larger text" setting without breaking
 * those. A Text that sets its own `maxFontSizeMultiplier` keeps it.
 *
 * React 19 ignores `defaultProps` on function components, and Text's own
 * module export is a read-only getter. But `react-native`'s index exposes
 * `Text` / `TextInput` as configurable getters, read again on every use by
 * `import { Text } from 'react-native'`, so redefining them there reaches
 * every screen. Import this file before anything renders.
 */
import type { ComponentType } from 'react';

const MAX_FONT_SCALE = 1.5;

type Capped = ComponentType<any> & { __capped?: boolean };

function cap(name: 'Text' | 'TextInput') {
  const RN = require('react-native');
  const Original: Capped = RN[name];
  if (!Original || Original.__capped) return;
  const Wrapped: Capped = (props: any) => <Original maxFontSizeMultiplier={MAX_FONT_SCALE} {...props} />;
  // Statics (TextInput.State etc.) stay reachable.
  Object.assign(Wrapped, Original);
  Wrapped.displayName = (Original as any).displayName ?? name;
  Wrapped.__capped = true;
  try {
    Object.defineProperty(RN, name, { configurable: true, enumerable: true, get: () => Wrapped });
  } catch {
    // Not redefinable: leave the app's text uncapped rather than crash.
  }
}

cap('Text');
cap('TextInput');
