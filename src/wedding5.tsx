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
interface Petal {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  color: string;
  opacity: number;
  a: number;
  va: number;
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
   DATA  (unchanged from original)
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
    desc: "A sacred and deeply beautiful ceremony where karthik and Nikhitha take their seven vows under the blessings of elders, priests, and the morning sky.",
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

const PETAL_COLORS = [
  // pinks & roses
  "#f4a7b9",
  "#e8758a",
  "#d94f70",
  "#f2c4ce",
  "#c2567a",
  // reds & corals
  "#e05c5c",
  "#f28b82",
  "#c84b4b",
  "#f9a07a",
  "#e8634a",
  // oranges & ambers
  "#f4a44a",
  "#e8892e",
  "#f7c27a",
  "#d4812a",
  "#f5b84a",
  // yellows
  "#f7e07a",
  "#e8d04a",
  "#faf0a0",
  "#d4c040",
  // greens
  "#7bc47a",
  "#5aaa6a",
  "#a8d8a0",
  "#3d9e5a",
  "#b8e0b0",
  "#4caf70",
  // teals & cyan
  "#5abcb0",
  "#3a9e98",
  "#8ad4cc",
  "#2e8c88",
  "#a0dfd8",
  // blues
  "#7aaef4",
  "#4a88e0",
  "#a8c8f8",
  "#2e64c8",
  "#6090d8",
  "#90b8f0",
  // purples & violets
  "#a07ad4",
  "#7a4ab8",
  "#c8a8f0",
  "#6040a0",
  "#b090e0",
  "#8060c0",
  // magentas & orchids
  "#d47ab8",
  "#b84a90",
  "#e8a0d0",
  "#a03080",
  "#d080b8",
];

/* =============================================================
   GLOBAL CSS
============================================================= */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Infant:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&family=Cinzel:wght@400;500;600&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

:root{
  /* ── Richer warm palette with high-contrast small text ── */
  --gold:      #9d6f3a;        /* deeper, more readable gold */
  --gold-lt:   #d4aa72;        /* light gold for dark bg */
  --gold-dk:   #6b4820;        /* dark gold / button */
  --gold-glow: rgba(157,111,58,.15);

  --parch:     #fdf8f0;        /* main bg — warm white */
  --parch-md:  #f5e9d0;        /* slightly darker parch */
  --parch-dk:  #ede0c4;        /* event section bg */

  --ink:       #1a1006;        /* near-black text */
  --ink-70:    rgba(26,16,6,0.70);   /* body text — was .50, now .70 */
  --ink-50:    rgba(26,16,6,0.55);   /* secondary */
  --ink-30:    rgba(26,16,6,0.35);

  --rule:      rgba(157,111,58,0.28);

  /* Event card accent colours */
  --ev1: #7a3b4a;   /* crimson-rose  */
  --ev2: #4a6741;   /* forest green  */
  --ev3: #9d6f3a;   /* gold          */
  --ev4: #5a4a7a;   /* plum          */
}

html{scroll-behavior:smooth}
body{
  font-family:'Cormorant Infant',serif;
  background:var(--parch);
  color:var(--ink);
  overflow-x:hidden;
}

/* ── smooth scroll reveal — slides up gracefully ── */
.reveal{
  opacity:0;
  transform:translateY(32px);
  transition:opacity .75s cubic-bezier(.22,1,.36,1), transform .75s cubic-bezier(.22,1,.36,1);
}
.reveal.in{opacity:1;transform:translateY(0)}

/* stagger siblings */
.reveal:nth-child(2){transition-delay:.08s}
.reveal:nth-child(3){transition-delay:.16s}
.reveal:nth-child(4){transition-delay:.24s}

@keyframes pulse-down{
  0%,100%{opacity:.3;transform:translateY(0)}
  50%{opacity:.8;transform:translateY(7px)}
}

.orn-rule{display:flex;align-items:center;gap:14px;justify-content:center;}
.orn-rule::before,.orn-rule::after{
  content:'';flex:1;max-width:90px;height:1px;
  background:linear-gradient(90deg,transparent,var(--gold),transparent);
}

/* =====================================================
   NAV
===================================================== */
.wi-nav{
  position:fixed;top:0;left:0;right:0;z-index:200;
  padding:13px 40px;
  display:flex;justify-content:center;gap:36px;flex-wrap:wrap;
  background:rgba(253,248,240,0.9);
  backdrop-filter:blur(18px);
  border-bottom:1px solid var(--rule);
}
.wi-nav a{
  font-family:'Cinzel',serif;
  font-size:15px;letter-spacing:2.5px;
  text-transform:uppercase;
  color:var(--gold-dk);          /* was ink-50 — now readable */
  text-decoration:none;transition:color .2s;
}
.wi-nav a:hover{color:var(--gold)}

/* =====================================================
   HERO
===================================================== */
#hero{
  position:relative;min-height:100vh;
  display:flex;align-items:center;justify-content:center;
  text-align:center;overflow:hidden;
  background:radial-gradient(ellipse 80% 80% at 50% 40%,#fef9ee 0%,var(--parch-md) 100%);
}
#petal-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}

.hero-inner{position:relative;z-index:2;padding:20px;max-width:640px}

.hero-eyebrow{
  font-family:'Cinzel',serif;font-size:10px;
  letter-spacing:5px;text-transform:uppercase;
  color:var(--gold);margin-bottom:28px;display:block;
}
.hero-frame{
  position:relative;padding:48px 44px 40px;
  border:1px solid var(--rule);
}
.hero-frame::before,.hero-frame::after,
.hero-frame-inner::before,.hero-frame-inner::after{
  content:'';position:absolute;width:20px;height:20px;
}
.hero-frame::before{top:-1px;left:-1px;border-top:2px solid var(--gold);border-left:2px solid var(--gold)}
.hero-frame::after {top:-1px;right:-1px;border-top:2px solid var(--gold);border-right:2px solid var(--gold)}
.hero-frame-inner::before{bottom:-1px;left:-1px;border-bottom:2px solid var(--gold);border-left:2px solid var(--gold)}
.hero-frame-inner::after {bottom:-1px;right:-1px;border-bottom:2px solid var(--gold);border-right:2px solid var(--gold)}

.hero-sub{
  font-family:'Cinzel',serif;font-size:10px;letter-spacing:4px;
  text-transform:uppercase;
  color:var(--ink-70);          /* was ink-50 */
  margin-bottom:20px;
}
.hero-names{
  font-family:'Cormorant Infant',serif;
  font-size:clamp(48px,9.5vw,84px);
  font-weight:300;font-style:italic;
  color:var(--ink);line-height:1.05;
}
.hero-amp{
  font-size:clamp(26px,4.5vw,42px);
  color:var(--gold);display:block;
  font-weight:300;margin:6px 0;
}
.hero-date{
  font-family:'Cinzel',serif;font-size:12px;
  letter-spacing:4px;color:var(--gold-dk);
  margin-top:22px;
}
.hero-tagline{
  font-size:clamp(15px,2vw,17px);font-style:italic;
  color:var(--ink-70);          /* was ink-50 */
  margin-top:26px;line-height:1.75;font-weight:300;
}
.hero-scroll{
  margin-top:40px;display:flex;flex-direction:column;align-items:center;gap:10px;
}
.hero-scroll span{
  font-family:'Cinzel',serif;font-size:9px;letter-spacing:3px;
  color:var(--ink-50);          /* was ink-30 */
}
.hero-scroll-line{
  width:1px;height:34px;background:var(--gold);opacity:.55;
  animation:pulse-down 2s ease infinite;
}

/* =====================================================
   SECTION HEADER
===================================================== */
.sec-hdr{text-align:center;margin-bottom:56px}
.sec-hdr-eye{
  font-family:'Cinzel',serif;font-size:10px;letter-spacing:4px;
  text-transform:uppercase;display:block;margin-bottom:12px;
  color:var(--gold);
}
.sec-hdr-title{
  font-family:'Cormorant Infant',serif;
  font-size:clamp(28px,5vw,44px);font-weight:300;font-style:italic;
  margin-bottom:16px;color:var(--ink);
}
.sec-hdr-orn{color:var(--gold);font-size:11px;letter-spacing:6px}

.sec-hdr.light .sec-hdr-eye  {color:#d4aa72}
.sec-hdr.light .sec-hdr-title{color:#fff}
.sec-hdr.light .orn-rule::before,
.sec-hdr.light .orn-rule::after{background:linear-gradient(90deg,transparent,rgba(212,170,114,0.45),transparent)}

/* =====================================================
   COUNTDOWN
===================================================== */
#countdown{
  background:#16100a;
  padding:80px 20px;text-align:center;
  position:relative;overflow:hidden;
}
#countdown::before{
  content:'';position:absolute;inset:0;
  background:radial-gradient(ellipse 55% 55% at 50% 50%,rgba(157,111,58,.1),transparent);
  pointer-events:none;
}

.flip-row{
  display:flex;align-items:flex-start;justify-content:center;
  gap:clamp(10px,3vw,36px);flex-wrap:wrap;
}
.flip-unit{display:flex;flex-direction:column;align-items:center;gap:12px}
.flip-card{
  width:clamp(72px,12vw,104px);height:clamp(84px,14vw,120px);
  position:relative;perspective:900px;
}
.flip-tile{
  width:100%;height:100%;
  background:#0c0703;border:1px solid rgba(157,111,58,.22);
  border-radius:6px;display:flex;align-items:center;justify-content:center;
  box-shadow:0 4px 20px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.04);
}
.flip-tile span,.flip-anim span{
  font-family:'Cinzel',serif;
  font-size:clamp(36px,8vw,66px);
  font-weight:600;color:var(--gold-lt);  /* bright gold on dark — readable */
  letter-spacing:-2px;line-height:1;
}
.flip-anim{
  position:absolute;inset:0;
  background:#130a04;border:1px solid rgba(157,111,58,.22);border-radius:6px;
  display:flex;align-items:center;justify-content:center;
  transform-origin:center;backface-visibility:hidden;
  z-index:2;pointer-events:none;
}
.flip-anim.go{animation:tileFlip .44s cubic-bezier(.55,0,.45,1) forwards}
@keyframes tileFlip{
  0%  {transform:rotateX(0deg);opacity:1}
  48% {transform:rotateX(-88deg);opacity:.4}
  100%{transform:rotateX(-90deg);opacity:0}
}
.flip-label{
  font-family:'Cinzel',serif;font-size:9.5px;letter-spacing:3px;
  text-transform:uppercase;
  color:rgba(212,170,114,.55);  /* was .4 — more visible */
}
.flip-sep{
  font-family:'Cinzel',serif;font-size:clamp(28px,5vw,48px);
  color:var(--gold-lt);opacity:.35;padding-top:clamp(16px,2.5vw,22px);
}

