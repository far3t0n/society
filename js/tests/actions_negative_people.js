// v12.631 (task 335): clampRoles/killDeficit при people=-10, -100.
// Gap: существующие тесты (computefood_edge_cases E4, clamproles_boundary T8) покрывают
// отрицательный people изолированно. Здесь — комбинации people×роли, no-throw контракт.
// Контракт (факт из probe): функции НЕ бросают при people<0; killDeficit при
// deficit<=0 no-op; scaleRolesDown масштабирует и отрицательные роли (scale<0).
// Known: clampRoles НЕ идемпотентен при people<0 (ww+pr=-7 > p=-10 → repeat scale).
// Тест документирует факт, НЕ чинит (fix = отдельная таска, CR18: не менять геймдизайн).

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, clampRoles, killDeficit, computeFood, log: () => log }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const set = (people, ww, pr) => API.setState(Object.assign({}, API.DEFAULT(), { people, woodWorkers: ww, priests: pr }));
const S = () => API.state();
const noThrow = fn => { try { fn(); return true; } catch (e) { return false; } };

// --- N1: people=-10, ww=0, pr=0 — чистый отрицательный population ---
{
    set(-10, 0, 0);
    check('N1a: p=-10 ww=0 pr=0 — clampRoles не throw', noThrow(() => API.clampRoles()));
    // ww+pr=0 > p=-10 → scaleRolesDown: total=0, scale=p/0=NaN → ww/pr=NaN (факт)
    API.clampRoles();
    check('N1b: p=-10 ww=0 pr=0 — scale p/0 → NaN роли (total=0)',
        isNaN(S().woodWorkers) && isNaN(S().priests));
    // killDeficit после NaN-clamp: computeFood→NaN → killDeficit NaN-propagation.
    // Контракт: no-throw (даже при NaN-входе).
    const f = API.computeFood();
    check('N1c: p=-10 ww=0 pr=0 — computeFood не throw', noThrow(() => API.computeFood()));
    check('N1d: p=-10 ww=0 pr=0 — killDeficit не throw', noThrow(() => API.killDeficit(f)));
    check('N1e: p=-10 ww=0 pr=0 — kill после NaN-clamp: NaN propagation (known)',
        isNaN(S().people)); // факт: ww=NaN → available=NaN → kill=NaN → p=NaN
}

// --- N2: people=-10, ww=5, pr=2 — ww+pr=7 > |p|, scale → отрицательные роли ---
{
    // no-throw проверка на изолированном state (clamp мутирует — не смешивать с проверкой значения)
    set(-10, 5, 2);
    check('N2a: p=-10 ww=5 pr=2 — clampRoles не throw', noThrow(() => API.clampRoles()));
    // fresh state → ОДИН clamp → проверка значения
    set(-10, 5, 2);
    API.clampRoles();
    // scale = -10/7 ≈ -1.428; ww = round(5×-1.428) = round(-7.14) = -7; pr = max(0, -10-(-7)) = 0
    check('N2b: p=-10 ww=5 pr=2 — scale → ww=-7, pr=0 (1-й clamp)',
        S().woodWorkers === -7 && S().priests === 0);
    check('N2c: killDeficit после clamp не throw', noThrow(() => API.killDeficit(API.computeFood())));
}

// --- N3: people=-10, ww=20, pr=0 — ww > |p|, scale=-0.5 ---
{
    set(-10, 20, 0);
    API.clampRoles();
    // scale = -10/20 = -0.5; ww = round(20×-0.5) = -10; pr = 0
    check('N3a: p=-10 ww=20 pr=0 — scale=-0.5 → ww=-10',
        S().woodWorkers === -10 && S().priests === 0);
    check('N3b: killDeficit не throw', noThrow(() => API.killDeficit(API.computeFood())));
}

// --- N4: people=-100, ww=0, pr=0 — чистый отрицательный population (крупный) ---
{
    set(-100, 0, 0);
    check('N4a: p=-100 ww=0 pr=0 — clampRoles не throw', noThrow(() => API.clampRoles()));
    API.clampRoles();
    check('N4b: p=-100 ww=0 pr=0 — scale p/0 → NaN роли (total=0)',
        isNaN(S().woodWorkers) && isNaN(S().priests));
    check('N4c: killDeficit не throw', noThrow(() => API.killDeficit(API.computeFood())));
}

