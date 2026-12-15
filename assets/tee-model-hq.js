/* VÉRACOUR — Natural Selection Tee, "ghost mannequin" 3D model (procedural, no external assets).
   Presentation follows common 3D-commerce practice for apparel: a hollow garment (open neck, sleeves
   and hem with a visible interior), ribbed collar, soft drape folds, jersey-knit surface, cotton sheen,
   twin-needle stitching at hem and cuffs. The real handwritten print sits on the front and follows the
   fabric; the back stays completely blank. No other text or branding is drawn. */
import * as THREE from './vendor/three.module.js';
import { PRINT_PNG } from './print-data.js';

const TAU = Math.PI * 2;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const sgnPow = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);

// ---- Garment proportions (units ≈ 1 : 0.24 m) ----
const HEM_Y = -1.28, SHOULDER_Y = 1.24, NECK_Y = 1.44, SHOULDER_X = 0.86;
const NECK_R = 0.36, NECK_D = 0.20, SEAM = 0.012;
const N = 3.2;                          // superellipse exponent → soft, boxy jersey section
const CLOSE_START = 0.86;               // where the body begins closing into shoulder seams
// half-width: slight waist ease, then rounds in at the top so the shoulder flows into the sleeve
const widthAt = (v) => 0.88 + 0.02 * Math.sin(Math.PI * Math.min(1, v * 1.25)) - 0.012 * (1 - v) - 0.07 * ss(0.84, 1, v);
const depthAt = (v) => 0.25 + 0.06 * ss(0.15, 0.7, v);

function rimZ(x) {                       // half-depth of the top rim: open at the neck, seam elsewhere
  const k = 1 - (x / NECK_R) ** 2;
  return k > 0 ? NECK_D * Math.sqrt(k) + SEAM : SEAM;
}
function rimY(x, front) {               // shoulder slope + front neck scoop
  const ax = Math.abs(x);
  if (ax < NECK_R) { const k = 1 - (ax / NECK_R) ** 2; return NECK_Y - (front ? 0.19 : 0.045) * k; }
  return NECK_Y - (NECK_Y - SHOULDER_Y) * Math.min(1, (ax - NECK_R) / (SHOULDER_X - NECK_R));
}

// Body surface point before folds. th ∈ [0,2π) around (0 = right side, π/2 = front), v ∈ [0,1] hem→top.
function bodyBase(th, v) {
  const c = Math.cos(th), s = Math.sin(th);
  const W = widthAt(v), D = depthAt(v) * (s > 0 ? 1.06 : 1);
  const x = W * sgnPow(c, 2 / N);
  let z = D * sgnPow(s, 2 / N);
  let y = HEM_Y + v * (SHOULDER_Y + 0.02 - HEM_Y);
  const k = ss(CLOSE_START, 1, v);
  if (k > 0) {
    const zr = Math.sign(s || 1) * rimZ(x) * Math.min(1, Math.abs(s) * 4 + 0.15);
    z = z + (zr - z) * k;
    y = y + (rimY(x, s > 0) - y) * k;
  }
  return [x, y, z];
}
// Soft drape: vertical folds that deepen toward the hem, plus diagonal underarm folds.
function folds(x, y, z, v, front) {
  const hang = Math.pow(1 - v, 1.4);
  let d = 0.016 * Math.sin(x * 9.5 + 0.8) * hang + 0.006 * Math.sin(x * 21 + y * 2.5) * hang;
  for (const side of [-1, 1]) {
    const dx = x - side * 0.68, dy = y - 0.40;
    d += 0.018 * Math.exp(-(dx * dx + dy * dy) / 0.06) * Math.sin((side * dx + dy) * 16);
  }
  d *= (1 - ss(0.80, 0.95, v));         // keep shoulders and neckline crisp
  return [x, y, z + (front ? d : d * 0.8) * Math.sign(z || 1)];
}
function bodyPoint(th, v) { const [x, y, z] = bodyBase(th, v); return folds(x, y, z, v, Math.sin(th) > 0); }

