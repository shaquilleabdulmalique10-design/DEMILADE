// @ts-nocheck
export function makeDrive(T) {
  const mats = {}, mat = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new T.MeshStandardMaterial({ color: c, roughness: .35, metalness: .4, ...o });
  const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const box = (p, w, h, d, m, x, y, z) => add(p, new T.BoxGeometry(w, h, d), m, x, y, z);
  const side = (pts, depth) => { const s = new T.Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach(q => q.length > 2 ? s.quadraticCurveTo(...q) : s.lineTo(...q)); const g = new T.ExtrudeGeometry(s, { depth, bevelThickness: .12, bevelSize: .1, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -depth / 2); return g; };

  function car(scene, x, z, colour, style = 0) {
    const g = new T.Group(); scene.add(g); g.position.set(x, -.5, z);
    const paint = mat(colour, { metalness: .65, roughness: .22 }), glass = mat(0x2b4658, { metalness: .9, roughness: .05 }), dark = mat(0x15161a);
    const roof = .88 + style * .1, tail = style ? -1.65 : -1.25;
    g.shell = [add(g, side([[-1.85, -.2], [1.75, -.2], [2, 0, 1.9, .2], [1.5, .42, .8, .44], [-1.5, .46], [-2, .4, -1.92, 0]], 1.45), paint),
      add(g, side([[tail - .2, .5], [tail + .3, roof, tail + .7, roof], [.2, roof], [.55, roof - .05, 1, .46]], 1.28), glass),
      box(g, 1.1, .07, 1.3, paint, -.35 - style * .2, roof + .11, 0)];
    g.wheels = []; g.front = [];
    [-1.25, 1.25].forEach(a => [-.82, .82].forEach(b => { const p = new T.Group(); p.position.set(a, -.16, b); g.add(p); const w = add(p, new T.CylinderGeometry(.34, .34, .24, 24), dark); w.rotation.x = Math.PI / 2;
      add(w, new T.CylinderGeometry(.2, .2, .26, 10), mat(0xc9ced6, { metalness: .9 })); box(w, .36, .27, .05, dark, 0, 0, 0); add(p, new T.TorusGeometry(.4, .05, 8, 20, Math.PI), dark, 0, 0, b > 0 ? .02 : -.02); g.wheels.push(w); if (a > 0) g.front.push(p); }));
    g.tail = new T.MeshBasicMaterial({ color: 0x8a1010 });
    [-.55, .55].forEach(b => { box(g, .08, .12, .36, new T.MeshBasicMaterial({ color: 0xfff6d8 }), 2.02, .18, b); box(g, .08, .12, .34, g.tail, -2.05, .28, b); box(g, .16, .12, .2, paint, .85, .56, b * 1.6); });
    box(g, .1, .14, .8, dark, 2.05, -.02, 0);
    g.boot = new T.Group(); g.boot.position.set(-1.35, .5, 0); g.add(g.boot); box(g.boot, .65, .06, 1.35, paint, -.34, 0, 0);
    g.door = new T.Group(); g.door.position.set(.65, 0, -.87); g.add(g.door); box(g.door, 1.15, .55, .05, paint, -.58, .14, 0); box(g.door, .2, .04, .04, dark, -.95, .3, -.04);
    return g;
  }
  // three circles along the body match the car's real footprint
  const hits = (c, x, z, r) => [-1.25, 0, 1.25].some(o => Math.hypot(x - c.position.x - Math.cos(c.rotation.y) * o, z - c.position.z + Math.sin(c.rotation.y) * o) < .85 + r);
  const blocked = (c, x, z, h, people, cars) => [-1.25, 0, 1.25].some(o => { const a = x + Math.cos(h) * o, b = z - Math.sin(h) * o; return people.some(p => Math.hypot(p.x - a, p.z - b) < 1.15) || cars.some(k => k !== c && hits(k, a, b, .85)); });

  const nodes = { home: [173, 70], a: [130, 70], b: [80, 70], c: [80, 13], d: [130, 13], e: [30, 13], f: [30, 70], party: [8, 13] };
  const roads = ["home a", "a b", "b c", "a d", "d c", "c e", "b f", "f e", "e party"].map(r => r.split(" "));
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const snap = from => roads.map(([a, b]) => { const p = nodes[a], q = nodes[b], dx = q[0] - p[0], dz = q[1] - p[1], t = Math.max(0, Math.min(1, ((from[0] - p[0]) * dx + (from[1] - p[1]) * dz) / (dx * dx + dz * dz))), at = [p[0] + dx * t, p[1] + dz * t]; return { a, b, at, off: dist(from, at) }; }).sort((u, v) => u.off - v.off)[0];
  function route(from, to = nodes.party) {
    const s0 = snap(from), e = snap(to);
    if (s0.a === e.a && s0.b === e.b) return { len: dist(s0.at, e.at), path: [from, s0.at, e.at, to] };
    const done = {}, open = [s0.a, s0.b].map(n => ({ n, len: dist(s0.at, nodes[n]), path: [from, s0.at, nodes[n]] }));
    while (open.length) { open.sort((u, v) => u.len - v.len); const s = open.shift(); if (s.n === "end") return s; if (done[s.n]) continue; done[s.n] = 1;
      if (s.n === e.a || s.n === e.b) open.push({ n: "end", len: s.len + dist(nodes[s.n], e.at), path: [...s.path, e.at, to] });
      roads.forEach(r => { const i = r.indexOf(s.n); if (i >= 0) { const n = r[1 - i]; open.push({ n, len: s.len + dist(nodes[s.n], nodes[n]), path: [...s.path, nodes[n]] }); } }); }
  }
  const places = [["My house", 171, 78, "#9df0b0"], ["Demilade's mansion", 0, 2, "#ff5f8f"], ["Mall", 68, 76, "#ffd35c"]];
  function map(root, get, marked) {
    const make = css => { const c = document.createElement("canvas"); c.width = 460; c.height = 260; c.style.cssText = css; root.appendChild(c); return c; };
    const small = make("position:absolute;left:max(8px,env(safe-area-inset-left));top:8px;width:138px;height:78px;border:2px solid #ffd27a;border-radius:10px;cursor:pointer;touch-action:none;z-index:3");
    const big = make("position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(96vw,150vh);border:3px solid #ffd27a;border-radius:14px;display:none;cursor:crosshair;touch-action:none;z-index:4");
    let mark = null, open = false;
    const X = x => (x + 35) * 2, Y = z => (z + 17) * 2;
    const paint = (c, full) => { const g = c.getContext("2d"), [x, z] = get(); g.fillStyle = "#17243a"; g.fillRect(0, 0, 460, 260);
      const line = (p, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); p.forEach((q, i) => g[i ? "lineTo" : "moveTo"](X(q[0]), Y(q[1]))); g.stroke(); };
      roads.forEach(([a, b]) => line([nodes[a], nodes[b]], "#4a5b7d", 11)); line(route([x, z], mark || [places[1][1], places[1][2]]).path, "#38d0ff", full ? 4 : 7);
      const dot = (px, pz, col, r, label) => { g.fillStyle = col; g.beginPath(); g.arc(X(px), Y(pz), r, 0, 7); g.fill(); if (label && full) { g.font = "bold 14px system-ui"; g.fillText(label, Math.min(X(px) - 20, 320), Y(pz) - 12); } };
      places.forEach(p => dot(p[1], p[2], p[3], full ? 8 : 13, p[0])); if (mark) dot(mark[0], mark[1], "#ff3b30", full ? 9 : 14, "Marked");
      dot(x, z, "#ffffff", full ? 7 : 12, "You");
      if (full) { g.fillStyle = "#fff"; g.font = "13px system-ui"; g.fillText("Tap anywhere to mark it. Tap here ✕ to close.", 10, 252); } };
    small.onclick = () => { open = true; big.style.display = "block"; paint(big, true); };
    big.onclick = ev => { const r = big.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * 460, py = (ev.clientY - r.top) / r.height * 260;
      if (py < 236) { mark = [px / 2 - 35, py / 2 - 17]; const near = places.find(p => Math.hypot(p[1] - mark[0], p[2] - mark[1]) < 8); if (near) mark = [near[1], near[2]]; marked(mark); paint(big, true); paint(small); setTimeout(() => { open = false; big.style.display = "none"; }, 900); }
      else { open = false; big.style.display = "none"; } };
    return { update: () => { paint(small); if (open) paint(big, true); }, target: () => mark };
  }
  function cockpit() {
    const g = new T.Group(), dark = mat(0x1c1e24, { metalness: .1, roughness: .7 }), leather = mat(0x6b4432, { metalness: 0, roughness: .6 }), trim = mat(0xc9ced6, { metalness: .9 });
    const screen = (w, h, x, y, z) => { const c = document.createElement("canvas"); c.width = 320; c.height = Math.round(320 * h / w); const t = new T.CanvasTexture(c); const m = add(g, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t }), x, y, z); m.rotation.y = -Math.PI / 2; return { c: c.getContext("2d"), t }; };
    box(g, .45, .25, 1.6, dark, .72, .25, 0); box(g, .5, .05, 1.55, leather, .7, .4, 0); box(g, .9, .06, 1.4, mat(0x23252c), 1.4, .32, 0);
    const nav = screen(.55, .34, .45, .52, .1), dials = screen(.36, .15, .455, .5, -.4);
    const column = new T.Group(); column.position.set(.36, .32, -.4); column.rotation.y = -Math.PI / 2; g.add(column);
    const wheel = new T.Group(); column.add(wheel); add(wheel, new T.TorusGeometry(.19, .028, 10, 32), dark); box(wheel, .36, .04, .03, trim, 0, 0, 0); box(wheel, .04, .18, .03, trim, 0, -.09, 0);
    box(g, 1, .2, .3, dark, .1, .1, 0); add(g, new T.CylinderGeometry(.025, .025, .16), trim, .2, .26, 0); add(g, new T.SphereGeometry(.05), leather, .2, .35, 0);
    [-.72, -.1, .45, .72].forEach(z => box(g, .02, .06, .16, trim, .49, .3, z));
    [-.4, .4].forEach(z => { box(g, .5, .12, .5, leather, -.45, -.02, z); box(g, .14, .7, .5, leather, -.75, .35, z); });
    [-.82, .82].forEach(z => { box(g, 1.7, .4, .08, dark, -.1, .15, z); box(g, .07, .8, .07, dark, .65, .72, z).rotation.z = .65; });
    box(g, .25, .05, 1.7, dark, .35, 1.02, 0); box(g, .05, .09, .28, dark, .4, .93, .1); box(g, .12, .02, .5, new T.MeshBasicMaterial({ color: 0x9fd8ff }), .5, .13, 0);
    return { g, wheel, nav, dials };
  }
  function draw(k, x, z, h, speed, to) {
    const n = k.nav.c, H = n.canvas.height, r = route([x, z], to || undefined), X = a => 312 - a * 1.65, Y = b => H - 8 - b * 2.3, left = Math.round(r.len);
    n.fillStyle = "#101a2b"; n.fillRect(0, 0, 320, H);
    const line = (pts, col, w) => { n.strokeStyle = col; n.lineWidth = w; n.lineJoin = "round"; n.beginPath(); pts.forEach((p, i) => n[i ? "lineTo" : "moveTo"](X(p[0]), Y(p[1]))); n.stroke(); };
    roads.forEach(([a, b]) => line([nodes[a], nodes[b]], "#3b4a66", 9)); line(r.path, "#38d0ff", 5);
    const dot = (p, col) => { n.fillStyle = col; n.beginPath(); n.arc(X(p[0]), Y(p[1]), 7, 0, 7); n.fill(); }; dot(nodes.home, "#9df0b0"); dot(nodes.party, "#ff5f8f");
    n.save(); n.translate(X(x), Y(z)); n.rotate(Math.atan2(Math.sin(h), -Math.cos(h))); n.fillStyle = "#fff"; n.beginPath(); n.moveTo(11, 0); n.lineTo(-7, 7); n.lineTo(-7, -7); n.fill(); n.restore();
    n.fillStyle = "#fff"; n.font = "bold 17px system-ui"; n.fillText(left < 8 ? "You have arrived!" : `${to ? "Marked place" : "Demilade's mansion"} · ${left} m`, 8, 19); n.font = "13px system-ui"; n.fillText(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + "   22°C", 8, H - 6); k.nav.t.needsUpdate = true;
    const d = k.dials.c; d.fillStyle = "#07080c"; d.fillRect(0, 0, 320, 140); d.fillStyle = "#fff"; d.font = "bold 62px system-ui"; d.fillText(Math.round(Math.abs(speed) * 3.6), 20, 80); d.font = "20px system-ui"; d.fillText("km/h", 24, 112); d.font = "bold 56px system-ui"; d.fillText(speed > .2 ? "D" : speed < -.2 ? "R" : "P", 250, 80);
    d.fillStyle = "#38d0ff"; d.fillRect(120, 105, 20 + Math.abs(speed) * 15, 12); k.dials.t.needsUpdate = true;
    return left;
  }
  return { car, hits, blocked, cockpit, draw, route, map, nodes, roads };
}
