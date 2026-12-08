// test-renderdonut-boundary: renderDonut — DOM-рендер donut-графа.
// Gap: donut_math.js покрывает математику (donutFoodPct/WoodPct/Gradient),
// core_render.js — throw-кейсы. Но рендер (style/textContent/classList) не покрыт.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderDonut, donutEls, EPS: () => CONFIG.UI.EPSILON }');
const document = API.document;
const __els = API.__els;

let failures = 0;
function check(name, cond, detail='') { 
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : '')); 
    if (!cond) failures++; 
}

// R1: p=100, cap=120, ww=0 → dd-still активен (беспокойный пульс)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    check('R1: p=100 cap=120 ww=0 → dd-still класс активен', 
        __els['donut'].className.includes('dd-still'), 
        'className=' + __els['donut'].className);
}

// R2: p=100, cap=120, ww=10 → dd-still НЕ активен (дуга ползёт)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    check('R2: p=100 cap=120 ww=10 → dd-still НЕ активен', 
        !__els['donut'].className.includes('dd-still'), 
        'className=' + __els['donut'].className);
}

// R3: p=0, cap=120 → food=0%
{
    API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    const bg = __els['donut'].style.background;
    check('R3: p=0 cap=120 → conic-gradient с 0%', 
        bg.includes('0% 0%') || bg.includes('0% 0%'), 
        'bg=' + bg);
}

// R4: p=120, cap=120 → food=100% (clamp)
{
    API.setState({ ...API.DEFAULT(), people: 120, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    const bg = __els['donut'].style.background;
    check('R4: p=120 cap=120 → conic-gradient 0-100', 
        bg.includes('0% 100%'), 
        'bg=' + bg);
}

// R5: donut.style.background содержит conic-gradient
{
    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    check('R5: donut.style.background — conic-gradient', 
        __els['donut'].style.background.includes('conic-gradient'), 
        'bg=' + __els['donut'].style.background);
}

// R6: foodEl.textContent — fmtTick(people)/fmtFloor(cap)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    check('R6: donut-food.textContent = "100/120"', 
        __els['donut-food'].textContent === '100/120', 
        'text=' + __els['donut-food'].textContent);
}

// R7: woodEl.textContent — production/consumption
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    // production = min(ww*4, people) = min(40, 100) = 40
    // consumption = min(40, 100, 120) = 40
    check('R7: donut-wood.textContent = "40/40"', 
        __els['donut-wood'].textContent === '40/40', 
        'text=' + __els['donut-wood'].textContent);
}

// R8: ww=0 → production=0, consumption=0
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    check('R8: donut-wood.textContent = "0/0" (ww=0)', 
        __els['donut-wood'].textContent === '0/0', 
        'text=' + __els['donut-wood'].textContent);
}

// R9: дробный people (v12.92) → fmtTick
{
    API.setState({ ...API.DEFAULT(), people: 100.5, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    check('R9: people=100.5 → food text "100.50/120" (fmtTick)', 
        __els['donut-food'].textContent === '100.50/120', 
        'text=' + __els['donut-food'].textContent);
}

// R10: cap дробный (yield) → fmtFloor
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, territoryLevel: 1, yieldLevel: 5 });
    // cap = 120 * (1 + 5*0.01) = 126
    API.renderDonut(126);
    check('R10: cap=126 → food text "100/126" (fmtFloor)', 
        __els['donut-food'].textContent === '100/126', 
        'text=' + __els['donut-food'].textContent);
}