// ---- Sleeves: tapered elliptical tubes, rooted inside the body, open at the cuff ----
const SLEEVE = { len: 0.84, angle: -0.50, r0: 0.30, r1: 0.25, d0: 0.25, d1: 0.20 };
function sleevePoint(side, t, a) {        // t 0 root → 1 cuff, a around
  const ang = side > 0 ? SLEEVE.angle : Math.PI - SLEEVE.angle;
  const dir = [Math.cos(ang), Math.sin(ang)], nrm = [-dir[1], dir[0]];
  const root = [side * 0.60, 0.93];
  const L = SLEEVE.len * t;
  const r = SLEEVE.r0 + (SLEEVE.r1 - SLEEVE.r0) * t, d = SLEEVE.d0 + (SLEEVE.d1 - SLEEVE.d0) * t;
  const ca = Math.cos(a), sa = Math.sin(a);
  let px = root[0] + dir[0] * L + nrm[0] * r * ca, py = root[1] + dir[1] * L + nrm[1] * r * ca;
  let pz = d * sa;
  const wr = 0.013 * Math.sin(a * 3 + t * 9) * (1 - t) * ss(0.15, 0.4, t);   // relaxed wrinkles near the shoulder
  px += nrm[0] * wr * ca; py += nrm[1] * wr * ca; pz += wr * sa;
  return [px, py, pz];
}

// Build an indexed grid surface from a point function with finite-difference normals (no seam creases).
function gridSurface(fn, nu, nv, uWrap, uvScale = [1, 1], flip = false) {
  const pos = [], nor = [], uv = [], idx = [];
  const e = 1e-3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv;
    const p = fn(u, v);
    const pu1 = fn(uWrap ? (u + e) % 1 : Math.min(1, u + e), v), pu0 = fn(uWrap ? (u - e + 1) % 1 : Math.max(0, u - e), v);
    const pv1 = fn(u, Math.min(1, v + e)), pv0 = fn(u, Math.max(0, v - e));
    const du = new THREE.Vector3(pu1[0] - pu0[0], pu1[1] - pu0[1], pu1[2] - pu0[2]);
    const dv = new THREE.Vector3(pv1[0] - pv0[0], pv1[1] - pv0[1], pv1[2] - pv0[2]);
    const n = new THREE.Vector3().crossVectors(dv, du).normalize(); if (flip) n.negate();
    pos.push(...p); nor.push(n.x, n.y, n.z); uv.push(u * uvScale[0], v * uvScale[1]);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    // winding matches the computed normal (dv × du); flip reverses both together
    if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

// Jersey-knit normal map generated on a canvas (columns of interlocking "V" loops).
function knitNormalMap() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, S, S);
  x.strokeStyle = '#fff'; x.lineWidth = 1.4; x.lineCap = 'round';
  const cw = 8, rh = 7;
  for (let col = 0; col < S / cw; col++) for (let row = -1; row < S / rh + 1; row++) {
    const cx = col * cw + cw / 2, cy = row * rh;
    x.beginPath(); x.moveTo(cx - cw * 0.42, cy); x.lineTo(cx, cy + rh * 0.9); x.lineTo(cx + cw * 0.42, cy); x.stroke();
  }
  const h = x.getImageData(0, 0, S, S).data, out = x.createImageData(S, S);
  const H = (i, j) => h[(((j + S) % S) * S + ((i + S) % S)) * 4] / 255;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const dx = (H(i + 1, j) - H(i - 1, j)) * 0.9, dy = (H(i, j + 1) - H(i, j - 1)) * 0.9;
    const l = Math.hypot(dx, dy, 1), o = (j * S + i) * 4;
    out.data[o] = (-dx / l * 0.5 + 0.5) * 255; out.data[o + 1] = (dy / l * 0.5 + 0.5) * 255; out.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[o + 3] = 255;
  }
  x.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

