(() => {
  const { $, state } = FP;
  const SONGS =
    CONFIG.songs && CONFIG.songs.length
      ? CONFIG.songs
      : [{ title: "Demo tune", src: "" }];
  const music = new Audio();
  let ti = 0;
  let demoU;

  let fadeTimer;
  let trackGain = 1;

  function demoWav() {
    const sr = 16000;
    const N = [392, 440, 523.25, 587.33, 659.25, 587.33, 523.25, 440];
    const L = Math.floor(sr * 0.45);
    const n = L * N.length * 2;
    const d = new Int16Array(n);
    for (let i = 0; i < n; i++) {
      const f = N[Math.floor(i / L) % N.length];
      const tt = (i % L) / sr;
      const e = Math.exp(-tt * 4);
      d[i] =
        Math.sin((2 * Math.PI * f * i) / sr) * e * 9000 +
        Math.sin((4 * Math.PI * f * i) / sr) * e * 2500;
    }
    const b = new ArrayBuffer(44 + n * 2);
    const v = new DataView(b);
    const w = (o, t) =>
      [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF");
    v.setUint32(4, 36 + n * 2, true);
    w(8, "WAVEfmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sr, true);
    v.setUint32(28, sr * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    w(36, "data");
    v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, d[i], true);
    return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
  }

  function updateList() {
    document.querySelectorAll("#plist .track").forEach((btn, idx) => {
      btn.classList.toggle("active", idx === ti && state.bbStarted);
    });
  }

  function load(i) {
    ti = (i + SONGS.length) % SONGS.length;
    const g = SONGS[ti];
    music.src = g.src || (demoU = demoU || demoWav());
    $("#ptitle").textContent = g.title + (g.artist ? " — " + g.artist : "");
    if ($("#pside")) {
      $("#pside").textContent = `SIDE A · ${String(ti + 1).padStart(2, "0")}`;
    }
    paintSeek(0, 0);
    updateList();
  }

  const play = () => music.play().catch(() => {});
  const seekEl = $("#pseek");
  let isSeeking = false;
  const fmt = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const s = Math.floor(sec);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };
  const paintSeek = (cur, dur) => {
    const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
    seekEl.value = dur > 0 ? (pct / 100) * 1000 : 0;
    seekEl.style.setProperty("--p", `${pct.toFixed(1)}%`);
    if ($("#ptime")) {
      $("#ptime").textContent = `${fmt(cur)} / ${fmt(dur)}`;
    }
    if ($("#pcounter")) {
      const cnt = Math.min(9999, Math.max(0, Math.floor((cur || 0) * 2)));
      $("#pcounter").textContent = String(cnt).padStart(4, "0");
    }
  };
  const updProgress = () => {
    if (isSeeking) return;
    paintSeek(music.currentTime || 0, music.duration || 0);
  };
  const updPP = () => {
    const playing = !music.paused;
    const pl = $("#pl");
    const pp = $("#pp");
    pl.classList.toggle("playing", playing);
    pp.classList.toggle("is-playing", playing);
    pp.setAttribute("aria-pressed", String(playing));
    pp.textContent = playing ? "❚❚ PAUSE" : "▶ PLAY";
    if ($("#pmode")) {
      $("#pmode").textContent = playing
        ? "PLAYING"
        : state.bbStarted
          ? "PAUSED"
          : "READY";
    }
  };

  // Build Dual-Channel LED VU Meter
  const vuHost = $("#pvu");
  const vuChannels = [];
  if (vuHost) {
    ["L", "R"].forEach((label) => {
      const row = document.createElement("div");
      row.className = "vu-row";
      const ch = document.createElement("span");
      ch.className = "vu-ch";
      ch.textContent = label;
      const barsWrap = document.createElement("div");
      barsWrap.className = "vu-bars";
      const bars = [];
      for (let i = 0; i < 10; i++) {
        const b = document.createElement("span");
        b.className =
          i >= 9 ? "vu-bar peak" : i >= 6 ? "vu-bar warm" : "vu-bar";
        barsWrap.appendChild(b);
        bars.push(b);
      }
      row.append(ch, barsWrap);
      vuHost.appendChild(row);
      vuChannels.push(bars);
    });
  }

  let vuLevels = [0, 0];
  function tickVu() {
    requestAnimationFrame(tickVu);
    if (!vuChannels.length) return;
    const pl = $("#pl");
    if (!pl || pl.style.display === "none") return;
    const now = performance.now() / 1000;
    const active = !music.paused;
    const gain = state.soundOn
      ? Math.max(0.18, Math.min(1, trackGain * (state.masterVol ?? 1)))
      : 0.15;
    vuChannels.forEach((bars, chIdx) => {
      const phase = chIdx * 1.45;
      const target = active
        ? gain *
          (0.45 +
            0.3 * Math.sin(now * 6.4 + phase) +
            0.18 * Math.sin(now * 13.7 + phase * 1.7) +
            0.09 * Math.cos(now * 21.3 - phase))
        : 0;
      vuLevels[chIdx] += (Math.max(0, Math.min(1, target)) - vuLevels[chIdx]) * 0.24;
      const lit = Math.round(vuLevels[chIdx] * bars.length);
      bars.forEach((b, idx) => b.classList.toggle("on", idx < lit));
    });
  }
  tickVu();

  const plist = $("#plist");
  SONGS.forEach((g, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "track";
    const num = document.createElement("span");
    num.className = "tnum";
    num.textContent = String(idx + 1).padStart(2, "0");
    const name = document.createElement("span");
    name.className = "tname";
    name.textContent = g.title;
    if (g.artist) {
      const art = document.createElement("span");
      art.className = "tart";
      art.textContent = ` – ${g.artist}`;
      name.appendChild(art);
    }
    const playCue = document.createElement("span");
    playCue.className = "tplay";
    playCue.setAttribute("aria-hidden", "true");
    playCue.textContent = "▶";
    const eq = document.createElement("span");
    eq.className = "teq";
    eq.setAttribute("aria-hidden", "true");
    eq.append(
      document.createElement("span"),
      document.createElement("span"),
      document.createElement("span"),
    );
    btn.append(num, name, playCue, eq);
    btn.onclick = () => selectTrack(idx);
    plist.appendChild(btn);
  });

  function selectTrack(idx) {
    if (idx < 0 || idx >= SONGS.length) return;
    clearInterval(fadeTimer);
    trackGain = 1;
    applyVolume();
    state.bbStarted = 1;
    load(idx);
    play();
  }

  addEventListener("keydown", (e) => {
    const pl = $("#pl");
    if (e.repeat || !pl.style.display || pl.style.display === "none") return;
    const n = Number(e.key);
    if (n >= 1 && n <= SONGS.length) {
      selectTrack(n - 1);
    }
  });

  music.onplay = music.onplaying = () => {
    state.bbPlay = 1;
    updPP();
  };
  music.onpause = () => {
    state.bbPlay = 0;
    updPP();
  };
  music.onended = () => {
    load(ti + 1);
    play();
  };
  music.onloadedmetadata = updProgress;
  music.ontimeupdate = updProgress;

  const seekTo = (t) => {
    const dur = music.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    const clamped = Math.max(0, Math.min(dur - 0.1, t));
    music.currentTime = clamped;
    paintSeek(clamped, dur);
  };

  ["pointerdown", "mousedown", "touchstart"].forEach((ev) =>
    seekEl.addEventListener(ev, () => {
      isSeeking = true;
    }),
  );

  ["pointerup", "mouseup", "touchend", "pointercancel"].forEach((ev) =>
    addEventListener(ev, () => {
      if (!isSeeking) return;
      isSeeking = false;
      seekTo((seekEl.value / 1000) * (music.duration || 0));
    }),
  );

  seekEl.oninput = () => {
    const dur = music.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    const target = (seekEl.value / 1000) * dur;
    paintSeek(target, dur);
    if (!isSeeking) seekTo(target);
  };
  seekEl.onchange = () => {
    isSeeking = false;
    seekTo((seekEl.value / 1000) * (music.duration || 0));
  };
  $("#pp").onclick = () => {
    if (music.paused) {
      if (!state.bbStarted) {
        state.bbStarted = 1;
        load(0);
      }
      clearInterval(fadeTimer);
      trackGain = 1;
      applyVolume();
      play();
    } else {
      clearInterval(fadeTimer);
      music.pause();
    }
  };
  $("#pback").onclick = () => seekTo((music.currentTime || 0) - 10);
  $("#pfwd").onclick = () => seekTo((music.currentTime || 0) + 10);
  $("#pprev").onclick = () => {
    load(ti - 1);
    play();
  };
  $("#pnext").onclick = () => {
    load(ti + 1);
    play();
  };
  const plEl = $("#pl");
  const topBar = $(".pl-top");
  const resizeHandle = $("#presize");
  let winAction = null;

  function anchorPixelBox() {
    const r = plEl.getBoundingClientRect();
    plEl.style.left = `${r.left}px`;
    plEl.style.top = `${r.top}px`;
    plEl.style.bottom = "auto";
    plEl.style.transform = "none";
    return r;
  }

  function clampBox() {
    if (plEl.style.display === "none" || !plEl.style.display) return;
    if (plEl.style.transform === "none") {
      const w = Math.min(plEl.offsetWidth, innerWidth - 16);
      const h = Math.min(plEl.offsetHeight, innerHeight - 16);
      const l = Math.max(8, Math.min(innerWidth - w - 8, parseFloat(plEl.style.left) || 8));
      const t = Math.max(8, Math.min(innerHeight - h - 8, parseFloat(plEl.style.top) || 8));
      plEl.style.left = `${l}px`;
      plEl.style.top = `${t}px`;
      plEl.classList.toggle("compact", w < 365);
      plEl.classList.toggle("mini", h < 225);
    }
  }

  topBar.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, input")) return;
    const r = anchorPixelBox();
    plEl.classList.add("dragging");
    winAction = {
      type: "move",
      sx: e.clientX,
      sy: e.clientY,
      sl: r.left,
      st: r.top,
      w: r.width,
      h: r.height,
    };
  });

  resizeHandle.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    const r = anchorPixelBox();
    winAction = {
      type: "resize",
      sx: e.clientX,
      sy: e.clientY,
      sl: r.left,
      st: r.top,
      w: r.width,
      h: r.height,
    };
  });

  addEventListener("pointermove", (e) => {
    if (!winAction) return;
    if (winAction.type === "move") {
      const nl = Math.max(
        8,
        Math.min(innerWidth - winAction.w - 8, winAction.sl + e.clientX - winAction.sx),
      );
      const nt = Math.max(
        8,
        Math.min(innerHeight - winAction.h - 8, winAction.st + e.clientY - winAction.sy),
      );
      plEl.style.left = `${nl}px`;
      plEl.style.top = `${nt}px`;
    } else {
      const nw = Math.max(
        268,
        Math.min(Math.min(720, innerWidth - winAction.sl - 8), winAction.w + e.clientX - winAction.sx),
      );
      const nh = Math.max(
        162,
        Math.min(Math.min(680, innerHeight - winAction.st - 8), winAction.h + e.clientY - winAction.sy),
      );
      plEl.style.width = `${nw}px`;
      plEl.style.height = `${nh}px`;
      plEl.classList.toggle("compact", nw < 365);
      plEl.classList.toggle("mini", nh < 225);
    }
  });

  ["pointerup", "pointercancel"].forEach((ev) =>
    addEventListener(ev, () => {
      if (!winAction) return;
      winAction = null;
      plEl.classList.remove("dragging");
    }),
  );

  addEventListener("resize", clampBox);

  $("#pclose").onclick = () => (plEl.style.display = "none");


  function applyVolume() {
    music.muted = !state.soundOn;
    const mVol = Math.max(0, Math.min(1, state.masterVol ?? 1));
    const muVol = Math.max(0, Math.min(1, state.musicVol ?? 1));
    music.volume = Math.max(0, Math.min(1, trackGain * mVol * muVol));
  }

  function setMusicVol(v) {
    state.musicVol = Math.max(0, Math.min(1, Number(v) || 0));
    applyVolume();
    return state.musicVol;
  }

  function boombox() {
    clearInterval(fadeTimer);
    trackGain = 1;
    applyVolume();
    plEl.style.display = "flex";
    clampBox();
    if (!state.bbStarted) {
      state.bbStarted = 1;
      load(0);
    }
    if (music.paused) play();
  }

  function findSongIndex(query) {
    if (!query) return 0;
    const q = String(query).toLowerCase();
    const idx = SONGS.findIndex(
      (g) =>
        String(g.title || "").toLowerCase().includes(q) ||
        String(g.src || "").toLowerCase().includes(q),
    );
    return idx >= 0 ? idx : 0;
  }

  function fadeInStart(query = "wildflower") {
    if (!state.bbStarted) {
      state.bbStarted = 1;
      load(findSongIndex(query));
    }
    if (!music.paused) return;
    clearInterval(fadeTimer);
    trackGain = 0;
    applyVolume();
    play();
    fadeTimer = setInterval(() => {
      trackGain = Math.min(0.75, trackGain + 0.02);
      applyVolume();
      if (trackGain >= 0.75 || music.paused) clearInterval(fadeTimer);
    }, 90);
  }

  function setMuted() {
    applyVolume();
  }

  applyVolume();
  updPP();

  FP.music = { boombox, fadeInStart, setMuted, setMusicVol, applyVolume };
})();
