(() => {
  const { $, state, dom, entities, audio, music, ui } = FP;
  const { hint, menu } = dom;
  const Q = CONFIG.question;
  const qn = $("#qn");

  let dodges = 0;
  let qDone = 0;
  let qArmed = 0;
  let lastDodge = 0;

  $("#qlab").textContent = Q.label;
  $("#qt").textContent = Q.title || "";
  const voiceWrap = $("#qvoice");
  const voiceBtn = $("#qvoice-btn");
  const voiceTime = $("#qvoice-time");
  const voiceMsg = $("#qvoice-msg");
  const voiceLabel = Q.voiceLabel || "Play my voice";
  voiceBtn.textContent = voiceLabel;

  const voice = new Audio();
  if (Q.voiceSrc) voice.src = Q.voiceSrc;
  function applyVoiceVol() {
    voice.muted = !state.soundOn;
    voice.volume = Math.max(0, Math.min(1, state.masterVol ?? 1));
  }
  applyVoiceVol();
  FP.voice = {
    applyVolume: applyVoiceVol,
    setMuted: () => applyVoiceVol(),
  };

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const s = Math.floor(sec);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  function updateVoiceTime() {
    voiceTime.textContent = `${fmtTime(voice.currentTime)} / ${fmtTime(voice.duration)}`;
  }

  function stopVoice() {
    voice.pause();
    voice.currentTime = 0;
    voiceWrap.classList.remove("playing");
    voiceBtn.textContent = voiceLabel;
    updateVoiceTime();
  }

  voice.onloadedmetadata = updateVoiceTime;
  voice.ontimeupdate = updateVoiceTime;
  voice.onplay = () => {
    voiceWrap.classList.add("playing");
    voiceBtn.textContent = "Pause voice";
    voiceMsg.textContent = "";
  };
  voice.onpause = () => {
    voiceWrap.classList.remove("playing");
    voiceBtn.textContent =
      voice.currentTime > 0 && !voice.ended ? "Resume voice" : voiceLabel;
  };
  voice.onended = () => {
    voice.currentTime = 0;
    voiceWrap.classList.remove("playing");
    voiceBtn.textContent = voiceLabel;
    updateVoiceTime();
  };
  voice.onerror = () => {
    voiceWrap.classList.remove("playing");
    voiceBtn.textContent = voiceLabel;
    if (Q.voiceSrc) voiceMsg.textContent = "Could not load voice audio file.";
  };

  voiceBtn.onclick = () => {
    if (!Q.voiceSrc) {
      voiceMsg.textContent =
        "Add your recording path in config/question.js (voiceSrc).";
      return;
    }
    if (voice.paused) {
      voice.play().catch(() => {
        voiceMsg.textContent = "Could not play voice audio file.";
      });
    } else {
      voice.pause();
    }
  };
  const qx = $("#qx");
  qx.textContent = "";
  String(Q.text || "")
    .trim()
    .split(/\n\s*\n/)
    .forEach((part) => {
      const p = document.createElement("p");
      p.textContent = part.trim();
      qx.appendChild(p);
    });
  $("#qy").textContent = Q.yes;
  qn.textContent = Q.no;

  function isPointerOverNo(cx = state.mxp, cy = state.myp) {
    if ($("#m4").style.display !== "flex" || qDone) return false;
    const r = qn.getBoundingClientRect();
    return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
  }

  function openQ() {
    qArmed = 1;
    lastDodge = 0;
    qn.style.transition = "";
    qn.style.position = "";
    qn.style.left = qn.style.top = "";
    if (!qDone) qn.textContent = Q.no;
    $("#qm").textContent = "";
    requestAnimationFrame(() => {
      if (isPointerOverNo()) dodge();
    });
  }

  function dodge() {
    if (!qArmed || qDone || (Q.noDodgeLimit && dodges >= Q.noDodgeLimit)) {
      return;
    }
    const now = performance.now();
    if (now - lastDodge < 90) return;
    lastDodge = now;

    if (qn.style.position !== "fixed") {
      const r = qn.getBoundingClientRect();
      qn.style.transition = "none";
      qn.style.position = "fixed";
      qn.style.left = r.left + "px";
      qn.style.top = r.top + "px";
      void qn.offsetWidth;
    }

    dodges++;
    const L = Q.noLines;
    if (L && L.length) qn.textContent = L[dodges % L.length];

    const w = qn.offsetWidth || 90;
    const h = qn.offsetHeight || 44;
    let x;
    let y;
    let k = 0;
    do {
      x = 12 + Math.random() * Math.max(0, innerWidth - w - 24);
      y = 12 + Math.random() * Math.max(0, innerHeight - h - 24);
      k++;
    } while (
      k < 25 &&
      Math.hypot(x + w / 2 - state.mxp, y + h / 2 - state.myp) < 190
    );

    qn.style.transition = "left .12s ease-out, top .12s ease-out";
    qn.style.left = x + "px";
    qn.style.top = y + "px";
  }

  ["pointerenter", "pointerover", "pointerdown", "touchstart", "focus"].forEach(
    (ev) =>
      qn.addEventListener(
        ev,
        (e) => {
          if (ev === "touchstart") e.preventDefault();
          if (typeof e.clientX === "number") {
            state.mxp = e.clientX;
            state.myp = e.clientY;
          }
          dodge();
        },
        { passive: false },
      ),
  );

  qn.addEventListener("transitionend", () => {
    if (isPointerOverNo()) dodge();
  });

  addEventListener("pointermove", (e) => {
    if ($("#m4").style.display !== "flex" || qDone) return;
    state.mxp = e.clientX;
    state.myp = e.clientY;
    if (isPointerOverNo(e.clientX, e.clientY)) dodge();
  });

  qn.onclick = () => {
    if (qDone) return;
    audio.sad();
    $("#qm").textContent = Q.noMessage;
    dodge();
  };

  $("#qy").onclick = () => {
    if (qDone) return;
    qDone = 1;
    stopVoice();
    if (music && music.fadeInStart) music.fadeInStart("wildflower");
    qn.style.display = "none";
    $("#qy").style.display = "none";
    $("#qm").textContent = Q.yesMessage;
    state.lock = 1;
    state.happy = 1;
    state.patT = 6;
    audio.purr();
    audio.chirp();
    [1600, 3200].forEach((d) => setTimeout(audio.purr, d));
    [1200, 2600].forEach((d) => setTimeout(audio.chirp, d));
    for (let i = 0; i < 20; i++) {
      setTimeout(
        () =>
          ui.heartAt(
            innerWidth / 2 + (Math.random() - 0.5) * 300,
            innerHeight * (0.35 + Math.random() * 0.25),
          ),
        i * 220,
      );
    }
    setTimeout(() => {
      stopVoice();
      $("#m4").style.display = "none";
      menu.style.display = "none";
      dom.hint.style.opacity = 1;
      entities.bq.visible = true;
      state.bqK = 0;
      state.cy0 = state.yaw;
      state.cp0 = state.pitch;
      state.catK = 0;
      state.st = 8;
      state.yesStage = "hop";
      state.yesT = 0;
    }, 2200);
  };

  ui.onOpen("m4", openQ);
  ui.onClose("m4", stopVoice);
})();
