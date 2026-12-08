// test-logmsg-render-integration (P3 v12.348): logMsg() → renderLog() — интеграционный pipeline.
// Gap: logmsg_limit L1-L4 — лимит logMsg; renderlog_boundary R1-R6 — renderLog isolation;
// НО integration logMsg ×N → renderLog() → innerHTML (tick-префикс, newest-first, reset) не покрыт.
// I1-I10: полный pipeline — запись + рендер + формат + reset.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, logMsg, log: () => log, setLog: l => { log = l; }, renderLog, resetState, CONFIG: () => CONFIG }');
const document = API.document;
const __els = API.__els;

let failures = 0;
function check(name, cond, detail='') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

// I1: logMsg('a') при tick=0 → renderLog() → innerHTML '<div>[0] a</div>'
{
    API.setState({ ...API.DEFAULT(), tick: 0 });
    API.setLog([]);
    API.logMsg('a');
    API.renderLog();
    check('I1: logMsg ×1 → renderLog → [0] a',
        __els['event-log'].innerHTML === '<div>[0] a</div>',
        __els['event-log'].innerHTML);
}

// I2: logMsg('a') + logMsg('b') → renderLog() → 2 div, newest-first (b первым)
{
    API.setState({ ...API.DEFAULT(), tick: 0 });
    API.setLog([]);
    API.logMsg('a');
    API.logMsg('b');
    API.renderLog();
    const html = __els['event-log'].innerHTML;
    const divCount = (html.match(/<div>/g) || []).length;
    check('I2: logMsg ×2 → renderLog → 2 div', divCount === 2, 'divCount=' + divCount);
    check('I2: newest-first — b первым', html.indexOf('b') < html.indexOf('a'), html);
}

// I3: logMsg ×10 (LOG_LIMIT) → renderLog() → 10 div
{
    API.setState({ ...API.DEFAULT(), tick: 0 });
    API.setLog([]);
    for (let i = 0; i < API.CONFIG().UI.LOG_LIMIT; i++) {
        API.logMsg('msg' + i);
    }
    API.renderLog();
    const html = __els['event-log'].innerHTML;
    const divCount = (html.match(/<div>/g) || []).length;
    check('I3: logMsg ×10 → renderLog → 10 div', divCount === 10, 'divCount=' + divCount);
}

// I4: logMsg ×11 → renderLog() → 10 div (старое выпало, limit enforced в logMsg)
{
    API.setState({ ...API.DEFAULT(), tick: 0 });
    API.setLog([]);
    for (let i = 0; i < API.CONFIG().UI.LOG_LIMIT + 1; i++) {
        API.logMsg('msg' + i);
    }
    API.renderLog();
    const html = __els['event-log'].innerHTML;
    const divCount = (html.match(/<div>/g) || []).length;
    check('I4: logMsg ×11 → renderLog → 10 div (limit)', divCount === 10, 'divCount=' + divCount);
    check('I4: старое msg0 выпало', !html.includes('msg0'), html.slice(0, 100));
}

// I5: logMsg при tick=5 → renderLog() → innerHTML содержит '[5]' (tick-префикс snapshot)
{
    API.setState({ ...API.DEFAULT(), tick: 5 });
    API.setLog([]);
    API.logMsg('test');
    API.renderLog();
    check('I5: tick=5 → renderLog → [5] test',
        __els['event-log'].innerHTML === '<div>[5] test</div>',
        __els['event-log'].innerHTML);
}

// I6: renderLog после resetState(true) → innerHTML пуст (log=[])
{
    API.setState({ ...API.DEFAULT(), tick: 10, prestige: 5 });
    API.setLog([]);
    API.logMsg('before reset');
    API.renderLog();
    check('I6a: logMsg before reset → 1 div', (API.log().length === 1));
    API.resetState(true); // preserve prestige
    API.renderLog();
    check('I6: resetState(true) → renderLog → innerHTML empty',
        __els['event-log'].innerHTML === '',
        __els['event-log'].innerHTML);
    check('I6b: log=[] после reset', API.log().length === 0);
}

// I7: logMsg с emoji (🌳) → renderLog() → innerHTML preserves emoji
{
    API.setState({ ...API.DEFAULT(), tick: 0 });
    API.setLog([]);
    API.logMsg('🌳 Дерево переродилось');
    API.renderLog();
    check('I7: logMsg emoji → renderLog preserves',
        __els['event-log'].innerHTML.includes('🌳'),
        __els['event-log'].innerHTML);
}

// I8: logMsg с unicode (тест) → renderLog() → innerHTML preserves unicode
{
    API.setState({ ...API.DEFAULT(), tick: 0 });
    API.setLog([]);
    API.logMsg('тест unicode');
    API.renderLog();
    check('I8: logMsg unicode → renderLog preserves',
        __els['event-log'].innerHTML.includes('тест unicode'),
        __els['event-log'].innerHTML);
}

// I9: renderLog при log=[] → innerHTML = '' (пустой)
{
    API.setState({ ...API.DEFAULT(), tick: 0 });
    API.setLog([]);
    API.renderLog();
    check('I9: renderLog при log=[] → innerHTML empty',
        __els['event-log'].innerHTML === '',
        __els['event-log'].innerHTML);
}

// I10: renderLog read-only — log не мутируется после renderLog()
{
    API.setState({ ...API.DEFAULT(), tick: 0 });
    API.setLog([]);
    API.logMsg('a');
    API.logMsg('b');
    const logBefore = JSON.stringify(API.log());
    API.renderLog();
    const logAfter = JSON.stringify(API.log());
    check('I10: renderLog read-only — log не мутируется',
        logBefore === logAfter,
        'before=' + logBefore + ' after=' + logAfter);
}

console.log('\n' + (failures === 0 ? 'ALL PASS' : 'FAILURES: ' + failures));
process.exitCode = failures > 0 ? 1 : 0;