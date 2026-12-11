// ---------------------------------------------------------------------------
// How much a class shrinks on a small screen — the arithmetic, with nothing of
// React Native in it (the tests read it; lib/fit.ts feeds it the real screen).
//
// The exercises are drawn for a phone 360 or more points wide and about 750
// tall between its bars. Two kinds of phone are smaller than that:
//   · narrow: Samsung's "Screen zoom" turned all the way up makes an ordinary
//     360-wide phone report 320, and every line wraps once more;
//   · short: Android's three buttons take 48 points of a 360×800 phone, and an
//     iPhone SE or mini never had them.
// A narrow one is drawn smaller as a whole (`scale`). A short one gets the
// tighter cut of the same layout (`tight`): less air, letters a size down.
// ---------------------------------------------------------------------------

/** The narrowest screen drawn at full size. */
const FULL_WIDTH = 360;
/** Never smaller than this, whatever the screen: 320 wide, the narrowest there is. */
const MIN_SCALE = 0.88;
/** Height between the bars, in full-size points, under which the cut is tight.
 *  A 360×800 Android with its three buttons has ~724, an iPhone mini 728; a
 *  390×844 iPhone has 763 and is drawn as ever. */
const TIGHT_UNDER = 740;

export type Fit = { scale: number; tight: boolean };

export function fitFor(width: number, height: number, bars: number): Fit {
  // No screen to go by (the web build's server pass): full size.
  if (!(width > 0) || !(height > 0)) return { scale: 1, tight: false };
  // The app is portrait only, but a tablet can report itself lying down.
  const across = Math.min(width, height);
  const down = Math.max(width, height);
  const scale = Math.min(1, Math.max(MIN_SCALE, across / FULL_WIDTH));
  return { scale, tight: (down - bars) / scale < TIGHT_UNDER };
}

/** The style keys that are a length, and so shrink with the screen. Borders
 *  keep their weight: the ink outline is the same line on every sticker. */
const LENGTH =
  /^(fontSize|lineHeight|letterSpacing|width|height|(min|max)(Width|Height)|flexBasis|top|left|right|bottom|gap|rowGap|columnGap|(padding|margin)\w*|border(\w*)Radius)$/;

/** One style at `scale`. Percentages and words ("auto") are left alone. */
export function scaleStyle<S extends object>(style: S, scale: number): S {
  if (scale === 1) return style;
  return Object.fromEntries(
    Object.entries(style).map(([key, value]) => [
      key,
      typeof value === 'number' && LENGTH.test(key) ? value * scale : value,
    ]),
  ) as S;
}
