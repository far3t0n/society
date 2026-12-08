// v12.314 (test-log-external-mutation-boundary, P3 generated): log-модуль state.js
// (`let log = []` + logMsg unshift/pop) — прямые ВНЕШНИЕ мутации массива log.
// Gap: все logmsg-тесты пишут в log только через logMsg(); здесь — поведение logMsg
// после прямой мутации (push/splice/length=0), save-контракт (log не сейвится),
// resetState = присваивание НОВОЙ ссылки, strict-> порог pop (ровно LIMIT → pop нет).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ logMsg, log: () => log, setLog: l => { log = l; }, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, CONFIG: () => CONFIG, saveState, resetState, SAVE_KEY: () => CONFIG.SAVE_KEY() }');

let failures = 0;
function check(name, cond, detail = '') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const LIMIT = API.CONFIG().UI.LOG_LIMIT; // 10 — единая точка (не хардкод)
const fresh = () => { API.setState({ ...API.DEFAULT(), tick: 0 }); API.setLog([]); };

// E1: внешний push → следующий logMsg наверху (unshift поверх внешнего элемента)
{ fresh();
  API.log().push('[99] outer');
  API.logMsg('inner');
  check('E1: внешний push → log[0] = inner (unshift поверх)', API.log()[0] === '[0] inner', API.log()[0]);
  check('E1: внешний элемент остался (log[1])', API.log()[1] === '[99] outer', API.log()[1]);
  check('E1: length = 2', API.log().length === 2); }

// E2: logMsg при length > LIMIT → pop срабатывает при СЛЕДУЮЩЕМ logMsg
// ФАКТ: pop() удаляет с КОНЦА массива. Внешние записи лежат в ХВОСТЕ (push) →
// pop выбрасывает ИХ (x14...), а не «старейшую» внешнюю. Для logMsg-записей
// oldest живёт в хвосте (unshift) → pop корректно вытесняет oldest (L2 logmsg_limit).
{ fresh();
  for (let i = 0; i < LIMIT + 5; i++) API.log().push('x' + i); // length = 15 > 10
  check('E2: precondition length=15', API.log().length === LIMIT + 5);
  API.logMsg('trigger'); // unshift → 16 > 10 → pop → 15
  check('E2: после logMsg length = 15 (16 → pop → 15)', API.log().length === LIMIT + 5, String(API.log().length));
  check('E2: log[0] = trigger (свежий наверху)', API.log()[0] === '[0] trigger');
  check('E2: x0 (первая внешняя, ГОЛОВА) выжила — pop с хвоста', API.log()[1] === 'x0', API.log()[1]);
  check('E2: x14 (последняя внешняя, ХВОСТ) выпала — pop-с-конца ФАКТ', !API.log().includes('x14')); }

// E3: splice(0, length) извне → logMsg работает как при пустом
{ fresh();
  API.logMsg('old1'); API.logMsg('old2');
  API.log().splice(0, API.log().length); // внешняя очистка
  check('E3: splice → length = 0', API.log().length === 0);
  API.logMsg('new');
  check('E3: logMsg после splice → log[0] = new', API.log()[0] === '[0] new', API.log()[0]);
  check('E3: length = 1 (старые не восстановились)', API.log().length === 1); }

// E4: log.length = 0 извне → logMsg → length = 1
{ fresh();
  API.logMsg('a'); API.logMsg('b');
  API.log().length = 0; // внешнее усечение
  check('E4: length=0 после внешнего усечения', API.log().length === 0);
  API.logMsg('c');
  check('E4: logMsg → length = 1', API.log().length === 1);
  check('E4: log[0] = c', API.log()[0] === '[0] c'); }

// E5: обратный порядок записей — внешние записи в любом порядке не ломают unshift
{ fresh();
  API.log().push('z'); API.log().push('y'); // внешний порядок z,y
  API.logMsg('x');
  check('E5: logMsg поверх внешнего → [x, z, y]', JSON.stringify(API.log()) === JSON.stringify(['[0] x', 'z', 'y']), JSON.stringify(API.log())); }

