// v12.313 (test-markmaxed-boundary): markMaxed() (js/buttons.js:12) — единая точка maxed-ветки
// upgrade-кнопок (v11.7 refactor-buttons-maxed). Gap: только indirect coverage через
// renderUpgradeBtn (buttons_render T3/R3) + throw-тесты (ui_throw). Прямых unit-тестов 0.
// M1-M8: disabled/text side-effects, throw btn/costEl, idempotent, custom text, no mutation, integration.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, markMaxed }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// M1: disabled=true side-effect
{ const btn = API.el('btn-test'); const costEl = API.el('cost-test');
  API.markMaxed(btn, costEl, 'макс');
  check('M1a: btn.disabled=true', btn.disabled === true); }

// M2: textContent = переданный текст
{ const btn = API.el('btn-test2'); const costEl = API.el('cost-test2');
  API.markMaxed(btn, costEl, 'тест-текст');
  check('M2: costEl.textContent="тест-текст"', costEl.textContent === 'тест-текст'); }

// M3: throw на missing btn (null)
{ const costEl = API.el('cost-test3');
  let threw = false;
  try { API.markMaxed(null, costEl, 'x'); } catch (e) { threw = /markMaxed: нет btn/.test(e.message); }
  check('M3: throw null btn', threw); }

// M3b: throw на undefined btn
{ const costEl = API.el('cost-test3b');
  let threw = false;
  try { API.markMaxed(undefined, costEl, 'x'); } catch (e) { threw = /markMaxed: нет btn/.test(e.message); }
  check('M3b: throw undefined btn', threw); }

// M4: throw на missing costEl (null)
{ const btn = API.el('btn-test4');
  let threw = false;
  try { API.markMaxed(btn, null, 'x'); } catch (e) { threw = /markMaxed: нет costEl/.test(e.message); }
  check('M4: throw null costEl', threw); }

// M4b: throw на undefined costEl
{ const btn = API.el('btn-test4b');
  let threw = false;
  try { API.markMaxed(btn, undefined, 'x'); } catch (e) { threw = /markMaxed: нет costEl/.test(e.message); }
  check('M4b: throw undefined costEl', threw); }

// M5: idempotent ×2 (disabled остаётся true, текст тот же)
{ const btn = API.el('btn-test5'); const costEl = API.el('cost-test5');
  API.markMaxed(btn, costEl, 'макс');
  API.markMaxed(btn, costEl, 'макс');
  check('M5: idempotent ×2 disabled=true', btn.disabled === true);
  check('M5b: idempotent ×2 text=макс', costEl.textContent === 'макс'); }

// M6: custom текст (разный от 'макс')
{ const btn = API.el('btn-test6'); const costEl = API.el('cost-test6');
  API.markMaxed(btn, costEl, 'custom-text-123');
  check('M6: custom text preserved', costEl.textContent === 'custom-text-123'); }

// M7: не мутирует другие поля btn (value, id)
{ const btn = API.el('btn-test7'); const costEl = API.el('cost-test7');
  btn.value = '42'; btn.id = 'btn-test7';
  API.markMaxed(btn, costEl, 'x');
  check('M7a: btn.value не мутирован', btn.value === '42');
  check('M7b: btn.id не мутирован', btn.id === 'btn-test7'); }

// M8: не мутирует другие поля costEl (id)
{ const btn = API.el('btn-test8'); const costEl = API.el('cost-test8');
  costEl.id = 'cost-test8';
  API.markMaxed(btn, costEl, 'x');
  check('M8: costEl.id не мутирован', costEl.id === 'cost-test8'); }

// M9: integration с renderUpgradeBtn (maxed=true → markMaxed)
{ API.setState({ ...API.DEFAULT(), science: 0 });
  const btn = API.el('btn-yield'); const costEl = API.el('yield-cost');
  // renderUpgradeBtn('btn-yield', 'yield-cost', true, 'макс', 0, 'x')
  // Но renderUpgradeBtn не экспортирован — проверяем через state + UPGRADES
  // Простая интеграция: markMaxed работает с реальными DOM-элементами
  API.markMaxed(btn, costEl, 'интеграция');
  check('M9: integration с реальными el disabled=true', btn.disabled === true);
  check('M9b: integration text=интеграция', costEl.textContent === 'интеграция'); }

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : 'FAILURES: ' + failures);
process.exit(failures);
