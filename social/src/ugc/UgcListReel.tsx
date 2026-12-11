// UGC "hook → value → CTA" reel: the hook on one clip of her, then each point on its own clip of the
// same girl or on a stock clip that shows what the text says, then a
// "Comment GUIDE" close over the last point's clip (the Meta webhook DMs the free guide). app: true adds the app demo before the close.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CUT_DEMO, FPS, Hook, outline, StoreCardCanvas} from './UgcReel';
import {MAE} from './mae-hooks.mjs';

// A beat: a clip with text on it. girl = one of her mae clips (box/mirror come from its mae-hooks entry, where the
// old text sat); stock = a Pexels id from stock/index.json (bring it with `node stock.mjs get <id>`), text in the middle.
// cut + photo = her cut out (src/ugc/cutout.py → public/ugc/cut/<cut>/) standing in front of a photo (public/<photo>), the hook look.
// Pancho test (2026-12-06): cut = a keyed Pancho clip (pancho-think / pancho-mate, clean alpha, feet on the bottom edge), scale = his size,
// and with no photo the cut-out stands in front of the stock clip instead.
export type Beat = {text: string; sub?: string; seconds: number; girl?: string; stock?: number | string; cut?: string; photo?: string; scale?: number};
export type UgcList = {id: string; hook: Beat; points: Beat[]; cta: {word: string; line: string; by?: string}; app?: boolean};

const APP = Math.round((CUT_DEMO.seconds + 0.3) * FPS);
const CTA = Math.round(2.6 * FPS);
const f = (s: number) => Math.round(s * FPS);
export const listFrames = (r: UgcList) => [r.hook, ...r.points].reduce((a, b) => a + f(b.seconds), 0) + (r.app ? APP : 0) + CTA;

// A point as the eye reads it: the line that hits, big, then a smaller line that adds to it (Instagram Classic style).
const CLASSIC = {fontFamily: '-apple-system, "SF Pro Display", "Helvetica Neue", Arial, sans-serif', fontWeight: 700, color: '#fff', textAlign: 'center', textWrap: 'balance'} as const;
const TwoLines: React.FC<{text: string; sub: string}> = ({text, sub}) => (
  <div style={{position: 'absolute', left: 90, right: 90, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28}}>
    <div style={{...CLASSIC, whiteSpace: 'pre-line', fontSize: 78, lineHeight: 1.1, letterSpacing: -0.8, textShadow: `${outline(3.5)}, 0 3px 8px rgba(0,0,0,0.5)`} as React.CSSProperties}>{text}</div>
    <div style={{...CLASSIC, whiteSpace: 'pre-line', fontSize: 48, lineHeight: 1.18, letterSpacing: -0.3, textShadow: `${outline(2.5)}, 0 2px 6px rgba(0,0,0,0.5)`} as React.CSSProperties}>{sub}</div>
  </div>
);

