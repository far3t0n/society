// v12.114: core.js renderCoreEquipment boundary — E1-E10 (eq/eqPct/eq-fill/eq-0, wall/cap/guard/дробный).
// Файл: js/tests/equipment_boundary.js
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderCoreEquipment, stickProduction, stickConsumption, computeFood, foodCapSlots, CONFIG: () => CONFIG }');
const C = API.CONFIG();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// helper: state с заданными people/ww (terr=0, yld=0 → cap=120)
function st(people, ww) {
    API.setState({ ...API.DEFAULT(), people, woodWorkers: ww, territoryLevel: 0, yieldLevel: 0 });
}
function eqState() {
    // v12.475: renderCoreEquipment принимает stickCons (единый computed value, computeFood().stickConsumption)
    const stickCons = API.computeFood ? API.computeFood().stickConsumption : API.stickConsumption();
    API.renderCoreEquipment(stickCons);
    const txt = String(API.__els['stickTicks'].textContent);
    const width = API.__els['eq-fill'].style.width;
    const eq0 = API.__els['eq-fill'].classList._set.has('eq-0');
    return { txt, width, eq0 };
}

// E1: ww=10, people=100 → prod=min(40,100)=40, cons=40, eq=0.4 → "40%"
{
    st(100, 10);
    check('E1 stickProduction: min(10×4, 100) = 40', API.stickProduction() === 40);
    check('E1 stickConsumption: 40', API.stickConsumption() === 40);
    const e = eqState();
    check('E1 #stickTicks = "40%"', e.txt === '40%');
    check('E1 eq-fill width = "40%"', e.width === '40%');
    check('E1 eq-0 отсутствует (40% > 0)', !e.eq0);
}

// E2: people=20, ww=10 → prod=min(40,20)=20, eq=20/20=1.0 → "100%" (wall-кламп)
{
    st(20, 10);
    check('E2 stickProduction: min(40, 20) = 20 (wall = people)', API.stickProduction() === 20);
    const e = eqState();
    check('E2 #stickTicks = "100%" (eq = 1.0, wall)', e.txt === '100%');
    check('E2 eq-fill width = "100%"', e.width === '100%');
    check('E2 eq-0 отсутствует (100%)', !e.eq0);
}

// E3: people=1, ww=10 → prod=min(40,1)=1, cons=1, eq=1/max(1,1)=1.0 → "100%"
{
    st(1, 10);
    check('E3 stickProduction: min(40, 1) = 1', API.stickProduction() === 1);
    check('E3 stickConsumption: 1', API.stickConsumption() === 1);
    const e = eqState();
    check('E3 #stickTicks = "100%" (eq = 1/1, guard max(1,1))', e.txt === '100%');
    check('E3 eq-fill width = "100%"', e.width === '100%');
}

// E4: people=0 → prod=0, cons=0, eq=0/max(1,0)=0 → "0%" + eq-0
{
    st(0, 10);
    check('E4 stickProduction: min(40, 0) = 0', API.stickProduction() === 0);
    check('E4 stickConsumption: 0', API.stickConsumption() === 0);
    const e = eqState();
    check('E4 #stickTicks = "0%" (guard max(1,0) — не NaN)', e.txt === '0%');
    check('E4 eq-fill width = "0%"', e.width === '0%');
    check('E4 eq-0 true (0% — пульсирующая линия, v12.92)', e.eq0);
}

// E5: people=500, ww=10 → prod=40, eq=40/500=0.08 → "8%"
{
    st(500, 10);
    check('E5 stickProduction: min(40, 500) = 40', API.stickProduction() === 40);
    const e = eqState();
    check('E5 #stickTicks = "8%" (eq = 0.08)', e.txt === '8%');
    check('E5 eq-fill width = "8%"', e.width === '8%');
    check('E5 eq-0 отсутствует (8%)', !e.eq0);
}

// E6: people=30, ww=10 → prod=min(40,30)=30, eq=30/30=1.0 → "100%" (exact wall)
{
    st(30, 10);
    check('E6 stickProduction: min(40, 30) = 30', API.stickProduction() === 30);
    const e = eqState();
    check('E6 #stickTicks = "100%" (exact wall: prod = people)', e.txt === '100%');
}

// E7: people=120, ww=10, cap=120 → cons=40, eq=40/120=0.333 → round → "33%"
{
    st(120, 10);
    check('E7 foodCapSlots: 120 (terr=0, yld=0)', API.foodCapSlots() === 120);
    check('E7 stickConsumption: min(40, 120, 120) = 40', API.stickConsumption() === 40);
    const e = eqState();
    check('E7 #stickTicks = "33%" (eq = 0.333 → round 33)', e.txt === '33%');
    check('E7 eq-fill width = "33%"', e.width === '33%');
}

// E8: people=40, ww=10 → prod=min(40,40)=40, eq=40/40=1.0 → "100%" (prod = people exact)
{
    st(40, 10);
    check('E8 stickProduction: min(40, 40) = 40 (exact)', API.stickProduction() === 40);
    const e = eqState();
    check('E8 #stickTicks = "100%" (prod = people = 40)', e.txt === '100%');
}

// E9: people=100, ww=1 → prod=4, eq=4/100=0.04 → "4%"
{
    st(100, 1);
    check('E9 stickProduction: 1×4 = 4', API.stickProduction() === 4);
    const e = eqState();
    check('E9 #stickTicks = "4%" (eq = 0.04)', e.txt === '4%');
    check('E9 eq-fill width = "4%"', e.width === '4%');
}

// E10: инвариант eq-fill width === #stickTicks (все сценарии)
{
    for (const [p, w] of [[100,10],[20,10],[1,10],[0,10],[500,10],[30,10],[120,10],[40,10],[100,1]]) {
        st(p, w);
        const e = eqState();
        if (e.width !== e.txt) { check('E10 eq-fill width === stickTicks (p=' + p + ', ww=' + w + ')', false); break; }
    }
    st(7, 10);
    const e = eqState();
    check('E10 eq-fill width === stickTicks (все 9 сценариев + p=7: prod=7, eq=100%)', e.width === e.txt);
}

console.log('equipment_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
