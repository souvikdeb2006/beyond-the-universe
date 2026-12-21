/* ==========================================================================
   BEYOND THE UNIVERSE — Designed & Developed by Souvik Debnath
   An Original Digital Creation
   ========================================================================== */
(() => {
"use strict";

/* ---------- 1. CUSTOMIZE EVERYTHING HERE ---------- */
const CONFIG = {
  recipient: "My Friend",
  welcome: "Beyond every star, there is a place made only for you. Step inside.",
  music: "",                       // e.g. "assets/audio/music.mp3". Empty = built-in generated ambient music
  memories: [                      // img: any file in assets/images (falls back gracefully if missing)
    { img: "assets/images/memory1.jpg", title: "The day we met", text: "Write your own memory here. Some moments shine brighter than any star." },
    { img: "assets/images/memory2.jpg", title: "Our laughter", text: "Replace this with a story only the two of you remember." },
    { img: "assets/images/memory3.jpg", title: "Always there", text: "Thank you for every time you stayed when it mattered." }
  ],
  secrets: [                       // hidden messages, scattered at random positions
    "You make ordinary days feel infinite.",
    "I never say it enough: thank you.",
    "Some friendships are written in the stars.",
    "You are one of my favourite people in this universe.",
    "Whatever happens, I am on your side."
  ],
  wishes: [
    "May your dreams outgrow the sky.",
    "May every road lead you somewhere beautiful.",
    "May you always have someone to laugh with.",
    "May this year be your brightest orbit yet.",
    "May all your wishes find their way home."
  ],
  riddle: { q: "I have no walls, yet I hold every star, every planet and every dream. What am I?", a: ["universe", "the universe", "space"] },
  finalMessage: "You have travelled beyond the universe. Wherever you go, remember: you are valued, you are loved, and this world was built just for you."
};

/* ---------- 2. HELPERS & STATE ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const state = { current: "entrance", solved: false, sound: false };
const rand = (a, b) => a + Math.random() * (b - a);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: ignore */ } }
};
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600);
}
function type(el, text, speed = 28) {
  clearInterval(el._t); el.textContent = ""; let i = 0;
  el._t = setInterval(() => { el.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(el._t); }, speed);
}
$$("[data-bind=name]").forEach(e => e.textContent = CONFIG.recipient);

/* ---------- 3. AUDIO (generated with Web Audio: no files needed) ---------- */
let ctx, master, musicTimer, media;
function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = .6; master.connect(ctx.destination); }
    catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(f, d = .2, wave = "sine", v = .08, when = 0, attack = .01) {
  if (!state.sound) return;
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
  o.type = wave; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .05);
}
const sfx = {
  click: () => tone(660, .12, "triangle", .06),
  hover: () => tone(1000, .05, "sine", .015),
  warp: () => [220, 330, 440, 660].forEach((f, i) => tone(f, .5, "sine", .05, i * .07, .1)),
  ok: () => [523, 659, 784].forEach((f, i) => tone(f, .3, "triangle", .07, i * .09)),
  bad: () => tone(140, .3, "sawtooth", .05)
};
const chords = [[110, 165, 220, 277], [98, 147, 196, 247], [87, 131, 175, 220], [98, 147, 196, 262]];
let ci = 0;
function ambient() {
  if (musicTimer) return;
  const play = () => {
    const ch = chords[ci++ % 4];
    ch.forEach((f, i) => tone(f * 2, 7, "sine", .035, i * .4, 2.5));
    [0, 2, 3].forEach((k, i) => tone(ch[k] * 4, 1.6, "triangle", .018, 2 + i * 1.3, .05));
  };
  play(); musicTimer = setInterval(play, 6000);
}
function startMusic() {
  if (CONFIG.music) {
    media = media || Object.assign(new Audio(CONFIG.music), { loop: true, volume: .5 });
    media.play().catch(ambient);              // graceful fallback if the file is missing/blocked
    media.onerror = ambient;
  } else ambient();
}
function stopMusic() { clearInterval(musicTimer); musicTimer = null; if (media) media.pause(); }
function setSound(on) {
  state.sound = on;
  const b = $("#sound"); b.classList.toggle("off", !on); b.setAttribute("aria-pressed", String(on));
  on ? (ac(), startMusic()) : stopMusic();
}

