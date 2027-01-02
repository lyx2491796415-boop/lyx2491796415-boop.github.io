// Three.js 星空：向前飞行。鼠标移动或滚动时减速。
// 桌面约 3000 点，手机约 800 点；devicePixelRatio 上限 2；标签页隐藏时暂停；
// WebGL 失败时保留 CSS 渐变；prefers-reduced-motion 时只画一帧静止星空。
import * as THREE from "./vendor/three.module.min.js";

(function () {
  const canvas = document.getElementById("starfield");
  if (!canvas) return;

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = matchMedia("(max-width: 720px)").matches || matchMedia("(pointer: coarse)").matches;
  const count = phone ? 180 : 520;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "low-power" });
  } catch (err) {
    document.documentElement.classList.add("no-webgl");
    return;
  }
  if (!renderer.getContext()) {
    document.documentElement.classList.add("no-webgl");
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 120);
  camera.position.z = 8;

  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 28;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 28;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const sctx = sprite.getContext("2d");
  const glow = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.35, "rgba(180,240,255,0.85)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  sctx.fillStyle = glow;
  sctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(sprite);

  const material = new THREE.PointsMaterial({
    map: texture,
    size: phone ? 0.09 : 0.07,
    color: 0xd7f6ff,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.48,
  });
  const stars = new THREE.Points(geometry, material);
  scene.add(stars);

  function themePaint() {
    const dark = document.documentElement.dataset.theme === "dark";
    renderer.setClearColor(dark ? 0x070b14 : 0xe8eef2, 1);
    material.color.set(dark ? 0xd7f6ff : 0x1f5f5b);
    material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    material.opacity = dark ? 0.48 : 0.28;
    material.needsUpdate = true;
  }

  function resize() {
    const w = innerWidth;
    const h = innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  themePaint();
  resize();
  renderer.render(scene, camera);
  canvas.classList.add("is-ready");

  if (reduceMotion) {
    addEventListener("resize", () => { resize(); renderer.render(scene, camera); });
    new MutationObserver(() => { themePaint(); renderer.render(scene, camera); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return;
  }

  let targetSpeed = 0.045;
  let currentSpeed = 0.045;
  let idleTimer = 0;
  let raf = 0;
  let running = false;

  function slowDown() {
    targetSpeed = 0.004;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { targetSpeed = 0.045; }, 1800);
  }

  addEventListener("pointermove", slowDown, { passive: true });
  addEventListener("scroll", slowDown, { passive: true });
  addEventListener("resize", resize);
  new MutationObserver(themePaint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  function frame() {
    if (!running) return;
    currentSpeed += (targetSpeed - currentSpeed) * 0.08;
    const arr = geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 2] += currentSpeed;
      if (arr[i * 3 + 2] > 30) arr[i * 3 + 2] = -30;
    }
    geometry.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  start();
})();
