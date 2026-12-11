// "Pancho ranks X" tier list: one long take of Pancho talking in La Boca on top (upper body,
// like a creator to camera), the tier board below. Each item: he names it while the tile sits
// big beside him, then gives his verdict while the tile drops into its row. The take is
// rendered to match this timing by long-take.mjs; timing lives in timeline.mjs.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {LinkEnd} from '../versus/LinkEnd';
import {tierTimeline, FPS, HOOK, FLY_AT, FLY, END} from './timeline.mjs';
export {tierTimeline};

type Item = {label: string; icon?: string; img?: string; tier: string; intro: string; pose: string; punch: string};
export type TierReelData = {id: string; hook: string; items: Item[]; endTitle?: string};

const DISPLAY = 'Gabarito, "Trebuchet MS", sans-serif';
const fonts: [string, string, number][] = [['Gabarito', 'Gabarito_800ExtraBold.ttf', 800], ['Gabarito', 'Gabarito_700Bold.ttf', 700]];
if (typeof document !== 'undefined') {
  const wait = delayRender('fonts');
  Promise.all(fonts.map(([family, file, weight]) => {
    const f = new FontFace(family, `url(${staticFile('fonts/' + file)})`, {weight: String(weight)});
    return f.load().then(l => document.fonts.add(l));
  })).then(() => continueRender(wait), () => continueRender(wait));
}

const TIERS = ['S', 'A', 'B', 'C', 'D', 'E', 'F'];
const TIER_BG: Record<string, string> = {S: '#F4471F', A: '#FFA52A', B: '#FFCB2B', C: '#17B05E', D: '#0A97FF', E: '#9B4BFF', F: '#FF45FF'};
const TIER_INK: Record<string, string> = {S: '#fff', A: '#2a1a00', B: '#2a1a00', C: '#fff', D: '#fff', E: '#fff', F: '#fff'};

// Board geometry at 1080 x 1920. Bottom stays above the reel caption area as much as fits.
const BOARD = {x: 36, y: 900, w: 1008, pad: 14, row: 112, gap: 8};
const TILE = 96;
const BIG = {x: 140, y: 400, scale: 1.9}; // where the tile is shown while Pancho talks (over the street, where he looks)
const rowY = (t: string) => BOARD.y + BOARD.pad + TIERS.indexOf(t) * (BOARD.row + BOARD.gap);
const slotCenter = (t: string, k: number) => ({x: BOARD.x + BOARD.pad + BOARD.row + 14 + k * (TILE + 12) + TILE / 2, y: rowY(t) + BOARD.row / 2});

const OUT = Easing.bezier(0.23, 1, 0.32, 1);
const INOUT = Easing.bezier(0.77, 0, 0.175, 1);
const tween = (frame: number, from: number, dur: number, easing = OUT) =>
  interpolate(frame, [from, from + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

const Tile: React.FC<{it: Item}> = ({it}) => (
  <div style={{width: TILE, height: TILE, borderRadius: 18, background: '#FFF9F3', boxShadow: '0 6px 0 rgba(0,0,0,0.35)', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: 2, overflow: 'hidden'}}>
    {it.img ? <Img src={staticFile(it.img)} style={{width: 58, height: 58, borderRadius: 13}} /> : <div style={{fontSize: 50, lineHeight: 1}}>{it.icon}</div>}
    <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: it.label.length > 9 ? 12 : 15, color: '#3A2A20', letterSpacing: -0.2, whiteSpace: 'nowrap'}}>{it.label}</div>
  </div>
);

const Caption: React.FC<{text: string; since: number}> = ({text, since}) => {
  const k = spring({frame: since, fps: FPS, config: {damping: 14, stiffness: 220, mass: 0.6}});
  return <div style={{position: 'absolute', left: 50, right: 50, bottom: 1920 - 870, display: 'flex', justifyContent: 'center', opacity: Math.min(1, k * 2)}}>
    <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 64, lineHeight: 1.08, color: '#fff', textAlign: 'center', letterSpacing: -0.5, textWrap: 'balance',
      WebkitTextStroke: '14px #1c1c1c', paintOrder: 'stroke fill', transform: `scale(${0.85 + 0.15 * k})`} as React.CSSProperties}>{text}</div>
  </div>;
};

