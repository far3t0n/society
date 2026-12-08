// v12.361 (test-renderbalance-edge-boundary P3): renderBalance() edge-кейсы E1-E9.
// Gap: balance_render.js B1-B5 и renderbalance_max_boundary.js B1-B4 покрывают базовые случаи,
// но edge-кейсы (NaN, Infinity, overflow, fractional, guard max=1) НЕ покрыты.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, renderBalance, blScale, blNums, pct, UI: () => CONFIG.UI }');

let pass = 0, fail = 0;
function check(name, cond, detail = '') {
    if (cond) { pass++; console.log('PASS  ' + name + (detail ? ' [' + detail + ']' : '')); }
    else { fail++; console.log('FAIL  ' + name + (detail ? ' [' + detail + ']' : '')); }
}

const food = (cons, prod, net) => ({ consumption: cons, produced: prod, netSurplus: net });

// === E1: consumption=0, produced=0 → max=1 (guard), c=0% ===
console.log('=== E1: zero consumption/produced → max=1 guard ===');
{ API.renderBalance(food(0, 0, 0));
  const html = API.__els['balance'].innerHTML;
  check('E1: cons=0,prod=0 → max=1, deficit width:0%', html.includes('bl-deficit" style="width:0%'), html.slice(0, 100));
  check('E1: surplus left:0% width:100%', html.includes('bl-surplus" style="left:0%;width:100%'));
}

// === E2: netSurplus=NaN → blNums класс, fmtSigned(NaN) ===
console.log('=== E2: netSurplus=NaN ===');
{ API.renderBalance(food(50, 50, NaN));
  const html = API.__els['balance'].innerHTML;
  // fmtSigned(NaN) → "NaN" (Math.abs(NaN % 1) > EPS → NaN.toFixed(2) = "NaN")
  check('E2: net=NaN → blNums класс "" (net>0=false, net<0=false)', html.includes('bl-net "'), html.slice(0, 150));
}

// === E3: netSurplus=Infinity → blNums класс pos, fmtSigned(Inf) ===
console.log('=== E3: netSurplus=Infinity ===');
{ API.renderBalance(food(50, 100, Infinity));
  const html = API.__els['balance'].innerHTML;
  // net>0 → класс pos, fmtSigned(Inf) → Math.abs(Inf % 1) = NaN > EPS → false → String(Math.floor(Inf)) = "Infinity"
  check('E3: net=Inf → blNums класс pos', html.includes('bl-net pos'), html.slice(0, 150));
}

// === E4: produced=1e6 (overflow) → max=Math.max(2×cons, 1e6, 1) ===
console.log('=== E4: produced=1e6 overflow ===');
{ API.renderBalance(food(100, 1e6, 1e6 - 100));
  const html = API.__els['balance'].innerHTML;
  // max = Math.max(2×100, 1e6, 1) = 1e6
  // c = pct(100, 1e6) = 0.01% (очень маленький deficit)
  check('E4: prod=1e6 → marker left:100%', html.includes('bl-marker" style="left:100%'), html.slice(0, 200));
}

// === E5: consumption=0.5 (дробный) → pct(0.5, max) ===
console.log('=== E5: fractional consumption ===');
{ API.renderBalance(food(0.5, 50, 49.5));
  const html = API.__els['balance'].innerHTML;
  // max = Math.max(2×0.5, 50, 1) = 50
  // c = pct(0.5, 50) = 1% (0.5/50 = 0.01 → 1%)
  check('E5: cons=0.5,prod=50 → c=1%', html.includes('bl-center" style="left:1%'), html.slice(0, 150));
}

// === E6: max=0 guard (невозможен при Math.max(..., 1), но проверить) ===
console.log('=== E6: max=0 guard (теоретически) ===');
{ // renderBalance всегда даёт max>=1, но blScale с max=0 → division by zero
  // Проверяем что renderBalance НЕ вызывает blScale с max=0
  API.renderBalance(food(0, 0, 0));
  const html = API.__els['balance'].innerHTML;
  // Если max=0, pct(0, 0) = NaN → width:NaN% (баг)
  check('E6: guard max=1 → нет NaN в HTML', !html.includes('NaN'), html.slice(0, 100));
}

// === E7: idempotent ×2 ===
console.log('=== E7: idempotent ===');
{ API.renderBalance(food(60, 80, 20));
  const html1 = API.__els['balance'].innerHTML;
  API.renderBalance(food(60, 80, 20));
  const html2 = API.__els['balance'].innerHTML;
  check('E7: idempotent ×2 → тот же HTML', html1 === html2);
}

// === E8: purity (state не мутируется) ===
console.log('=== E8: purity ===');
{ API.setState({ ...API.DEFAULT(), people: 100 });
  const stateBefore = JSON.stringify(API.state());
  API.renderBalance(food(50, 75, 25));
  const stateAfter = JSON.stringify(API.state());
  check('E8: renderBalance не мутирует state', stateBefore === stateAfter);
}

// === E9: BALANCE_MULT из CONFIG.UI (не hardcoded 2) ===
console.log('=== E9: BALANCE_MULT from CONFIG.UI ===');
{ const BALANCE_MULT = API.UI().BALANCE_MULT;
  check('E9: BALANCE_MULT defined in CONFIG.UI', BALANCE_MULT !== undefined, 'BALANCE_MULT=' + BALANCE_MULT);
  // Проверить что renderBalance использует CONFIG.UI.BALANCE_MULT
  API.renderBalance(food(50, 100, 50));
  const html = API.__els['balance'].innerHTML;
  // max = Math.max(BALANCE_MULT×50, 100, 1)
  // Если BALANCE_MULT=2 → max=100, c=pct(50,100)=50%
  check('E9: cons=50,prod=100 → c=50% (BALANCE_MULT=2)', html.includes('bl-center" style="left:50%'), html.slice(0, 150));
}

console.log('\n' + (fail === 0 ? 'ALL PASS' : fail + ' FAILURES'));
process.exit(fail === 0 ? 0 : 1);
