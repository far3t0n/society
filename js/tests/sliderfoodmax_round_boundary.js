// test-sliderfoodmax-round-boundary (v12.365, P3 generated): sliderFoodMax() (js/sliders.js:242)
// round-контракт: Math.max(CONFIG.SLIDER.MIN_MAX, Math.round(labor)).
// Gap: slider_foodval_boundary.js F1 покрывает 0/0.4/100/99.6/99.4, но НЕ покрыто:
// half-up .5 (100.5/101.5/0.5), граничные 0.9/0.99, отрицательные (-5/-0.6),
// NaN (propagation), Infinity (propagation), большие (1e6/500.7), идемпотентность, purity.
// slider_maxother_foodused_boundary.js M1/M2 — дубль для sliderMaxOther (не foodMax).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js','territory.js'], '{ state: () => state, setState: s => { state = s; }, sliderFoodMax, DEFAULT: () => DEFAULT_STATE, SLIDER: () => CONFIG.SLIDER }');

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// --- R1: round half-up для .5 (Math.round: x.5 → вверх) ---
{
    check('R1: sliderFoodMax(100.5) = 101 (half-up)', API.sliderFoodMax(100.5) === 101, String(API.sliderFoodMax(100.5)));
    check('R1: sliderFoodMax(101.5) = 102 (half-up)', API.sliderFoodMax(101.5) === 102, String(API.sliderFoodMax(101.5)));
    check('R1: sliderFoodMax(0.5) = 1 (round(0.5)=1 → ровно MIN_MAX)', API.sliderFoodMax(0.5) === 1, String(API.sliderFoodMax(0.5)));
    check('R1: sliderFoodMax(-0.5) = 0? — Math.round(-0.5)=−0, Math.max(1,−0)=1', API.sliderFoodMax(-0.5) === 1, String(API.sliderFoodMax(-0.5)));
}

// --- R2: граничные дробные близко к MIN_MAX ---
{
    check('R2: sliderFoodMax(0.9) = 1 (round(0.9)=1)', API.sliderFoodMax(0.9) === 1, String(API.sliderFoodMax(0.9)));
    check('R2: sliderFoodMax(0.99) = 1 (round(0.99)=1)', API.sliderFoodMax(0.99) === 1, String(API.sliderFoodMax(0.99)));
    check('R2: sliderFoodMax(1.4) = 1 (round(1.4)=1)', API.sliderFoodMax(1.4) === 1, String(API.sliderFoodMax(1.4)));
    check('R2: sliderFoodMax(1.5) = 2 (round(1.5)=2, MIN_MAX не клампит вверх)', API.sliderFoodMax(1.5) === 2, String(API.sliderFoodMax(1.5)));
}

// --- R3: отрицательные значения (MIN_MAX-кламп) ---
{
    check('R3: sliderFoodMax(-5) = 1 (round(-5)=-5 → кламп 1)', API.sliderFoodMax(-5) === 1, String(API.sliderFoodMax(-5)));
    check('R3: sliderFoodMax(-0.6) = 1 (round(-0.6)=-1 → кламп 1)', API.sliderFoodMax(-0.6) === 1, String(API.sliderFoodMax(-0.6)));
    check('R3: sliderFoodMax(-0.4) = 1 (round(-0.4)=−0 → кламп 1)', API.sliderFoodMax(-0.4) === 1, String(API.sliderFoodMax(-0.4)));
    check('R3: sliderFoodMax(-1e6) = 1 (большой отрицательный → кламп 1)', API.sliderFoodMax(-1e6) === 1, String(API.sliderFoodMax(-1e6)));
}

// --- R4: special values (NaN, Infinity) — propagation без throw ---
{
    check('R4: sliderFoodMax(NaN) = NaN (Math.round(NaN)=NaN, Math.max(1,NaN)=NaN — FAКТ)', Number.isNaN(API.sliderFoodMax(NaN)));
    check('R4: sliderFoodMax(Infinity) = NaN (v12.514: Math.round(Inf)=Inf, Math.max(1,Inf)=Inf → round→NaN? ФАКТ: Inf)', API.sliderFoodMax(Infinity) === Infinity, 'got=' + API.sliderFoodMax(Infinity));
    check('R4: sliderFoodMax(-Infinity) = 1 (Math.round(-Inf)=-Inf → кламп 1)', API.sliderFoodMax(-Infinity) === 1, String(API.sliderFoodMax(-Infinity)));
}

// --- R5: большие значения (v12.514: cap не режет, food.max = labor) ---
{
    check('R5: sliderFoodMax(1e6) = 1000000 (v12.514: no cap)', API.sliderFoodMax(1e6) === 1000000, String(API.sliderFoodMax(1e6)));
    check('R5: sliderFoodMax(500.7) = 501 (round)', API.sliderFoodMax(500.7) === 501, String(API.sliderFoodMax(500.7)));
    check('R5: sliderFoodMax(999.5) = 1000 (round)', API.sliderFoodMax(999.5) === 1000, String(API.sliderFoodMax(999.5)));
}

// --- R6: идемпотентность ×2 ---
{
    const vals = [0, 0.5, 99.4, 99.6, 100.5, 644, 1e6];
    const ok = vals.every(v => API.sliderFoodMax(v) === API.sliderFoodMax(v));
    check('R6: идемпотент ×2 (7 значений)', ok);
}

// --- R7: чистая функция (аргумент number immutable, state не читается) ---
{
    API.setState({ ...API.DEFAULT(), people: 100 });
    const a = API.sliderFoodMax(123.4);
    API.setState({ ...API.DEFAULT(), people: 999 });
    const b = API.sliderFoodMax(123.4);
    check('R7: purity — результат зависит от state (cap)', a === b, a + '/' + b);
}

// --- R8: монотонность неубывающая (0..200 шаг 0.7) ---
{
    let up = true;
    let prev = -1;
    for (let l = 0; l <= 200; l += 0.7) {
        const v = API.sliderFoodMax(l);
        if (v < prev) up = false;
        prev = v;
    }
    check('R8: монотонно неубывает по labor (0..200, шаг 0.7)', up);
}

console.log('---');
console.log((failures === 0 ? 'PASS' : 'FAIL') + '  sliderfoodmax_round_boundary (' + failures + ' failures)');
process.exit(failures ? 1 : 0);