// R11: p > cap → food=100% (clamp, не overflow)
{
    API.setState({ ...API.DEFAULT(), people: 150, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    const bg = __els['donut'].style.background;
    check('R11: p=150 cap=120 → food 100% (clamp)', 
        bg.includes('0% 100%'), 
        'bg=' + bg);
}

// R12: ww=30, p=100 → production=100 (не 120), consumption=100
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    // production = min(30*4, 100) = 100
    // consumption = min(100, 100, 120) = 100
    check('R12: ww=30 p=100 → wood text "100/100"', 
        __els['donut-wood'].textContent === '100/100', 
        'text=' + __els['donut-wood'].textContent);
}

// === v12.356: Edge-кейсы E1-E10 (tasks/test-renderdonut-edge-boundary) ===

// E1: p=0, cap=0 → guard (pct(0,0)=NaN, fmtFloor(0)=0 → text "0/0", bg с NaN% — факт: clamp не спасает от 0/0)
{
    API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(0);
    check('E1: p=0 cap=0 → food text "0/0" (fmtFloor)', 
        __els['donut-food'].textContent === '0/0', 
        'text=' + __els['donut-food'].textContent);
}

// E2: p=NaN → fmtTick(NaN) = "NaN" (не throw)
{
    API.setState({ ...API.DEFAULT(), people: NaN, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    check('E2: p=NaN → food text "NaN/120" (не throw)', 
        __els['donut-food'].textContent === 'NaN/120', 
        'text=' + __els['donut-food'].textContent);
}

// E3: p=Infinity → fmtTick(Inf) = "Infinity"
{
    API.setState({ ...API.DEFAULT(), people: Infinity, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    check('E3: p=Infinity → food text "Infinity/120"', 
        __els['donut-food'].textContent === 'Infinity/120', 
        'text=' + __els['donut-food'].textContent);
}

// E4: cap=0.5 (дробный <1) → p=0.3 → pct(0.3,0.5)=60%, food text "0.30/0" (fmtFloor)
{
    API.setState({ ...API.DEFAULT(), people: 0.3, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(0.5);
    const bg = __els['donut'].style.background;
    check('E4: p=0.3 cap=0.5 → food 60% + text "0.30/0"', 
        bg.includes('0% 60%') && __els['donut-food'].textContent === '0.30/0', 
        'bg=' + bg + ' text=' + __els['donut-food'].textContent);
}

// E5: ww=0.5, p=0.5 → stickProduction=min(0.5*4,0.5)=0.5 (people-limited), consumption=min(0.5,0.5,120)=0.5
{
    API.setState({ ...API.DEFAULT(), people: 0.5, woodWorkers: 0.5, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    check('E5: ww=0.5 p=0.5 → wood text "0.5/0.5" (people-limited)', 
        __els['donut-wood'].textContent === '0.5/0.5', 
        'text=' + __els['donut-wood'].textContent);
}

// E6: p=1e6 (overflow) → fmtTick(1e6) = "1000000" (без exponential)
{
    API.setState({ ...API.DEFAULT(), people: 1e6, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    check('E6: p=1e6 → food text "1000000/120"', 
        __els['donut-food'].textContent === '1000000/120', 
        'text=' + __els['donut-food'].textContent);
}

// E7: p=0.1 (очень малый) → fmtTick(0.1) = "0.10" (>EPSILON)
{
    API.setState({ ...API.DEFAULT(), people: 0.1, woodWorkers: 0, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    check('E7: p=0.1 → food text "0.10/120" (fmtTick)', 
        __els['donut-food'].textContent === '0.10/120', 
        'text=' + __els['donut-food'].textContent);
}

// E8: idempotent ×2 (повторный вызов → те же style/textContent)
{
    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 10, territoryLevel: 0, yieldLevel: 0 });
    API.renderDonut(120);
    const bg1 = __els['donut'].style.background;
    const text1 = __els['donut-food'].textContent;
    API.renderDonut(120);
    check('E8: idempotent ×2 → same background+textContent', 
        bg1 === __els['donut'].style.background && text1 === __els['donut-food'].textContent,
        'bg1=' + bg1 + ' bg2=' + __els['donut'].style.background);
}

// E9: purity (state не мутируется после renderDonut)
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 20, territoryLevel: 0, yieldLevel: 0 });
    const before = { people: API.state().people, ww: API.state().woodWorkers };
    API.renderDonut(120);
    const s1 = API.state();
    check('E9: purity → state не мутирован', 
        s1.people === before.people && s1.woodWorkers === before.ww,
        'people=' + s1.people + ' ww=' + s1.woodWorkers);
}

// E10: donutEls guard 4-й вызов (после 3 throw в core_render.js T2)
{
    // 4-й вызов после 3 throw → guard работает (не crash)
    try {
        API.renderDonut(120);
        check('E10: 4-й вызов donutEls guard → не crash', true);
    } catch (e) {
        check('E10: 4-й вызов donutEls guard → throw unexpected', false, e.message);
    }
}

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
