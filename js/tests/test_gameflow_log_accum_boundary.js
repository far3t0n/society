// test-gameflow-log-accumulation-boundary (v12.386, P3 generated): gameTick ×N — ЕДИНОЕ
// накопление log-событий через РЕАЛЬНЫЕ тики (kill/growth/wall).
// Gap: main_log_tick R1-R10 = ОДИНОЧНЫЕ тики; logmsg_limit L1-L4 = logMsg напрямую;
// logmsg_render_integration = logMsg→renderLog. Здесь — gameTick как источник:
// LOG_LIMIT enforcement через тики, tick-префиксы (уникальные, убывающие), смешанные тики.
// Код prod НЕ тронут — только тестовое покрытие.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, gameTick, log: () => log, CONFIG: () => CONFIG }');
const LOG_LIMIT = API.CONFIG().UI.LOG_LIMIT;

let failures = 0;
function check(name, cond, detail = '') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}
const fresh = () => makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, gameTick, log: () => log, CONFIG: () => CONFIG }');

// G1: 15 тиков growth (ww=20, sustained surplus) → log.length = LOG_LIMIT (10), не 15
// v12.680 (task 179): foodLabor() fix — ww=20 → foodLabor=80, produced=106.67, net=6.67 → growth.
{
    const A = fresh();
    A.setState({ ...A.DEFAULT(), people: 100, woodWorkers: 20, tick: 0 });
    for (let i = 0; i < 15; i++) A.gameTick();
    check('G1: 15 ticks growth → log.length = ' + LOG_LIMIT, A.log().length === LOG_LIMIT, 'len=' + A.log().length);
}

// G2: tick-префиксы — строго убывающие (newest-first), log[0] tick = state.tick
// v12.680 (task 179): ww=20 for sustained growth.
{
    const A = fresh();
    A.setState({ ...A.DEFAULT(), people: 100, woodWorkers: 20, tick: 0 });
    for (let i = 0; i < 15; i++) A.gameTick();
    const ticks = A.log().map(l => parseInt(l.match(/^\[(\d+)\]/)[1]));
    const sorted = [...ticks].sort((a, b) => b - a);
    check('G2a: tick-префиксы убывают (newest-first)', JSON.stringify(ticks) === JSON.stringify(sorted), ticks.join(','));
    check('G2b: log[0] tick = state.tick', ticks[0] === A.state().tick, 'log[0]=' + ticks[0] + ' state=' + A.state().tick);
    check('G2c: все префиксы уникальны', new Set(ticks).size === ticks.length);
}

// G3: kill-тик → 1 msg: 💀 + [tick]-префикс (текущий tick) + killed = реально убито
{
    const A = fresh();
    A.setState({ ...A.DEFAULT(), people: 300, tick: 0 });
    const lb = A.log().length;
    A.gameTick(); // tick 0→1, deficit=180, kill=180
    const m = A.log().slice(lb);
    check('G3a: kill → 1 msg', m.length === 1, 'msgs=' + JSON.stringify(m));
    check('G3b: 💀 в log', m[0].includes('💀'));
    check('G3c: [1] префикс (текущий tick)', m[0].startsWith('[1] '));
    check('G3d: killed=180 (реально убито)', m[0].includes('-180'));
}

// G4: wall-тик (p=cap=120) → 0 log-событий
{
    const A = fresh();
    A.setState({ ...A.DEFAULT(), people: 120, tick: 0 });
    const lb = A.log().length;
    A.gameTick();
    check('G4: wall → 0 msgs', A.log().length === lb, 'len=' + A.log().length);
}

// G5: смешанные тики (kill → wall) — kill logged, wall silent
{
    const A = fresh();
    A.setState({ ...A.DEFAULT(), people: 200, tick: 0 });
    A.gameTick(); // t1: kill 80 → p=120
    check('G5a: t1 kill logged (💀)', A.log()[0].includes('💀'));
    A.gameTick(); // t2: p=120=cap → wall, no log
    check('G5b: t2 wall silent (log[0] не изменился)', A.log()[0].includes('💀') && !A.log()[0].includes('👶'));
}

// G6: growth-тик → 👶 с [tick]-префиксом и net-форматом (fmtNet 1dp)
// v12.680 (task 179): foodLabor() fix — ww=0, lit=20 → eff=1.2, foodLabor=120, produced=120, net=20.
{
    const A = fresh();
    A.setState({ ...A.DEFAULT(), people: 100, woodWorkers: 0, literacyLevel: 20, tick: 0 });
    const lb = A.log().length;
    A.gameTick();
    const m = A.log().slice(lb);
    check('G6a: growth → 👶', m[0].includes('👶'));
    check('G6b: [1] префикс', m[0].startsWith('[1] '));
    check('G6c: net 20.0 (fmtNet 1dp)', m[0].includes('net 20.0'));
}

console.log('---');
console.log('test_gameflow_log_accum_boundary.js: ' + (failures === 0 ? 'ALL PASS' : failures + ' FAIL'));
if (failures) process.exit(1);