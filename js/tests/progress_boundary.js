// test-progress-boundary: renderProgress fill-границы — unit-тесты (v12.23).
// P1-P5: science 0 / =cost / >cost / ALMOST_PCT-1 / все maxed.
// v12.17: фабрика из test_env.js (паттерн progress_throw.js).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ renderProgress, nextTarget, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function barState() {
    API.renderProgress();
    return {
        width: API.document.getElementById('progress-bar').style.width,
        pct: API.document.getElementById('progress-pct').textContent,
        color: API.document.getElementById('progress-pct').style.color
    };
}

// Состояние с единственным next: literacy lvl 0 (cost 1), yield/terr — maxed.
function baseState() {
    const s = API.DEFAULT();
    s.yieldLevel = 40;
    s.territoryLevel = 10;
    return s;
}

// P1: science 0 → width 0%, "0%"
API.setState({ ...baseState(), science: 0 });
let r = barState();
check('P1: science 0 → width 0%', r.width === '0%');
check('P1: science 0 → pct "0%"', r.pct === '0%');

// v12.113: «почти готово» (⚡/accent) убрано — cue действия = hint «готова к покупке».
// P2: science = cost → width 100%, "100%", dim
API.setState({ ...baseState(), science: 1 });
r = barState();
check('P2: science=cost → width 100%', r.width === '100%');
check('P2: science=cost → "100%" (без ⚡, v12.113)', r.pct === '100%');
check('P2: science=cost → color dim', r.color === API.CONFIG.UI.COLOR_DIM);

// P3: science > cost → width 100% (pct cap)
API.setState({ ...baseState(), science: 5 });
r = barState();
check('P3: science>cost → width 100% (cap)', r.width === '100%');
check('P3: science>cost → pct "100%"', r.pct === '100%');

// P4: fill = ALMOST_PCT − 1 (89) → без ⚡, dim
API.setState({ ...baseState(), science: 0.89 });
r = barState();
check('P4: fill=89 → без ⚡', !r.pct.includes('⚡'));
check('P4: fill=89 → "89%"', r.pct === '89%');
check('P4: fill=89 → color dim', r.color === API.CONFIG.UI.COLOR_DIM);

// v12.113: fill=90 — без ⚡ (almost убран), "90%", dim
API.setState({ ...baseState(), science: 0.9 });
r = barState();
check('P4b: fill=90 → "90%" (без ⚡, v12.113)', r.pct === '90%');

// P4c: fill дробный <1 (fmtFloor-путь, v12.105) — floor(0.4)=0, не round(0.4)
API.setState({ ...baseState(), science: 0.004 });
r = barState();
check('P4c: fill=0.4 → "0%" (fmtFloor, не round)', r.pct === '0%');

// P5: все maxed → bar 0%, "макс"
const m = baseState();
m.literacyLevel = 400;
API.setState(m);
r = barState();
check('P5: все maxed → width 0%', r.width === '0%');
check('P5: все maxed → "макс"', r.pct === 'макс');

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');
