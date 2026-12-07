// v12.232 (test-progresse-throw-boundary): progressEl(id) (js/progress.js:31) — прямые unit-тесты.
// Gap: progressEl() — guard-хелпер renderProgress (v12.109 refactor-progress-inline),
// но 0 direct unit-coverage (только transitively через renderProgress: progress_throw.js T2 —
// 3 throw-кейса missing #progress-label/#progress-bar/#progress-pct).
// Функция: getElementById(id) → el; !el → throw 'renderProgress: нет #' + id (CODING_RULES 12).
// Контракт: happy-path возвращает узел; missing → throw с префиксом 'renderProgress:';
// idempotent (повторный вызов — тот же объект); все 3 id renderProgress доступны.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ progressEl }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}
function threw(fn, msgPart) {
    try { fn(); return false; }
    catch (e) { return e.message.includes(msgPart); }
}

// B1: happy-path — progressEl('progress-bar') возвращает объект узла
{
    const el = API.progressEl('progress-bar');
    check('B1: progressEl("progress-bar") → объект узла', el !== null && typeof el === 'object');
    check('B1: узел имеет style (для width)', el.style !== undefined);
}

// B2: missing id → throw 'renderProgress: нет #__missing__'
{
    check('B2: progressEl("__missing__") → throw', threw(() => API.progressEl('__missing__'), 'нет #__missing__'));
}

// B3: throw-msg префикс 'renderProgress:' (контракт v9.3/CODING_RULES 12)
{
    check('B3: throw-msg содержит "renderProgress:"', threw(() => API.progressEl('__missing__'), 'renderProgress:'));
}

// B4: idempotent ×2 — повторный вызов возвращает тот же объект (ссылки стабильны)
{
    const a = API.progressEl('progress-label');
    const b = API.progressEl('progress-label');
    check('B4: idempotent ×2 — тот же объект', a === b);
}

// B5: все 3 id renderProgress (label/bar/pct) — без throw
{
    let ok = true;
    try {
        API.progressEl('progress-label');
        API.progressEl('progress-bar');
        API.progressEl('progress-pct');
    } catch (e) { ok = false; }
    check('B5: все 3 id renderProgress — без throw', ok);
}

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');