export const TierReel: React.FC<{reel: TierReelData}> = ({reel}) => {
  const frame = useCurrentFrame();
  const tl = tierTimeline(reel);

  const cur = tl.items.find(b => frame >= b.start && frame < b.end);

  const hookIn = spring({frame: frame - 4, fps: FPS, config: {damping: 12, stiffness: 160}});
  const hookOut = tween(frame, HOOK - 10, 10, INOUT);

  return <AbsoluteFill style={{background: '#1c1c1c'}}>
    <Audio src={staticFile('music/cumbia-loop-soft.wav')} volume={0.32} loop />

    {/* Pancho: the long take, upper body */}
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: BOARD.y - 14, overflow: 'hidden', background: '#9cc9e8'}}>
      <OffthreadVideo src={staticFile(`tier/${reel.id}-take.mp4`)} muted style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 886}} />
    </div>

    {/* board */}
    <div style={{position: 'absolute', left: BOARD.x, top: BOARD.y, width: BOARD.w, height: BOARD.pad * 2 + 7 * BOARD.row + 6 * BOARD.gap, background: '#1c1c1c'}}>
      {TIERS.map(t => {
        const landed = tl.items.filter(b => b.tier === t && frame >= b.land);
        const pulse = landed.length ? 1 - tween(frame, landed[landed.length - 1].land, 14) : 1;
        return <div key={t} style={{position: 'absolute', left: BOARD.pad, top: rowY(t) - BOARD.y, width: BOARD.w - BOARD.pad * 2, height: BOARD.row, display: 'flex', gap: 12}}>
          <div style={{width: BOARD.row, height: BOARD.row, background: TIER_BG[t], color: TIER_INK[t], display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Helvetica Neue, Arial, sans-serif', fontSize: 56, transform: `scale(${1 + 0.12 * (1 - pulse) * (landed.length ? 1 : 0) * Math.sin(Math.PI * (1 - pulse))})`}}>{t}</div>
          <div style={{flex: 1, background: '#363636'}} />
        </div>;
      })}
    </div>

    {/* tiles */}
    {tl.items.filter(b => frame >= b.start).map(b => {
      const pop = spring({frame: frame - b.start, fps: FPS, config: {damping: 11, stiffness: 170, mass: 0.7}});
      const fly = tween(frame, b.reactAt + FLY_AT, FLY, INOUT);
      const to = slotCenter(b.tier, b.slot);
      const x = interpolate(fly, [0, 1], [BIG.x, to.x]);
      const y = interpolate(fly, [0, 1], [BIG.y, to.y]) - Math.sin(Math.PI * fly) * 120;
      const s = interpolate(fly, [0, 1], [BIG.scale * pop, 1]);
      const land = frame >= b.land ? 1 + 0.18 * Math.sin(Math.PI * tween(frame, b.land, 8)) : 1;
      const rot = interpolate(fly, [0, 1], [-4, 0]) + Math.sin((frame - b.start) / 9) * 2 * (1 - fly);
      return <div key={b.i} style={{position: 'absolute', left: x - TILE / 2, top: y - TILE / 2, width: TILE, height: TILE, zIndex: 5,
        transform: `scale(${s * land}) rotate(${rot}deg)`}}><Tile it={b} /></div>;
    })}

    {/* captions */}
    {cur && (frame < cur.reactAt
      ? <Caption key={`i${cur.i}`} text={cur.intro} since={frame - cur.start} />
      : <Caption key={`p${cur.i}`} text={cur.punch} since={frame - cur.reactAt} />)}

    {/* hook banner over the empty board */}
    {frame < HOOK && <div style={{position: 'absolute', left: 0, right: 0, top: BOARD.y + 250, display: 'flex', justifyContent: 'center', zIndex: 8,
      opacity: 1 - hookOut, transform: `scale(${(0.6 + 0.4 * hookIn) * (1 - 0.2 * hookOut)}) rotate(-2deg)`}}>
      <div style={{background: '#FFD21F', color: '#111', fontFamily: DISPLAY, fontWeight: 800, fontSize: 70, lineHeight: 1.05, textAlign: 'center', padding: '26px 38px',
        maxWidth: 820, textTransform: 'uppercase', letterSpacing: -1, boxShadow: '0 10px 0 rgba(0,0,0,0.4)', textWrap: 'balance'} as React.CSSProperties}>{reel.hook}</div>
    </div>}

    {/* sound */}
    <Sequence from={4} layout="none"><Audio src={staticFile('sfx/whoosh.wav')} volume={0.5} /></Sequence>
    {tl.items.map(b => <React.Fragment key={b.i}>
      <Sequence from={b.start} layout="none"><Audio src={staticFile('sfx/tick.wav')} volume={0.5} /></Sequence>
      <Sequence from={b.reactAt + FLY_AT} layout="none"><Audio src={staticFile('sfx/whoosh.wav')} volume={0.55} /></Sequence>
      <Sequence from={b.land} layout="none"><Audio src={staticFile(b.tier === 'F' ? 'sfx/punch.wav' : b.tier === 'S' ? 'sfx/bell.wav' : 'sfx/ding.wav')} volume={0.6} /></Sequence>
    </React.Fragment>)}

    <Sequence from={tl.end} durationInFrames={END}><LinkEnd title={reel.endTitle} /></Sequence>
  </AbsoluteFill>;
};
