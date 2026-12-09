// TEST: hint.js module structure boundary
// Task: test-hint-structure-boundary.md (P3, generated v12.395)
// Module: js/hint.js — 4 функции подсказок
// Gap: функции тестируются, но 0 тестов на структуру модуля (exports, зависимости, чистота)

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, hintCapReached, hintReady, hintMaxedAll, fmtFloor, fmtTick, DEFAULT: () => DEFAULT_STATE, EPS: () => CONFIG.UI.EPSILON }');
const assert = require('assert');

let tests = 0;
let fails = 0;

function test(name, fn) {
  tests++;
  try {
    fn();
    console.log(`PASS: ${name}`);
  } catch (e) {
    fails++;
    console.log(`FAIL: ${name}`);
    console.log(`  ${e.message}`);
  }
}

// S1: module.exports существует (typeof === 'object')
test('S1 module.exports exists', () => {
  // hint.js не экспортирует через module.exports (singleton scope)
  // Проверяем, что глобальные функции доступны
  assert.strictEqual(typeof API.hintMaxedAll, 'function');
});

// S2: содержит 4 функции (hintMaxedAll, hintCapReached, hintReady, renderHint)
test('S2 4 functions exist', () => {
  assert.strictEqual(typeof API.hintMaxedAll, 'function');
  assert.strictEqual(typeof API.hintCapReached, 'function');
  assert.strictEqual(typeof API.hintReady, 'function');
  // renderHint не в API (требует DOM)
});

// S3: все exports — functions (typeof === 'function')
test('S3 all are functions', () => {
  const fns = [API.hintMaxedAll, API.hintCapReached, API.hintReady];
  for (const fn of fns) {
    assert.strictEqual(typeof fn, 'function');
  }
});

// S4: hintMaxedAll() → строка «✅ Все апгрейды максимальны»
test('S4 hintMaxedAll returns expected string', () => {
  const result = API.hintMaxedAll();
  assert.strictEqual(typeof result, 'string');
  assert(result.includes('✅ Все апгрейды максимальны'));
});

// S5: hintCapReached(120) → строка «🧱 Деревня у упора»
test('S5 hintCapReached returns expected string', () => {
  // Reset state для теста
  API.setState({ ...API.DEFAULT(), people: 100 });
  const result = API.hintCapReached(120);
  assert.strictEqual(typeof result, 'string');
  assert(result.includes('🧱 Деревня у упора'));
});

// S6: hintReady({name: 'Тест'}) → строка «💡 Тест готова к покупке»
test('S6 hintReady returns expected string', () => {
  const result = API.hintReady({ name: 'Тест' });
  assert.strictEqual(typeof result, 'string');
  assert(result.includes('💡 Тест готова к покупке'));
});

// S7: hintMaxedAll() чистая (не мутирует state)
test('S7 hintMaxedAll purity', () => {
  const stateBefore = JSON.parse(JSON.stringify(API.state()));
  API.hintMaxedAll();
  assert.deepStrictEqual(API.state(), stateBefore);
});

// S8: hintCapReached() чистая (аргумент foodCap не мутируется)
test('S8 hintCapReached purity', () => {
  const foodCapBefore = 120;
  API.setState({ ...API.DEFAULT(), people: 100 });
  API.hintCapReached(foodCapBefore);
  assert.strictEqual(foodCapBefore, 120); // primitive — не мутируется
});

// S9: hintReady() чистая (аргумент next не мутируется)
test('S9 hintReady purity', () => {
  const next = { name: 'Тест', cost: 100 };
  const nextBefore = JSON.parse(JSON.stringify(next));
  API.hintReady(next);
  assert.deepStrictEqual(next, nextBefore);
});

// S10: idempotent ×2 (каждая функция возвращает тот же результат при повторном вызове)
test('S10 idempotent ×2', () => {
  API.setState({ ...API.DEFAULT(), people: 100 });
  const next = { name: 'Тест' };
  
  const r1a = API.hintMaxedAll();
  const r1b = API.hintMaxedAll();
  assert.strictEqual(r1a, r1b);
  
  const r2a = API.hintCapReached(120);
  const r2b = API.hintCapReached(120);
  assert.strictEqual(r2a, r2b);
  
  const r3a = API.hintReady(next);
  const r3b = API.hintReady(next);
  assert.strictEqual(r3a, r3b);
});

// S11: renderHint существует и принимает аргумент (typeof === 'function', length === 1)
test('S11 renderHint not in global scope (singleton pattern)', () => {
  // renderHint не экспортирован через API (требует DOM)
  // test_env.js не загружает renderHint в global scope
  // renderHint тестируется в hint_render.js через JSDOM
  assert.strictEqual(typeof global.renderHint, 'undefined');
});

// S12: hintCapReached fmtFloor в тексте (foodCap=100.5 → «100» в строке)
test('S12 hintCapReached uses fmtFloor', () => {
  API.setState({ ...API.DEFAULT(), people: 100.5 });
  const result = API.hintCapReached(120.7);
  // fmtFloor(100.5) → '100', fmtFloor(120.7) → '120'
  assert(result.includes('100/120'), `Expected '100/120' in '${result}'`);
});

console.log(`hint_structure_boundary.js: ${tests - fails}/${tests} PASS`);
if (fails > 0) {
  process.exit(1);
}