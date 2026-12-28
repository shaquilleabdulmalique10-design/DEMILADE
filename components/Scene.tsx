"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, OrbitControls, Sparkles, Stars } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { makeCast } from "@/lib/cast";

type V = [number, number, number];
export type Pick = (i: number) => void;
type P = { world: number; intro: boolean; still: boolean; low: boolean; open: number; blown: boolean; explore: boolean; pick: Pick };

function M({ p, c, g, glow = 0, r, s }: { p?: V; c: string; g: ReactNode; glow?: number; r?: V; s?: number | V }) {
  return <mesh position={p} rotation={r} scale={s} castShadow receiveShadow>{g}<meshStandardMaterial color={c} emissive={c} emissiveIntensity={glow} roughness={0.6} /></mesh>;
}
const Ball = (a: number) => <sphereGeometry args={[a, 20, 20]} />;
const Cyl = (a: number, b: number, h: number) => <cylinderGeometry args={[a, b, h, 24]} />;
const Cone = (a: number, h: number) => <coneGeometry args={[a, h, 24]} />;
const Box = (x: number, y: number, z: number) => <boxGeometry args={[x, y, z]} />;

function Hit({ on, children, p }: { on: () => void; children: ReactNode; p: V }) {
  const [h, set] = useState(false);
  return <group position={p} scale={h ? 1.18 : 1} onClick={e => { e.stopPropagation(); on(); }}
    onPointerOver={() => { set(true); document.body.style.cursor = "pointer"; }}
    onPointerOut={() => { set(false); document.body.style.cursor = "auto"; }}>{children}</group>;
}
function Spin({ children, speed = 0.3, still }: { children: ReactNode; speed?: number; still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (!still && ref.current) ref.current.rotation.y += d * speed; });
  return <group ref={ref}>{children}</group>;
}
function Island({ c }: { c: string }) {
  return <><M p={[0,-1.3,0]} c={c} g={Cyl(6,5.2,.6)} /><M p={[0,-3.6,0]} r={[Math.PI,0,0]} c="#6b4a5e" g={Cone(5.2,4)} />
    {[[-11,1,-8],[12,3,-12],[9,-3,-4]].map((p,i) => <Float key={i}><group position={p as V}><M c={c} g={Cyl(1.6,1.4,.4)} /><M p={[0,-1,0]} r={[Math.PI,0,0]} c="#6b4a5e" g={Cone(1.4,1.6)} /></group></Float>)}
    {[[-9,-4,0],[8,-5,2],[0,-7,-6]].map((p,i) => <group key={i} position={p as V}>{[0,1.4,2.8].map(x => <M key={x} p={[x,x===1.4?.4:0,0]} c="#dfe4ff" glow={.25} g={Ball(1.1)} s={[1,.6,1]} />)}</group>)}</>;
}
const Tree = ({ p, c }: { p: V; c: string }) => <group position={p}><M p={[0,.5,0]} c="#7b5138" g={Cyl(.12,.22,1.4)} /><M p={[0,1.5,0]} c={c} glow={.5} g={Ball(.7)} /><M p={[.4,1.2,.2]} c={c} glow={.5} g={Ball(.45)} /></group>;

function Flyers({ still }: { still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (still || !ref.current) return;
    ref.current.children.forEach((b, i) => {
      const t = clock.elapsedTime * .4 + i * 1.1;
      b.position.set(Math.cos(t) * (4 + i % 3), 1.5 + Math.sin(t * 2) + i % 2, Math.sin(t) * (4 + i % 3));
      b.rotation.y = -t;
      b.children.forEach((w, j) => (w.rotation.z = Math.sin(clock.elapsedTime * 9) * (j ? -.7 : .7)));
    });
  });
  return <group ref={ref}>{Array.from({ length: 7 }, (_, i) => <group key={i}>{[-1,1].map(s => <group key={s}><M p={[s*.2,0,0]} c={i%2?"#ffb3d1":"#ffe08a"} glow={.6} g={Box(.4,.03,.22)} /></group>)}</group>)}</group>;
}
const heart = (() => { const s = new THREE.Shape(); s.moveTo(0,-.5); s.bezierCurveTo(-1,.1,-.5,.8,0,.3); s.bezierCurveTo(.5,.8,1,.1,0,-.5); return s; })();

