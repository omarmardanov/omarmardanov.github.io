import { createDeck } from './deck3d.js';
// Язык берём из <html lang>: одна и та же визитка для /lab/b/ и /lab/b/en/.
const EN = document.documentElement.lang === 'en';
const t = (ru, en) => (EN ? en : ru);
const at = (p) => new URL(p, import.meta.url).href; // пути картинок — от этого файла, а не от страницы
const S = 160; // px на см: 9 × 5 см → 1440 × 800
const side = (draw) => { const c = document.createElement('canvas'); c.width = 9 * S; c.height = 5 * S; draw(c.getContext('2d')); return c; };
const font = (w, px) => `${w} ${px}px Inter, system-ui, sans-serif`;
await Promise.all([document.fonts.load(font(500, 60), 'Омар'), document.fonts.load(font(400, 40), 'Омар')]);

// Лицо: имя и роль, текст же — маска конгрева, чтобы буквы были выдавлены.
const name = (ctx, color) => {
  ctx.fillStyle = color; ctx.textBaseline = 'alphabetic';
  ctx.font = font(500, 64); ctx.fillText(t('Омар Марданов', 'Omar Mardanov'), 96, 5 * S - 160);
  ctx.font = font(400, 38); ctx.fillText(t('Дизайн-инженер', 'Design engineer'), 96, 5 * S - 100);
};
const face = side((x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 9 * S, 5 * S); name(x, '#111'); });
// Бута: силуэт из Wikimedia Commons, «Simple paisley.svg», автор Aliraeisdanaei, CC0.
// Контур: внешний и внутренний путь, заливка evenodd даёт линию. Рамка исходника 77,3 × 96,2 со сдвигом (65,6; 101,1): центрируем.
const BUTA = new Path2D('m 108.05114,101.44661 c -15.874998,1.79917 -30.338888,12.065 -37.464999,26.56417 -8.995834,18.27389 -5.57389,39.86389 8.607778,54.53945 8.219723,8.46666 18.309168,13.29972 30.409451,14.49916 8.29027,0.81139 14.11111,-0.45861 20.35527,-4.48027 4.62139,-2.96334 9.38389,-8.60778 11.07723,-13.12334 1.65805,-4.37444 1.94028,-6.10306 1.905,-11.04194 -0.0353,-4.33917 -0.10584,-5.04473 -1.09361,-8.04334 -1.51695,-4.55083 -3.56306,-7.83167 -7.12612,-11.39472 -3.28083,-3.24556 -6.70277,-5.53861 -10.4775,-6.87917 -2.78694,-1.02305 -7.62,-1.905 -10.37166,-1.905 -2.36361,0 -6.73806,-1.05833 -8.89,-2.15194 -3.13973,-1.5875 -6.314727,-4.65667 -8.219727,-7.90223 -1.128889,-1.86972 -2.293055,-6.45583 -2.293055,-8.81944 0,-2.61056 1.234722,-7.09083 2.54,-9.24278 0.635,-1.02305 2.010833,-2.71639 3.069162,-3.77472 3.45723,-3.38667 6.20889,-4.69195 12.48834,-5.85611 1.34055,-0.28223 2.01083,-0.56445 2.01083,-0.91723 0,-0.56444 -1.97555,-0.59972 -6.52639,-0.0705 z m -3.52778,2.25778 c -9.842496,5.04472 -13.793607,16.43944 -8.995829,26.07028 1.728611,3.52777 3.527778,5.60916 6.596949,7.72583 3.4925,2.36361 6.59694,3.35139 12.02972,3.73945 5.3975,0.42333 8.07861,1.02305 11.60639,2.64583 17.56833,8.11389 21.80167,30.05667 8.46667,43.85028 -6.17362,6.42056 -15.38112,9.45444 -24.76501,8.21972 -7.51416,-1.02305 -11.253608,-2.08139 -16.580552,-4.69194 -9.913057,-4.86834 -18.168057,-13.51139 -22.366113,-23.42445 -2.328333,-5.50333 -3.915834,-12.98222 -3.915834,-18.66194 0,-3.56306 0.881945,-9.38389 1.940278,-13.05278 4.621389,-15.83973 17.462501,-28.29278 33.513891,-32.49084 4.09222,-1.05833 4.65667,-1.02305 2.46944,0.0706 z');
const buta = (x, cx, cy, h, rot) => {
  const k = h / 96.2;
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(k, k); x.translate(-65.62 - 77.33 / 2, -101.07 - 96.21 / 2);
  x.fill(BUTA, 'evenodd');
  // Внутри: вложенная бута поменьше и точка в круглой части.
  const ox = 90, oy = 172; // центр круглой части в координатах исходника
  x.save(); x.translate(ox, oy); x.scale(0.45, 0.45); x.translate(-ox, -oy); x.fill(BUTA, 'evenodd'); x.restore();
  x.beginPath(); x.arc(ox, oy + 4, 4, 0, Math.PI * 2); x.fill();
  x.restore();
};
// Слепое тиснение вглубь: только рельеф, без краски. Ряды со сдвигом, соседние ряды чуть наклонены в разные стороны.
const pattern = (x) => {
  x.fillStyle = '#fff';
  const h = 150, w = h * 0.8, dx = 190, dy = 230, M = 72; // h — высота буты, M — поле от края реза
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    const cx = 9 * S - M - w / 2 - col * dx - (row % 2 ? dx / 2 : 0), cy = M + h / 2 + row * dy;
    if (cx - w / 2 < 9 * S * 0.5 || cy + h / 2 > 5 * S - M) continue;
    buta(x, cx, cy, h, 0);
  }
};
const deboss = side(pattern);

