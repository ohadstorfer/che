// Start of every line and length of every scene, in frames (30 fps). Shared by StoryReel.tsx and render-story.mjs.
const LEAD = 0.25, GAP = 0.18, TAIL = 0.45, END_HOLD = 1.2;
export const sf = s => Math.round(s * 30);
export const storyTimeline = t => {
  let at = 0;
  const scenes = t.scenes.map((sc, i) => {
    const from = at;
    let s = i === 0 ? LEAD : 0.05;
    const lines = sc.lines.map(l => { const start = from + sf(s); s += l.dur + GAP; return {...l, start}; });
    s += TAIL - GAP + (i === t.scenes.length - 1 ? END_HOLD : 0);
    at = from + sf(s);
    return {...sc, from, len: at - from, lines};
  });
  return {scenes, total: at};
};
