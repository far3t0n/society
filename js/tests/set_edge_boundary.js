// v12.302 (test-formatters-set-dom-boundary): set() (js/formatters.js:16) — edge-кейсы DOM-хелпера.
// Gap: core_render.js v11.84 — 2 теста ('123' → textContent, missing → throw);
// fmt_ui.js v12.15 — 2 теста ('hello' → textContent, missing → throw).
// Здесь — edge-типы входа: пустая строка, undefined, null, number, boolean, object, array, NaN.
// ФАКТ: mkEl.textContent — обычное поле (не DOM-геттер) → хранит как есть (number остаётся number).
// В браузере DOM привёл бы к строке; контракт set() = «записать txt в textContent», приведение — на стороне DOM.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ set }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// E1: пустая строка → textContent ''
API.el('set-e1');
API.set('set-e1', '');
check('E1: set(id, "") → textContent ""', API.__els['set-e1'].textContent === '');

// E2: undefined → записан как есть (ФАКТ мок-эмуляции: нет DOM-приведения)
API.el('set-e2');
API.set('set-e2', undefined);
check('E2: set(id, undefined) → textContent undefined (как есть)', API.__els['set-e2'].textContent === undefined);

// E3: null → записан как есть
API.el('set-e3');
API.set('set-e3', null);
check('E3: set(id, null) → textContent null (как есть)', API.__els['set-e3'].textContent === null);

// E4: number 123 → записан как есть (ФАКТ: мок не приводит; в браузере DOM → "123")
API.el('set-e4');
API.set('set-e4', 123);
check('E4: set(id, 123) → textContent 123 (как есть)', API.__els['set-e4'].textContent === 123);

// E5: boolean true → записан как есть
API.el('set-e5');
API.set('set-e5', true);
check('E5: set(id, true) → textContent true (как есть)', API.__els['set-e5'].textContent === true);

// E6: object {} → записан как есть (ссылка)
API.el('set-e6');
const obj = {};
API.set('set-e6', obj);
check('E6: set(id, {}) → textContent === тот же объект', API.__els['set-e6'].textContent === obj);

// E7: array [1,2,3] → записан как есть (ссылка)
API.el('set-e7');
const arr = [1, 2, 3];
API.set('set-e7', arr);
check('E7: set(id, [1,2,3]) → textContent === тот же массив', API.__els['set-e7'].textContent === arr);

// E8: NaN → записан как есть
API.el('set-e8');
API.set('set-e8', NaN);
check('E8: set(id, NaN) → textContent NaN (как есть)', Number.isNaN(API.__els['set-e8'].textContent));

// E9: 0 → записан как есть
API.el('set-e9');
API.set('set-e9', 0);
check('E9: set(id, 0) → textContent 0 (как есть)', API.__els['set-e9'].textContent === 0);

// E10: idempotent — set(id, 'X') ×2 → 'X' (не 'XX')
API.el('set-e10');
API.set('set-e10', 'X');
API.set('set-e10', 'X');
check('E10: set() идемпотентен ×2 → "X"', API.__els['set-e10'].textContent === 'X');

// E11: перезапись — set(id, 'A') → set(id, 'B') → 'B' (не конкатенация)
API.el('set-e11');
API.set('set-e11', 'A');
API.set('set-e11', 'B');
check('E11: set() перезапись → "B"', API.__els['set-e11'].textContent === 'B');

// E12: кириллица + emoji — записаны дословно
API.el('set-e12');
API.set('set-e12', '🌳 Дерево');
check('E12: set(id, "🌳 Дерево") → дословно', API.__els['set-e12'].textContent === '🌳 Дерево');

// E13: rapid-fire × 100 вызовов → DOM не повреждён, последний set выигрывает
API.el('set-e13');
for (let i = 0; i < 100; i++) {
    API.set('set-e13', 'tick-' + i);
}
check('E13: set() × 100 rapid → last value wins', API.__els['set-e13'].textContent === 'tick-99');

// E14: set(null) × 10 → узел не уничтожен, textContent = null (последний вызов)
API.el('set-e14');
for (let i = 0; i < 10; i++) {
    API.set('set-e14', null);
}
check('E14: set(null) × 10 → узел жив, textContent null', API.__els['set-e14'] !== undefined && API.__els['set-e14'].textContent === null);

// E15: длинная строка 10KB → записана целиком, не блокирует
API.el('set-e15');
const longStr = 'x'.repeat(10000);
API.set('set-e15', longStr);
check('E15: set(10KB string) → full length preserved', API.__els['set-e15'].textContent.length === 10000);

// E16: set(undefined) × 5 после set('A') → undefined (последний вызов, не 'A')
API.el('set-e16');
API.set('set-e16', 'A');
for (let i = 0; i < 5; i++) {
    API.set('set-e16', undefined);
}
check('E16: set(undefined) × 5 после "A" → undefined (last wins)', API.__els['set-e16'].textContent === undefined);

if (failures > 0) { console.log(failures + ' FAIL'); process.exit(1); }
console.log('set_edge_boundary: ALL PASS');