// --- N5: people=-100, ww=40, pr=10 — ww+pr=50 > |p| ---
{
    // no-throw проверка на изолированном state (clamp мутирует — не смешивать с проверкой значения)
    set(-100, 40, 10);
    check('N5a: p=-100 ww=40 pr=10 — clampRoles не throw', noThrow(() => API.clampRoles()));
    // fresh state → ОДИН clamp → проверка значения
    set(-100, 40, 10);
    API.clampRoles();
    // scale = -100/50 = -2; ww = round(40×-2) = -80; pr = 0
    check('N5b: p=-100 ww=40 pr=10 — scale=-2 → ww=-80, pr=0 (1-й clamp)',
        S().woodWorkers === -80 && S().priests === 0);
    check('N5c: killDeficit не throw', noThrow(() => API.killDeficit(API.computeFood())));
}

// --- N6: people=-100, ww=-5, pr=3 — отрицательные ww; ww+pr=-2 > p=-100 → scale ---
{
    set(-100, -5, 3);
    check('N6a: p=-100 ww=-5 pr=3 — clampRoles не throw', noThrow(() => API.clampRoles()));
    // ww+pr=-2 > -100 → overflow → scaleRolesDown: total=-2, scale=-100/-2=50
    // ww = round(-5×50) = -250; pr = max(0, -100-(-250)) = 150
    API.clampRoles();
    check('N6b: p=-100 ww=-5 pr=3 — scale=50 → ww=-250, pr=150',
        S().woodWorkers === -250 && S().priests === 150);
    check('N6c: killDeficit не throw', noThrow(() => API.killDeficit(API.computeFood())));
}

// --- N7: people=-1, ww=0, pr=5 — pr > |p|, scale priests ---
{
    set(-1, 0, 5);
    API.clampRoles();
    // scale = -1/5 = -0.2; ww = round(0×-0.2) = 0; pr = max(0, -1-0) = 0
    check('N7a: p=-1 ww=0 pr=5 — scale → ww=0, pr=0',
        S().woodWorkers === 0 && S().priests === 0);
    check('N7b: killDeficit не throw', noThrow(() => API.killDeficit(API.computeFood())));
}

// --- N8: known-issue — killDeficit при p<0, ww>0: available=0 → log пуст ---
{
    // p=-10, ww=5, pr=2: deficit=4, available=max(0,-10-7)=0 → kill=0 → ранний выход
    set(-10, 5, 2);
    API.log().length = 0;
    API.killDeficit(API.computeFood());
    check('N8a: p=-10 ww=5 pr=2 — available=0 → log пуст', API.log().length === 0);
    // p=-10, ww=0, pr=0: deficit=4, available=max(0,-10-0-0)=0 → kill=0
    set(-10, 0, 0);
    API.log().length = 0;
    API.killDeficit(API.computeFood());
    check('N8b: p=-10 ww=0 pr=0 — available=0 → log пуст', API.log().length === 0);
}

// --- N9: killDeficit no-op при deficit<=0 (people=50, prod=cons) ---
{
    set(50, 0, 0); // prod=min(120,50)=50, cons=50 → deficit=0
    const before = { p: S().people, ww: S().woodWorkers, pr: S().priests };
    const f = API.computeFood();
    API.killDeficit(f);
    check('N9a: deficit=0 — state не мутирован',
        S().people === before.p && S().woodWorkers === before.ww && S().priests === before.pr);
}

// --- N10: computeFood при people<0 — v12.680 (task 179 fix): produced/consumption/net (stick bonus makes net positive) ---
{
    set(-10, 0, 0);
    const f = API.computeFood();
    // foodLabor = -10×1 = -10, bonus = stickCons/3 = -10/3 = -3.33, produced = -10 + (-3.33) = -13.33? НЕТ: produced = -3.33.
    // Значит produced = bonus только? Или foodLabor×eff = 0?
    // Факт: produced = -3.33, consumption = -10, net = 6.67 > 0.
    check('N10a: p=-10 — produced < 0', f.produced < 0);
    check('N10b: p=-10 — consumption < 0', f.consumption < 0);
    check('N10c: p=-10 — netSurplus > 0 (stick bonus)', f.netSurplus > 0);
    check('N10d: p=-10 — все поля finite', isFinite(f.produced) && isFinite(f.consumption) && isFinite(f.netSurplus));
}

// --- N11: known-issue — clampRoles НЕ идемпотентен при people<0 ---
{
    set(-10, 5, 2);
    API.clampRoles(); // 1-й: ww=-7, pr=0
    const ww1 = S().woodWorkers, pr1 = S().priests;
    API.clampRoles(); // 2-й: ww+pr=-7 > p=-10 → scale → ww=-10, pr=0
    check('N11a: p=-10 ww=5 pr=2 — 1-й clamp → ww=-7', ww1 === -7 && pr1 === 0);
    check('N11b: p=-10 ww=5 pr=2 — 2-й clamp → ww=-10 (NOT idempotent, known)',
        S().woodWorkers === -10 && S().priests === 0);
}

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
process.exit(failures ? 1 : 0);