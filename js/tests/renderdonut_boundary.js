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

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);