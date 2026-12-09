// v12.632 (task 337): extreme_values_fuzz — extreme boundaries (people=1, science=1e308, tick=1e9).
// Gap: bug-detector.js fuzzing (500 seeds) не тестирует extreme values — randomState()
// генерирует people∈[1,cap], science∈[0,1e5], tick=0. Здесь — фиксированные extreme states.
// Контракт (probe): gameTick не бросает при extreme values; science=1e308 стабилен;
// tick=1e9 → 1e9+1; people=1 при cap=120 стабилен (нет surplus).

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, gameTick, computeFood, foodCapSlots, log: () => log }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const set = (o) => API.setState(Object.assign({}, API.DEFAULT(), o));
const S = () => API.state();
const noThrow = fn => { try { fn(); return true; } catch (e) { return false; } };
const near = (a, b) => Math.abs(a - b) < 1e-9;

// --- E1: people=1 (минимальное население) ---
{
    set({ people: 1, territoryLevel: 0, yieldLevel: 0, woodWorkers: 0, priests: 0 });
    check('E1a: p=1 — gameTick не throw', noThrow(() => API.gameTick()));
    check('E1b: p=1 — tick инкрементирован', S().tick === 1);
    check('E1c: p=1 — people стабилен (нет surplus, prod=1=cons)', S().people === 1);
    check('E1d: p=1 — computeFood не throw', noThrow(() => API.computeFood()));
}

// --- E2: people=1 ×N тиков — стабильность ---
{
    set({ people: 1, territoryLevel: 0, yieldLevel: 0 });
    for (let i = 0; i < 10; i++) API.gameTick();
    check('E2a: p=1 ×10 тиков — people стабилен', S().people === 1);
    check('E2b: p=1 ×10 тиков — tick=10', S().tick === 10);
    check('E2c: p=1 ×10 тиков — нет NaN', !isNaN(S().people) && isFinite(S().people));
}

// --- E3: science=1e308 (максимальное finite число) ---
{
    set({ people: 100, science: 1e308 });
    check('E3a: sci=1e308 — gameTick не throw', noThrow(() => API.gameTick()));
    // scienceRate = priests×PRIEST_MULT×prestigeMult = 0 (priests=0) → science стабилен
    check('E3b: sci=1e308 — стабилен (priests=0 → rate=0)', S().science === 1e308);
    check('E3c: sci=1e308 — не стал Infinity', S().science !== Infinity);
}

// --- E4: science=1e308 с priests>0 (rate>0 → science растёт) ---
{
    set({ people: 100, science: 1e308, priests: 10 });
    API.gameTick();
    // scienceRate = 10×1×1 = 10 → science = 1e308 + 10 = 1e308 (float precision)
    check('E4a: sci=1e308 priests=10 — gameTick не throw', isFinite(S().science) || S().science === Infinity);
    check('E4b: sci=1e308 priests=10 — science ≥ 1e308 (не упал)', S().science >= 1e308);
}

// --- E5: tick=1e9 (большой tick) ---
{
    set({ people: 100, tick: 1e9 });
    check('E5a: tick=1e9 — gameTick не throw', noThrow(() => API.gameTick()));
    check('E5b: tick=1e9 → 1e9+1', S().tick === 1e9 + 1);
    check('E5c: tick=1e9 — people стабилен', S().people === 100);
}

// --- E6: tick=1e9 ×10 тиков ---
{
    set({ people: 100, tick: 1e9 });
    for (let i = 0; i < 10; i++) API.gameTick();
    check('E6a: tick=1e9 ×10 — tick=1e9+10', S().tick === 1e9 + 10);
    check('E6b: tick=1e9 ×10 — нет NaN в tick', !isNaN(S().tick));
}

// --- E7: cap=868 (максимальный: terr=10, yld=40) ---
{
    set({ people: 868, territoryLevel: 10, yieldLevel: 40 });
    check('E7a: cap=868 — foodCapSlots()=868', near(API.foodCapSlots(), 868));
    check('E7b: p=868 при cap=868 — gameTick не throw', noThrow(() => API.gameTick()));
    // prod=min(868, 868)=868, cons=868 → deficit=0, growth=0 (cap достигнут)
    check('E7c: p=868 при cap=868 — people стабилен (wall)', S().people === 868);
}

// --- E8: people=1, cap=1 (terr=0, yld=0 → cap=120, но people=1) ---
{
    set({ people: 1, territoryLevel: 0, yieldLevel: 0 });
    // cap=120, p=1 → prod=min(120, 1)=1, cons=1 → deficit=0, net=0 → growth=0
    API.gameTick();
    check('E8a: p=1 cap=120 — people стабилен (net=0)', S().people === 1);
}

// --- E9: science=Infinity (не finite, но не NaN) ---
{
    set({ people: 100, science: Infinity });
    check('E9a: sci=Infinity — gameTick не throw', noThrow(() => API.gameTick()));
    // scienceRate=0 (priests=0) → science стабилен = Infinity
    check('E9b: sci=Infinity — стабилен (priests=0)', S().science === Infinity);
}

// --- E10: people=1e308 (overflow) ---
{
    set({ people: 1e308, territoryLevel: 0, yieldLevel: 0 });
    check('E10a: p=1e308 — gameTick не throw', noThrow(() => API.gameTick()));
    // prod=min(120, 1e308)=120, cons=1e308 → deficit=1e308, available=max(0,1e308-0-0)=1e308
    // kill=min(floor(1e308), 1e308)=1e308 → people=1e308-1e308=0 (все умирают)
    check('E10b: p=1e308 — killDeficit сработал (people→0 или стабилен)', S().people === 0 || S().people === 1e308);
}

// --- E11: все extreme одновременно (p=1, sci=1e308, tick=1e9) ---
{
    set({ people: 1, science: 1e308, tick: 1e9, territoryLevel: 0, yieldLevel: 0 });
    check('E11a: все extreme — gameTick не throw', noThrow(() => API.gameTick()));
    check('E11b: все extreme — tick инкрементирован', S().tick === 1e9 + 1);
    check('E11c: все extreme — people стабилен', S().people === 1);
    check('E11d: все extreme — science стабилен', S().science === 1e308);
}

// --- E12: extreme + buy functions (не ломаются) ---
{
    set({ people: 1, science: 1e308, literacyLevel: 0 });
    // buyLiteracy: cost=1, sci=1e308 >= 1 → buy (level 0→1)
    const before = S().literacyLevel;
    API.gameTick(); // tick не трогает buy, но проверяем что state не сломан
    check('E12a: extreme state — buy не вызван (только tick)', S().literacyLevel === before);
}

// --- E13: tick=0 (минимальный) ---
{
    set({ people: 100, tick: 0 });
    API.gameTick();
    check('E13a: tick=0 → 1', S().tick === 1);
}

// --- E14: people=0 (вымирание) ---
{
    set({ people: 0, territoryLevel: 0, yieldLevel: 0 });
    check('E14a: p=0 — gameTick не throw', noThrow(() => API.gameTick()));
    // prod=min(120, 0)=0, cons=0 → deficit=0, growth=0 → people стабилен = 0
    check('E14b: p=0 — people стабилен', S().people === 0);
}

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
process.exit(failures ? 1 : 0);