/* =====================================================
   COUPLE
===================================================== */
#couple{background:var(--parch);padding:88px 20px}

.couple-wrap{
  max-width:680px;margin:0 auto;
  display:grid;grid-template-columns:1fr auto 1fr;
  align-items:center;gap:0;
}
.couple-person{
  display:flex;flex-direction:column;align-items:center;
  text-align:center;padding:44px 28px;
  background:linear-gradient(160deg,#fffdf8 0%,var(--parch) 100%);
}
.couple-person:first-child{border-right:1px solid var(--rule)}
.couple-person:last-child {border-left:1px solid var(--rule)}

.couple-mono{
  width:86px;height:86px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;
  font-family:'Cormorant Infant',serif;font-size:46px;
  font-style:italic;font-weight:300;
  margin-bottom:20px;
  border:1px solid var(--rule);
  background:var(--parch-md);
  color:var(--gold-dk);
}
.couple-name{
  font-family:'Cormorant Infant',serif;
  font-size:34px;font-style:italic;font-weight:300;
  color:var(--ink);line-height:1.1;margin-bottom:7px;
}
.couple-role{
  font-family:'Cinzel',serif;font-size:9px;
  letter-spacing:3px;text-transform:uppercase;
  color:var(--gold);margin-bottom:0;  /* no family text below, so no margin-bottom gap needed */
}
.couple-hr{width:28px;height:1px;background:var(--gold);opacity:.3;margin:16px auto 0}

.couple-center{
  display:flex;flex-direction:column;align-items:center;
  padding:0 10px;gap:10px;
}
.couple-center-line,.couple-center-line-b{
  width:1px;height:44px;
}
.couple-center-line  {background:linear-gradient(to bottom,transparent,var(--rule))}
.couple-center-line-b{background:linear-gradient(to top,transparent,var(--rule))}
.couple-amp{
  font-family:'Cormorant Infant',serif;
  font-size:36px;font-style:italic;font-weight:300;
  color:var(--gold);line-height:1;
}

@media(max-width:580px){
  .couple-wrap{grid-template-columns:1fr;grid-template-rows:auto auto auto}
  .couple-person:first-child{border-right:none;border-bottom:1px solid var(--rule)}
  .couple-person:last-child {border-left:none;border-top:1px solid var(--rule)}
  .couple-center{flex-direction:row;padding:8px 0}
  .couple-center-line,.couple-center-line-b{
    width:44px;height:1px;
    background:linear-gradient(to right,transparent,var(--rule));
  }
  .couple-center-line-b{background:linear-gradient(to left,transparent,var(--rule))}
}

@media(max-width:580px){
  .couple-center{
    flex-direction: row;
    padding: 8px 0;
    justify-content: center;   /* ← centres the whole row */
    align-items: center;
    width: 100%;               /* ← takes full width of the grid cell */
  }
  .couple-center-line,
  .couple-center-line-b{
    flex: 1;                   /* ← each line stretches equally on either side */
    height: 1px;
  }
  .couple-amp {
    flex-shrink: 0;            /* ← amp stays its natural size */
    text-align: center;
  }
}

/* =====================================================
   EVENTS — card grid
===================================================== */
#events{
  background:var(--parch-dk);
  padding:80px 20px;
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
  display:flex;flex-direction:column;
  gap:20px;
}

