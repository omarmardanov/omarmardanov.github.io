/* живые примеры в кейсах; данные рядом: litera-uslugi.js, tm-klassy.js */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const press = (bs, n) => bs.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* один телефон, несколько состояний */
$$('.sw').forEach(d => {
  const bs = $$('.try button', d), im = $$('.sc>img,.sc>video', d), tx = $$('.st', d);
  const go = n => { press(bs, n); im.forEach((e, i) => { e.hidden = i !== n; if (e.pause) i === n && !still ? e.play().catch(() => {}) : e.pause(); }); tx.forEach((e, i) => e.hidden = i !== n); };
  bs.forEach((b, n) => b.onclick = () => go(n));
});

/* цвет COPY.RU */
$$('.cvet').forEach(d => {
  const bs = $$('.try button', d), tx = $$('.st', d);
  bs.forEach((b, n) => b.onclick = () => { press(bs, n); tx.forEach((e, i) => e.hidden = i !== n); d.style.cssText = b.dataset.s; });
});

/* калькулятор: вид поля зависит от числа вариантов, правило из calc.js прототипа */
$$('.vid').forEach(d => {
  const r = $('input', d), box = $('.pole', d), say = $('.say', d), V = [50, 100, 200, 300, 500, 1000, 1500, 2000, 3000, 5000, 7000, 10000];
  let on = 1;
  const draw = () => {
    const n = +r.value, v = V.slice(0, n).map(x => x.toLocaleString('ru-RU') + ' шт.'), k = n <= 4 ? 'seg' : n <= 6 ? 'til' : 'lst'; on = Math.min(on, n - 1);
    $('output', d).textContent = n;
    if (k === 'lst') { const s = el('select'); s.setAttribute('aria-label', 'Тираж'); v.forEach((x, i) => s.add(new Option(x, i, i === on, i === on))); s.onchange = () => on = +s.value; box.replaceChildren(s); }
    else box.replaceChildren(...v.map((x, i) => { const b = el('button', '', x); b.type = 'button'; b.setAttribute('aria-pressed', i === on); b.onclick = () => { on = i; press([...box.children], i); }; return b; }));
    box.className = 'pole ' + k; box.style.setProperty('--n', n);
    say.textContent = { seg: 'До четырёх вариантов встают в один ряд', til: 'Пять и шесть уже не влезают в ряд и становятся плитками', lst: 'С семи начинается список' }[k];
  };
  r.oninput = draw; draw();
});

/* строка поиска с подсказками: Литера и классы товарных знаков */
const line = (d, find) => {
  const q = $('input', d), out = $('.vyd', d), bs = $$('.try button', d);
  const go = () => { const h = find(q.value); out.replaceChildren(...(h.length ? h.map(([a, b]) => { const l = el('li'); l.append(el('b', '', a), el('span', '', b)); return l; }) : [el('li', 'no', d.dataset.no)])); bs.forEach(b => b.setAttribute('aria-pressed', b.textContent === q.value)); };
  q.oninput = go; bs.forEach(b => b.onclick = () => { q.value = b.textContent; go(); }); go();
};
const low = s => s.toLowerCase().replace(/ё/g, 'е').replace(/э/g, 'е').replace(/й/g, 'и').replace(/[^a-zа-я0-9]+/g, ' ').trim();
const stem = w => w.length > 4 ? w.slice(0, -1) : w;
if (window.LITERA) $$('.poisk').forEach(d => {
  const D = LITERA, names = D.s.map(x => low(x[0])), S = Object.entries({ флаер: 'листовк', лифлет: 'буклет', бирка: 'этикетк', ярлык: 'этикетк', бланк: 'фирменны бланк', ценник: 'прайс', пригласительн: 'приглашен', значок: 'бейдж', бедж: 'бейдж', карточк: 'визитк', наклейк: 'стикер этикетк' }).map(([a, b]) => [low(a), low(b)]);
  line(d, raw => {
    const q = low(raw); if (!q) return D.t.slice(0, 3).map(i => [D.s[i][0], D.g[D.s[i][2]]]);
    const T = [[q, 0]]; S.forEach(([k, v]) => { if (q.startsWith(k) || k.startsWith(q)) T.push([v, 3]); });
    const H = []; names.forEach((n, i) => { let m = -1; T.forEach(([t, add]) => t.split(' ').forEach(w => { const a = w ? n.indexOf(stem(w)) : -1; if (a < 0) return; const s = (a === 0 ? 0 : n[a - 1] === ' ' ? 1 : 2) + add; if (m < 0 || s < m) m = s; })); if (m >= 0) H.push([m, i]); });
    return H.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 3).map(([, i]) => [D.s[i][0], D.g[D.s[i][2]]]);
  });
});
if (window.KLASSY) $$('.klass').forEach(d => line(d, raw => {
  const q = low(raw); if (!q) { $$('.k45 i', d).forEach(e => e.className = ''); return []; }
  const w = q.split(' ').map(x => x.length > 5 ? x.slice(0, -2) : x.length > 3 ? x.slice(0, -1) : x);
  const H = KLASSY.map(([n, t]) => [n, t, w.filter(x => (' ' + low(t)).includes(' ' + x)).length]).filter(x => x[2] === w.length);
  $$('.k45 i', d).forEach((e, i) => e.classList.toggle('on', H.some(x => x[0] === i + 1)));
  return H.slice(0, 3).map(([n, t]) => ['Класс ' + n, t.split('|')[0]]);
}));

/* трекер: 702 числа порциями по 80 */
$$('.slozh').forEach(d => {
  const b = $('button', d), box = $('.por', d), it = $('.itog', d); let s = 7;
  const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, R = [];
  for (let i = 0; i < 702; i += 80) R.push(Array.from({ length: Math.min(80, 702 - i) }, () => Math.round((40 + rnd() ** 3 * 2400) / 5) * 5));
  const f = n => n.toLocaleString('ru-RU'), rows = R.map(a => { const p = el('p'); p.append(el('code', '', a.join('+')), el('b', '', '')); return p; });
  box.append(...rows);
  const wait = t => new Promise(r => setTimeout(r, still ? 0 : t));
  b.onclick = async () => {
    b.disabled = true; it.textContent = ''; rows.forEach(p => { p.className = ''; p.lastChild.textContent = ''; }); let all = 0;
    for (let i = 0; i < R.length; i++) { await wait(260); const x = R[i].reduce((a, c) => a + c, 0); all += x; rows[i].className = 'ok'; rows[i].lastChild.textContent = f(x); }
    await wait(420); it.textContent = f(all) + ' ₽'; b.disabled = false; b.textContent = 'Ещё раз';
  };
});
})();