const img = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src.startsWith('data:') ? src : at(src); });
const svgImg = async (url, color) => {
  const t = (await (await fetch(at(url))).text()).replaceAll('currentColor', color).replace(/fill="#4844D7"/g, `fill="${color}"`);
  return img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t));
};
const [litLogo, copyLogo, tmLogo, qrLit, qrCopy, qrTg, qrSt, stLogo, shLogo] = await Promise.all([
  svgImg('img/litera.svg', '#fff'), svgImg('img/copy.svg', '#fff'), img('img/1tm.svg'),
  img('img/qr-litera.png'), img('img/qr-copy.png'), img('img/qr-tg.png'),
  img('img/qr-stickers.png'), img('img/mdm-logo.svg'), img('img/shanti-mask.svg'),
]);
const W9 = 9 * S, H5 = 5 * S, PAD = 96;
const fill = (x, c) => { x.fillStyle = c; x.fillRect(0, 0, W9, H5); };
const fit = (x, im, w, cx, cy) => { const h = w * im.height / im.width; x.drawImage(im, cx - w / 2, cy - h / 2, w, h); };
const mask = (im, w) => side((x) => fit(x, im, w, W9 / 2, H5 / 2)); // белое на прозрачном — для фольги, лака, рельефа
// QR цветом: перекрашиваем чёрные модули.
const tint = (im, color) => { const [c, x] = [document.createElement('canvas'), null]; c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); return c; };
// Оборот проекта: заголовок, строки, статус; справа QR на мобильный прототип.
const backText = ({ bg, fg, mute }, title, lines, status, qr, qrLabel = t('Мобильная версия', 'Mobile version')) => side((x) => {
  // Шрифт крупный: на телефоне визитка шириной ~340 px, текст 44 px холста ≈ 10–11 px на экране.
  fill(x, bg);
  x.fillStyle = fg; x.font = font(500, 52); x.fillText(title, PAD, 140);
  x.font = font(400, 44); lines.forEach((l, i) => x.fillText(l, PAD, 225 + i * 60));
  x.fillStyle = mute; x.font = font(400, 38); x.fillText(status, PAD, H5 - 80);
  if (qr) {
    const q = 190, qx = W9 - PAD - q, qy = H5 - 80 - 36 - q;
    x.drawImage(tint(qr, fg), qx, qy, q, q);
    x.fillStyle = mute; x.font = font(400, 26); x.textAlign = 'center'; x.fillText(qrLabel, qx + q / 2, H5 - 80); x.textAlign = 'left';
  }
});
const nameMask = side((x) => name(x, '#fff'));
const omarBack = side((x) => {
  fill(x, '#f7f4ee'); x.fillStyle = '#111'; x.font = font(400, 46);
  ['t.me/omarmardanov', 'omarmardanov@gmail.com', 'omarmardanov.github.io'].forEach((l, i) => x.fillText(l, PAD, 150 + i * 66));
  x.fillStyle = '#767676'; x.font = font(400, 40); x.fillText(t('Баку, удалённо', 'Baku, remote'), PAD, H5 - 80);
});

