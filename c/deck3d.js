// Колода визиток в одной сцене: влетают по очереди и ложатся веером.
// Геометрия, бумага и свет — по card3d.js из ~/pet/print-editor. Единица сцены — 1 см.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const W = 9, H = 5, T = 0.06;

function grainTexture(size = 512) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); const d = x.createImageData(size, size);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 60;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  x.lineWidth = 0.8;
  for (let i = 0; i < 1400; i++) {
    x.strokeStyle = Math.random() < 0.5 ? 'rgb(255 255 255 / .18)' : 'rgb(0 0 0 / .14)';
    const px = Math.random() * size, py = Math.random() * size, a = Math.random() * Math.PI, l = 4 + Math.random() * 16;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
  return c;
}

// Ровный мелкий шум: для мелованной и soft-touch.
function noiseTexture(size = 256, amp = 30) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); const d = x.createImageData(size, size);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * amp; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); return c;
}
// Верже: частые поперечные рубчики и редкие продольные «цепные» линии, как у бумаги ручного отлива.
function laidTexture(size = 512) {
  const c = noiseTexture(size, 24), x = c.getContext('2d');
  for (let y = 0; y < size; y += 5) { x.fillStyle = `rgb(255 255 255 / ${0.45 + Math.random() * 0.1})`; x.fillRect(0, y, size, 2); }
  for (let X = 40; X < size; X += 128) { x.fillStyle = 'rgb(0 0 0 / .4)'; x.fillRect(X, 0, 3, size); }
  return c;
}
// Бумаги. rough — шероховатость, bump — сила фактуры, tile — размер плитки фактуры, мм.
const PAPERS = {
  cotton: { rough: 0.95, bump: 1.8, tile: 30, tex: () => grainTexture() },
  softtouch: { rough: 1, bump: 0.4, tile: 12, tex: () => noiseTexture(256, 40), sheen: 0.6 },
  silk: { rough: 0.5, bump: 0.1, tile: 12, tex: () => noiseTexture(256, 30) },
  laid: { rough: 0.9, bump: 1.8, tile: 24, tex: () => laidTexture() },
};
const texCache = {};
const paperTex = (k) => (texCache[k] ??= PAPERS[k].tex());

