// "Vibes de Argentina": hard cuts between raw clips, one small line in the middle that never moves, no sound
// (the song is picked in Instagram/TikTok when posting). "by Posta" shows once, small, on the last shot.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';

export const FPS = 30;
export type Tail = {src: string; s: number; text: string; follow?: string; followAt?: number};
export type Vibes = {id: string; text: string; by?: string; shots: {clip: number; s: number; from?: number}[]; tail?: Tail;
  music?: {src: string; part: 1 | 2; volume?: number; from?: number}[]; silent?: boolean; sfx?: {src: string; at: number; volume?: number}[]};
const f = (s: number) => Math.round(s * FPS);
const partOne = (r: Vibes) => r.shots.reduce((a, x) => a + f(x.s), 0);
export const vibesFrames = (r: Vibes) => partOne(r) + (r.tail ? f(r.tail.s) : 0);

// Fades in over 0.3 s and out over the last 0.4 s of its part, so the cut from happy to sad is clean.
const Track: React.FC<{src: string; frames: number; volume: number; from?: number}> = ({src, frames, volume, from = 0}) => {
  const fr = useCurrentFrame();
  return <Audio src={staticFile(src)} startFrom={f(from)} volume={() => volume * interpolate(fr, [0, 9, frames - 12, frames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />;
};

// Part 2: one clip, its own line near the top (the sky), and the ask rising in near the end.
const TailShot: React.FC<{tail: Tail}> = ({tail}) => {
  const fr = useCurrentFrame(), at = f(tail.followAt ?? tail.s - 2);
  const show = interpolate(fr, [at, at + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile(tail.src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <div style={{...TYPE, top: 330, fontSize: 52, lineHeight: 1.25, whiteSpace: 'pre', fontWeight: 700}}>{tail.text}</div>
      {tail.follow && <div style={{...TYPE, top: 1560, fontSize: 46, fontWeight: 700, opacity: show, transform: `translateY(${(1 - show) * 16}px)`}}>{tail.follow} 👆</div>}
    </AbsoluteFill>
  );
};

const TYPE = {position: 'absolute', left: 140, width: 800, textAlign: 'center', color: '#fff', fontFamily: '"Avenir Next", "SF Pro Display", "Helvetica Neue", sans-serif', fontWeight: 600, textShadow: '0 0 3px rgba(0,0,0,0.7), 0 1px 10px rgba(0,0,0,0.65)'} as const;

export const VibesReel: React.FC<{reel: Vibes}> = ({reel}) => {
  let at = 0;
  const last = reel.shots.length - 1;
  return (
    <AbsoluteFill style={{background: '#111'}}>
      {reel.shots.map((x, i) => {
        const from = at; at += f(x.s);
        return (
          <Sequence key={i} from={from} durationInFrames={f(x.s)}>
            <OffthreadVideo src={staticFile(`stock/${x.clip}.mp4`)} startFrom={f(x.from ?? 0)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            {i === last && reel.by && <div style={{...TYPE, top: 1230, fontSize: 32}}>{reel.by}</div>}
          </Sequence>
        );
      })}
      <Sequence durationInFrames={partOne(reel)}>
        <div style={{...TYPE, top: 960, transform: 'translateY(-50%)', fontSize: 42, lineHeight: 1.25, whiteSpace: 'pre'}}>{reel.text}</div>
      </Sequence>
      {reel.tail && <Sequence from={partOne(reel)} durationInFrames={f(reel.tail.s)}><TailShot tail={reel.tail} /></Sequence>}
      {!reel.silent && reel.music?.map((m, i) => {
        const from = m.part === 1 ? 0 : partOne(reel), frames = m.part === 1 ? partOne(reel) : vibesFrames(reel) - partOne(reel);
        return <Sequence key={i} from={from} durationInFrames={frames}><Track src={m.src} frames={frames} volume={m.volume ?? 1} from={m.from} /></Sequence>;
      })}
      {!reel.silent && reel.sfx?.map((x, i) => <Sequence key={'s' + i} from={f(x.at)}><Audio src={staticFile(x.src)} volume={x.volume ?? 1} /></Sequence>)}
    </AbsoluteFill>
  );
};
