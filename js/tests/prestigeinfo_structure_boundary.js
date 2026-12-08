// v12.350 (test-prestige-info-boundary): prestigeInfo() — 0 прямых unit-тестов структуры.
// Gap: prestigeInfo() (js/prestige.js:63) возвращает объект {n, canPrestige, currentMult, nextMult, capped},
// но в тестах проверяются только конкретные значения (T4 prestige_boundary.js), не структура объекта.
// Факты (код не тронут):
// 1. prestigeInfo() → объект с 5 полями: n, canPrestige, currentMult, nextMult, capped.
// 2. n = prestigeN(state.runSci) — floor(runSci/DIV).
// 3. canPrestige = n >= 1 (boolean).
// 4. currentMult = prestigeMult() = 1 + state.prestige × STEP.
// 5. nextMult = 1 + clampPrestige(prestige + n) × STEP (clamped к CAP).
// 6. capped = (state.prestige + n) > CONFIG.PRESTIGE.CAP.
// 7. Функция ЧИСТАЯ — state не мутируется.
// 8. Idempotent ×2 — два вызова подряд → идентичный результат.
// Файл: js/tests/prestigeinfo_structure_boundary.js
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, prestigeInfo, prestigeN, prestigeMult, clampPrestige, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON }');
const C = API.CONFIG();
const CAP = C.PRESTIGE.CAP;
const DIV = C.PRESTIGE.SCIENCE_DIV;
const STEP = C.PRESTIGE.MULT_STEP;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// S1: структура возвращаемого объекта — typeof object, ровно 5 ключей
{
    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: DIV * 2 });
    const info = API.prestigeInfo();
    check('S1a: prestigeInfo() → typeof object', typeof info === 'object' && info !== null);
    check('S1b: содержит ключ n', 'n' in info);
    check('S1c: содержит ключ canPrestige', 'canPrestige' in info);
    check('S1d: содержит ключ currentMult', 'currentMult' in info);
    check('S1e: содержит ключ nextMult', 'nextMult' in info);
    check('S1f: содержит ключ capped', 'capped' in info);
    check('S1g: ровно 5 ключей (нет лишних)', Object.keys(info).length === 5);
}

// S2: типы полей — n number, canPrestige boolean, currentMult/nextMult number, capped boolean
{
    API.setState({ ...API.DEFAULT(), prestige: 5, runSci: DIV * 3 });
    const info = API.prestigeInfo();
    check('S2a: n typeof number', typeof info.n === 'number');
    check('S2b: canPrestige typeof boolean', typeof info.canPrestige === 'boolean');
    check('S2c: currentMult typeof number', typeof info.currentMult === 'number');
    check('S2d: nextMult typeof number', typeof info.nextMult === 'number');
    check('S2e: capped typeof boolean', typeof info.capped === 'boolean');
}

// S3: n = prestigeN(runSci) — идентичность
{
    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: DIV * 7 });
    const info = API.prestigeInfo();
    const n_expected = API.prestigeN(DIV * 7);
    check('S3: n === prestigeN(runSci)', info.n === n_expected);
}

// S4: canPrestige = (n >= 1) — граница n=0, n=1
{
    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: DIV - 1 });
    let info = API.prestigeInfo();
    check('S4a: n=0 → canPrestige false', info.canPrestige === false && info.n === 0);

    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: DIV });
    info = API.prestigeInfo();
    check('S4b: n=1 → canPrestige true', info.canPrestige === true && info.n === 1);

    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: DIV * 10 });
    info = API.prestigeInfo();
    check('S4c: n=10 → canPrestige true', info.canPrestige === true && info.n === 10);
}

// S5: currentMult = prestigeMult() — идентичность
{
    API.setState({ ...API.DEFAULT(), prestige: 8, runSci: DIV * 2 });
    const info = API.prestigeInfo();
    const mult_expected = API.prestigeMult();
    check('S5: currentMult === prestigeMult()', info.currentMult === mult_expected);
    check('S5b: currentMult = 1 + 8×0.25 = 3', Math.abs(info.currentMult - 3) < API.EPS());
}

// S6: nextMult = 1 + clampPrestige(prestige+n) × STEP — формула
{
    // Case 1: prestige=5, n=3, total=8 < CAP → nextMult = 1 + 8×0.25 = 3
    API.setState({ ...API.DEFAULT(), prestige: 5, runSci: DIV * 3 });
    let info = API.prestigeInfo();
    let expected_total = 5 + 3;
    let expected_next = 1 + API.clampPrestige(expected_total) * STEP;
    check('S6a: prestige=5, n=3 → nextMult = 1 + clamp(8)×0.25', Math.abs(info.nextMult - expected_next) < API.EPS());

    // Case 2: prestige=CAP, n=5, total=CAP+5 > CAP → clamped → nextMult = 1 + CAP×STEP
    API.setState({ ...API.DEFAULT(), prestige: CAP, runSci: DIV * 5 });
    info = API.prestigeInfo();
    expected_total = CAP + 5;
    expected_next = 1 + API.clampPrestige(expected_total) * STEP;
    check('S6b: prestige=CAP, n=5 → nextMult = 1 + clamp(CAP+5)×0.25', Math.abs(info.nextMult - expected_next) < API.EPS());
}