function World({ world, still, open, blown, pick }: P) {
  if (world === 0) return <><Island c="#62b58f" />
    <Hit p={[0,1,0]} on={() => pick(0)}><Spin still={still}><M c="#ffe3a1" glow={.9} g={<octahedronGeometry args={[1.2]} />} s={[1,1.6,1]} /></Spin></Hit>
    <M p={[0,-.7,0]} c="#e9dcc7" g={Cyl(1,1.5,.8)} />
    {[[-4,-1,1],[-3,-1,-3],[4,-1,-1],[3,-1,3]].map((p,i) => <Tree key={i} p={p as V} c={i%2?"#8ff0d0":"#ffc4e1"} />)}
    <M p={[-5.3,-3.6,1.5]} c="#9fe8ff" glow={.7} g={Box(1,4.5,.1)} /><group position={[-5.3,-4,1.7]}><Sparkles count={80} scale={[1.2,5,.5]} size={5} speed={still?0:3} color="#d8f8ff" /></group>
    <Flyers still={still} /></>;
  if (world === 1) return <><Island c="#4fae9a" />{[-4,0,4].map(x => <Tree key={x} p={[x,-1,-3]} c="#ffd27a" />)}
    {Array.from({length:9},(_,i) => <M key={i} p={[Math.sin(i*.8),-.95,4-i*.8]} c="#fff0b8" glow={.8} g={Cyl(.28,.28,.08)} />)}
    {Array.from({length:6},(_,i) => <Float key={i} speed={still?0:2}><Hit p={[(i-2.5)*1.7,1+(i%2)*1.5,Math.abs(i-2.5)*-.5]} on={() => pick(i)}><M c="#ffd27a" glow={.3} g={Box(1.25,1.55,.1)} /><M p={[0,0,.07]} c={["#ff9bb3","#9bd4ff","#b8f29b","#d3a8ff","#ffc48a","#8af0e2"][i]} glow={.4} g={Box(1,1.3,.02)} /></Hit></Float>)}</>;
  if (world === 2) return <><Island c="#8cbf6a" />
    <group position={[0,-1,-2]}><M p={[0,1.2,0]} c="#ffe9d6" g={Box(3.6,2.4,1.6)} />{[[-2.2,3],[2.2,3],[0,4.6]].map(([x,h]) => <group key={x} position={[x,0,0]}><M p={[0,h/2,0]} c="#fff1e2" g={Cyl(.6,.7,h)} /><M p={[0,h+.7,0]} c="#e8618c" g={Cone(.85,1.5)} /></group>)}<M p={[0,.6,.82]} c="#ffd27a" glow={1} g={Box(.8,1.2,.05)} /></group>
    <group position={[0,-.8,2.5]}><M c="#e9dcc7" g={Cyl(1.3,1.5,.4)} /><M p={[0,.25,0]} c="#8fdcff" glow={.5} g={Cyl(1.1,1.1,.1)} /><group position={[0,1,0]}><Sparkles count={70} scale={[1,2,1]} size={4} speed={still?0:2} color="#d8f8ff" /></group></group>
    {[-4,4,-3].map((x,i) => <Float key={x} speed={still?0:3}><Hit p={[x,1.5+i*.4,i===2?3:1]} on={() => pick(i)}><mesh><extrudeGeometry args={[heart,{depth:.25,bevelSize:.08,bevelThickness:.08}]} /><meshStandardMaterial color="#ff5f8f" emissive="#ff5f8f" emissiveIntensity={.5} /></mesh></Hit></Float>)}
    <Sparkles count={60} scale={[12,6,8]} size={6} color="#ff9fc0" /></>;
  if (world === 3) { const stars: V[] = [[-6,4,-4],[-4,6,-5],[-1,5,-4],[1,6.5,-5],[4,5,-4],[6,6,-5]];
    return <><Island c="#6673b8" /><M p={[0,-.2,-1]} c="#e8e4ff" g={Cyl(2,2.2,1.8)} /><M p={[0,.7,-1]} c="#8d86d6" g={<sphereGeometry args={[2,32,16,0,Math.PI*2,0,Math.PI/2]} />} /><M p={[.8,2.4,0]} r={[.9,0,-.4]} c="#ffd27a" g={Cyl(.3,.5,2.8)} />
    <line><bufferGeometry onUpdate={g => g.setFromPoints(stars.map(s => new THREE.Vector3(...s)))} /><lineBasicMaterial color="#aab4ff" /></line>
    {stars.map((s,i) => <Hit key={i} p={s} on={() => pick(i%4)}><M c="#fff6c2" glow={1.5} g={Ball(.18)} /></Hit>)}
    <Spin still={still} speed={.15}>{["#ff9d76","#7fd6ff","#c99bff","#9df0b0"].map((c,i) => <Hit key={c} p={[Math.cos(i*1.57)*5,1+i*.5,Math.sin(i*1.57)*5]} on={() => pick(i)}><M c={c} glow={.35} g={Ball(.7)} />{i%2===0 && <M r={[1.3,0,0]} c="#ffe3a1" glow={.4} g={<torusGeometry args={[1.1,.07,8,48]} />} />}</Hit>)}</Spin></>; }
  if (world === 4) return <><Island c="#7c62a8" />{Array.from({length:8},(_,i) => <M key={i} p={[Math.cos(i*.785)*5,.8,Math.sin(i*.785)*5-1]} c="#cbb8ee" g={Cyl(.2,.3,4)} />)}
    {[-3,-1,1,3].map((x,i) => <Hit key={x} p={[x*1.2,0,1]} on={() => pick(i)}><M c="#8ff0ff" glow={open===i?1.4:.5} g={<capsuleGeometry args={[.55,.8,8,20]} />} /><M p={[0,open===i?1.9:.95,0]} c="#ffd27a" g={Cyl(.6,.6,.25)} /><M p={[0,-.95,0]} c="#ffd27a" g={Cyl(.6,.8,.3)} />{open===i && <Sparkles count={50} scale={3} size={6} color="#fff0b8" />}</Hit>)}</>;
  return <><Island c="#b0699a" /><Hit p={[0,0,0]} on={() => pick(0)}>{[[2.4,-.5,"#ffd9e4"],[1.7,.5,"#fff0c9"],[1.1,1.4,"#cdeaff"]].map(([r,y,c]) => <group key={String(y)} position={[0,+y,0]}><M c={String(c)} g={Cyl(+r,+r,.95)} /><M p={[0,.48,0]} r={[Math.PI/2,0,0]} c="#ff7ba6" g={<torusGeometry args={[+r,.1,8,48]} />} /></group>)}
    <M p={[0,2.3,0]} c="#7fb4ff" g={Cyl(.09,.09,.8)} />{!blown && <><M p={[0,2.9,0]} c="#ffb52e" glow={2} g={Ball(.16)} s={[1,1.6,1]} /><pointLight position={[0,3,0]} color="#ffb52e" intensity={15} /></>}</Hit>
    <Sparkles count={blown?350:80} scale={[14,9,8]} size={blown?9:4} speed={still?0:blown?2:.5} color="#ffe08a" /><Flyers still={still} /></>;
}
function Cast({ world, still }: P) {
  const cast = useMemo(() => makeCast(THREE, world), [world]);
  useEffect(() => () => cast.dispose(), [cast]);
  useFrame(({ camera }, d) => cast.update(d, camera, still));
  return <primitive object={cast.group} onClick={(e: any) => { e.stopPropagation(); cast.click(e.object); }} />;
}
function Camera({ world, intro, still }: P) {
  const { size } = useThree(); const last = useRef(-1);
  useFrame(({ camera, pointer }, d) => {
    const z = size.width < size.height ? 24 : 15;
    if (last.current !== world) { if (!still) camera.position.set(6, 8, z + 18); last.current = world; }
    const goal = new THREE.Vector3(still ? 0 : pointer.x * 1.5, intro ? 7 : 3.5, intro ? z + 9 : z);
    if (still) camera.position.copy(goal); else camera.position.lerp(goal, 1 - Math.exp(-d * (intro ? .35 : 1.6)));
    camera.lookAt(0, 1, 0);
  });
  return null;
}
export default function Scene(props: P & { sky: string }) {
  const low = useMemo(() => props.low, [props.low]);
  return <Canvas shadows={!low} dpr={low ? 1 : [1, 1.75]} camera={{ position: [0, 12, 60], fov: 48 }} frameloop="always">
    <color attach="background" args={[props.sky]} /><fog attach="fog" args={[props.sky, 25, 65]} />
    <hemisphereLight args={["#dfe6ff", "#4a2d55", 1.3]} /><directionalLight position={[6,10,7]} intensity={2} color="#ffe2b8" castShadow={!low} />
    <Stars radius={90} count={low ? 800 : 3000} factor={4} fade speed={props.still ? 0 : 1} />
    {props.explore ? <OrbitControls target={[0,1,0]} enablePan={false} minDistance={7} maxDistance={32} maxPolarAngle={1.5} /> : <Camera {...props} />}<Cast {...props} /><World key={props.world} {...props} />
  </Canvas>;
}
