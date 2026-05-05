import { useState, useEffect, useRef, useCallback } from "react";

/* =============================================================
   TYPES
============================================================= */
interface EventItem {
  icon: string;
  name: string;
  date: string;
  venue: string;
  desc: string;
}
interface Flower {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  color: string;
  centerColor: string;
  petals: number;
  opacity: number;
  a: number;
  va: number;
  type: number; // 0=round, 1=pointed, 2=daisy
}
interface CountdownTime {
  d: string;
  h: string;
  m: string;
  s: string;
}
type CountdownKey = keyof CountdownTime;
interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  light?: boolean;
}
interface FlipDigitProps {
  value: string;
  prevValue: string;
  label: string;
  flipping: boolean;
}
interface PersonCardProps {
  initial: string;
  name: string;
  role: string;
  delay: string;
}
interface EventCardProps extends EventItem {
  index: number;
}
type BtnVariant = "fill" | "ghost";

/* =============================================================
   DATA
============================================================= */
const EVENTS: EventItem[] = [
  {
    icon: "💍",
    name: "Engagement Ceremony",
    date: "Wednesday, May 13, 2026 · 6:00 PM",
    venue: "Vaishnavi Convention Hall, Mysuru",
    desc: "An intimate ring exchange ceremony with close family — setting the tone for the celebrations with joy, laughter, and heartfelt blessings.",
  },
  {
    icon: "🎉",
    name: "Reception",
    date: "Wednesday, May 13, 2026 · 7:00 PM Onwards",
    venue: "Vaishnavi Convention Hall, Mysuru",
    desc: "Celebrate love with a grand evening of fine dining, live music, and dancing. Toast the newlyweds and create memories that last a lifetime.",
  },
  {
    icon: "🪔",
    name: "Muhurtha",
    date: "Wednesday, May 14, 2026 · 10:30 AM – 11:30 AM",
    venue: "Vaishnavi Convention Hall, Mysuru",
    desc: "A sacred and deeply beautiful ceremony where Nikhitha and Karthik take their seven vows under the blessings of elders, priests, and the morning sky.",
  },
  {
    icon: "🪔",
    name: "Beegara Outhana Koota",
    date: "Sunday, May 17, 2026 · 12:00 PM Onwards",
    venue: "Keerthi Krishna Convention Hall, Chikkamagaluru",
    desc: "",
  },
];

const WEDDING_DATE = new Date("2026-05-14T10:30:00");

/* Flower petal colours — full spectrum */
const FLOWER_COLORS: [string, string][] = [
  // [petal, center]
  ["#f472b6", "#fbbf24"],
  ["#ec4899", "#fde68a"],
  ["#fb7185", "#fef08a"],
  ["#f43f5e", "#fed7aa"],
  ["#e11d48", "#fef9c3"],
  ["#f97316", "#fef08a"],
  ["#fb923c", "#fde68a"],
  ["#fbbf24", "#fff"],
  ["#facc15", "#fff7ed"],
  ["#a3e635", "#fef9c3"],
  ["#4ade80", "#d9f99d"],
  ["#34d399", "#ecfdf5"],
  ["#2dd4bf", "#f0fdfa"],
  ["#22d3ee", "#ecfeff"],
  ["#38bdf8", "#f0f9ff"],
  ["#60a5fa", "#dbeafe"],
  ["#818cf8", "#eef2ff"],
  ["#a78bfa", "#f5f3ff"],
  ["#c084fc", "#faf5ff"],
  ["#e879f9", "#fdf4ff"],
  ["#f0abfc", "#fdf4ff"],
  ["#f9a8d4", "#fff1f2"],
  ["#fda4af", "#fff1f2"],
];

/* =============================================================
   GLOBAL CSS
============================================================= */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Infant:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&family=Cinzel:wght@400;500;600&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

:root{
  /* ── Bright warm parchment palette ── */
  --gold:      #a87832;
  --gold-lt:   #e0c070;
  --gold-dk:   #7a5220;
  --gold-glow: rgba(168,120,50,.15);

  --parch:     #fffef8;
  --parch-md:  #fdf0d0;
  --parch-dk:  #f8e4b8;

  --ink:       #1e1408;
  --ink-80:    rgba(30,20,8,0.80);
  --ink-60:    rgba(30,20,8,0.60);
  --ink-40:    rgba(30,20,8,0.40);

  --rule:      rgba(168,120,50,0.30);

  --ev1:#7a2a3a; --ev2:#3a6030; --ev3:#a07828; --ev4:#4a3878;
}

