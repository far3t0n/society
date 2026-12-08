// v12.463 (test-snapshot-lasttick-boundary): snapshot(food) — 0 прямых unit-тестов контракта.
// Gap: freshlasttick_boundary F1-F6 (freshLastTick), freshlasttick_keys_boundary K1-K6 (структура freshLastTick),
// snapshot_fields_boundary F1-F8 (полные значения snapshot), renderdelta_lasttick_boundary R1-R12 (lastTick=food.netSurplus).
// Здесь — единый набор тестов на Контракт snapshot: структура, порядок ключей, idempotent, purity, edge-кейсы.
const { makeAPI } = require('./test_env.js');
function mk() {
    return makeAPI(null, '{ state: () => state, setState: s => { state = s; }, computeFood, DEFAULT: () => DEFAULT_STATE, snapshot, freshLastTick }');
}

let failures = 0;
function check(name, cond, detail='') { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [ ' + detail + ' ]' : '')); if (!cond) failures++; }

// === S1: Базовый snapshot — state → snapshot ===
{ const A = mk();
  A.setState({ ...A.DEFAULT(), science: 50, people: 100 });
  const f = A.computeFood();
  const s = A.snapshot(f);
  check('S1: snapshot.science === state.science', s.science === 50);
  check('S1: snapshot.people === state.people', s.people === 100);
}

// === S2: Базовый snapshot — food → snapshot ===
{ const A = mk();
  const f = A.computeFood();
  const s = A.snapshot(f);
  check('S2: snapshot.produced === food.produced', s.produced === f.produced);
  check('S2: snapshot.consumption === food.consumption', s.consumption === f.consumption);
  check('S2: snapshot.net === food.netSurplus', s.net === f.netSurplus);
}

// === S3: Полный snapshot — все 6 полей ===
{ const A = mk();
  A.setState({ ...A.DEFAULT(), science: 10, people: 80, tick: 5 });
  const f = A.computeFood();
  const s = A.snapshot(f);
  check('S3: структура 6 полей', s.science !== undefined && s.people !== undefined && 
        s.tick !== undefined && s.net !== undefined && s.produced !== undefined && s.consumption !== undefined);
}

// === S4: net = food.netSurplus (v12.87: НЕ net, а netSurplus) ===
{ const A = mk();
  const f = A.computeFood();
  // Создаём food с net и netSurplus разными значениями для проверки
  const testFood = { net: 999, netSurplus: 42, produced: 100, consumption: 58 };
  const s = A.snapshot(testFood);
  check('S4: snapshot.net === food.netSurplus (не food.net)', s.net === 42 && s.net !== 999);
}

// === S5: produced из food (mapping 1:1) ===
{ const A = mk();
  const f = A.computeFood();
  check('S5: produced mapping', A.snapshot(f).produced === f.produced);
}

// === S6: consumption из food (mapping 1:1) ===
{ const A = mk();
  const f = A.computeFood();
  check('S6: consumption mapping', A.snapshot(f).consumption === f.consumption);
}

// === S7: Структура 6 полей (science/people/tick/net/produced/consumption) ===
{ const A = mk();
  const f = A.computeFood();
  const s = A.snapshot(f);
  const keys = Object.keys(s);
  check('S7: ровно 6 ключей', keys.length === 6);
  check('S7: все нужные ключи', keys.includes('science') && keys.includes('people') && 
        keys.includes('tick') && keys.includes('net') && keys.includes('produced') && keys.includes('consumption'));
}

// === S8: Порядок ключей 1:1 (v12.148: science < people < tick < net < produced < consumption) ===
{ const A = mk();
  const f = A.computeFood();
  const s = A.snapshot(f);
  const keys = Object.keys(s);
  check('S8: порядок ключей', keys[0] === 'science' && keys[1] === 'people' && keys[2] === 'tick' && 
        keys[3] === 'net' && keys[4] === 'produced' && keys[5] === 'consumption');
}

// === S9: Idempotent ×2 (snapshot → snapshot → идентичен) ===
{ const A = mk();
  A.setState({ ...A.DEFAULT(), science: 15, people: 90 });
  const f = A.computeFood();
  const s1 = A.snapshot(f);
  const s2 = A.snapshot(f);
  check('S9: idempotent', JSON.stringify(s1) === JSON.stringify(s2));
}

// === S10: Purity (state не мутирован, food не мутирован) ===
{ const A = mk();
  A.setState({ ...A.DEFAULT(), science: 20, people: 95 });
  const stateBefore = JSON.stringify(A.state());
  const f = A.computeFood();
  const foodBefore = JSON.stringify(f);
  A.snapshot(f);
  const stateAfter = JSON.stringify(A.state());
  const foodAfter = JSON.stringify(f);
  check('S10: purity — state не мутирован', stateBefore === stateAfter);
  check('S10: purity — food не мутирован', foodBefore === foodAfter);
}

// === S11: Дробные значения (people/science) ===
{ const A = mk();
  A.setState({ ...A.DEFAULT(), science: 12.345, people: 100.75 });
  const f = A.computeFood();
  const s = A.snapshot(f);
  check('S11: science дробный', s.science === 12.345);
  check('S11: people дробный', s.people === 100.75);
}

// === S12: Отрицательные значения ===
{ const A = mk();
  A.setState({ ...A.DEFAULT(), science: -10, people: -5 });
  const f = A.computeFood();
  const s = A.snapshot(f);
  check('S12: science отрицательный', s.science === -10);
  check('S12: people отрицательный', s.people === -5);
}

// === S13: tick=0 (boundary) ===
{ const A = mk();
  A.setState({ ...A.DEFAULT(), tick: 0 });
  const f = A.computeFood();
  const s = A.snapshot(f);
  check('S13: tick=0', s.tick === 0);
}

// === S14: food без netSurplus → undefined (не throw) ===
{ const A = mk();
  const incompleteFood = { produced: 100, consumption: 50 }; // нет netSurplus
  let threw = false;
  let s;
  try {
    s = A.snapshot(incompleteFood);
  } catch (e) {
    threw = true;
  }
  check('S14: food без netSurplus не throw', !threw);
  check('S14: snapshot.net === undefined', s && s.net === undefined);
}

// === S15: freshLastTick() vs snapshot(DEFAULT food) — идентичны при state=0 ===
{ const A = mk();
  A.setState({ ...A.DEFAULT() });
  const f = A.computeFood();
  const s = A.snapshot(f);
  const fresh = A.freshLastTick();
  // freshLastTick: { science: 0, people: state.people, tick: state.tick, net: 0, produced: 0, consumption: 0 }
  // snapshot: { science: state.science, people: state.people, tick: state.tick, net: food.netSurplus, produced: food.produced, consumption: food.consumption }
  // При state=0 и DEFAULT food они должны совпадать (если food.produced=0, consumption=0, netSurplus=0)
  const samePeople = s.people === fresh.people;
  const sameTick = s.tick === fresh.tick;
  const sameScience = s.science === fresh.science;
  // Проверяем что freshLastTick структура совпадает с snapshot
  check('S15: freshLastTick структура', fresh.science === 0 && fresh.net === 0 && 
        fresh.produced === 0 && fresh.consumption === 0);
  check('S15: snapshot vs freshLastTick (people/tick/science)', samePeople && sameTick && sameScience);
}

process.exit(failures ? 1 : 0);