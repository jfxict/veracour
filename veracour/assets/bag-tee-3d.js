/* VÉRACOUR bag thumbnail — small, slowly spinning 3D Natural Selection Tee.
   Same ghost-mannequin tee as the product page: real print on the front, blank back.
   One renderer per bag row; re-mounts after the bag re-renders, disposes removed rows,
   renders only while visible, and shows a still print image if WebGL is unavailable. */
import * as THREE from './vendor/three.module.js';
import { makeHQTee } from './tee-model-hq.js';


const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const live = new Map();

function fallback(root) {
  root.classList.add('bag-tee-fallback');
}

function mount(root) {
  if (live.has(root)) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) { fallback(root); live.set(root, { dispose() {} }); return; }

  const w = () => root.clientWidth || 110, h = () => root.clientHeight || 130;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(w(), h());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  root.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, w() / h(), 0.1, 50);
  const fit = () => { camera.aspect = w() / h(); camera.position.z = 7.4 * Math.max(1, 0.9 / camera.aspect); camera.updateProjectionMatrix(); };
  fit();

  // Neutral studio light (no warm/gold cast).
  scene.add(new THREE.HemisphereLight(0xf2f2f2, 0x161616, 1.3));
  const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(-3.5, 4, 5.5); scene.add(key);
  const fill = new THREE.DirectionalLight(0xe8ebf0, 0.7); fill.position.set(4, -1, 4); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 2.2); rim.position.set(2.6, 2, -4.5); scene.add(rim);

  const tee = makeHQTee({ detail: 0.5 });
  tee.userData.onReady = () => draw();
  tee.rotation.x = -0.06;
  scene.add(tee);

  let visible = true, raf = 0, last = performance.now(), angle = reduced ? 0.42 : 0;
  let dead = false;
  const draw = () => { if (!dead) renderer.render(scene, camera); };
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    angle += dt * 0.9;               // ~7 s per full turn
    tee.rotation.y = angle;
    tee.position.y = Math.sin(now * 0.0012) * 0.04;
    draw();
    raf = requestAnimationFrame(tick);
  };
  const start = () => { if (reduced || raf || !visible) return; last = performance.now(); raf = requestAnimationFrame(tick); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  tee.rotation.y = angle;
  // The print texture loads async; redraw once more after it arrives for the static case.
  draw(); setTimeout(draw, 400); setTimeout(draw, 1200);

  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); });
  io.observe(root);
  const ro = new ResizeObserver(() => { fit(); renderer.setSize(w(), h()); draw(); });
  ro.observe(root);
  renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); fallback(root); });

  root.classList.add('bag-tee-ready');
  start();

  live.set(root, {
    dispose() {
      dead = true; stop(); io.disconnect(); ro.disconnect();
      tee.userData.dispose();
      renderer.dispose(); renderer.forceContextLoss();
    }
  });
}

function scan() {
  for (const [root, h] of live) if (!root.isConnected) { h.dispose(); live.delete(root); }
  document.querySelectorAll('[data-bag-tee]').forEach((root) => {
    try { mount(root); } catch (e) { console.warn('VÉRACOUR bag 3D unavailable', e); fallback(root); }
  });
}

const host = document.querySelector('[data-bag-content]');
if (host) new MutationObserver(scan).observe(host, { childList: true, subtree: true });
scan();