html{scroll-behavior:smooth}
body{
  font-family:'Cormorant Infant',serif;
  background:var(--parch);
  color:var(--ink);
  overflow-x:hidden;
}

/* ── smooth reveal ── */
.reveal{
  opacity:0;transform:translateY(28px);
  transition:opacity .75s cubic-bezier(.22,1,.36,1),transform .75s cubic-bezier(.22,1,.36,1);
}
.reveal.in{opacity:1;transform:none}
.reveal:nth-child(2){transition-delay:.08s}
.reveal:nth-child(3){transition-delay:.16s}
.reveal:nth-child(4){transition-delay:.24s}

@keyframes pulse-down{
  0%,100%{opacity:.35;transform:translateY(0)}
  50%{opacity:.85;transform:translateY(7px)}
}

.orn-rule{display:flex;align-items:center;gap:14px;justify-content:center}
.orn-rule::before,.orn-rule::after{
  content:'';flex:1;max-width:90px;height:1px;
  background:linear-gradient(90deg,transparent,var(--gold),transparent);
}

/* ====================================================
   NAV
==================================================== */
.wi-nav{
  position:fixed;top:0;left:0;right:0;z-index:200;
  padding:14px 24px;
  display:flex;justify-content:center;gap:clamp(16px,3vw,36px);flex-wrap:wrap;
  background:rgba(255,254,248,0.92);
  backdrop-filter:blur(18px);
  border-bottom:1px solid var(--rule);
}
.wi-nav a{
  font-family:'Cinzel',serif;
  font-size:clamp(12px,1.8vw,14px);
  letter-spacing:2.5px;text-transform:uppercase;
  color:var(--ink-80);text-decoration:none;transition:color .2s;
}
.wi-nav a:hover{color:var(--gold)}

/* ====================================================
   HERO
==================================================== */
#hero{
  position:relative;min-height:100vh;
  display:flex;align-items:center;justify-content:center;
  text-align:center;overflow:hidden;
  background:radial-gradient(ellipse 90% 80% at 50% 40%,#fffff0 0%,var(--parch-md) 100%);
}
#flower-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}

.hero-inner{position:relative;z-index:2;padding:clamp(16px,4vw,32px);max-width:600px;width:100%}

.hero-eyebrow{
  font-family:'Cinzel',serif;
  font-size:clamp(12px,2vw,14px);
  letter-spacing:5px;text-transform:uppercase;
  color:var(--gold);margin-bottom:28px;display:block;
}
.hero-frame{
  position:relative;
  padding:clamp(28px,5vw,52px) clamp(20px,6vw,48px) clamp(24px,4vw,44px);
  border:1px solid var(--rule);
}
.hero-frame::before,.hero-frame::after,
.hero-frame-inner::before,.hero-frame-inner::after{
  content:'';position:absolute;width:18px;height:18px;
}
.hero-frame::before{top:-1px;left:-1px;border-top:2px solid var(--gold);border-left:2px solid var(--gold)}
.hero-frame::after{top:-1px;right:-1px;border-top:2px solid var(--gold);border-right:2px solid var(--gold)}
.hero-frame-inner::before{bottom:-1px;left:-1px;border-bottom:2px solid var(--gold);border-left:2px solid var(--gold)}
.hero-frame-inner::after{bottom:-1px;right:-1px;border-bottom:2px solid var(--gold);border-right:2px solid var(--gold)}

.hero-sub{
  font-family:'Cinzel',serif;
  font-size:clamp(12px,2vw,14px);
  letter-spacing:4px;text-transform:uppercase;
  color:var(--ink-80);margin-bottom:18px;
}
.hero-names{
  font-family:'Cormorant Infant',serif;
  font-size:clamp(44px,10vw,86px);
  font-weight:300;font-style:italic;
  color:var(--ink);line-height:1.05;
}
.hero-amp{
  font-size:clamp(24px,5vw,42px);
  color:var(--gold);display:block;
  font-weight:300;margin:4px 0;
}
.hero-date{
  font-family:'Cinzel',serif;
  font-size:clamp(13px,2.2vw,16px);
  letter-spacing:4px;color:var(--gold-dk);
  margin-top:20px;
}
.hero-tagline{
  font-size:clamp(16px,2.4vw,20px);font-style:italic;
  color:var(--ink-80);
  margin-top:24px;line-height:1.75;font-weight:300;
}
.hero-scroll{
  margin-top:36px;display:flex;flex-direction:column;align-items:center;gap:10px;
}
.hero-scroll-lbl{
  font-family:'Cinzel',serif;
  font-size:clamp(11px,1.8vw,13px);
  letter-spacing:3px;color:var(--ink-60);
}
.hero-scroll-line{
  width:1px;height:32px;background:var(--gold);opacity:.6;
  animation:pulse-down 2s ease infinite;
}