// Заливка маски (белое на прозрачном) цветом, с размытием.
function stamp(ctx, mask, color, { blur = 0, alpha = 1 } = {}) {
  if (!mask) return;
  const t = document.createElement('canvas'); t.width = mask.width; t.height = mask.height;
  const c = t.getContext('2d'); c.drawImage(mask, 0, 0);
  c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, t.width, t.height);
  ctx.save(); ctx.globalAlpha = alpha; if (blur) ctx.filter = `blur(${blur}px)`;
  ctx.drawImage(t, 0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
}
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// Сторона визитки → материал. spec: { art, paper, foil: { mask, color }, varnish, emboss, deboss }.
// Как в print-editor: цвет, шероховатость/металл, рельеф и глянцевый слой запекаются в карты.
function bakeSide(spec, anisotropy) {
  if (spec instanceof HTMLCanvasElement) spec = { art: spec };
  const P = PAPERS[spec.paper ?? 'cotton'];
  const w = spec.art.width, h = spec.art.height, mm = w / (W * 10);
  const { foil, emboss, deboss, dome } = spec;
  const varnish = spec.varnish ?? dome; // купол смолы глянцевый целиком
  const [color, cc] = cv(w, h); cc.drawImage(spec.art, 0, 0);
  if (foil) stamp(cc, foil.mask, foil.color);
  const [orm, oc] = cv(w, h); oc.fillStyle = `rgb(0 ${Math.round(P.rough * 255)} 0)`; oc.fillRect(0, 0, w, h);
  stamp(oc, varnish, 'rgb(0 30 0)');
  if (foil) stamp(oc, foil.mask, `rgb(0 ${Math.round(0.18 * 255)} 255)`);
  const [bump, bc] = cv(w, h); bc.fillStyle = 'rgb(128 128 128)'; bc.fillRect(0, 0, w, h);
  const tex = paperTex(spec.paper ?? 'cotton'), pat = bc.createPattern(tex, 'repeat');
  pat.setTransform(new DOMMatrix().scale((P.tile * mm) / tex.width));
  bc.globalAlpha = Math.min(1, P.bump / 1.8) / 2; bc.fillStyle = pat; bc.fillRect(0, 0, w, h); bc.globalAlpha = 1;
  stamp(bc, emboss, '#000', { blur: 0.5 * mm, alpha: 0.5 }); stamp(bc, emboss, '#fff', { blur: 0.25 * mm }); stamp(bc, emboss, '#fff', { blur: 0.06 * mm, alpha: 0.6 });
  stamp(bc, deboss, '#fff', { blur: 0.5 * mm, alpha: 0.5 }); stamp(bc, deboss, '#000', { blur: 0.2 * mm }); stamp(bc, deboss, '#000', { blur: 0.05 * mm, alpha: 0.6 });
  if (foil) stamp(bc, foil.mask, '#000', { blur: 0.08 * mm, alpha: 0.35 });
  stamp(bc, varnish, '#fff', { blur: 0.05 * mm, alpha: 0.45 });
  // Купол смолы: высота растёт от края к центру. Размытая маска даёт плавный скат, повторный штамп — плоскую макушку.
  if (dome) { stamp(bc, dome, '#fff', { blur: 2.4 * mm }); stamp(bc, dome, '#fff', { blur: 1.2 * mm, alpha: 0.7 }); stamp(bc, dome, '#fff', { blur: 4 * mm, alpha: 0.6 }); }
  const [coat, kc] = cv(w, h); kc.fillStyle = '#000'; kc.fillRect(0, 0, w, h); stamp(kc, varnish, '#fff');
  // Лак у three.js не видит bumpMap: для купола считаем свою карту нормалей из высоты.
  let domeNormal = null;
  if (dome) {
    const [hc, hx] = cv(w, h); hx.fillStyle = '#000'; hx.fillRect(0, 0, w, h);
    stamp(hx, dome, '#fff', { blur: 3 * mm }); stamp(hx, dome, '#fff', { blur: 1.5 * mm, alpha: 0.5 });
    const H = hx.getImageData(0, 0, w, h).data, [nc, nx] = cv(w, h), N = nx.createImageData(w, h), s = 45; // скат купола: перепад высоты на пиксель, усиленный
    const at = (x, y) => H[(Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4] / 255;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (at(x - 1, y) - at(x + 1, y)) * s, dy = (at(x, y + 1) - at(x, y - 1)) * s, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
      N.data[i] = (dx / l * 0.5 + 0.5) * 255; N.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; N.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; N.data[i + 3] = 255;
    }
    nx.putImageData(N, 0, 0); domeNormal = nc;
  }
  const T = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.anisotropy = anisotropy; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff, map: T(color, true), roughness: 1, metalness: 1, roughnessMap: T(orm), metalnessMap: T(orm),
    bumpMap: T(bump), bumpScale: 4.8 * (w / 1440), clearcoat: varnish ? 1 : 0, clearcoatRoughness: 0.03, clearcoatMap: T(coat),
    ...(domeNormal && { clearcoatNormalMap: T(domeNormal), clearcoatNormalScale: new THREE.Vector2(1, 1) }),
    sheen: P.sheen ?? 0, sheenColor: new THREE.Color(0x888888), sheenRoughness: 0.8, envMapIntensity: foil ? 3.5 : dome ? 2.2 : 1,
  });
}

