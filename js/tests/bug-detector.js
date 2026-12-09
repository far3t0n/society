// BUG DETECTOR (fuzzing + invariants + property-based)
// Запуск: node js/tests/bug-detector.js
// Находит баги, проверяя invariants на каждом тике при случайных состояниях.
//
// Подход (ресерч):
// - Property-based: invariants, которые должны держать ВСЕГДА
// - Fuzzing: случайные начальные состояния + случайные действия
// - Invariants: после каждого тика проверяем N свойств
// - Если invariant ломается → баг (записываем seed, tick, state)
//
// Invariants (должны держать ВСЕГДА):
//  1. people >= 0
//  2. people <= foodCapSlots() (нет перенаселения без territory)
//  3. priests >= 0
//  4. woodWorkers >= 0
//  5. priests + woodWorkers <= people (роли не превышают население)
//  6. science >= 0
//  7. No NaN/Infinity в любом поле
//  8. tick > 0 (после тика)
//  9. produced <= cap (cap = hard ceiling)
// 10. consumption >= 0
// 11. netSurplus = produced - consumption (тождество)
// 12. literacyLevel >= 0
// 13. territoryLevel >= 0
// 14. yieldLevel >= 0
// 15. stickProduction >= 0
// 16. stickConsumption >= 0
// 17. stickConsumption <= stickProduction (не можем потратить больше, чем произвели)
// 18. stickConsumption <= people (не можем потратить больше, чем людей)
// 19. stickBonusLabor >= 0
// 20. scienceRate >= 0
// 21. growth: если netSurplus <= 0 → people НЕ растёт (fuzz-цикл, между тиками)

const fs = require('fs');
const path = require('path');

// ─── Harness ───────────────────────────────────────────────────────────────
const localStorage = { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = v; } };
const __els = {};
const __rows = {};
const document = { getElementById(id) { if (!__els[id]) __els[id] = { textContent: '', style: {}, disabled: false, innerHTML: '', addEventListener() {}, value: 0, max: 1, className: '', classList: { add(){}, remove(){}, toggle(){} } }; return __els[id]; }, querySelector(sel){ if (!__rows[sel]) __rows[sel] = { className:'' }; return __rows[sel]; } }; // v9.3: toggle/td-rows
global.setInterval = () => 0;
global.confirm = () => true;

const dir = path.join(__dirname, '..');
// v12.535 (task 096): files list синхронизирован с test_env.js FILES — +slider-cache, +slider-render, +slider-input (вынесены в v12.516 task 070)
const files = ['config.js', 'state.js', 'actions.js', 'foodcap.js', 'territory.js', 'stick.js', 'game.js', 'prestige.js', 'progress.js', 'slider-cache.js', 'slider-render.js', 'slider-input.js', 'core.js', 'tickdelta-core.js', 'tickdelta-cache.js', 'tickdelta-render.js', 'tickdelta.js', 'buttons.js', 'hint.js', 'formatters.js', 'ui.js'];
let js = files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const factory = new Function('localStorage', 'document',
    // v11.68 (test-fuzz-scientific): + buyLiteracy/buyYield/expandTerritory/doPrestige — science-покупки в fuzz
    js + '\nreturn { state: () => state, setState: s => { state = s; }, tick: gameTick, computeFood, foodCapSlots, scienceRate, getLaborEff, stickProduction, stickConsumption, stickBonusLabor, clampRoles, killDeficit, applyGrowth, buyLiteracy, buyYield, expandTerritory, doPrestige, prestigeN, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, log: () => log };');
const API = factory(localStorage, document);

// ─── PRNG (deterministic, seeded) ──────────────────────────────────────────
class Rng {
    constructor(seed) { this.seed = seed; }
    next() { this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff; return this.seed / 0x7fffffff; }
    int(min, max) { return min + Math.floor(this.next() * (max - min + 1)); }
    float(min, max) { return min + this.next() * (max - min); }
    pick(arr) { return arr[this.int(0, arr.length - 1)]; }
}