/* ====================================================
   SECTION HEADER
==================================================== */
.sec-hdr{text-align:center;margin-bottom:56px}
.sec-hdr-eye{
  font-family:'Cinzel',serif;
  font-size:clamp(12px,2vw,14px);
  letter-spacing:4px;text-transform:uppercase;
  display:block;margin-bottom:12px;color:var(--gold);
}
.sec-hdr-title{
  font-family:'Cormorant Infant',serif;
  font-size:clamp(30px,6vw,48px);
  font-weight:300;font-style:italic;
  margin-bottom:16px;color:var(--ink);
}
.sec-hdr-orn{color:var(--gold);font-size:12px;letter-spacing:6px}

.sec-hdr.light .sec-hdr-eye{color:#e0c070}
.sec-hdr.light .sec-hdr-title{color:#fff}
.sec-hdr.light .orn-rule::before,
.sec-hdr.light .orn-rule::after{background:linear-gradient(90deg,transparent,rgba(224,192,112,.45),transparent)}

/* ====================================================
   COUNTDOWN
==================================================== */
#countdown{
  background:#18120a;
  padding:clamp(56px,8vw,80px) 20px;
  text-align:center;position:relative;overflow:hidden;
}
#countdown::before{
  content:'';position:absolute;inset:0;
  background:radial-gradient(ellipse 55% 55% at 50% 50%,rgba(168,120,50,.12),transparent);
  pointer-events:none;
}

.flip-row{
  display:flex;align-items:flex-start;justify-content:center;
  gap:clamp(8px,3vw,36px);flex-wrap:wrap;
}
.flip-unit{display:flex;flex-direction:column;align-items:center;gap:10px}
.flip-card{
  width:clamp(68px,14vw,108px);
  height:clamp(78px,16vw,124px);
  position:relative;perspective:900px;
}
.flip-tile{
  width:100%;height:100%;
  background:#0e0905;
  border:1px solid rgba(168,120,50,.25);
  border-radius:8px;
  display:flex;align-items:center;justify-content:center;
  box-shadow:0 4px 20px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.05);
}
.flip-tile span,.flip-anim span{
  font-family:'Cinzel',serif;
  font-size:clamp(32px,9vw,68px);
  font-weight:600;color:var(--gold-lt);
  letter-spacing:-2px;line-height:1;
}
.flip-anim{
  position:absolute;inset:0;
  background:#150d05;
  border:1px solid rgba(168,120,50,.25);border-radius:8px;
  display:flex;align-items:center;justify-content:center;
  transform-origin:center;backface-visibility:hidden;
  z-index:2;pointer-events:none;
}
.flip-anim.go{animation:tileFlip .44s cubic-bezier(.55,0,.45,1) forwards}
@keyframes tileFlip{
  0%{transform:rotateX(0deg);opacity:1}
  48%{transform:rotateX(-88deg);opacity:.4}
  100%{transform:rotateX(-90deg);opacity:0}
}
.flip-label{
  font-family:'Cinzel',serif;
  font-size:clamp(11px,1.8vw,13px);
  letter-spacing:3px;text-transform:uppercase;
  color:rgba(224,192,112,.65);
}
.flip-sep{
  font-family:'Cinzel',serif;
  font-size:clamp(26px,6vw,50px);
  color:var(--gold-lt);opacity:.40;
  padding-top:clamp(14px,2.5vw,24px);
}

/* ====================================================
   COUPLE
==================================================== */
#couple{background:var(--parch);padding:clamp(56px,8vw,88px) 20px}