// Капля смолы поверх лица: настоящая геометрия, чтобы купол был виден сбоку.
// r — прямоугольник в пикселях холста лица 1440 × 800 (x, y — центр), скругление — половина высоты (пилюля).
function resinDome(r, i) {
  const k = W / 1440, w = r.w * k, h = r.h * k, cx = (r.x - 720) * k, cy = (400 - r.y) * k;
  const bev = h / 2 * 0.85, ww = w - 2 * bev, hh = h - 2 * bev, rad = hh / 2;
  const s = new THREE.Shape();
  s.moveTo(-ww / 2 + rad, -hh / 2); s.lineTo(ww / 2 - rad, -hh / 2); s.absarc(ww / 2 - rad, 0, rad, -Math.PI / 2, Math.PI / 2);
  s.lineTo(-ww / 2 + rad, hh / 2); s.absarc(-ww / 2 + rad, 0, rad, Math.PI / 2, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.001, bevelEnabled: true, bevelThickness: 0.09, bevelSize: bev, bevelSegments: 16, curveSegments: 48 });
  // Лицо смотрит в +z.
  // Фаска выдавливается в обе стороны: нижнюю половину прижимаем к плоскости, иначе купол пробивает визитку насквозь.
  { const p = g.attributes.position; for (let j = 0; j < p.count; j++) if (p.getZ(j) < 0) p.setZ(j, 0); g.computeVertexNormals(); }
  g.translate(cx, cy, T / 2 - 0.001);
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({
    color: 0xffffff, transmission: 1, thickness: 0.09, ior: 1.5, roughness: 0.02, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.5,
  }));
  m.userData.i = i;
  return m;
}

// Пластина: лицо (материал 0), торец (1), оборот (2). Оборот зеркальный, чтобы читался перевёрнутым.
function cardGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-W / 2, -H / 2); s.lineTo(W / 2, -H / 2); s.lineTo(W / 2, H / 2); s.lineTo(-W / 2, H / 2); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false });
  g.translate(0, 0, -T / 2);
  const pos = g.attributes.position, uv = g.attributes.uv;
  const caps = g.groups.find((gr) => gr.materialIndex === 0);
  const half = caps.count / 2;
  for (let i = caps.start; i < caps.start + caps.count; i++) {
    const u = (pos.getX(i) + W / 2) / W, v = (pos.getY(i) + H / 2) / H;
    uv.setXY(i, pos.getZ(i) < 0 ? 1 - u : u, v);
  }
  const sides = g.groups.find((gr) => gr.materialIndex === 1);
  g.clearGroups();
  g.addGroup(caps.start + half, half, 0);
  g.addGroup(sides.start, sides.count, 1);
  g.addGroup(caps.start, half, 2);
  return g;
}

// Все настройки колоды. Пульт (pult.js) меняет их на лету, сцена читает каждый кадр.
// slots — раскладка: slot 0 — верхняя карта. x, y, z в см; rx, ry, rz в радианах.
export const CFG = {
  slots: [ // только slot 0 — визитка на экране; остальные ждут внизу (below) или улетели вверх (gone)
    { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 },
  ],
  zoom: 1,       // >1 — ближе
  camY: 1.5,        // высота камеры
  fov: 10,
  deckRx: 0,     // наклон всей колоды на себя
  deckRy: -0.35,    // поворот всей колоды (Омар выставил -0,97, повернули чуть к зрителю)
  mouse: 1,         // сила наклона за курсором
  float: 1,         // сила покачивания
  speed: 4.5,       // скорость прилёта к месту
  delay: 0.15,      // пауза до первой карты, с
  stagger: 0.22,    // между картами, с
  fromY: -16,       // откуда влетают
  spin: 1,          // сила разворота при влёте
  lift: 1.2,        // подъём карты, когда она меняет слой
  gone: { x: 0, y: 40, z: 0, rx: -0.6, ry: 0, rz: 0.15 },   // куда улетает пролистанная карта
  below: { x: 0, y: -40, z: 0, rx: 0.6, ry: 0, rz: -0.15 }, // где ждёт следующая
};



