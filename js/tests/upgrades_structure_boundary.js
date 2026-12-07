// v12.300 (test-upgrades-structure-boundary): UPGRADES (js/buttons.js) — структура таблицы.
// Gap: UPGRADES покрыта только косвенно через renderUpgradeButtons (G1-G5 DOM-эффекты).
// Прямой проверки структуры (поля, ленивость вызываемых) нет — 0 makeAPI-вызовов с UPGRADES.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ UPGRADES, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, literacyCost, territoryCost, yieldCost }');
const C = API.CONFIG();

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}
const base = () => API.DEFAULT();

// S1: UPGRADES — массив, length === 3
check('S1: UPGRADES массив length=3', Array.isArray(API.UPGRADES) && API.UPGRADES.length === 3);

// S2: порядок записей
{
    const btns = API.UPGRADES.map(u => u.btn);
    check('S2: порядок btn-literacy/btn-territory/btn-yield',
        btns[0] === 'btn-literacy' && btns[1] === 'btn-territory' && btns[2] === 'btn-yield', btns.join(','));
}

// S3: у каждой записи — 6 полей (типы)
{
    const fields = ['btn', 'costId', 'maxed', 'maxedText', 'costVal', 'costText'];
    const ok = API.UPGRADES.every(u => fields.every(f => f in u) &&
        typeof u.btn === 'string' && typeof u.costId === 'string' &&
        typeof u.maxed === 'function' && typeof u.maxedText === 'function' &&
        typeof u.costVal === 'function' && typeof u.costText === 'function');
    check('S3: 6 полей каждой записи, типы string/fn×4', ok);
}

// S4: costId 1:1 btn (префикс btn- → <name>-cost)
{
    const pairs = API.UPGRADES.map(u => u.btn + '→' + u.costId);
    check('S4: costId 1:1 btn',
        pairs.join(' ') === 'btn-literacy→literacy-cost btn-territory→territory-cost btn-yield→yield-cost', pairs.join(' '));
}

// S5: maxed/costVal/costText — функции (ленивые, v11.96 контракт)
{
    const lazy = API.UPGRADES.every(u => typeof u.maxed === 'function' && typeof u.costVal === 'function' && typeof u.costText === 'function');
    check('S5: maxed/costVal/costText — functions (ленивые)', lazy);
}

// S6: maxed() при level=0 → false (все 3)
{
    API.setState({ ...base(), literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    const res = API.UPGRADES.map(u => u.maxed());
    check('S6: level=0 → maxed()=false ×3', res.every(r => r === false), String(res));
}

// S7: maxed() при level=MAX_LEVEL → true (все 3); state читается на вызове
{
    API.setState({ ...base(), literacyLevel: C.LIT.MAX_LEVEL, territoryLevel: C.TERR.MAX_LEVEL, yieldLevel: C.YLD.MAX_LEVEL });
    const res = API.UPGRADES.map(u => u.maxed());
    check('S7: level=MAX → maxed()=true ×3', res.every(r => r === true), String(res));
}

// S8: costVal() level=0 → BASE_COST; level=1 → BASE×MULT
{
    API.setState({ ...base(), literacyLevel: 0, territoryLevel: 0, yieldLevel: 0 });
    const c0 = API.UPGRADES.map(u => u.costVal());
    check('S8a: level=0 → costVal = BASE (1/500/100)',
        c0[0] === C.LIT.BASE_COST && c0[1] === C.TERR.BASE_COST && c0[2] === C.YLD.BASE_COST, String(c0));
    API.setState({ ...base(), literacyLevel: 1, territoryLevel: 1, yieldLevel: 1 });
    const c1 = API.UPGRADES.map(u => u.costVal());
    check('S8b: level=1 → costVal = BASE×MULT (10/750/120)',
        c1[0] === C.LIT.BASE_COST * C.LIT.COST_MULT &&
        c1[1] === C.TERR.BASE_COST * C.TERR.COST_MULT &&
        c1[2] === C.YLD.BASE_COST * C.YLD.COST_MULT, String(c1));
}

// S9: ленивость — уровень меняется ПОСЛЕ создания массива → costVal отражает новый
{
    API.setState({ ...base(), literacyLevel: 0 });
    const before = API.UPGRADES[0].costVal(); // 1
    API.setState({ ...base(), literacyLevel: 3 });
    const after = API.UPGRADES[0].costVal(); // 1×10^3 = 1000
    check('S9: costVal ленив (state на момент вызова)', before === 1 && after === 1000, before + '→' + after);
}

// S10: maxedText() — непустые, содержат 'максимальный уровень'
{
    API.setState({ ...base() });
    const ok = API.UPGRADES.every(u => { const t = u.maxedText(); return typeof t === 'string' && t.includes('максимальный уровень'); });
    check('S10: maxedText непустые + «максимальный уровень» ×3', ok);
}

// S11: costText(200) — непустые, содержат 'наука'
{
    API.setState({ ...base() });
    const ok = API.UPGRADES.every(u => { const t = u.costText(200); return typeof t === 'string' && t.length > 0 && t.includes('наука'); });
    check('S11: costText(200) непустые + «наука» ×3', ok);
}

// S12: idempotent — 2× вызов maxed()/costVal() одинаковый
{
    API.setState({ ...base(), literacyLevel: 2 });
    const u = API.UPGRADES[0];
    check('S12: idempotent maxed()/costVal() ×2', u.maxed() === u.maxed() && u.costVal() === u.costVal());
}

if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('ALL PASS');