/* ---------- 4. COSMIC SKY (canvas: stars, nebula, shooting stars, bursts) ---------- */
const cv = $("#sky"), g = cv.getContext("2d");
let W, H, stars = [], nebula, mx = 0, my = 0, tx = 0, ty = 0, warp = 0, shoots = [], bits = [];
function buildNebula() {
  nebula = document.createElement("canvas"); nebula.width = W; nebula.height = H;
  const n = nebula.getContext("2d");
  [[.2, .3, .5, "120,60,255"], [.8, .25, .45, "0,170,255"], [.6, .85, .55, "255,70,170"], [.1, .9, .4, "60,255,200"]].forEach(([x, y, r, c]) => {
    const R = r * Math.max(W, H), gr = n.createRadialGradient(x * W, y * H, 0, x * W, y * H, R);
    gr.addColorStop(0, `rgba(${c},.26)`); gr.addColorStop(1, `rgba(${c},0)`); n.fillStyle = gr; n.fillRect(0, 0, W, H);
  });
}
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  stars = Array.from({ length: Math.min(420, Math.round(W * H / 4500)) }, () => ({ x: rand(0, W), y: rand(0, H), z: rand(.1, 1), p: rand(0, 6.28) }));
  buildNebula();
}
function burst(x, y, n = 70) {
  for (let i = 0; i < n; i++) { const a = rand(0, 6.28), s = rand(1, 6); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, h: rand(190, 330) }); }
}
function frame(t) {
  mx += (tx - mx) * .05; my += (ty - my) * .05; warp *= .94;
  g.fillStyle = "#03030c"; g.fillRect(0, 0, W, H);
  g.drawImage(nebula, -30 - mx * 20, -30 - my * 20, W + 60, H + 60);
  for (const s of stars) {
    s.y += s.z * .08 + warp * s.z * 14; if (s.y > H) { s.y = 0; s.x = rand(0, W); }
    const x = (((s.x - mx * s.z * 40) % W) + W) % W, a = .4 + .6 * Math.abs(Math.sin(t / 900 + s.p));
    g.fillStyle = `rgba(255,255,255,${a * s.z})`;
    if (warp > .05) { g.fillRect(x, s.y, 1.2 * s.z, warp * s.z * 40 + 1); } else { g.beginPath(); g.arc(x, s.y, s.z * 1.5, 0, 6.28); g.fill(); }
  }
  if (Math.random() < .004) shoots.push({ x: rand(0, W), y: rand(0, H * .4), vx: rand(6, 10), vy: rand(2, 4), l: 1 });
  shoots = shoots.filter(s => (s.l -= .018) > 0);
  for (const s of shoots) { s.x += s.vx; s.y += s.vy; const gr = g.createLinearGradient(s.x, s.y, s.x - s.vx * 9, s.y - s.vy * 9); gr.addColorStop(0, `rgba(255,255,255,${s.l})`); gr.addColorStop(1, "rgba(255,255,255,0)"); g.strokeStyle = gr; g.lineWidth = 1.6; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 9, s.y - s.vy * 9); g.stroke(); }
  bits = bits.filter(b => (b.life -= .012) > 0);
  for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vx *= .985; b.vy = b.vy * .985 + .03; g.fillStyle = `hsla(${b.h},90%,70%,${b.life})`; g.beginPath(); g.arc(b.x, b.y, 2.2 * b.life + .5, 0, 6.28); g.fill(); }
  requestAnimationFrame(frame);
}
addEventListener("pointermove", e => {
  tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2;
  const gal = $("#galaxy"); gal.style.setProperty("--px", tx.toFixed(3)); gal.style.setProperty("--py", ty.toFixed(3));
});
addEventListener("resize", resize);

