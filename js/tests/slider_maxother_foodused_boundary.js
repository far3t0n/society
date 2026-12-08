// test-slider-maxother-foodused-boundary (P3 generated): sliderMaxOther/foodUsed
// unit-контракты (sliders.js) — 0 dedicated unit-тестов до этой таски
// (layout.js v11.25 — только строковые проверки наличия foodUsed в коде).
// sliderMaxOther: MIN_MAX-кламп + round, otherSliderSpec-инвариант val ≤ max.
// foodUsed: min(labor, cap) — 3 зоны + cap=0 + дробные.
const { makeAPI } = require('./test_env.js');
// v12.381 (refactor-sliders-audit): F1/F2 foodUsed-тесты УДАЛЕНЫ — foodUsed(labor,cap) удалён
// из sliders.js как мёртвый код (единственный consumer sliderSpecs игнорировал его результат
// с v12.286). Мин-арифметика cap-ограничения покрыта в foodcap_boundary.js (foodCapSlots).
const API = makeAPI(['foodcap.js','territory.js'], '{ state: () => state, setState: s => { state = s; }, sliderMaxOther, otherSliderSpec, DEFAULT: () => DEFAULT_STATE, SLIDER: () => CONFIG.SLIDER }');

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// --- M1: sliderMaxOther — базовая арифметика max(MIN_MAX, round(maxOther − other)) ---
{
    check('M1: sliderMaxOther(100, 30) = 70', API.sliderMaxOther(100, 30) === 70, String(API.sliderMaxOther(100, 30)));
    check('M1: sliderMaxOther(100, 0) = 100', API.sliderMaxOther(100, 0) === 100, String(API.sliderMaxOther(100, 0)));
    check('M1: sliderMaxOther(50.5, 10) = 41 (round 40.5)', API.sliderMaxOther(50.5, 10) === 41, String(API.sliderMaxOther(50.5, 10)));
    check('M1: sliderMaxOther(50.4, 10) = 40 (round 40.4)', API.sliderMaxOther(50.4, 10) === 40, String(API.sliderMaxOther(50.4, 10)));
}

// --- M2: MIN_MAX-кламп — round(остаток) ≤ 0 → MIN_MAX (не 0/отрицательный) ---
{
    check('M2: sliderMaxOther(0.4, 0) = MIN_MAX (round(0.4)=0 → кламп 1)', API.sliderMaxOther(0.4, 0) === 1, String(API.sliderMaxOther(0.4, 0)));
    check('M2: sliderMaxOther(0, 0) = MIN_MAX (0 → кламп 1)', API.sliderMaxOther(0, 0) === 1, String(API.sliderMaxOther(0, 0)));
    check('M2: sliderMaxOther(100, 100) = MIN_MAX (остаток 0 → кламп 1)', API.sliderMaxOther(100, 100) === 1, String(API.sliderMaxOther(100, 100)));
    check('M2: sliderMaxOther(10, 20) = MIN_MAX (отрицательный остаток → кламп 1)', API.sliderMaxOther(10, 20) === 1, String(API.sliderMaxOther(10, 20)));
}

// --- M3: монотонность — по maxOther растёт, по other не растёт (finite-зона) ---
{
    let up = true, down = true;
    let prev = -1;
    for (let mo = 0; mo <= 200; mo += 7) {
        const v = API.sliderMaxOther(mo, 10);
        if (v < prev) up = false;
        prev = v;
    }
    check('M3: монотонно неубывает по maxOther (0..200, other=10)', up);
    prev = 1e9;
    for (let o = 0; o <= 100; o += 3) {
        const v = API.sliderMaxOther(150, o);
        if (v > prev) down = false;
        prev = v;
    }
    check('M3: монотонно не растёт по other (0..100, maxOther=150)', down);
}

// --- I1: otherSliderSpec — инвариант val ≤ max (через sliderMaxOther) ---
{
    // val-кламп: otherSliderSpec НЕ клампит val по max (ФАКТ: в live state val≤max
    // всегда, т.к. maxOther = max(0, labor − foodUsed) ≥ other; min-кламп не нужен).
    let liveOk = true;
    for (const [labor, ww, pr] of [[120,30,20],[121.2,50,71],[50,0,0],[80,80,0],[100,20,30],[200,120,80],[10,5,5],[33.3,16,17]]) {
        if (ww + pr > labor) liveOk = false; // live-инвариант: sum ≤ labor
        const mo = Math.max(0, labor - 0); // no-pin: food=0
        const spec = API.otherSliderSpec(mo, ww, pr);
        if (spec.wood.val > spec.wood.max || spec.sci.val > spec.sci.max) liveOk = false;
    }
    check('I1: 8 live states (sum≤labor, no-pin) — val ≤ max (wood+sci)', liveOk);
    // direct: val НЕ клампится по max (fact — min отсутствует)
    const over = API.otherSliderSpec(50, 40, 40);
    check('I1: over-state wood.val=40 > wood.max=10 — val не клампится (ФАКТ, min-кламп нет)', over.wood.val === 40 && over.wood.max === 10, over.wood.val + '/' + over.wood.max);
    // v12.335 (test-otherslider-dedup): 3 direct-checks wood.max/sci.max/val удалены — дубль slider_cache_integration.js T6.
}

console.log('---');
console.log((failures === 0 ? 'PASS' : 'FAIL') + '  slider_maxother_foodused_boundary (' + failures + ' failures)');
process.exit(failures ? 1 : 0);
