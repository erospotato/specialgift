(() => {
  const { $, ui } = FP;
  let timer;

  function typeMail() {
    clearInterval(timer);
    const el = $("#mail");
    el.textContent = "";
    let i = 0;
    timer = setInterval(() => {
      el.textContent = CONFIG.letter.slice(0, ++i);
      if (i >= CONFIG.letter.length) clearInterval(timer);
    }, 30);
  }

  ui.onOpen("m1", typeMail);
})();
