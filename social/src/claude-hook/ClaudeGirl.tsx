// Test only (2026-12-08): a selfie hook girl drawn entirely in code (SVG), no image/video AI.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';

type Mouth = {w: number; cl: number; cr: number; u: number; l: number; teeth: number};
type Expr = {
  browL: number; browR: number; // vertical move (px, + = down)
  innerL: number; innerR: number; // inner end down (deg)
  eye: number; lookX: number; lookY: number;
  mouth: Mouth; headRot: number; headY: number; cheek: number;
};

const NEUTRAL: Expr = {browL: 0, browR: 0, innerL: 0, innerR: 0, eye: 1, lookX: 0, lookY: 0,
  mouth: {w: 104, cl: -4, cr: -4, u: 4, l: 9, teeth: 0}, headRot: 0, headY: 0, cheek: 0};

export const REACTIONS: Record<string, Expr> = {
  cringe: {browL: 14, browR: 14, innerL: 14, innerR: 14, eye: 0.0, lookX: 0, lookY: 0,
    mouth: {w: 214, cl: -2, cr: -2, u: -10, l: 38, teeth: 1}, headRot: -5, headY: 18, cheek: 1},
  facepalm: {browL: -10, browR: -10, innerL: -12, innerR: -12, eye: 0, lookX: 0, lookY: 0,
    mouth: {w: 96, cl: 10, cr: 10, u: 2, l: 16, teeth: 0}, headRot: 4, headY: -10, cheek: 0},
  confused: {browL: -34, browR: 8, innerL: -6, innerR: 10, eye: 0.95, lookX: 14, lookY: -12,
    mouth: {w: 84, cl: -14, cr: 8, u: 0, l: 5, teeth: 0}, headRot: 8, headY: 0, cheek: 0},
};

type Scene = {
  id: 'bed' | 'car' | 'couch';
  top: string; topShade: string; skin: string; skinShade: string; hair: string; light: [number, number];
  filter: string; tilt: number;
};

export const SCENES: Record<string, Scene> = {
  bed: {id: 'bed', top: '#7c7f86', topShade: '#5d6067', skin: '#e8b596', skinShade: '#c98d6d', hair: '#3a2417', light: [820, 420],
    filter: 'saturate(0.9) contrast(1.05) brightness(0.92) sepia(0.18) blur(0.7px)', tilt: -14},
  car: {id: 'car', top: '#2b2b2f', topShade: '#18181b', skin: '#efc2a4', skinShade: '#cf9878', hair: '#4a2e1c', light: [180, 500],
    filter: 'saturate(0.85) contrast(1.04) blur(0.6px)', tilt: 2},
  couch: {id: 'couch', top: '#c9b8a6', topShade: '#a8957f', skin: '#eab99b', skinShade: '#c99172', hair: '#5a3a24', light: [700, 300],
    filter: 'saturate(0.88) contrast(1.02) brightness(1.02) blur(0.6px)', tilt: 0},
};

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixExpr = (a: Expr, b: Expr, k: number): Expr => ({
  browL: mix(a.browL, b.browL, k), browR: mix(a.browR, b.browR, k), innerL: mix(a.innerL, b.innerL, k), innerR: mix(a.innerR, b.innerR, k),
  eye: mix(a.eye, b.eye, k), lookX: mix(a.lookX, b.lookX, k), lookY: mix(a.lookY, b.lookY, k),
  mouth: {w: mix(a.mouth.w, b.mouth.w, k), cl: mix(a.mouth.cl, b.mouth.cl, k), cr: mix(a.mouth.cr, b.mouth.cr, k),
    u: mix(a.mouth.u, b.mouth.u, k), l: mix(a.mouth.l, b.mouth.l, k), teeth: mix(a.mouth.teeth, b.mouth.teeth, k)},
  headRot: mix(a.headRot, b.headRot, k), headY: mix(a.headY, b.headY, k), cheek: mix(a.cheek, b.cheek, k),
});