// Partal: знак из favicon (24×24) и слово.
const PARTAL = new Path2D('M4 22H12V2H4V22ZM17 2C14.2386 2 12 4.23858 12 7C12 9.76142 14.2386 12 17 12C19.7614 12 22 9.76142 22 7C22 4.23858 19.7614 2 17 2Z');
const partalMark = (x, color) => {
  x.save(); x.fillStyle = color; x.translate(W9 / 2 - 250, H5 / 2 - 90); x.scale(7.5, 7.5); x.fill(PARTAL); x.restore();
  x.fillStyle = color; x.font = font(500, 120); x.textBaseline = 'middle'; x.fillText('Partal', W9 / 2 - 50, H5 / 2 + 4); x.textBaseline = 'alphabetic';
};
// MDMprint: логотип, под ним жёлтая пилюля с надписью, залитая смолой.
const PW = 330, PH = 88, PX = W9 / 2, PY = H5 / 2 + 105;
const pill = (x, color) => { x.fillStyle = color; x.beginPath(); x.roundRect(PX - PW / 2, PY - PH / 2, PW, PH, PH / 2); x.fill(); };
const stickerShape = (x) => pill(x, '#fff'); // маска купола смолы
const stickerLogo = (x) => {
  fit(x, stLogo, 340, W9 / 2, H5 / 2 - 40);
  pill(x, '#fdc305');
  x.fillStyle = '#1b1b19'; x.font = font(600, 38); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(t('3D-стикеры', '3D stickers'), PX, PY + 3); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
};

