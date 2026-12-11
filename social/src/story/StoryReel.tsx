// "Story" reels: one cartoon picture per scene with a slow push-in, the narrator's lines (Mac voices, story-make.mjs)
// and short phrase captions near the bottom of the safe zone. Spanish lines are yellow. Posta's icon closes the last scene.
import React from 'react';
import {storyTimeline, sf} from './timeline.mjs';
import {AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const FPS = 30;
type Line = {file: string; dur: number; text: string; es: boolean};
export type Timing = {scenes: {img: string; lines: Line[]}[]};

const f = sf;
export {storyTimeline};

// A line split into chunks of at most 3 words, each shown for a share of the line's time that follows its length.
const chunks = (l: Line & {start: number}) => {
  const words = l.text.split(/\s+/), out: string[] = [];
  for (let i = 0; i < words.length;) {
    let n = Math.min(3, words.length - i);
    if (words.length - i === 4) n = 2; // 4 words → 2 + 2, never 3 + 1
    out.push(words.slice(i, i + n).join(' ')); i += n;
  }
  const total = out.reduce((a, c) => a + c.length + 4, 0);
  let at = l.start;
  return out.map(text => { const len = (text.length + 4) / total * f(l.dur); const c = {text, from: Math.round(at), to: Math.round(at + len)}; at += len; return c; });
};

// A thick black outline made of shadows (text-stroke draws inside the letters in Chrome).
const OUTLINE = (w: number) => Array.from({length: 16}, (_, k) => `${(Math.cos(k * Math.PI / 8) * w).toFixed(1)}px ${(Math.sin(k * Math.PI / 8) * w).toFixed(1)}px 0 #111`).join(', ');

if (typeof document !== 'undefined') {
  const wait = delayRender('fonts');
  new FontFace('Figtree', `url(${staticFile('fonts/Figtree_800ExtraBold.ttf')})`, {weight: '800'}).load()
    .then(font => { document.fonts.add(font); continueRender(wait); }, () => continueRender(wait));
}

const Picture: React.FC<{src: string; len: number; i: number}> = ({src, len, i}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, len], [1.07, 1.15]);
  const x = interpolate(frame, [0, len], [0, i % 2 ? -18 : 18]);
  return <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `translateX(${x}px) scale(${scale})`}} />;
};

const Caption: React.FC<{text: string; es: boolean}> = ({text, es}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 14, stiffness: 260}, durationInFrames: 6});
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 1250, textAlign: 'center', transform: `scale(${0.88 + 0.12 * pop})`,
      fontFamily: 'Figtree, "Helvetica Neue", sans-serif', fontWeight: 800, fontSize: 76, lineHeight: 1.15, color: es ? '#FFD84D' : '#fff',
      textShadow: OUTLINE(7) + ', 0 8px 20px rgba(0,0,0,0.5)'}}>{text}</div>
  );
};

const PostaBadge: React.FC = () => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 12, stiffness: 180}});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, transform: `scale(${pop})`}}>
      <Img src={staticFile('posta-icon.png')} style={{width: 220, height: 220, borderRadius: 52, boxShadow: '0 12px 40px rgba(0,0,0,0.35)'}} />
      <div style={{fontFamily: 'Figtree, sans-serif', fontWeight: 800, fontSize: 64, color: '#fff', textShadow: OUTLINE(6)}}>Posta</div>
    </div>
  );
};

export const StoryReel: React.FC<{timing: Timing}> = ({timing}) => {
  const tl = storyTimeline(timing), last = tl.scenes[tl.scenes.length - 1], lastLine = last.lines[last.lines.length - 1];
  return (
    <AbsoluteFill style={{background: '#111'}}>
      {tl.scenes.map((sc, i) => (
        <Sequence key={i} from={sc.from} durationInFrames={sc.len}><Picture src={sc.img} len={sc.len} i={i} /></Sequence>
      ))}
      {tl.scenes.flatMap(sc => sc.lines).map((l, j) => (
        <Sequence key={'a' + j} from={l.start} durationInFrames={f(l.dur) + 2}><Audio src={staticFile(l.file)} /></Sequence>
      ))}
      {tl.scenes.flatMap(sc => sc.lines.flatMap(l => chunks(l).map(c => ({...c, es: l.es})))).map((c, j, all) => {
        // Hold each chunk until the next one starts (short pauses don't flash an empty screen); the last one stays to the end.
        const to = j + 1 < all.length ? Math.min(all[j + 1].from, c.to + f(0.5)) : tl.total;
        return <Sequence key={'c' + j} from={c.from} durationInFrames={Math.max(1, to - c.from)}><Caption text={c.text} es={c.es} /></Sequence>;
      })}
      <Sequence from={lastLine.start}><PostaBadge /></Sequence>
    </AbsoluteFill>
  );
};
