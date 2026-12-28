"use client";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { capsules, child, memories, messages, wishes, worlds, type Memory } from "@/data/content";

const Story = dynamic(() => import("./Story"), { ssr: false });
const Scene = dynamic(() => import("./Scene"), { ssr: false, loading: () => <p className="p-8">Building your world…</p> });

function useMusic() {
  const [on, set] = useState(false); const ref = useRef<{ c: AudioContext; t: number } | null>(null);
  const stop = () => { if (ref.current) { clearInterval(ref.current.t); ref.current.c.close(); ref.current = null; } };
  useEffect(() => stop, []);
  const toggle = () => {
    if (ref.current) { stop(); set(false); return; }
    const c = new AudioContext(); let n = 0;
    const chords = [[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]];
    const note = (f: number, at: number, len: number, vol: number) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + len / 3); g.gain.linearRampToValueAtTime(0, at + len);
      o.connect(g).connect(c.destination); o.start(at); o.stop(at + len);
    };
    const play = () => { const ch = chords[n++ % 4], t = c.currentTime; ch.forEach(f => note(f, t, 4.2, .045)); [0,1,2,1].forEach((i, k) => note(ch[i] * 2, t + k, 1.4, .03)); };
    play(); ref.current = { c, t: window.setInterval(play, 4000) }; set(true);
  };
  return { on, toggle };
}
function Photo({ m }: { m: Memory }) {
  return <div className="frame">{m.src ? <img src={m.src} alt={m.caption} loading="lazy" className="h-full w-full object-cover" /> : <span className="p-3 text-sm">Photo placeholder<br />{m.group}</span>}</div>;
}
type Modal = { kind: "memory" | "message" | "wish" | "capsule" | "story"; i: number } | null;

