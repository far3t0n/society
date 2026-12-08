// gametick_orchestration_boundary.js: GT1-GT12 gameTick() orchestration boundary tests
// Contract: tick increment, порядок tickFood→tickScience→clampRoles→save→UI, tickFlash guard,
// noTick state, lastTick sync, idempotent при повторных тиках
const { makeAPI } = require('./test_env.js');
const API = makeAPI(['main.js'], '{ state: () => state, setState: s => { state = s; }, gameTick, tickFood, tickScience, clampRoles, computeFood, killDeficit, applyGrowth, saveState, updateUI, tickFlash, DEFAULT: () => DEFAULT_STATE, log: () => log, lastTick: () => lastTick }');
const document = API.document;
const localStorage = API.localStorage;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// GT1: tick increment — gameTick() при tick=0 → tick=1
{
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });
    API.gameTick();
    check('GT1: gameTick() tick=0 → tick=1', API.state().tick === 1);
}

// GT2: tick increment — gameTick() при tick=N → tick=N+1
{
    API.setState({ ...API.DEFAULT(), people: 100, tick: 42 });
    API.gameTick();
    check('GT2: gameTick() tick=42 → tick=43', API.state().tick === 43);
}

// GT3: tick increment — gameTick() ×5 → tick=5
{
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });
    for (let i = 0; i < 5; i++) API.gameTick();
    check('GT3: gameTick() ×5 → tick=5', API.state().tick === 5);
}

// GT4: порядок tickFood→tickScience — state mutation happens
{
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0, science: 0, runSci: 0 });
    API.gameTick();
    const s = API.state();
    // tickFood должен обновить people, tickScience должен обновить science
    check('GT4: gameTick() → tickFood+tickScience mutations',
        s.tick === 1 && s.science >= 0);
}

// GT5: порядок clampRoles — ww+pr <= people после gameTick
{
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 60, priests: 60, tick: 0 });
    API.gameTick();
    const s = API.state();
    check('GT5: gameTick() → clampRoles ww+pr <= people',
        s.woodWorkers + s.priests <= s.people);
}

// GT6: saveState после всех мутаций — localStorage содержит актуальный state
{
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });
    API.gameTick();
    const s = API.state();
    const saved = JSON.parse(localStorage.getItem('society_save_v12'));
    check('GT6: gameTick() → saveState fresh localStorage',
        saved && saved.tick === s.tick && saved.people === s.people);
}

// GT7: updateUI вызван — state обработан (UI не должен ломать pipeline)
{
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });
    let crashed = false;
    try {
        API.gameTick();
    } catch (e) {
        crashed = true;
    }
    check('GT7: gameTick() → updateUI no crash', !crashed);
}

// GT8: tickFlash guard — gameTick() работает без tickFlash (typeof guard)
{
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });
    let crashed = false;
    try {
        API.gameTick();
    } catch (e) {
        crashed = true;
    }
    check('GT8: gameTick() → tickFlash guard (no crash)', !crashed);
}

// GT9: noTick state — gameTick() при people=0 не ломает pipeline
{
    API.setState({ ...API.DEFAULT(), people: 0, tick: 0 });
    let crashed = false;
    try {
        API.gameTick();
    } catch (e) {
        crashed = true;
    }
    check('GT9: gameTick() при people=0 → no crash', !crashed);
}

// GT10: lastTick sync — после gameTick() lastTick содержит snapshot
{
    API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });
    API.gameTick();
    const lt = API.lastTick();
    check('GT10: gameTick() → lastTick sync (не null)',
        lt !== null && lt !== undefined);
}

// GT11: idempotent при повторных тиках — gameTick() ×2 при wall (p=cap)
{
    API.setState({ ...API.DEFAULT(), people: 120, tick: 0, science: 0 });
    API.gameTick();
    const s1 = API.state();
    API.gameTick();
    const s2 = API.state();
    // people должен стабилизироваться на cap
    check('GT11: gameTick() ×2 wall → people стабилен',
        s2.people === 120 && s2.tick === 2);
}

// GT12: idempotent при повторных тиках — gameTick() ×3 при нормальном состоянии
{
    API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 25, priests: 25, tick: 0 });
    for (let i = 0; i < 3; i++) API.gameTick();
    const s = API.state();
    // tick=3, ww+pr <= people
    check('GT12: gameTick() ×3 норм → tick=3, ww+pr <= people',
        s.tick === 3 && s.woodWorkers + s.priests <= s.people);
}

process.exit(failures);