(() => {
  const { $, ui } = FP;

  $("#ini").textContent = CONFIG.locket.initials;
  $("#cap").textContent = CONFIG.locket.caption;
  ui.renderFace($("#fl"), CONFIG.locket.left);
  ui.renderFace($("#fr"), CONFIG.locket.right);
})();
