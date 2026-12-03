// v12.58: core.js renderCore* boundary-тесты — P1-P6 (people/resources/equipment/prestige/tick/version).
// Файл: js/tests/core_render_boundary.js
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, setLastTick: lt => { lastTick = lt; }, renderCorePeople, renderCoreResources, renderCoreScience, renderCoreEquipment, renderCorePrestige, renderCoreTick, renderCoreVersion, fmtMult, getLaborEff, prestigeMult, CONFIG: () => CONFIG }');
const C = API.CONFIG();

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const BASE_LT = { science: 0, people: 0, net: 0, produced: 0, consumption: 0, tick: 0 };

// P1: renderCorePeople — people min (0), labor-days, Δ=0 neutral
{
    API.setLastTick({ ...BASE_LT, people: 0 });
    API.setState({ ...API.DEFAULT(), people: 0, literacyLevel: 0, tick: 0 });
    API.renderCorePeople(false, {people: 0, sci: 0});
    check('P1 renderCorePeople: people=0 → #people "0"', String(API.__els['people'].textContent) === '0');
    check('P1 renderCorePeople: labor-days = 0×1.00 = "0"', String(API.__els['labor-days'].textContent) === '0');
    check('P1 renderCorePeople: Δ=0 → — (v12.92)', API.__els['people-d'].textContent === '—');
}

// P1b: renderCorePeople — labor = eff (literacy=1 → 1.01)
{
    API.setLastTick({ ...BASE_LT, people: 50 });
    API.setState({ ...API.DEFAULT(), people: 50, literacyLevel: 1, tick: 0 });
    API.renderCorePeople(false, {people: 0, sci: 0});
    check('P1b renderCorePeople: #labor = fmtMult(1.01) = "1.01"', String(API.__els['labor'].textContent) === API.fmtMult(1 + 1 * C.LIT.STEP));
    check('P1b renderCorePeople: labor-days = 50×1.01 = "50.50"', String(API.__els['labor-days'].textContent) === '50.50');
}

// P2: renderCoreResources — science floor, tick
{
    API.setState({ ...API.DEFAULT(), science: 77.9, tick: 9 });
    API.renderCoreResources({ produced: 0, consumption: 0, netSurplus: 0 });
    check('P2 renderCoreResources: #science = 77.9 → "77.90" (fmtTick, v12.110)', String(API.__els['science'].textContent) === '77.90');
    check('P2 renderCoreResources: #tick = 9', String(API.__els['tick'].textContent) === '9');
}

// P2b: renderCoreScience — science=0 → "0"
{
    API.setState({ ...API.DEFAULT(), science: 0 });
    API.renderCoreScience();
    check('P2b renderCoreScience: science=0 → "0"', String(API.__els['science'].textContent) === '0');
}

// P3: renderCoreEquipment — people=0 (guard Math.max(1,0)), stickConsumption=0
{
    API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 0 });
    API.renderCoreEquipment();
    check('P3 renderCoreEquipment: people=0, ww=0 → 0% (guard)', String(API.__els['stickTicks'].textContent) === '0%' && API.__els['eq-fill'].style.width === '0%');
}

// P3b: renderCoreEquipment — ww>0, people=100 → eq = min(ww×PER_WORKER, 100, cap)/100
{
    const foodCap = API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10, territoryLevel: 0 });
    API.renderCoreEquipment();
    // stickProduction = min(10×PER_WORKER, 100); stickConsumption = min(prod, 100, foodCapSlots)
    const eq = API.__els['stickTicks'].textContent;
    check('P3b renderCoreEquipment: eqPct 0-100%', /^\d+%$/.test(eq) && parseInt(eq) >= 0 && parseInt(eq) <= 100);
    check('P3b renderCoreEquipment: eq-fill width == stickTicks', API.__els['eq-fill'].style.width === eq);
}

// P4: renderCorePrestige — N=0 → ×1.00 (N=0), N=2 → ×1.50 (N=2)
{
    API.setState({ ...API.DEFAULT(), prestige: 0 });
    API.renderCorePrestige();
    check('P4 renderCorePrestige: N=0 → "×1.00 (N=0)"', String(API.__els['prestige'].textContent) === '×' + API.fmtMult(1) + ' (N=0)');
    API.setState({ ...API.DEFAULT(), prestige: 2 });
    API.renderCorePrestige();
    check('P4 renderCorePrestige: N=2 → "×1.50 (N=2)"', String(API.__els['prestige'].textContent) === '×' + API.fmtMult(1 + 2 * C.PRESTIGE.MULT_STEP) + ' (N=2)');
}

// P5: renderCoreVersion — #version = "Society v..."
{
    API.renderCoreVersion();
    check('P5 renderCoreVersion: #version = "Society ' + C.VERSION + '"', String(API.__els['version'].textContent) === 'Society ' + C.VERSION);
    check('P5 renderCoreVersion: title = "Society ' + C.VERSION + '"', API.document.title === 'Society ' + C.VERSION);
}

// P6: renderCoreTick — tick дробный (fmtTick не используется — state.tick как есть)
{
    API.setState({ ...API.DEFAULT(), tick: 0 });
    API.renderCoreTick();
    check('P6 renderCoreTick: tick=0 → "0"', String(API.__els['tick'].textContent) === '0');
    API.setState({ ...API.DEFAULT(), tick: 12345 });
    API.renderCoreTick();
    check('P6 renderCoreTick: tick=12345 → "12345"', String(API.__els['tick'].textContent) === '12345');
}

console.log('core_render_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);
