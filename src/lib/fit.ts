import { Dimensions, type ImageStyle, Platform, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { initialWindowMetrics } from 'react-native-safe-area-context';

import { type Fit, fitFor, scaleStyle } from './fit-rules';

/** The phone's bars where the system hasn't said (a start with no screen yet):
 *  Android's status bar and its three buttons. */
const BARS_UNKNOWN = 72;

/** How this phone's classes are drawn (fit-rules.ts). Worked out once: a
 *  screen's size only changes by a setting that restarts the app, or by
 *  unfolding, where a class a touch smaller than it could be does no harm. */
export const FIT: Fit = (() => {
  const { width, height } = Dimensions.get(Platform.OS === 'web' ? 'window' : 'screen');
  const insets = initialWindowMetrics?.insets;
  const bars = Platform.OS === 'web' ? 0 : insets ? insets.top + insets.bottom : BARS_UNKNOWN;
  return fitFor(width, height, bars);
})();

/** A length used outside a style sheet. */
export const sized = (n: number) => n * FIT.scale;

/** `full`, or on a short screen `tight`. */
export const cut = <T,>(full: T, tight: T): T => (FIT.tight ? tight : full);

type Named<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };
type AnyStyle = ViewStyle & TextStyle & ImageStyle;

/**
 * `StyleSheet.create` for a screen that has to fit: `styles` as drawn, with
 * what `tight` changes on a short screen, all of it scaled on a narrow one.
 */
export function fitSheet<T extends Named<T> | Named<unknown>>(
  styles: T & Named<unknown>,
  tight: { [P in keyof T]?: AnyStyle } = {},
): T {
  if (FIT.scale === 1 && !FIT.tight) return StyleSheet.create<any>(styles) as T;
  const out: Record<string, object> = {};
  for (const [name, style] of Object.entries(styles as Record<string, object>)) {
    const tighter = FIT.tight ? (tight as Record<string, object | undefined>)[name] : undefined;
    out[name] = scaleStyle(tighter ? { ...style, ...tighter } : style, FIT.scale);
  }
  return StyleSheet.create<any>(out) as T;
}
