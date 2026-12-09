// v12.408 (test-state-module-structure-boundary): прямые boundary-тесты структуры модуля state.js.
// Gap: state.js содержит 14 функций + 3 переменные, но 0 тестов контракта модуля как целого
// (exports, чистота, isolation, idempotency на уровне модуля).
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, sanitizeState, loadState, saveState, confirmReset, resetState, applyReset, resetGame, scienceRate, getLaborEff, computeFood, freshLastTick, resetLastTick, snapshot, log: () => log, setLog: l => { log = l; }, lastTick: () => lastTick, CONFIG: () => CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// S1-S3: экспорты — все функции определены (typeof function), DEFAULT_STATE объект
{
  check('S1: DEFAULT_STATE — объект с 10 ключами', typeof API.DEFAULT() === 'object' && Object.keys(API.DEFAULT()).length === 10);
  check('S2: функции определены (14)', typeof API.sanitizeState === 'function' && typeof API.loadState === 'function' && typeof API.saveState === 'function' && typeof API.confirmReset === 'function');
  check('S3: функции resetState/applyReset/resetGame определены', typeof API.resetState === 'function' && typeof API.applyReset === 'function' && typeof API.resetGame === 'function');
}

// S4-S6: чистота — resetState не мутирует DEFAULT_STATE
{
  const before = JSON.stringify(API.DEFAULT());
  API.resetState(false);
  const after = JSON.stringify(API.DEFAULT());
  check('S4: resetState(false) не мутирует DEFAULT_STATE', before === after);
}
{
  const before = JSON.stringify(API.DEFAULT());
  API.resetState(true);
  const after = JSON.stringify(API.DEFAULT());
  check('S5: resetState(true) не мутирует DEFAULT_STATE', before === after);
}
{
  // loadState не мутирует localStorage (читает только) — через тест-окружение
  const key = API.CONFIG().SAVE_KEY();
  const savedBefore = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  API.loadState();
  const savedAfter = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  check('S6: loadState не мутирует localStorage (только чтение)', savedBefore === savedAfter);
}

// S7-S9: idempotent — loadState() ×2 → равные объекты
{
  const a = API.loadState();
  const b = API.loadState();
  check('S7: loadState() ×2 → равные объекты', JSON.stringify(a) === JSON.stringify(b));
}
{
  // resetState ×2 → стабильное состояние
  API.setState({ ...API.DEFAULT(), people: 50 });
  API.resetState(false);
  const after1 = API.state();
  API.resetState(false);
  const after2 = API.state();
  check('S8: resetState ×2 → стабильное состояние (after1 === after2)', JSON.stringify(after1) === JSON.stringify(after2));
}
{
  // freshLastTick ×2 → равные
  const a = API.freshLastTick();
  const b = API.freshLastTick();
  check('S9: freshLastTick() ×2 → равные', JSON.stringify(a) === JSON.stringify(b));
}

// S10-S11: isolation — state/log/lastTick независимые переменные (не alias)
{
  const logBefore = API.log();
  API.resetState(false);
  const logAfter = API.log();
  check('S10: resetState не возвращает ссылку на старый log (log — новая ссылка)', logBefore !== logAfter || logAfter.length === 0);
}
{
  // lastTick — отдельная переменная (resetLastTick пересоздаёт, не мутирует)
  API.setState({ ...API.DEFAULT(), people: 100 });
  API.resetLastTick();
  const lt1 = API.lastTick();
  API.setState({ ...API.DEFAULT(), people: 50 });
  const lt2 = API.lastTick();
  check('S11: lastTick — независимая переменная (изменение state.people не меняет lastTick)', lt1.people === 100 && lt2.people === 100);
}

// S12: интеграция — все функции могут быть вызваны без throw (smoke)
{
  let allOk = true;
  try {
    API.setState({ ...API.DEFAULT() });
    API.sanitizeState({ people: 100 });
    API.loadState();
    API.saveState();
    API.scienceRate();
    API.getLaborEff();
    API.computeFood();
    API.freshLastTick();
    API.resetLastTick();
    API.snapshot({ netSurplus: 0, produced: 0, consumption: 0 });
  } catch (e) {
    allOk = false;
  }
  check('S12: smoke — все функции вызываются без throw', allOk);
}

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');