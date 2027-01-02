// 头像方块从中心逐格向外翻转。背面是站名，不是另一张图。
(function () {
  const root = document.querySelector(".avatar-flip");
  if (!root) return;
  const stage = root.querySelector(".avatar-stage");
  const src = stage.dataset.src;
  const cols = 6;
  const rows = 6;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced) {
    stage.classList.add("is-still");
    stage.style.backgroundImage = "url(" + src + ")";
    return;
  }

  stage.style.gridTemplateColumns = "repeat(" + cols + ", 1fr)";
  stage.style.gridTemplateRows = "repeat(" + rows + ", 1fr)";
  const midC = (cols - 1) / 2;
  const midR = (rows - 1) / 2;
  let maxDist = 1;
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dist = Math.hypot(c - midC, r - midR);
      if (dist > maxDist) maxDist = dist;
      cells.push({ r, c, dist });
    }
  }
  cells.forEach(({ r, c, dist }) => {
    const tile = document.createElement("span");
    tile.className = "avatar-tile";
    const inner = document.createElement("span");
    inner.className = "avatar-tile-inner";
    const axis = (r + c) % 2 === 0 ? "Y" : "X";
    inner.dataset.axis = axis;
    inner.style.transitionDelay = (dist / maxDist) * 0.5 + "s";
    const front = document.createElement("span");
    front.className = "avatar-face avatar-front";
    front.style.backgroundImage = "url(" + src + ")";
    front.style.backgroundSize = cols * 100 + "% " + rows * 100 + "%";
    front.style.backgroundPosition =
      (cols === 1 ? 0 : (c / (cols - 1)) * 100) + "% " +
      (rows === 1 ? 0 : (r / (rows - 1)) * 100) + "%";
    const back = document.createElement("span");
    back.className = "avatar-face avatar-back";
    back.style.transform = "rotate" + axis + "(180deg)";
    inner.append(front, back);
    tile.append(inner);
    stage.append(tile);
  });

  const on = () => root.classList.add("is-flipped");
  const off = () => root.classList.remove("is-flipped");
  root.addEventListener("pointerenter", on);
  root.addEventListener("pointerleave", off);
  root.addEventListener("focus", on);
  root.addEventListener("blur", off);
  root.addEventListener("click", () => {
    if (matchMedia("(hover: hover)").matches) return;
    const next = !root.classList.contains("is-flipped");
    root.classList.toggle("is-flipped", next);
    root.setAttribute("aria-pressed", String(next));
  });

  const style = document.createElement("style");
  style.textContent =
    ".avatar-flip.is-flipped .avatar-tile-inner[data-axis='Y']," +
    ".avatar-flip:hover .avatar-tile-inner[data-axis='Y']," +
    ".avatar-flip:focus-visible .avatar-tile-inner[data-axis='Y']{transform:rotateY(180deg)}" +
    ".avatar-flip.is-flipped .avatar-tile-inner[data-axis='X']," +
    ".avatar-flip:hover .avatar-tile-inner[data-axis='X']," +
    ".avatar-flip:focus-visible .avatar-tile-inner[data-axis='X']{transform:rotateX(180deg)}";
  document.head.append(style);
})();