// ─── Invariant checks ──────────────────────────────────────────────────────
function checkInvariants(s, tick, seed, violations, isStart) {
    const cfg = API.CONFIG();
    const cap = API.foodCapSlots();
    const food = API.computeFood();

    const checks = [
        ['I1: people >= 0', s.people >= 0],
        ['I2: people <= cap', s.people <= cap + API.EPS() || isStart], // v11.17: до первого killDeficit — не баг
        ['I3: priests >= 0', s.priests >= 0],
        ['I4: woodWorkers >= 0', s.woodWorkers >= 0],
        ['I5: priests + ww <= people', s.priests + s.woodWorkers <= s.people + API.EPS()],
        ['I6: science >= 0', s.science >= 0],
        ['I7: no NaN/Infinity', isFinite(s.people) && isFinite(s.priests) && isFinite(s.woodWorkers) && isFinite(s.science) && isFinite(s.tick)],
        ['I8: tick > 0', s.tick > 0 || isStart],
        ['I9: produced <= cap', food.produced <= cap + API.EPS()],
        ['I10: consumption >= 0', food.consumption >= 0],
        ['I11: netSurplus = produced - consumption', Math.abs(food.netSurplus - (food.produced - food.consumption)) < API.EPS()],
        ['I12: literacyLevel >= 0', s.literacyLevel >= 0],
        ['I13: territoryLevel >= 0', s.territoryLevel >= 0],
        ['I14: yieldLevel >= 0', s.yieldLevel >= 0],
        ['I15: stickProduction >= 0', API.stickProduction() >= 0],
        ['I16: stickConsumption >= 0', API.stickConsumption() >= 0],
        ['I17: stickCons <= stickProd', API.stickConsumption() <= API.stickProduction() + API.EPS()],
        ['I18: stickCons <= people', API.stickConsumption() <= s.people + API.EPS()],
        ['I19: stickBonusLabor >= 0', API.stickBonusLabor() >= 0],
        ['I20: scienceRate >= 0', API.scienceRate() >= 0],
    ];

    for (const [name, ok] of checks) {
        if (!ok) {
            violations.push({ seed, tick, invariant: name, state: { ...s }, food: { ...food } });
        }
    }

    // Growth/death invariants (need before/after comparison)
    return { cap, food };
}

// ─── Random state generator ────────────────────────────────────────────────
function randomState(rng) {
    const s = { ...API.DEFAULT() };
    // v11.17: старт валидный — p <= cap (было: p=2000 > cap 372 → 1735 ложных I2)
    s.literacyLevel = rng.int(0, 100);
    s.territoryLevel = rng.int(0, 10);
    s.yieldLevel = rng.int(0, 40);
    API.setState(s); // foodCapSlots() читает global state
    const cap = Math.floor(API.foodCapSlots());
    API.setState({ ...API.DEFAULT() });
    s.people = rng.int(1, Math.max(1, cap));
    // v11.17: priests+ww <= people (I5) — было: два независимых min(100, p) → sum > p (543 ложных I5)
    s.priests = rng.int(0, Math.min(100, s.people));
    s.woodWorkers = rng.int(0, Math.min(100, s.people - s.priests));
    s.science = rng.float(0, 100000);
    s.tick = 0;
    s.runSci = 0;
    s.prestige = rng.int(0, 10);
    return s;
}

// ─── Random action ─────────────────────────────────────────────────────────
function randomAction(rng, s) {
    // v11.68 (test-fuzz-scientific): science-покупки — реальные buy-функции (payScience-путь), не ручной deduct
    const action = rng.pick(['tick', 'buyLiteracy', 'buyTerritory', 'buyYield', 'setWood', 'setPriest', 'doPrestige', 'reset']);
    return action;
}

