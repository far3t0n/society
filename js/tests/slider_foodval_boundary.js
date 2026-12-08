// test-slider-foodval-boundary (v12.162, P3 generated): sliderFoodVal/sliderFoodMax
// unit-контракты (sliders.js) — 0 dedicated unit-тестов до этой таски.
// sliders_boundary.js покрывает sliderSpecs end-to-end; здесь — сами функции:
// pinned-ветка min(round(labor−ww−pr), max) vs no-pin min(round(foodUsed), max),
// MIN_MAX-кламп, дробный labor (round-контракт v12.7), invariance val ≤ max.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['foodcap.js','territory.js'], '{ state: () => state, setState: s => { state = s; }, sliderFoodVal, sliderFoodMax, DEFAULT: () => DEFAULT_STATE, SLIDER: () => CONFIG.SLIDER }');

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// v12.381 (refactor-sliders-audit): foodUsed удалён из sliders.js (мёртвый аргумент) —
// sliderFoodVal теперь 3-arg (pinned, labor, foodMax). Блок F1/F2 foodUsed-тестов перенесён
// в foodUsed_dead_check.js — там контракт зафиксирован как «удалён» (dead code contract).
// --- F1: sliderFoodMax — MIN_MAX-кламп + round ---
{
    check('F1: sliderFoodMax(0) = MIN_MAX (кламп)', API.sliderFoodMax(0) === 1, String(API.sliderFoodMax(0)));
    check('F1: sliderFoodMax(0.4) = MIN_MAX (round(0.4)=0 → кламп 1)', API.sliderFoodMax(0.4) === 1, String(API.sliderFoodMax(0.4)));
    check('F1: sliderFoodMax(100) = 100', API.sliderFoodMax(100) === 100, String(API.sliderFoodMax(100)));
    check('F1: sliderFoodMax(99.6) = 100 (round дробного)', API.sliderFoodMax(99.6) === 100, String(API.sliderFoodMax(99.6)));
    check('F1: sliderFoodMax(99.4) = 99 (round)', API.sliderFoodMax(99.4) === 99, String(API.sliderFoodMax(99.4)));
}

// --- F2: sliderFoodVal no-pin — v12.286: residual (labor − ww − pr), не foodUsedAmt ---
// Бывший контракт min(round(foodUsed), max) ломал B27 при cap < labor (sum=1288 > labor=676).
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    check('F2: no-pin ww=pr=0 labor=100 max=100 → 100 (остаток)', API.sliderFoodVal(false, 100, 100) === 100, String(API.sliderFoodVal(false, 100, 100)));
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 40, priests: 20 });
    check('F2: no-pin labor=100 ww=40 pr=20 → 40 (остаток, не cap)', API.sliderFoodVal(false, 100, 100) === 40, String(API.sliderFoodVal(false, 100, 100)));
    API.setState({ ...API.DEFAULT(), people: 644, woodWorkers: 426, priests: 218, territoryLevel: 9, yieldLevel: 13, literacyLevel: 5 });
    // labor=676.2, ww+pr=644 → остаток=32.2 → round=32 (баг sum=1288 закрыт)
    check('F2: no-pin cap<labor репро (644/426/218) → 32 (остаток, B27)', API.sliderFoodVal(false, 676.2, 676) === 32, String(API.sliderFoodVal(false, 676.2, 676)));
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 100, priests: 0 });
    check('F2: no-pin ww=labor → 0 (остаток=0)', API.sliderFoodVal(false, 100, 100) === 0, String(API.sliderFoodVal(false, 100, 100)));
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 60, priests: 60 });
    check('F2: no-pin ww+pr>labor → 0 (0-кламп, не отрицательный)', API.sliderFoodVal(false, 100, 100) === 0, String(API.sliderFoodVal(false, 100, 100)));
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0, literacyLevel: 1 });
    check('F2: no-pin labor дробный 110 ww=pr=0 → 110 (round)', API.sliderFoodVal(false, 110, 110) === 110, String(API.sliderFoodVal(false, 110, 110)));
}

