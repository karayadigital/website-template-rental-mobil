// Ilustrasi mobil tampak samping (SVG). Skala seragam: 110 satuan = 1 meter,
// jadi ukuran antar mobil sebanding. y = 0 adalah permukaan jalan.
const BENTUK = {
  brio: {
    L: 418, r: 32, roda: [78, 343],
    bodi: 'M8,-34C0,-52 2,-74 10,-86C24,-100 62,-108 100,-113C128,-136 148,-152 172,-158C226,-168 296,-166 350,-156C372,-150 384,-128 396,-108C410,-98 416,-74 412,-34Z',
    kaca: 'M118,-112C140,-132 156,-144 178,-149C226,-156 286,-156 334,-149C350,-142 360,-126 366,-112Z',
    tiang: [214, 310], pintu: [122, 218, 314], garis: 'M20,-88C130,-98 280,-100 402,-98',
    lampu: 'M12,-86C26,-97 46,-102 66,-104C60,-92 38,-82 11,-78Z', ekor: 'M380,-112L396,-108C408,-98 412,-88 412,-76L394,-80Z',
  },
  avanza: {
    L: 484, r: 33, roda: [88, 390],
    bodi: 'M8,-34C0,-54 2,-80 10,-94C28,-108 72,-116 112,-121C140,-146 164,-166 190,-174C256,-184 366,-184 436,-176C456,-170 464,-146 470,-122C480,-106 482,-70 477,-34Z',
    kaca: 'M132,-120C154,-140 174,-158 196,-164C262,-173 360,-173 426,-166C440,-158 446,-138 450,-120Z',
    tiang: [230, 326, 398], pintu: [136, 234, 332], garis: 'M20,-92C150,-104 320,-106 474,-104',
    lampu: 'M11,-94C28,-106 54,-112 82,-114C70,-102 40,-92 9,-88Z', ekor: 'M452,-128L470,-122C478,-108 480,-96 480,-82L462,-88Z',
  },
  xpander: {
    L: 505, r: 36, roda: [92, 397],
    bodi: 'M8,-38C0,-58 2,-90 10,-106C32,-118 78,-122 120,-127C148,-152 172,-172 200,-180C270,-190 380,-190 448,-180C468,-172 480,-150 488,-126C502,-110 504,-74 498,-38Z',
    kaca: 'M140,-126C162,-146 182,-162 206,-169C276,-179 372,-178 436,-170C452,-160 460,-144 464,-130Z',
    tiang: [240, 338, 412], pintu: [144, 244, 344], garis: 'M16,-98C150,-108 330,-110 496,-112', rel: 'M214,-186C290,-195 370,-194 436,-186',
    lampu: 'M10,-104L70,-114L64,-109L10,-98ZM12,-84L38,-86L34,-64L10,-62Z', ekor: 'M456,-130L488,-126C496,-118 500,-106 500,-94L486,-98L482,-114L456,-118Z',
  },
  innova: {
    L: 520, r: 36, roda: [95, 397],
    bodi: 'M8,-36C0,-56 2,-90 12,-104C36,-118 82,-124 122,-129C150,-156 176,-178 206,-186C276,-196 394,-196 466,-187C486,-180 494,-156 500,-130C516,-112 518,-74 513,-36Z',
    kaca: 'M142,-128C166,-150 188,-168 212,-175C280,-184 388,-184 454,-177C470,-168 476,-148 480,-130Z',
    tiang: [250, 350, 424], pintu: [146, 254, 356], garis: 'M20,-100C150,-112 340,-114 508,-112',
    lampu: 'M12,-104C32,-116 60,-121 90,-123C76,-110 42,-100 9,-96Z', ekor: 'M466,-136L500,-130C510,-118 514,-108 514,-96L496,-102L490,-118L466,-122Z',
  },
  fortuner: {
    L: 528, r: 42, roda: [102, 404],
    bodi: 'M10,-50C2,-68 4,-104 14,-118C40,-130 92,-134 142,-138C168,-164 192,-184 222,-192C290,-202 396,-201 462,-190C484,-182 498,-160 506,-138C520,-124 522,-84 516,-50Z',
    kaca: 'M162,-137C184,-158 204,-174 228,-181C294,-190 380,-189 440,-181C466,-172 478,-158 484,-144L410,-137Z',
    tiang: [262, 358, 420], pintu: [166, 266, 362], garis: 'M18,-112C160,-122 340,-124 514,-122', rel: 'M236,-198C310,-207 390,-206 452,-196',
    lampu: 'M14,-117C36,-128 62,-131 94,-132C78,-122 46,-114 11,-110Z', ekor: 'M470,-138L506,-138C514,-130 518,-120 518,-110L472,-124Z', pijakan: 1,
  },
  hiace: {
    L: 592, r: 35, roda: [122, 464],
    bodi: 'M8,-34C0,-56 2,-90 10,-110C22,-128 44,-136 60,-142C82,-180 104,-218 130,-236C146,-246 180,-249 220,-250L548,-248C572,-246 580,-232 582,-206C588,-150 590,-90 584,-34Z',
    kaca: 'M80,-140C98,-170 114,-196 134,-212L196,-214L196,-140ZM208,-214H316V-142H208ZM328,-214H436V-142H328ZM448,-214H556C562,-214 564,-210 564,-204V-142H448Z',
    tiang: [], pintu: [84, 202, 322], garis: 'M14,-104C200,-112 400,-112 586,-112', rel2: 'M322,-120H560',
    lampu: 'M10,-110C20,-124 40,-132 56,-136C54,-118 36,-102 9,-94Z', ekor: 'M574,-146H586C588,-124 588,-108 587,-92H574Z',
  },
};