function applyAction(API, rng, s, action) {
    switch (action) {
        case 'tick':
            API.tick();
            break;
        // v11.68 (test-fuzz-scientific): buy-функции глотают несостоявшиеся покупки (payScience early-return) —
        // sync state из API (было: ручной deduct — дубль формул, не payScience-путь)
        case 'buyLiteracy':
            API.buyLiteracy();
            Object.assign(s, API.state());
            break;
        case 'buyTerritory':
            API.expandTerritory();
            Object.assign(s, API.state());
            break;
        case 'buyYield':
            API.buyYield();
            Object.assign(s, API.state());
            break;
        case 'doPrestige':
            if (API.prestigeN(API.state().runSci) >= 1) API.doPrestige(); // confirm() = true (headless)
            Object.assign(s, API.state());
            break;
        case 'setWood':
            // v11.17: clampRoles после — единая точка (gameTick), I5: priests+ww <= people
            s.woodWorkers = rng.int(0, s.people);
            API.clampRoles();
            Object.assign(s, { priests: API.state().priests, woodWorkers: API.state().woodWorkers });
            break;
        case 'setPriest':
            s.priests = rng.int(0, s.people);
            API.clampRoles();
            Object.assign(s, { priests: API.state().priests, woodWorkers: API.state().woodWorkers });
            break;
        case 'reset':
            // v11.17: синхронизация before.people — было: before от прошлого seed → ложные I21
            Object.assign(s, API.DEFAULT());
            break;
    }
}

// ─── Main fuzz loop ────────────────────────────────────────────────────────
const NUM_SEEDS = 500;
const TICKS_PER_SEED = 20;
const violations = [];
const stats = { seeds: 0, ticks: 0, actions: 0 };

console.log('=== BUG DETECTOR (fuzzing + invariants) ===');
console.log(`Seeds: ${NUM_SEEDS}, Ticks/seed: ${TICKS_PER_SEED}`);
console.log('');

for (let seed = 1; seed <= NUM_SEEDS; seed++) {
    const rng = new Rng(seed);
    const s = randomState(rng);
    API.setState(s);
    API.tick();
    API.setState({ ...API.state() });

    const before = { ...s };

    for (let t = 0; t < TICKS_PER_SEED; t++) {
        const action = randomAction(rng, s);
        applyAction(API, rng, s, action);
        API.setState({ ...s });

        const state = API.state();
        const isStart = state.tick === 0;
        const { cap, food } = checkInvariants(state, state.tick, seed, violations, isStart);

        // v11.17: I21 — только после тика (reset/setWood не тикают)
        if (action === 'tick' && food.netSurplus <= 0 && state.people > before.people) {
            violations.push({ seed, tick: state.tick, invariant: 'I21: no growth on deficit', state: { ...state }, food: { ...food } });
        }
        before.people = state.people;

        stats.ticks++;
        stats.actions++;
    }
    stats.seeds++;
}

// ─── Report ────────────────────────────────────────────────────────────────
console.log(`Seeds: ${stats.seeds}, Ticks: ${stats.ticks}, Actions: ${stats.actions}`);
console.log('');

// v11.34: report пишется ВСЕГДА (clean run → 0 violations) — было: только при
// violations, stale-отчёт с ложными violations оставался в репо (refactor-fuzz-report-write).
const byInvariant = {};
for (const v of violations) {
    if (!byInvariant[v.invariant]) byInvariant[v.invariant] = [];
    byInvariant[v.invariant].push(v);
}

const report = {
    timestamp: new Date().toISOString(),
    total_violations: violations.length,
    by_invariant: Object.fromEntries(Object.entries(byInvariant).map(([k, v]) => [k, v.length])),
    details: violations.slice(0, 100),
};
const reportPath = path.join(__dirname, 'bug-report.json');
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
console.log(`Report: ${reportPath}`);

if (violations.length === 0) {
    console.log('PASS bug-detector: ALL INVARIANTS HOLD — no bugs found');
    console.log('✅ ALL INVARIANTS HOLD — no bugs found');
    process.exit(0);
} else {
    console.log(`FAIL bug-detector: ${violations.length} INVARIANT VIOLATIONS:`);
    console.log(`❌ ${violations.length} INVARIANT VIOLATIONS:`);
    console.log('');
    for (const [inv, list] of Object.entries(byInvariant)) {
        console.log(`  ${inv}: ${list.length} violation(s)`);
        for (const v of list.slice(0, 3)) {
            console.log(`    seed=${v.seed} tick=${v.tick} people=${v.state.people} priests=${v.state.priests} ww=${v.state.woodWorkers} cap=${v.food.cap} produced=${v.food.produced.toFixed(2)} cons=${v.food.consumption} net=${v.food.netSurplus.toFixed(2)}`);
        }
        if (list.length > 3) console.log(`    ... +${list.length - 3} more`);
        console.log('');
    }
    process.exit(1);
}
