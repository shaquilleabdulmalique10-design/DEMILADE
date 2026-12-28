// @ts-nocheck
export function startStory(T, makeCast, root, name, exit, makeDrive, makeMusic) {
  const drive = makeDrive(T);
  const el = (tag, css, text = "", p = root) => { const e = document.createElement(tag); e.style.cssText = css; e.textContent = text; p.appendChild(e); return e; };
  const walkers = [];
  const R = new T.WebGLRenderer({ antialias: true }), modern = "outputColorSpace" in R, L = modern ? 1 : 1 / 3;
  if (modern) R.outputColorSpace = "srgb"; else R.outputEncoding = 3001;
  R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); R.domElement.style.touchAction = "none"; root.appendChild(R.domElement);
  const S = new T.Scene(), C = new T.PerspectiveCamera(65, 1, .1, 200); C.rotation.order = "YXZ";
  S.background = new T.Color(0xa9d4f5); S.fog = new T.Fog(0xcfe4f5, 40, 110);
  S.add(new T.HemisphereLight(0xeaf4ff, 0x8a6a50, 1.6 * L));
  const sun = new T.DirectionalLight(0xffdfb0, 2.4 * L); sun.position.set(18, 25, 22); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 }); S.add(sun);
  const lamp = new T.PointLight(0xffcf8a, (modern ? 40 : .8), 22); lamp.position.set(0, 2.6, -6); S.add(lamp);

  const mats = {}, mat = c => mats[c] ||= new T.MeshStandardMaterial({ color: c, roughness: .65 });
  const mesh = (g, c, x, y, z, p = S) => { const m = new T.Mesh(g, mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const occluders = [];
  const box = (w, h, d, c, x, y, z, p) => { if (!p && Math.max(w, h, d) > 1) occluders.push([x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2]); return mesh(new T.BoxGeometry(w, h, d), c, x, y, z, p); };
  const cyl = (a, b, h, c, x, y, z, p) => mesh(new T.CylinderGeometry(a, b, h, 24), c, x, y, z, p);
  const ball = (r, c, x, y, z, p) => mesh(new T.SphereGeometry(r, 16, 12), c, x, y, z, p);
  const swayers = [];
  const skin = (m, kind, rx, ry) => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128);
    g.fillStyle = "rgba(0,0,0,.13)";
    if (kind === "noise") for (let i = 0; i < 700; i++) g.fillRect((i * 73) % 128, (i * 151) % 127, 2, 2);
    else for (let y = 0; y < 128; y += 16) { g.fillRect(0, y, 128, 2); for (let x = (y % 32) * 1.5; x < 128; x += kind === "wood" ? 64 : 32) g.fillRect(x, y, 2, 16); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); if (modern) t.colorSpace = "srgb"; else t.encoding = 3001;
    m.material = m.material.clone(); m.material.map = t; return m; };
  const solids = [], wall = (w, h, d, c, x, y, z) => { solids.push([x - w / 2 - .35, x + w / 2 + .35, z - d / 2 - .35, z + d / 2 + .35]); return box(w, h, d, c, x, y, z); };
  const clicks = [], on = (o, fn) => { o.traverse(c => (c.userData.fn = fn)); clicks.push(o); };
  const sign = (text, w, x, y, z) => { const c = document.createElement("canvas"); c.width = 1024; c.height = 160; const g = c.getContext("2d"); g.fillStyle = "#fff3d6"; g.fillRect(0, 0, 1024, 160); g.fillStyle = "#b8336a"; g.font = "bold 74px Georgia"; g.textAlign = "center"; g.fillText(text, 512, 106, 980);
    const m = new T.Mesh(new T.PlaneGeometry(w, w * .156), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) })); m.position.set(x, y, z); S.add(m); return m; };
  const balloons = (x, z, y = 1.2) => [0xff6f91, 0xffd35c, 0x6fd3ff].forEach((c, i) => { ball(.32, c, x + (i - 1) * .35, y + (i % 2) * .4, z).scale.y = 1.25; cyl(.01, .01, y + 1, 0xffffff, x + (i - 1) * .35, (y - 1) / 2, z); });
  const tree = (x, z) => { cyl(.18, .28, 2, 0x7b5138, x, 0, z); const k = new T.Group(); k.position.set(x, .8, z); S.add(k); swayers.push(k); [[0, .8, 0, 1.1], [.6, .4, .2, .7], [-.6, .5, -.1, .75], [.1, 1.5, .1, .65]].forEach(([a, b, c, r], i) => ball(r, i % 2 ? 0x5fae66 : 0x458c54, a, b, c, k)); solids.push([x - .45, x + .45, z - .45, z + .45]); };

  // ground, road, pavements
  skin(box(320, .2, 240, 0x6f9c58, 60, -1.12, 20), "noise", 80, 60); skin(box(250, .05, 6, 0x34363d, 65, -1, 13), "noise", 80, 2); [8.8, 17.2].forEach(z => box(120, .08, 2, 0xc9c4bb, 0, -.99, z));
  for (let x = -56; x < 60; x += 4) box(1.8, .02, .15, 0xf5e9b0, x, -.96, 13);
  box(2, .06, 8, 0xd9c3a5, 0, -.98, 4); skin(box(3.4, .06, 8, 0xb9776a, 11, -.98, 4), "brick", 4, 8);
  [[-6.5, 7.2], [6.8, 7.4], [-15, 6]].forEach(([x, z]) => { cyl(.16, .28, 4.6, 0x8a7358, x, 1.2, z); for (let i = 0; i < 11; i++) { const l = ball(.5, i % 2 ? 0x4c8f3f : 0x6aa84a, x + Math.cos(i * .57) * 1.1, 3.4 - (i % 3) * .18, z + Math.sin(i * .57) * 1.1); l.scale.set(2.7, .09, .5); l.rotation.y = -i * .57; } solids.push([x - .4, x + .4, z - .4, z + .4]); });
  const house = (x, z, c, f = 1) => { skin(wall(6, 3.6, 5, c, x, .8, z), "brick", 3, 3); const r = skin(mesh(new T.ConeGeometry(4.7, 2.4, 4), 0x8c4a45, x, 3.8, z), "brick", 12, 6); box(6.9, .2, 5.9, 0xf4ead8, x, 2.65, z); r.rotation.y = Math.PI / 4;
    [-1.8, 1.8].forEach(d => { box(1.25, 1.25, .1, 0xffffff, x + d, .9, z + 2.52 * f); box(1.05, 1.05, .12, 0x8fc7e8, x + d, .9, z + 2.52 * f); }); box(1, 2, .12, 0x6b4a3a, x, 0, z + 2.52 * f); };
  [-34, -26, -18, 19, 37, 45].forEach((x, i) => { house(x, -1, [0xf2d7b6, 0xc9d9e8, 0xe8c4c4, 0xd6e3c2][i % 4]); house(x, 23, [0xd8c7e6, 0xf5e3a6, 0xbfded6][i % 3], -1); tree(x + 4.5, 6); if (Math.abs(x - 34.5) > 3.5) tree(x - 4.5, 19.5); });
  for (let x = -40.5; x <= 45; x += 9) { cyl(.07, .1, 4, 0x2f3440, x, 1, 10); solids.push([x - .35, x + .35, 9.65, 10.35]); ball(.24, 0xfff0b0, x, 3.1, 10); }
  for (let i = 0; i < 14; i++) box(6, 6 + (i * 7) % 9, 5, [0xaab4c8, 0xc3a99a, 0x9fb3b0][i % 3], -52 + i * 8, 2, -30);
  const car = (x, z, c, style) => drive.car(S, x, z, c, style);
  const parked = [car(11, 4, 0xc0262c), car(-9, 10.9, 0x2457b8, 1)]; const traffic = [car(-30, 11.6, 0xe0a020, 1), car(60, 14.4, 0x1f8a68), car(150, 68.6, 0xd9dde4, 1), car(100, 71.4, 0x20242c)];
  [46, 50, 54, 58, 78, 82, 86, 90].forEach((x, i) => { const c = car(x, 76.4, [0xc0262c, 0x2457b8, 0xe0a020, 0x1f8a68, 0xd9dde4, 0x20242c, 0x7a3fb0, 0xe8e2d0][i], i % 2); c.rotation.y = Math.PI / 2; parked.push(c); });
  traffic.forEach((c, i) => { c.rotation.y = i % 2 ? Math.PI : 0; c.v = 0; });
  [-7, 7].forEach(x => { for (let i = 0; i < 14; i++) ball(.22, [0xff8fb0, 0xffe070, 0xc9a0ff][i % 3], x + (i % 5) * .6 - 1.2, -.75, 2 + (i % 3) * .7); tree(x * 1.25, 6); });

  // north road, two avenues, lane markings, crossings, traffic light
  box(170, .05, 6, 0x34363d, 105, -1, 70); [30, 80, 130].forEach(x => { box(6, .05, 57, 0x34363d, x, -.995, 41.5); for (let z = 18; z < 66; z += 4) box(.15, .02, 1.8, 0xffffff, x, -.96, z); [20, 63].forEach(z => { for (let i = -2; i <= 2; i++) box(.6, .02, 2, 0xffffff, x + i * 1.1, -.955, z); }); });
  for (let x = 24; x < 186; x += 4) box(1.8, .02, .15, 0xf5e9b0, x, -.96, 70);
  cyl(.08, .1, 3.4, 0x2f3440, 20, .7, 16.6); const signal = ball(.25, 0x222222, 20, 2.6, 16.6); signal.material = new T.MeshBasicMaterial(); solids.push([19.8, 20.2, 16.4, 16.8]);
  const glassTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); g.fillStyle = "#c8d4e0"; g.fillRect(0, 0, 64, 64); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y * 3) % 7 ? "#315a7d" : "#ffe3a0"; g.fillRect(x * 16 + 2, y * 8 + 1, 13, 6); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 4); return t; })();
  const towers = [0x9fc4e8, 0xe8d8c0, 0x8fb8b0, 0xc0c8d8].map(color => new T.MeshStandardMaterial({ color, map: glassTex, metalness: .55, roughness: .2 }));
  const cube = new T.BoxGeometry(1, 1, 1), tower = (x, z, i) => { const h = 14 + (i * 13) % 26, w = 7 + (i % 3) * 2; [[w, h, -1 + h / 2], [w * .65, h * .3, -1 + h * 1.15]].forEach(([s, t, y]) => { const m = new T.Mesh(cube, towers[i % 4]); m.scale.set(s, t, s); m.position.set(x, y, z); S.add(m); occluders.push([x - s / 2, x + s / 2, y - t / 2, y + t / 2, z - s / 2, z + s / 2]); }); box(w + 1.5, .4, w + 1.5, 0x4a5160, x, 2.2, z); solids.push([x - w / 2 - .4, x + w / 2 + .4, z - w / 2 - .4, z + w / 2 + .4]); };
  [45, 60, 98, 114, 148, 166, 184].forEach((x, i) => { tower(x, 30, i); tower(x, 52, i + 3); tower(x, -10, i + 5); if (x > 95) tower(x, 101, i + 2); });
  [50, 70, 90, 110, 130, 150].forEach(x => { if (x > 95) tree(x, 76); tree(x + 6, 19); const lx = x === 130 ? 135 : x; cyl(.07, .1, 4, 0x2f3440, lx, 1, 66); solids.push([lx - .35, lx + .35, 65.65, 66.35]); ball(.24, 0xfff0b0, lx, 3.1, 66); box(1.6, .15, .5, 0x8a5a3b, x + 10, -.55, 76); });
  // family house: front wall with door gap, open windows, interior
  const W = 0xd0906a;
  [-1, 1].forEach(s => { wall(1.6, 4.2, .3, W, s * 1.6, 1.1, 0); wall(2, 4.2, .3, W, s * 7.2, 1.1, 0); box(3.8, 1.3, .3, W, s * 4.3, -.35, 0); box(3.8, 1.2, .3, W, s * 4.3, 2.6, 0); solids.push([s * 4.3 - 2.2, s * 4.3 + 2.2, -.5, .5]); box(.08, 1.7, .1, 0xffffff, s * 4.3, 1.15, 0); wall(.3, 4.2, 15.6, W, s * 8.2, 1.1, -7.8); });
  box(1.6, 1.2, .3, W, 0, 2.6, 0); wall(16.4, 4.2, .3, 0xf6d9c0, 0, 1.1, -15.6);
  const slab = (x1, x2, z1, z2) => (skin(box(x2 - x1, .25, z2 - z1, 0xd8ae82, (x1 + x2) / 2, 3.3, (z1 + z2) / 2), "wood", (x2 - x1) / 3, (z2 - z1) / 2).castShadow = false);
  slab(-6.2, 8.3, -15.8, .15); slab(-8.3, -6.2, -3, .15); slab(-8.3, -6.2, -15.8, -10);
  for (let i = 0; i < 20; i++) { const h = (i + 1) * .2175; box(1.9, h, .36, i % 2 ? 0x8a5a3b : 0x9b6845, -7.15, -.92 + h / 2, -3.17 - i * .35); if (i % 3 === 0) box(.08, 1, .08, 0x333844, -6.2, -.42 + h, -3.17 - i * .35); }
  const rail = box(.1, .1, 8.2, 0xffd27a, -6.2, 2.25, -6.6); rail.rotation.x = Math.atan(4.35 / 7);
  const upper = (x1, x2, z1, z2, c = 0xd0906a) => { solids.push(Object.assign([x1 - .35, x2 + .35, z1 - .35, z2 + .35], { up: true })); return box(x2 - x1, 2.8, z2 - z1, c, (x1 + x2) / 2, 4.82, (z1 + z2) / 2); };
  upper(-8.3, -.9, 0, .15); upper(.9, 8.3, 0, .15); upper(-8.3, 8.3, -15.8, -15.65); upper(-8.3, -8.15, -15.65, 0); upper(8.15, 8.3, -15.65, 0); box(1.8, .5, .15, 0xf6e3c4, 0, 5.97, .07);
  [[-15.65, -9.8], [-8.2, -3.8], [-2.2, 0]].forEach(([a, b]) => upper(-4.05, -3.95, a, b, 0xd9e6f5)); upper(-3.95, 8.15, -6.05, -5.95, 0xf5dbe4);
  [[-6, -3.8], [-2.2, 0]].forEach(([a, b]) => upper(1.95, 2.05, a, b, 0xe8e0f5)); [[-15.65, -9.8], [-8.2, -6]].forEach(([a, b]) => upper(2.95, 3.05, a, b, 0xdff1e8));
  const item = (w, h, d, c, x, z) => { solids.push(Object.assign([x - w / 2 - .25, x + w / 2 + .25, z - d / 2 - .25, z + d / 2 + .25], { up: true })); box(w, h, d, c, x, 3.43 + h / 2, z); };
  item(1.6, .8, 1, 0xfff0c9, -1, -4.8); for (let x = -1.7; x <= -.3; x += .28) box(.06, .6, .06, 0xffffff, x, 4.5, -4.3); // crib
  item(2, .55, 1.3, 0xa66ae0, 6.6, -4.9); item(2.6, .6, 2.2, 0x6f86c9, -.5, -10.8); item(2.2, .7, 1, 0xffffff, 6.6, -11.2); item(.7, .9, .6, 0xeeeae2, 4, -6.6); ball(.35, 0x8fdcff, 4, 4.7, -6.6).scale.z = .15;
  [-6, -3, 3, 6].forEach(x => [.17, -15.82].forEach(z => { box(1.5, 1.5, .08, 0xffffff, x, 4.8, z); box(1.3, 1.3, .1, 0x8fc7e8, x, 4.8, z); box(.07, 1.3, .12, 0xffffff, x, 4.8, z); }));
  [[-2, -3], [5, -3], [-.5, -9], [5.5, -9]].forEach(([x, z]) => ball(.2, 0xfff0b0, x, 6, z).material = new T.MeshBasicMaterial({ color: 0xfff0b0 }));
  box(16.4, .1, 15.8, 0xfff8ec, 0, 6.25, -7.8).castShadow = false; box(17.4, .25, 16.8, 0xf4ead8, 0, 6.4, -7.8).castShadow = false;
  box(7, .2, 1.4, 0xd9c3a5, 0, 3.4, .8); box(7, .12, .14, 0x7a3f2a, 0, 4.4, 1.45); [3.75, 3.98, 4.2].forEach(y => box(7, .04, .04, 0xd9a93c, 0, y, 1.45)); for (let x = -3.4; x <= 3.5; x += 1.13) box(.09, .95, .09, 0x7a3f2a, x, 3.95, 1.45);
  [-2.9, 2.9].forEach(x => { wall(.35, 4.3, .35, 0xffffff, x, 1.1, 1.3); ball(.18, 0xfff0b0, x * .55, 1.6, .3); });
  [-10.7, 10.9].forEach(x => { wall(4.6, 3.4, 8, 0xf2d7b6, x, .7, -6); const t = mesh(new T.ConeGeometry(3.6, 1.8, 4), 0x7d3b40, x < 0 ? -11.2 : 11.4, 3.3, -6); t.rotation.y = Math.PI / 4; t.scale.z = 1.5; });
  box(3.4, 2.4, .1, 0x8a8f99, 10.9, .2, -1.95); for (let i = 0; i < 7; i++) box(.9, .2, .5, 0x8a5a3b, -7.4, -.8 + i * .42, -7 - i * .5);
  
  const roof = skin(mesh(new T.ConeGeometry(12, 3, 4), 0x9a4b48, 0, 8, -7.8), "brick", 30, 8); roof.rotation.y = Math.PI / 4; roof.scale.z = .98; roof.castShadow = false;
  skin(box(16, .1, 15.6, 0xbdb6ac, 0, -.97, -7.8), "wood", 6, 8); box(7, .02, 5, 0xc76b7e, 0, -.91, -5);
  const hinge = new T.Group(); hinge.position.set(-.8, -1, 0); S.add(hinge);
  const hinge2 = new T.Group(); hinge2.position.set(.8, -1, 0); S.add(hinge2);
  [[hinge, 1], [hinge2, -1]].forEach(([h, s]) => { box(.8, 3, .14, 0x6b2f44, s * .4, 1.5, 0, h); ball(.08, 0xffd27a, s * .68, 1.4, .14, h); });
  const doorSolid = [-1.15, 1.15, -.45, .45]; solids.push(doorSolid);
  sign("Happy 1st Birthday!", 5, 0, 2.6, .2); balloons(-2, .8); balloons(2, .8);
  sign(`Happy Birthday, ${name}!`, 7, 0, 2.3, -15.43); balloons(-7, -14.6); balloons(7, -14.6); balloons(-5, -1.5);
  // tufted beige sofa
  wall(2.6, .55, 1.1, 0xd6c3a5, -4, -.65, -5); box(2.6, .9, .35, 0xd6c3a5, -4, .05, -5.5); [-5.35, -2.65].forEach(x => cyl(.24, .24, 1.1, 0xd6c3a5, x, -.15, -5).rotation.x = Math.PI / 2);
  for (let i = 0; i < 18; i++) ball(.035, 0xa8926f, -5.05 + (i % 6) * .42 + (i < 6 || i > 11 ? 0 : .2), -.15 + Math.floor(i / 6) * .22, -5.31);
  // round black table, cream chairs, pink tulips
  solids.push([3.3, 6.7, -5.6, -2.4]); cyl(1.15, 1.15, .1, 0x1c1c20, 5, -.1, -4); cyl(.18, .4, .8, 0x1c1c20, 5, -.52, -4);
  [0, 1, 2, 3].forEach(i => { const g = new T.Group(); g.position.set(5 + Math.sin(i * 1.57) * 1.4, -.92, -4 + Math.cos(i * 1.57) * 1.4); g.rotation.y = i * 1.57; S.add(g); cyl(.34, .34, .14, 0xf1e9da, 0, .5, 0, g); mesh(new T.CylinderGeometry(.4, .4, .5, 20, 1, true, -1.4, 2.8), 0xf1e9da, 0, .85, 0, g).material.side = 2; cyl(.04, .04, .45, 0x1c1c20, 0, .22, 0, g); });
  cyl(.13, .09, .34, 0xfaf7f2, 5, .12, -4); for (let i = 0; i < 16; i++) ball(.08, i % 3 ? 0xe77f9d : 0xf2a7b9, 5 + Math.cos(i * 2.4) * .2, .42 + (i % 4) * .06, -4 + Math.sin(i * 2.4) * .2).scale.y = 1.3;
  // curtains, wall panels, tall plants, gold painting
  [-6.4, -2.2, 2.2, 6.4].forEach(x => { for (let i = 0; i < 4; i++) cyl(.11, .13, 3.2, i % 2 ? 0xcdb896 : 0xdcc9a8, x + i * .17 - .25, .65, -.36); });
  [-8.02, 8.02].forEach(x => { box(.04, 4, 15.2, 0xf4f1ea, x, 1.1, -7.8); [-3, -6, -9].forEach(z => [[1.6, .06, .9], [1.6, .06, 2.5]].forEach(([d, h, y]) => box(.07, h, d, 0xffffff, x, y, z))); });
  const plant = (x, z) => { cyl(.32, .24, .6, 0x222226, x, -.62, z); cyl(.05, .07, 1.9, 0xb9a58a, x, .5, z); for (let i = 0; i < 22; i++) { const l = ball(.28, i % 2 ? 0x2f7d3a : 0x3f944a, x + Math.cos(i * 2.4) * .3, .6 + (i % 7) * .2, z + Math.sin(i * 2.4) * .3); l.scale.set(.3, .08, 1.5); l.rotation.set(.5, i * 2.4, 0); } };
  plant(7.4, -1); plant(-7.4, -14.9);
  box(2.3, 1.5, .08, 0x2a201c, -1.6, 1.3, -15.42); for (let i = 0; i < 40; i++) box(.15 + (i % 4) * .1, .1 + (i % 3) * .12, .02, [0xd9a93c, 0xf0d58a, 0x6b4a2a, 0xefe6d6][i % 4], -2.45 + (i % 10) * .19, .8 + Math.floor(i / 10) * .32, -15.36 + i * .0004);
  // family photos, shown unedited when present in public/family
  [["dad", -6.3], ["mom", -4.9], ["toni", -3.5]].forEach(([n, x]) => new T.TextureLoader().load(`${globalThis.PHOTO_BASE || "/family/"}${n}.jpeg`, t => { if (modern) t.colorSpace = "srgb"; else t.encoding = 3001; box(1.34, 1.74, .08, 0xd9a93c, x, 1.3, -15.4); const m = new T.Mesh(new T.PlaneGeometry(1.2, 1.6), new T.MeshBasicMaterial({ map: t })); m.position.set(x, 1.3, -15.34); S.add(m); }, undefined, () => {}));
  wall(4, 1.1, .9, 0xeeeae2, 5.6, -.4, -14.9); wall(1.2, 2.6, 1, 0xcdd6de, 2.9, .3, -14.8); [4.4, 5.6, 6.8].forEach(x => ball(.18, 0xf0a840, x, .35, -14.8));
  const notes = ["A soft blanket, for every nap ahead.", "A first storybook, to read together.", "A tiny pair of shoes for big adventures."];
  notes.forEach((t, i) => { const g = new T.Group(); g.position.set(-4.6 + i * .9, -.65, -9 + (i % 2) * .6); S.add(g); box(.7, .6, .7, [0x6fd3ff, 0xff8fb0, 0x9df0b0][i], 0, 0, 0, g); const lid = box(.8, .14, .8, 0xffd35c, 0, .36, 0, g); on(g, () => { lid.position.y = .8; say(t); }); });
  // cake
  const cake = new T.Group(); cake.position.set(0, -1, -7); S.add(cake); solids.push([-1.5, 1.5, -7.9, -6.1]);
  cyl(1.3, 1.3, .1, 0xffffff, 0, 1, 0, cake); cyl(.15, .35, 1, 0x8a5a3b, 0, .5, 0, cake);
  [[.8, 1.25, 0xffd9e4], [.57, 1.65, 0xfff0c9], [.36, 2.02, 0xcdeaff]].forEach(([r, y, c]) => { cyl(r, r, .4, c, 0, y, 0, cake); mesh(new T.TorusGeometry(r, .055, 8, 40), 0xff7ba6, 0, y + .2, 0, cake).rotation.x = Math.PI / 2;
    for (let i = 0; i < 16; i++) { const a = i * .393; ball(.035 + (i % 2) * .02, [0xff5f8f, 0x58d0e8, 0xffd35c][i % 3], Math.cos(a) * r, y - .02 - (i % 3) * .05, Math.sin(a) * r, cake); } });
  cyl(.04, .04, .35, 0x7fb4ff, 0, 2.4, 0, cake); const flame = ball(.07, 0xffa62b, 0, 2.65, 0, cake); flame.material = new T.MeshBasicMaterial({ color: 0xffc14a }); flame.visible = false;
  const slice = box(.25, .38, .3, 0xffe9c4, 0, 1.25, .75, cake); slice.visible = false;
  // your house, across the city
  const n0 = S.children.length, s0 = solids.length, o0 = occluders.length;
  box(7, .1, 7, 0xa97f5d, 0, -.95, 30); wall(7, 4, .25, 0xcfe0f2, 0, 1, 33.5); wall(.25, 4, 7, 0xcfe0f2, -3.5, 1, 30); wall(.25, 4, 7, 0xcfe0f2, 3.5, 1, 30); wall(2.5, 4, .25, 0xcfe0f2, -2.25, 1, 26.5); wall(2.5, 4, .25, 0xcfe0f2, 2.25, 1, 26.5);
  box(1.8, .5, 3, 0xf3efe6, -2, -.65, 31.5); box(2.1, 1.3, .2, 0x9a9aa0, -2, .05, 33.2); for (let i = 0; i < 15; i++) ball(.04, 0x6d6d74, -2.75 + (i % 5) * .36 + (i > 4 && i < 10 ? .18 : 0), -.1 + Math.floor(i / 5) * .28, 33.08); box(1.4, .2, .6, 0xffffff, -2, -.3, 32.6); box(.1, 1.6, 1.8, 0xfff2b8, 3.34, 1, 30);
  const curtains = [-1, 1].map(s => box(.08, 1.9, .65, 0xf29ab2, 3.22, 1, 30 + s * 1.05));
  balloons(2.6, 32.6);
  box(7.3, .15, 7.3, 0xfff8ec, 0, 3.08, 30).castShadow = false; const hat = skin(mesh(new T.ConeGeometry(5.6, 2.2, 4), 0x7d3b40, 0, 4.25, 30), "brick", 14, 6); hat.rotation.y = Math.PI / 4; hat.castShadow = false;
  occluders.slice(o0).forEach(a => { a[0] += 170; a[1] += 170; a[4] += 54; a[5] += 54; });
  S.children.slice(n0).forEach(o => { o.position.x += 170; o.position.z += 54; }); solids.slice(s0).forEach(a => { a[0] += 170; a[1] += 170; a[2] += 54; a[3] += 54; });
  skin(box(3.6, .06, 9, 0xb9776a, 173.5, -.98, 76), "brick", 4, 8); tree(163, 79); tree(179, 83); for (let i = 0; i < 24; i++) ball(.2, [0xff8fb0, 0xffe070, 0xc9a0ff][i % 3], 164 + (i % 8) * .35, -.8, 81 + (i % 3) * .5);
  const birds = [...Array(5)].map(() => box(.5, .04, .12, 0x333844, 0, 11, 0));

  // people: same outfits as the island families
  const cast = makeCast(T, -1); S.add(cast.group);
  const mum = cast.mum({ x: -.7, z: -4.6 }), dad = cast.dad({ x: .7, z: -4.7 }), baby = cast.held(dad);
  const guests = [
    cast.person({ x: -5, z: -7, hair: 0xdddddd, shirt: 0x8d86d6, anim: "talk" }), cast.person({ x: -4, z: -8, hair: 0xbbbbbb, shirt: 0xb0764f, anim: "talk", face: -2 }),
    cast.mum({ x: 4, z: -8, shirt: 0x2f9e9a, hair: 0x6b2f1a, anim: "talk", face: -1 }), cast.dad({ x: 5, z: -7, shirt: 0xd9773f, skin: 0x7a4a2e, anim: "wave" }),
    cast.kid({ x: -3, z: -3, anim: "clap" }), cast.kid({ shirt: 0xff9a4d, anim: "run", path: { ...cast.walk(1.1, 1.2, 0, -9.6), cx: -3 } }),
    cast.mum({ shirt: 0x7aa84f, skin: 0x8a553a, path: cast.walk(1, .4, 2, -2.8) })];
  const gift = box(.45, .4, .45, 0xc99bff, 0, .25, .42, guests[6].torso); box(.47, .08, .47, 0xffd35c, 0, .2, 0, gift);
  box(.3, .2, .15, 0x222228, 0, .5, .5, guests[3].torso);
  for (let i = 0; i < 8; i++) cast.person({ shirt: [0xe8618c, 0x4f8fe8, 0x46b98a, 0xf0b840][i % 4], size: i % 3 ? 1 : .8, path: { ...cast.walk(1.5 + (i % 3), (i % 2 ? .35 : -0) || .3, i * 2), cx: -32 + i * 9, cz: i % 2 ? 7 : 18.5 } });
  const toni = cast.toni({ x: 2.4, z: -3.2 });
  const player = cast.person({ x: 0, z: 31, shirt: 0x2f9e9a }); player.noLook = true; player.root.visible = false;
  const family = [mum, dad, toni, ...guests];
  const pink = car(173.5, 76, 0xff5f8f), cars = [pink, ...parked, ...traffic]; let ride = pink; const cab = drive.cockpit(); cab.g.visible = false; S.add(cab.g); let board = null, inside = true, mapAt = 0, arrived = false, speed = 0, heading = Math.PI / 2, driving = false, jy = 0, vy = 0, crouch = false, sens = 1;
  pink.rotation.y = heading;
  cast.group.avoid = (x, z, a) => a.root.position.y < 0 && [pink, ...parked, ...traffic].some(c => drive.hits(c, x, z, .35));
  const clouds = [...Array(9)].map((_, i) => { const g = new T.Group(); g.position.set(-50 + i * 12, 14 + (i % 3) * 2, -25 + (i % 4) * 14); S.add(g); [0, 1.4, 2.8].forEach(x => ball(1.3, 0xffffff, x, x === 1.4 ? .5 : 0, 0, g).castShadow = false); return g; });

  const conf = new T.BufferGeometry(), cp = new Float32Array(900).map((_, i) => i % 3 === 1 ? Math.random() * 4 : (Math.random() - .5) * 9);
  conf.setAttribute("position", new T.BufferAttribute(cp, 3));
  const confetti = new T.Points(conf, new T.PointsMaterial({ size: .09, color: 0xffcf40 })); confetti.position.set(0, -1, -5); confetti.visible = false; S.add(confetti);

  // sound
  const ac = new AudioContext(), master = ac.createGain(); master.connect(ac.destination);
  const tone = (f, at, len, vol = .1, type = "sine", out = master) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); };
  const nb = ac.createBuffer(1, ac.sampleRate / 10, ac.sampleRate); nb.getChannelData(0).forEach((_, i, d) => (d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)));
  const noise = (at, vol, freq) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(master); s.start(ac.currentTime + at); };
  const applause = () => { for (let i = 0; i < 160; i++) noise(Math.random() * 3.5, .12, 1200 + Math.random() * 1500); };
  const song = new Audio((globalThis.AUDIO_BASE || "/audio/") + "happy-birthday.mp3"); let songBus, muted = false, volume = .8, songEnd = 0, lines = [];
  const G = 392, A = 440, B = 493.9, c = 523.3, d = 587.3, e = 659.3, f = 698.5, g = 784;
  const tune = [[G,.75],[G,.25],[A,1],[G,1],[c,1],[B,2],[G,.75],[G,.25],[A,1],[G,1],[d,1],[c,2],[G,.75],[G,.25],[g,1],[e,1],[c,1],[B,1],[A,2],[f,.75],[f,.25],[e,1],[c,1],[d,1],[c,2]];
  function synth() { songBus?.disconnect(); songBus = ac.createGain(); songBus.connect(master); let t = 0; tune.forEach(([hz, b]) => { tone(hz, t, b * .6, .16, "triangle", songBus); tone(hz / 2, t, b * .6, .07, "sine", songBus); t += b * .6; }); return t; }
  let songBuffer = null, songSource = null;
  const songUrl = (globalThis.AUDIO_BASE || "/audio/") + "happy-birthday.mp3";
  globalThis.fetch?.(songUrl).then(r => { if (!r.ok) throw Error("song " + r.status); return r.arrayBuffer(); }).then(d => ac.decodeAudioData(d, b => (songBuffer = b), () => console.warn("Birthday song could not be decoded"))).catch(e => console.warn("Birthday song did not load", e));
  const stopSong = () => { try { songSource?.stop(); } catch {} songSource = null; };
  function playSong() { stopSong(); ac.resume?.(); songSource = ac.createBufferSource(); songSource.buffer = songBuffer; const g = ac.createGain(); g.gain.value = 1.15; songSource.connect(g).connect(master); songSource.start(); songEnd = songBuffer.duration;
    if (ac.state && ac.state !== "running") later.push([.4, () => { if (ac.state !== "running" && state === "song") { blocked = true; buttons(); } }]); }
  function sing() {
    player2.lock(true); state = "song"; clock = 0; flame.visible = true; family.forEach((a, i) => { a.sing = true; a.anim = i % 2 ? "clap" : "talk"; });
    lines = ["Happy birthday to you", "Happy birthday to you", "Happy birthday to you", "Happy birthday to you"];
    songBus?.disconnect(); songEnd = 15.5; song.currentTime = 0;
    song.onloadedmetadata = () => (songEnd = song.duration);
    stopSong(); song.pause();
    if (songBuffer) playSong(); else song.play().catch(e => { if (e?.name === "NotAllowedError") { blocked = true; buttons(); } else if (e?.name !== "AbortError") { songEnd = synth() + .5; say("The family recording could not load, so this is the tune."); } });
    buttons();
  }
  let blocked = false, primed = false;
  const playFamily = () => { blocked = false; clock = 0; ac.resume?.(); if (songBuffer) { playSong(); return buttons(); } song.currentTime = 0; song.play().catch(() => (songEnd = synth() + .5)); buttons(); };
  // the first tap or key press gives the browser permission to play the song later
  const prime = () => { ac.resume?.(); try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {} if (!primed && window.speechSynthesis) { const w = new SpeechSynthesisUtterance("a"); w.volume = 0; speechSynthesis.speak(w); } if (primed || state === "song") return; primed = true; song.muted = true;
    song.play()?.then?.(() => { if (state !== "song") { song.pause(); song.currentTime = 0; } song.muted = muted; }).catch(() => { primed = false; song.muted = muted; }); };
  const setVolume = () => { player2?.sync(volume, muted); if (voiceEl) { voiceEl.muted = muted; voiceEl.volume = volume; } if (muted) window.speechSynthesis?.cancel(); master.gain.value = muted ? 0 : volume; song.volume = volume; song.muted = muted; };

  // navigation: one rule for walls, stairs and floors
  function tryStep(x, z, h, from) {
    const inside = Math.abs(x) < 8.2 && z < 0 && z > -15.6, stair = inside && x < -6.2 && z < -3 && z > -10, up = h > 2;
    let y = stair ? -.92 + (-3 - z) / 7 * 4.35 : up ? 3.43 : inside ? -.92 : -1;
    if (up && !stair && !(Math.abs(x) < 7.8 && z > -15.3 && z < (Math.abs(x) < 3.2 ? 1.1 : -.35))) return null;
    if (Math.abs(y - h) > .5 || x < -48 || x > 190 || z < -16 || z > 108) return null;
    const level = h > 1.7;
    const escaping = s => from && from.x > s[0] && from.x < s[1] && from.z > s[2] && from.z < s[3] && Math.hypot(x - (s[0] + s[1]) / 2, z - (s[2] + s[3]) / 2) >= Math.hypot(from.x - (s[0] + s[1]) / 2, from.z - (s[2] + s[3]) / 2);
    if (solids.some(s => !!s.up === level && !(stair && level) && !escaping(s) && x > s[0] && x < s[1] && z > s[2] && z < s[3])) return null;
    return y;
  }
  // interface
  const css = "font:600 clamp(12px,1.5vmin + 6px,13.5px) system-ui;line-height:1.2;min-height:34px;border:1px solid #ffd27a;border-radius:99px;background:#1b1a45dd;color:#fff6e4;padding:6px 11px;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none";
  const bar = el("div", "position:absolute;left:0;right:0;left:calc(env(safe-area-inset-left) + 140px);right:calc(env(safe-area-inset-right) + 80px);bottom:max(18px,env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:6px;justify-content:center");
  const top = el("div", "position:absolute;top:10px;left:10px;right:max(10px,env(safe-area-inset-right));display:flex;gap:8px;align-items:center;justify-content:flex-end");
  const text = el("div", "position:absolute;left:156px;right:10px;top:62px;text-align:center;font:600 13px system-ui;width:max-content;max-width:60vw;margin:0 auto;padding:5px 10px;border-radius:12px;background:#1b1a45aa;color:#fff;pointer-events:none;opacity:0;transition:opacity .35s");
  const touch = !!window.matchMedia?.("(pointer: coarse)")?.matches;
  const plain = t => touch ? t.replace("WASD or joystick", "joystick").replace("Joystick or WASD", "Use the joystick").replace(/ \((E|F|G|V)\)/, "").replace("Press E to knock", "Knock on the door").replace(/press E/i, "tap a button") : t.replace("Joystick or WASD", "WASD").replace(" or joystick", "");
  let fade = 0, lastSaid = "";
  const say = (t, hold) => { t = plain(t); if (hold && t === lastSaid && text.style.opacity === "1") return; clearTimeout(fade); lastSaid = t; text.textContent = t; text.style.opacity = t ? "1" : "0"; if (!hold) fade = setTimeout(() => (text.style.opacity = "0"), 2000); };
  let shown = [], moreOpen = false;
  el("style", "", ".g3b{transition:transform .12s,filter .12s}.g3b:hover{filter:brightness(1.35)}.g3b:active{transform:scale(.93)}");
  const btn = (t, fn, p = bar) => { const b = el("button", css, plain(t), p); b.onclick = fn; b.className = "g3b"; if (p === bar) shown.push([t, b]); return b; };
  const panel = el("div", "position:absolute;right:max(10px,env(safe-area-inset-right));top:58px;display:none;flex-direction:column;gap:8px;padding:12px;border-radius:16px;background:#1b1a45cc;backdrop-filter:blur(10px);color:#fff6e4;font:13px system-ui;z-index:2");
  const round = css + ";width:42px;height:42px;padding:0;border-radius:50%";
  const mute = el("button", round, "♪", top); mute.setAttribute("aria-label", "Sound"); mute.onclick = () => { muted = !muted; mute.style.opacity = muted ? .35 : 1; setVolume(); };
  const gear = el("button", round, "⚙", top); gear.setAttribute("aria-label", "Settings"); gear.onclick = () => (panel.style.display = panel.style.display === "none" ? "flex" : "none");
  el("span", "", "Volume", panel); const vol = el("input", "width:150px", "", panel); vol.type = "range"; vol.max = 1; vol.step = .05; vol.value = volume; vol.setAttribute("aria-label", "Volume"); vol.oninput = () => { volume = +vol.value; setVolume(); };
  const player2 = makeMusic(root, top, css, t => say(t)); const keys = {};
  let feet = -1, wasCar = false, ease = 0, gpsAt = 0, stick = [0, 0], script = [], line = null, voiceEl, scene = 0, after, state = "walk", clock = 0, yaw = 0, pitch = 0, near = false, step = 0, chirp = 0, drag = null, moved = 0, raf, last = performance.now();
  const pos = new T.Vector3(171, .9, 76), look = new T.Vector3();
  const voices = { Mum: [mum, 1.25, 1], Dad: [dad, .7, .95], Toni: [toni, 1.7, 1.05] };
  const hush = () => { voiceEl?.pause(); voiceEl = null; window.speechSynthesis?.cancel(); };
  const head = a => a.head.getWorldPosition(new T.Vector3());
  function speak(id, who, words) {
    const [a, pitch, rate] = voices[who]; hush();
    family.concat(baby).forEach(o => { o.sing = o === a; o.focus = o === a ? null : head(a); o.auto = false; });
    speaker = a; say(who + ": " + words, true); if (id === "welcome") attend(player, 6); line = { t: 0, min: Math.max(2.5, words.length * .07) };
    const tts = () => { if (!window.speechSynthesis) return; const all = speechSynthesis.getVoices?.() || [], yo = all.find(v => /^yo/i.test(v.lang)), ng = yo || all.find(v => /en[-_]NG/i.test(v.lang));
      const u = new SpeechSynthesisUtterance(yo ? words.replace(/Demilade/g, "Démiládé") : words.replace(/Demilade/g, "Daymee-lahday")); if (ng) { u.voice = ng; u.lang = ng.lang; } u.pitch = pitch; u.rate = rate; u.volume = muted ? 0 : volume; speechSynthesis.speak(u); };
    const recorded = []; if (!recorded.includes(id)) { voiceEl = null; tts(); } else { voiceEl = new Audio(`/audio/${id}.mp3`); voiceEl.volume = volume; voiceEl.muted = muted; voiceEl.play().catch(e => { voiceEl = null; if (e.name !== "AbortError") tts(); }); }
  }
  const ln = (id, who, words, act) => ({ id, who, words, act });
  const scenes = [
    [ln("greet-1", "Mum", "Toni, come and wish your little brother a happy birthday!"), ln("greet-2", "Toni", "Happy birthday, Demilade!", () => { toni.goal = [1.5, -4.2]; toni.react = baby.react = 1e9; }),
      ln("greet-3", "Dad", "Look at your big sister wishing you a happy birthday!", () => { toni.react = 0; }), ln("present-1", "Toni", "Demilade, I got you something!", () => { present.visible = true; }), ln("present-2", "Mum", "Let's help him open it together.", () => { present.children[0].position.y = .55; })],
    [ln("carry-1", "Toni", "Can I carry him, Mummy?"), ln("carry-2", "Mum", "Come here, Toni. Let's sit together.", () => { dad.holds = false; mum.holds = true; mum.torso.add(baby.root); mum.anim = toni.anim = "sit"; toni.goal = [-1.7, -4.6]; }), ln("carry-3", "Toni", "Hello, baby brother. I've got you, and Mummy's got us."), ln("carry-4", "Dad", "Gentle hands. You're doing so well, Toni.")],
    [ln("photo-1", "Dad", "Everybody, come together! Let's take a picture!", () => { mum.goal = [-.7, -4.5]; dad.goal = [.7, -4.5]; toni.goal = [-1.7, -4.2]; }), ln("photo-2", "Mum", "Big smiles, everyone. You too, birthday boy."), ln("photo-3", "Toni", "Cheese!", () => { R.domElement.animate([{ filter: "brightness(4)" }, { filter: "none" }], 700); })]];
  function play(list, then) { state = "talk"; script = [...list]; after = then; line = { t: 9, min: 0 }; buttons(); }
  function talk() {
    if (!inHouse()) return;
    if (scene < 3) return play(scenes[scene++], () => { if (baby.root.parent !== dad.torso) { mum.holds = false; dad.holds = true; dad.torso.add(baby.root); mum.anim = toni.anim = "idle"; baby.react = 0; } });
    say("You've shared every family moment. Time for cake!");
  }
  const chat = ["Grandma: He was so tiny only a moment ago.", "Grandpa: I saved him my best story.", "Auntie: Did you see that little smile?", "Uncle: I am on photo duty today.", "Cousin: Can we play after cake?", "Friend: I can run really fast!", "Friend: This house smells like cake."];
  const present = new T.Group(); present.position.set(1.2, -.75, -4.4); present.visible = false; S.add(present); box(.34, .14, .34, 0xffd35c, 0, .22, 0, present); box(.3, .3, .3, 0x58d0e8, 0, 0, 0, present);
  const nearCar = () => cars.find(c => Math.hypot(player.root.position.x - c.position.x, player.root.position.z - c.position.z) < 3.5);
  const spotBy = (c, lx, lz) => [c.position.x + lx * Math.cos(c.rotation.y) + lz * Math.sin(c.rotation.y), c.position.z - lx * Math.sin(c.rotation.y) + lz * Math.cos(c.rotation.y)];
  const show = (c, v) => c.shell.forEach(m => (m.visible = v));
  function vehicle() {
    for (const k in keys) keys[k] = false;
    if (board || state !== "walk" && state !== "party") return;
    if (driving) {
      const at = [-1.7, 1.7].map(z => spotBy(ride, -.2, z)).find(([x, z]) => tryStep(x, z, -1) !== null);
      if (!at || Math.abs(speed) > 1) return say("Stop somewhere clear before getting out.");
      driving = false; speed = 0; cab.g.visible = false; show(ride, true); board = { t: 0, leaving: true, from: spotBy(ride, -.2, -.4), via: [], to: at }; yaw = heading - Math.PI / 2; pitch = 0; follow(at[0], at[1], -1, 5);
    } else {
      const c = nearCar(); if (!c) return say(`Your car is ${Math.round(Math.hypot(pos.x - pink.position.x, pos.z - pink.position.z))} m away.`);
      ride = c; ride.taken = true; heading = c.rotation.y;
      const lz = (pos.x - c.position.x) * Math.sin(heading) + (pos.z - c.position.z) * Math.cos(heading), door = spotBy(c, -.2, -1.45);
      board = { t: 0, from: [pos.x, pos.z], via: lz > 0 ? [spotBy(c, -2.8, 1.6), spotBy(c, -2.8, -1.6)] : [], to: door };
    }
    thunk(); player.root.visible = true; buttons();
  }
  function boarding(dt) {
    const b = board; b.t += dt; ride.door.rotation.y = -1.1 * Math.max(0, Math.min(1, b.t * 2.5, (2.4 - b.t) * 3));
    const k = Math.min(1, Math.max(0, (b.t - (b.leaving ? .5 : 0)) / 1.1)), seat = spotBy(ride, -.2, -.4), sit = !b.leaving && b.t > 1.3, u = Math.min(1, Math.max(0, (b.t - 1.3) / .6));
    const way = [b.from, ...b.via, b.to], f = k * (way.length - 1), n = Math.min(way.length - 2, Math.floor(f)), m = f - n;
    const x = way[n][0] + (way[n + 1][0] - way[n][0]) * m + (sit ? (seat[0] - b.to[0]) * u : 0), z = way[n][1] + (way[n + 1][1] - way[n][1]) * m + (sit ? (seat[1] - b.to[1]) * u : 0);
    player.anim = sit ? "sit" : "walk"; player.root.position.set(x, -1, z); player.root.rotation.y = heading + Math.PI / 2;
    if (b.t < 2.4) return;
    board = null; thunk(); player.anim = "idle";
    if (b.leaving) { pos.set(b.to[0], .9, b.to[1]); feet = -1; yaw = heading - Math.PI / 2; }
    else { driving = true; inside = false; yaw = heading - Math.PI / 2; pitch = 0; follow(ride.position.x, ride.position.z, -1, 7); player.root.visible = false; say("Joystick or WASD to drive. Change view shows the dashboard."); }
    buttons();
  }
  const jump = () => { if (!driving && jy === 0) { vy = 4.5; crouch = false; } };
  function interact() {
    if (state === "party" && !inHouse() && !driving && !mallSpot() && !nearCar()) return;
    const here = mallSpot(); if (here) return here[1]();
    if (driving || (state === "walk" && nearCar())) return vehicle();
    if (state === "walk" && near) return knock();
    if (state !== "party") return;
    const p = player.root.position, d = o => Math.hypot(p.x - o.x, p.z - o.z);
    if (d(cake.position) < 3) return singNow();
    if (d(toni.root.position) < 2 || d(dad.root.position) < 2 || d(mum.root.position) < 2) return talk();
    const i = guests.findIndex(g => d(g.root.position) < 2); if (i >= 0) { say(chat[i]); if (chat[i]) aloud(guests[i], chat[i].split(": ")[1], 1.2); cast.click(guests[i].head); return; }
    const box = clicks.find(o => d(o.position) < 1.8); box?.children[0]?.userData.fn?.();
  }
  // shopping mall
  skin(box(48, .08, 24, 0xe8e4dc, 68, -.97, 92), "brick", 12, 8); box(50, .06, 6.6, 0x50535c, 68, -.99, 76.6); for (let x = 46; x < 92; x += 5) box(.12, .02, 4, 0xffffff, x, -.94, 76.5);
  const stone = 0xe9e2d6; wall(48, 6, .4, stone, 68, 2, 104); wall(.4, 6, 24, stone, 44, 2, 92); wall(.4, 6, 24, stone, 92, 2, 92);
  [54.5, 81.5].forEach(x => { const pane = wall(21, 4.6, .2, 0x9fd0ee, x, 1.3, 80); pane.material = new T.MeshStandardMaterial({ color: 0x9fd0ee, transparent: true, opacity: .3, metalness: .8, roughness: .05 }); for (let i = -10; i <= 10; i += 3.5) box(.12, 4.6, .3, 0x333a48, x + i, 1.3, 80); });
  box(48, 1.6, .5, 0x26324a, 68, 4.3, 80); box(48.5, .3, 24.5, 0xd9d3c8, 68, 5.15, 92).castShadow = false; sign("CITY MALL", 11, 68, 4.3, 79.72).rotation.y = Math.PI;
  const depts = [["BABY", 0xf2a7b9, "rattle", ["Activity rattle", "Baby bottle set", "Teething ring"]], ["KIDS CLOTHING", 0x4f8fe8, "shirt", ["Party shirt", "Flower dress", "Cosy hoodie"]], ["SHOES", 0xe8e2d0, "shoe", ["White sneakers", "Party shoes", "Rain boots"]], ["TOYS", 0xff6f61, "toy", ["Toy car", "Building blocks", "Stacking tower"]], ["PLUSH", 0xb9854f, "teddy", ["Teddy bear", "Bunny", "Puppy"]], ["BOOKS", 0x58a86a, "book", ["Storybook", "Colouring book", "ABC book"]], ["SCHOOL BAGS", 0xa66ae0, "bag", ["Backpack", "Lunch bag", "Pencil case"]],
    ["ELECTRONICS", 0x30343f, "gadget", ["Kids tablet", "Headphones", "Night camera"]], ["WATCHES", 0xd9a93c, "watch", ["Kids watch", "Bracelet", "Hair clips"]], ["GIFTS", 0xe8485a, "gift", ["Surprise box", "Music box", "Party set"]], ["SUPERMARKET", 0xf0a020, "fruit", ["Fruit basket", "Juice pack", "Cookies"]], ["HOME", 0x6fbfb0, "lamp", ["Night light", "Soft blanket", "Cushion"]], ["FASHION", 0x8d4a6f, "shirt", ["Scarf set", "Jacket", "Sun hat"]]];
  const goods = [], shelf = [];
  const model = (i, p, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); const { kind, c, n } = goods[i], v = n % 3, k = [c, 0xffd35c, 0x6fd3ff][v];
    if (kind === "teddy") { ball(.2, k, 0, .2, 0, g); ball(.15, k, 0, .48, 0, g); [-.1, .1].forEach(e => { ball(.06, k, e, v === 1 ? .7 : .6, 0, g).scale.y = v === 1 ? 2.2 : 1; ball(.022, 0x111111, e * .5, .51, -.14, g); }); }
    else if (kind === "shoe") [-.14, .14].forEach(e => { box(.18, .12, .4, k, e, .08, 0, g); box(.2, .05, .44, 0xffffff, e, .02, 0, g); ball(.11, k, e, .14, .08, g); });
    else if (kind === "shirt") { cyl(.02, .02, .5, 0x999999, 0, .25, 0, g); cyl(.16, v === 1 ? .34 : .2, .46, k, 0, .55, 0, g); [-.2, .2].forEach(e => box(.1, .26, .12, k, e, .62, 0, g).rotation.z = e * 2); }
    else if (kind === "book") { box(.34, .46, .08, k, 0, .24, 0, g); box(.2, .1, .02, 0xffffff, 0, .34, -.05, g); }
    else if (kind === "toy") { if (v === 0) { box(.5, .16, .24, k, 0, .14, 0, g); box(.24, .14, .22, 0x9fd0ee, 0, .28, 0, g); [-.17, .17].forEach(e => cyl(.08, .08, .3, 0x222222, e, .08, 0, g).rotation.x = 1.57); } else [0, 1, 2].forEach(j => box(.24 - j * .04, .16, .24 - j * .04, [0xff6f61, 0x4f8fe8, 0xffd35c][j], 0, .08 + j * .16, 0, g)); }
    else if (kind === "bag") { box(.38, .42, .2, k, 0, .22, 0, g); box(.26, .18, .06, 0xffffff, 0, .16, -.12, g); mesh(new T.TorusGeometry(.1, .025, 8, 16, Math.PI), k, 0, .43, 0, g); }
    else if (kind === "gadget") { box(.4, .3, .04, 0x15161a, 0, .2, 0, g); box(.34, .24, .02, k, 0, .2, -.03, g); }
    else if (kind === "watch") { mesh(new T.TorusGeometry(.14, .035, 8, 24), k, 0, .18, 0, g); cyl(.08, .08, .05, 0xfff6d8, 0, .32, 0, g).rotation.x = 1.57; }
    else if (kind === "fruit") { cyl(.24, .18, .14, 0x8a5a3b, 0, .07, 0, g); [0, 1, 2, 3, 4].forEach(j => ball(.09, [0xe8485a, 0xf0a020, 0x9acd32][(j + v) % 3], Math.cos(j * 1.3) * .12, .2, Math.sin(j * 1.3) * .12, g)); }
    else if (kind === "lamp") { cyl(.04, .1, .3, 0x8a5a3b, 0, .15, 0, g); cyl(.1, .22, .22, k, 0, .4, 0, g); }
    else if (kind === "rattle") { cyl(.035, .035, .3, k, 0, .16, 0, g); mesh(new T.TorusGeometry(.12, .045, 8, 20), k, 0, .4, 0, g); }
    else { box(.34, .3, .34, k, 0, .16, 0, g); box(.36, .06, .08, 0xffffff, 0, .32, 0, g); box(.08, .31, .36, 0xffffff, 0, .16, 0, g); }
    return g; };
  depts.forEach(([title, c, kind, names], d) => { const x = d < 7 ? 47.5 + d * 6.8 : [49, 56, 63, 73, 80, 87][d - 7], z = d < 7 ? 102 : 93;
    wall(4.4, .9, .9, 0xf6f4ef, x, -.55, z); box(4.4, .12, 1, c, x, -.1, z); [-2.15, 2.15].forEach(e => box(.1, 2.8, .1, 0x333a48, x + e, .4, z + .4)); sign(title, 4.4, x, 1.9, z + .35).rotation.y = Math.PI;
    names.forEach((label, n) => { const i = goods.push({ label, kind, c, n, price: 15 + ((d * 7 + n * 11) % 9) * 5, dept: title }) - 1, px = x + (n - 1) * 1.35, m = model(i, S, px, -.02, z); shelf.push({ x: px, z: z - 1, i }); on(m, () => Math.hypot(pos.x - px, pos.z - z) < 4 && examine(i)); }); });
  [85, 89].forEach(x => { solids.push([x - .7, x + .7, 83.3, 84.7]); cyl(.7, .7, .08, 0xf1e9da, x, -.15, 84); cyl(.08, .2, .8, 0x333a48, x, -.55, 84); ball(.14, 0xf0a020, x, -.02, 84); [-1.1, 1.1].forEach(e => cast.person({ x: x + e, z: 84, face: -e, shirt: e > 0 ? 0x46b98a : 0xe8618c, anim: "sit" })); });
  sign("FOOD COURT", 5, 87, 1.9, 82).rotation.y = Math.PI;
  wall(3, 1, .9, 0x26324a, 68, -.5, 87); box(.5, .3, .4, 0x111111, 68.8, .15, 87);
  const cashier = cast.person({ x: 68, z: 88, face: Math.PI, shirt: 0x26324a, anim: "talk" });
  for (let i = 0; i < 7; i++) cast.person({ shirt: [0xe8618c, 0x4f8fe8, 0x46b98a, 0xf0b840, 0x8d86d6][i % 5], size: i % 3 === 2 ? .75 : .9 + (i % 3) * .1, path: { ...cast.walk(1.2 + (i % 2), (i % 2 ? .4 : .28), i), cx: 49 + i * 6.3, cz: i % 2 ? 88.5 : 97 } });
  let coins = 800; const basket = [], bags = [], boot = [];
  const card = el("div", "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(320px,82vw);max-height:80vh;overflow:auto;display:none;background:#1b1a45f2;color:#fff6e4;border:1px solid #ffd27a;border-radius:18px;padding:14px;text-align:center;font:14px system-ui;z-index:5");
  const dialog = (title, body, actions) => { card.textContent = ""; card.style.display = "block"; el("h3", "margin:4px", title, card); el("p", "margin:6px;white-space:pre-line", body, card); actions.concat([["Close", null]]).forEach(([t, fn]) => btn(t, () => { card.style.display = "none"; fn?.(); }, card)); };
  const total = () => basket.reduce((n, b) => n + goods[b.i].price * b.qty, 0), count = () => basket.reduce((n, b) => n + b.qty, 0);
  function add(i, who) { if (total() + goods[i].price > coins) return say("Not enough coins for that."); const b = basket.find(b => b.i === i && b.who === who); if (b) b.qty++; else basket.push({ i, who, qty: 1 }); say(`${goods[i].label} added for ${who}. Basket: ${total()} coins.`); buttons(); }
  function examine(i) { const g = goods[i]; dialog(`${g.label} · ${g.price} coins`, `From ${g.dept.toLowerCase()}. A gift to unwrap with a big smile.\nYou have ${coins} coins.`, [["For Demilade", () => add(i, "Demilade")], ["For Toni", () => add(i, "Toni")]]); }
  function showBasket() { const lines = basket.map(b => `${b.qty} × ${goods[b.i].label} for ${b.who} (${b.qty * goods[b.i].price})`).join("\n");
    dialog(`Basket: ${total()} coins`, lines || "Your basket is empty.", basket.flatMap(b => [[`+ ${goods[b.i].label}`, () => { add(b.i, b.who); showBasket(); }], [`− ${goods[b.i].label}`, () => { if (!--b.qty) basket.splice(basket.indexOf(b), 1); buttons(); showBasket(); }]])); }
  function checkout() { aloud(cashier, `That will be ${total()} coins, please.`, 1.1); dialog(`Pay ${total()} coins`, `${count()} item(s) at the counter.`, [["Pay", () => { tone(1200, 0, .15, .2); tone(1600, .15, .2, .2); later.push([.4, () => aloud(cashier, "Thank you. Enjoy your gifts!", 1.1)]); coins -= total(); basket.splice(0).forEach(({ i, who, qty }) => { for (let q = 0; q < qty; q++) { const bag = new T.Group(); box(.34, .36, .22, who === "Toni" ? 0xff8fb0 : 0x6fd3ff, 0, -.18, 0, bag); model(i, bag, 0, -.02, 0).scale.setScalar(.55); bag.userData = { who, label: goods[i].label }; bags.push(bag); } }); hold(); say("Thank you! Your gifts are in the bags."); buttons(); }], ["View basket", showBasket]]); }
  const hold = () => bags.forEach((b, n) => { player.arms[n % 2][1].add(b); b.position.set((n % 2 ? .1 : -.1), -.42, (Math.floor(n / 2) % 3) * .25 - .2); });
  function trunk(store) { thunk(); later.push([1.5, thunk]); ride = pink; pink.boot.rotation.z = -1.2;
    if (store) bags.splice(0).forEach(b => { boot.push(b); pink.add(b); b.position.set(-1.6, .25, -.45 + (boot.length % 4) * .3); }); else { boot.splice(0).forEach(b => bags.push(b)); hold(); }
    say(store ? "Gifts stored safely in your boot." : "You have your gifts."); setTimeout(() => { pink.boot.rotation.z = 0; buttons(); }, 1500); }
  const guard = cast.person({ x: 63, z: 82.5, shirt: 0x1d2b4f, pants: 0x14141c, anim: "idle" });
  const zone = box(7, .03, 1.6, 0xff2020, 68, -.9, 80.9); zone.material = new T.MeshBasicMaterial({ color: 0xff2020 }); zone.visible = false;
  let warned = -1e4;
  function alarm() { zone.visible = true; guard.goal = [player.root.position.x - 1, Math.max(82, player.root.position.z + .3)]; if (performance.now() - warned < 3000) return; warned = performance.now(); aloud(guard, "Excuse me. You still have unpaid items. Please return to the checkout.", .8); [0, .25, .5].forEach(t => tone(880, t, .18, .07));
    dialog("Just a moment, please", "Guard: Excuse me, you still have unpaid items in your basket. The checkout is right over here.", [["Return to checkout", () => { pos.x = player.root.position.x; say("The checkout is straight ahead, at the dark counter."); }], ["View basket", showBasket]]); }
  // overlap depth between two rotated boxes [x, z, halfLength, halfWidth, angle]; 0 means not touching
  const depth = (a, b) => { let least = 1e9; for (const t of [a[4], a[4] + Math.PI / 2, b[4], b[4] + Math.PI / 2]) { const ux = Math.cos(t), uz = -Math.sin(t), reach = o => Math.abs(Math.cos(o[4] - t)) * o[2] + Math.abs(Math.sin(o[4] - t)) * o[3];
      const gap = reach(a) + reach(b) - Math.abs((b[0] - a[0]) * ux + (b[1] - a[1]) * uz); if (gap <= 0) return 0; least = Math.min(least, gap); } return least; };
  const bodyOf = c => [c.position.x, c.position.z, 2.05, .9, c.rotation.y];
  function crash(x, z, h) {
    const me = [x, z, 2.05, .9, h], ex = Math.abs(Math.cos(h)) * 2.05 + Math.abs(Math.sin(h)) * .9, ez = Math.abs(Math.sin(h)) * 2.05 + Math.abs(Math.cos(h)) * .9;
    let sum = Math.max(0, -48 - (x - ex)) + Math.max(0, x + ex - 190) + Math.max(0, -16 - (z - ez)) + Math.max(0, z + ez - 108);
    for (const s of solids) if (!s.up) sum += depth(me, [(s[0] + s[1]) / 2, (s[2] + s[3]) / 2, Math.max(.05, (s[1] - s[0]) / 2 - .25), Math.max(.05, (s[3] - s[2]) / 2 - .25), 0]);
    for (const c of [pink, ...parked, ...traffic]) if (c !== ride) sum += depth(me, bodyOf(c));
    for (const p of walkers) sum += depth(me, [p.x, p.z, .28, .28, 0]);
    return sum;
  }
  // fraction of the way from the head to the wanted camera spot that is free (spring arm)
  function sweep(p, q, pad = .25) { let best = 1;
    for (const b of occluders) { let t0 = 0, t1 = 1;
      for (let k = 0; k < 3 && t0 <= t1; k++) { const lo = b[k * 2] - pad, hi = b[k * 2 + 1] + pad, v = q[k] - p[k];
        if (Math.abs(v) < 1e-6) { if (p[k] < lo || p[k] > hi) t1 = -1; } else { const u = (lo - p[k]) / v, w = (hi - p[k]) / v; t0 = Math.max(t0, Math.min(u, w)); t1 = Math.min(t1, Math.max(u, w)); } }
      if (t0 <= t1 && t0 > 0 && t0 < best) best = t0; }
    return best; }
  let arm = 1;
  function camSpot(x, z, base, dist) { const under = (Math.abs(x) < 8.3 && z < 0 && z > -15.8) || (Math.abs(x - 68) < 24 && z > 80 && z < 104) || (Math.abs(x - 170) < 3.5 && z > 80 && z < 88);
    const p = [x, base + 1.7, z], q = [x + Math.sin(yaw) * dist, base + (under ? 2.4 : 2.8) + pitch * (under ? .8 : 3), z + Math.cos(yaw) * dist]; return { p, q, t: sweep(p, q) }; }
  function follow(x, z, base, dist, dt = 1) { const { p, q, t } = camSpot(x, z, base, dist);
    arm = t < arm ? t : Math.min(t, arm + dt * 2.5);  // pull in at once, ease back out
    C.position.set(p[0] + (q[0] - p[0]) * arm, p[1] + (q[1] - p[1]) * arm, p[2] + (q[2] - p[2]) * arm);
    const close = arm * dist < 1.1; if (!driving && !board) player.root.visible = !close;  // never look out from inside your own head
    if (close) C.lookAt(x - Math.sin(yaw) * 3, base + 1.4, z - Math.cos(yaw) * 3); else C.lookAt(x, base + 1.4, z); }
  const dropped = []; let wasIn = false;
  const inHouse = () => !driving && Math.abs(pos.x) < 8.2 && pos.z < 0 && pos.z > -15.8;
  // fixed places on the floor beside the cake, so gifts never overlap
  const slots = [-9.15, -9.8, -10.45, -8.5, -7.9].flatMap(z => Array.from({ length: 11 }, (_, i) => [3.2 + i * .44, z]));
  function place(list) {
    if (!inHouse() || board) return;
    list.forEach(b => { const n = bags.indexOf(b); if (n < 0) return; const used = dropped.map(d => d.userData.slot), slot = slots.findIndex((s, k) => !used.includes(k) && tryStep(s[0], s[1], -.92) !== null);
      if (slot < 0) return say("The gift area is full."); bags.splice(n, 1); b.userData.slot = slot; S.add(b); b.position.set(slots[slot][0], -.54, slots[slot][1]); b.rotation.set(0, 0, 0); dropped.push(b); thunk(); say(`${b.userData.label} for ${b.userData.who} is in the gift area beside the cake.`); });
    hold(); buttons();
  }
  function dropGift() {
    if (!inHouse() || board) return; if (!bags.length) return say("You have no gifts in your hands.");
    dialog("Drop Gift", boot.length ? `${boot.length} more in your car boot.` : "Choose a gift, or place them all.", [["Drop all gifts", () => place([...bags])], ...bags.map(b => [`${b.userData.label} for ${b.userData.who}`, () => { place([b]); if (bags.length) dropGift(); }])]);
  }
  function pickUp(b) { tone(700, 0, .1, .15); dropped.splice(dropped.indexOf(b), 1); bags.push(b); hold(); say(`You picked up the ${b.userData.label}.`); buttons(); }
  let stuck = 0, safeIn = 0; const safe = [[171, 76, -1]];
  const roomAt = (x, z, h) => [0, 1, 2, 3, 4, 5, 6, 7].filter(i => tryStep(x + Math.cos(i * .785) * .3, z + Math.sin(i * .785) * .3, h) !== null).length;
  function unstick() { stuck = 0; const s = [...safe].reverse().find(p => Math.hypot(p[0] - pos.x, p[1] - pos.z) > .8) || safe[0]; pos.x = s[0]; pos.z = s[1]; feet = s[2]; jy = vy = 0; resting = null; player.root.rotation.x = 0; say("Moved you back to a clear spot."); buttons(); }
  function mallSpot() {
    if (driving || board) return null; const p = player.root.position, d = (x, z) => Math.hypot(p.x - x, p.z - z), back = spotBy(pink, -2.5, 0);
    const near2 = dropped.find(b => d(b.position.x, b.position.z) < 1.3 && Math.abs(b.position.y - feet) < 1.5); if (near2) return ["Pick up gift", () => pickUp(near2)];
    const item = shelf.find(o => d(o.x, o.z) < .75); if (item) return ["Examine product", () => examine(item.i)];
    if (basket.length && d(68, 86) < 2) return ["Pay at checkout", checkout];
    if (d(...back) < 1.6) { if (bags.length) return ["Put gifts in boot", () => trunk(true)]; if (boot.length) return ["Take gifts out", () => trunk(false)]; }
    if (bags.length && state === "party" && inHouse() && d(dad.root.position.x, dad.root.position.z) < 2.5) return ["Give the gifts", () => { const names = bags.map(b => `${b.userData.label} for ${b.userData.who}`).join(", "); bags.splice(0).forEach((b, n) => { S.add(b); b.position.set(-2.6 + (n % 8) * .4, -.55, -5.6 - Math.floor(n / 8) * .4); }); cast.click(baby.head); cast.click(toni.head); say(`Toni: Look, Demilade! ${names}.`); applause(); buttons(); }];
    return null;
  }
  const beacon = mesh(new T.CylinderGeometry(.5, .5, 30, 12, 1, true), 0xff3b30, 0, 14, 0); beacon.material = new T.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: .35 }); beacon.visible = false;
  const gps = drive.map(root, () => [pos.x, pos.z], m => { beacon.visible = true; beacon.position.set(m[0], 14, m[1]); say("Marked. Follow the blue line on the map."); });
  const later = []; let stage = 0, music = null, track = 0;
  const giftTable = [-2.2, -14.2]; wall(2.4, .7, .8, 0xf6f4ef, giftTable[0], -.65, giftTable[1]);
  ["Grandma", "Grandpa", "Auntie", "Uncle", "Cousin", "Friend"].forEach((n, i) => (voices[n] = [guests[[0, 1, 2, 3, 4, 6][i]], [1.1, .6, 1.3, .8, 1.6, 1.45][i], .95]));
  function gifts() {
    const list = [["Grandma", "A teddy bear, for all your cuddles.", 4, "Thank you, Grandma. Look how he's watching it."], ["Grandpa", "A toy car. We'll race it together.", 3, "He'll love that."], ["Auntie", "Little shoes for your first big steps.", 2, "They're beautiful, thank you."], ["Uncle", "Building blocks, for a clever boy.", 3, "You'll have to help him build."], ["Cousin", "I picked you a storybook!", 5, "What a kind choice."], ["Friend", "Some new clothes for the birthday boy.", 1, "Thank you so much."], ["Toni", "This one is from your big sister!", 9, "Oh, Toni. He is so lucky to have you."]];
    let n = 0;
    play(list.flatMap(([who, words, dept, thanks], i) => { const g = new T.Group(), a = () => voices[who][0]; let home;
      return [ln(`gift-${i}`, who, words, () => { const p = a(); home = [p.root.position.x, p.root.position.z]; S.add(g); model(dept * 3 + (i === 1 ? 0 : i === 3 ? 1 : 0), g, 0, 0, 0); p.torso.add(g); g.position.set(0, .15, .42); p.goal = [(i % 2 ? 1 : -1) * 1.5, -5.7]; }),
        ln(`thanks-${i}`, "Mum", thanks, () => { const p = a(); S.add(g); g.position.set(giftTable[0] - .95 + n++ * .32, -.3, giftTable[1]); p.goal = home; cast.click(baby.head); })]; }), () => { stage = 2; say("All the presents are on the table."); });
  }
  const stopMusic = () => player2.pause();
  function dance() { stage = 3; state = "party"; player2.play(0); family.forEach((a, i) => { a.sing = false; a.focus = null; a.anim = a === dad ? "idle" : ["dance", "dance", "clap", "talk", "dance"][i % 5]; }); toni.anim = "dance"; say("The party music is on. Look, Toni is dancing!"); buttons(); }
  function evening() { stage = 4; player2.play(5); S.background.set(0x2a2450); S.fog.color.set(0x2a2450); sun.intensity *= .25; family.forEach(a => (a.anim = "idle"));
    play([ln("bye-1", "Mum", "Thank you, everyone, for coming to celebrate Demilade's special day. It's getting late now. We should start getting ready to go home."), ln("bye-2", "Dad", "It's been a wonderful day. Thank you all for coming!"), ln("bye-3", "Toni", "Bye bye! Thank you for coming to my brother's party!")], () => {
      guests.forEach((a, i) => later.push([1.5 + i * 3.5, () => { a.path = null; say(`${["Grandma", "Grandpa", "Auntie", "Uncle", "Cousin", "Friend", "Friend"][i]}: Goodbye! Happy birthday, Demilade.`); aloud(a, "Goodbye! Happy birthday, Demilade.", 1 + (i % 3) * .25); cast.click(a.head); a.done = () => { a.root.visible = false; if (guests.every(g => !g.root.visible)) { stopMusic(); stage = 5; say("The end of a beautiful first birthday. Goodnight, Demilade."); buttons(); } }; a.goal = [0, 1.2]; }])); });
  }
  const aloud = (a, words, pitch = 1) => { if (a) { a.sing = true; later.push([words.length * .07 + .8, () => (a.sing = false)]); } if (muted || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(words.replace(/Demilade/g, "Daymee-lahday")); u.pitch = pitch; u.volume = volume; speechSynthesis.resume?.(); speechSynthesis.speak(u); };
  const thunk = () => { tone(90, 0, .25, .35); noise(0, .45, 300); };
  const hum = (type, hz) => { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = type; o.frequency.value = hz; f.type = "lowpass"; f.frequency.value = 600; g.gain.value = 0; o.connect(f).connect(g).connect(master); o.start(); return [o, g]; };
  const [engine, engineGain] = hum("sawtooth", 45), [, buzzGain] = hum("square", 160);
  // living room television
  wall(2.4, .6, .5, 0x2a201c, -4, -.62, -1.1); box(2.3, 1.35, .1, 0x111114, -4, .4, -1.05);
  const tvCanvas = document.createElement("canvas"); tvCanvas.width = 320; tvCanvas.height = 180; const tvTex = new T.CanvasTexture(tvCanvas), tv = new T.Mesh(new T.PlaneGeometry(2.15, 1.2), new T.MeshBasicMaterial({ map: tvTex })); tv.position.set(-4, .4, -1.11); tv.rotation.y = Math.PI; S.add(tv);
  let channel = 0, tvTick = 0; const channels = ["Cartoons", "Nature", "Music", "Off"];
  const onSofa = () => resting?.[0] === "Sit on the sofa";
  const zap = () => { if (!onSofa()) return say("Sit on the sofa to use the TV remote."); channel = (channel + 1) % 4; thunk(); say(`TV: ${channels[channel]}`); }; on(tv, () => inHouse() && zap());
  function drawTV(t) { const g = tvCanvas.getContext("2d"), dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    g.fillStyle = ["#8fd8ff", "#1d5a43", "#2a1650", "#050506"][channel]; g.fillRect(0, 0, 320, 180);
    if (channel === 0) { g.fillStyle = "#6fbf5a"; g.fillRect(0, 140, 320, 40); dot(280, 35, 22, "#ffd35c"); const x = 40 + (t * 70) % 240, y = 115 - Math.abs(Math.sin(t * 4)) * 45; dot(x, y, 26, "#ff6f91"); dot(x - 8, y - 6, 5, "#111"); dot(x + 10, y - 6, 5, "#111"); }
    if (channel === 1) for (let i = 0; i < 7; i++) dot((t * 30 + i * 53) % 340, 50 + Math.sin(t + i) * 30 + (i % 3) * 30, 9, "#ffb347");
    if (channel === 2) for (let i = 0; i < 14; i++) { g.fillStyle = `hsl(${i * 26},80%,60%)`; const h = 30 + Math.abs(Math.sin(t * 3 + i)) * 110; g.fillRect(12 + i * 22, 170 - h, 16, h); }
    g.fillStyle = "#fff"; g.font = "bold 16px system-ui"; if (channel < 3) g.fillText(channels[channel], 10, 22); tvTex.needsUpdate = true; }
  // seats and beds: [label, x, z, height, facing, lying]
  const rests = [["Sit on the sofa", -3.45, -4.95, -.47, 0], ["Sit on the sofa", -4.55, -4.95, -.47, 0], ["Sit at the table", 5, -2.6, -.45, Math.PI], ["Sit at the table", 3.6, -4, -.45, Math.PI / 2], ["Lie on the bed", 168, 85, -.2, Math.PI, true], ["Lie on the bed", 6.6, -4.9, 4.1, 0, true], ["Lie on the bed", -.5, -10.8, 4.15, 0, true]];
  let resting = null;
  const getUp = () => { resting = null; player.root.rotation.x = 0; player.anim = "idle"; buttons(); };
  const rest = r => { resting = r; player.root.rotation.order = "YXZ"; say("Move to stand up."); buttons(); };
  const restSpot = () => !driving && !resting && rests.find(r => Math.hypot(pos.x - r[1], pos.z - r[2]) < 1.6 && (r[3] > 2) === (feet > 2) && !cast.people().some(a => a !== player && a.root.visible && (a.seated || a.anim === "sit") && Math.hypot(a.root.position.x - r[1], a.root.position.z - r[2]) < .7));
  function takeSeat(a, x, z, face) { if (!a.root.visible) return; a.seated = true; a.path = null; a.goal = [x, z]; a.done = () => { a.anim = "sit"; a.root.position.set(x, -.47, z); a.root.rotation.y = face; }; }
  // everyone turns to whoever matters right now
  const lookAtThis = new T.Vector3(); let watch = null, speaker = null, murmur = 4, lateGuest = null;
  const attend = (who, seconds) => (watch = { who, t: seconds });
  function newArrival() { if (lateGuest) return; lateGuest = cast.person({ x: 0, z: 1.4, shirt: 0xf0b840, pants: 0x35406b }); guests.push(lateGuest); family.push(lateGuest); thunk(); lateGuest.goal = [1.4, -3]; attend(lateGuest, 6); aloud(lateGuest, "Hello everyone! Sorry I am late. Happy birthday!", 1.2); say("A new guest has arrived!"); later.push([7, () => { takeSeat(guests[1], -4.55, -4.95, 0); takeSeat(guests[2], 5, -5.4, 0); }]); }
  // cutting the cake: the knife presses through, then a layered slice comes out on a plate
  const knife = new T.Group(); box(.04, .1, .62, 0xdfe6ee, 0, 0, 0, knife); box(.07, .07, .24, 0x8a5a3b, 0, .02, .42, knife); knife.visible = false; cake.add(knife);
  const piece = new T.Group(); cyl(.3, .3, .03, 0xffffff, 0, -.02, .1, piece); [[0xffe9c4, .05], [0xc76b4a, .13], [0xffe9c4, .21], [0xffd9e4, .28]].forEach(([c, y]) => mesh(new T.CylinderGeometry(.34, .34, .075, 12, 1, false, -.3, .6), c, 0, y, -.08, piece)); ball(.045, 0xe8485a, 0, .36, .18, piece); piece.visible = false; cake.add(piece);
  let cutting = 0;
  function cutCake() { if (cutting) return; cutting = .001; mum.goal = [-1.35, -6.4]; dad.goal = [1.35, -6.4]; attend(cake, 8); say("Mum and Dad help Demilade cut the cake."); aloud(mum, "Gently now. Let's cut it together.", 1.25); }
  const spotFree = (a, x, z, y) => tryStep(x, z, y) !== null && !family.concat(player).some(o => o !== a && o.root.visible && Math.abs(o.root.position.y - y) < 1.2 && (Math.hypot(o.root.position.x - x, o.root.position.z - z) < .75 && !o.goal || o.goal && Math.hypot(o.goal[0] - x, o.goal[1] - z) < .75));
  function separate() {
    const all = cast.people().filter(a => a.root.visible && !a.path), fixed = a => a === player || a.seated || a.anim === "sit";
    for (const a of all) { if (!a.goal || a.checked === a.goal) continue; const [gx, gz] = a.goal, y = a.root.position.y;
      for (let k = 0; k < 40 && !spotFree(a, a.goal[0], a.goal[1], y); k++) a.goal = [gx + Math.cos(k * 2.4) * (.5 + k * .06), gz + Math.sin(k * 2.4) * (.5 + k * .06)];
      a.checked = a.goal; }
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j], p = a.root.position, q = b.root.position; if (Math.abs(p.y - q.y) > 1.2) continue;
      let dx = q.x - p.x, dz = q.z - p.z, n = Math.hypot(dx, dz); const need = .72; if (n >= need) continue; if (n < .01) { dx = 1; dz = 0; n = 1; }
      const push = (need - n), fa = fixed(a), fb = fixed(b); if (fa && fb) continue;
      const move = (o, s) => { const nx = o.root.position.x + dx / n * s, nz = o.root.position.z + dz / n * s; if (tryStep(nx, nz, o.root.position.y) !== null) { o.root.position.x = nx; o.root.position.z = nz; return true; } return false; };
      const okA = !fa && move(a, -push * (fb ? 1 : .5)), okB = !fb && move(b, push * (fa ? 1 : .5));
      if (!okA && !fb) move(b, push); else if (!okB && !fa) move(a, -push); }
  }
  function extras(dt, now) {
    separate();
    engine.frequency.value = 45 + Math.abs(speed) * 14; engineGain.gain.value = driving ? .05 + Math.abs(speed) * .006 : 0;
    if (zone.visible && (!basket.length || player.root.position.z > 83.5)) { zone.visible = false; guard.goal = [63, 82.5]; card.style.display = "none"; }
    buzzGain.gain.value = zone.visible && Math.floor(now / 220) % 2 ? .12 : 0;
    if ((tvTick -= dt) < 0) { tvTick = .1; drawTV(now / 1000); if (inHouse() && Math.hypot(pos.x + 4, pos.z + 1.1) < 4.5 && channel < 3 && state === "party" && Math.random() < .25) tone([660, 330, 523][channel] * (1 + Math.floor(Math.random() * 3) / 4), 0, .12, .03, "triangle"); }
    if (watch && (watch.t -= dt) <= 0) watch = null;
    const who = watch?.who || speaker;
    if (who) { if (who === cake) lookAtThis.set(0, .6, -7); else if (who === player) lookAtThis.set(pos.x, feet + 1.8, pos.z); else who.head.getWorldPosition(lookAtThis); family.forEach(a => { if (a !== who && state !== "photo") { a.focus = lookAtThis; a.auto = false; } else if (a === who) { a.focus = null; } }); }
    else family.forEach(a => { if (a.focus === lookAtThis) a.focus = null; });
    if ((murmur -= dt) < 0) { murmur = 7; const near = state === "party" && inHouse() && !window.speechSynthesis?.speaking && guests.find(a => a.anim === "talk" && a.root.visible && Math.hypot(a.root.position.x - pos.x, a.root.position.z - pos.z) < 4); if (near) aloud(near, ["What a lovely party.", "He has grown so fast.", "Have you seen the cake?", "Look at that little smile."][Math.floor(Math.random() * 4)], near === guests[1] ? .7 : 1.3); }
    if (resting) { const [, x, z, y, face, lying] = resting; if (keys.w || keys.a || keys.s || keys.d || Math.hypot(...stick) > .2) getUp(); else { player.anim = lying ? "idle" : "sit"; player.root.position.set(x, y, lying ? z + (face ? -.9 : .9) : z); player.root.rotation.set(lying ? -Math.PI / 2 : 0, face, 0); } }
    if (cutting) { cutting += dt; knife.visible = cutting > 1.5 && cutting < 5; knife.position.set(cutting < 3.3 ? -.12 : .12, 2.35 - Math.min(1, Math.abs(Math.sin((cutting - 1.5) * 1.75))) * 1.0, .55);
      if (knife.visible && Math.floor(cutting * 3) !== Math.floor((cutting - dt) * 3)) noise(0, .12, 2500);
      if (cutting > 5) { piece.visible = true; const k = Math.min(1, (cutting - 5) / 1.5); piece.position.set(k * .35, 1.27 - k * .22, .45 + k * .8); }
      if (cutting > 7) { cutting = 0; applause(); aloud(toni, "Yay! Cake for everyone!", 1.7); say("The first slice! Happy birthday, Demilade."); family.forEach(a => a.react = 0); cast.click(baby.head); buttons(); } }
  }
  function buttons() {
    shown = []; fillBar(); if (driving || shown.length <= 3) return;
    const rank = t => { const i = [/hear the family/, /Skip|Stand up/, /ENTER|Knock|Examine|Pay|boot|Pick up|Give/, /Sing|Change channel|Sit|Lie/, /DROP|Cut the cake|gifts/].findIndex(r => r.test(t)); return i < 0 ? 9 : i; };
    const sorted = [...shown].sort((a, b) => rank(a[0]) - rank(b[0])), more = el("div", `flex-basis:100%;order:-1;display:${moreOpen ? "flex" : "none"};flex-wrap:wrap;gap:6px;justify-content:center;max-height:40vh;overflow:auto`, "", bar);
    sorted.slice(0, 2).forEach(([, b]) => bar.appendChild(b)); sorted.slice(2).forEach(([, b]) => more.appendChild(b));
    const toggle = btn("More ▾", () => { moreOpen = !moreOpen; more.style.display = moreOpen ? "flex" : "none"; });
  }
  function fillBar() {
    bar.textContent = ""; const roam = state === "walk" || state === "party"; if (!roam) { stick = [0, 0]; knob.style.transform = ""; } pad.style.display = roam && touch ? "block" : "none"; acts.style.display = roam && !driving ? "flex" : "none";
    const hold = (t, k) => { const b = btn(t, null); b.onpointerdown = () => (keys[k] = true); b.onpointerup = b.onpointerleave = b.onpointercancel = () => (keys[k] = false); };
    if (board) return;
    if (blocked && state === "song") btn("▶ Tap to hear the family sing", playFamily);
    const here = mallSpot(); if (here) btn(here[0] + " (E)", here[1]);
    if (onSofa()) btn("📺 Change channel", zap);
    const seat = restSpot(); if (seat) btn(seat[0], () => rest(seat)); if (resting) btn("Stand up", getUp);
    if (inHouse() && state === "party") { if (stage >= 1) btn("🔪 Cut the cake", cutCake); }
    if (bags.length && inHouse()) btn("🎁 DROP BIRTHDAY GIFT (G)", dropGift).style.fontWeight = "700";
    if ((state === "party" || state === "after") && inHouse()) { const next = [null, ["Open the gifts", gifts], ["Start the party music", dance], ["Evening: say goodbye", evening]][stage]; if (next) btn(next[0], next[1]);
      }
    if (basket.length) btn(`Basket (${count()})`, showBasket);
    if (driving && !touch) { btn("Exit car (F)", vehicle); btn("Change view (V)", () => (inside = !inside)); return; }
    if (driving) { hold("Steer left", "a"); hold("Steer right", "d"); hold("Accelerate", "w"); hold("Brake", " "); hold("Reverse", "s"); btn("Exit car (F)", vehicle); btn("Change view (V)", () => (inside = !inside)); return; }
    
    if ((state === "walk" || state === "party") && nearCar()) btn("ENTER VEHICLE (F)", vehicle);
    if (state === "walk" && near) btn("Press E to knock", knock);
    if (state === "party" && inHouse()) { btn("Interact (E)", interact); btn("Talk with the family", talk); btn("📸 Take family photo", takePhoto); btn("🎵 Sing Happy Birthday", singNow).style.fontWeight = "700"; }
    if (state === "talk") btn("Skip line", () => { hush(); line.t = 99; });
    if (state === "after" && inHouse()) { btn("Replay the song", sing); btn("🔪 Cut the cake", cutCake); btn("Keep exploring", () => { state = "party"; buttons(); }); }
  }
  const pad = el("div", "position:absolute;left:max(18px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));width:110px;height:110px;border-radius:50%;border:2px solid #ffd27a;background:#1b1a4555;touch-action:none;user-select:none");
  const knob = el("div", "position:absolute;left:33px;top:33px;width:44px;height:44px;border-radius:50%;background:#ffd27a;pointer-events:none", "", pad);
  const push = ev => { const r = pad.getBoundingClientRect(); let x = (ev.clientX - r.left - 55) / 45, y = (ev.clientY - r.top - 55) / 45; const n = Math.max(1, Math.hypot(x, y)); stick = Math.hypot(x, y) < .2 ? [0, 0] : [x / n, y / n]; knob.style.transform = `translate(${stick[0] * 33}px,${stick[1] * 33}px)`; };
  pad.onpointerdown = ev => { pad.setPointerCapture(ev.pointerId); push(ev); }; pad.onpointermove = ev => pad.hasPointerCapture(ev.pointerId) && push(ev); const halt = () => { stick = [0, 0]; knob.style.transform = ""; }; pad.onpointerup = pad.onpointercancel = pad.onlostpointercapture = halt; window.addEventListener("blur", () => { halt(); for (const k in keys) keys[k] = false; });
  const acts = el("div", "position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;user-select:none");
  const icon = (label, d, fn) => { const b = el("button", round + ";width:44px;height:44px;transition:transform .1s", "", acts); b.setAttribute("aria-label", label); b.title = label;
    b.innerHTML = `<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
    b.onpointerdown = ev => { ev.preventDefault(); b.style.transform = "scale(.86)"; fn(b); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => (b.style.transform = ""); return b; };
  const lit = (b, v) => { b.style.background = v ? "#ffd27a" : "#1b1a45aa"; b.style.color = v ? "#1b1a45" : "#fff6e4"; };
  icon("Jump", "M12 3a1.5 1.5 0 1 0 .1 0M6 7l6 3 6-3M12 10v4l-4 2 1 4M12 14l4 2-1 4", () => jump());
  const cb = icon("Crouch", "M13 6a1.5 1.5 0 1 0 .1 0M12 10l-3 5h6v5M12 10l5 3M9 15l-3 5", b => { crouch = !crouch; lit(b, crouch); });
  icon("Run", "M15 3a1.5 1.5 0 1 0 .1 0M7 10l4-2 3 1 2 4 3 1M14 9l-3 6 4 3-1 4M11 15l-3 3H4", b => { keys.shift = !keys.shift; lit(b, keys.shift); });
  el("span", "", "Camera sensitivity", panel); icon("Drive a car", "M3 16v-4l2-5h14l2 5v4H3M5 12h14M7 16v3M17 16v3", () => vehicle());
  const sl = el("input", "width:150px", "", panel); sl.type = "range"; sl.min = .3; sl.max = 2.5; sl.step = .1; sl.value = 1; sl.setAttribute("aria-label", "Camera sensitivity"); sl.oninput = () => (sens = +sl.value);
  // adaptive quality: pixel ratio and shadows first, then decoration
  const tiers = [["Ultra performance", .6, 0], ["Low", .85, 0], ["Medium", 1, 1024], ["High", 1.4, 1024], ["Ultra", 1.75, 2048]];
  const mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
  const top0 = mem <= 2 || cores <= 2 ? 1 : mem <= 4 || cores <= 4 || Math.min(innerWidth, innerHeight) < 500 ? 2 : cores >= 8 && mem >= 8 ? 4 : 3;
  let tier = top0, auto = true, acc = 0, frames = 0, good = 0, cool = 4;
  const quality = () => { const [, ratio, map] = tiers[tier]; R.setPixelRatio(Math.min(devicePixelRatio, ratio)); sun.castShadow = map > 0; if (map && sun.shadow.mapSize.x !== map) { sun.shadow.mapSize.set(map, map); sun.shadow.map?.dispose(); sun.shadow.map = null; } clouds.forEach(c => (c.visible = tier > 1)); birds.forEach(b => (b.visible = tier > 1)); conf.setDrawRange(0, tier > 1 ? 300 : 80); };
  el("span", "", "Graphics", panel); const sel = el("select", "padding:6px;border-radius:8px", "", panel); sel.setAttribute("aria-label", "Graphics quality"); ["Automatic", ...tiers.map(t => t[0])].forEach(n => el("option", "", n, sel));
  sel.onchange = () => { auto = sel.selectedIndex === 0; tier = auto ? top0 : sel.selectedIndex - 1; quality(); resize(); };
  btn("Full screen", () => root.requestFullscreen?.().then(() => screen.orientation?.lock?.("landscape")).catch(() => {}), panel);
  btn("I’m stuck", () => unstick(), panel); btn("Leave story", () => exit(), panel);
  quality();
  function knock() { state = "knock"; clock = 0; say("Knock, knock, knock"); [0, .35, .7].forEach(t => { tone(110, t, .2, .5); noise(t, .5, 500); }); buttons(); }
  let shots = 0;
  function takePhoto() {
    if (!inHouse() || state !== "party") return;
    hush(); state = "photo"; card.style.display = "none"; const eye = new T.Vector3(0, 1.15, -.9);
    const people = [toni, mum, dad, player, guests[4], ...guests.filter((g, i) => i !== 4 && g.root.visible)];
    people.forEach((a, i) => { const front = i < 5, x = front ? -1.8 + i * .9 : -2.4 + (i - 5) * .96, z = front ? -4.5 : -5.45; a.goal = null; a.path = null; a.anim = "idle"; a.sing = false; a.react = 0; a.smile = true; a.focus = eye; a.auto = false;
      a.root.visible = true; a.root.position.set(x, -1, z); a.root.rotation.y = Math.atan2(eye.x - x, eye.z - z); });
    player.noLook = false; C.position.copy(eye); C.lookAt(0, 0, -5); say("Everybody look at the camera. Smile!"); buttons();
    later.push([2, () => { C.position.copy(eye); C.lookAt(0, 0, -5); R.render(S, C);
      const c = document.createElement("canvas"); c.width = 640; c.height = 480; const g = c.getContext("2d"), v = R.domElement, w = Math.min(v.width, v.height * 1.5), h = w / 1.5;
      g.fillStyle = "#fff8ec"; g.fillRect(0, 0, 640, 480); g.drawImage(v, (v.width - w) / 2, (v.height - h) / 2, w, h, 20, 20, 600, 400); g.fillStyle = "#b8336a"; g.font = "bold 36px Georgia"; g.textAlign = "center"; g.fillText("Demilade's Birthday", 320, 462);
      const t = new T.CanvasTexture(c); if (modern) t.colorSpace = "srgb"; else t.encoding = 3001;
      const n = shots++ % 8, z = -2.6 - (n % 4) * 2.7, y = n < 4 ? 1.7 : .1; box(.06, 1.72, 2.24, 0xd9a93c, 7.95, y, z);
      const m = new T.Mesh(new T.PlaneGeometry(2.12, 1.59), new T.MeshBasicMaterial({ map: t })); m.position.set(7.9, y, z); m.rotation.y = -Math.PI / 2; S.add(m);
      noise(0, .7, 3500); noise(.09, .5, 2500); R.domElement.animate?.([{ filter: "brightness(4)" }, { filter: "none" }], 700); say("Saved! Your photo is on the wall, marked Demilade's Birthday.");
      later.push([1.5, () => { people.forEach(a => { a.smile = false; a.focus = null; }); player.noLook = true; state = "party"; buttons(); }]); }]);
  }
  function singNow() {
    if (!inHouse() || state !== "party") return;
    hush(); mum.goal = [-1.6, -6.6]; dad.goal = [1.6, -6.6]; toni.goal = [-2.4, -5.9];
    guests.forEach((a, i) => { if (!a.root.visible) return; a.path = null; const s = i % 2 ? 1 : -1, n = Math.floor(i / 2); a.goal = [s * (2.7 + n * .55), -8.4 + n * 1.25]; });
    sing();
    family.forEach((a, i) => (a.done = () => (a.anim = i % 2 ? "clap" : "talk")));
  }
  function gather() {
    if (!inHouse()) return;
    hush(); state = "gather"; clock = 0; toni.goal = [-2.4, -5.9]; family.forEach(a => (a.focus = null)); say("Everyone, come to the cake!");
    mum.goal = [-1.6, -6.6]; dad.goal = [1.6, -6.6];
    guests.forEach((a, i) => { a.anim = "idle"; a.path = null; const s = i % 2 ? 1 : -1, n = Math.floor(i / 2); a.goal = [s * (2.7 + n * .55), -8.4 + n * 1.25]; });
    buttons();
  }
  const listen = (t, k, fn) => { t.addEventListener(k, fn); return () => t.removeEventListener(k, fn); };
  const offs = [
    listen(window, "keydown", ev => { const k = ev.key.toLowerCase().replace("arrowup", "w").replace("arrowdown", "s").replace("arrowleft", "a").replace("arrowright", "d"); if (k === " ") ev.preventDefault(); if (!keys[k]) { if (k === "e") interact(); if (k === "f") vehicle(); if (k === "c") crouch = !crouch; if (k === "v") inside = !inside; if (k === "g") dropGift(); if (k === " " && (state === "walk" || state === "party")) jump(); } keys[k] = true; }),
    listen(window, "pointerdown", prime), listen(window, "touchend", prime), listen(window, "keydown", prime),
    listen(window, "keyup", ev => { keys[ev.key.toLowerCase().replace("arrowup", "w").replace("arrowdown", "s").replace("arrowleft", "a").replace("arrowright", "d")] = false; }),
    listen(R.domElement, "pointerdown", ev => { drag = [ev.clientX, ev.clientY]; moved = 0; R.domElement.setPointerCapture(ev.pointerId); }),
    listen(R.domElement, "pointermove", ev => { if (!drag) return; const dx = ev.clientX - drag[0], dy = ev.clientY - drag[1]; moved += Math.abs(dx) + Math.abs(dy); yaw -= dx * .005 * sens; pitch = Math.max(-.3, Math.min(.8, pitch + dy * .004 * sens)); drag = [ev.clientX, ev.clientY]; }),
    listen(R.domElement, "pointerup", ev => { drag = null; if (moved > 6) return; const r = R.domElement.getBoundingClientRect(), ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2), C);
      const hit = ray.intersectObjects([...clicks, cast.group, hinge, hinge2], true)[0]?.object; if (!hit) return;
      if (hit.parent === hinge || hit.parent === hinge2) { if (state === "walk" && near) knock(); } else if (hit.userData.fn) hit.userData.fn(); else cast.click(hit); })];
  function resize() { const w = root.clientWidth, h = root.clientHeight; R.setSize(w, h); C.aspect = w / h; C.updateProjectionMatrix(); }
  offs.push(listen(window, "resize", resize)); const watcher = window.ResizeObserver ? new ResizeObserver(resize) : null; watcher?.observe(root); offs.push(() => watcher?.disconnect?.()); resize(); setVolume(); buttons();
  say(touch ? "Use the joystick to move. Your car is in the driveway." : "Use WASD to move. Your car is in the driveway.");

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, .05); last = now; clock += dt;
    curtains.forEach((m, i) => (m.rotation.x = Math.sin(now / 900 + i) * .08));
    const red = now % 12000 < 4000; signal.material.color.set(red ? 0xff2020 : 0x20e060);
    walkers.length = 0; walkers.push(...cast.people().filter(a => a !== player && a.root.visible && a.root.position.y < 0).map(a => a.root.position)); if (!driving) walkers.push(player.root.position);
    const allCars = [pink, ...parked, ...traffic];
    traffic.forEach(m => { if (m.taken) return; const dir = Math.cos(m.rotation.y) > 0 ? 1 : -1, ahead = (p, gap) => { const d = (p.x - m.position.x) * dir; return d > 0 && d < gap && Math.abs(p.z - m.position.z) < 1.4; };
      const stop = walkers.some(p => ahead(p, 5)) || allCars.some(c => c !== m && ahead(c.position, 6.5)) || (red && m.position.z < 40 && ahead({ x: 20, z: m.position.z }, 7) && !ahead({ x: 20, z: m.position.z }, 2));
      m.v = stop ? Math.max(0, m.v - 10 * dt) : Math.min(5, m.v + 3 * dt);
      let x = m.position.x + dir * m.v * dt; if (x > 188) x = -46; if (x < -46) x = 188;
      if (drive.blocked(m, x, m.position.z, m.rotation.y, walkers, allCars)) m.v = 0; else m.position.x = x;
      m.wheels.forEach(w => (w.rotation.y -= m.v * dt / .34)); m.tail.color.set(stop ? 0xff2020 : 0x8a1010); });
    if (board) boarding(dt);
    for (let i = later.length - 1; i >= 0; i--) if ((later[i][0] -= dt) <= 0) later.splice(i, 1)[0][1]();
    
    const babyAt = baby.head.getWorldPosition(new T.Vector3());
    family.forEach(a => { if (state !== "photo" && (!a.focus || a.auto)) { a.focus = babyAt; a.auto = true; } });
    family.forEach(a => { if (a.goal || !a.root.visible || a.anim === "sit" || a.path || a === toni && a.anim === "dance") return;
      const me = a.root.position, p = a.focus || (a === dad ? cake.position : null);
      if (!p) return; const diff = Math.atan2(p.x - me.x, p.z - me.z) - a.root.rotation.y; a.root.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 5) || 0; });
    [...family, guard].forEach(a => { if (!a.goal) return; const p = a.root.position, dx = a.goal[0] - p.x, dz = a.goal[1] - p.z, n = Math.hypot(dx, dz);
      if (n > .08) { const s = Math.min(n, 1.6 * dt); p.x += dx / n * s; p.z += dz / n * s; a.root.rotation.y = Math.atan2(dx, dz); a.anim = "walk"; } else { a.goal = null; a.anim = "idle"; const done = a.done; a.done = null; done?.(); } });
    clouds.forEach(c => { c.position.x += dt * .7; if (c.position.x > 55) c.position.x = -55; });
    if (state === "wake") {
      const k = Math.min(1, Math.max(0, (clock - 4) / 5)), s = k * k * (3 - 2 * k);
      C.position.set(-2 + 2 * s, -.05 + .95 * s, 32.4 - 1.4 * s); C.rotation.set(1.2 * (1 - s), 0, 0);
      if (k === 1) { state = "walk"; say("Walk to the house with the balloons. Drag to look around."); buttons(); }
    } else if (!board && (state === "walk" || state === "party")) {
      const fx = (keys.d ? 1 : 0) - (keys.a ? 1 : 0) + stick[0], fz = (keys.s ? 1 : 0) - (keys.w ? 1 : 0) + stick[1];
      let dist = pos.z < 0 ? 4.2 : 5;
      if (driving) {
        const gas = -Math.max(-1, Math.min(1, fz));
        speed = keys[" "] ? speed * (1 - 4 * dt) : Math.max(-4, Math.min(11, speed + gas * 7 * dt - speed * .5 * dt));
        heading -= fx * dt * Math.max(-1, Math.min(1, speed / 4)) * 1.6;
        const free = (x, z) => tryStep(x, z, -1) !== null;
        const x = ride.position.x + Math.cos(heading) * speed * dt, z = ride.position.z - Math.sin(heading) * speed * dt;
        const now2 = crash(ride.position.x, ride.position.z, ride.rotation.y), fits = v => v === 0 || v < now2 - 1e-5;
        if (fits(crash(x, z, heading))) ride.position.set(x, -.5, z);
        else { heading = ride.rotation.y; const sx = ride.position.x + Math.cos(heading) * speed * dt, sz = ride.position.z - Math.sin(heading) * speed * dt;
          if (fits(crash(sx, sz, heading))) ride.position.set(sx, -.5, sz); else { if (Math.abs(speed) > .6) { noise(0, .9, 180); noise(.05, .6, 900); tone(70, 0, .4, .4, "square"); } speed = 0; } }
        ride.tail.color.set(keys[" "] || gas * speed < 0 ? 0xff2020 : 0x8a1010);
        if (speed) ride.rotation.y = heading; else heading = ride.rotation.y; ride.wheels.forEach(w => (w.rotation.y -= speed * dt / .3)); ride.front.forEach(w => (w.rotation.y = -fx * .45));
        player.root.position.copy(ride.position); pos.set(ride.position.x, .9, ride.position.z); yaw = heading - Math.PI / 2; dist = 7;
      } else {
        const mag = Math.min(1, Math.hypot(fx, fz));
        if (mag > .1) {
          const sp = (crouch ? 1.6 : keys.shift ? 7 : 3.5) * mag * dt / Math.hypot(fx, fz), mx = (fx * Math.cos(yaw) + fz * Math.sin(yaw)) * sp, mz = (fz * Math.cos(yaw) - fx * Math.sin(yaw)) * sp;
          const move = (x, z) => { const y = tryStep(x, z, feet, pos); if (y === null) return; if (basket.length && pos.z > 80 && z <= 81.6 && Math.abs(x - 68) < 3.6) return alarm(); if ([pink, ...parked, ...traffic].some(c => feet < 0 && drive.hits(c, x, z, .3) && !drive.hits(c, pos.x, pos.z, .3))) return;
            const hit = family.concat(cast.people()).some(a => a !== player && a.root.visible && Math.abs(a.root.position.y - feet) < 1.5 && Math.hypot(a.root.position.x - x, a.root.position.z - z) < .65 && Math.hypot(a.root.position.x - x, a.root.position.z - z) < Math.hypot(a.root.position.x - pos.x, a.root.position.z - pos.z));
            if (!hit) { pos.x = x; pos.z = z; feet = y; } };
          const bx = pos.x, bz = pos.z; move(pos.x + mx, pos.z); move(pos.x, pos.z + mz);
          if (Math.hypot(pos.x - bx, pos.z - bz) > sp * .2) { stuck = 0; if ((safeIn -= dt) < 0 && roomAt(pos.x, pos.z, feet) >= 6) { safeIn = 1; safe.push([pos.x, pos.z, feet]); if (safe.length > 5) safe.shift(); } }
          else if ((stuck += dt) > 1.2 && roomAt(pos.x, pos.z, feet) <= 2) unstick();
          player.root.rotation.y = Math.atan2(mx, mz);
          step += dt * (keys.shift ? 13 : 8);
        }
        vy -= 12 * dt; jy = Math.max(0, jy + vy * dt); if (jy === 0) vy = 0;
        player.anim = jy > 0 ? "jump" : crouch ? "crouch" : mag > .1 ? (keys.shift ? "run" : "walk") : "idle";
        player.root.position.set(pos.x, feet + jy, pos.z); player.root.visible = true;
      }
      sun.position.set(pos.x + 18, 25, pos.z + 22); sun.target.position.set(pos.x, 0, pos.z); sun.target.updateMatrixWorld?.();
      const base = driving ? -1 : feet, camY = base + (pos.z < 0 && Math.abs(pos.x) < 8.2 ? 2.3 : 2.8) + Math.max(0, pitch) * (pos.z < 0 ? .2 : 3);
      follow(pos.x, pos.z, base, dist, dt);
      const close = Math.abs(pos.x) < 2.5 && pos.z > 0 && pos.z < 4, car2 = driving ? "" : (nearCar() ? "car" : "") + (mallSpot()?.[0] || "") + (inHouse() ? "house" : "") + (restSpot()?.[0] || ""); if (wasIn && !inHouse()) { card.style.display = "none"; say(""); } wasIn = inHouse(); if (close !== near || car2 !== wasCar) { near = close; wasCar = car2; buttons(); }
    } else if (state === "talk") {
      line.t += dt;
      const busy = (voiceEl && !voiceEl.ended && !voiceEl.paused) || window.speechSynthesis?.speaking;
      if (line.t > line.min && (!busy || line.t > line.min + 6)) {
        const n = script.shift();
        if (n) { speak(n.id, n.who, n.words); n.act?.(); } else { speaker = null; say(""); hush(); family.concat(baby).forEach(a => { a.sing = false; a.focus = null; }); state = "party"; say("Walk up to someone and press E, or choose a moment below."); const then = after; after = null; then?.(); buttons(); }
      }
      C.position.lerp(look.set(.2, 1.3, -1.4), dt * 2); C.lookAt(0, .2, -4.8);
} else if (state === "knock") {
      if (clock > 2) { hinge.rotation.y = Math.min(1.8, hinge.rotation.y + dt * 1.2); hinge2.rotation.y = -hinge.rotation.y; }
      if (clock > 2 && !confetti.visible) { confetti.visible = true; tone(180, 0, 1.2, .06, "sawtooth"); mum.goal = [-1.3, -1.6]; solids.splice(solids.indexOf(doorSolid), 1); say("HAPPY BIRTHDAY!"); text.style.fontSize = "30px"; text.animate([{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.1)", opacity: 1 }, { transform: "scale(1)" }], 900); applause(); }
      C.position.lerp(look.set(0, .9, clock > 4 ? -2.6 : 3), dt * 1.2); yaw *= .95; pitch *= .95; C.rotation.set(pitch, yaw, 0);
      if (clock > 7) { feet = -.92; pos.set(0, .9, -2.6); yaw = pitch = 0; text.style.fontSize = "13px"; play([ln("welcome", "Mum", "You made it! Come in and celebrate Demilade with us.", () => { mum.goal = [-.8, -4.6]; }), ln("invite", "Mum", "Everyone, gather round. Let's sing for our birthday boy!")], () => say("Tap Sing Happy Birthday when you are ready.")); }
    } else if (state === "photo") {
      player.anim = "idle";
    } else if (state === "gather" || state === "song" || state === "after") {
      const t = state === "gather" ? 0 : clock, shot = Math.floor(t / 4) % 3;
      const goal = state === "gather" ? [0, 2, -1.8] : [[Math.sin(t * .15) * 2, 1.7, -3], [.7, .9, -4.3], [3.4, 2.3, -3.4]][shot];
      C.position.lerp(look.set(...goal), dt * 1.2); C.lookAt(state === "gather" || shot !== 1 ? 0 : 1.4, .4, shot === 1 ? -6.6 : -7.4);
      if (state === "gather" && clock > 1 && !family.some(a => a.goal)) sing();
      if (state === "song") {
        say(lines[Math.min(3, Math.floor(clock / songEnd * 4))], true);
        if (clock > songEnd) { player2.lock(false); later.push([9, newArrival]); state = "after"; stage = Math.max(stage, 1); flame.visible = false; say("Hooray! Happy first birthday!"); applause(); family.forEach(a => { a.sing = false; a.anim = "cheer"; }); buttons(); }
      }
    }
    if (confetti.visible) { for (let i = 1; i < 900; i += 3) cp[i] = cp[i] < 0 ? 4 : cp[i] - dt * .7; conf.attributes.position.needsUpdate = true; }
    swayers.forEach((k, i) => (k.rotation.z = Math.sin(now / 1100 + i) * .035));
    birds.forEach((b, i) => { b.position.set(Math.cos(now / 5000 + i) * (14 + i * 3), 11 + i % 3, Math.sin(now / 5000 + i) * 14); b.rotation.z = Math.sin(now / 130 + i) * .5; });
    cool -= dt; acc += dt; if (++frames >= 90) { const avg = acc / frames; acc = frames = 0; good = avg < .019 ? good + 1 : 0;
      if (auto && cool < 0 && avg > .028 && tier > 0) { tier--; cool = 6; good = 0; quality(); resize(); } else if (auto && cool < 0 && good > 6 && tier < top0) { tier++; cool = 15; good = 0; quality(); resize(); } }
    if ((gpsAt -= dt) < 0) { gpsAt = .25; gps.update(); }
    extras(dt, now);
    cast.update(dt, C, false); R.render(S, C);
  }
  raf = requestAnimationFrame(frame);
  return Object.assign(() => { cancelAnimationFrame(raf); offs.forEach(o => o()); stopSong(); song.pause(); hush(); player2.dispose(); ac.close(); cast.dispose(); S.traverse(o => o.geometry?.dispose()); R.dispose(); root.textContent = ""; }, { tryStep, car: () => [driving, ride.position.x, ride.position.z, heading], place: (x, z) => { pos.x = x; pos.z = z; feet = -1; }, overlap: () => cast.people().filter(a => a.path && a.root.visible && a.root.position.y < 0 && [pink, ...parked].some(c => drive.hits(c, a.root.position.x, a.root.position.z, 0))).length, solids: () => solids, guestsShown: () => guests.filter(g => g.root.visible).length, mumFacing: () => mum.root.rotation.y, park: (x, z, h) => { pink.position.set(x, -.5, z); pink.rotation.y = h; }, hit: () => crash(ride.position.x, ride.position.z, ride.rotation.y), gifts: () => [bags.length, dropped.length, boot.length], photos: () => shots, facing: () => [toni, mum].map(a => a.focus && Math.hypot(a.focus.x - baby.head.getWorldPosition(new T.Vector3()).x, a.focus.z - baby.head.getWorldPosition(new T.Vector3()).z) < 1), camTest: (x, z, f, a, pt) => { yaw = a; pitch = pt; const { p, q, t } = camSpot(x, z, f, z < 0 ? 4.2 : 5), c = [0, 1, 2].map(k => p[k] + (q[k] - p[k]) * t); return occluders.some(b => c[0] > b[0] && c[0] < b[1] && c[1] > b[2] && c[1] < b[3] && c[2] > b[4] && c[2] < b[5]); }, closest: () => { const l = family.filter(a => a.root.visible); let m = 99, pair; l.forEach((a, i) => l.slice(i + 1).forEach(b => { if (Math.abs(a.root.position.y - b.root.position.y) < 1) { const d = Math.hypot(a.root.position.x - b.root.position.x, a.root.position.z - b.root.position.z); if (d < m) m = d; } })); return m; }, at: () => [pos.x, pos.z, feet], walkable: (x, z, h) => tryStep(x, z, h) !== null, traffic: () => traffic.map(c => [c.position.x, c.position.z]) });
}
