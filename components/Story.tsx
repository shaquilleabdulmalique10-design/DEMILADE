"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { makeCast } from "@/lib/cast";
import { startStory } from "@/lib/story";
import { makeDrive } from "@/lib/drive";
import { makeMusic } from "@/lib/music";
export default function Story({ name, exit }: { name: string; exit: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => startStory(THREE, makeCast, ref.current!, name, exit, makeDrive, makeMusic), []);
  return <div ref={ref} className="fixed inset-0" />;
}
