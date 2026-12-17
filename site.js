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
document.querySelectorAll('.rng input').forEach(r => r.oninput = () => r.closest('figure').querySelector('.ba').style.setProperty('--p', r.value + '%'));

/* запись играет, пока её видно; клик или пробел ставит на паузу */
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const see = new IntersectionObserver(es => es.forEach(e => { const v = e.target;
  if (e.isIntersecting && !still && !v.dataset.off) v.play().catch(() => {}); else if (!e.isIntersecting) v.pause(); }), { threshold: .35 });
document.querySelectorAll('video').forEach(v => {
  const flip = () => { if (v.paused) { delete v.dataset.off; v.play(); } else { v.dataset.off = 1; v.pause(); } };
  v.onclick = flip; v.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } };
  see.observe(v);
});
