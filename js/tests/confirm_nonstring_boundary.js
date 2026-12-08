// v12.380 (test-confirm-nonstring-boundary): confirmAction() не-строковые аргументы N1-N12.
// Gap: confirm_logic.js T1 + confirm_boundary.js C1-C9 — только строковые ('test', '', emoji).
// Не-строковые аргументы (null/undefined/0/NaN/true/false/123/[]/{}) НЕ покрыты.
// Контракт: confirmAction(message) → confirm(message) — 1:1 проброс аргумента.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ confirmAction, state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE }');

let failures = 0;
function check(name, cond, detail) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail !== undefined ? ' [' + detail + ']' : ''));
    if (!cond) failures++;
}

const orig = global.confirm;
function mockConfirm(fn) {
    let captured = [];
    global.confirm = (...args) => { captured.push(args); return fn(...args); };
    return { captured, restore: () => { global.confirm = orig; } };
}

// N1: null → confirm(null)
{ const m = mockConfirm(() => true);
  const r = API.confirmAction(null);
  m.restore();
  check('N1: null → confirm вызван с null', m.captured[0][0] === null && r === true); }

// N2: undefined → confirm(undefined)
{ const m = mockConfirm(() => true);
  const r = API.confirmAction(undefined);
  m.restore();
  check('N2: undefined → confirm вызван с undefined', m.captured[0][0] === undefined && r === true); }

// N3: 0 → confirm(0)
{ const m = mockConfirm(() => true);
  const r = API.confirmAction(0);
  m.restore();
  check('N3: 0 → confirm вызван с 0', m.captured[0][0] === 0 && r === true); }

// N4: NaN → confirm(NaN)
{ const m = mockConfirm(() => true);
  const r = API.confirmAction(NaN);
  m.restore();
  check('N4: NaN → confirm вызван с NaN', Number.isNaN(m.captured[0][0]) && r === true); }

// N5: true → confirm(true)
{ const m = mockConfirm(() => true);
  const r = API.confirmAction(true);
  m.restore();
  check('N5: true → confirm вызван с true', m.captured[0][0] === true && r === true); }

// N6: false → confirm(false)
{ const m = mockConfirm(() => false);
  const r = API.confirmAction(false);
  m.restore();
  check('N6: false → confirm вызван с false, результат false', m.captured[0][0] === false && r === false); }

// N7: 123 → confirm(123)
{ const m = mockConfirm(() => true);
  const r = API.confirmAction(123);
  m.restore();
  check('N7: 123 → confirm вызван с 123', m.captured[0][0] === 123 && r === true); }

// N8: [] → confirm([])
{ const m = mockConfirm(() => true);
  const arr = [];
  const r = API.confirmAction(arr);
  m.restore();
  check('N8: [] → confirm вызван с массивом', Array.isArray(m.captured[0][0]) && r === true); }

// N9: {} → confirm({})
{ const m = mockConfirm(() => true);
  const obj = {};
  const r = API.confirmAction(obj);
  m.restore();
  check('N9: {} → confirm вызван с объектом', typeof m.captured[0][0] === 'object' && r === true); }

// N10: return-through false (confirm вернул false → confirmAction вернул false)
{ const m = mockConfirm(() => false);
  const r = API.confirmAction('test');
  m.restore();
  check('N10: return-through false', r === false); }

// N11: return-through true (confirm вернул true → confirmAction вернул true)
{ const m = mockConfirm(() => true);
  const r = API.confirmAction('test');
  m.restore();
  check('N11: return-through true', r === true); }

// N12: ×2 rapid → оба вызова
{ const m = mockConfirm(() => true);
  API.confirmAction('first');
  API.confirmAction('second');
  m.restore();
  check('N12: ×2 rapid → оба вызова', m.captured.length === 2); }

// N13: purity — state не мутирован
{ API.setState({ ...API.DEFAULT(), people: 100 });
  const before = JSON.stringify(API.state());
  const m = mockConfirm(() => true);
  API.confirmAction('test');
  m.restore();
  const after = JSON.stringify(API.state());
  check('N13: purity — state не мутирован', before === after); }

console.log('');
if (failures) { console.log(failures + ' FAIL'); process.exit(1); }
else console.log('ALL PASS');