.event-card{
  background:var(--parch);
  border:1px solid var(--rule);
  border-radius:2px;
  padding:32px 28px 28px;
  display:flex;flex-direction:column;gap:0;
  position:relative;
  overflow:hidden;
  transition:box-shadow .3s,transform .3s;
}
.event-card:hover{
  box-shadow:0 8px 32px rgba(26,16,6,.1);
  transform:translateY(-3px);
}

/* top accent bar coloured per event */
.event-card::before{
  content:'';position:absolute;top:0;left:0;right:0;height:3px;
}
.event-card[data-ev="0"]::before{background:var(--ev1)}
.event-card[data-ev="1"]::before{background:var(--ev2)}
.event-card[data-ev="2"]::before{background:var(--ev3)}
.event-card[data-ev="3"]::before{background:var(--ev4)}

.event-icon{
  width:40px;height:40px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;
  font-size:18px;margin-bottom:18px;
  border:1px solid var(--rule);background:var(--parch-md);
}
.event-num{
  font-family:'Cinzel',serif;font-size:10px;letter-spacing:2px;
  color:var(--gold);margin-bottom:10px;
  display:none
}
.event-name{
  font-family:'Cormorant Infant',serif;
  font-size:21px;font-style:italic;font-weight:400;
  color:var(--ink);margin-bottom:10px;line-height:1.25;
}
.event-date{
  font-family:'Cinzel',serif;font-size:9.5px;letter-spacing:1.5px;
  color:var(--ink-70);          /* was gold-dk — now solid enough */
  margin-bottom:8px;line-height:1.5;
}
.event-venue{
  font-size:13px;color:var(--ink-70);
  font-style:italic;margin-bottom:12px;line-height:1.5;
}
.event-desc{
  font-size:13.5px;color:var(--ink-70);
  line-height:1.75;font-style:italic;margin-top:auto;
  border-top:1px solid var(--rule);padding-top:12px;margin-top:12px;
}