// Каждой визитке — своя бумага и отделка, как в типографии.
const cards = [
  // Хлопковая бумага, имя высокой печатью: краска в продавленных буквах.
  { face: { art: side((x) => { fill(x, '#f7f4ee'); name(x, '#111'); }), paper: 'cotton', deboss: nameMask },
    back: { art: omarBack, paper: 'cotton' } },
  // Свой продукт. Белая мелованная, знак напечатан и выдавлен конгревом, торец зелёный, как кнопки WhatsApp на лендинге.
  { face: { art: side((x) => { fill(x, '#fbfbf9'); partalMark(x, '#0d0d0b'); }), paper: 'silk', emboss: side((x) => partalMark(x, '#fff')) },
    back: { art: backText({ bg: '#fbfbf9', fg: '#0d0d0b', mute: '#767676' }, t("Partal, поиск автозапчастей в Баку", "Partal, car-parts search in Baku"), t(["Мой собственный сервис. Продавец загружает", "прайс, покупатель находит нужную деталь", "и пишет продавцу напрямую.", "Всё сделал сам, от дизайна до запуска.", "Сейчас выясняю, нужен ли он продавцам."], ["My own product. A seller uploads a price list,", "a buyer finds the part and messages", "the seller directly. I built all of it,", "from design to launch. Now I'm finding out", "whether sellers actually need it."]), t("2026, сайт работает, продавцов пока нет", "2026, live, no sellers yet")), paper: 'silk' },
    edge: 0x1a7f45 },
  // Чёрный картон soft-touch, логотип золотой фольгой, торец покрашен в чёрный.
  { face: { art: side((x) => fill(x, '#141414')), paper: 'softtouch', foil: { mask: mask(litLogo, 620), color: '#f2d27e' } },
    back: { art: backText({ bg: '#141414', fg: '#ecebe8', mute: '#8a8a8a' }, t("Литера.Студия, типография", "Litera.Studio, print shop"), t(["Переделывал сайт типографии. Сначала разобрал", "801 заявку и год статистики, чтобы понять,", "как люди заказывают. Каталог из 36 разделов", "сократили до 4. В прототипе страница услуги", "весит в 13 раз меньше."], ["Redesigned a print shop's site. First I went", "through 801 leads and a year of analytics", "to see how people order. The catalogue went", "from 36 sections to 4. In the prototype", "a service page weighs 13 times less."]), t("2026, сайт у разработчиков клиента", "2026, site with the client's developers"), qrLit), paper: 'softtouch' },
    edge: 0x141414 },
  // Мелованная, логотип под выборочным глянцевым лаком, торец фиолетовый.
  { face: { art: side((x) => { fill(x, '#6E31E3'); fit(x, copyLogo, 560, W9 / 2, H5 / 2); }), paper: 'silk', varnish: mask(copyLogo, 560) },
    back: { art: backText({ bg: '#ffffff', fg: '#111', mute: '#767676' }, t("COPY.RU, сеть копицентров", "COPY.RU, copy-centre chain"), t(["У сети шесть сервисов, и каждый выглядел", "по-своему. Сделал для них один стиль: общие", "кнопки и шапку, светлую и тёмную тему.", "Прототип на 1 288 страниц собирается", "скриптом из шаблонов."], ["The chain has six services, and each one", "looked different. I made one style for them:", "shared buttons and header, light and dark", "themes. The 1,288-page prototype is built", "by a script from templates."]), t("2026, прототип у разработчиков", "2026, prototype with the developers"), qrCopy), paper: 'silk' },
    edge: 0x6e31e3 },
  // Коричневая верже, логотип медной фольгой с конгревом, торец коричневый. Прототип не опубликован — без QR.
  { face: { art: side((x) => fill(x, '#5a3b25')), paper: 'laid', foil: { mask: mask(tmLogo, 420), color: '#e8a878' }, emboss: mask(tmLogo, 420) },
    back: { art: backText({ bg: '#f1ebe2', fg: '#3b2616', mute: '#8b7766' }, t("Галифанов, Мальков и Партнёры", "Galifanov, Malkov & Partners"), t(["Юристы выросли из патентного бюро, а сайт", "остался старым. Разложил 18 услуг по 4 понятным", "разделам, адреса страниц оставил прежними.", "Сверстал 18 образцовых страниц и написал", "инструкцию для разработчика."], ["The firm grew from a patent bureau into a full", "law firm, but the site stayed the same. I sorted", "18 services into 4 clear sections and kept", "the old page addresses. Built 18 reference", "pages and wrote a guide for the developer."]), t("2026, сайт у разработчика", "2026, site with the developer")), paper: 'laid' },
    edge: 0x5a3b25 },
  // Лендинг 3D-стикеров (на проде): чёрный soft-touch, логотип, под ним жёлтая пилюля под куполом смолы.
  { face: { art: side((x) => { fill(x, '#1b1b19'); stickerLogo(x); }), paper: 'softtouch', resin: { x: PX, y: PY, w: PW, h: PH } },
    back: { art: backText({ bg: '#ffd400', fg: '#111', mute: '#4d4300' }, t("MDMprint, 3D-стикеры", "MDMprint, 3D stickers"), t(["Сайт про объёмные стикеры, залитые смолой.", "На фото объём почти не видно, поэтому стикеры", "на первом экране нарисованы кодом и блестят.", "Калькулятор сразу показывает цену."], ["A site for raised stickers coated in resin.", "Photos barely show the volume, so the stickers", "on the first screen are drawn in code and shine.", "The calculator shows the price right away."]), t("2026, сайт работает: mdmstickers.ru", "2026, live: mdmstickers.ru"), qrSt, t('Открыть сайт', 'Open site')), paper: 'silk' },
    edge: 0xffd400 },
  // Shanti: почти чёрный изумруд, логотип фольгой шампань, хлопковая бумага.
  { face: { art: side((x) => fill(x, '#10241c')), paper: 'cotton', foil: { mask: mask(shLogo, 760), color: '#e9d6a8' } },
    back: { art: backText({ bg: '#f4f1ea', fg: '#10241c', mute: '#6f7a72' }, t("Shanti, платёжный сервис для Азии", "Shanti, payments for Asia"), t(["Делал с нуля логотип, стиль и сайт.", "Сначала проверил рабочее название: в Индии", "и Китае оно звучало плохо, и его сменили.", "Сайт рассчитан на 12 стран и показывает", "суммы в местных валютах."], ["Logo, brand style and site, from scratch.", "First I checked the working name: in India", "and China it sounded bad, so it was changed.", "The site covers 12 countries and shows", "amounts in local currencies."]), t("2026, передано заказчику", "2026, handed over to the client")), paper: 'cotton' },
    edge: 0x10241c },
];
// Финал: отдельная визитка «связаться» — понятно, что это конец. Оборот — имя.
const finale = side((x) => {
  fill(x, '#f7f4ee');
  x.fillStyle = '#111'; x.font = font(500, 52); x.fillText(t('Ищу работу в команде, удалённо.', 'Looking for a remote role in a team.'), PAD, 140);
  x.font = font(400, 44); ['t.me/omarmardanov', 'omarmardanov@gmail.com', 'omarmardanov.github.io'].forEach((l, i) => x.fillText(l, PAD, 225 + i * 60));
  x.fillStyle = '#767676'; x.font = font(400, 38); x.fillText(t('Баку · самозанятый · английский B2', 'Baku · contractor · English B2'), PAD, H5 - 80);
  const q = 190, qx = W9 - PAD - q, qy = H5 - 80 - 36 - q;
  x.drawImage(qrTg, qx, qy, q, q);
  x.font = font(400, 26); x.textAlign = 'center'; x.fillText(t('Телеграм', 'Telegram'), qx + q / 2, H5 - 80); x.textAlign = 'left';
});
cards.push({ face: { art: finale, paper: 'cotton' }, back: cards[0].face, edge: cards[0].edge });

