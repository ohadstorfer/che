// Static image ads, 1080×1350. One component per kind; copy lives in ads.mjs.
// Fonts: Gabarito from public/fonts + the Mac's own (SF / Avenir Next / Noteworthy), so render on this Mac.
import React from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';

export const WIDTH = 1080;
export const HEIGHT = 1350;

const SF = '-apple-system, "SF Pro Text", "Helvetica Neue", sans-serif';
const BRAND = '"Gabarito", "Avenir Next", sans-serif';
const BODY = '"Avenir Next", -apple-system, sans-serif';
const HAND = 'Noteworthy, "Chalkboard SE", cursive';
const INK = '#1F1A17', ROSA = '#B2384F', GREEN = '#2F8F4E', RED = '#D64545', SUN = '#F6B40E';

if (typeof document !== 'undefined') {
  const s = document.createElement('style');
  s.textContent = ['700Bold', '800ExtraBold', '900Black'].map(w => `@font-face{font-family:"Gabarito";font-weight:${w.slice(0, 3)};src:url(${staticFile(`fonts/Gabarito_${w}.ttf`)})}`).join('');
  document.head.appendChild(s);
  const wait = delayRender('ad fonts');
  Promise.all(['800 40px Gabarito', '900 40px Gabarito', '600 40px "Avenir Next"', '700 40px Noteworthy'].map(f => document.fonts.load(f)))
    .then(() => continueRender(wait), () => continueRender(wait));
}

const Photo: React.FC<{src: string; blur?: number; dim?: number; y?: string}> = ({src, blur = 0, dim = 0, y = '50%'}) => (
  <AbsoluteFill>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `50% ${y}`, filter: blur ? `blur(${blur}px)` : undefined, transform: blur ? 'scale(1.06)' : undefined}} />
    {dim ? <AbsoluteFill style={{background: `rgba(0,0,0,${dim})`}} /> : null}
  </AbsoluteFill>
);

const Logo: React.FC<{size?: number; color?: string}> = ({size = 44, color = INK}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: size * 0.3}}>
    <Img src={staticFile('posta-icon.png')} style={{width: size * 1.3, height: size * 1.3, borderRadius: size * 0.3}} />
    <span style={{fontFamily: BRAND, fontWeight: 900, fontSize: size, color, letterSpacing: -0.5}}>Posta</span>
  </div>
);