.couple-wrap{
  max-width:680px;margin:0 auto;
  display:grid;grid-template-columns:1fr auto 1fr;
  align-items:center;gap:0;
}
.couple-person{
  display:flex;flex-direction:column;align-items:center;
  text-align:center;
  padding:clamp(32px,5vw,48px) clamp(16px,4vw,32px);
  background:linear-gradient(160deg,#fffff8 0%,var(--parch) 100%);
}
.couple-person:first-child{border-right:1px solid var(--rule)}
.couple-person:last-child{border-left:1px solid var(--rule)}

.couple-mono{
  width:clamp(72px,12vw,90px);
  height:clamp(72px,12vw,90px);
  border-radius:50%;
  display:flex;align-items:center;justify-content:center;
  font-family:'Cormorant Infant',serif;
  font-size:clamp(36px,7vw,48px);
  font-style:italic;font-weight:300;
  margin-bottom:18px;
  border:1px solid var(--rule);
  background:var(--parch-md);
  color:var(--gold-dk);
}
.couple-name{
  font-family:'Cormorant Infant',serif;
  font-size:clamp(30px,5.5vw,40px);
  font-style:italic;font-weight:300;
  color:var(--ink);line-height:1.1;margin-bottom:6px;
}
.couple-role{
  font-family:'Cinzel',serif;
  font-size:clamp(11px,1.8vw,13px);
  letter-spacing:3px;text-transform:uppercase;
  color:var(--gold);
}
.couple-hr{width:28px;height:1px;background:var(--gold);opacity:.3;margin:14px auto 0}

.couple-center{
  display:flex;flex-direction:column;align-items:center;
  padding:0 10px;gap:10px;
}
.couple-center-line{width:1px;height:44px;background:linear-gradient(to bottom,transparent,var(--rule))}
.couple-center-line-b{width:1px;height:44px;background:linear-gradient(to top,transparent,var(--rule))}
.couple-amp{
  font-family:'Cormorant Infant',serif;
  font-size:clamp(28px,5vw,38px);
  font-style:italic;font-weight:300;
  color:var(--gold);line-height:1;
}

@media(max-width:580px){
  .couple-wrap{grid-template-columns:1fr;grid-template-rows:auto auto auto}
  .couple-person:first-child{border-right:none;border-bottom:1px solid var(--rule)}
  .couple-person:last-child{border-left:none;border-top:1px solid var(--rule)}
  .couple-center{
    flex-direction:row;padding:8px 0;
    justify-content:center;align-items:center;width:100%;
  }
  .couple-center-line,.couple-center-line-b{
    flex:1;height:1px;
    background:linear-gradient(to right,transparent,var(--rule));
  }
  .couple-center-line-b{background:linear-gradient(to left,transparent,var(--rule))}
  .couple-amp{text-align:center;flex-shrink:0}
}

/* ====================================================
   EVENTS
==================================================== */
#events{
  background:var(--parch-dk);
  padding:clamp(56px,8vw,80px) 20px;
  position:relative;
}
#events::before{
  content:'';position:absolute;top:0;left:0;right:0;height:1px;
  background:linear-gradient(90deg,transparent,var(--gold),transparent);
}
#events::after{
  content:'';position:absolute;bottom:0;left:0;right:0;height:1px;
  background:linear-gradient(90deg,transparent,var(--gold),transparent);
}

.events-grid{
  max-width:760px;margin:0 auto;
  display:flex;flex-direction:column;gap:20px;
}

.event-card{
  background:#fffef8;
  border:1px solid var(--rule);
  border-radius:3px;
  padding:clamp(22px,4vw,32px) clamp(18px,4vw,28px) clamp(18px,3vw,28px);
  display:flex;flex-direction:column;gap:0;
  position:relative;overflow:hidden;
  transition:box-shadow .3s,transform .3s;
}
.event-card:hover{
  box-shadow:0 8px 32px rgba(30,20,8,.10);
  transform:translateY(-3px);
}
.event-card::before{
  content:'';position:absolute;top:0;left:0;right:0;height:3px;
}
.event-card[data-ev="0"]::before{background:var(--ev1)}
.event-card[data-ev="1"]::before{background:var(--ev2)}
.event-card[data-ev="2"]::before{background:var(--ev3)}
.event-card[data-ev="3"]::before{background:var(--ev4)}

