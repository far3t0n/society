// test-donutpct-boundary: donutWoodPct edge-кейсы — 12 тестов (W1-W12).
// Gap в donut_math.js: отрицательный foodPct, over-state, ww>people, cons=0, monotonicity.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, donutFoodPct, donutWoodPct, stickConsumption, EPS: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond, detail='') { console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? ' [' + detail + ']' : '')); if (!cond) failures++; }

// W1: donutWoodPct(-10) при cons=100 (people=100, ww=40 → production=min(160,100)=100), cons=min(100,100,120)=100 → cons%=100 → min(110, 100)=100
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 40 });
  const wp = API.donutWoodPct(-10);
  check('W1: foodPct=-10 → woodPct=min(110, 100)=100', wp === 100, String(wp)); }

// W2: donutWoodPct(110) при cons=40, people=100 → min(-10, 40) = -10 (ФАКТ: может быть < 0)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 40 });
  const wp = API.donutWoodPct(110);
  check('W2: foodPct=110 → woodPct=min(-10, 40)=-10', wp === -10, String(wp)); }

// W3: people=150, cap=120 → pct() клампит foodPct до 100 → donutWoodPct(100)=min(0, cons%)=0
{ API.setState({ ...API.DEFAULT(), people: 150, woodWorkers: 10 });
  const fp = API.donutFoodPct(120); // pct(150,120) → clamp 100
  const wp = API.donutWoodPct(fp);
  check('W3: people=150, cap=120 → pct clamp: foodPct=100, woodPct=0', fp === 100 && wp === 0, `fp=${fp}, wp=${wp}`); }

// W4: people=50, ww=100 (перегрузка) → stickConsumption=min(400,50,120)=50 → cons/people=100%
{ API.setState({ ...API.DEFAULT(), people: 50, woodWorkers: 100 });
  const cons = API.stickConsumption();
  const wp = API.donutWoodPct(0); // foodPct=0 → min(100, 100) = 100
  check('W4: ww=100 > people=50 → cons=50, woodPct(0)=100', cons === 50 && wp === 100, `cons=${cons}, wp=${wp}`); }

// W5: people=0, ww=10 → stickConsumption=0 (production=0, нет людей) → woodPct=0
{ API.setState({ ...API.DEFAULT(), people: 0, woodWorkers: 10 });
  const cons = API.stickConsumption();
  const wp = API.donutWoodPct(0);
  check('W5: people=0, ww=10 → cons=0, woodPct=0', cons === 0 && wp === 0, `cons=${cons}, wp=${wp}`); }

// W6: people=10, ww=0 → stickConsumption=0 → woodPct=0
{ API.setState({ ...API.DEFAULT(), people: 10, woodWorkers: 0 });
  const cons = API.stickConsumption();
  const wp = API.donutWoodPct(0);
  check('W6: ww=0 → cons=0, woodPct=0', cons === 0 && wp === 0, `cons=${cons}, wp=${wp}`); }

// W7: foodPct=50, cons/people=60% → woodPct=min(50, 60)=50 (clamp)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 60 });
  const cons = API.stickConsumption(); // min(240, 100, 120)=100 → cons/people=100%
  const wp = API.donutWoodPct(50); // min(50, 100) = 50
  check('W7: foodPct=50, cons/people=100% → woodPct=50 (clamp)', wp === 50, String(wp)); }

// W8: foodPct=50, cons/people=40% → woodPct=min(50, 40)=40 (не clamp)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 20 });
  const cons = API.stickConsumption(); // min(80, 100, 120)=80 → cons/people=80%
  const wp = API.donutWoodPct(50); // min(50, 80) = 50 (clamp! не 80)
  check('W8: foodPct=50, cons/people=80% → woodPct=50 (clamp < 80)', wp === 50, String(wp)); }

// W9: monotonicity — foodPct 30→60→90 → woodPct убывает
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 50 });
  const cons = API.stickConsumption(); // min(200, 100, 120)=100 → cons/people=100%
  const wp30 = API.donutWoodPct(30); // min(70, 100) = 70
  const wp60 = API.donutWoodPct(60); // min(40, 100) = 40
  const wp90 = API.donutWoodPct(90); // min(10, 100) = 10
  check('W9: monotonicity foodPct 30→60→90 → woodPct 70→40→10',
        wp30 > wp60 && wp60 > wp90, `${wp30}, ${wp60}, ${wp90}`); }

// W10: чистая функция — donutWoodPct(x) не мутирует state
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10 });
  const before = JSON.stringify(API.state());
  API.donutWoodPct(50);
  const after = JSON.stringify(API.state());
  check('W10: donutWoodPct чистая функция', before === after); }

// W11: idempotent ×2 — donutWoodPct(x) === donutWoodPct(x)
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10 });
  const wp1 = API.donutWoodPct(50);
  const wp2 = API.donutWoodPct(50);
  check('W11: idempotent ×2', wp1 === wp2); }

// W12: gameTick-consistency — после тика (people изменился) → foodPct/woodPct пересчитаны
{ API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 10 });
  const fp_before = API.donutFoodPct(120);
  const wp_before = API.donutWoodPct(fp_before);
  // имитируем тик: people +10
  API.setState({ ...API.DEFAULT(), people: 110, woodWorkers: 10 });
  const fp_after = API.donutFoodPct(120);
  const wp_after = API.donutWoodPct(fp_after);
  check('W12: после изменения people → pct пересчитаны',
        fp_before !== fp_after || wp_before !== wp_after,
        `before: fp=${fp_before}, wp=${wp_before}; after: fp=${fp_after}, wp=${wp_after}`); }

console.log('---');
console.log(failures === 0 ? 'ALL PASS (12)' : failures + ' FAIL');
process.exit(failures === 0 ? 0 : 1);
