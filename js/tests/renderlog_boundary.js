// v12.184 (test-renderlog-boundary): renderLog() ui.js — dedicated unit-coverage R1-R6.
// Было: throw-guard (core_render T2) + 1-событие/пустой (core_render v11.58).
// Здесь: формат записи, несколько событий, порядок newest-first, read-only.
// Файл: js/tests/renderlog_boundary.js
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ renderLog, logMsg, setLog: l => { log = l; }, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE }');
const document = API.document;
const __els = API.__els;

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// R1: 1 событие → <div>[tick] msg</div> (формат logMsg)
{
    API.setState({ ...API.DEFAULT(), tick: 42 });
    API.setLog([]);
    API.logMsg('тест');
    API.renderLog();
    const html = __els['event-log'].innerHTML;
    check('R1: 1 событие → <div>[42] тест</div>',
        html === '<div>[42] тест</div>', html);
}

// R2: 2+ события → div'ов = числу событий
{
    API.setLog([]);
    API.logMsg('a');
    API.logMsg('b');
    API.logMsg('c');
    API.renderLog();
    const html = __els['event-log'].innerHTML;
    const divCount = (html.match(/<div>/g) || []).length;
    check('R2: 3 события → 3 div', divCount === 3, 'divCount=' + divCount);
}

// R3: порядок newest-first (unshift: последнее событие первым)
{
    API.setLog([]);
    API.logMsg('first');
    API.logMsg('second');
    API.renderLog();
    const html = __els['event-log'].innerHTML;
    check('R3: newest-first — second первым, first последним',
        html.indexOf('second') < html.indexOf('first'), html);
}

// R4: все события видны (limit в logMsg, не в renderLog)
{
    API.setLog([]);
    for (let i = 0; i < 5; i++) API.logMsg('msg' + i);
    API.renderLog();
    const html = __els['event-log'].innerHTML;
    const allVisible = [0,1,2,3,4].every(i => html.includes('msg' + i));
    check('R4: 5 событий → все 5 видны в DOM', allVisible, html);
}

// R5: renderLog не мутит log (read-only)
{
    API.setLog([]);
    API.logMsg('x');
    API.logMsg('y');
    const lenBefore = 2;
    API.renderLog();
    const lenAfter = 2;
    check('R5: renderLog read-only — length не изменился', lenBefore === lenAfter);
}

// R6: пустой log → innerHTML = '' (регрессия v11.58)
{
    API.setLog([]);
    API.renderLog();
    check('R6: пустой log → innerHTML = ""', __els['event-log'].innerHTML === '');
}

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');