const outline = (r: number) => Array.from({length: 16}, (_, k) => `${(Math.cos(k * Math.PI / 8) * r).toFixed(1)}px ${(Math.sin(k * Math.PI / 8) * r).toFixed(1)}px 0 #000`).join(', ');

const Eye: React.FC<{x: number; y: number; open: number; lookX: number; lookY: number; id: string; cheek: number}> = ({x, y, open, lookX, lookY, id, cheek}) => {
  if (open < 0.12) {
    // closed: squeezed shut when cheeks push up, soft lid otherwise
    const d = cheek > 0.5 ? `M ${x - 46} ${y + 4} Q ${x} ${y - 14} ${x + 46} ${y + 4}` : `M ${x - 44} ${y} Q ${x} ${y + 16} ${x + 44} ${y}`;
    return <g><path d={d} stroke="#2a1a12" strokeWidth={7} fill="none" strokeLinecap="round" />
      {cheek > 0.5 && <path d={`M ${x - 40} ${y + 20} Q ${x} ${y + 8} ${x + 40} ${y + 20}`} stroke="#b07a5e" strokeWidth={3} fill="none" opacity={0.6} />}</g>;
  }
  const ry = 25 * open;
  return (
    <g>
      <clipPath id={id}><ellipse cx={x} cy={y} rx={44} ry={ry} /></clipPath>
      <ellipse cx={x} cy={y} rx={44} ry={ry} fill="#f6efe9" />
      <g clipPath={`url(#${id})`}>
        <circle cx={x + lookX} cy={y + lookY} r={21} fill="#5b3a26" />
        <circle cx={x + lookX} cy={y + lookY} r={10} fill="#160d08" />
        <circle cx={x + lookX + 7} cy={y + lookY - 8} r={5} fill="#fff" opacity={0.9} />
        <ellipse cx={x} cy={y - ry} rx={46} ry={ry * 0.6} fill="#000" opacity={0.18} />
      </g>
      <path d={`M ${x - 48} ${y + 2} Q ${x} ${y - ry * 2.05} ${x + 48} ${y + 2}`} stroke="#22140d" strokeWidth={6.5} fill="none" strokeLinecap="round" />
      <path d={`M ${x - 40} ${y + ry * 0.6} Q ${x} ${y + ry * 1.5} ${x + 40} ${y + ry * 0.6}`} stroke="#a0705a" strokeWidth={2.5} fill="none" opacity={0.6} />
    </g>
  );
};

const Brow: React.FC<{cx: number; cy: number; dy: number; innerDown: number; left: boolean; color: string}> = ({cx, cy, dy, innerDown, left, color}) => {
  const ang = left ? innerDown : -innerDown;
  return (
    <g transform={`translate(0 ${dy}) rotate(${ang} ${cx} ${cy})`}>
      <path d={`M ${cx - 62} ${cy + 8} Q ${cx - 10} ${cy - 16} ${cx + 58} ${cy + 2}`} stroke={color} strokeWidth={17} fill="none" strokeLinecap="round" />
    </g>
  );
};

