// test-snapshot-fields-boundary: snapshot(food) — каждое поле = state/food-значению (state.js).
// snapshot_boundary.js — shape/keys + freshLastTick/resetLastTick; snapshot_roundtrip.js — roundtrip вокруг gameTick.
// Здесь — полевые mapping-инварианты: snapshot.X === state.X / food.X по одному полю на тест,
// включая tick-путь (gameTick → snapshot), дробные/нулевые/отрицательные значения.
const { makeAPI } = require('./test_env.js');
function mk() {
    return makeAPI(null, '{ state: () => state, setState: s => { state = s; }, computeFood, DEFAULT: () => DEFAULT_STATE, tick: gameTick, snapshot }');
}

let failures = 0;
function check(name, cond, detail='') { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [ ' + detail + ' ]' : '')); if (!cond) failures++; }

// F1: science — snapshot.science === state.science (mapping 1:1, нет round/floor)
{ const A = mk();
  A.setState({ ...A.DEFAULT(), science: 123.456 });
  check('F1: science = state.science (дробный)', A.snapshot(A.computeFood()).science === 123.456); }

// F1b: science = 0 (fresh, нет drift)
{ const A = mk();
  check('F1b: science = 0 (fresh)', A.snapshot(A.computeFood()).science === 0); }

// F2: people — snapshot.people === state.people
{ const A = mk();
  A.setState({ ...A.DEFAULT(), people: 57 });
  check('F2: people = state.people', A.snapshot(A.computeFood()).people === 57); }

// F2b: people дробный (v12.92 applyGrowth — остаток <1 живёт в people)
{ const A = mk();
  A.setState({ ...A.DEFAULT(), people: 100.75 });
  check('F2b: people = 100.75 (дробный)', A.snapshot(A.computeFood()).people === 100.75); }

// F3: net — snapshot.net === food.netSurplus (не state)
{ const A = mk();
  const f = A.computeFood();
  check('F3: net = food.netSurplus', A.snapshot(f).net === f.netSurplus); }

// F3b: net отрицательный (deficit) — mapping без abs/clamp
{ const A = mk();
  A.setState({ ...A.DEFAULT(), people: 130 });
  const f = A.computeFood();
  check('F3b: net = netSurplus (deficit)', A.snapshot(f).net === f.netSurplus && f.netSurplus < 0); }

// F4: produced — snapshot.produced === food.produced
{ const A = mk();
  const f = A.computeFood();
  check('F4: produced = food.produced', A.snapshot(f).produced === f.produced); }

// F5: consumption — snapshot.consumption === food.consumption
{ const A = mk();
  const f = A.computeFood();
  check('F5: consumption = food.consumption', A.snapshot(f).consumption === f.consumption); }

// F6: tick — snapshot.tick === state.tick (mapping, нет +/-)
{ const A = mk();
  A.setState({ ...A.DEFAULT(), tick: 42 });
  check('F6: tick = state.tick (статичный)', A.snapshot(A.computeFood()).tick === 42); }

// F6b: tick после gameTick — snapshot.tick = state.tick (тик учтён, не stale)
{ const A = mk();
  A.tick();
  check('F6b: tick = state.tick (после тика)', A.snapshot(A.computeFood()).tick === A.state().tick && A.state().tick === 1); }

// F7: все 6 полей одновременно consistent — snapshot === {state, food} (совместный инвариант)
{ const A = mk();
  A.setState({ ...A.DEFAULT(), science: 9.5, people: 88, tick: 21 });
  const f = A.computeFood();
  const s = A.snapshot(f);
  check('F7: все 6 полей', s.science === 9.5 && s.people === 88 && s.net === f.netSurplus
      && s.produced === f.produced && s.consumption === f.consumption && s.tick === 21); }

// F8: stale-food-защита — snapshot(freshFood).net !== oldFood.netSurplus при мутировании state
{ const A = mk();
  const old = A.computeFood();
  A.setState({ ...A.DEFAULT(), people: 130 });
  const fresh = A.computeFood();
  check('F8: net = fresh food (не stale)', A.snapshot(fresh).net === fresh.netSurplus && fresh.netSurplus !== old.netSurplus); }

process.exit(failures ? 1 : 0);