/* =====================================================
   LOCATION
===================================================== */
#location{background:var(--parch);padding:80px 20px}

.loc-card{
  max-width:820px;margin:0 auto;
  display:flex;flex-wrap:wrap;gap:0;
  border:1px solid var(--rule);overflow:hidden;
  margin-bottom: 100px
}
.loc-details{
  flex:1 1 260px;padding:44px 40px;
  background:linear-gradient(160deg,#fffcf5,var(--parch-md));
  display:flex;flex-direction:column;gap:16px;justify-content:center;
  border-right:1px solid var(--rule);
}
.loc-venue-name{
  font-family:'Cormorant Infant',serif;
  font-size:24px;font-style:italic;
  color:var(--ink);line-height:1.2;
}
.loc-address{
  font-size:14px;color:var(--ink-70);  /* was ink-50 */
  line-height:1.85;font-style:italic;
}
.loc-map{flex:1 1 340px;min-height:300px;background:var(--parch-md)}
.loc-map iframe{display:block;width:100%;height:100%;min-height:300px;border:none}

.loc-btn{
  display:inline-block;
  font-family:'Cinzel',serif;font-size:10px;letter-spacing:3px;
  text-transform:uppercase;text-decoration:none;
  padding:11px 24px;border:1px solid var(--gold-dk);
  color:var(--gold-dk);background:transparent;cursor:pointer;
  transition:background .25s,color .25s;width:fit-content;
}
.loc-btn:hover{background:var(--gold-dk);color:#fff}

/* =====================================================
   FOOTER
===================================================== */
footer{
  background:#16100a;padding:48px 20px;text-align:center;
  border-top:1px solid rgba(157,111,58,.2);
}
.footer-names{
  font-family:'Cormorant Infant',serif;
  font-size:28px;font-style:italic;font-weight:300;
  color:var(--gold-lt);margin-bottom:12px;
}
.footer-sub{
  font-family:'Cinzel',serif;font-size:9.5px;
  letter-spacing:3px;text-transform:uppercase;
  color:rgba(212,170,114,.45);  /* was .35 */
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
      {
        threshold: 0.06,
        rootMargin: "0px 0px -40px 0px", // trigger 40px before bottom of viewport
      },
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
   PETAL CANVAS
============================================================= */
function PetalCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const petals = useRef<Petal[]>([]);

  const init = useCallback((w: number, h: number) => {
    petals.current = Array.from(
      { length: 36 },
      (): Petal => ({
        x: Math.random() * w,
        y: Math.random() * h - h,
        r: Math.random() * 5 + 3,
        vx: (Math.random() - 0.5) * 0.5,
        vy: Math.random() * 1 + 0.4,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 1.5,
        color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
        opacity: Math.random() * 0.35 + 0.15,
        a: Math.random() * Math.PI * 2,
        va: Math.random() * 0.015 + 0.004,
      }),
    );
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
      petals.current.forEach((p) => {
        p.a += p.va;
        p.x += p.vx + Math.sin(p.a) * 0.4;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > h + 16) {
          p.y = -16;
          p.x = Math.random() * w;
        }
        if (p.x < -16) p.x = w + 8;
        if (p.x > w + 16) p.x = -8;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 1.7, 0, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.restore();
      });
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, [init]);

  return <canvas ref={canvasRef} id="petal-canvas" />;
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
      <PetalCanvas />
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
            <div className="orn-rule" style={{ marginTop: 24 }}>
              <span
                style={{ color: "var(--gold)", fontSize: 11, letterSpacing: 4 }}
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
          <span>Scroll</span>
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
      { threshold: 0.1 },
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
      {/* <div className="event-num">0{index + 1}</div> */}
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
function Location() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.classList.add("in");
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section id="location">
      <SectionHeader eyebrow="Find Us" title="Venue & Location" />
      <div ref={ref} className="reveal loc-card">
        <div className="loc-details">
          <div className="loc-venue-name">Vaishnavi Convention Hall</div>
          <div className="loc-address">
            Near Maharshi School
            <br />
            Visveshwara Nagar, Mysuru
            <br />
            Karnataka — 570 008
          </div>
          <a
            className="loc-btn"
            href="https://maps.google.com/?q=Vaishnavi+Convention+Hall+Mysuru"
            target="_blank"
            rel="noreferrer"
          >
            Open in Maps ↗
          </a>
        </div>
        <div className="loc-map">
          <iframe
            title="Vaishnavi Convention Hall Mysuru"
            src="https://www.google.com/maps?q=Vaishnavi+Convention+Hall+Mysuru&output=embed"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      <div ref={ref} className="reveal loc-card">
        <div className="loc-details">
          <div className="loc-venue-name">Keerthi krishna Convention Hall</div>
          <div className="loc-address">
            Kote
            <br />
            Chikkmagaluru
            <br />
            Karnataka — 577 101
          </div>
          <a
            className="loc-btn"
            href="https://maps.google.com/?q=keerthi+krishna+Convention+Hall+chikkmagaluru"
            target="_blank"
            rel="noreferrer"
          >
            Open in Maps ↗
          </a>
        </div>
        <div className="loc-map">
          <iframe
            title="Vaishnavi Convention Hall Mysuru"
            src="https://www.google.com/maps?q==keerthi+krishna+Convention+Hall+Chikkmagaluru&output=embed"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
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
   HELPERS (kept to avoid unused-variable error)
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
