// v12.631 (task 336): buy-functions с fractional inputs (science=1.5, level=0.5).
// Gap: test_infinity_inputs покрывает Inf/NaN, но не fractional. Контракт (probe):
// sciCost(base, mult, 0.5) = base×mult^0.5 (дробная степень, не ломается);
// level×0.5 → buy не срабатывает (cost > sci) или level += 1 (дробный level растёт).
// Known: fractional level не ломает прогресс — level 0.5→1.5 при sci достаточно.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, buyLiteracy, buyYield, expandTerritory, literacyCost, yieldCost, territoryCost, sciCost, CONFIG: () => CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const set = (o) => API.setState(Object.assign({}, API.DEFAULT(), o));
const S = () => API.state();
const near = (a, b) => Math.abs(a - b) < 1e-9;

// --- F1: sciCost с fractional level ---
{
    // sciCost(1, 10, 0.5) = 1×10^0.5 = 3.162...
    check('F1a: sciCost(1, 10, 0.5) = 10^0.5 ≈ 3.162', near(API.sciCost(1, 10, 0.5), Math.sqrt(10)));
    // sciCost(500, 1.5, 0.5) = 500×1.5^0.5 = 612.37...
    check('F1b: sciCost(500, 1.5, 0.5) = 500×√1.5 ≈ 612.37', near(API.sciCost(500, 1.5, 0.5), 500 * Math.sqrt(1.5)));
    // sciCost(100, 1.2, 2.5) = 100×1.2^2.5
    check('F1c: sciCost(100, 1.2, 2.5) = 100×1.2^2.5 ≈ 157.74', near(API.sciCost(100, 1.2, 2.5), 100 * Math.pow(1.2, 2.5)));
    // sciCost(1, 10, 1.5) = 1×10^1.5 = 31.62...
    check('F1d: sciCost(1, 10, 1.5) = 10^1.5 ≈ 31.62', near(API.sciCost(1, 10, 1.5), Math.pow(10, 1.5)));
}

// --- F2: literacyCost с fractional level ---
{
    // literacyCost(0.5) = CONFIG.LIT.BASE_COST × COST_MULT^0.5 = 1×10^0.5
    check('F2a: literacyCost(0.5) = 10^0.5 ≈ 3.162', near(API.literacyCost(0.5), Math.sqrt(10)));
    // literacyCost(1.5) = 1×10^1.5
    check('F2b: literacyCost(1.5) = 10^1.5 ≈ 31.62', near(API.literacyCost(1.5), Math.pow(10, 1.5)));
    // literacyCost(2.5) = 1×10^2.5
    check('F2c: literacyCost(2.5) = 10^2.5 ≈ 316.23', near(API.literacyCost(2.5), Math.pow(10, 2.5)));
}

// --- F3: buyLiteracy с fractional level ---
{
    // level=0.5, sci=100: cost=lit(0.5)=3.16, sci>=cost → level 0.5→1.5, sci 100→96.84
    set({ science: 100, literacyLevel: 0.5 });
    API.buyLiteracy();
    check('F3a: lit level=0.5 sci=100 → level=1.5', near(S().literacyLevel, 1.5));
    check('F3b: lit level=0.5 sci=100 → sci=100-3.162≈96.84', near(S().science, 100 - Math.sqrt(10)));
    // level=0.5, sci=1: cost=3.16 > sci → no buy
    set({ science: 1, literacyLevel: 0.5 });
    API.buyLiteracy();
    check('F3c: lit level=0.5 sci=1 < cost → no buy (level=0.5)', near(S().literacyLevel, 0.5));
    check('F3d: lit level=0.5 sci=1 < cost → sci не тронут', near(S().science, 1));
    // level=1.5, sci=100: cost=lit(1.5)=31.62 → level 1.5→2.5
    set({ science: 100, literacyLevel: 1.5 });
    API.buyLiteracy();
    check('F3e: lit level=1.5 sci=100 → level=2.5', near(S().literacyLevel, 2.5));
}

// --- F4: buyYield с fractional level ---
{
    // level=1.5, sci=1000: cost=yld(1.5)=100×1.2^1.5=131.45 → level 1.5→2.5
    set({ science: 1000, yieldLevel: 1.5 });
    API.buyYield();
    check('F4a: yld level=1.5 sci=1000 → level=2.5', near(S().yieldLevel, 2.5));
    check('F4b: yld level=1.5 sci=1000 → sci=1000-131.45≈868.55', near(S().science, 1000 - 100 * Math.pow(1.2, 1.5)));
    // level=1.5, sci=100: cost=131.45 > sci → no buy
    set({ science: 100, yieldLevel: 1.5 });
    API.buyYield();
    check('F4c: yld level=1.5 sci=100 < cost → no buy (level=1.5)', near(S().yieldLevel, 1.5));
}

