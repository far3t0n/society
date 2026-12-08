// v12.359 (test-corepeople-peoplefrac-boundary): renderCorePeople() (js/core.js:27)
// дробный people — 0 прямых unit-тестов контракта v12.92 (bug-donut-static:
// #people = fmtTick — дробный people видно). Существовавшие тесты: people целые
// (core_render T2: 123, core_render_boundary P1/P1b: 0/50, updateui_render: 100).
// Дробные people покрыты в donut_math/computefood/growthpertick — НЕ в renderCorePeople.
// F1-F15: #people fmtTick 2dp, #labor-days p×eff дробный, Δ дробный pos/neg,
// EPS-порог, idempotent, purity, integracja updateUI.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, updateUI, setLastTick: lt => { lastTick = lt; }, renderCorePeople, invalidateCoreEls, fmtTick, fmtSigned, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG }');
const els = API.__els;
const EPS = API.CONFIG().UI.EPSILON;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function resetCache() { API.invalidateCoreEls(); }

// F1: people=100.5 → #people "100.50" (fmtTick 2dp)
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 100.5, literacyLevel: 0 });
  API.renderCorePeople(false, { people: 0, sci: 0 });
  check('F1: people=100.5 → #people "100.50" (fmtTick 2dp)', String(els['people'].textContent) === '100.50'); }

// F2: people=0.4 → "0.40" (0.4 > EPSILON → toFixed(2), НЕ "0")
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 0.4 });
  API.renderCorePeople(false, { people: 0, sci: 0 });
  check('F2: people=0.4 → #people "0.40" (>EPS, fmtTick)', String(els['people'].textContent) === '0.40'); }

// F3: people=0.25 → "0.25"
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 0.25 });
  API.renderCorePeople(false, { people: 0, sci: 0 });
  check('F3: people=0.25 → #people "0.25" (2dp)', String(els['people'].textContent) === '0.25'); }

// F4: people=119.5 → "119.50" (cap-wall дробный, паттерн v12.92)
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 119.5 });
  API.renderCorePeople(false, { people: 0, sci: 0 });
  check('F4: people=119.5 → #people "119.50" (cap-wall дробный)', String(els['people'].textContent) === '119.50'); }

// F5: labor-days дробный: p=100.5, lit=2 (eff=1.02) → "102.51" (p×eff)
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 100.5, literacyLevel: 2 });
  API.renderCorePeople(false, { people: 0, sci: 0 });
  check('F5: labor-days 100.5×1.02 → "102.51" (p×eff дробный)', String(els['labor-days'].textContent) === API.fmtTick(100.5 * (1 + 2 * API.CONFIG().LIT.STEP))); }

// F6: labor-days дробный p=50.5, lit=0 (eff=1.00) → "50.50"
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 50.5, literacyLevel: 0 });
  API.renderCorePeople(false, { people: 0, sci: 0 });
  check('F6: labor-days 50.5×1.00 → "50.50"', String(els['labor-days'].textContent) === '50.50'); }

// F7: Δ дробный pos: d.people=2.5 → "+2.50" (fmtSigned→fmtTick 2dp, pos-бейдж)
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 100 });
  API.renderCorePeople(false, { people: 2.5, sci: 0 });
  check('F7: d.people=2.5 → #people-d "+2.50" pos', els['people-d'].textContent === '+2.50' && els['people-d'].className === 'st-delta pos'); }

// F8: Δ дробный neg: d.people=-0.5 → "-0.50" (neg-бейдж)
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 100 });
  API.renderCorePeople(false, { people: -0.5, sci: 0 });
  check('F8: d.people=-0.5 → #people-d "-0.50" neg', els['people-d'].textContent === '-0.50' && els['people-d'].className === 'st-delta neg'); }

// F9: Δ < EPS: d.people=1e-9 → "—" zero-бейдж (строгий > EPSILON)
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 100 });
  API.renderCorePeople(false, { people: 1e-9, sci: 0 });
  check('F9: d.people=1e-9 (<EPS) → "—" zero-бейдж', els['people-d'].textContent === '—' && els['people-d'].className === 'st-delta zero'); }

// F10: idempotent ×2 — два вызова с тем же state → #people стабилен
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 100.5 });
  API.renderCorePeople(false, { people: 0, sci: 0 });
  const t1 = String(els['people'].textContent);
  API.renderCorePeople(false, { people: 0, sci: 0 });
  check('F10: idempotent ×2 → #people стабилен', String(els['people'].textContent) === t1 && t1 === '100.50'); }

// F11: purity — renderCorePeople не мутирует state.people
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 100.5 });
  const before = API.state().people;
  API.renderCorePeople(false, { people: 1, sci: 0 });
  check('F11: purity — state.people не мутирован', API.state().people === before); }

// F12: дробный people + дробный d комбо: p=100.5, d=1.5 → "+1.50"
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 100.5 });
  API.renderCorePeople(false, { people: 1.5, sci: 0 });
  check('F12: p=100.5 + d=1.5 → #people-d "+1.50"', els['people-d'].textContent === '+1.50'); }

// F13: people=0.99 → "0.99" (граница <1, fmtTick 2dp)
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 0.99 });
  API.renderCorePeople(false, { people: 0, sci: 0 });
  check('F13: people=0.99 → #people "0.99"', String(els['people'].textContent) === '0.99'); }

// F14: people=1000.5 → "1000.50" (большие дробные)
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 1000.5 });
  API.renderCorePeople(false, { people: 0, sci: 0 });
  check('F14: people=1000.5 → #people "1000.50"', String(els['people'].textContent) === '1000.50'); }

// F15: integracja — updateUI при people=100.5 → #people "100.50" (сквозной pipeline)
{ resetCache();
  API.setState({ ...API.DEFAULT(), people: 100.5, literacyLevel: 0 });
  API.setLastTick({ science: 0, people: 100.5, net: 0, produced: 100.5, consumption: 100.5, tick: 0 });
  API.updateUI();
  check('F15: updateUI people=100.5 → #people "100.50" (pipeline)', String(els['people'].textContent) === '100.50'); }

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');
