// @ts-nocheck
export function makeMusic(root, host, css, say) {
  const tracks = [["Lagos Sunshine (Afrobeats style)", "lagos-sunshine"], ["Party Bounce (Afrobeats style)", "party-bounce"], ["Happy Birthday instrumental", "birthday-instrumental"], ["Little Stars", "little-stars"], ["Dance All Day", "dance-all-day"], ["Family Moments (calm)", "family-moments"], ["Our family singing Happy Birthday", "happy-birthday"]];
  const base = globalThis.AUDIO_BASE || "/audio/", audio = new Audio(); audio.preload = "none";
  let i = 0, locked = false, level = .7, master = .8, muted = false;
  const el = (tag, style, text, p) => { const e = document.createElement(tag); e.style.cssText = style; e.textContent = text; p.appendChild(e); return e; };
  const panel = el("div", "position:absolute;right:max(10px,env(safe-area-inset-right));top:58px;width:230px;display:none;flex-direction:column;gap:6px;padding:10px;border-radius:16px;background:#1b1a45ee;color:#fff6e4;font:13px system-ui;z-index:4", "", root);
  const open = el("button", css + ";width:42px;height:42px;padding:0;border-radius:50%", "♫", host); open.setAttribute("aria-label", "Music player"); open.onclick = () => (panel.style.display = panel.style.display === "none" ? "flex" : "none");
  const title = el("b", "text-align:center", tracks[0][0], panel);
  const bar = el("input", "width:100%", "", panel); bar.type = "range"; bar.max = 1; bar.step = .001; bar.value = 0; bar.setAttribute("aria-label", "Progress");
  const row = el("div", "display:flex;justify-content:center;gap:8px", "", panel);
  const list = el("select", "padding:5px;border-radius:8px", "", panel); list.setAttribute("aria-label", "Playlist"); tracks.forEach(t => el("option", "", t[0], list));
  const vol = el("input", "width:100%", "", panel); vol.type = "range"; vol.max = 1; vol.step = .05; vol.value = level; vol.setAttribute("aria-label", "Music volume");
  const button = (text, label, fn) => { const b = el("button", css + ";padding:6px 12px", text, row); b.setAttribute("aria-label", label); b.onclick = fn; return b; };
  const apply = () => { audio.volume = level * master; audio.muted = muted; mute.textContent = muted ? "Unmute" : "Mute"; };
  const select = n => { i = (n + tracks.length) % tracks.length; audio.src = base + tracks[i][1] + ".mp3"; title.textContent = tracks[i][0]; list.selectedIndex = i; bar.value = 0; };
  const play = n => { if (locked) return say("The music returns after the birthday song."); if (n !== undefined && (n !== i || !audio.src)) select(n); else if (!audio.src) select(i); apply(); audio.play()?.catch?.(() => say("Tap play to start the music.")); toggle.textContent = "Pause"; };
  const pause = () => { audio.pause(); toggle.textContent = "Play"; };
  button("⏮", "Previous track", () => play(i - 1));
  const toggle = button("Play", "Play or pause", () => (audio.paused ? play() : pause()));
  button("⏭", "Next track", () => play(i + 1));
  const mute = button("Mute", "Mute music", () => { muted = !muted; apply(); });
  list.onchange = () => play(list.selectedIndex);
  vol.oninput = () => { level = +vol.value; apply(); };
  bar.oninput = () => { if (audio.duration) audio.currentTime = bar.value * audio.duration; };
  audio.ontimeupdate = () => { if (audio.duration) bar.value = audio.currentTime / audio.duration; };
  audio.onended = () => play(i + 1);
  return { play, pause, lock: v => { locked = v; if (v) pause(); }, sync: (v, m) => { master = v; muted = m; apply(); }, dispose: () => { audio.pause(); audio.onended = audio.ontimeupdate = null; audio.removeAttribute?.("src"); } };
}