// --- F3: sliderFoodVal pinned — min(round(labor−ww−pr), max), state-зависимая ---
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 20, priests: 10 });
    check('F3: pinned labor=100 ww=20 pr=10 → 70', API.sliderFoodVal(true, 100, 100) === 70, String(API.sliderFoodVal(true, 100, 100)));
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    check('F3: pinned ww=pr=0 → labor (100)', API.sliderFoodVal(true, 100, 100) === 100, String(API.sliderFoodVal(true, 100, 100)));
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 60, priests: 60 });
    check('F3: pinned ww+pr > labor → round(100−120)=−20 → min(−20,100)=−20 (ФАКТ: без 0-клампа)',
        API.sliderFoodVal(true, 100, 100) === -20, String(API.sliderFoodVal(true, 100, 100)));
    API.setState({ ...API.DEFAULT(), people: 120, woodWorkers: 30, priests: 30, literacyLevel: 1 });
    // labor = 120 × 1.1 = 132 (eff=1.1, LIT.STEP=0.1); остаток = 132−60 = 72
    check('F3: pinned labor дробный 132 ww=30 pr=30 → 72', API.sliderFoodVal(true, 132, 120) === 72, String(API.sliderFoodVal(true, 132, 120)));
    // дробный labor: p=100.5, eff=1.1 → labor=110.55; ww=30, pr=30 → round(50.55)=51
    API.setState({ ...API.DEFAULT(), people: 100.5, woodWorkers: 30, priests: 30, literacyLevel: 1 });
    check('F3: pinned labor дробный 110.55 → round(50.55)=51', API.sliderFoodVal(true, 110.55, 120) === 51, String(API.sliderFoodVal(true, 110.55, 120)));
    // кламп max: остаток > max
    API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 0, priests: 0 });
    check('F3: pinned остаток 200 > max 120 → 120', API.sliderFoodVal(true, 200, 120) === 120, String(API.sliderFoodVal(true, 200, 120)));
}

// --- F4: invariance — val ≤ max (10 states) ---
{
    let ok = true;
    for (const [p, lit, ww, pr] of [[100,0,0,0],[100,0,50,30],[120,1,30,30],[120,0,0,0],[150,2,40,60],[80,0,10,10],[100,0,100,0],[130,3,0,0],[90,1,45,45],[110,0,20,20]]) {
        const s = { ...API.DEFAULT(), people: p, woodWorkers: ww, priests: pr, literacyLevel: lit };
        API.setState(s);
        const labor = p * (1 + lit * 0.1);
        const foodMax = API.sliderFoodMax(labor);
        const pinned = ww === 0 && pr === 0;
        const val = API.sliderFoodVal(pinned, labor, foodMax);
        if (!(val <= foodMax && val >= (pinned ? -Infinity : 0))) { ok = false; console.log('  violation: p=' + p + ' val=' + val + ' max=' + foodMax); }
    }
    check('F4: invariance val ≤ max (10 states)', ok);
}

// --- F5: task_026 (v12.484): residual < 0 — фиксация 1:1 текущей асимметрии pinned/no-pin ---
// Перед дедупом (task_022) фиксируем контракт: pinned возвращает отрицательное,
// no-pin — 0-кламп. Если дедуп изменит поведение — этот блок упадёт.
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 80, priests: 30 }); // ww+pr=110 > labor=100
    check('F5: residual<0 (ww+pr>labor): pinned → отрицательное (−10, без 0-клампа)',
        API.sliderFoodVal(true, 100, 100) === -10, String(API.sliderFoodVal(true, 100, 100)));
    check('F5: residual<0 (ww+pr>labor): no-pin → 0 (0-кламп)',
        API.sliderFoodVal(false, 100, 100) === 0, String(API.sliderFoodVal(false, 100, 100)));
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 200, priests: 0 }); // ww+pr=200 > labor=100 → −100
    check('F5: residual<0 (ww>labor): pinned → −100 (глубокий минус)',
        API.sliderFoodVal(true, 100, 100) === -100, String(API.sliderFoodVal(true, 100, 100)));
    check('F5: residual<0 (ww>labor): no-pin → 0',
        API.sliderFoodVal(false, 100, 100) === 0, String(API.sliderFoodVal(false, 100, 100)));
}

// --- F6: task_026 (v12.484): residual > foodMax → foodMax обе ветки ---
{
    API.setState({ ...API.DEFAULT(), people: 300, woodWorkers: 0, priests: 0 }); // labor=300 > foodMax=50
    check('F6: residual>foodMax: pinned → foodMax (50)',
        API.sliderFoodVal(true, 300, 50) === 50, String(API.sliderFoodVal(true, 300, 50)));
    check('F6: residual>foodMax: no-pin → foodMax (50)',
        API.sliderFoodVal(false, 300, 50) === 50, String(API.sliderFoodVal(false, 300, 50)));
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
