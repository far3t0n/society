// test-gametick-save-contract (v12.233): gameTick → saveState() каждый тик —
// localStorage синхронен со state после тика (прямое покрытие контракта save).
// Gap: gameflow_boundary/pipeline проверяют state, не save; resetgame I6 — save после reset.
// Код game.js НЕ тронут — только тестовое покрытие.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, EPS: () => CONFIG.UI.EPSILON, gameTick, saveState, SAVE_KEY: () => CONFIG.SAVE_KEY() }');
const localStorage = API.localStorage;
const EPS = API.EPS();
let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
const saved = () => JSON.parse(localStorage.getItem(API.SAVE_KEY()));

// S1: gameTick ×1 → save вызван, saved.tick === state.tick
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    API.gameTick();
    const sv = saved();
    check('S1a: gameTick ×1 — save записан (не null)', sv !== null && sv !== undefined);
    check('S1b: saved.tick === state.tick (1)', sv.tick === API.state().tick && sv.tick === 1);
}

// S2: gameTick ×3 → saved.tick === 3 (накопление, не stale)
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 0 });
    for (let i = 0; i < 3; i++) API.gameTick();
    check('S2: gameTick ×3 — saved.tick === 3', saved().tick === 3);
}

// S3: saved.people/science round-trip — равны state после тика
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 130, territoryLevel: 1, literacyLevel: 10 });
    API.gameTick();
    const sv = saved();
    const st = API.state();
    check('S3a: saved.people === state.people', sv.people === st.people);
    check('S3b: saved.science === state.science', Math.abs(sv.science - st.science) < EPS);
}

// S4: SAVE_KEY структура — society_save_v<major>, major из VERSION (savekey_boundary контракт)
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 100 });
    API.gameTick();
    const major = API.CONFIG().VERSION.match(/^v(\d+)/)[1];
    check('S4: ключ = society_save_v' + major, localStorage.getItem('society_save_v' + major) !== null);
}

// S5: wall (p=cap) — save всё равно происходит (tick инкрементится, save каждый тик)
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 120, woodWorkers: 0, priests: 0 }); // p=cap terr0
    API.gameTick();
    const sv = saved();
    check('S5: wall p=120 — save есть, tick=1, people=120', sv !== null && sv.tick === 1 && sv.people === 120);
}

// S6: idempotent — 2 тика с одинаковым wall-state → saved reflects последний (tick=2)
{
    localStorage._d = {};
    API.setState({ ...API.DEFAULT(), people: 120 });
    API.gameTick();
    API.gameTick();
    const sv = saved();
    check('S6: 2 тика wall — saved.tick === 2, people === 120', sv.tick === 2 && sv.people === 120);
}

console.log('---');
console.log('test_gametick_save_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
process.exit(failures ? 1 : 0);