let nomorGambar = 0;
function gambarMobil(m) {
  const b = BENTUK[m.gambar] || BENTUK[m.kursi <= 5 ? 'brio' : m.kursi <= 8 ? 'avanza' : 'hiace'], id = 'g' + (++nomorGambar), sill = b.pijakan ? -50 : -34;
  const roda = b.roda.map(x => `<circle cx="${x}" cy="${-b.r}" r="${b.r + 7}" fill="#111317"/>
    <g transform="translate(${x} ${-b.r})"><circle r="${b.r}" fill="#1d1f24"/><circle r="${b.r - 9}" fill="#c9ced4"/><circle r="${b.r - 12}" fill="#4b5058"/>
    <g class="velg">${[0, 72, 144, 216, 288].map(a => `<path d="M-4,0L-6,${-(b.r - 10)}H6L4,0Z" fill="#dfe3e7" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="#aab0b8"/></g></g>`).join('');
  return `<svg viewBox="0 -262 ${b.L} 268" style="--l:${b.L}" aria-hidden="true">
  <defs><clipPath id="${id}"><path d="${b.bodi}"/></clipPath><clipPath id="${id}k"><path d="${b.kaca}"/></clipPath>
  <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-opacity=".04"/><stop offset="1" stop-opacity=".38"/></linearGradient></defs>
  <ellipse cx="${b.L / 2}" cy="-1" rx="${b.L / 2 - 4}" ry="7" fill="#000" opacity=".45"/>
  <path d="M13,${sill - 6}H${b.L - 13}L${b.L - 24},${sill + 15}H26Z" fill="#23262b"/>
  <path d="M${b.roda[0]},-18H${b.roda[1]}V${sill - 8}H${b.roda[0]}Z" fill="#111317"/>
  ${b.rel ? `<path d="${b.rel}" fill="none" stroke="#3b3f46" stroke-width="5" stroke-linecap="round"/>` : ''}
  <path d="${b.bodi}" fill="${m.cat || '#c9ced4'}"/><path d="${b.bodi}" fill="url(#${id}s)"/>
  <g clip-path="url(#${id})"><path d="M0,${sill + 14}H${b.L}V0H0Z" fill="#23262b"/>
  <path d="${b.garis}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2.5"/><path d="${b.garis}" transform="translate(0 3)" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
  <path d="${b.pintu.map(x => `M${x},-140V${sill + 4}`).join('')}" stroke="#000" stroke-opacity=".3" stroke-width="2"/>
  <path d="${b.pintu.slice(1).map(x => `M${x - 26},-98h16`).join('')}" stroke="#000" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>
  ${b.rel2 ? `<path d="${b.rel2}" stroke="#000" stroke-opacity=".35" stroke-width="3"/>` : ''}
  <path d="${b.lampu}" fill="#eef6fb" stroke="#2a2d33" stroke-width="2"/><path d="${b.ekor}" fill="#c4121f" stroke="#5d0a10" stroke-width="1.5"/></g>
  <path d="${b.kaca}" fill="#1b2733"/><g clip-path="url(#${id}k)"><path d="M${b.L * .36},-262h70l-90,150h-70ZM${b.L * .72},-262h34l-90,150h-34Z" fill="#fff" opacity=".13"/>
  <path d="${b.tiang.map(x => `M${x},-262V-100`).join('')}" stroke="#0c1117" stroke-width="9"/></g>
  <path d="M${b.pintu[0] + 14},${b.gambar === 'hiace' ? -150 : -122}q-18,-16 2,-18h16v18Z" fill="${m.cat || '#c9ced4'}" stroke="#000" stroke-opacity=".35" stroke-width="1.5"/>
  ${roda}</svg>`;
}
