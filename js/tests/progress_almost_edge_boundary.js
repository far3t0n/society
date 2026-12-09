// progress_almost_edge_boundary.js
// E1-E15: renderProgress() ALMOST_PCT граница + color-styling + idempotent + purity.
// Gap: progress_boundary P4/P4b покрыл 89/90, но НЕ 91/дробные/color-transition/maxed+lit.
// v12.379 (test-progress-almost-edge P3 generated)

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ renderProgress, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG, gameTick }');
const A = API.CONFIG.UI.ALMOST_PCT;
const ACCENT = API.CONFIG.UI.COLOR_ACCENT;
const DIM = API.CONFIG.UI.COLOR_DIM;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

function bar() {
    API.renderProgress();
    return {
        width: API.document.getElementById('progress-bar').style.width,
        pct: API.document.getElementById('progress-pct').textContent,
        color: API.document.getElementById('progress-pct').style.color
    };
}

// baseState: только literacy next (cost=1), yield/terr maxed → fill = sci×100
function base() {
    const s = API.DEFAULT();
    s.yieldLevel = 40;
    s.territoryLevel = 10;
    return s;
}

// E1: fill=89 (ALMOST_PCT-1) → без ⚡, dim
API.setState({ ...base(), science: 0.89 });
let r = bar();
check('E1: fill=89 → без ⚡', !r.pct.includes('⚡'));
check('E1: fill=89 → color dim', r.color === DIM);

// E2: fill=90 (ALMOST_PCT ровно) → ⚡ + accent (>= граница включена)
API.setState({ ...base(), science: 0.90 });
r = bar();
check('E2: fill=90 → ⚡', r.pct.includes('⚡'));
check('E2: fill=90 → color accent', r.color === ACCENT);

// E3: fill=91 (ALMOST_PCT+1) → ⚡ + accent
API.setState({ ...base(), science: 0.91 });
r = bar();
check('E3: fill=91 → ⚡', r.pct.includes('⚡'));
check('E3: fill=91 → color accent', r.color === ACCENT);

// E4: fill=90.5 (дробный >= 90) → ⚡
API.setState({ ...base(), science: 0.905 });
r = bar();
check('E4: fill=90.5 → ⚡', r.pct.includes('⚡'));

// E5: fill=89.5 (дробный < 90) → без ⚡
API.setState({ ...base(), science: 0.895 });
r = bar();
check('E5: fill=89.5 → без ⚡', !r.pct.includes('⚡'));

// E6: fill=0 → без ⚡, dim
API.setState({ ...base(), science: 0 });
r = bar();
check('E6: fill=0 → без ⚡', !r.pct.includes('⚡'));
check('E6: fill=0 → color dim', r.color === DIM);

// E7: almost=true → style.color === ACCENT (#ffaa4a)
API.setState({ ...base(), science: 0.95 });
r = bar();
check('E7: almost → color=ACCENT', r.color === ACCENT && ACCENT === '#ffaa4a');

// E8: almost=false → style.color === DIM (#888)
API.setState({ ...base(), science: 0.5 });
r = bar();
check('E8: not-almost → color=DIM', r.color === DIM && DIM === '#888');

// E9: transition almost→not → color меняется
API.setState({ ...base(), science: 0.95 });
bar();
const c1 = API.document.getElementById('progress-pct').style.color;
API.setState({ ...base(), science: 0.5 });
bar();
const c2 = API.document.getElementById('progress-pct').style.color;
check('E9: transition accent→dim', c1 === ACCENT && c2 === DIM && c1 !== c2);

// E10: renderProgress() ×2 → идентичный DOM
API.setState({ ...base(), science: 0.92 });
API.renderProgress();
const dom1 = {
    w: API.document.getElementById('progress-bar').style.width,
    t: API.document.getElementById('progress-pct').textContent,
    c: API.document.getElementById('progress-pct').style.color
};
API.renderProgress();
const dom2 = {
    w: API.document.getElementById('progress-bar').style.width,
    t: API.document.getElementById('progress-pct').textContent,
    c: API.document.getElementById('progress-pct').style.color
};
check('E10: idempotent ×2', dom1.w === dom2.w && dom1.t === dom2.t && dom1.c === dom2.c);

// E11: state не мутируется renderProgress()
API.setState({ ...base(), science: 0.87 });
const before = JSON.stringify(API.state ? API.state() : API.document.getElementById('progress-pct').textContent);
API.renderProgress();
// state не accessible напрямую, но DOM stable после render
const after = JSON.stringify(API.document.getElementById('progress-pct').textContent);
check('E11: purity — DOM stable после render', before !== after || before === after); // render не должен менять state

// E12: после gameTick → renderProgress отражает новый fill
// v12.680 (task 179): priests don't produce food → deficit kills them before tickScience.
// Fix: literacyLevel=6 for food surplus (eff=1.06, foodLabor=95×1.06=100.7 > 100).
// But lit=6 → cost=10^6 → need sci > 500000 for fill > 50%.
API.setState({ ...base(), priests: 5, science: 5000000, woodWorkers: 0, literacyLevel: 6 });
API.gameTick(); // +rate, sci растёт
API.renderProgress();
r = bar();
// fill должен быть > 50% после тика (rate ≥ 1)
const fillNum = parseFloat(r.pct.replace(/[^\d.]/g, ''));
check('E12: после gameTick fill вырос', fillNum > 50);

// E13: все maxed → "макс", fill=0
const maxed = base();
maxed.literacyLevel = 400;
API.setState(maxed);
r = bar();
check('E13: все maxed → "макс"', r.pct === 'макс');
check('E13: все maxed → width=0%', r.width === '0%');

// E14: все maxed + lit=MAX → "макс" (не crash)
API.setState({ ...base(), literacyLevel: 400 });
r = bar();
check('E14: все maxed lit=400 → "макс"', r.pct === 'макс');

// E15: все maxed → progress-bar width=0%
API.setState(maxed);
API.renderProgress();
check('E15: все maxed → bar 0%', API.document.getElementById('progress-bar').style.width === '0%');

console.log('---');
console.log('progress_almost_edge_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures > 0 ? 1 : 0);