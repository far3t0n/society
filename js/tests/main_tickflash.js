// test-main-tickflash: flashTickPanel/flashExternals — v12.16: фабрика из test_env.js.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['main.js'], '{ pulse, flashTickPanel, flashExternals, flashTickBar, tickFlash, invalidateMainDomCache }');
const localStorage = API.localStorage;
const __els = API.__els;
const document = API.document;
const invalidateMainDomCache = API.invalidateMainDomCache;


let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}

// v12.404 (optimize-main-dom-cache): Δ-id кэшируются в mainDomCache (getElementById вызывается каждый тик, но id статичны)
// flashTickPanel: pulse #tick-delta + 2× .td-row + 6 Δ-id (v12.200: из TD_ROWS, v12.404: через mainDomCache)
{ API.flashTickPanel();
  check('flashTickPanel: #tick-delta pulse tick-flash', __els['tick-delta'].added.includes('tick-flash'));
  check('flashTickPanel: .td-row ×2 pulse tick-pulse',
    __els['tick-delta'].querySelectorAll().every(r => r.added.includes('tick-pulse')));
  // v12.200 (refactor-tickflash-delta-ids): Δ-id из TD_ROWS — 6 узлов (tick + 5 resource)
  // v12.404: Δ-id теперь через getCachedMainEl (mainDomCache), не querySelector
  const ok6 = ['td-d-tick','td-d-net','td-d-people','td-d-produced','td-d-consumption','td-d-sci'].every(
    id => __els[id] && __els[id].added.includes('tick-pulse'));
  check('flashTickPanel: 6 Δ-узлов pulse tick-pulse (из TD_ROWS)', ok6); }

// flashExternals: pulse ×6 (tick/hex-home/people-d/balance + donut/eq-fill v12.132)
{ API.flashExternals();
  check('flashExternals: #tick pulse', __els['tick'].added.includes('tick-pulse'));
  check('flashExternals: #hex-home pulse', __els['hex-home'].added.includes('tick-pulse'));
  check('flashExternals: #people-d pulse', __els['people-d'].added.includes('tick-pulse'));
  check('flashExternals: #balance bl-flash', __els['balance'].added.includes('bl-flash'));
  // v12.132 (bug-donut-static-P0): donut/eq-fill — TARGETS расширены, но не покрыты
  check('flashExternals: #donut tick-pulse', __els['donut'].added.includes('tick-pulse'));
  check('flashExternals: #eq-fill eq-pulse-tick', __els['eq-fill'].added.includes('eq-pulse-tick')); }

// flashTickBar: pulse ×2 (tick-pulse + tick-sync)
{ API.flashTickBar();
  const b = API.document.querySelector('#tick-progress .tick-bar');
  check('flashTickBar: .tick-bar tick-pulse + tick-sync', b.added.includes('tick-pulse') && b.added.includes('tick-sync')); }

// tickFlash: оркестратор — #tick-panel + все подфункции
{ API.tickFlash();
  check('tickFlash: #tick-panel pulse tick-flash', __els['tick-panel'].added.includes('tick-flash'));
  check('tickFlash: externals (#tick) pulse ×2', __els['tick'].added.filter(c => c === 'tick-pulse').length === 2); }

// throw-пути
{ const realGE = document.getElementById;
  invalidateMainDomCache(); // v12.404: сброс кэша перед throw-тестами
  document.getElementById = () => null;
  check('throw: flashTickPanel нет #tick-delta → throw', threw(() => API.flashTickPanel(), 'нет #tick-delta'));
  invalidateMainDomCache();
  check('throw: flashExternals нет #tick → throw', threw(() => API.flashExternals(), 'нет #tick'));
  invalidateMainDomCache();
  check('throw: tickFlash нет #tick-panel → throw', threw(() => API.tickFlash(), 'нет #tick-panel'));
  document.getElementById = realGE;
  const realQS = document.querySelector;
  invalidateMainDomCache();
  document.querySelector = () => null;
  check('throw: flashTickBar нет .tick-bar → throw', threw(() => API.flashTickBar(), 'нет #tick-progress .tick-bar'));
  document.querySelector = realQS;
  check('throw: pulse null el → throw', threw(() => API.pulse(null, 'x'), 'нет el'));

// v12.14 (test-pulse-guard): pulse remove→reflow→add — прямой тест (acceptance 2)
{ const el = { _c: [], offsetWidth: 0,
    classList: { add(c){ el._c.push('add:'+c); }, remove(c){ el._c.push('remove:'+c); } } };
  API.pulse(el, 'tick-pulse');
  check('pulse: remove→reflow→add порядок', el._c[0] === 'remove:tick-pulse' && el._c[1] === 'add:tick-pulse' && el.offsetWidth === 0); }
  // v11.57 (test-main-flash-externals): audit flashExternals 4 throw-paths (bylo pokryto 1/4 — #tick)
  for (const missing of ['hex-home','people-d','balance','donut','eq-fill']) {
    invalidateMainDomCache(); // v12.404: сброс кэша перед каждым throw-тестом
    document.getElementById = (i) => (i === missing ? null : realGE(i));
    check('throw: flashExternals нет #' + missing + ' → throw', threw(() => API.flashExternals(), 'нет #' + missing));
  }
  document.getElementById = realGE; }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');