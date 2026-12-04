(() => {
  const { $, ui } = FP;
  const leftPage = $("#jp-left");
  const rightPage = $("#jp-right");
  const prevBtn = $("#jprev");
  const nextBtn = $("#jnext");
  const pageLabel = $("#jpage");

  const PER_PAGE = 4;
  const PER_SPREAD = PER_PAGE * 2;
  const entries = (CONFIG.photos || []).map((p) => ({ ...p }));
  let spread = 0;
  let coupleAdded = false;

  function buildPhotoCard(p) {
    const frame = document.createElement("div");
    frame.className = p.couple ? "ph couple" : "ph";
    const imgWrap = document.createElement("div");
    imgWrap.className = p.couple ? "im couple-im" : "im";

    if (p.couple) {
      const left = document.createElement("div");
      const right = document.createElement("div");
      left.style.height = right.style.height = "100%";
      left.style.overflow = right.style.overflow = "hidden";
      left.style.background = "#f4a9bd";
      right.style.background = "#9cc3ee";
      left.style.display = right.style.display = "flex";
      left.style.alignItems = right.style.alignItems = "center";
      left.style.justifyContent = right.style.justifyContent = "center";
      ui.renderFace(left, CONFIG.locket.left);
      ui.renderFace(right, CONFIG.locket.right);
      imgWrap.append(left, right);
    } else {
      ui.renderFace(imgWrap, p.src);
    }

    frame.appendChild(imgWrap);

    if (p.date) {
      const dt = document.createElement("div");
      dt.className = "ph-date";
      dt.textContent = p.date;
      frame.appendChild(dt);
    }
    if (p.caption) {
      const cap = document.createElement("div");
      cap.className = "ph-cap";
      cap.textContent = p.caption;
      frame.appendChild(cap);
    }
    if (p.note) {
      const note = document.createElement("div");
      note.className = "ph-note";
      note.textContent = p.note;
      frame.appendChild(note);
    }
    return frame;
  }

  function renderPage(container, items, pageNum, isLeft) {
    container.innerHTML = "";
    const head = document.createElement("div");
    head.className = "journal-header";
    const title = document.createElement("span");
    title.className = isLeft ? "journal-title" : "";
    title.textContent = isLeft ? "Film Journal" : "Memories";
    const num = document.createElement("span");
    num.textContent = `p. ${pageNum}`;
    head.append(title, num);
    container.appendChild(head);

    const slots = document.createElement("div");
    slots.className = "journal-slots";
    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "journal-empty";
      empty.textContent = "More memories to come…";
      slots.appendChild(empty);
    } else {
      items.forEach((p) => slots.appendChild(buildPhotoCard(p)));
    }
    container.appendChild(slots);
  }

  function renderSpread() {
    const totalSpreads = Math.max(1, Math.ceil(entries.length / PER_SPREAD));
    spread = Math.max(0, Math.min(spread, totalSpreads - 1));
    const start = spread * PER_SPREAD;
    renderPage(
      leftPage,
      entries.slice(start, start + PER_PAGE),
      spread * 2 + 1,
      true,
    );
    renderPage(
      rightPage,
      entries.slice(start + PER_PAGE, start + PER_SPREAD),
      spread * 2 + 2,
      false,
    );
    prevBtn.disabled = spread <= 0;
    nextBtn.disabled = spread >= totalSpreads - 1;
    pageLabel.textContent = `Pages ${spread * 2 + 1}–${spread * 2 + 2} of ${totalSpreads * 2}`;
  }

  prevBtn.onclick = () => {
    if (spread > 0) {
      spread--;
      renderSpread();
    }
  };

  nextBtn.onclick = () => {
    const totalSpreads = Math.max(1, Math.ceil(entries.length / PER_SPREAD));
    if (spread < totalSpreads - 1) {
      spread++;
      renderSpread();
    }
  };

  renderSpread();

  ui.addCouplePolaroid = () => {
    if (coupleAdded) return;
    coupleAdded = true;
    entries.push({
      couple: true,
      caption: (CONFIG.ending && CONFIG.ending.polaroidCaption) || "Us",
    });
    renderSpread();
  };
})();