const MouthShape: React.FC<{m: Mouth; x: number; y: number}> = ({m, x, y}) => {
  const L = [x - m.w / 2, y + m.cl];
  const R = [x + m.w / 2, y + m.cr];
  const open = m.l - m.u;
  if (open < 8) {
    return <path d={`M ${L[0]} ${L[1]} Q ${x} ${y + m.u + 10} ${R[0]} ${R[1]}`} stroke="#9a4f45" strokeWidth={8} fill="none" strokeLinecap="round" />;
  }
  const d = `M ${L[0]} ${L[1]} Q ${x} ${y + m.u * 2} ${R[0]} ${R[1]} Q ${x} ${y + m.l * 2} ${L[0]} ${L[1]} Z`;
  return (
    <g>
      <clipPath id="mouthClip"><path d={d} /></clipPath>
      <path d={d} fill="#5a1f1f" />
      {m.teeth > 0.1 && <g clipPath="url(#mouthClip)" opacity={m.teeth}>
        <rect x={L[0]} y={y + m.u - 6} width={m.w} height={22} fill="#f4efe6" />
        <rect x={L[0]} y={y + m.l * 0.75} width={m.w} height={40} fill="#ece4d8" />
        {Array.from({length: 7}, (_, i) => <line key={i} x1={x - 60 + i * 20} x2={x - 60 + i * 20} y1={y - 20} y2={y + 70} stroke="#d4c8b8" strokeWidth={2} />)}
      </g>}
      <path d={d} fill="none" stroke="#b0605a" strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

const Background: React.FC<{s: Scene; t: number}> = ({s, t}) => {
  if (s.id === 'bed') return (
    <g>
      <defs>
        <radialGradient id="lamp" cx="0.8" cy="0.18" r="0.8"><stop offset="0" stopColor="#ffcf8a" /><stop offset="0.35" stopColor="#8a5a34" /><stop offset="1" stopColor="#24160e" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#lamp)" />
      <rect x={-40} y={1150} width={1200} height={900} fill="#d9d2c8" />
      <path d="M -80 760 Q 200 600 640 700 Q 760 760 720 1040 Q 420 1180 -80 1120 Z" fill="#efe8de" />
      <path d="M -80 760 Q 200 600 640 700" stroke="#cfc6b9" strokeWidth={10} fill="none" />
      <path d="M -60 1400 Q 300 1300 700 1420 Q 980 1500 1160 1400 L 1160 2000 L -60 2000 Z" fill="#a9a196" />
    </g>
  );
  if (s.id === 'car') return (
    <g>
      <defs>
        <linearGradient id="roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d3cdc4" /><stop offset="1" stopColor="#8f8a84" /></linearGradient>
        <linearGradient id="win" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f3f6f8" /><stop offset="1" stopColor="#b9c6cf" /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#roof)" />
      <path d="M -20 380 L 300 330 L 330 1100 L -20 1180 Z" fill="url(#win)" />
      <path d="M 300 330 L 330 1100" stroke="#3b3a39" strokeWidth={26} />
      <rect x={640} y={170} width={210} height={46} rx={23} fill="#a7a198" />
      <path d="M 660 216 Q 745 300 830 216" stroke="#8d877e" strokeWidth={22} fill="none" />
      <rect x={350} y={420} width={380} height={420} rx={110} fill="#2e2d2c" />
      <path d="M 900 500 L 1100 470 L 1100 1300 L 950 1250 Z" fill="#cfd8de" opacity={0.7} />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f2ebe2" /><stop offset="1" stopColor="#cdbfae" /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#wall)" />
      <rect x={80} y={200} width={200} height={260} fill="#9fb3a1" stroke="#7a6a58" strokeWidth={14} />
      <path d="M 860 260 L 980 260 L 1010 420 L 830 420 Z" fill="#f7efd9" />
      <rect x={912} y={420} width={10} height={600} fill="#6a5a48" />
      <rect x={-40} y={1050} width={1160} height={420} rx={70} fill="#7d8b8f" />
      <rect x={-40} y={1350} width={1160} height={600} fill="#6c7a7e" />
    </g>
  );
};

const Hand: React.FC<{x: number; y: number; rot: number; s: Scene}> = ({x, y, rot, s}) => (
  <g>
    <path d={`M -60 2000 Q ${x - 420} ${y + 600} ${x - 150} ${y + 40}`} stroke={s.top} strokeWidth={150} fill="none" strokeLinecap="round" />
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[-66, -22, 22, 64].map((fx, i) => (
        <rect key={i} x={fx - 24} y={-150 + Math.abs(fx) * 0.5 - (i === 1 || i === 2 ? 20 : 0)} width={48} height={170} rx={24} fill={s.skin} stroke={s.skinShade} strokeWidth={3} />
      ))}
      <ellipse cx={0} cy={40} rx={104} ry={96} fill={s.skin} stroke={s.skinShade} strokeWidth={3} />
      <rect x={-150} y={10} width={48} height={130} rx={24} fill={s.skin} stroke={s.skinShade} strokeWidth={3} transform="rotate(-40 -126 75)" />
      <ellipse cx={0} cy={60} rx={60} ry={40} fill={s.skinShade} opacity={0.25} />
    </g>
  </g>
);

export const ClaudeGirl: React.FC<{scene: string; reaction: string; hook: string}> = ({scene, reaction, hook}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = SCENES[scene];
  const t = frame / fps;
  const k = spring({frame: frame - 10, fps, config: {damping: 11, stiffness: 140}});
  const e = mixExpr(NEUTRAL, REACTIONS[reaction], k);

  // blink twice (only while eyes are open)
  const blink = [8, 92].reduce((acc, b) => acc * (1 - Math.max(0, 1 - Math.abs(frame - b) / 3)), 1);
  const open = e.eye * blink;

  // handheld phone: slow drift + small tremor
  const sx = 9 * Math.sin(t * 1.1) + 4 * Math.sin(t * 3.7 + 1) + 1.5 * Math.sin(t * 9.3);
  const sy = 7 * Math.sin(t * 0.9 + 2) + 3 * Math.sin(t * 4.1) + 1.5 * Math.sin(t * 8.1 + 0.5);
  const sr = 0.5 * Math.sin(t * 0.8) + 0.2 * Math.sin(t * 3.3);
  // reaction keeps living: cringe shakes, facepalm slow "no", confused tilt sways
  const live = reaction === 'cringe' ? 2.5 * Math.sin(t * 13) * k : reaction === 'facepalm' ? 4 * Math.sin(t * 2.4) * k : 2 * Math.sin(t * 1.6) * k;
  const headRot = e.headRot + live + s.tilt;

  const handK = spring({frame: frame - 6, fps, config: {damping: 15, stiffness: 90}});
  const hx = interpolate(handK, [0, 1], [300, 600]);
  const hy = interpolate(handK, [0, 1], [1700, 700]);

  const cx = 540, cy = 860;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) rotate(${sr}deg) scale(1.04)`, filter: s.filter}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <radialGradient id="face" cx={s.light[0] / 1080} cy={s.light[1] / 1920} r="0.55" gradientUnits="objectBoundingBox">
              <stop offset="0" stopColor={s.skin} /><stop offset="1" stopColor={s.skinShade} />
            </radialGradient>
            <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame} /><feColorMatrix type="saturate" values="0" /></filter>
            <radialGradient id="vig" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></radialGradient>
          </defs>
          <Background s={s} t={t} />

          {/* body + selfie arm */}
          <path d="M 120 1960 Q 150 1330 330 1250 Q 540 1190 750 1250 Q 930 1330 960 1960 Z" fill={s.top} />
          <path d="M 860 1330 Q 1000 1480 1120 1700" stroke={s.topShade} strokeWidth={200} fill="none" strokeLinecap="round" />
          <rect x={478} y={1040} width={124} height={200} rx={50} fill={s.skinShade} />
          <path d="M 420 1235 Q 540 1310 660 1235" stroke={s.topShade} strokeWidth={22} fill="none" strokeLinecap="round" />

          <g transform={`translate(0 ${e.headY}) rotate(${headRot} ${cx} 1150)`}>
            {/* hair behind */}
            <path d={`M ${cx - 270} ${cy - 120} Q ${cx - 300} ${cy - 400} ${cx} ${cy - 400} Q ${cx + 300} ${cy - 400} ${cx + 270} ${cy - 120} Q ${cx + 320} ${cy + 300} ${cx + 300} ${cy + 520} Q ${cx + 240} ${cy + 600} ${cx + 160} ${cy + 560} Q ${cx} ${cy + 620} ${cx - 160} ${cy + 560} Q ${cx - 240} ${cy + 600} ${cx - 300} ${cy + 520} Q ${cx - 320} ${cy + 300} ${cx - 270} ${cy - 120} Z`} fill={s.hair} />
            {/* ears */}
            <ellipse cx={cx - 222} cy={cy + 20} rx={30} ry={52} fill={s.skinShade} />
            <ellipse cx={cx + 222} cy={cy + 20} rx={30} ry={52} fill={s.skinShade} />
            {/* face */}
            <path d={`M ${cx - 240} ${cy - 120} Q ${cx - 250} ${cy + 150} ${cx - 120} ${cy + 250} Q ${cx} ${cy + 330} ${cx + 120} ${cy + 250} Q ${cx + 250} ${cy + 150} ${cx + 240} ${cy - 120} Q ${cx + 215} ${cy - 330} ${cx} ${cy - 330} Q ${cx - 215} ${cy - 330} ${cx - 240} ${cy - 120} Z`} fill="url(#face)" />
            {/* cheeks */}
            <ellipse cx={cx - 120} cy={cy + 110 - e.cheek * 18} rx={58} ry={34} fill="#e2876f" opacity={0.22 + e.cheek * 0.15} />
            <ellipse cx={cx + 120} cy={cy + 110 - e.cheek * 18} rx={58} ry={34} fill="#e2876f" opacity={0.22 + e.cheek * 0.15} />
            {/* freckles */}
            {[[-60, 70], [-40, 85], [-75, 92], [45, 72], [66, 88], [38, 92]].map(([fx, fy], i) => <circle key={i} cx={cx + fx} cy={cy + fy} r={3} fill="#b0705a" opacity={0.5} />)}
            {/* nose */}
            <path d={`M ${cx + 6} ${cy - 10} Q ${cx + 22} ${cy + 70} ${cx + 4} ${cy + 88} Q ${cx - 18} ${cy + 96} ${cx - 30} ${cy + 82}`} stroke={s.skinShade} strokeWidth={6} fill="none" strokeLinecap="round" />
            <Eye id={`eL-${scene}`} x={cx - 92} y={cy - 30} open={open} lookX={e.lookX} lookY={e.lookY} cheek={e.cheek} />
            <Eye id={`eR-${scene}`} x={cx + 92} y={cy - 30} open={open} lookX={e.lookX} lookY={e.lookY} cheek={e.cheek} />
            <Brow cx={cx - 92} cy={cy - 108} dy={e.browL} innerDown={e.innerL} left color={s.hair} />
            <Brow cx={cx + 92} cy={cy - 108} dy={e.browR} innerDown={e.innerR} left={false} color={s.hair} />
            <MouthShape m={e.mouth} x={cx} y={cy + 160} />
            {/* hair in front: side part + strands */}
            <path d={`M ${cx - 240} ${cy - 60} Q ${cx - 250} ${cy - 330} ${cx - 20} ${cy - 350} Q ${cx - 150} ${cy - 270} ${cx - 222} ${cy - 40} Q ${cx - 238} ${cy + 200} ${cx - 250} ${cy + 380} Q ${cx - 290} ${cy + 150} ${cx - 240} ${cy - 60} Z`} fill={s.hair} />
            <path d={`M ${cx - 20} ${cy - 350} Q ${cx + 230} ${cy - 340} ${cx + 245} ${cy - 40} Q ${cx + 270} ${cy + 220} ${cx + 250} ${cy + 400} Q ${cx + 238} ${cy + 180} ${cx + 228} ${cy - 30} Q ${cx + 190} ${cy - 260} ${cx - 20} ${cy - 350} Z`} fill={s.hair} />
            <path d={`M ${cx - 30} ${cy - 345} Q ${cx + 120} ${cy - 300} ${cx + 160} ${cy - 160}`} stroke="#000" strokeOpacity={0.15} strokeWidth={8} fill="none" />
          </g>

          {reaction === 'facepalm' && <Hand x={hx} y={hy} rot={-72} s={s} />}

          <rect width={1080} height={1920} fill="url(#vig)" />
          <rect width={1080} height={1920} filter="url(#grain)" opacity={0.09} style={{mixBlendMode: 'overlay'}} />
        </svg>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 110, right: 110, top: 300, textAlign: 'center', fontFamily: '-apple-system, "SF Pro Display", "Helvetica Neue", Arial, sans-serif', fontWeight: 700,
        fontSize: 62, lineHeight: 1.16, letterSpacing: -0.5, color: '#fff', textShadow: `${outline(3)}, 0 2px 6px rgba(0,0,0,0.5)`}}>{hook}</div>
    </AbsoluteFill>
  );
};
