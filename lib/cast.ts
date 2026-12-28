// @ts-nocheck
export function makeCast(T, world) {
  const group = new T.Group(), actors = [], floats = [], cache = {};
  const mat = c => cache[c] ||= new T.MeshStandardMaterial({ color: c, roughness: .7 });
  const add = (p, g, c, x = 0, y = 0, z = 0) => { const m = new T.Mesh(g, mat(c)); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  const node = (p, x = 0, y = 0, z = 0) => { const n = new T.Group(); n.position.set(x, y, z); p.add(n); return n; };
  const ball = r => new T.SphereGeometry(r, 16, 12), cap = (r, l) => new T.CapsuleGeometry(r, l, 4, 10);

  function person({ x = 0, z = 0, size = 1, shirt = 0x4f8fe8, pants = 0x35406b, hair = 0x3a2418, skin = 0x9a6343, shin, shoe = 0x2a1c2c, sleeve, anim = "idle", face = 0, path, baby }) {
    const root = node(group, x, -1, z); root.scale.setScalar(size); root.rotation.y = face;
    const hips = node(root, 0, .75), torso = node(hips);
    add(torso, cap(.27, .35), shirt, 0, .42);
    const head = node(torso, 0, .95); if (baby) head.scale.setScalar(1.35);
    add(head, ball(.36), skin, 0, .2);
    add(head, new T.SphereGeometry(.38, 16, 8, 0, 7, 0, baby ? .7 : 1.25), hair, 0, .23, -.03).rotation.x = -.3;
    const eyes = [-.13, .13].map(e => { const m = add(head, ball(.062), 0xf6efe8, e, .24, .31); add(m, ball(.042), 0x241410, 0, 0, .033); add(m, ball(.012), 0xffffff, .014, .018, .075); add(head, new T.BoxGeometry(.11, .022, .03), 0x1f140f, e, .34, .34).rotation.z = -e * .6; return m; });
    add(head, ball(.048), skin, 0, .17, .35).scale.set(1.2, .9, .9); [-.355, .355].forEach(e => add(head, ball(.075), skin, e, .2, 0).scale.set(.5, 1, .8)); add(torso, cap(.1, .08), skin, 0, .88);
    
    const mouth = add(head, new T.TorusGeometry(.09, .022, 6, 14, Math.PI), 0x7a2f3a, 0, .1, .345); mouth.rotation.z = Math.PI;
    const limb = (p, px, py, r, len, c1, c2, end) => { const a = node(p, px, py); add(a, cap(r, len), c1, 0, -len / 2); const b = node(a, 0, -len); add(b, cap(r * .9, len), c2, 0, -len / 2); add(b, ball(r * 1.1), end, 0, -len); return [a, b]; };
    const arms = [-1, 1].map(s => limb(torso, s * .36, .68, .09, .28, sleeve ?? shirt, skin, skin));
    const legs = [-1, 1].map(s => limb(hips, s * .15, 0, .11, .34, pants, shin ?? pants, shoe));
    const a = { root, hips, torso, head, eyes, mouth, arms, legs, anim, path, seed: actors.length * 1.7, react: 0, n: 0 };
    root.traverse(o => (o.userData.actor = a)); actors.push(a); return a;
  }
  const ring = (p, n, rad, y, r, cols, depth = 1) => { for (let i = 0; i < n; i++) { const t = i / n * 6.283; add(p, ball(r), cols[i % cols.length], Math.sin(t) * rad, y, Math.cos(t) * rad * depth); } };
  const puff = (p, x, y, z, R) => { add(p, ball(R), 0x140e0c, x, y, z); for (let i = 0; i < 26; i++) { const v = 1 - i / 13, q = Math.sqrt(1 - v * v), t = i * 2.4; add(p, ball(R * .36), 0x1b1210, x + Math.cos(t) * q * R, y + v * R, z + Math.sin(t) * q * R); } };
  const family = skinTone => ({ skin: skinTone, hair: 0x140e0c });
  function baby(o) {
    const a = person({ size: .6, ...family(0x6e422c), shirt: 0xd9c6a3, pants: 0xf4f0e8, shin: 0x6e422c, shoe: 0xf2f2f2, baby: true, ...o });
    add(a.torso, new T.TorusGeometry(.13, .035, 6, 16), 0xf7f2e6, 0, .83, .03).rotation.x = 1.35; [.68, .56, .44].forEach(y => add(a.torso, ball(.022), 0x9b7b55, 0, y, .28));
    for (let i = 0; i < 18; i++) add(a.head, ball(.1), 0x140e0c, Math.cos(i * 2.4) * .2 * (i / 18 + .4), .53 - i * .006, Math.sin(i * 2.4) * .2 - .05);
    return own(a);
  }
  function mum(o) {
    if (o.shirt) return person({ pants: 0x6b3f7a, ...o });
    const a = person({ ...family(0x9c6240), shirt: 0x161c36, sleeve: 0x9c6240, pants: 0x161c36, shin: 0x9c6240, shoe: 0x101014, ...o });
    add(a.hips, new T.CylinderGeometry(.27, .31, .5, 20), 0x161c36, 0, -.12);
    for (let i = 0; i < 34; i++) { const t = i * 2.4, low = i % 2; add(low ? a.hips : a.torso, ball(.055), [0xf2c1b6, 0xf6e3d3, 0x6f8fc4][i % 3], Math.sin(t) * .28, low ? -.34 + (i % 9) * .055 : .15 + (i % 11) * .055, Math.cos(t) * .28).scale.set(1, 1, .5); }
    [-.34, .34].forEach(x => { puff(a.head, x * .9, .08, -.08, .2); add(a.head, new T.TorusGeometry(.07, .008, 6, 20), 0xdfe3ea, x * 1.12, .06, .08); }); puff(a.head, 0, .12, -.27, .27);
    return own(a);
  }
  function dad(o) {
    if (o.shirt) return person({ size: 1.12, ...o });
    const a = person({ size: 1.14, ...family(0x6a3f2b), shirt: 0xb3141c, sleeve: 0x9c1119, pants: 0x45454a, shoe: 0xf1ede4, ...o });
    for (let i = 0; i < 40; i++) { const t = .7 + (i % 10) * .54; add(a.torso, ball(.06), 0x17090b, Math.sin(t) * .25, .14 + (i % 7) * .1, Math.cos(t) * .25).scale.set(1, .7, .5); }
    add(a.torso, new T.TorusGeometry(.12, .012, 6, 24), 0xe8b93c, 0, .72, .2).rotation.x = .9;
    add(a.head, new T.SphereGeometry(.392, 20, 10, 0, 7, 0, 1.15), 0x101014, 0, .25, -.01); add(a.head, new T.BoxGeometry(.4, .035, .26), 0x101014, 0, .43, .4);
    add(a.head, new T.SphereGeometry(.368, 20, 10, -.2, 3.55, 2.05, .8), 0x120c0a, 0, .2, .004);
    return own(a);
  }
  function toni(o) {
    const s = 0x7a4830, a = person({ size: .82, ...family(s), shirt: 0xfaf6f2, sleeve: s, pants: 0xf5f3ef, shoe: 0xf3e7d8, ...o });
    add(a.hips, new T.CylinderGeometry(.27, .5, .55, 24), 0xff9b96, 0, -.14); [[.31, .05, 14], [.39, -.1, 17], [.47, -.25, 20], [.5, -.39, 22]].forEach(([r, y, n]) => ring(a.hips, n, r, y, .075, [0xff8f8c, 0xffb9b0, 0xffd8d0]));
    add(a.torso, new T.CylinderGeometry(.285, .285, .1, 24), 0xff8f95, 0, .2); [-.08, .08, 0].forEach(x => add(a.torso, ball(.06), 0xff7f89, x, .2, .29).scale.set(x ? 1.3 : .7, .9, .5));
    [-.4, .4].forEach(x => { puff(a.head, x, .46, -.06, .22); add(a.head, ball(.028), 0xe8b93c, x * .93, .11, .02); });
    add(a.head, new T.TorusGeometry(.3, .022, 6, 24, 2), 0xf2d479, 0, .28, .14).rotation.z = .57; for (let i = 0; i < 7; i++) { const t = .7 + i * .29; add(a.head, ball(.032), 0xfff0b8, Math.cos(t) * .31, .29 + Math.sin(t) * .31, .14); }
    return own(a);
  }
  const own = a => (a.root.traverse(o => (o.userData.actor = a)), a);
  const kid = o => person({ size: .75, shirt: 0x46b98a, ...o });
  function held(parent) {
    parent.holds = true; const b = baby({ anim: "sit" }); parent.torso.add(b.root);
    b.root.position.set(0, -.1, .38); b.root.rotation.y = .5; b.held = true; return b;
  }
  const walk = (r, speed, phase, cz = 0) => ({ r, speed, phase, cz });

  if (world === 0) { held(mum({ x: -2.6, z: 3, face: .5 })); dad({ x: -1.3, z: 3.2, face: -.5, anim: "talk" }); kid({ x: 2.6, z: 3, anim: "wave" }); mum({ shirt: 0x2f9e9a, path: walk(4.7, .12, 3) }); }
  if (world === 1) { held(mum({ x: -3, z: 3, face: .5, anim: "story" })); kid({ x: -1.7, z: 3.6, face: -1.8, anim: "sit" }); baby({ anim: "crawl", path: walk(1, .35, 0, 3.6) }); [0, 1.2].forEach(p => kid({ shirt: p ? 0xff9a4d : 0x7f6fe8, anim: "run", path: walk(4.6, .65, p) })); dad({ shirt: 0x4f8fe8, path: walk(5.2, .14, 4) }); }
  if (world === 2) { const d = dad({ anim: "walk", path: walk(4.6, .16, 1) }); held(d); mum({ anim: "walk", path: walk(4.6, .16, 1.28) }); kid({ anim: "walk", path: walk(4.6, .16, .75) }); baby({ x: 2.8, z: 3.8, anim: "wave" }); mum({ x: -3, z: 3.6, face: .7, anim: "talk" }); }
  if (world === 3) { dad({ x: -3.4, z: 2.6, face: -.4, anim: "point" }); kid({ x: -2.3, z: 3.2, anim: "point" }); held(mum({ x: 3, z: 2.8, face: -.4 })); baby({ x: .5, z: 4.4, anim: "sit" }); kid({ anim: "walk", path: walk(4.2, .25, 2) }); }
  if (world === 4) { held(mum({ x: -2.8, z: 3.4, face: .6, anim: "story" })); dad({ x: 2.8, z: 3.4, face: -.6, anim: "talk" }); add(group, new T.BoxGeometry(.6, .45, .05), 0xfff0c9, 2.45, .15, 3.95); person({ x: 3.8, z: 2.8, face: -.8, hair: 0xdddddd, shirt: 0x8d86d6, anim: "point" }); baby({ anim: "crawl", path: walk(.9, .3, 0, 4) }); }
  if (world === 5) {
    baby({ x: 0, z: 4.4, size: .85, anim: "clap" });
    [mum, dad, kid, kid, mum, dad].forEach((f, i) => { const extra = i > 1 ? { shirt: [0x8d86d6, 0x2f9e9a, 0xd9773f, 0x7aa84f][i - 2] } : {}; const s = i % 2 ? 1 : -1, r = Math.floor(i / 2); f({ ...extra, x: s * (2.2 + r * 1.1), z: 3.8 - r * 1.3, face: -s * .5, anim: ["dance", "clap", "cheer"][i % 3] }); });
    [0, 3.1].forEach(p => kid({ anim: "run", shirt: 0xff9a4d, path: walk(5.2, .55, p) }));
    actors.forEach(a => { const h = new T.Mesh(new T.ConeGeometry(.2, .42, 16), mat(0x58d0e8)); h.position.y = .72; h.userData.actor = a; a.head.add(h); });
  }
  [0xff6f91, 0xffd35c, 0x6fd3ff, 0xc99bff].forEach((c, i) => { const b = node(group, [-6, 6, -5, 5][i], 2 + (i % 2), i < 2 ? 1 : -3); add(b, ball(.45), c).scale.y = 1.25; add(b, cap(.012, 1.4), 0xffffff, 0, -1.3); floats.push(b); });

  let time = 0;
  function pose(n, t, s, i) {
    const w = Math.sin(t * (n === "run" ? 9 : 5) + (i ? Math.PI : 0));
    let p = { y: .75, lean: 0, ax: 0, az: s * .12, el: -.1, hx: 0, kn: 0 };
    if (n === "walk") p = { ...p, ax: -w * .5, hx: w * .55, kn: Math.max(0, -w) * .7 };
    if (n === "run") p = { ...p, lean: .22, ax: -w, el: -1.2, hx: w * .9, kn: .3 + Math.max(0, -w) };
    if (n === "crawl") p = { y: .4, lean: 1.4, ax: -1.4 + w * .35, az: s * .1, el: 0, hx: w * .35, kn: 1.57 };
    if (n === "sit" || n === "story") p = { ...p, y: .14, ax: -.5, el: -.7, hx: -1.5, kn: .25 };
    if (n === "story" || n === "talk") { if (i) { p.ax = -.8 + Math.sin(t * 2.3) * .35; p.el = -.9 + Math.sin(t * 3.1) * .4; p.az = s * .35; } }
    if (n === "wave" && i) p = { ...p, az: 2.5 + Math.sin(t * 8) * .3, el: -.3 };
    if (n === "point" && i) p = { ...p, ax: -2.2, el: 0 };
    if (n === "clap") p = { ...p, ax: -1.1, az: -s * (.15 + Math.abs(Math.sin(t * 7)) * .35), el: -.5 };
    if (n === "cheer") p = { ...p, y: .75 + Math.abs(Math.sin(t * 5)) * .2, az: s * (2.6 + Math.sin(t * 6) * .2) };
    if (n === "dance") p = { ...p, y: .68 + Math.abs(Math.sin(t * 4)) * .1, az: s * (1.2 + Math.sin(t * 4) * s * .8), el: -.9, kn: .25, hx: -.12 };
    if (n === "crouch") p = { ...p, y: .42, lean: .45, hx: -1.2, kn: 1.9, ax: -.4 };
    if (n === "jump") p = { ...p, az: s * 1.1, hx: -.5, kn: 1 };
    return p;
  }
  function update(dt, camera, still) {
    dt = Math.min(dt, .05); if (!still) time += dt;
    const k = 1 - Math.exp(-dt * 8), ease = (o, key, v) => (o[key] += (v - o[key]) * k);
    group.updateMatrixWorld();
    for (const a of actors) {
      if (a.path) a.root.visible = Math.hypot(a.root.position.x - camera.position.x, a.root.position.z - camera.position.z) < 60;
      if (!a.root.visible) continue;
      const t = time + a.seed, reacting = time < a.react;
      const name = reacting ? ["wave", "cheer", "clap"][a.n % 3] : a.path && a.anim === "idle" ? "walk" : a.anim;
      if (a.path && !reacting) {
        const { r, cz, cx = 0, speed } = a.path, next = a.path.phase + (still ? 0 : speed * dt), ahead = next + Math.sign(speed) * .6 / r;
        if (group.avoid?.(cx + Math.cos(ahead) * r, cz + Math.sin(ahead) * r, a)) a.path.speed = -speed; else a.path.phase = next;
        const phase = a.path.phase;
        a.root.position.x = cx + Math.cos(phase) * r; a.root.position.z = cz + Math.sin(phase) * r; a.root.rotation.y = a.path.speed < 0 ? Math.PI - phase : -phase;
      }
      a.arms.forEach(([u, l], i) => {
        const s = i ? 1 : -1, p = pose(name, t, s, i), [hip, knee] = a.legs[i];
        if (a.holds) Object.assign(p, { ax: -.75 + Math.sin(t * 2) * .08, az: -s * .15, el: -1.2 });
        ease(u.rotation, "x", p.ax); ease(u.rotation, "z", p.az); ease(l.rotation, "x", p.el);
        ease(hip.rotation, "x", p.hx); ease(knee.rotation, "x", p.kn);
        if (!i) { if (!a.held) ease(a.hips.position, "y", p.y); ease(a.torso.rotation, "x", p.lean); }
      });
      if (a.held) a.root.rotation.z = Math.sin(time * 2) * .1;
      const look = a.head.parent.worldToLocal((a.focus || camera.position).clone()).sub(a.head.position);
      const yaw = Math.max(-.8, Math.min(.8, Math.atan2(look.x, look.z)));
      ease(a.head.rotation, "y", a.noLook || (a.path && !reacting) ? 0 : yaw);
      ease(a.head.rotation, "x", name === "crawl" ? -1.2 : name === "point" ? -.35 : Math.sin(t * 1.3) * .08);
      a.eyes.forEach(e => (e.scale.y = t % 3.7 < .13 ? .12 : 1));
      const talking = name === "talk" || name === "story" || a.sing;
      a.mouth.scale.set(reacting || a.smile ? 1.45 : 1, talking ? .5 + Math.abs(Math.sin(t * 9)) : reacting || a.smile ? 1.7 : 1, 1);
    }
    floats.forEach((b, i) => { b.position.y = 2 + (i % 2) + Math.sin(time + i) * .3; b.rotation.z = Math.sin(time * .8 + i) * .1; });
  }
  const click = o => { const a = o.userData.actor; if (a) { a.react = time + 3; a.n++; } return !!a; };
  const dispose = () => { group.traverse(o => o.geometry?.dispose()); Object.values(cache).forEach(m => m.dispose()); };
  return { people: () => actors.filter(a => !a.held), group, update, click, dispose, mum, dad, toni, kid, baby, person, held, walk };
}
