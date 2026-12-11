// Timing of a tier reel, shared by TierReel.tsx and long-take.mjs (which renders Pancho's
// one long talking take to match it). Frames at 30 fps. Each line lasts about as long as it
// would take to say (~3 words a second), so the mouth and the captions agree.
export const FPS = 30;
export const HOOK = 96, GAP = 8, FLY_AT = 10, FLY = 18, END = 120;
const words = s => s.trim().split(/\s+/).length;
const say = s => Math.max(36, Math.round(words(s) / 2.9 * FPS) + 10);

export function tierTimeline(reel) {
  let t = HOOK;
  const speak = [[8, HOOK - 10]]; // Pancho says the hook
  const items = reel.items.map((it, i) => {
    const intro = say(it.intro), punch = say(it.punch) + (i === reel.items.length - 1 ? 18 : 0);
    const slot = reel.items.slice(0, i).filter(o => o.tier === it.tier).length;
    const start = t, reactAt = t + intro, end = reactAt + punch + GAP;
    speak.push([start + 2, reactAt - 6], [reactAt + 2, reactAt + punch - 4]);
    t = end;
    return {...it, i, slot, start, reactAt, land: reactAt + FLY_AT + FLY, end};
  });
  return {items, speak, end: t, total: t + END};
}
