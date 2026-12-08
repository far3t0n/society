// test-territorycost-boundary (v12.437, сгенерированная P3-таска):
// territoryCost() (js/territory.js:5, v12.74 refactor-sci-cost-unify) — 0 dedicated
// boundary-тестов. Gap: scicost_boundary.js S9b проверял только finite(MAX-1) для TERR;
// здесь — прямые boundary-контракты обёртки territoryCost.
//   TC1: territoryCost(0) = BASE_COST = 500 (базовая стоимость, pow(mult,0)=1)
//   TC2: territoryCost(5) = 500*1.5^5 = 3796.875 (формула base*mult^level, дробный без round)
//   TC3: territoryCost(MAX=10) finite (1.5^10 — игровой потолок)
//   TC4: territoryCost(l) === sciCost(BASE_COST, COST_MULT, l) ×levels (обёртка 1:1, CODING_RULES 3)
//   TC5: finite 0..MAX-1 (весь игровой диапазон), NaN нет
//   TC6: territoryCost(-1) = 500/1.5 (отрицательный level — boundary, pow корректен)
//   TC7: монотонность (l↑ → cost↑) 0..9
//   TC8: чистая функция (state/CONFIG не мутирует)
//   TC9: idempotent ×2 (1:1 значения)
//   TC10: 1:1 с формулой CONFIG.TERR (BASE_COST * COST_MULT^l) для l=0..MAX
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ territoryCost, sciCost, TERR: () => CONFIG.TERR, state: () => state, CONFIG: () => CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- TC1: базовая стоимость level=0 ---
check('TC1: territoryCost(0) = BASE_COST (500, pow(mult,0)=1)', API.territoryCost(0) === API.TERR().BASE_COST);

// --- TC2: формула base*mult^level, дробный результат без round ---
{ const l = 5;
  const want = API.TERR().BASE_COST * Math.pow(API.TERR().COST_MULT, l);
  check('TC2: territoryCost(5) = 500*1.5^5 = 3796.875 (дробный, без round)', API.territoryCost(l) === want); }

// --- TC3: MAX-level конечен (1.5^10 — игровой потолок) ---
check('TC3: territoryCost(MAX=10) finite (1.5^10)', Number.isFinite(API.territoryCost(API.TERR().MAX_LEVEL)));

// --- TC4: обёртка 1:1 с sciCost(BASE, MULT, l) на всех уровнях 0..MAX ---
{ let allEq = true;
  for (let l = 0; l <= API.TERR().MAX_LEVEL; l++) {
      if (API.territoryCost(l) !== API.sciCost(API.TERR().BASE_COST, API.TERR().COST_MULT, l)) allEq = false;
  }
  check('TC4: territoryCost(l) === sciCost(BASE,MULT,l) ×11 (0..MAX, обёртка 1:1)', allEq); }

// --- TC5: весь игровой диапазон 0..MAX-1 конечен, NaN нет ---
{ let allFin = true;
  for (let l = 0; l < API.TERR().MAX_LEVEL; l++) {
      if (!Number.isFinite(API.territoryCost(l))) allFin = false;
  }
  check('TC5: territoryCost(l) finite для l=0..MAX-1 (игровой диапазон)', allFin); }

// --- TC6: отрицательный level (boundary; в игре level >= 0) ---
{ const l = -1;
  const want = API.TERR().BASE_COST / API.TERR().COST_MULT;
  check('TC6: territoryCost(-1) = BASE/MULT = 333.333... (отрицательный level, pow корректен)', Math.abs(API.territoryCost(l) - want) < 1e-9); }

// --- TC7: монотонность (l↑ → cost↑) на 0..MAX-1 ---
{ let mono = true;
  for (let l = 0; l < API.TERR().MAX_LEVEL; l++) {
      if (!(API.territoryCost(l + 1) > API.territoryCost(l))) mono = false;
  }
  check('TC7: монотонность territoryCost (l↑ → cost↑) 0..MAX', mono); }

// --- TC8: чистая функция (state/CONFIG не мутируются) ---
{ const sBefore = JSON.stringify(API.state());
  const cBefore = JSON.stringify(API.TERR());
  API.territoryCost(3); API.territoryCost(7);
  check('TC8: territoryCost — чистая функция (state+CONFIG не мутируются)', JSON.stringify(API.state()) === sBefore && JSON.stringify(API.TERR()) === cBefore); }

// --- TC9: idempotent ×2 (повторный вызов → 1:1 значение) ---
check('TC9a: idempotent ×2 territoryCost(3)', API.territoryCost(3) === API.territoryCost(3));
check('TC9b: idempotent ×2 territoryCost(9)', API.territoryCost(9) === API.territoryCost(9));

// --- TC10: 1:1 с формулой CONFIG.TERR для всех l=0..MAX ---
{ let allOk = true;
  for (let l = 0; l <= API.TERR().MAX_LEVEL; l++) {
      const want = API.TERR().BASE_COST * Math.pow(API.TERR().COST_MULT, l);
      if (API.territoryCost(l) !== want) allOk = false;
  }
  check('TC10: territoryCost(l) === BASE*COST_MULT^l ×11 (0..MAX, формула 1:1)', allOk); }

process.exit(failures ? 1 : 0);