// S7: capped = (prestige + n) > CAP — граница total=CAP, total=CAP+1
{
    // total=CAP → capped=false (строгий >)
    API.setState({ ...API.DEFAULT(), prestige: CAP, runSci: 0 });
    let info = API.prestigeInfo();
    check('S7a: total=CAP → capped false', info.capped === false);

    // total=CAP+1 → capped=true
    API.setState({ ...API.DEFAULT(), prestige: CAP, runSci: DIV });
    info = API.prestigeInfo();
    check('S7b: total=CAP+1 → capped true', info.capped === true);

    // total=CAP-1 → capped=false
    API.setState({ ...API.DEFAULT(), prestige: CAP - 1, runSci: DIV });
    info = API.prestigeInfo();
    check('S7c: total=CAP-1 → capped false', info.capped === false);
}

// S8: idempotent ×2 — два вызова подряд → идентичный результат
{
    API.setState({ ...API.DEFAULT(), prestige: 6, runSci: DIV * 4 });
    const info1 = API.prestigeInfo();
    const info2 = API.prestigeInfo();
    check('S8a: idempotent n', info1.n === info2.n);
    check('S8b: idempotent canPrestige', info1.canPrestige === info2.canPrestige);
    check('S8c: idempotent currentMult', info1.currentMult === info2.currentMult);
    check('S8d: idempotent nextMult', info1.nextMult === info2.nextMult);
    check('S8e: idempotent capped', info1.capped === info2.capped);
    check('S8f: idempotent → новый объект (не reference equality)', info1 !== info2);
}

// S9: чистая функция — state не мутируется
{
    API.setState({ ...API.DEFAULT(), prestige: 4, runSci: DIV * 2 });
    const state_before = JSON.stringify(API.state());
    API.prestigeInfo();
    const state_after = JSON.stringify(API.state());
    check('S9: prestigeInfo() — state не мутируется (1:1)', state_before === state_after);
}

// S10: monotonicity — prestige↑ → currentMult↑ (фикс runSci)
{
    let prev_mult = null;
    let monotonic = true;
    for (let p = 0; p <= 10; p += 2) {
        API.setState({ ...API.DEFAULT(), prestige: p, runSci: DIV * 5 });
        const info = API.prestigeInfo();
        if (prev_mult !== null && info.currentMult < prev_mult) {
            monotonic = false;
            break;
        }
        prev_mult = info.currentMult;
    }
    check('S10: monotonicity — prestige 0→10, currentMult растёт', monotonic);
}

// S11: monotonicity — runSci↑ → n↑, nextMult↑ (фикс prestige)
{
    API.setState({ ...API.DEFAULT(), prestige: 3, runSci: DIV });
    let info = API.prestigeInfo();
    let prev_n = info.n, prev_next = info.nextMult;
    let monotonic = true;

    for (let sci = DIV * 2; sci <= DIV * 10; sci += DIV) {
        API.setState({ ...API.DEFAULT(), prestige: 3, runSci: sci });
        info = API.prestigeInfo();
        if (info.n < prev_n || info.nextMult < prev_next) {
            monotonic = false;
            break;
        }
        prev_n = info.n;
        prev_next = info.nextMult;
    }
    check('S11: monotonicity — runSci↑ → n↑, nextMult↑', monotonic);
}

// S12: интеграция с prestigeN/prestigeMult/clampPrestige — формулы
{
    API.setState({ ...API.DEFAULT(), prestige: 7, runSci: DIV * 4 });
    const info = API.prestigeInfo();
    const n = API.prestigeN(DIV * 4);
    const current = API.prestigeMult();
    const total = 7 + n;
    const clamped = API.clampPrestige(total);
    const next = 1 + clamped * STEP;
    const capped = total > CAP;

    check('S12a: n === prestigeN(runSci)', info.n === n);
    check('S12b: currentMult === prestigeMult()', info.currentMult === current);
    check('S12c: nextMult === 1 + clampPrestige(prestige+n)×STEP', Math.abs(info.nextMult - next) < API.EPS());
    check('S12d: capped === (prestige+n) > CAP', info.capped === capped);
}

// S13: граничные значения — prestige=0, runSci=0
{
    API.setState({ ...API.DEFAULT(), prestige: 0, runSci: 0 });
    const info = API.prestigeInfo();
    check('S13a: prestige=0, runSci=0 → n=0', info.n === 0);
    check('S13b: prestige=0, runSci=0 → canPrestige=false', info.canPrestige === false);
    check('S13c: prestige=0, runSci=0 → currentMult=1', Math.abs(info.currentMult - 1) < API.EPS());
    check('S13d: prestige=0, runSci=0 → nextMult=1 (clamp(0)×STEP)', Math.abs(info.nextMult - 1) < API.EPS());
    check('S13e: prestige=0, runSci=0 → capped=false', info.capped === false);
}

// S14: граничные значения — prestige=CAP, runSci=0
{
    API.setState({ ...API.DEFAULT(), prestige: CAP, runSci: 0 });
    const info = API.prestigeInfo();
    check('S14a: prestige=CAP, runSci=0 → n=0', info.n === 0);
    check('S14b: prestige=CAP, runSci=0 → canPrestige=false', info.canPrestige === false);
    check('S14c: prestige=CAP, runSci=0 → currentMult=11', Math.abs(info.currentMult - 11) < API.EPS());
    check('S14d: prestige=CAP, runSci=0 → nextMult=11 (clamp(CAP)×STEP)', Math.abs(info.nextMult - 11) < API.EPS());
    check('S14e: prestige=CAP, runSci=0 → capped=false (total=CAP, строгий >)', info.capped === false);
}

console.log('---');
console.log('prestigeinfo_structure_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);