// --- F5: expandTerritory с fractional level ---
{
    // level=2.5, sci=2000: cost=terr(2.5)=500×1.5^2.5=1377.84 → level 2.5→3.5
    set({ science: 2000, territoryLevel: 2.5 });
    API.expandTerritory();
    check('F5a: terr level=2.5 sci=2000 → level=3.5', near(S().territoryLevel, 3.5));
    check('F5b: terr level=2.5 sci=2000 → sci=2000-1377.84≈622.16', near(S().science, 2000 - 500 * Math.pow(1.5, 2.5)));
    // level=2.5, sci=1000: cost=1377.84 > sci → no buy
    set({ science: 1000, territoryLevel: 2.5 });
    API.expandTerritory();
    check('F5c: terr level=2.5 sci=1000 < cost → no buy (level=2.5)', near(S().territoryLevel, 2.5));
}

// --- F6: fractional science (science=1.5, level=0) ---
{
    // sci=1.5, level=0: cost=lit(0)=1, sci>=cost → level 0→1, sci 1.5→0.5
    set({ science: 1.5, literacyLevel: 0 });
    API.buyLiteracy();
    check('F6a: sci=1.5 level=0 → level=1', near(S().literacyLevel, 1));
    check('F6b: sci=1.5 level=0 → sci=0.5', near(S().science, 0.5));
    // sci=0.5, level=0: cost=1 > sci → no buy
    set({ science: 0.5, literacyLevel: 0 });
    API.buyLiteracy();
    check('F6c: sci=0.5 level=0 < cost=1 → no buy (level=0)', near(S().literacyLevel, 0));
    check('F6d: sci=0.5 level=0 < cost=1 → sci не тронут', near(S().science, 0.5));
}

// --- F7: fractional science с fractional level ---
{
    // sci=50, level=0.5: cost=lit(0.5)=3.16 → level 0.5→1.5, sci 50→46.84
    set({ science: 50, literacyLevel: 0.5 });
    API.buyLiteracy();
    check('F7a: sci=50 level=0.5 → level=1.5', near(S().literacyLevel, 1.5));
    check('F7b: sci=50 level=0.5 → sci=50-3.162≈46.84', near(S().science, 50 - Math.sqrt(10)));
}

// --- F8: MAX_LEVEL с fractional level (level=399.5) ---
{
    // level=399.5 < MAX_LEVEL=400 → buy разрешён (cost=lit(399.5)=10^399.5, sci=1e300 < cost → no buy)
    set({ science: 1e300, literacyLevel: 399.5 });
    API.buyLiteracy();
    check('F8a: level=399.5 sci=1e300 < cost=10^399.5 → no buy', near(S().literacyLevel, 399.5));
    // level=400 (max) → no buy (guard)
    set({ science: 1e300, literacyLevel: 400 });
    API.buyLiteracy();
    check('F8b: level=400 (max) → no buy', near(S().literacyLevel, 400));
}

// --- F9: fractional level не ломает последовательные покупки ---
{
    // level=0.5, sci=1000: buy×3 → level 0.5→1.5→2.5→3.5
    set({ science: 1000, literacyLevel: 0.5 });
    API.buyLiteracy();
    API.buyLiteracy();
    API.buyLiteracy();
    check('F9a: level=0.5 sci=1000 buy×3 → level=3.5', near(S().literacyLevel, 3.5));
    // sci: 1000 - lit(0.5) - lit(1.5) - lit(2.5) = 1000 - 3.16 - 31.62 - 316.23 = 649.0
    const expectedSci = 1000 - Math.sqrt(10) - Math.pow(10, 1.5) - Math.pow(10, 2.5);
    check('F9b: level=0.5 sci=1000 buy×3 → sci≈649.0', near(S().science, expectedSci));
}

// --- F10: purity — fractional level не мутирует другие поля ---
{
    set({ science: 100, literacyLevel: 0.5, yieldLevel: 2.5, territoryLevel: 1.5 });
    API.buyLiteracy();
    check('F10a: buyLiteracy — yieldLevel не мутирован', near(S().yieldLevel, 2.5));
    check('F10b: buyLiteracy — territoryLevel не мутирован', near(S().territoryLevel, 1.5));
}

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
process.exit(failures ? 1 : 0);