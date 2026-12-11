// Value carousel: full-bleed Argentina photo + Instagram Classic text (the look of UgcListReel), one big line and a small one per slide.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

export const W = 1080, H = 1350;
export type At = 'top' | 'mid' | 'bottom'; // where the text sits, so it never covers the subject
export type Slide = {text: string; sub?: string; photo: number; ok: string; at?: At; dim?: number; by?: string; bubble?: string}; // bubble = a text message drawn as a plain chat bubble (no app UI)
export type ValueCarousel = {id: string; hook: string; slides: Slide[]; cta: {word: string; line: string; by: string; at?: At}};

// Cover and value slides as written; the last slide is the ask over the last photo (only the text changes).
export const slidesOf = (c: ValueCarousel): Slide[] => {
  const last = c.slides[c.slides.length - 1];
  return [...c.slides, {text: `Comment “${c.cta.word}” 👇`, sub: c.cta.line, by: c.cta.by, photo: last.photo, ok: last.ok, dim: last.dim, at: c.cta.at ?? last.at}];
};

// Same outline as src/ugc/UgcReel.tsx (copied so this bundle does not pull the whole reel in).
const outline = (r: number) => Array.from({length: 16}, (_, k) => `${(Math.cos(k * Math.PI / 8) * r).toFixed(1)}px ${(Math.sin(k * Math.PI / 8) * r).toFixed(1)}px 0 #000`).join(', ');
const CLASSIC = {fontFamily: '-apple-system, "SF Pro Display", "Helvetica Neue", Arial, sans-serif', fontWeight: 700, color: '#fff', textAlign: 'center', textWrap: 'balance'} as const;
const JUSTIFY = {top: 'flex-start', mid: 'center', bottom: 'flex-end'} as const;

export const ValueSlide: React.FC<{slide: Slide; cover: boolean}> = ({slide: s, cover}) => (
  <AbsoluteFill style={{background: '#111'}}>
    <Img src={staticFile(`stock/photo-${s.photo}-1350.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <AbsoluteFill style={{background: `rgba(0,0,0,${s.dim ?? 0.2})`}} />
    {/* 90 px at the sides, 180 above and below: inside the centre square of the profile grid */}
    <div style={{position: 'absolute', left: 90, right: 90, top: 180, bottom: 180, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: JUSTIFY[s.at ?? 'mid'], gap: 24}}>
      {s.bubble && <div style={{alignSelf: 'flex-start', maxWidth: 820, background: '#fff', color: '#111', fontFamily: CLASSIC.fontFamily, fontWeight: 500, fontSize: 54, lineHeight: 1.25, padding: '30px 40px', borderRadius: '44px 44px 44px 10px', boxShadow: '0 8px 30px rgba(0,0,0,0.35)', whiteSpace: 'pre-line', marginBottom: 30}}>{s.bubble}</div>}
      <div style={{...CLASSIC, whiteSpace: 'pre-line', fontSize: cover ? 100 : 84, lineHeight: 1.08, letterSpacing: -1, textShadow: `${outline(3.5)}, 0 3px 10px rgba(0,0,0,0.6)`} as React.CSSProperties}>{s.text}</div>
      {s.sub && <div style={{...CLASSIC, whiteSpace: 'pre-line', fontSize: 52, lineHeight: 1.2, letterSpacing: -0.3, textShadow: `${outline(2.8)}, 0 2px 8px rgba(0,0,0,0.6)`} as React.CSSProperties}>{s.sub}</div>}
      {s.by && <div style={{...CLASSIC, marginTop: 26, fontSize: 34, textShadow: `${outline(2)}, 0 2px 6px rgba(0,0,0,0.6)`} as React.CSSProperties}>{s.by}</div>}
    </div>
  </AbsoluteFill>
);