.event-icon{
  width:38px;height:38px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;
  font-size:17px;margin-bottom:16px;
  border:1px solid var(--rule);background:var(--parch-md);
}

.event-name{
  font-family:'Cormorant Infant',serif;
  font-size:clamp(22px,4vw,26px);
  font-style:italic;font-weight:400;
  color:var(--ink);margin-bottom:8px;line-height:1.25;
}
.event-date{
  font-family:'Cinzel',serif;
  font-size:clamp(12px,2vw,14px);
  letter-spacing:1.5px;color:var(--ink-80);
  margin-bottom:6px;line-height:1.6;
}
.event-venue{
  font-size:clamp(14px,2.4vw,16px);
  color:var(--ink-80);
  font-style:italic;margin-bottom:10px;line-height:1.5;
}
.event-desc{
  font-size:clamp(14px,2.4vw,16px);
  color:var(--ink-60);
  line-height:1.8;font-style:italic;
  border-top:1px solid var(--rule);padding-top:12px;margin-top:10px;
}

/* ====================================================
   LOCATION
==================================================== */
#location{background:var(--parch);padding:clamp(56px,8vw,80px) 20px}

.loc-card{
  display:flex;flex-wrap:wrap;gap:0;
  border:1px solid var(--rule);overflow:hidden;
}
.loc-details{
  flex:1 1 260px;
  padding:clamp(28px,5vw,44px) clamp(24px,5vw,40px);
  background:linear-gradient(160deg,#fffff5,var(--parch-md));
  display:flex;flex-direction:column;gap:16px;justify-content:center;
  border-right:1px solid var(--rule);
}
.loc-venue-name{
  font-family:'Cormorant Infant',serif;
  font-size:clamp(22px,4vw,28px);
  font-style:italic;color:var(--ink);line-height:1.2;
}
.loc-address{
  font-size:clamp(15px,2.4vw,17px);
  color:var(--ink-80);line-height:1.85;font-style:italic;
}
.loc-map{flex:1 1 340px;min-height:280px;background:var(--parch-md)}
.loc-map iframe{display:block;width:100%;height:100%;min-height:280px;border:none}

.loc-btn{
  display:inline-block;
  font-family:'Cinzel',serif;
  font-size:clamp(12px,2vw,13px);
  letter-spacing:3px;text-transform:uppercase;
  text-decoration:none;
  padding:11px 24px;
  border:1px solid var(--gold-dk);
  color:var(--gold-dk);background:transparent;cursor:pointer;
  transition:background .25s,color .25s;width:fit-content;
}
.loc-btn:hover{background:var(--gold-dk);color:#fff}

/* ====================================================
   FOOTER
==================================================== */
footer{
  background:#18120a;padding:clamp(32px,5vw,48px) 20px;text-align:center;
  border-top:1px solid rgba(168,120,50,.2);
}
.footer-names{
  font-family:'Cormorant Infant',serif;
  font-size:clamp(26px,5vw,34px);
  font-style:italic;font-weight:300;
  color:var(--gold-lt);margin-bottom:10px;
}
.footer-sub{
  font-family:'Cinzel',serif;
  font-size:clamp(11px,1.8vw,13px);
  letter-spacing:3px;text-transform:uppercase;
  color:rgba(224,192,112,.50);
}
`;

/* =============================================================
   HOOKS
============================================================= */
function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("in");
        }),
      { threshold: 0.06, rootMargin: "0px 0px -40px 0px" },
    );
    document
      .querySelectorAll<HTMLElement>(".reveal")
      .forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function useCountdown(target: Date): {
  current: CountdownTime;
  previous: CountdownTime;
  flipping: Partial<Record<CountdownKey, boolean>>;
} {
  const pad = (n: number) => String(Math.max(0, n)).padStart(2, "0");
  const calc = useCallback((): CountdownTime => {
    const diff = Math.max(
      0,
      Math.floor((target.getTime() - Date.now()) / 1000),
    );
    return {
      d: pad(Math.floor(diff / 86400)),
      h: pad(Math.floor((diff % 86400) / 3600)),
      m: pad(Math.floor((diff % 3600) / 60)),
      s: pad(diff % 60),
    };
  }, [target]);

  const [current, setCurrent] = useState<CountdownTime>(calc);
  const [previous, setPrevious] = useState<CountdownTime>(calc);
  const [flipping, setFlipping] = useState<
    Partial<Record<CountdownKey, boolean>>
  >({});

  useEffect(() => {
    const tick = () => {
      const next = calc();
      setCurrent((prev) => {
        const changed: Partial<Record<CountdownKey, boolean>> = {};
        (Object.keys(next) as CountdownKey[]).forEach((k) => {
          if (prev[k] !== next[k]) changed[k] = true;
        });
        if (Object.keys(changed).length) {
          setPrevious(prev);
          setFlipping(changed);
          setTimeout(() => setFlipping({}), 500);
        }
        return next;
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [calc]);

  return { current, previous, flipping };
}

/* =============================================================
   FLOWER CANVAS  — draws little 5-petal flowers
============================================================= */
function drawFlower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  petals: number,
  petalColor: string,
  centerColor: string,
  opacity: number,
  type: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = opacity;

  const r = size;
  const cr = size * 0.3;

  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();

    if (type === 0) {
      // heart-shaped petal — two bezier arcs meeting at top and bottom tip
      // looks like a soft rounded rose/tulip petal, never star-like
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(
        r * 0.55,
        r * 0.1, // cp1: pull right
        r * 0.55,
        r * 0.85, // cp2: wide right
        0,
        r * 1.05, // end: tip
      );
      ctx.bezierCurveTo(
        -r * 0.55,
        r * 0.85, // cp1: wide left
        -r * 0.55,
        r * 0.1, // cp2: pull left
        0,
        0, // back to base
      );
    } else if (type === 1) {
      // wide oval petal — like a sakura / cherry blossom petal
      // offset the ellipse so it sits above centre, making petals overlap naturally
      ctx.ellipse(0, r * 0.52, r * 0.44, r * 0.5, 0, 0, Math.PI * 2);
    } else {
      // rounded scallop — plump short petal, good for marigold / sunflower look
      ctx.ellipse(0, r * 0.48, r * 0.36, r * 0.46, 0, 0, Math.PI * 2);
    }

    ctx.fillStyle = petalColor;
    ctx.fill();
    ctx.restore();
  }

  // centre circle — slightly larger for organic look
  ctx.beginPath();
  ctx.arc(0, 0, cr, 0, Math.PI * 2);
  ctx.fillStyle = centerColor;
  ctx.fill();

  // tiny highlight dot on centre
  ctx.beginPath();
  ctx.arc(-cr * 0.25, -cr * 0.25, cr * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fill();

  ctx.restore();
}

function FlowerCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const flowers = useRef<Flower[]>([]);

  const init = useCallback((w: number, h: number) => {
    flowers.current = Array.from({ length: 38 }, (): Flower => {
      const [color, centerColor] =
        FLOWER_COLORS[Math.floor(Math.random() * FLOWER_COLORS.length)];
      return {
        x: Math.random() * w,
        y: Math.random() * h - h,
        vx: (Math.random() - 0.5) * 0.45,
        vy: Math.random() * 0.9 + 0.35,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.025,
        size: Math.random() * 7 + 5,
        color,
        centerColor,
        petals: [5, 5, 5, 6, 8][Math.floor(Math.random() * 5)],
        opacity: Math.random() * 0.5 + 0.3,
        a: Math.random() * Math.PI * 2,
        va: Math.random() * 0.012 + 0.003,
        type: Math.floor(Math.random() * 3),
      };
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      init(canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);

      flowers.current.forEach((f) => {
        f.a += f.va;
        f.x += f.vx + Math.sin(f.a) * 0.35;
        f.y += f.vy;
        f.rot += f.vrot;

        if (f.y > h + 20) {
          f.y = -20;
          f.x = Math.random() * w;
        }
        if (f.x < -20) f.x = w + 10;
        if (f.x > w + 20) f.x = -10;

        drawFlower(
          ctx,
          f.x,
          f.y,
          f.size,
          f.rot,
          f.petals,
          f.color,
          f.centerColor,
          f.opacity,
          f.type,
        );
      });

      rafRef.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, [init]);

  return <canvas ref={canvasRef} id="flower-canvas" />;
}

/* =============================================================
   NAV
============================================================= */
function Nav() {
  const links: [string, string][] = [
    ["#hero", "Home"],
    ["#countdown", "Countdown"],
    ["#couple", "Couple"],
    ["#events", "Events"],
    ["#location", "Venue"],
  ];
  return (
    <nav className="wi-nav">
      {links.map(([href, label]) => (
        <a key={href} href={href}>
          {label}
        </a>
      ))}
    </nav>
  );
}

/* =============================================================
   SECTION HEADER
============================================================= */
function SectionHeader({ eyebrow, title, light }: SectionHeaderProps) {
  return (
    <div className={`sec-hdr${light ? " light" : ""}`}>
      <span className="sec-hdr-eye">{eyebrow}</span>
      <h2 className="sec-hdr-title">{title}</h2>
      <div className="orn-rule">
        <span className="sec-hdr-orn">✦</span>
      </div>
    </div>
  );
}

/* =============================================================
   HERO
============================================================= */
function Hero() {
  return (
    <section id="hero">
      <FlowerCanvas />
      <div className="hero-inner">
        <span className="hero-eyebrow">Together Forever</span>
        <div className="hero-frame">
          <div className="hero-frame-inner">
            <p className="hero-sub">The Wedding of</p>
            <h1 className="hero-names">
              Karthik
              <span className="hero-amp">&amp;</span>
              Nikhitha
            </h1>
            <div className="orn-rule" style={{ marginTop: 22 }}>
              <span
                style={{ color: "var(--gold)", fontSize: 12, letterSpacing: 4 }}
              >
                ✦
              </span>
            </div>
            <p className="hero-date">14 · 05 · 2026</p>
          </div>
        </div>
        <p className="hero-tagline">
          Two souls, one beautiful journey —<br />
          join us as we begin forever.
        </p>
        <div className="hero-scroll">
          <span className="hero-scroll-lbl">Scroll</span>
          <div className="hero-scroll-line" />
        </div>
      </div>
    </section>
  );
}

/* =============================================================
   FLIP DIGIT
============================================================= */
function FlipDigit({ value, prevValue, label, flipping }: FlipDigitProps) {
  return (
    <div className="flip-unit">
      <div className="flip-card">
        <div className="flip-tile">
          <span>{value}</span>
        </div>
        <div className={`flip-anim${flipping ? " go" : ""}`}>
          <span>{flipping ? prevValue : value}</span>
        </div>
      </div>
      <span className="flip-label">{label}</span>
    </div>
  );
}

/* =============================================================
   COUNTDOWN
============================================================= */
function Countdown() {
  const { current, previous, flipping } = useCountdown(WEDDING_DATE);
  const units: { key: CountdownKey; label: string }[] = [
    { key: "d", label: "Days" },
    { key: "h", label: "Hours" },
    { key: "m", label: "Minutes" },
    { key: "s", label: "Seconds" },
  ];
  return (
    <section id="countdown">
      <SectionHeader
        eyebrow="Muhurtha"
        title="Counting Down to Forever"
        light
      />
      <div className="flip-row">
        {units.map(({ key, label }, i) => (
          <>
            <FlipDigit
              key={key}
              value={current[key]}
              prevValue={previous[key]}
              label={label}
              flipping={!!flipping[key]}
            />
            {i < 3 && (
              <span key={`s${i}`} className="flip-sep">
                :
              </span>
            )}
          </>
        ))}
      </div>
    </section>
  );
}

/* =============================================================
   COUPLE
============================================================= */
function PersonCard({ initial, name, role, delay }: PersonCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.classList.add("in");
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className="reveal couple-person"
      style={{ transitionDelay: delay }}
    >
      <div className="couple-mono">{initial}</div>
      <div className="couple-name">{name}</div>
      <div className="couple-role">{role}</div>
      <div className="couple-hr" />
    </div>
  );
}

function Couple() {
  return (
    <section id="couple">
      <SectionHeader eyebrow="The Happy Couple" title="Bride & Groom" />
      <div className="couple-wrap">
        <PersonCard initial="K" name="Karthik" role="The Groom" delay="0s" />
        <div className="couple-center">
          <div className="couple-center-line" />
          <span className="couple-amp">&amp;</span>
          <div className="couple-center-line-b" />
        </div>
        <PersonCard
          initial="N"
          name="Nikhitha"
          role="The Bride"
          delay="0.15s"
        />
      </div>
    </section>
  );
}

/* =============================================================
   EVENTS
============================================================= */
function EventCard({ icon, name, date, venue, desc, index }: EventCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.classList.add("in");
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className="reveal event-card"
      data-ev={String(index)}
      style={{ transitionDelay: `${index * 0.1}s` }}
    >
      <div className="event-icon">{icon}</div>
      <div className="event-name">{name}</div>
      <div className="event-date">{date}</div>
      <div className="event-venue">📍 {venue}</div>
      {desc && <p className="event-desc">{desc}</p>}
    </div>
  );
}

function Events() {
  return (
    <section id="events">
      <SectionHeader eyebrow="Celebrations" title="Wedding Events" />
      <div className="events-grid">
        {EVENTS.map((ev, i) => (
          <EventCard key={ev.name} {...ev} index={i} />
        ))}
      </div>
    </section>
  );
}

/* =============================================================
   LOCATION
============================================================= */
interface VenueProps {
  name: string;
  address: React.ReactNode;
  mapsHref: string;
  mapSrc: string;
  mapTitle: string;
  delay: string;
}

function VenueCard({
  name,
  address,
  mapsHref,
  mapSrc,
  mapTitle,
  delay,
}: VenueProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.classList.add("in");
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className="reveal loc-card"
      style={{ transitionDelay: delay }}
    >
      <div className="loc-details">
        <div className="loc-venue-name">{name}</div>
        <div className="loc-address">{address}</div>
        <a className="loc-btn" href={mapsHref} target="_blank" rel="noreferrer">
          Open in Maps ↗
        </a>
      </div>
      <div className="loc-map">
        <iframe
          title={mapTitle}
          src={mapSrc}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
}

function Location() {
  return (
    <section id="location">
      <SectionHeader eyebrow="Find Us" title="Venue & Location" />
      <div
        style={{
          maxWidth: 820,
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <VenueCard
          delay="0s"
          name="Vaishnavi Convention Hall"
          address={
            <>
              Near Maharshi School
              <br />
              Visveshwara Nagar, Mysuru
              <br />
              Karnataka — 570 008
            </>
          }
          mapsHref="https://maps.google.com/?q=Vaishnavi+Convention+Hall+Mysuru"
          mapSrc="https://www.google.com/maps?q=Vaishnavi+Convention+Hall+Mysuru&output=embed"
          mapTitle="Vaishnavi Convention Hall Mysuru"
        />
        <VenueCard
          delay="0.12s"
          name="Keerthi Krishna Convention Hall"
          address={
            <>
              Kote
              <br />
              Chikkamagaluru
              <br />
              Karnataka — 577 101
            </>
          }
          mapsHref="https://maps.google.com/?q=keerthi+krishna+Convention+Hall+chikkmagaluru"
          mapSrc="https://www.google.com/maps?q=keerthi+krishna+Convention+Hall+Chikkmagaluru&output=embed"
          mapTitle="Keerthi Krishna Convention Hall Chikkamagaluru"
        />
      </div>
    </section>
  );
}

/* =============================================================
   FOOTER
============================================================= */
function Footer() {
  return (
    <footer>
      <div className="footer-names">Karthik &amp; Nikhitha</div>
      <div className="footer-sub">
        14 May 2026 · Vaishnavi Convention Hall, Mysuru
      </div>
    </footer>
  );
}

/* =============================================================
   HELPERS
============================================================= */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function _getButtonStyle(variant: BtnVariant): React.CSSProperties {
  const base: React.CSSProperties = {
    display: "inline-block",
    padding: "11px 28px",
    fontFamily: "'Cinzel',serif",
    fontSize: 10,
    letterSpacing: 3,
    textTransform: "uppercase",
    textDecoration: "none",
    cursor: "pointer",
    border: "1px solid var(--gold-dk)",
    transition: "all .25s",
  };
  return variant === "fill"
    ? { ...base, background: "var(--gold-dk)", color: "#fff" }
    : { ...base, background: "transparent", color: "var(--gold-dk)" };
}

/* =============================================================
   ROOT
============================================================= */
export default function WeddingInvitation() {
  useEffect(() => {
    const id = "wi-css";
    if (!document.getElementById(id)) {
      const s = document.createElement("style");
      s.id = id;
      s.textContent = CSS;
      document.head.appendChild(s);
    }
  }, []);

  useReveal();

  return (
    <>
      <Nav />
      <Hero />
      <Countdown />
      <Couple />
      <Events />
      <Location />
      <Footer />
    </>
  );
}