// Her cut-out, 55% of the frame (was 72% until 2026-12-02: the user wanted her smaller), standing on the bottom edge, so the place behind her shows.
const CUT_SCALE = 0.55;
// The clip's frame cuts her arms with straight lines on both sides; smaller, they show, so the sides fade out.
const SIDES = 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)';
const SOFT_SIDES = {WebkitMaskImage: SIDES, maskImage: SIDES} as React.CSSProperties;
const CutOut: React.FC<{beat: Beat}> = ({beat}) => {
  const n = Math.min(useCurrentFrame() + 1, Math.round(beat.seconds * FPS));
  const sc = beat.scale ?? CUT_SCALE, W = 1080 * sc, H = 1920 * sc;
  return (
    <AbsoluteFill style={{background: '#111'}}>
      {beat.photo ? <Img src={staticFile(beat.photo)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        : <OffthreadVideo src={staticFile(`stock/${beat.stock}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
      {/* keyed clips (scale set) have no frame edges to hide */}
      <Img src={staticFile(`ugc/cut/${beat.cut}/${String(n).padStart(4, '0')}.webp`)} style={{position: 'absolute', left: (1080 - W) / 2, top: 1920 - H, width: W, height: H, ...(beat.scale ? {} : SOFT_SIDES)}} />
      <Hook text={beat.text} top={290} />
    </AbsoluteFill>
  );
};

const Clip: React.FC<{beat: Beat}> = ({beat}) => beat.cut ? <CutOut beat={beat} /> : beat.stock ? (
  <AbsoluteFill style={{background: '#111'}}>
    <OffthreadVideo src={staticFile(`stock/${beat.stock}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <AbsoluteFill style={{background: 'rgba(0,0,0,0.18)'}} />
    {beat.sub ? <TwoLines text={beat.text} sub={beat.sub} /> : <Hook text={beat.text} top={700} />}
  </AbsoluteFill>
) : <GirlClip beat={beat} />;

const GirlClip: React.FC<{beat: Beat}> = ({beat}) => {
  const m = (MAE as any[]).find(x => x.girl === beat.girl) ?? {};
  const box = m.box && m.mirror ? [m.box[0], m.box[1], 1080 - m.box[2] - m.box[3], m.box[3]] : m.box;
  return (
    <AbsoluteFill style={{background: '#111'}}>
      <OffthreadVideo src={staticFile(beat.girl)} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: m.mirror ? 'scaleX(-1)' : undefined}} />
      {/* AI selfie clips (ugc/ai/): the face fills the upper half, so the line sits on the chest */}
      {beat.girl?.startsWith('ugc/ai/') ? <Hook text={beat.text} top={1180} /> : <Hook text={beat.text} box={box} />}
    </AbsoluteFill>
  );
};

// The close: the last point's clip keeps playing, only the text changes.
// Two closes (2026-12-02): Instagram gets "Comment GUIDE" (its webhook DMs the guide); the other networks
// can't DM it, so they get "Follow for more" (render-ugc.mjs makes both files).
const FOLLOW_SUB: Record<string, string> = {spanish: 'real Argentine Spanish, every day', moving: 'more on moving to Argentina'};
const Close: React.FC<{clip: number | string; from: number; cta: UgcList['cta']; follow?: string}> = ({clip, from, cta, follow}) => (
  <AbsoluteFill style={{background: '#111'}}>
    <OffthreadVideo src={staticFile(`stock/${clip}.mp4`)} startFrom={from} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <AbsoluteFill style={{background: 'rgba(0,0,0,0.18)'}} />
    {follow ? <TwoLines text="Follow for more 👆" sub={FOLLOW_SUB[follow] ?? FOLLOW_SUB.spanish} /> : <TwoLines text={`Comment “${cta.word}” 👇`} sub={cta.line} />}
    {cta.by && <div style={{...CLASSIC, position: 'absolute', left: 90, right: 90, top: 1240, fontSize: 36, textShadow: `${outline(2)}, 0 2px 6px rgba(0,0,0,0.5)`} as React.CSSProperties}>{cta.by}</div>}
  </AbsoluteFill>
);

export const UgcListReel: React.FC<{reel: UgcList & {line?: string}; follow?: boolean}> = ({reel, follow}) => {
  const last = reel.points[reel.points.length - 1]; // a stock clip, long enough for the close too
  let at = 0;
  const beats = [reel.hook, ...reel.points].map((b, i) => {
    const from = at; at += f(b.seconds);
    return <Sequence key={i} from={from} durationInFrames={f(b.seconds)}><Clip beat={b} /></Sequence>;
  });
  const appFrom = at; if (reel.app) at += APP;
  return (
    <AbsoluteFill>
      {beats}
      {reel.app && <Sequence from={appFrom} durationInFrames={APP}><StoreCardCanvas /></Sequence>}
      <Sequence from={at}><Close clip={last.stock!} from={reel.app ? 0 : f(last.seconds)} cta={reel.cta} follow={follow ? (reel.line ?? 'spanish') : undefined} /></Sequence>
    </AbsoluteFill>
  );
};
