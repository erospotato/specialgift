(() => {
  const { $, CONST, state, dom, audio } = FP;
  const { hint, menu } = dom;
  const { HEART, PERSON } = CONST;
  const openHandlers = {};
  const closeHandlers = {};

  function onOpen(modalId, fn) {
    openHandlers[modalId] = fn;
  }

  function onClose(modalId, fn) {
    closeHandlers[modalId] = fn;
  }

  document.querySelectorAll(".item").forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.m;
      $("#" + id).style.display = "flex";
      if (openHandlers[id]) openHandlers[id]();
    };
  });

  document.querySelectorAll(".x").forEach((b) => {
    b.onclick = () => {
      const m = b.closest(".modal");
      m.style.display = "none";
      if (closeHandlers[m.id]) closeHandlers[m.id]();
    };
  });

  [
    ".modal",
    "#menu",
    "#start",
    "#hud-top",
    "#pl",
    "#ending-screen",
  ].forEach((s) =>
    document
      .querySelectorAll(s)
      .forEach((m) =>
        m.addEventListener("pointerdown", (e) => e.stopPropagation()),
      ),
  );

  $("#mx").onclick = () => {
    menu.style.display = "none";
    state.st = 6;
    hint.textContent = "Pat the cat, or click the parcel again.";
    hint.style.opacity = 1;
  };

  function heartAt(x, y) {
    const h = document.createElement("div");
    h.className = "hr";
    h.innerHTML = HEART;
    h.style.left = x + "px";
    h.style.top = y + "px";
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 1200);
  }

  function pat(x, y, target = "cat") {
    state.patT = 1.8;
    state.patSide = state.patSide ? -state.patSide : 1;
    state.patTarget = target === "blackCat" ? "black" : "orange";
    audio.purr();
    hint.style.opacity = 1;
    hint.textContent = "Purr…";
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        heartAt(
          x - 11 + (Math.random() - 0.5) * 60,
          y - 20 + (Math.random() - 0.5) * 30,
        );
      }, i * 150);
    }
  }

  function renderFace(el, src) {
    if (src) {
      const i = new Image();
      i.src = src;
      el.appendChild(i);
    } else {
      el.innerHTML = PERSON;
    }
  }

  FP.ui = { pat, heartAt, renderFace, onOpen, onClose };
})();