// 1. The 0-star review: lifestyle photo + a review card that complains about the app working too well.
const Review: React.FC<{ad: any}> = ({ad}) => (
  <AbsoluteFill>
    <Photo src={ad.photo} y="40%" />
    <div style={{position: 'absolute', left: 48, top: 44, padding: '14px 22px', background: 'rgba(255,255,255,0.9)', borderRadius: 999}}><Logo size={34} /></div>
    <div style={{position: 'absolute', left: 60, right: 60, bottom: 70, background: '#fff', borderRadius: 34, padding: '38px 44px 34px', boxShadow: '0 18px 50px rgba(0,0,0,0.28)'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <div style={{width: 64, height: 64, borderRadius: 32, background: '#F3D9DE', color: ROSA, fontFamily: BRAND, fontWeight: 800, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{ad.name[0]}</div>
          <div>
            <div style={{fontFamily: SF, fontWeight: 700, fontSize: 30, color: INK}}>{ad.name}</div>
            <div style={{fontFamily: SF, fontSize: 24, color: '#8A8580'}}>{ad.who}</div>
          </div>
        </div>
        <div style={{fontSize: 42, letterSpacing: 4}}>
          {[0, 1, 2, 3, 4].map(i => <span key={i} style={{color: i < ad.stars ? SUN : '#D9D5D0'}}>★</span>)}
        </div>
      </div>
      <div style={{fontFamily: SF, fontSize: 31, lineHeight: 1.42, color: INK, marginTop: 24}}>{ad.text}</div>
      <div style={{fontFamily: SF, fontStyle: 'italic', fontSize: 21, color: '#A39E99', marginTop: 18}}>{ad.note}</div>
    </div>
  </AbsoluteFill>
);

// 2. Instagram story reply: story chrome, a question sticker answered, an arrow to the app.
const Story: React.FC<{ad: any}> = ({ad}) => (
  <AbsoluteFill>
    <Photo src={ad.photo} y="62%" />
    <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0) 22%)'}} />
    <div style={{position: 'absolute', left: 24, right: 24, top: 22, display: 'flex', gap: 8}}>
      {[1, 0.55, 0].map((f, i) => <div key={i} style={{flex: 1, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.4)', overflow: 'hidden'}}><div style={{width: `${f * 100}%`, height: '100%', background: '#fff'}} /></div>)}
    </div>
    <div style={{position: 'absolute', left: 30, top: 50, display: 'flex', alignItems: 'center', gap: 16}}>
      <Img src={staticFile('posta-icon.png')} style={{width: 66, height: 66, borderRadius: 33, border: '3px solid #fff'}} />
      <span style={{fontFamily: SF, fontWeight: 700, fontSize: 30, color: '#fff'}}>posta.spanish</span>
      <span style={{fontFamily: SF, fontSize: 28, color: 'rgba(255,255,255,0.75)'}}>2h</span>
    </div>
    <div style={{position: 'absolute', left: 150, right: 150, top: 190, borderRadius: 30, overflow: 'hidden', boxShadow: '0 12px 40px rgba(0,0,0,0.3)'}}>
      <div style={{background: 'rgba(28,28,30,0.92)', color: '#fff', fontFamily: SF, fontWeight: 600, fontSize: 30, lineHeight: 1.3, textAlign: 'center', padding: '24px 34px'}}>{ad.question}</div>
      <div style={{background: '#fff', color: INK, fontFamily: SF, fontWeight: 700, fontSize: 50, textAlign: 'center', padding: '26px 30px'}}>{ad.answer}</div>
    </div>
    <svg width="260" height="330" viewBox="0 0 260 330" style={{position: 'absolute', left: 700, top: 400}}>
      <path d="M60 20 C 150 60, 200 140, 200 270" fill="none" stroke={SUN} strokeWidth="16" strokeLinecap="round" />
      <path d="M160 240 L 202 302 L 240 236" fill="none" stroke={SUN} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div style={{position: 'absolute', right: 70, top: 730, width: 300, height: 600, borderRadius: 44, background: '#111', padding: 10, transform: 'rotate(7deg)', boxShadow: '0 24px 60px rgba(0,0,0,0.45)'}}>
      <Img src={staticFile(ad.screen)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', borderRadius: 36}} />
    </div>
  </AbsoluteFill>
);

// 3. iPhone Notes breakup letter to textbook Spanish. **…** marks the bold paragraph.
const Notes: React.FC<{ad: any}> = ({ad}) => (
  <AbsoluteFill style={{background: '#FFFFFF', fontFamily: SF, color: INK}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '30px 56px 0', fontWeight: 600, fontSize: 30}}>
      <span>9:41</span><span style={{display: 'flex', alignItems: 'flex-end', gap: 5}}>{[12, 17, 22, 27].map(h => <span key={h} style={{width: 7, height: h, borderRadius: 2, background: INK}} />)}<span style={{width: 50, height: 24, border: `2.5px solid ${INK}`, borderRadius: 7, marginLeft: 14, padding: 2.5, boxSizing: 'border-box'}}><span style={{display: 'block', width: '78%', height: '100%', borderRadius: 3, background: INK}} /></span></span>
    </div>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '34px 44px 0', color: '#E0A800', fontSize: 36}}>
      <span style={{fontWeight: 500}}>‹ Notes</span>
      <span style={{display: 'flex', gap: 34, fontSize: 34}}><span>⇪</span><span>⋯</span></span>
    </div>
    <div style={{padding: '40px 60px 0'}}>
      <div style={{fontSize: 21, color: '#A39E99', textAlign: 'center', marginBottom: 26}}>November 26, 2026 at 11:48 PM</div>
      <div style={{fontWeight: 800, fontSize: 58, lineHeight: 1.15, marginBottom: 34}}>{ad.title}</div>
      {ad.paras.map((p: string, i: number) => {
        const bold = p.startsWith('**');
        return <div key={i} style={{fontSize: 34, lineHeight: 1.42, marginBottom: 28, fontWeight: bold ? 700 : 400}}>{p.replace(/\*\*/g, '')}</div>;
      })}
      <div style={{marginTop: 26}}><Logo size={52} /></div>
    </div>
  </AbsoluteFill>
);

// 4. "5 reasons why" comparison table on a blurred Buenos Aires photo.
const Reasons: React.FC<{ad: any}> = ({ad}) => (
  <AbsoluteFill>
    <Photo src={ad.photo} blur={14} dim={0.35} />
    <div style={{position: 'absolute', left: 70, right: 70, top: 120, bottom: 120, background: '#FFFCF7', borderRadius: 28, padding: '54px 54px 40px', boxShadow: '0 24px 70px rgba(0,0,0,0.35)', display: 'flex', flexDirection: 'column'}}>
      <div style={{fontFamily: BRAND, fontWeight: 900, fontSize: 76, letterSpacing: 4, textAlign: 'center', color: INK}}>5 REASONS WHY</div>
      <div style={{fontFamily: HAND, fontWeight: 700, fontSize: 40, textAlign: 'center', marginTop: 6, color: INK}}>
        <span style={{color: GREEN}}>{ad.us}</span> &gt; {ad.them}
      </div>
      <div style={{height: 3, background: INK, margin: '30px 0 8px'}} />
      <div style={{display: 'flex', fontFamily: HAND, fontWeight: 700, fontSize: 30, color: '#6B655F', padding: '6px 0 10px'}}>
        <div style={{flex: 1}} /><div style={{width: 150, textAlign: 'center', color: GREEN}}>{ad.us}</div><div style={{width: 150, textAlign: 'center'}}>Others</div>
      </div>
      {ad.rows.map((r: string, i: number) => (
        <div key={i} style={{flex: 1, display: 'flex', alignItems: 'center', borderTop: '2px solid #E6E0D8'}}>
          <div style={{flex: 1, fontFamily: HAND, fontWeight: 700, fontSize: 33, lineHeight: 1.2, color: INK, paddingRight: 10}}>{r}</div>
          <div style={{width: 150, textAlign: 'center', fontSize: 58, color: GREEN, fontWeight: 700}}>✓</div>
          <div style={{width: 150, textAlign: 'center', fontSize: 52, color: RED, fontWeight: 700}}>✕</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// 5. Before/after meme: two Panchos, two lists.
const Side: React.FC<{s: any; good: boolean}> = ({s, good}) => (
  <div style={{flex: 1, display: 'flex', flexDirection: 'column'}}>
    <div style={{height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontFamily: BRAND, fontWeight: 800, fontSize: good ? 52 : 40, color: INK, textAlign: 'center', padding: '0 20px'}}>
      {good ? <Img src={staticFile('posta-icon.png')} style={{width: 62, height: 62, borderRadius: 16}} /> : null}{s.head}
    </div>
    <div style={{height: 640, background: good ? '#FCE9C8' : '#E3E6EA', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden'}}>
      <Img src={staticFile(s.img)} style={{height: good ? 540 : 620, objectFit: 'contain', filter: good ? undefined : 'saturate(0.55)'}} />
    </div>
    <div style={{background: INK, color: '#fff', fontFamily: BODY, fontWeight: 700, fontSize: 30, textAlign: 'center', padding: '16px 10px', margin: '28px 24px 22px'}}>{s.label}</div>
    {s.points.map((p: string, i: number) => (
      <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '12px 34px', fontFamily: BODY, fontWeight: 600, fontSize: 35, color: INK}}>
        <span style={{width: 44, height: 44, borderRadius: good ? 8 : 22, background: good ? GREEN : RED, color: '#fff', fontSize: 30, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{good ? '✓' : '✕'}</span>
        {p}
      </div>
    ))}
  </div>
);
const Meme: React.FC<{ad: any}> = ({ad}) => (
  <AbsoluteFill style={{background: '#fff', flexDirection: 'row'}}>
    <Side s={ad.left} good={false} />
    <div style={{width: 4, background: 'repeating-linear-gradient(#C9C4BE 0 18px, transparent 18px 32px)'}} />
    <Side s={ad.right} good />
  </AbsoluteFill>
);

const KINDS: Record<string, React.FC<{ad: any}>> = {review: Review, story: Story, notes: Notes, reasons: Reasons, meme: Meme};
export const AdStill: React.FC<{ad: any}> = ({ad}) => {
  const K = KINDS[ad.kind];
  return <K ad={ad} />;
};