export default function Experience() {
  const [entered, setEntered] = useState(false), [world, setWorld] = useState(0), [modal, setModal] = useState<Modal>(null);
  const [list, setList] = useState(false), [blown, setBlown] = useState(false), [flat, setFlat] = useState(false), [low, setLow] = useState(true);
  const [explore, setExplore] = useState(false);
  const [story, setStory] = useState(false);
  const still = !!useReducedMotion(); const music = useMusic();
  useEffect(() => {
    setLow(window.innerWidth < 800 || (navigator.hardwareConcurrency || 4) <= 4);
    const c = document.createElement("canvas"); if (!c.getContext("webgl2")) setFlat(true);
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setModal(null); setList(false); }
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (step) setModal(m => m?.kind === "memory" ? { ...m, i: (m.i + step + memories.length) % memories.length } : m);
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, []);
  const go = (i: number) => { setWorld(i); setModal(null); setList(false); setBlown(false); };
  const kind = (["story","memory","message","wish","capsule"] as const)[world];
  const pick = (i: number) => { if (!entered) return; if (world === 5) setBlown(b => !b); else setModal({ kind, i }); };
  const w = worlds[world];
  const items = [["Read the story"], memories.map(m => m.group), messages.map(m => m.from), wishes.map((_, i) => `Wish ${i+1}`), capsules.map(c => `Age ${c.age}`), [blown ? "Light the candle" : "Blow out the candle"]][world];

  if (story) return <Story name={child.name} exit={() => setStory(false)} />;

  return <MotionConfig reducedMotion="user"><main className="fixed inset-0">
    <div className="absolute inset-0" style={flat ? { background: `radial-gradient(circle at 50% 70%, #ffd27a55, ${w.sky} 55%, #0d1238)` } : undefined}>
      {!flat && <Scene world={world} intro={!entered} still={still} low={low} sky={w.sky} open={modal?.kind === "capsule" ? modal.i : -1} blown={blown} explore={explore && entered} pick={pick} />}
    </div>
    <motion.div key={world} initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1.2 }} className="pointer-events-none absolute inset-0 bg-[#0d1238]" />
    <div className="absolute right-3 top-3 z-20 flex gap-2 text-sm">
      <button className="btn" onClick={music.toggle} aria-pressed={music.on}>{music.on ? "Sound on" : "Sound off"}</button>
      {entered && !flat && <button className="btn" aria-pressed={explore} onClick={() => setExplore(!explore)}>{explore ? "Stop exploring" : "Explore"}</button>}
      <button className="btn" onClick={() => setFlat(!flat)}>{flat ? "Use 3D" : "Use 2D"}</button>
    </div>

    {!entered && ["#ff6f91","#ffd35c","#6fd3ff","#c99bff","#9df0b0","#ff9a4d"].map((c, i) => <motion.span key={c} aria-hidden className="pointer-events-none absolute z-10 h-16 w-12 rounded-full" style={{ background: c, left: `${i < 3 ? 2 + i * 7 : 46 + i * 9}%` }} initial={{ top: "110%" }} animate={{ top: ["110%", "-15%"] }} transition={{ duration: 9 + i, repeat: Infinity, delay: i * .8, ease: "linear" }} />)}
    {!entered ? <motion.section initial={{ backgroundColor: "#03041a" }} animate={{ backgroundColor: "#03041a00" }} transition={{ delay: 1, duration: 4 }} className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: still ? 0 : 3, duration: 2 }} className="flex flex-col items-center gap-4 [text-shadow:0_2px_16px_#000]">
        <h1 className="text-5xl md:text-8xl">Project One</h1><p className="text-xl">The beginning of everything.</p>
        <h2 className="mt-4 text-2xl md:text-4xl">Happy first birthday, {child.name}!</h2>
        <p className="leading-relaxed">One year of laughter.<br />One year of love.<br />One year of beautiful memories.<br />And a lifetime of adventures waiting ahead.</p>
        <button className="btn text-lg" onClick={() => { setEntered(true); if (!music.on) music.toggle(); }}>Enter the world</button>
        <span className="story-wrap"><button className="story-btn" onClick={() => { if (music.on) music.toggle(); setStory(true); }}>🎁 Play the birthday story</button><i>✦</i><i>✦</i><i>✦</i></span>
      </motion.div>
    </motion.section> : <>
      <header className="pointer-events-none absolute left-4 top-16 max-w-md [text-shadow:0_2px_12px_#000] md:top-6">
        <h1 className="text-3xl md:text-5xl">{w.name}</h1><p className="mt-2">{w.line}</p><p className="mt-1 text-sm opacity-80">{w.hint}</p>
      </header>
      {world === 5 && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 2 }} className="pointer-events-none absolute inset-x-4 bottom-40 text-center [text-shadow:0_2px_12px_#000]">
        <h2 className="text-2xl md:text-4xl">One year down.<br />A lifetime of beautiful moments ahead.</h2>
        {blown && <p className="mx-auto mt-3 max-w-xl">{child.name}, you turned ordinary days into our favourite ones. We love you, today and always. The beginning of everything. Project One.</p>}
      </motion.div>}
      <footer className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-3">
        <div className="flex max-w-full gap-2 overflow-x-auto text-sm">
          {items.map((t, i) => <button key={i} className="btn whitespace-nowrap" onClick={() => pick(i)}>{t}</button>)}
          {world === 1 && <button className="btn whitespace-nowrap" onClick={() => setList(true)}>Open gallery</button>}
          {world < 5 && <button className="btn on whitespace-nowrap" onClick={() => go(world + 1)}>Next world</button>}
        </div>
        <nav className="flex max-w-full gap-1 overflow-x-auto text-sm">{worlds.map((x, i) => <button key={x.name} aria-current={i === world} className={`btn whitespace-nowrap ${i === world ? "on" : ""}`} onClick={() => go(i)}>{x.name}</button>)}</nav>
      </footer>
    </>}

    {list && <div className="absolute inset-0 z-10 overflow-y-auto bg-[#0d1238f5] p-6 pt-16">
      <button className="btn" onClick={() => setList(false)}>Close gallery</button>
      {memories.map((m, i) => <motion.button key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} onClick={() => setModal({ kind: "memory", i })} className="mx-auto my-10 block w-full max-w-xs">
        <h2 className="mb-3 text-2xl">{m.group}</h2><Photo m={m} /><p className="mt-2">{m.caption}</p></motion.button>)}
    </div>}

    <AnimatePresence>{modal && <motion.div role="dialog" aria-modal="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-30 flex overflow-y-auto bg-[#080b28ee] p-6">
      <motion.div key={modal.kind + modal.i} initial={{ scale: .85, rotateX: 25 }} animate={{ scale: 1, rotateX: 0 }} className="m-auto w-full max-w-md text-center">
        {modal.kind === "memory" && <><Photo m={memories[modal.i]} /><h2 className="mt-3 text-3xl">{memories[modal.i].group}</h2><p>{memories[modal.i].caption}</p>{memories[modal.i].date && <p>{memories[modal.i].date}</p>}
          <button className="btn m-2" onClick={() => setModal({ kind: "memory", i: (modal.i + memories.length - 1) % memories.length })}>Previous</button><button className="btn m-2" onClick={() => setModal({ kind: "memory", i: (modal.i + 1) % memories.length })}>Next</button></>}
        {modal.kind === "message" && <><p className="text-2xl">{messages[modal.i].text}</p><p className="mt-4">{messages[modal.i].from}</p></>}
        {modal.kind === "wish" && <p className="text-3xl">{wishes[modal.i]}</p>}
        {modal.kind === "capsule" && <><h2 className="text-3xl">For your {capsules[modal.i].age}th birthday</h2><p className="mt-4 text-xl">{capsules[modal.i].text}</p></>}
        {modal.kind === "story" && <><h2 className="text-3xl">Then you arrived</h2><p className="mt-4 text-xl">And everything began again: the mornings, the songs, the reasons to smile. This first year is yours, {child.name}.</p></>}
        <button autoFocus className="btn mt-6" onClick={() => setModal(null)}>Close</button>
      </motion.div>
    </motion.div>}</AnimatePresence>
  </main></MotionConfig>;
}