export function makeHQTee({ printUrl = PRINT_PNG, detail = 1 } = {}) {
  const g = new THREE.Group();
  const knit = knitNormalMap();
  const outer = new THREE.MeshPhysicalMaterial({
    color: 0xf7f6f3, roughness: 0.93, metalness: 0,
    sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color(0xffffff),
    normalMap: knit, normalScale: new THREE.Vector2(0.07, 0.07), side: THREE.FrontSide
  });
  const inner = new THREE.MeshStandardMaterial({ color: 0xcfcbc3, roughness: 1, side: THREE.BackSide, normalMap: knit, normalScale: new THREE.Vector2(0.2, 0.2) });

  const nu = Math.round(160 * detail), nv = Math.round(110 * detail);
  const body = gridSurface((u, v) => bodyPoint(u * TAU, v), nu, nv, true, [7, 5]);
  g.add(new THREE.Mesh(body, outer), new THREE.Mesh(body, inner));

  for (const side of [-1, 1]) {
    const sl = gridSurface((u, t) => sleevePoint(side, t, u * TAU), Math.round(56 * detail), Math.round(26 * detail), true, [2.5, 1.5], true);
    g.add(new THREE.Mesh(sl, outer), new THREE.Mesh(sl, inner));
  }

  // Ribbed crew collar following the neck opening (front scoop + back).
  const ribTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 8; const x = c.getContext('2d');
    for (let i = 0; i < 64; i++) { x.fillStyle = i % 4 < 2 ? '#e9e7e1' : '#d9d6cf'; x.fillRect(i, 0, 1, 8); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 1); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const ribMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: ribTex, roughness: 0.95 });
  const neckPts = [];
  const M = 40;
  for (let i = 0; i <= M; i++) { const x = NECK_R * (-1 + 2 * i / M) * 0.985; neckPts.push(new THREE.Vector3(x, rimY(x, true) - 0.035, rimZ(x) + 0.004)); }
  for (let i = M - 1; i >= 1; i--) { const x = NECK_R * (-1 + 2 * i / M) * 0.985; neckPts.push(new THREE.Vector3(x, rimY(x, false) - 0.03, -rimZ(x) - 0.004)); }
  const collar = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neckPts, true), 140, 0.042, 10, true);
  g.add(new THREE.Mesh(collar, ribMat));

  // Twin-needle stitching at hem and cuffs.
  const stitch = new THREE.MeshStandardMaterial({ color: 0xd6d3cc, roughness: 1 });
  const ring = (fn, n) => { const pts = []; for (let i = 0; i < n; i++) pts.push(new THREE.Vector3(...fn(i / n))); return new THREE.CatmullRomCurve3(pts, true); };
  for (const v of [0.022, 0.036]) {
    const c = ring((u) => { const p = bodyPoint(u * TAU, v); const s = Math.sin(u * TAU); return [p[0] * 1.004, p[1], p[2] + Math.sign(s || 1) * 0.004]; }, 120);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 160, 0.0045, 5, true), stitch));
  }
  for (const side of [-1, 1]) for (const t of [0.93, 0.955]) {
    let cx = 0, cy = 0; for (let i = 0; i < 16; i++) { const p = sleevePoint(side, t, i / 16 * TAU); cx += p[0] / 16; cy += p[1] / 16; }
    const c = ring((u) => { const p = sleevePoint(side, t, u * TAU); return [cx + (p[0] - cx) * 1.03, cy + (p[1] - cy) * 1.03, p[2] * 1.03]; }, 64);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 80, 0.0042, 5, true), stitch));
  }

  // Real print: a patch of the front surface itself (so it follows every fold), lifted slightly off the cloth.
  const PW = 0.98, PH = 0.99, PCY = 0.36;
  const vOf = (y) => (y - HEM_Y) / (SHOULDER_Y + 0.02 - HEM_Y);
  const thOf = (x, v) => { const W = widthAt(v); const c = sgnPow(Math.max(-0.999, Math.min(0.999, x / W)), N / 2); return Math.acos(c); };
  const printGeo = gridSurface((a, b) => {
    const x = (a - 0.5) * PW, y = PCY + (b - 0.5) * PH, v = vOf(y), th = thOf(x, v);
    const p = bodyPoint(th, v); return [p[0], p[1], p[2] + 0.004];
  }, 40, 40, false, [1, 1], true);
  const tex = new THREE.TextureLoader().load(printUrl, () => g.userData.onReady && g.userData.onReady());
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const printMat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  g.add(new THREE.Mesh(printGeo, printMat));

  g.userData.dispose = () => g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { const m = o.material; ['map', 'normalMap'].forEach((k) => m[k] && m[k].dispose()); m.dispose(); } });
  return g;
}
