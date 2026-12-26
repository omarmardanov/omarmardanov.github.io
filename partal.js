/* собирает build.py: разбор запроса из ~/pet/partal/app, ниже показ на странице */
(() => {
// ── CAR DATABASE (Azerbaijan market) ──
const CAR_DB = {
  "Toyota":     ["Camry","Corolla","Land Cruiser","Land Cruiser Prado","RAV4","Yaris","Hilux","Fortuner","Auris","Avensis","Venza","Highlander","Sequoia","4Runner"],
  "Hyundai":    ["Accent","Elantra","Sonata","Tucson","Santa Fe","Creta","i30","i20","Grandeur","Genesis","Getz","Terracan"],
  "Kia":        ["Rio","Cerato","Sportage","Sorento","Optima","Picanto","Stinger","Carnival","Mohave","Cadenza"],
  "Lada/VAZ":   ["2101","2102","2103","2104","2105","2106","2107","2108","2109","21099","2110","2111","2112","2114","2115","Granta","Priora","Kalina","Niva","4x4"],
  "Peugeot":    ["206","207","208","301","306","307","308","405","406","407","2008","3008","4008","5008","Partner","Expert"],
  "Volkswagen": ["Golf","Polo","Passat","Tiguan","Touareg","Jetta","Caddy","Transporter","Amarok","Sharan","Touran"],
  "BMW":        ["3 Seriya","5 Seriya","7 Seriya","X1","X3","X5","X6","X7","1 Seriya","2 Seriya","4 Seriya","6 Seriya","M3","M5"],
  "Mercedes":   ["C Klass","E Klass","S Klass","GLC","GLE","GLS","A Klass","B Klass","Sprinter","Vito","ML","GL","CLA","CLS"],
  "Audi":       ["A3","A4","A5","A6","A7","A8","Q3","Q5","Q7","Q8","TT","80","100"],
  "Nissan":     ["Sunny","Almera","Altima","Maxima","Qashqai","X-Trail","Patrol","Pathfinder","Murano","Tiida","Micra","Note","Juke","Navara"],
  "Mitsubishi": ["Lancer","Galant","Outlander","Pajero","Eclipse","L200","ASX","Grandis","Space Star","Colt"],
  "Honda":      ["Civic","Accord","CR-V","HR-V","Fit","Jazz","Pilot","Odyssey","City","Stream","Element"],
  "Chevrolet":  ["Cruze","Malibu","Cobalt","Lacetti","Captiva","Equinox","Traverse","Tahoe","Silverado","Aveo","Spark","Trax","Orlando"],
  "Opel":       ["Astra","Vectra","Zafira","Corsa","Insignia","Antara","Mokka","Meriva","Omega","Kadett","Rekord"],
  "Ford":       ["Focus","Mondeo","Fiesta","Fusion","Explorer","Edge","Escape","Ranger","F-150","Transit","Kuga","EcoSport","Galaxy"],
  "Mazda":      ["3","6","CX-5","CX-7","CX-9","323","626","MX-5","RX-8","Tribute","MPV","BT-50"],
  "Subaru":     ["Impreza","Legacy","Forester","Outback","XV","WRX","BRZ","Tribeca"],
  "Suzuki":     ["Swift","Vitara","Grand Vitara","Jimny","Baleno","SX4","Alto","Wagon R","Ignis","Liana"],
  "Renault":    ["Logan","Sandero","Duster","Megane","Laguna","Clio","Fluence","Koleos","Symbol","Kangoo","Master","Scenic","Captur"],
  "Skoda":      ["Octavia","Fabia","Superb","Rapid","Yeti","Kodiaq","Karoq","Roomster"],
  "Seat":       ["Ibiza","Leon","Toledo","Altea","Arona","Ateca","Alhambra"],
  "Daewoo":     ["Nexia","Matiz","Gentra","Lanos","Nubira","Leganza","Tacuma","Espero"],
  "GAZ":        ["Volqa 21","Volqa 24","Volqa 31","Qazel","Saxta","3110"],
  "UAZ":        ["469","452","Patriot","Hunter","Pickup"],
  "Geely":      ["Emgrand","Emgrand X7","Atlas","Coolray","Tugella","MK","GC6"],
  "Chery":      ["Tiggo","Tiggo 7","Tiggo 8","Arrizo","A15","QQ","Fulwin"],
  "Haval":      ["H6","H9","F7","Jolion","Dargo"],
  "BYD":        ["F3","F0","Han","Tang","Song","Seal"],
  "Porsche":    ["Cayenne","Macan","Panamera","911","Boxster","Cayman"],
  "Lexus":      ["RX","ES","IS","GX","LX","NX","LS","UX"],
  "Infiniti":   ["QX56","QX60","QX80","FX35","FX50","G35","G37","Q50","Q70"],
  "Acura":      ["MDX","RDX","TL","TSX","RL","ILX"],
  "Volvo":      ["S40","S60","S80","XC60","XC90","V40","V60","V70","XC40"],
  "Jeep":       ["Grand Cherokee","Wrangler","Cherokee","Compass","Renegade","Commander","Patriot"],
  "Land Rover": ["Discovery","Freelander","Range Rover","Defender","Discovery Sport","Range Rover Sport","Range Rover Evoque"],
  "Cadillac":   ["Escalade","SRX","CTS","ATS","CT6","XT5"],
  "Ssangyong":  ["Rexton","Actyon","Kyron","Tivoli","Musso","Korando"],
  "Isuzu":      ["D-Max","MU-X","Trooper","Rodeo","Elf"],
  "Diğər":      [],
};

const CAR_MAKES = Object.keys(CAR_DB);
const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({length: CURRENT_YEAR - 1970 + 1}, (_, i) => CURRENT_YEAR - i);


// ── QUERY PARSER (client-side) ──
const BRAND_MAP={"peugeot":"Peugeot","pejo":"Peugeot","lada":"Lada","vaz":"VAZ","toyota":"Toyota","hyundai":"Hyundai","bmw":"BMW","mercedes":"Mercedes","ford":"Ford","opel":"Opel","volkswagen":"Volkswagen","vw":"Volkswagen","kia":"KIA","honda":"Honda","nissan":"Nissan","chevrolet":"Chevrolet","пежо":"Peugeot","лада":"Lada/VAZ","ваз":"Lada/VAZ","тойота":"Toyota","хендай":"Hyundai","хундай":"Hyundai","бмв":"BMW","мерседес":"Mercedes","форд":"Ford","опель":"Opel","фольксваген":"Volkswagen","киа":"Kia","хонда":"Honda","ниссан":"Nissan","шевроле":"Chevrolet"};
const MODEL_MAP={"308":"308","207":"207","206":"206","2008":"2008","granta":"Granta","priora":"Priora","camry":"Camry","corolla":"Corolla","yaris":"Yaris","accent":"Accent","tucson":"Tucson","elantra":"Elantra","golf":"Golf","passat":"Passat","polo":"Polo","focus":"Focus","2107":"2107","2106":"2106","гранта":"Granta","приора":"Priora","камри":"Camry","королла":"Corolla","ярис":"Yaris","акцент":"Accent","туксон":"Tucson","элантра":"Elantra","гольф":"Golf","пассат":"Passat","поло":"Polo","фокус":"Focus"};
const PART_MAP={"radiator":"Radiator","radyator":"Radiator","alternator":"Alternator","generator":"Alternator","генератор":"Alternator","tormoz":"Tormoz bəndi","brake":"Tormoz bəndi","колодки":"Tormoz bəndi","yağ filteri":"Yağ filteri","oil filter":"Yağ filteri","amortizator":"Amortizator","shock":"Amortizator","амортизатор":"Amortizator","vaxt kəməri":"Vaxt kəməri","timing":"Vaxt kəməri","su pompası":"Su pompası","pompa":"Su pompası","starter":"Starter motor","mühərrik":"Digər","motor":"Digər","двигатель":"Digər","радиатор":"Radiator","колодк":"Tormoz bəndi","масляный фильтр":"Yağ filteri","фильтр масл":"Yağ filteri","ремень грм":"Vaxt kəməri","помпа":"Su pompası","водяной насос":"Su pompası","топливный насос":"Yanacaq pompası","бензонасос":"Yanacaq pompası","стартер":"Starter motor","компрессор кондиционера":"Kondisioner kompressoru","mator":"Digər","sükan":"Digər","transmissiya":"Digər","кпп":"Digər","şüşə":"Digər","bamper":"Digər","фара":"Digər","stoplar":"Digər"};

function parseQuery(raw){
  const q=raw.toLowerCase().trim(),tokens=q.split(/[\s,\-\/]+/);
  const p={brand:null,model:null,year:null,engine:null,partType:null};
  for(const a of Object.keys(PART_MAP).sort((a,b)=>b.length-a.length)){if(q.includes(a)){p.partType=PART_MAP[a];break;}}
  // Match brand from CAR_DB keys
  for(const make of CAR_MAKES){
    if(q.includes(make.toLowerCase())){p.brand=make;break;}
  }
  // Fallback to legacy BRAND_MAP
  if(!p.brand){for(const t of tokens){if(BRAND_MAP[t]){p.brand=BRAND_MAP[t];break;}}}
  // Match model from CAR_DB
  if(p.brand && CAR_DB[p.brand]){
    for(const model of CAR_DB[p.brand]){
      if(q.includes(model.toLowerCase())){p.model=model;break;}
    }
  }
  if(!p.model){for(const t of tokens){if(MODEL_MAP[t]){p.model=MODEL_MAP[t];break;}}}
  const yr=q.match(/\b(19[5-9]\d|20[0-2]\d)\b/);if(yr)p.year=parseInt(yr[1]);
  const eng=q.match(/\b(\d+\.\d+)\b/);if(eng)p.engine=eng[1];
  return p;
}


const box = document.querySelector('.ask'), inp = box.querySelector('.aq'), out = box.querySelector('dl');
const names = { partType: 'Деталь', brand: 'Марка', model: 'Модель', year: 'Год', engine: 'Двигатель' };
const show = () => {
  const p = parseQuery(inp.value);
  out.replaceChildren(...Object.entries(names).map(([k, n]) => {
    const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd');
    a.textContent = n; b.textContent = p[k] === 'Digər' ? 'другое' : p[k] || '—'; if (p[k]) d.className = 'ok';
    d.append(a, b); return d;
  }));
};
const bs = box.querySelectorAll('button');
bs.forEach(b => b.onclick = () => { inp.value = b.textContent.replace(/\u00a0/g, ' '); bs.forEach(x => x.setAttribute('aria-pressed', x === b)); show(); });
inp.oninput = () => { bs.forEach(x => x.setAttribute('aria-pressed', 'false')); show(); };
show();
})();