export function createDeck(container, sides, onPick, onFlip) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.autoClear = false; // карты рисуем по слоям сами
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 200);
  const sun = new THREE.DirectionalLight(0xffffff, 0.9); sun.position.set(2, 10, 4); scene.add(sun);
  const fill = new THREE.DirectionalLight(0xffffff, 0.7); fill.position.set(-3, -4, -10); scene.add(fill);

  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const grain = grainTexture();
  const bump = () => { const t = new THREE.CanvasTexture(grain); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3 * H / W); return t; };
  // Торец: цвет картона или покраска торца (edge в описании карты).
  const edgeMat = (c) => new THREE.MeshStandardMaterial({ color: c ?? 0xf7f5f0, roughness: 0.9, bumpMap: bump(), bumpScale: 0.6 });

  const group = new THREE.Group(); scene.add(group);
  const geo = cardGeometry();
  let t0 = performance.now() / 1000;
  const startState = () => ({ x: 0, y: CFG.fromY, z: 0, rx: 1.4 * CFG.spin, ry: -Math.PI * CFG.spin, rz: -0.4 * CFG.spin });
  // Карты: текущее состояние s и цель; к цели подтягиваемся каждый кадр (плавное торможение).
  // Влёт: снизу, с разворотом; по очереди, верхняя — последней.
  const cards = sides.map((sd, i) => {
    const mesh = new THREE.Mesh(geo, [bakeSide(sd.face, anisotropy), edgeMat(sd.edge), bakeSide(sd.back, anisotropy)]);
    mesh.userData.i = i;
    if (sd.face?.resin) mesh.add(resinDome(sd.face.resin, i));
    group.add(mesh);
    const slot = i; // исходно карта i в слоте i
    return {
      mesh, slot, flip: 0, i, dx: 0, dy: 0, s: startState(i),
    };
  });

  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  container.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = container.getBoundingClientRect();
    tilt.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    tilt.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  container.addEventListener('pointerleave', () => { tilt.tx = tilt.ty = 0; });

  // Клик: по верхней — перевернуть, по другой — вынуть её наверх.
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null;
  // Вращение зажатием: тянешь — колода поворачивается и остаётся, где отпустил.
  const drag = { last: null }; // поворот зажатием хранится у каждой карты: rx/ry в c.dx, c.dy
  renderer.domElement.addEventListener('pointerdown', (e) => {
    down = [e.clientX, e.clientY]; drag.last = [e.clientX, e.clientY];
    renderer.domElement.setPointerCapture(e.pointerId);
  });
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (!drag.last) return;
    const c = cards[front];
    c.dy += (e.clientX - drag.last[0]) * 0.006;
    // На сенсоре вертикальный жест — это листание, поэтому наклон по вертикали только мышью.
    if (e.pointerType === 'mouse') c.dx = Math.max(-1.2, Math.min(1.2, c.dx + (e.clientY - drag.last[1]) * 0.006));
    drag.last = [e.clientX, e.clientY];
  });
  const endDrag = () => { drag.last = null; };
  renderer.domElement.addEventListener('pointercancel', endDrag);
  renderer.domElement.addEventListener('pointerup', (e) => {
    endDrag();
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) { down = null; return; }
    down = null;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(cards.map((c) => c.mesh))[0];
    if (!hit) return;
    const c = cards[hit.object.userData.i];
    if (c.i === front) { onFlip ? onFlip() : (c.flip += Math.PI); return; }
    onPick?.(c.i); // нижнюю — пролистать к ней (решает страница)
  });

  function resize() {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const k = (rate, dt) => 1 - Math.exp(-rate * dt);
  let last = performance.now() / 1000;
  // Прокрутка: p — дробный номер визитки (0 — первая по центру, 0,5 — на полпути ко второй).
  // Карты двигаются вместе с прокруткой; сглаживание даёт мягкое движение без рывков.
  let pTarget = 0, p = 0, front = 0;
  function setProgress(v) { pTarget = v; }
  // Сторона визитки i: 0 — лицо, 1 — оборот. Переворот всегда в одну сторону, без отката назад.
  function setSide(i, side) {
    const c = cards[i];
    const want = side ? Math.PI : 0, cur = ((c.flip % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    if (Math.abs(cur - want) > 0.01) c.flip += Math.PI;
  }
  // Повторить влёт с текущими настройками.
  function restart() {
    t0 = performance.now() / 1000;
    for (const c of cards) { c.flip = 0; c.s = startState(c.i); }
  }
  renderer.setAnimationLoop(() => {
    const now = performance.now() / 1000, dt = Math.min(0.05, now - last); last = now;
    const t = now - t0;
    // Камера: визитка с полями помещается и в узкий, и в широкий экран; zoom приближает.
    if (camera.fov !== CFG.fov) { camera.fov = CFG.fov; camera.updateProjectionMatrix(); }
    const half = THREE.MathUtils.degToRad(camera.fov / 2);
    // Визитка 9 × 5 с полями; на узком экране поля по бокам меньше, чтобы текст оборота был крупнее.
    const side = camera.aspect < 0.8 ? 4.85 : 5.5;
    const d = Math.max(5.5 / Math.tan(half), side / (camera.aspect * Math.tan(half))) / CFG.zoom;
    camera.position.set(0, CFG.camY, d); camera.lookAt(0, 0.2, 0);
    tilt.x += (tilt.tx - tilt.x) * k(4, dt); tilt.y += (tilt.ty - tilt.y) * k(4, dt);
    const fl = reduce ? 0 : CFG.float;
    group.rotation.set(CFG.deckRx + tilt.y * 0.08 * CFG.mouse + Math.sin(t * 0.7) * 0.02 * fl, CFG.deckRy + tilt.x * 0.14 * CFG.mouse + Math.sin(t * 0.45) * 0.04 * fl, 0);
    group.position.y = Math.sin(t * 0.9) * 0.1 * fl;
    p += (pTarget - p) * (reduce ? 1 : k(3, dt)); // мягкий переход ~1 с
    const nf = Math.round(p);
    front = nf;
    // Сколько нужно сдвинуть, чтобы визитка целиком ушла за край экрана.
    const span = d * Math.tan(half) + 3.5;
    const intro = t < CFG.delay + 2.5;
    for (const c of cards) {
      if (!reduce && t < CFG.delay) { c.mesh.visible = false; continue; }
      const off = c.i - p; // <0 — уже пролистана (выше), >0 — ждёт (ниже)
      c.slot = off; // для порядка отрисовки и клика
      // Не текущая: когда целиком за краем экрана, возвращаем лицом и ровно — улетает она в том виде, в каком оставили.
      if (c.i !== Math.round(pTarget) && Math.abs(off) > 0.98) { c.flip = Math.round(c.flip / (2 * Math.PI)) * 2 * Math.PI; c.s.ry = c.flip; c.dx = c.dy = 0; }
      c.mesh.visible = Math.abs(off) < 1.3;
      const g = CFG.slots[0];
      const gy = g.y - off * span, grx = g.rx + c.dx + off * 0.5, grz = g.rz - off * 0.12, gz = g.z - Math.abs(off) * 1.5;
      const s = c.s, a = reduce ? 1 : k(intro && c.i === 0 ? CFG.speed : 16, dt);
      s.x += (g.x - s.x) * a; s.y += (gy - s.y) * a; s.z += (gz - s.z) * a;
      s.rx += (grx - s.rx) * a; s.rz += (grz - s.rz) * a;
      s.ry += (g.ry + c.dy + c.flip - s.ry) * (reduce ? 1 : k(CFG.speed, dt));
      const lift = Math.min(CFG.lift, Math.abs(g.ry + c.dy + c.flip - s.ry) * 0.4);
      c.mesh.position.set(s.x, s.y, s.z + lift);
      c.mesh.rotation.set(s.rx, s.ry, s.rz);
    }
    // Рисуем по слоям колоды снизу вверх и сбрасываем глубину между картами: верхняя всегда поверх нижних,
    // даже когда в движении они пересекаются. Порядок внутри одной карты (лицо, торец, оборот) — по глубине.
    renderer.clear();
    const vis = cards.map((c) => c.mesh.visible);
    for (const c of [...cards].sort((a, b) => Math.abs(b.slot) - Math.abs(a.slot))) { // ближняя к центру — поверх
      if (!vis[c.i]) continue;
      for (const o of cards) o.mesh.visible = o === c;
      renderer.render(scene, camera);
      renderer.clearDepth();
    }
    cards.forEach((c) => { c.mesh.visible = vis[c.i]; });
  });
  return { renderer, restart, setProgress, setSide };
}