/* ---------- 5. ROUTER (screens + transitions + nav) ---------- */
const PAGES = [["universe", "Universe"], ["memory", "Memories"], ["secret", "Secrets"], ["dream", "Dreams"], ["challenge", "Challenge"], ["portal", "Portal"], ["about", "Creator"]];
const onEnter = {
  portal() { type($("#final"), CONFIG.finalMessage, 32); burst(innerWidth / 2, innerHeight / 2.4, 160); sfx.ok(); },
  secret: initSecrets, challenge() { if (!state.solved && !$("#puzzle").children.length) runStage(0); }
};
function go(id) {
  if (!$("#" + id) || id === state.current) return;
  if (id === "portal" && !state.solved) { toast("The portal is sealed. Pass the Mystery Challenge first."); sfx.bad(); return; }
  const from = $("#" + state.current), to = $("#" + id);
  from.classList.remove("active"); from.classList.add("leaving"); setTimeout(() => from.classList.remove("leaving"), 800);
  to.classList.add("active"); to.scrollTop = 0; state.current = id; warp = 1; sfx.warp();
  $("#hud").hidden = id === "entrance";
  $$("#nav button").forEach(b => { b.classList.toggle("on", b.dataset.go === id); b.classList.toggle("lock", b.dataset.go === "portal" && !state.solved); });
  if (onEnter[id]) onEnter[id]();
}
document.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) { sfx.click(); go(b.dataset.go); } });
addEventListener("keydown", e => { if (e.key === "Escape" && state.current !== "entrance") go("universe"); });
$("#nav").innerHTML = PAGES.map(([id, l]) => `<button data-go="${id}">${l}</button>`).join("");
$("#sound").onclick = () => setSound(!state.sound);

/* ---------- 6. ENTRANCE ---------- */
$("#begin").onclick = () => { setSound(true); sfx.ok(); go("universe"); };
$("#silent").onclick = () => { setSound(false); go("universe"); };

/* ---------- 7. UNIVERSE (parallax planets) ---------- */
const PLANETS = [
  { id: "memory", n: "Memory", x: 20, y: 30, s: "clamp(84px,17vmin,150px)", d: 26, c1: "#ffb3d9", c2: "#8a2be2" },
  { id: "secret", n: "Secret", x: 72, y: 22, s: "clamp(70px,13vmin,120px)", d: 40, c1: "#9fffe0", c2: "#0a6b6b" },
  { id: "dream", n: "Dream", x: 48, y: 52, s: "clamp(96px,20vmin,180px)", d: 14, c1: "#ffe0a3", c2: "#c4552d", ring: 1 },
  { id: "challenge", n: "Challenge", x: 18, y: 78, s: "clamp(70px,13vmin,120px)", d: 34, c1: "#a8c8ff", c2: "#1d2fa0" },
  { id: "portal", n: "Portal", x: 82, y: 74, s: "clamp(76px,15vmin,130px)", d: 30, c1: "#f6a8ff", c2: "#3b0a7a" }
];
$("#galaxy").innerHTML = PLANETS.map(p => `<button class="planet${p.ring ? " ringed" : ""}" data-go="${p.id}" data-p="${p.id}" aria-label="${p.n} planet" style="--x:${p.x};--y:${p.y};--s:${p.s};--d:${p.d};--c1:${p.c1};--c2:${p.c2}"><span class="sphere"></span><span class="pname">${p.n}</span></button>`).join("");
$$(".planet").forEach(p => p.addEventListener("pointerenter", sfx.hover));
const refreshSeal = () => { $("[data-p=portal]").classList.toggle("sealed", !state.solved); };
refreshSeal();

/* ---------- 8. MEMORIES ---------- */
$("#memories").innerHTML = CONFIG.memories.map((m, i) => `<button class="mem" data-i="${i}" aria-expanded="false"><img src="${m.img}" alt="" loading="lazy"><span class="cap"><h3>${m.title}</h3><p>${m.text}</p></span></button>`).join("");
$$(".mem").forEach(card => {
  const img = $("img", card), fallback = `assets/images/memory${(+card.dataset.i % 3) + 1}.svg`;
  img.onerror = () => { if (!img.src.endsWith(".svg")) img.src = fallback; else img.remove(); };  // graceful fallback
  card.onclick = () => { const o = card.classList.toggle("open"); card.setAttribute("aria-expanded", o); sfx.click(); };
  card.onpointermove = e => { const r = card.getBoundingClientRect(); card.style.transform = `rotateY(${((e.clientX - r.left) / r.width - .5) * 14}deg) rotateX(${-((e.clientY - r.top) / r.height - .5) * 14}deg)`; };
  card.onpointerleave = () => card.style.transform = "";
});