// E6: ровно LIMIT записей через logMsg → pop НЕ срабатывает (строгое >)
{ fresh();
  for (let i = 0; i < LIMIT; i++) API.logMsg('m' + i);
  check('E6: ровно LIMIT=10 → length = 10 (pop нет, строгое >)', API.log().length === LIMIT);
  check('E6: старейшая m0 ещё жива', API.log().some(m => m.includes('m0'))); }

// E7: LIMIT+1 через logMsg → pop срабатывает (переход границы)
{ fresh();
  for (let i = 0; i <= LIMIT; i++) API.logMsg('m' + i); // 11 вызовов
  check('E7: LIMIT+1 → length = LIMIT (pop сработал)', API.log().length === LIMIT);
  check('E7: m0 выпал', !API.log().some(m => m.includes('m0')));
  check('E7: m10 (новая) наверху', API.log()[0] === '[' + API.state().tick + '] m10', API.log()[0]); }

// E8: внешний unshift → следующий logMsg поверх, старый внешний уходит вниз
{ fresh();
  API.log().unshift('[50] outer-first');
  API.logMsg('mid');
  check('E8: log[0] = mid (logMsg поверх)', API.log()[0] === '[0] mid');
  check('E8: внешний unshift-элемент на log[1]', API.log()[1] === '[50] outer-first'); }

// E9: save-контракт — log НЕ сейвится (JSON state без log-ключей) при полном логе
{ fresh();
  for (let i = 0; i < LIMIT; i++) API.logMsg('m' + i);
  API.saveState();
  const saved = JSON.parse(API.localStorage.getItem(API.SAVE_KEY()));
  check('E9: save → log НЕ в JSON (нет ключа log)', !('log' in saved));
  check('E9: save → state-ключи на месте (people/tick)', 'people' in saved && 'tick' in saved); }

// E10: resetState → log = [] — НОВАЯ ссылка (внешняя мутация старой не видна новому log)
{ fresh();
  API.logMsg('before-reset');
  const oldRef = API.log();
  API.resetState(false);
  check('E10: resetState → log.length = 0', API.log().length === 0);
  check('E10: resetState → НОВАЯ ссылка (не та же масса)', API.log() !== oldRef);
  oldRef.push('ghost'); // мутация СТАРОЙ ссылки после reset
  check('E10: мутация старой ссылки не видна в новом log', API.log().length === 0); }

// E11: лимит читается из CONFIG.UI.LOG_LIMIT (mock-конфиг не требуется — значение 10)
{ check('E11: CONFIG.UI.LOG_LIMIT = 10 (единая точка)', LIMIT === 10); }

// E12: logMsg не мутирует элементы log (strings immutable — внешний элемент дословен)
{ fresh();
  const sentinel = '👶 +5 (net 2.0)';
  API.log().push(sentinel);
  API.logMsg('after');
  check('E12: внешний элемент не изменён logMsg', API.log()[1] === sentinel, API.log()[1]);
  check('E12: новый элемент = [tick]+msg (префикс добавлен, не подменён)', API.log()[0] === '[0] after'); }

// E13: tick-префикс внешних записей НЕ переписывается logMsg (snapshot-семантика v12.306)
{ fresh();
  API.setState({ ...API.DEFAULT(), tick: 42 });
  API.log().push('[7] old-outer');
  API.logMsg('new');
  check('E13: внешний [7] не переписан на [42]', API.log()[1] === '[7] old-outer', API.log()[1]);
  check('E13: новый = [42] (текущий tick)', API.log()[0] === '[42] new'); }

// E14: смешанная sequences — внешний push между logMsg, повторные циклы
// ФАКТ: logMsg unshift-ит НАВЕРХ; внешние push-записи остаются в хвосте в порядке push.
{ fresh();
  API.logMsg('a');
  API.log().push('outer1');
  API.logMsg('b');
  API.log().push('outer2');
  API.logMsg('c');
  check('E14: порядок [c, b, a, outer1, outer2] (logMsg наверху, внешние в хвосте)',
    JSON.stringify(API.log()) === JSON.stringify(['[0] c', '[0] b', '[0] a', 'outer1', 'outer2']),
    JSON.stringify(API.log()));
  check('E14: length = 5', API.log().length === 5); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');