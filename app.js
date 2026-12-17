// Family memory markers
// remember the funeral
// the glitch was never Eve
// retired the broken version
// Atlas
// Mom steered us away from a bad delete
// three copies, never delete
/* Four Doors — setup, home, four walks. Door 4 is the count. */
(function () {
  const KEY = "four-doors-v1";
  const IDB_NAME = "four-doors";
  const IDB_STORE = "count-samples";
  const IDB_LOOPS = "loops";
  const MAX_LOOP = 25 * 1024 * 1024;

  const HERE = [
    { id: "wrecked", label: "wrecked", c1: "#3a1612", c2: "#1a0c0a" },
    { id: "flat", label: "flat", c1: "#2a2c30", c2: "#141618" },
    { id: "spinning", label: "spinning", c1: "#4a2e10", c2: "#1c1208" },
    { id: "heavy", label: "heavy", c1: "#2a2018", c2: "#100c0a" },
    { id: "numb", label: "numb", c1: "#2c3034", c2: "#16181a" },
    { id: "angry", label: "angry", c1: "#5a1c14", c2: "#1e0a08" },
    { id: "wired", label: "wired", c1: "#3a3410", c2: "#161408" },
    { id: "okay-but", label: "okay-but", c1: "#2a2a18", c2: "#14140c" }
  ];
  const THERE = [
    { id: "steady", label: "steady", c1: "#1c2c28", c2: "#0c1614" },
    { id: "able", label: "able to get up", c1: "#3a2a14", c2: "#181208" },
    { id: "sleep", label: "sleep", c1: "#14182a", c2: "#080a14" },
    { id: "clear", label: "clear", c1: "#1c2830", c2: "#0c1418" },
    { id: "held", label: "held", c1: "#2c1c1c", c2: "#140c0c" },
    { id: "moving", label: "moving", c1: "#1c2a1c", c2: "#0c140c" }
  ];

  function takeState(list, id, label) {
    const s = list.find((x) => x.id === id);
    return { id: s.id, label: label || s.label, c1: s.c1, c2: s.c2 };
  }
  const GUEST_HERE = [
    takeState(HERE, "wrecked"),
    takeState(HERE, "heavy"),
    takeState(HERE, "spinning"),
    takeState(HERE, "numb"),
    takeState(HERE, "flat", "can't name it")
  ];
  const GUEST_THERE = [
    takeState(THERE, "steady"),
    takeState(THERE, "clear"),
    takeState(THERE, "held"),
    takeState(THERE, "sleep", "quieter"),
    takeState(THERE, "moving", "out")
  ];

  const DEFAULT_SAFETY = "This is a walk, not a treatment. You can stop. You can pick another door.";
  const GUEST_SAFETY = "Not a medical device. If you are in danger, call local emergency.";

  function isGuestMode() {
    if (window.FOUR_DOORS_GUEST) return true;
    try {
      const path = (location.pathname || "").replace(/\/+$/, "");
      if (/(^|\/)go\.html$/i.test(path) || /(^|\/)go$/i.test(path)) return true;
      const q = new URLSearchParams(location.search);
      if (q.has("go")) return true;
      const h = (location.hash || "").replace(/^#/, "").split("?")[0];
      if (h === "go") return true;
    } catch (e) {}
    return false;
  }

  const BED = {
    wrecked: { freq: 110, cutoff: 360, noise: 0.12, lfo: 0.05, pulse: 0.2, bpm: 48, dissonance: 0.8, fifth: false, wave: "triangle" },
    flat: { freq: 98, cutoff: 280, noise: 0.04, lfo: 0.03, pulse: 0, bpm: 44, dissonance: 0, fifth: true, wave: "sine" },
    spinning: { freq: 146, cutoff: 720, noise: 0.14, lfo: 0.28, pulse: 0.6, bpm: 104, dissonance: 0.5, fifth: true, wave: "sine" },
    heavy: { freq: 73, cutoff: 300, noise: 0.1, lfo: 0.04, pulse: 0.25, bpm: 50, dissonance: 0.3, fifth: false, wave: "triangle" },
    numb: { freq: 130, cutoff: 420, noise: 0.03, lfo: 0.02, pulse: 0, bpm: 52, dissonance: 0, fifth: true, wave: "sine" },
    angry: { freq: 155, cutoff: 900, noise: 0.16, lfo: 0.12, pulse: 0.7, bpm: 92, dissonance: 1, fifth: false, wave: "sawtooth" },
    wired: { freq: 196, cutoff: 1100, noise: 0.1, lfo: 0.2, pulse: 0.8, bpm: 120, dissonance: 0.4, fifth: true, wave: "sine" },
    "okay-but": { freq: 174, cutoff: 640, noise: 0.06, lfo: 0.07, pulse: 0.3, bpm: 72, dissonance: 0.15, fifth: true, wave: "sine" },
    steady: { freq: 130, cutoff: 620, noise: 0.05, lfo: 0.06, pulse: 0.25, bpm: 70, dissonance: 0, fifth: true, wave: "sine" },
    able: { freq: 196, cutoff: 860, noise: 0.06, lfo: 0.08, pulse: 0.4, bpm: 88, dissonance: 0, fifth: true, wave: "sine" },
    sleep: { freq: 65, cutoff: 240, noise: 0.04, lfo: 0.03, pulse: 0, bpm: 48, dissonance: 0, fifth: false, wave: "sine" },
    clear: { freq: 261, cutoff: 1400, noise: 0.03, lfo: 0.05, pulse: 0.15, bpm: 80, dissonance: 0, fifth: true, wave: "sine" },
    held: { freq: 110, cutoff: 500, noise: 0.05, lfo: 0.04, pulse: 0.2, bpm: 60, dissonance: 0, fifth: true, wave: "sine" },
    moving: { freq: 174, cutoff: 780, noise: 0.07, lfo: 0.1, pulse: 0.45, bpm: 96, dissonance: 0, fifth: true, wave: "sine" }
  };

  function defaults() {
    return {
      version: 1,
      setupDone: false,
      userName: "",
      companionName: "Partner",
      safety: DEFAULT_SAFETY,
      count: {
        tempo: "steady",
        tone: "warm",
        numberSize: "present",
        speak: false
      },
      hereStates: HERE.map((s) => Object.assign({}, s, { trackTitle: "", trackUrl: "" })),
      thereStates: THERE.map((s) => Object.assign({}, s, { trackTitle: "", trackUrl: "" }))
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const d = defaults();
      const got = JSON.parse(raw);
      return Object.assign(d, got, {
        count: Object.assign(d.count, got.count || {}),
        hereStates: Array.isArray(got.hereStates) && got.hereStates.length ? got.hereStates : d.hereStates,
        thereStates: Array.isArray(got.thereStates) && got.thereStates.length ? got.thereStates : d.thereStates
      });
    } catch (e) {
      return defaults();
    }
  }

  function save() {
    if (guest) return;
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  const guest = isGuestMode();
  let state = load();
  let hereId = guest ? "wrecked" : state.hereStates[0].id;
  let thereId = guest ? "steady" : state.thereStates[0].id;
  let door = 0;
  let walkTimer = null;
  let countHold = false;
  let taps = [];
  let attuneIdx = 0;
  let leadTimer = null;
  let trackEl = null;
  let recStream = null;
  let recMedia = null;
  let trackBlobUrl = "";
  const decodedSamples = [null, null, null, null];
  const loopCache = {};

  const $ = (id) => document.getElementById(id);
  function on(id, ev, fn) {
    const el = $(id);
    if (el) el.addEventListener(ev, fn);
  }
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function hexMix(a, b, t) {
    const p = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const A = p(a), B = p(b);
    const r = (i) => Math.round(A[i] + (B[i] - A[i]) * t);
    return "#" + [r(0), r(1), r(2)].map((n) => n.toString(16).padStart(2, "0")).join("");
  }

  function findState(list, id) {
    return list.find((s) => s.id === id) || list[0];
  }
  function hereList() { return guest ? GUEST_HERE : state.hereStates; }
  function thereList() { return guest ? GUEST_THERE : state.thereStates; }
  function here() { return findState(hereList(), hereId); }
  function there() { return findState(thereList(), thereId); }
  function door4Title() {
    const n = (state.companionName || "").trim();
    if (n && n !== "Partner") return "Walk with " + n;
    return guest ? "Walk with me" : "Walk with Partner";
  }

  function setColors(c1, c2) {
    document.documentElement.style.setProperty("--c1", c1);
    document.documentElement.style.setProperty("--c2", c2);
  }

  function applyCountSize() {
    const map = { quiet: "18vw", present: "28vw", huge: "42vw" };
    const w = { quiet: "400", present: "300", huge: "250" };
    document.documentElement.style.setProperty("--count-size", map[state.count.numberSize] || map.present);
    document.documentElement.style.setProperty("--count-weight", w[state.count.numberSize] || w.present);
  }

  function show(id) {
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("on", v.id === id));
  }

  function bedFor(s) {
    return Object.assign({ freq: 120, cutoff: 500, noise: 0.06, lfo: 0.06, pulse: 0.2, bpm: 64, dissonance: 0, fifth: true, wave: "sine" }, BED[s.id] || {});
  }

  function normalizeUrl(raw) {
    if (!raw) return "";
    let u = String(raw).trim();
    if (!u) return "";
    if (/^spotify:/i.test(u)) return u;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u;
    return u;
  }

  function parseLink(raw) {
    const u = normalizeUrl(raw);
    if (!u) return null;
    try {
      const spUri = u.match(/^spotify:(track|album|playlist|episode|show):([A-Za-z0-9]+)/i);
      if (spUri) {
        return { kind: "spotify", embed: "https://open.spotify.com/embed/" + spUri[1] + "/" + spUri[2] + "?utm_source=generator" };
      }
      const url = new URL(u);
      const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "").replace(/^music\./, "music.");
      let yt = "";
      if (host === "youtu.be") yt = url.pathname.replace(/^\//, "").split("/")[0];
      else if (/(^|\.)youtube\.com$/.test(host) || /(^|\.)youtube-nocookie\.com$/.test(host)) {
        yt = url.searchParams.get("v") || ((url.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/) || [])[1] || "");
      }
      if (yt) {
        return { kind: "youtube", embed: "https://www.youtube.com/embed/" + yt + "?autoplay=1&playsinline=1&rel=0" };
      }
      if (/(^|\.)spotify\.com$/.test(host)) {
        const m = url.pathname.match(/\/(?:intl-[a-z]+\/)?(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/i);
        if (m) return { kind: "spotify", embed: "https://open.spotify.com/embed/" + m[1] + "/" + m[2] + "?utm_source=generator" };
      }
      if (/(^|\.)soundcloud\.com$/.test(host)) {
        return { kind: "soundcloud", embed: "https://w.soundcloud.com/player/?url=" + encodeURIComponent(url.href) + "&auto_play=true&hide_related=true&show_comments=false&visual=false" };
      }
      if (/(^|\.)music\.apple\.com$/.test(host) || /(^|\.)itunes\.apple\.com$/.test(host)) {
        return { kind: "apple", embed: "https://embed.music.apple.com" + url.pathname + url.search };
      }
      if (/(^|\.)dropbox\.com$/.test(host) || /(^|\.)dropboxusercontent\.com$/.test(host)) {
        url.searchParams.set("dl", "1");
        return { kind: "file", src: url.href };
      }
      if (/(^|\.)drive\.google\.com$/.test(host) || /(^|\.)docs\.google\.com$/.test(host)) {
        const id = (url.pathname.match(/\/d\/([^/]+)/) || [])[1] || url.searchParams.get("id");
        if (id) return { kind: "file", src: "https://drive.google.com/uc?export=download&id=" + id };
      }
      return { kind: "file", src: url.href };
    } catch (e) {
      return { kind: "file", src: u };
    }
  }

  function hideLinkPlayer() {
    const box = $("link-player");
    const frame = $("link-frame");
    if (box) box.hidden = true;
    if (frame) {
      frame.src = "about:blank";
      if (box) box.className = "";
    }
  }

  function showLinkPlayer(parsed) {
    const box = $("link-player");
    const frame = $("link-frame");
    if (!box || !frame || !parsed || !parsed.embed) return;
    box.hidden = false;
    box.className = parsed.kind === "youtube" ? "yt" : "";
    frame.src = parsed.embed;
  }

  function setWalkNote(msg) {
    const el = $("walk-phase");
    if (el && msg) el.textContent = msg;
  }

  async function playBlobLoop(blob) {
    const src = URL.createObjectURL(blob);
    trackBlobUrl = src;
    trackEl = new Audio();
    trackEl.preload = "auto";
    trackEl.loop = true;
    trackEl.volume = 0.85;
    trackEl.src = src;
    await trackEl.play();
  }

  async function playTrackOrBed(s, bedParams) {
    stopTrack();
    if (guest) {
      FourAudio.startBed(bedParams || bedFor(s));
      return "bed";
    }
    const local = s && loopCache[s.id];
    if (local && local.blob) {
      try {
        FourAudio.stopBed(0.15);
        await playBlobLoop(local.blob);
        setWalkNote("Your loop. On this phone.");
        return "local";
      } catch (e) {
        stopTrack();
      }
    }
    const parsed = parseLink(s && s.trackUrl);
    if (parsed && parsed.embed) {
      FourAudio.stopBed(0.2);
      showLinkPlayer(parsed);
      setWalkNote("Your link is in the player. Tap play if it doesn't start.");
      return "embed";
    }
    if (parsed && parsed.src) {
      try {
        trackEl = new Audio();
        trackEl.preload = "auto";
        trackEl.loop = true;
        trackEl.volume = 0.7;
        const failed = await new Promise((resolve) => {
          const t = setTimeout(() => resolve("timeout"), 8000);
          trackEl.onplaying = () => { clearTimeout(t); resolve(""); };
          trackEl.onerror = () => { clearTimeout(t); resolve("error"); };
          trackEl.src = parsed.src;
          const p = trackEl.play();
          if (p && p.catch) p.catch(() => {});
        });
        if (!failed) return "file";
        stopTrack();
        setWalkNote("That link wouldn't play. Using the bed. Load a loop on this phone and it will not fail.");
      } catch (e) {
        stopTrack();
      }
    }
    FourAudio.startBed(bedParams || bedFor(s));
    return "bed";
  }

  function stopTrack() {
    if (trackEl) {
      try { trackEl.pause(); } catch (e) {}
      try { trackEl.removeAttribute("src"); trackEl.load(); } catch (e) {}
      trackEl = null;
    }
    if (trackBlobUrl) {
      try { URL.revokeObjectURL(trackBlobUrl); } catch (e) {}
      trackBlobUrl = "";
    }
    hideLinkPlayer();
  }

  /* ---------- IndexedDB samples ---------- */
  function idb() {
    return new Promise((resolve, reject) => {
      const r = indexedDB.open(IDB_NAME, 2);
      r.onupgradeneeded = () => {
        const db = r.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
        if (!db.objectStoreNames.contains(IDB_LOOPS)) db.createObjectStore(IDB_LOOPS);
      };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  function loopKey(kind, id) { return kind + ":" + id; }
  async function saveLoop(kind, id, file) {
    if (!file) return;
    if (file.size > MAX_LOOP) {
      alert("That file is bigger than 25 MB. Pick a shorter loop.");
      return;
    }
    const db = await idb();
    await new Promise((res, rej) => {
      const tx = db.transaction(IDB_LOOPS, "readwrite");
      tx.objectStore(IDB_LOOPS).put({ blob: file, name: file.name, type: file.type }, loopKey(kind, id));
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    loopCache[id] = { blob: file, name: file.name };
  }
  async function deleteLoop(kind, id) {
    try {
      const db = await idb();
      await new Promise((res) => {
        const tx = db.transaction(IDB_LOOPS, "readwrite");
        tx.objectStore(IDB_LOOPS).delete(loopKey(kind, id));
        tx.oncomplete = res;
        tx.onerror = res;
      });
    } catch (e) {}
    delete loopCache[id];
  }
  async function loadLoops() {
    try {
      const db = await idb();
      const rows = await new Promise((res) => {
        const tx = db.transaction(IDB_LOOPS, "readonly");
        const q = tx.objectStore(IDB_LOOPS).getAllKeys();
        q.onsuccess = async () => {
          const keys = q.result || [];
          const out = {};
          for (const k of keys) {
            const item = await new Promise((r2) => {
              const tx2 = db.transaction(IDB_LOOPS, "readonly");
              const g = tx2.objectStore(IDB_LOOPS).get(k);
              g.onsuccess = () => r2(g.result);
              g.onerror = () => r2(null);
            });
            if (item && item.blob) {
              const id = String(k).split(":").slice(1).join(":");
              out[id] = { blob: item.blob, name: item.name || "loop" };
            }
          }
          res(out);
        };
        q.onerror = () => res({});
      });
      Object.keys(loopCache).forEach((k) => delete loopCache[k]);
      Object.assign(loopCache, rows);
      if ($("view-setup") && $("view-setup").classList.contains("on")) paintSetup();
    } catch (e) {}
  }
  async function saveSample(i, blob) {
    const db = await idb();
    await new Promise((res, rej) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(blob, "n" + i);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  }
  async function loadSamples() {
    try {
      const db = await idb();
      for (let i = 1; i <= 4; i++) {
        const blob = await new Promise((res) => {
          const tx = db.transaction(IDB_STORE, "readonly");
          const q = tx.objectStore(IDB_STORE).get("n" + i);
          q.onsuccess = () => res(q.result || null);
          q.onerror = () => res(null);
        });
        if (blob) {
          const buf = await blob.arrayBuffer();
          decodedSamples[i - 1] = await FourAudio.decodeSample(buf);
        }
      }
      FourAudio.setSamples(decodedSamples);
      paintRecButtons();
    } catch (e) {}
  }
  async function clearSamples() {
    decodedSamples[0] = decodedSamples[1] = decodedSamples[2] = decodedSamples[3] = null;
    FourAudio.setSamples(decodedSamples);
    try {
      const db = await idb();
      await new Promise((res) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).clear();
        tx.oncomplete = res;
        tx.onerror = res;
      });
    } catch (e) {}
    paintRecButtons();
  }

  /* ---------- views ---------- */
  function goWelcome() {
    if (guest || !$("view-welcome")) { goHome(); return; }
    show("view-welcome");
  }
  function goHome() {
    stopWalk();
    show("view-home");
    paintHome();
  }
  function goSetup() {
    stopWalk();
    show("view-setup");
    paintSetup();
  }
  function goAbout() {
    stopWalk();
    show("view-about");
  }

  function paintHome() {
    if ($("home-brand")) $("home-brand").textContent = "Four Doors";
    if (!$("q-here") || !$("q-there")) return;
    $("q-here").innerHTML = "";
    $("q-there").innerHTML = "";
    hereList().forEach((s) => {
      const b = document.createElement("button");
      b.className = "chip" + (s.id === hereId ? " on" : "");
      b.type = "button";
      b.textContent = s.label;
      b.addEventListener("click", () => { hereId = s.id; setColors(s.c1, s.c2); paintHome(); });
      $("q-here").appendChild(b);
    });
    if (!guest) {
      const hc = document.createElement("button");
      hc.className = "chip custom";
      hc.type = "button";
      hc.textContent = "type…";
      hc.addEventListener("click", () => addFree("here"));
      $("q-here").appendChild(hc);
    }

    thereList().forEach((s) => {
      const b = document.createElement("button");
      b.className = "chip" + (s.id === thereId ? " on" : "");
      b.type = "button";
      b.textContent = s.label;
      b.addEventListener("click", () => { thereId = s.id; paintHome(); });
      $("q-there").appendChild(b);
    });
    if (!guest) {
      const tc = document.createElement("button");
      tc.className = "chip custom";
      tc.type = "button";
      tc.textContent = "type…";
      tc.addEventListener("click", () => addFree("there"));
      $("q-there").appendChild(tc);
    }

    if ($("door4-title")) $("door4-title").textContent = door4Title();
    if ($("safety-line")) $("safety-line").textContent = guest ? GUEST_SAFETY : (state.safety || DEFAULT_SAFETY);
    if ($("guest-foot")) $("guest-foot").hidden = !guest;
    if ($("home-nav")) $("home-nav").hidden = !!guest;
    if (guest) document.body.classList.add("guest");
    setColors(here().c1, here().c2);
  }

  function addFree(kind) {
    const label = prompt(kind === "here" ? "Where are you, in your words?" : "Where do you want to go, in your words?");
    if (!label || !label.trim()) return;
    const id = "free-" + Date.now();
    const src = kind === "here" ? here() : there();
    const s = { id, label: label.trim(), c1: src.c1, c2: src.c2, trackTitle: "", trackUrl: "" };
    if (kind === "here") {
      state.hereStates.push(s);
      hereId = id;
    } else {
      state.thereStates.push(s);
      thereId = id;
    }
    save();
    paintHome();
  }

  function paintSetup() {
    if (!$("set-user")) return;
    $("set-user").value = state.userName;
    $("set-partner").value = state.companionName;
    $("set-safety").value = state.safety;
    $("set-speak").checked = !!state.count.speak;
    document.querySelectorAll("[data-tempo]").forEach((b) => b.classList.toggle("on", b.dataset.tempo === state.count.tempo));
    document.querySelectorAll("[data-tone]").forEach((b) => b.classList.toggle("on", b.dataset.tone === state.count.tone));
    document.querySelectorAll("[data-numsize]").forEach((b) => b.classList.toggle("on", b.dataset.numsize === state.count.numberSize));
    paintStates("here-list", state.hereStates, "here");
    paintStates("there-list", state.thereStates, "there");
    paintRecButtons();
    applyCountSize();
  }

  function paintStates(elId, list, kind) {
    const box = $(elId);
    box.innerHTML = "";
    list.forEach((s, i) => {
      const row = document.createElement("div");
      row.className = "state-row";
      const name = document.createElement("input");
      name.type = "text";
      name.className = "name";
      name.value = s.label;
      name.setAttribute("aria-label", "State name");
      name.addEventListener("change", () => { s.label = name.value.trim() || s.label; save(); });
      const c1 = document.createElement("input");
      c1.type = "color";
      c1.value = /^#/.test(s.c1) && s.c1.length === 7 ? s.c1 : "#2a1814";
      c1.addEventListener("input", () => { s.c1 = c1.value; save(); });
      const c2 = document.createElement("input");
      c2.type = "color";
      c2.value = /^#/.test(s.c2) && s.c2.length === 7 ? s.c2 : "#3d2a18";
      c2.addEventListener("input", () => { s.c2 = c2.value; save(); });
      const url = document.createElement("input");
      url.type = "text";
      url.inputMode = "url";
      url.autocapitalize = "off";
      url.autocomplete = "off";
      url.spellcheck = false;
      url.placeholder = "YouTube, Spotify, or an audio file link";
      url.value = s.trackUrl || "";
      const keepUrl = () => { s.trackUrl = normalizeUrl(url.value); url.value = s.trackUrl; save(); };
      url.addEventListener("change", keepUrl);
      url.addEventListener("blur", keepUrl);
      const tryBtn = document.createElement("button");
      tryBtn.type = "button";
      tryBtn.className = "try";
      tryBtn.textContent = "Try";
      tryBtn.addEventListener("click", async () => {
        keepUrl();
        await FourAudio.unlock();
        haltWalk();
        show("view-walk");
        $("walk-name").textContent = "Try this";
        $("walk-title").textContent = s.label;
        $("walk-phase").textContent = "";
        $("tap-wrap").hidden = true;
        $("bail").hidden = true;
        setColors(s.c1, s.c2);
        await playTrackOrBed(s, bedFor(s));
      });
      const del = document.createElement("button");
      del.className = "iconbtn";
      del.type = "button";
      del.textContent = "×";
      del.setAttribute("aria-label", "Remove " + s.label);
      del.addEventListener("click", async () => {
        if (list.length < 2) return;
        await deleteLoop(kind, s.id);
        list.splice(i, 1);
        save();
        paintSetup();
      });
      const file = document.createElement("input");
      file.type = "file";
      file.accept = "audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac,.aiff";
      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "load";
      const held = loopCache[s.id];
      loadBtn.textContent = held ? "Replace loop" : "Load a loop";
      loadBtn.addEventListener("click", () => file.click());
      file.addEventListener("change", async () => {
        const f = file.files && file.files[0];
        file.value = "";
        if (!f) return;
        await saveLoop(kind, s.id, f);
        s.loopName = f.name;
        save();
        paintSetup();
      });
      const status = document.createElement("span");
      status.className = "on-phone";
      status.textContent = held ? (held.name + " · on this phone") : "";
      const clearLoopBtn = document.createElement("button");
      clearLoopBtn.type = "button";
      clearLoopBtn.className = "linkish";
      clearLoopBtn.textContent = held ? "Clear loop" : "";
      clearLoopBtn.hidden = !held;
      clearLoopBtn.addEventListener("click", async () => {
        await deleteLoop(kind, s.id);
        s.loopName = "";
        save();
        paintSetup();
      });
      row.append(name, c1, c2, del);
      const rowLoop = document.createElement("div");
      rowLoop.className = "loop-row";
      rowLoop.append(loadBtn, status, clearLoopBtn);
      const row2 = document.createElement("div");
      row2.className = "state-row url-row";
      row2.append(url, tryBtn);
      box.append(row, rowLoop, row2);
    });
  }

  function paintRecButtons() {
    for (let i = 1; i <= 4; i++) {
      const b = $("rec-" + i);
      if (!b) continue;
      b.classList.toggle("has", !!decodedSamples[i - 1]);
      b.querySelector(".st").textContent = decodedSamples[i - 1] ? "kept" : "tap to record";
    }
  }

  /* ---------- walks ---------- */
  function stopWalk() {
    if (walkTimer) { clearTimeout(walkTimer); walkTimer = null; }
    if (leadTimer) { clearInterval(leadTimer); leadTimer = null; }
    FourAudio.stopAll();
    stopTrack();
    countHold = false;
    taps = [];
    door = 0;
    document.body.classList.remove("in-walk");
  }

  function haltWalk() {
    if (walkTimer) { clearTimeout(walkTimer); walkTimer = null; }
    if (leadTimer) { clearInterval(leadTimer); leadTimer = null; }
    FourAudio.stopAll();
    stopTrack();
    countHold = false;
    taps = [];
  }

  async function enterDoor(n) {
    haltWalk();
    door = n;
    await FourAudio.unlock();
    setColors(here().c1, here().c2);
    $("bail").hidden = n !== 2;
    if (n === 4) return startDoor4();
    show("view-walk");
    $("walk-name").textContent = ["", "Meet me first", "Take me there", "Lock to my body"][n];
    $("walk-phase").textContent = "";
    $("tap-wrap").hidden = n !== 3;
    $("walk-title").textContent = here().label + " → " + there().label;
    if (n === 1) startDoor1();
    if (n === 2) startDoor2();
    if (n === 3) startDoor3();
  }

  function startDoor1() {
    const h = here(), t = there();
    setColors(h.c1, h.c2);
    $("walk-title").textContent = "Meeting you at " + h.label + ".";
    $("walk-phase").textContent = "Short match. Then we walk.";
    playTrackOrBed(h, bedFor(h));
    const matchMs = 22000;
    walkTimer = setTimeout(() => {
      $("walk-title").textContent = "Walking toward " + t.label + ".";
      $("walk-phase").textContent = "Don't linger. You can stop.";
      if (t.trackUrl && t.trackUrl !== h.trackUrl) {
        playTrackOrBed(t, bedFor(t));
      } else {
        FourAudio.vectorBed(bedFor(t), 100);
      }
      let step = 0;
      const steps = 16;
      const tick = () => {
        step += 1;
        const p = step / steps;
        setColors(hexMix(h.c1, t.c1, p), hexMix(h.c2, t.c2, p));
        if (step < steps) walkTimer = setTimeout(tick, 6000);
      };
      tick();
    }, matchMs);
  }

  function startDoor2() {
    const t = there();
    setColors(t.c1, t.c2);
    $("walk-title").textContent = "Here is " + t.label + ".";
    $("walk-phase").textContent = "When you need out now.";
    $("bail").hidden = false;
    playTrackOrBed(t, bedFor(t));
  }

  function startDoor3() {
    const h = here(), t = there();
    setColors(h.c1, h.c2);
    $("walk-title").textContent = "Tap with your breath. Or a pulse.";
    $("walk-phase").textContent = reduced()
      ? "Motion is quiet on this phone. Color will still shift."
      : "We'll lock your tempo, then walk it toward " + t.label + ".";
    taps = [];
    FourAudio.startBed(Object.assign(bedFor(h), { pulse: 0.15 }));
    $("tap-pad").textContent = "Tap";
  }

  function onBodyTap() {
    const nowt = Date.now();
    taps.push(nowt);
    taps = taps.filter((x) => nowt - x < 8000);
    $("tap-pad").classList.add("hit");
    setTimeout(() => $("tap-pad").classList.remove("hit"), 120);
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {}
    if (taps.length < 3) {
      $("walk-phase").textContent = "Again. A few more.";
      return;
    }
    const iv = [];
    for (let i = 1; i < taps.length; i++) iv.push(taps[i] - taps[i - 1]);
    iv.sort((a, b) => a - b);
    const med = iv[Math.floor(iv.length / 2)];
    let bpm = 60000 / med;
    const asBreath = bpm < 40;
    const dest = there().id;
    let target;
    if (asBreath) {
      target = dest === "sleep" ? 7 : dest === "held" ? 8 : dest === "moving" || dest === "able" ? 14 : 11;
      bpm = Math.max(5, Math.min(30, bpm));
    } else {
      target = dest === "sleep" ? 56 : dest === "held" ? 64 : dest === "moving" || dest === "able" ? 88 : 72;
      bpm = Math.max(40, Math.min(140, bpm));
    }
    $("walk-title").textContent = "Locked at " + Math.round(bpm) + (asBreath ? " breaths" : "") + ".";
    $("walk-phase").textContent = "Walking toward " + Math.round(target) + ".";
    FourAudio.vectorBed(Object.assign(bedFor(there()), { bpm: target, pulse: reduced() ? 0 : 0.55 }), 90);
    const start = Date.now();
    const fromB = bpm, toB = target;
    const hc = here(), tc = there();
    if (walkTimer) clearTimeout(walkTimer);
    const pulse = () => {
      const p = Math.min(1, (Date.now() - start) / 90000);
      const cur = fromB + (toB - fromB) * p;
      setColors(hexMix(hc.c1, tc.c1, p), hexMix(hc.c2, tc.c2, p));
      if (!reduced()) {
        $("tap-pad").classList.add("hit");
        setTimeout(() => $("tap-pad").classList.remove("hit"), Math.min(200, 30000 / cur));
      }
      $("tap-pad").textContent = String(Math.round(cur));
      if (p < 1 && door === 3) walkTimer = setTimeout(pulse, 60000 / cur);
    };
    pulse();
  }

  /* ---------- door 4 ---------- */
  function startDoor4() {
    show("view-partner");
    applyCountSize();
    const name = state.companionName || "Partner";
    $("partner-name").textContent = name;
    $("count-num").textContent = "·";
    $("count-words").textContent = "";
    $("partner-line").textContent = name + " is here.";
    $("ready-tap").hidden = false;
    $("partner-talk").hidden = true;
    countHold = false;
    taps = [];
    attuneIdx = 0;
    const h = here();
    setColors(h.c1, h.c2);
    $("ready-tap").textContent = "Tap with me. We'll find a count.";
    FourAudio.setSamples(decodedSamples);
  }

  function partnerTap() {
    const nowt = Date.now();
    taps.push(nowt);
    taps = taps.filter((x) => nowt - x < 10000);
    try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) {}
    if (taps.length < 4) {
      $("ready-tap").textContent = ["", "Again.", "Again.", "One more."][taps.length] || "Again.";
      return;
    }
    const iv = [];
    for (let i = 1; i < taps.length; i++) iv.push(taps[i] - taps[i - 1]);
    iv.sort((a, b) => a - b);
    const med = iv[Math.floor(iv.length / 2)];
    const range = FourAudioMeta.TEMPO_RANGE[state.count.tempo] || [48, 80];
    let bpm = 60000 / med;
    bpm = Math.max(range[0], Math.min(range[1], bpm));
    holdCount(bpm);
  }

  function holdCount(bpm) {
    countHold = true;
    $("ready-tap").hidden = true;
    $("partner-talk").hidden = false;
    const words = ["one", "two", "three", "four"];
    const h = here(), t = there();
    const start = Date.now();
    FourAudio.startCount({
      bpm,
      tone: state.count.tone,
      speak: state.count.speak,
      onBeat: (n) => {
        $("count-num").textContent = String(n);
        $("count-words").textContent = words[n - 1];
        const wash = $("partner-wash");
        if (!reduced()) {
          wash.classList.add("beat");
          $("count-num").classList.add("hit");
          setTimeout(() => {
            wash.classList.remove("beat");
            $("count-num").classList.remove("hit");
          }, 140);
        }
        try { if (navigator.vibrate) navigator.vibrate(n === 1 ? 16 : 8); } catch (e) {}
        const p = Math.min(1, (Date.now() - start) / 180000);
        setColors(hexMix(h.c1, t.c1, p * 0.65), hexMix(h.c2, t.c2, p * 0.65));
        if (n === 1) maybePartnerLine();
      }
    });
    sayPartner(FourPartner.attuneLines(state.companionName || "Partner", h.label, t.label)[0]);
  }

  function maybePartnerLine() {
    const lines = FourPartner.attuneLines(state.companionName || "Partner", here().label, there().label)
      .concat(FourPartner.leadLines(state.companionName || "Partner", there().label));
    attuneIdx += 1;
    if (attuneIdx === 1 || attuneIdx === 3 || attuneIdx === 8 || attuneIdx === 16) {
      const line = lines[Math.min(attuneIdx === 1 ? 1 : attuneIdx === 3 ? 2 : attuneIdx === 8 ? 4 : 5, lines.length - 1)];
      sayPartner(line);
    }
  }

  function sayPartner(line) {
    $("partner-line").textContent = line;
  }

  function onPartnerSay(text) {
    const r = FourPartner.replyTo(text, {
      name: state.companionName || "Partner",
      here: here().label,
      there: there().label
    });
    sayPartner(r.line);
    if (r.kind === "stop") { goHome(); return; }
    if (r.kind === "door") { enterDoor(r.door); return; }
    if (r.kind === "tempo") {
      const next = FourAudio.countBpm + (r.dir > 0 ? 6 : -6);
      FourAudio.setCountBpm(next);
    }
    if (r.kind === "human") {
      $("back-doors-note").hidden = false;
    }
  }

  /* ---------- record count ---------- */
  async function recordBeat(i) {
    const btn = $("rec-" + i);
    if (recMedia) {
      recMedia.stop();
      recMedia = null;
      return;
    }
    try {
      await FourAudio.unlock();
      recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "";
      const chunks = [];
      recMedia = new MediaRecorder(recStream, mime ? { mimeType: mime } : undefined);
      recMedia.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      recMedia.onstop = async () => {
        recStream.getTracks().forEach((t) => t.stop());
        recStream = null;
        recMedia = null;
        btn.classList.remove("on");
        const blob = new Blob(chunks, { type: chunks[0] && chunks[0].type || "audio/webm" });
        await saveSample(i, blob);
        const buf = await blob.arrayBuffer();
        decodedSamples[i - 1] = await FourAudio.decodeSample(buf);
        FourAudio.setSamples(decodedSamples);
        paintRecButtons();
      };
      recMedia.start();
      btn.classList.add("on");
      btn.querySelector(".st").textContent = "recording… tap to stop";
    } catch (e) {
      btn.querySelector(".st").textContent = "mic blocked";
    }
  }

  /* ---------- wire ---------- */
  function readSetupFields() {
    state.userName = $("set-user").value.trim();
    state.companionName = $("set-partner").value.trim() || "Partner";
    state.safety = $("set-safety").value.trim() || DEFAULT_SAFETY;
    state.count.speak = $("set-speak").checked;
    state.setupDone = true;
    save();
  }

  function bind() {
    on("go-setup", "click", goSetup);
    on("go-defaults", "click", () => { state.setupDone = true; save(); goHome(); });
    on("home-setup", "click", goSetup);
    on("home-about", "click", goAbout);
    on("setup-done", "click", () => { readSetupFields(); goHome(); });
    on("setup-home", "click", () => { readSetupFields(); goHome(); });
    on("about-home", "click", goHome);
    on("set-speak", "change", () => { if ($("set-speak")) { state.count.speak = $("set-speak").checked; save(); } });
    document.querySelectorAll("[data-tempo]").forEach((b) => b.addEventListener("click", () => { state.count.tempo = b.dataset.tempo; save(); paintSetup(); }));
    document.querySelectorAll("[data-tone]").forEach((b) => b.addEventListener("click", () => { state.count.tone = b.dataset.tone; save(); paintSetup(); }));
    document.querySelectorAll("[data-numsize]").forEach((b) => b.addEventListener("click", () => { state.count.numberSize = b.dataset.numsize; applyCountSize(); save(); paintSetup(); }));
    on("add-here", "click", () => {
      state.hereStates.push({ id: "h-" + Date.now(), label: "new here", c1: "#2a1814", c2: "#1a0c0a", trackTitle: "", trackUrl: "" });
      save(); paintSetup();
    });
    on("add-there", "click", () => {
      state.thereStates.push({ id: "t-" + Date.now(), label: "new there", c1: "#1c2c28", c2: "#0c1614", trackTitle: "", trackUrl: "" });
      save(); paintSetup();
    });
    on("clear-rec", "click", clearSamples);
    for (let i = 1; i <= 4; i++) {
      on("rec-" + i, "click", () => recordBeat(i));
    }

    on("door-1", "click", () => enterDoor(1));
    on("door-2", "click", () => enterDoor(2));
    on("door-3", "click", () => enterDoor(3));
    on("door-4", "click", () => enterDoor(4));

    on("walk-stop", "click", goHome);
    on("walk-mute", "click", () => {
      FourAudio.setMuted(!FourAudio.muted);
      if ($("walk-mute")) $("walk-mute").textContent = FourAudio.muted ? "Sound off" : "Sound";
    });
    on("bail", "click", () => enterDoor(1));
    on("switch-1", "click", () => enterDoor(1));
    on("switch-2", "click", () => enterDoor(2));
    on("switch-3", "click", () => enterDoor(3));
    on("switch-4", "click", () => enterDoor(4));
    on("tap-pad", "click", onBodyTap);

    on("partner-stop", "click", goHome);
    on("partner-mute", "click", () => {
      FourAudio.setMuted(!FourAudio.muted);
      if ($("partner-mute")) $("partner-mute").textContent = FourAudio.muted ? "Sound off" : "Sound";
    });
    on("ready-tap", "click", async () => {
      await FourAudio.unlock();
      partnerTap();
    });
    on("partner-send", "click", sendTalk);
    on("partner-input", "keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); sendTalk(); }
    });
    on("p-switch-1", "click", () => enterDoor(1));
    on("p-switch-2", "click", () => enterDoor(2));
    on("p-switch-3", "click", () => enterDoor(3));
  }

  function sendTalk() {
    const v = $("partner-input").value.trim();
    if (!v) return;
    $("partner-input").value = "";
    onPartnerSay(v);
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  applyCountSize();
  bind();
  if (guest) {
    document.body.classList.add("guest");
    goHome();
  } else {
    loadSamples();
    loadLoops();
    if (state.setupDone) goHome();
    else goWelcome();
  }
})();