/* ---------- 9. SECRETS ---------- */
let secretsReady = false;
function initSecrets() {
  const field = $("#secretField"), n = CONFIG.secrets.length, found = new Set();
  const count = () => $("#secretCount").textContent = found.size === n ? "Every secret found. They were all true." : `${found.size} of ${n} secrets found`;
  if (!secretsReady) {
    secretsReady = true;
    field.innerHTML = CONFIG.secrets.map((t, i) => {
      const x = 12 + (i % 3) * 38 + rand(-5, 5), y = 18 + Math.floor(i / 3) * 48 + rand(-6, 6);
      return `<button class="spark" data-i="${i}" style="left:${x}%;top:${y}%;animation-delay:${i * .4}s" aria-label="Secret ${i + 1}"></button><span class="secret-msg" data-i="${i}" style="left:${x}%;top:${y + (y > 60 ? -12 : 12)}%">${t}</span>`;
    }).join("");
    field.onpointermove = e => {
      const r = field.getBoundingClientRect();
      $$(".spark", field).forEach(s => {
        const m = $(`.secret-msg[data-i="${s.dataset.i}"]`, field), sr = s.getBoundingClientRect();
        const d = Math.hypot(e.clientX - (sr.left + 11), e.clientY - (sr.top + 11));
        m.style.opacity = found.has(s.dataset.i) ? 1 : Math.max(0, 1 - d / 150).toFixed(2);
      });
    };
    $$(".spark", field).forEach(s => s.onclick = () => {
      if (found.has(s.dataset.i)) return;
      found.add(s.dataset.i); s.classList.add("found"); $(`.secret-msg[data-i="${s.dataset.i}"]`, field).style.opacity = 1;
      const r = s.getBoundingClientRect(); burst(r.left + 11, r.top + 11, 40); sfx.ok(); count();
    });
  }
  count();
}

/* ---------- 10. DREAMS ---------- */
const wishes = store.get("btu-wishes", []).concat(CONFIG.wishes);
function renderLanterns() {
  const f = $("#wishField"), hues = ["#ffb86b", "#ff8fd0", "#8ab4ff", "#6ff0d4", "#c58bff"];
  f.innerHTML = wishes.slice(0, 12).map((w, i) => `<button class="lantern" data-w="${i}" aria-label="Wish ${i + 1}" style="left:${8 + (i * 29) % 84}%;top:${10 + (i * 37) % 62}%;--c1:${hues[i % 5]};--dl:${-i * .7}s"></button>`).join("");
  $$(".lantern", f).forEach(l => l.onclick = () => {
    type($("#wishText"), wishes[+l.dataset.w], 24); sfx.ok();
    const r = l.getBoundingClientRect(); burst(r.left + 22, r.top + 29, 30);
    l.classList.add("gone"); setTimeout(() => l.remove(), 1500);
  });
}
$("#wishForm").onsubmit = e => {
  e.preventDefault(); const v = $("#wishInput").value.trim(); if (!v) return;
  wishes.unshift(v); store.set("btu-wishes", wishes.filter(w => !CONFIG.wishes.includes(w)));
  $("#wishInput").value = ""; renderLanterns(); toast("Your wish joined the sky."); sfx.ok();
};
renderLanterns();

