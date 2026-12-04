(() => {
  const { $, state, dom, scene, entities, audio, music, ui } = FP;
  const { hint } = dom;
  const { R, C } = scene;
  const { cat, blackCat, bb, box } = entities;

  $("#go").onclick = () => {
    audio.startAudio();
    $("#start").style.display = "none";
    $("#snd-bar").style.display = "flex";
    state.st = 0;
    state.t = 0;
    hint.textContent = "Drag to look around.";
  };

  const sndBar = $("#snd-bar");
  const sndBtn = $("#snd");
  const volSlider = $("#vol-slider");
  const volVal = $("#vol-val");
  let lastNonZeroVol = 1;

  const SPK_ON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const SPK_OFF_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>';

  function syncAudioHud() {
    const muted = !state.soundOn || state.masterVol <= 0;
    const pct = Math.round((state.masterVol ?? 1) * 100);
    sndBtn.innerHTML = muted ? SPK_OFF_SVG : SPK_ON_SVG;
    sndBtn.classList.toggle("muted", muted);
    sndBtn.title = muted ? "Unmute audio" : "Mute audio";
    sndBar.classList.toggle("is-muted", muted);
    volSlider.value = pct;
    volSlider.style.setProperty("--p", `${pct}%`);
    volVal.textContent = muted && pct === 0 ? "0%" : `${pct}%`;
  }

  sndBtn.onclick = () => {
    if (!state.soundOn || state.masterVol <= 0) {
      if (!state.soundOn) audio.toggleSound();
      if (state.masterVol <= 0) audio.setMasterVol(lastNonZeroVol || 1);
    } else {
      audio.toggleSound();
    }
    syncAudioHud();
  };

  volSlider.oninput = (e) => {
    const pct = Math.round(Number(e.target.value));
    const v = pct / 100;
    if (v > 0) lastNonZeroVol = v;
    if (v <= 0 && state.soundOn) audio.toggleSound();
    else if (v > 0 && !state.soundOn) audio.toggleSound();
    audio.setMasterVol(v);
    music.setMusicVol(1);
    syncAudioHud();
  };

  syncAudioHud();

  addEventListener("pointerdown", (e) => {
    state.drag = 1;
    state.lx = state.sx = e.clientX;
    state.ly = state.sy = e.clientY;
  });

  addEventListener("pointermove", (e) => {
    state.mxp = e.clientX;
    state.myp = e.clientY;
    if (!state.drag || state.st === 1 || state.lock) return;
    if (state.st === 8 && state.yesStage === "sunset") {
      state.userMovedCam = 1;
    }
    state.yaw -= (e.clientX - state.lx) * 0.004;
    state.pitch = Math.max(
      -0.6,
      Math.min(0.5, state.pitch - (e.clientY - state.ly) * 0.004),
    );
    state.lx = e.clientX;
    state.ly = e.clientY;
  });

  const ray = new THREE.Raycaster();
  function pick() {
    ray.setFromCamera(
      {
        x: (state.mxp / innerWidth) * 2 - 1,
        y: -(state.myp / innerHeight) * 2 + 1,
      },
      C,
    );
    return ray.intersectObject(cat, true).length
      ? "cat"
      : blackCat.visible && ray.intersectObject(blackCat, true).length
        ? "blackCat"
        : ray.intersectObject(bb, true).length
          ? "bb"
          : ray.intersectObject(box, true).length
            ? "box"
            : "";
  }

  function interact() {
    if (state.st === 3) {
      state.st = 7;
      state.t = 0;
      return;
    }
    if (state.st === 8 && state.yesStage === "offer") {
      state.yesStage = "sunset";
      state.yesT = 0;
      state.cy0 = state.yaw;
      state.cp0 = state.pitch;
      state.userMovedCam = 0;
      state.lock = 0;
      state.petalT = 3.4;
      entities.bq.visible = false;
      entities.handBouquet.visible = true;
      entities.handBouquet.position.y = -0.95;
      audio.ding();
      audio.purr();
      music.fadeInStart("wildflower");
      hint.style.opacity = 0;
      return;
    }
    if (state.st === 8 && state.yesStage === "sunset") {
      if (pick() === "bb") music.boombox();
      return;
    }
    if (state.st !== 6) return;
    const h = pick();
    if (h === "cat" || h === "blackCat") ui.pat(state.mxp, state.myp, h);
    else if (h === "bb") music.boombox();
    else if (h === "box") {
      audio.ding();
      state.sparkleT = 1.6;
      state.st = 4;
      state.t = state.opened ? 9 : 0;
      state.opened = 1;
      hint.style.opacity = 0;
    }
  }

  addEventListener("pointerup", (e) => {
    state.drag = 0;
    if (e.target !== R.domElement) return;
    if (Math.hypot(e.clientX - state.sx, e.clientY - state.sy) > 6) return;
    state.mxp = e.clientX;
    state.myp = e.clientY;
    interact();
  });

  addEventListener("keydown", (e) => {
    if ((e.key === "e" || e.key === "E") && !e.repeat) interact();
  });

  FP.controls = { pick };
})();
