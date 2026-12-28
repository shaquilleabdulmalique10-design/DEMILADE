"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import Experience from "@/components/Experience";

const Story = dynamic(() => import("@/components/Story"), { ssr: false, loading: () => <p className="p-8">Loading the birthday story…</p> });
const colours = ["#ff6f91", "#ffd35c", "#6fd3ff", "#c99bff", "#9df0b0"];

export default function Page() {
  const [view, setView] = useState<"start" | "story" | "islands">("start");
  if (view === "story") return <Story name="Demilade" exit={() => setView("start")} />;
  if (view === "islands") return <><Experience /><button className="btn" style={{ position: "fixed", left: 12, top: "calc(env(safe-area-inset-top, 0px) + 12px)", zIndex: 50 }} onClick={() => setView("start")}>← Back</button></>;
  return <main className="hero">
    {Array.from({ length: 8 }, (_, i) => <b key={i} style={{ left: `${i * 13 + 2}%`, background: colours[i % 5], animationDelay: `-${(i * 2.3) % 9}s` }} />)}
    {Array.from({ length: 24 }, (_, i) => <u key={i} style={{ left: `${i * 4.3}%`, background: colours[(i + 2) % 5], animationDelay: `-${(i * 1.7) % 6}s` }} />)}
    <h1>Demilade is ONE!</h1>
    <p>A birthday adventure is waiting.</p>
    <span className="story-wrap"><button className="story-btn" onClick={() => { if (matchMedia("(pointer: coarse)").matches) { document.documentElement.requestFullscreen?.().then(() => (screen.orientation as any)?.lock?.("landscape")).catch(() => {}); } setView("story"); }}>🎁 Start the birthday story</button><i>✦</i><i>✦</i><i>✦</i></span>
    <button className="btn relative mt-6" onClick={() => setView("islands")}>Visit the floating islands</button>
  </main>;
}