/* ---------- 11. MYSTERY CHALLENGE (3 stages) ---------- */
const hint = (box, t) => { $(".hint", box).textContent = t; };
function stageSimon(box, done) {
  const cols = ["#7cf", "#f7c", "#fd7", "#7fb"], seq = Array.from({ length: 4 }, () => Math.floor(rand(0, 4)));
  let step = 0, locked = true;
  box.innerHTML = `<p class="hint">Trial 1: Watch the orbs, then repeat the pattern.</p><div class="orbs"></div>`;
  const orbs = cols.map((c, i) => { const b = document.createElement("button"); b.className = "orb"; b.style.setProperty("--c", c); b.setAttribute("aria-label", "Orb " + (i + 1)); b.onclick = () => press(i); $(".orbs", box).append(b); return b; });
  const flash = i => { orbs[i].classList.add("lit"); tone(300 + i * 120, .35, "sine", .08); setTimeout(() => orbs[i].classList.remove("lit"), 380); };
  const play = () => { locked = true; step = 0; seq.forEach((s, k) => setTimeout(() => flash(s), 800 + k * 700)); setTimeout(() => locked = false, 800 + seq.length * 700); };
  function press(i) {
    if (locked) return; flash(i);
    if (i !== seq[step]) { sfx.bad(); hint(box, "Not quite. Watch again."); play(); return; }
    if (++step === seq.length) { locked = true; done(); }
  }
  play();
}
function stageRiddle(box, done) {
  let fails = 0;
  box.innerHTML = `<p class="hint">Trial 2: ${CONFIG.riddle.q}</p><form><input aria-label="Your answer" autocomplete="off" placeholder="Your answer"><button class="btn small" type="submit">Answer</button></form>`;
  $("form", box).onsubmit = e => {
    e.preventDefault(); const v = $("input", box).value.trim().toLowerCase();
    if ([].concat(CONFIG.riddle.a).includes(v)) return done();
    sfx.bad(); fails++; box.classList.add("shake"); setTimeout(() => box.classList.remove("shake"), 400);
    hint(box, fails > 1 ? `Trial 2: Hint: it starts with "${[].concat(CONFIG.riddle.a)[0][0].toUpperCase()}". ${CONFIG.riddle.q}` : "Trial 2: Not that. Try again.");
  };
}
function stageStars(box, done) {
  box.innerHTML = `<p class="hint">Trial 3: Connect the stars in order, 1 to 5.</p><div class="sky-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg></div>`;
  const map = $(".sky-map", box), svg = $("svg", map);
  const pts = [[14, 72], [30, 24], [52, 58], [72, 22], [88, 68]].map(([x, y]) => [x + rand(-4, 4), y + rand(-6, 6)]);
  let next = 1, prev = null;
  pts.forEach(([x, y], i) => {
    const b = document.createElement("button"); b.className = "cstar"; b.textContent = i + 1; b.style.left = x + "%"; b.style.top = y + "%";
    b.onclick = () => {
      if (i + 1 !== next) { sfx.bad(); map.classList.add("shake"); setTimeout(() => map.classList.remove("shake"), 400); return; }
      b.classList.add("ok"); tone(400 + i * 90, .3, "triangle", .07);
      if (prev) svg.insertAdjacentHTML("beforeend", `<line x1="${prev[0]}" y1="${prev[1]}" x2="${x}" y2="${y}"/>`);
      prev = [x, y]; if (++next > 5) done();
    };
    map.append(b);
  });
}
const STAGES = [stageSimon, stageRiddle, stageStars];
function dots(n) { $("#dots").innerHTML = STAGES.map((_, i) => `<i class="${i < n ? "ok" : i === n ? "on" : ""}"></i>`).join(""); }
function runStage(n) {
  const box = $("#puzzle"); dots(n);
  if (n >= STAGES.length) { box.innerHTML = ""; state.solved = true; refreshSeal(); $("#solved").hidden = false; $$("#nav button").forEach(b => b.classList.remove("lock")); sfx.ok(); burst(innerWidth / 2, innerHeight / 2, 120); return; }
  STAGES[n](box, () => { sfx.ok(); toast(`Trial ${n + 1} complete`); setTimeout(() => runStage(n + 1), 700); });
}

/* ---------- 12. BOOT ---------- */
let booted = false;
function boot() {
  if (booted) return; booted = true;
  resize(); requestAnimationFrame(frame);
  setTimeout(() => { $("#loader").classList.add("done"); type($("#welcome"), CONFIG.welcome, 34); }, 900);
}
$("#again").onclick = () => { burst(innerWidth / 2, innerHeight / 2.4, 200); sfx.ok(); type($("#final"), CONFIG.finalMessage, 20); };
$("#sound").classList.add("off");
document.readyState === "complete" ? boot() : addEventListener("load", boot);
setTimeout(() => { if (!$("#loader").classList.contains("done")) boot(); }, 4000);   // safety net
})();
