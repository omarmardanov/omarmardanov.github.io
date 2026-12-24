document.querySelectorAll('.demo').forEach(d => {
  const bs = d.querySelectorAll('.tog button'), list = d.querySelector('.list');
  const flat = list && [...list.querySelectorAll('span')], heads = list && [...list.querySelectorAll('h5')];
  const place = on => {
    const from = flat.map(e => e.getBoundingClientRect());
    list.replaceChildren(...(on ? heads.map((h, i) => {
      const g = document.createElement('div'); g.className = 'grp'; h.hidden = false;
      g.append(h, ...flat.filter(e => e.dataset.d == i)); return g;
    }) : flat));
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    flat.forEach((e, i) => { const r = e.getBoundingClientRect();
      e.animate([{ transform: `translate(${from[i].x - r.x}px,${from[i].y - r.y}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.3,0,.1,1)' }); });
  };
  bs.forEach((b, n) => b.onclick = () => {
    if (d.classList.contains('on') === !!n) return;
    d.classList.toggle('on', !!n);
    bs.forEach((x, i) => x.setAttribute('aria-pressed', i === n));
    if (list) place(!!n);
  });
});
document.querySelectorAll('.more button').forEach(b => b.onclick = () => b.closest('.pages').classList.add('all'));
/* границу между старым и новым тянут за саму картинку или двигают стрелками */
document.querySelectorAll('.ba').forEach(ba => {
  let p = 50;
  const set = v => { p = Math.max(0, Math.min(100, v)); ba.style.setProperty('--p', p + '%'); ba.setAttribute('aria-valuenow', Math.round(p)); };
  const go = e => { const b = ba.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100); };
  ba.onpointerdown = e => { ba.setPointerCapture(e.pointerId); go(e); };
  ba.onpointermove = e => { if (ba.hasPointerCapture(e.pointerId)) go(e); };
  ba.onkeydown = e => { const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (d) { e.preventDefault(); set(p + d); } };
  ba.ondragstart = e => e.preventDefault();
});

/* запись играет, пока её видно; клик или пробел ставит на паузу */
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const see = new IntersectionObserver(es => es.forEach(e => { const v = e.target;
  if (e.isIntersecting && !still && !v.dataset.off) v.play().catch(() => {}); else if (!e.isIntersecting) v.pause(); }), { threshold: .35 });
document.querySelectorAll('video').forEach(v => {
  const flip = () => { if (v.paused) { delete v.dataset.off; v.play(); } else { v.dataset.off = 1; v.pause(); } };
  v.onclick = flip; v.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } };
  see.observe(v);
});

/* трекер: нажал «Метро», в файле появилась строка */
document.querySelectorAll('.day').forEach(d => {
  const log = d.querySelector('pre'), sum = d.querySelector('.sum b'), undo = d.querySelector('.undo'), z = n => String(n).padStart(2, '0');
  let rows = [], last = 0;
  const draw = () => {
    log.replaceChildren(...rows.map(r => { const e = document.createElement('span'); e.textContent = r.t + '\n'; return e; }));
    sum.textContent = rows.reduce((a, r) => a + r.s, 0).toLocaleString('ru-RU') + ' ₽'; undo.hidden = !rows.length; log.scrollTop = log.scrollHeight;
  };
  d.querySelectorAll('.pay button').forEach(b => b.onclick = () => {
    last = Math.max(Date.now(), last + 1000); const n = new Date(last), y = n.getFullYear(), m = z(n.getMonth() + 1), a = z(n.getDate());
    rows.push({ s: +b.dataset.s, t: `${y}-${m}-${a};-${b.dataset.s};RUB;Карта;${b.dataset.c};;${String(y).slice(2)}${m}${a}${z(n.getHours())}${z(n.getMinutes())}${z(n.getSeconds())}` }); draw();
  });
  undo.onclick = () => { rows.pop(); draw(); };
  d.querySelector('.pay button').click();
});

/* главная: обложка оживает под мышью, на телефоне один раз, когда появилась на экране */
document.querySelectorAll('.works svg').forEach(v => {
  if (still) return;
  const a = v.closest('a'), wait = t => new Promise(r => setTimeout(r, t));
  const pt = v.matches('.cv-partal') && [...v.querySelectorAll('.q,.a')];
  /* запросы так, как их пишут в Баку; ответы посчитаны parseQuery из ~/pet/partal (проверено 21.12) */
  const Q = [['tormoz', 'camry 2016', 'Tormoz bəndi', 'Camry'], ['radyator', 'pejo 308', 'Radiator', '308'], ['generator', 'accent', 'Alternator', 'Accent'], ['pompa', 'камри 2012', 'Su pompası', 'Camry'], ['стартер', 'elantra', 'Starter motor', 'Elantra']];
  let n = 0, busy = false;
  const type = async () => {
    if (busy) return; busy = true;
    const q = Q[n = (n + 1) % Q.length]; pt.forEach(e => e.textContent = ''); v.querySelectorAll('.pi').forEach((e, i) => e.classList.toggle('on', i === n));
    for (const i of [0, 1]) for (let k = 1; k <= q[i].length; k++) { pt[i].textContent = q[i].slice(0, k); await wait(55); }
    await wait(200); pt[2].textContent = q[2]; pt[3].textContent = q[3]; busy = false;
  };
  const cut = p => v.style.setProperty('--p', p + '%');
  const slide = async (to, ms) => { const from = parseFloat(v.style.getPropertyValue('--p')) || 50, t0 = performance.now();
    for (let t = 0; t < 1;) { await new Promise(requestAnimationFrame); t = Math.min(1, (performance.now() - t0) / ms); cut(from + (to - from) * (1 - (1 - t) ** 3)); } };
  if (matchMedia('(hover:hover)').matches) {
    if (pt) a.onmouseenter = type;
    if (v.matches('.cv-tm')) { v.onmousemove = e => { const b = v.getBoundingClientRect(); cut((e.clientX - b.left) / b.width * 100); }; v.onmouseleave = () => slide(50, 350); }
    return;
  }
  new IntersectionObserver(async (es, o) => {
    if (!es[0].isIntersecting) return; o.disconnect();
    if (pt) return type();
    if (v.matches('.cv-tm')) { await slide(82, 700); await slide(18, 1000); return slide(50, 700); }
    v.classList.add('on'); await wait(v.matches('.cv-tracker') ? 5000 : 1200); v.classList.remove('on');
  }, { threshold: .7 }).observe(v);
});

/* почта: нажал, адрес скопирован; если скопировать нельзя, откроется почтовая программа */
document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
  let t; a.dataset.tip = 'Скопировать';
  const say = document.createElement('span'); say.setAttribute('role', 'status'); say.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
  a.onclick = async e => {
    if (e.metaKey || e.ctrlKey || !navigator.clipboard) return;
    e.preventDefault();
    try { await navigator.clipboard.writeText(a.href.slice(7)); } catch { location.href = a.href; return; }
    a.dataset.tip = say.textContent = 'Скопировано'; a.classList.add('done');
    if (!say.isConnected) document.body.append(say);
    clearTimeout(t); t = setTimeout(() => { a.classList.remove('done'); a.dataset.tip = 'Скопировать'; say.textContent = ''; }, 1600);
  };
});
