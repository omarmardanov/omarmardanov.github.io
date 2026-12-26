const CARS=[["Subaru", "Forester", 1997, 1999, ""],
["Subaru", "Forester", 1999, 2001, ""],
["Subaru", "Forester", 2002, 2005, "SG, XT"],
["Subaru", "Forester", 2002, 2005, "CrossSport, губа"],
["Subaru", "Forester", 2005, 2007, "XT"],
["Subaru", "Forester", 2005, 2007, "CrossSport, STI"],
["Subaru", "Forester", 2007, 2012, "SH"],
["Subaru", "Forester", 2012, 2018, "SJ"],
["Subaru", "Impreza", 1997, 2000, ""],
["Subaru", "Impreza Wagon", 1997, 2000, ""],
["Subaru", "Impreza Coupe", 1997, 2000, ""],
["Subaru", "Impreza", 2000, 2003, "WRX, STI"],
["Subaru", "Impreza", 2003, 2005, "WRX, STI"],
["Subaru", "Impreza", 2005, 2007, "WRX, STI"],
["Subaru", "Impreza Wagon", 2000, 2003, ""],
["Subaru", "Impreza Wagon", 2003, 2005, ""],
["Subaru", "Impreza Wagon", 2005, 2007, ""],
["Subaru", "Impreza", 2007, 2012, "GH, узкий кузов"],
["Subaru", "Impreza", 2007, 2012, "GH, WRX, GT"],
["Subaru", "Impreza", 2007, 2012, "седан"],
["Subaru", "Impreza", 2007, 2012, "седан WRX, GT"],
["Subaru", "Impreza WRX STI", 2007, 2010, "GRB, GRF"],
["Subaru", "Impreza WRX STI", 2010, 2014, "GRB, GRF"],
["Subaru", "Impreza WRX STI", 2010, 2014, "GVB, GVF"],
["Subaru", "Impreza WRX STI", 2014, 0, "VAB"],
["Subaru", "Impreza", 2011, 2014, "GP"],
["Subaru", "Legacy Wagon", 1998, 2003, ""],
["Subaru", "Legacy B4", 1998, 2003, ""],
["Subaru", "Legacy B4", 2003, 2006, ""],
["Subaru", "Legacy B4", 2006, 2009, ""],
["Subaru", "Legacy Wagon", 2003, 2006, ""],
["Subaru", "Legacy Wagon", 2006, 2009, ""],
["Subaru", "Levorg", 2014, 2017, ""],
["Subaru", "BRZ", 2011, 2017, ""],
["Subaru", "BRZ", 2017, 2020, ""],
["Honda", "Fit", 2007, 2013, ""],
["Honda", "Fit", 2013, 2019, ""],
["Honda", "CRX", 1988, 1992, ""],
["Honda", "Civic", 1987, 1991, ""],
["Honda", "Civic", 1990, 1995, ""],
["Honda", "Civic Coupe", 1990, 1995, ""],
["Honda", "Civic Sedan", 1990, 1995, ""],
["Honda", "Civic", 1996, 1998, ""],
["Honda", "Civic", 1998, 2000, ""],
["Honda", "Civic Coupe", 1996, 1998, ""],
["Honda", "Civic Coupe", 1998, 2000, ""],
["Honda", "Civic Sedan", 1996, 1998, ""],
["Honda", "Civic Sedan", 1998, 2000, ""],
["Honda", "Integra, RSX", 2001, 2004, ""],
["Toyota", "GT86, FR-S", 2011, 2017, ""],
["Toyota", "GT86, FR-S", 2017, 2020, ""],
["Toyota", "Altezza, IS", 1998, 2005, ""],
["Nissan", "350Z", 2002, 2006, ""],
["Nissan", "350Z", 2007, 2008, ""],
["Nissan", "370Z", 2008, 2012, ""],
["Nissan", "Infiniti G35 Coupe", 2003, 2007, ""],
["Nissan", "Infiniti G35", 2003, 2007, ""],
["Nissan", "Infiniti G37 Coupe", 2007, 2010, ""],
["Nissan", "Infiniti G37", 2007, 2010, ""],
["Mitsubishi", "Lancer Evo X", 2008, 2015, ""],
["Mazda", "RX-8", 2003, 2008, ""],
["Mazda", "RX-8", 2008, 2012, ""],
["BMW", "3 E90", 2007, 2010, ""],
["BMW", "3 E92", 2007, 2013, ""]];
/* кейс Fenderist: примерка деталей на машине и стена из 64 машин */
(() => {
  const car = document.querySelector('.car'), box = document.querySelector('.fen');
  if (!car) return;
  const P = { front: ['arch', 'lip', 'top'], rear: ['arch', 'mid', 'top'] };
  const HIT = { front: { top: 'M545 78l28-12 140 22-4 34-44-10-110-26z', lip: 'M136 340l40 30 80 22 96 4-10 40-90 8-62-14-54-44z', arch: 'M320 340l70-46 70-18v90l-20-14-14-28-36 2-24 50h-46zM608 304l18-62 50-46 38-12v60l-26-8-32 14-24 52z' },
    rear: { top: 'M405 70l170-2 165 18-4 50-60-10-210-14-60 14z', mid: 'M425 226h300l-8 36H470z', arch: 'M196 296l28-36 8 4v90l-14-30-22 0zM296 296l40-34 48-14v124h-36l-18-54-36 10z' } };
  const st = { y: 'a', v: 'front', on: { arch: 1, lip: 1, mid: 1, top: 1 } }, im = {};
  const turn = box.querySelector('.turn'), svg = car.querySelector('svg');
  const get = k => { if (!im[k]) { const i = new Image(1680, 1119); i.alt = ''; i.src = `img/fen/${k}.webp`; im[k] = i; svg.before(i); } return im[k]; };
  function draw() {
    const need = [`${st.y}-${st.v}`, ...P[st.v].map(p => `${st.y}-${st.v}-${p}`)];
    need.forEach(get);
    for (const k in im) im[k].classList.toggle('on', need.includes(k) && (k.split('-').length < 3 || !!st.on[k.split('-')[2]]));
    svg.innerHTML = P[st.v].map(p => `<path data-p="${p}" d="${HIT[st.v][p]}"/>`).join('');
    box.querySelectorAll('button[data-p]').forEach(b => b.setAttribute('aria-pressed', !!st.on[b.dataset.p]));
    box.querySelectorAll('button[data-y]').forEach(b => b.setAttribute('aria-pressed', b.dataset.y === st.y));
    turn.textContent = st.v === 'front' ? 'Посмотреть сзади' : 'Посмотреть спереди';
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button,path'); if (!b) return; const d = b.dataset;
    if (d.y) st.y = d.y;
    else if (d.p) { st.on[d.p] = !st.on[d.p]; if (!P[st.v].includes(d.p)) st.v = st.v === 'front' ? 'rear' : 'front'; }
    else st.v = st.v === 'front' ? 'rear' : 'front';
    draw();
  });
  car.querySelectorAll('img').forEach(i => { im[i.dataset.k] = i; });
  draw();

  const M = [['Subaru', 'Forester', 'Impreza', 'Legacy', 'Levorg', 'BRZ'], ['Honda', 'Civic', 'Fit', 'CRX', 'Integra'], ['Toyota', 'GT86', 'Altezza'], ['Nissan', '350Z', '370Z', 'Infiniti G35', 'Infiniti G37'], ['Mitsubishi', 'Lancer Evo'], ['Mazda', 'RX-8'], ['BMW', '3']];
  const wall = document.querySelector('.stena'), out = wall.querySelector('output'), grid = wall.querySelector('.g'), mod = wall.querySelector('.mod');
  grid.innerHTML = CARS.map((c, i) => `<i style="background-position:${(i % 8) / 7 * 100}% ${(i >> 3) / 7 * 100}%"></i>`).join('');
  mod.innerHTML = M.map(([b, ...m]) => `<p><button type="button" data-b="${b}" data-m="">${b}</button>${m.map(x => `<button type="button" data-b="${b}" data-m="${x}">${b === 'BMW' ? '3 серия' : x}</button>`).join('')}</p>`).join('');
  let cur = null;
  function show() {
    const f = CARS.filter((c, i) => {
      const ok = !cur || c[0] === cur.dataset.b && c[1].startsWith(cur.dataset.m);
      grid.children[i].className = ok ? '' : 'off'; return ok; });
    mod.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === cur));
    const years = [...new Set([...f].sort((x, y) => x[2] - y[2]).map(c => c[3] ? `${c[2]}–${c[3]}` : `с ${c[2]}`))];
    out.textContent = !cur ? 'Все 64 машины' : cur.dataset.m ? `${cur.textContent}: ${years.join(', ')}` : `${cur.textContent}: ${f.length} из 64`;
  }
  mod.onclick = e => { const b = e.target.closest('button'); if (b) { cur = b === cur ? null : b; show(); } };
  show();
})();