// Листание: одно движение колесом, свайп или клавиша — ровно одна визитка.
// Шаг вниз: лицо → оборот → следующая визитка. Оборот не пропустить.
let idx = 0, shown = 0, lock = 0; // shown: 0 — лицо, 1 — оборот
const deck = createDeck(document.getElementById('card'), cards, (i) => jump(i), () => { shown = 1 - shown; deck.setSide(idx, shown); });
const busy = (ms) => { lock = performance.now() + ms; };
function go(dir) {
  hideHint();
  if (dir > 0) {
    if (shown === 0) { shown = 1; deck?.setSide(idx, 1); busy(700); return; }
    if (idx === cards.length - 1) return;
    idx++; shown = 0; deck?.setProgress(idx); busy(800);
  } else {
    if (shown === 1) { shown = 0; deck?.setSide(idx, 0); busy(700); return; }
    if (idx === 0) return;
    idx--; shown = 1; deck?.setProgress(idx); deck?.setSide(idx, 1); busy(800);
  }
}
// Подсказка — один раз за сессию: после первого листания гаснет и до закрытия вкладки не появляется.
const hintEl = document.querySelector('.hint');
const seen = () => { try { return sessionStorage.getItem('hint-seen') === '1'; } catch { return false; } };
if (seen()) hintEl.remove();
const hideHint = () => {
  if (!hintEl.isConnected) return;
  try { sessionStorage.setItem('hint-seen', '1'); } catch {}
  hintEl.style.opacity = 0; setTimeout(() => hintEl.remove(), 500);
};
function jump(i) { idx = i; shown = 0; deck?.setProgress(i); busy(800); }
let acc = 0, accT = 0;
addEventListener('wheel', (e) => {
  e.preventDefault();
  const now = performance.now();
  if (now - accT > 200) acc = 0; // новый жест
  accT = now; acc += e.deltaY;
  if (now > lock && Math.abs(acc) > 25) { go(acc); acc = 0; }
}, { passive: false });
let ty = null;
addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', (e) => {
  if (ty == null) return;
  const dy = ty - e.changedTouches[0].clientY; ty = null;
  if (Math.abs(dy) > 40 && performance.now() > lock) go(dy);
});
addEventListener('keydown', (e) => {
  if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(1); }
  if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1); }
});
