(() => {
  const { $, state, dom, ui } = FP;
  const E = CONFIG.ending;

  $("#ending-cap").textContent = E.caption;
  const preText = E.preText || "";
  const preEl = $("#ending-pre");
  preEl.textContent = preText;
  preEl.setAttribute("aria-label", preText);
  if ($("#text-svg") && E.finalText) {
    $("#text-svg").setAttribute("aria-label", E.finalText);
  }
  const continueBtn = $("#stay-btn");
  continueBtn.textContent = E.continueText || E.stayText || "Continue";
  $("#replay-btn").textContent = E.replayText || "Replay";

  function showCaption(show) {
    $("#ending-cap").style.opacity = show ? "1" : "0";
  }

  let textTimer;
  let btnTimer;
  let decodeTimer;

  function stopDecode() {
    clearInterval(decodeTimer);
    decodeTimer = null;
  }

  function scrambleTail(str, startIdx) {
    let out = "";
    for (let i = startIdx; i < str.length; i++) {
      out += /\s/.test(str[i]) ? str[i] : Math.random() < 0.5 ? "0" : "1";
    }
    return out;
  }

  function startBinaryDecode(durationMs = 3100, holdMs = 350) {
    stopDecode();
    if (!preText) {
      preEl.textContent = "";
      return;
    }
    const binSpan = document.createElement("span");
    binSpan.className = "bin";
    const t0 = performance.now();

    function render(revealed) {
      if (revealed >= preText.length) {
        preEl.textContent = preText;
        stopDecode();
        return;
      }
      preEl.textContent = preText.slice(0, revealed);
      binSpan.textContent = scrambleTail(preText, revealed);
      preEl.appendChild(binSpan);
    }

    render(0);
    decodeTimer = setInterval(() => {
      const elapsed = performance.now() - t0 - holdMs;
      if (elapsed <= 0) {
        render(0);
        return;
      }
      const p = Math.min(1, elapsed / durationMs);
      render(Math.floor(p * preText.length));
    }, 50);
  }

  function showEnding(immediateButtons = false) {
    if (ui.addCouplePolaroid) ui.addCouplePolaroid();
    clearTimeout(textTimer);
    clearTimeout(btnTimer);
    stopDecode();
    const textEl = $("#ending-text");
    const actions = $(".ending-actions");
    textEl.classList.remove("show");
    actions.classList.remove("show");
    continueBtn.classList.remove("show");
    $("#ending-screen").classList.add("show");
    if (immediateButtons) {
      preEl.textContent = preText;
      textEl.classList.add("show");
      actions.classList.add("show");
      continueBtn.classList.add("show");
    } else {
      startBinaryDecode(3100, 350);
      textTimer = setTimeout(() => textEl.classList.add("show"), 3900);
      btnTimer = setTimeout(() => {
        actions.classList.add("show");
        continueBtn.classList.add("show");
      }, 11700);
    }
  }

  continueBtn.onclick = () => {
    clearTimeout(textTimer);
    clearTimeout(btnTimer);
    stopDecode();
    preEl.textContent = preText;
    $("#ending-text").classList.remove("show");
    $(".ending-actions").classList.remove("show");
    continueBtn.classList.remove("show");
    $("#ending-screen").classList.remove("show");
    $("#dock-stay-bar").style.display = "flex";
    state.st = 6;
    state.lock = 0;
    state.happy = 0;
    dom.hint.textContent = "Point at the cat, the parcel or the boombox";
    dom.hint.style.opacity = 1;
  };

  $("#leave-dock-btn").onclick = () => {
    $("#dock-stay-bar").style.display = "none";
    showEnding(true);
  };

  $("#replay-btn").onclick = $("#restart-dock-btn").onclick = () => {
    window.location.reload();
  };

  FP.ending = { showCaption, showEnding };
})();
