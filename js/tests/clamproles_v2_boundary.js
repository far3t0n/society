// test-clamproles-boundary-v2: clampRoles — boundary пропорционального scale.
// T1-T7 (v12.43): no-op, scale, p=0, ww=0, overflow, idempotent, round(99×0.99) v12.117.
// v12.117: floor → round (p дробный → priests целое). Здесь: где именно режет round — scale=1, dробный ww, pr < scale-остатка,
// round до 0, остаток pr=max(0,...), idempotency dробных.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, clampRoles }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B1: scale≈1 (sum = people + 0.001) — round(ww×scale) (v12.117: floor → round), остаток уходит в pr
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 50.001, woodWorkers: 50 });
  API.clampRoles();
  check('B1a: scale≈1 — ww=round(50×100/100.001)=50 (v12.117: floor → round)', API.state().woodWorkers === 50);
  check('B1b: scale≈1 — pr=p-ww=50 (остаток уходит в pr)', API.state().priests === 50); }

// B2: dробный ww — round режет хвост, pr = p - round(ww)
{ API.setState({ ...API.DEFAULT(), people: 10, priests: 10, woodWorkers: 9.9 });
  // sum=19.9, scale=10/19.9=0.502512...; ww=round(9.9×0.502512)=round(4.97487)=5; pr=10-5=5
  API.clampRoles();
  check('B2a: ww=9.9 — ww=round(9.9×10/19.9)=5', API.state().woodWorkers === 5);
  check('B2b: ww=9.9 — pr=p-ww=5', API.state().priests === 5); }

// B3: pr меньше scale-остатка — прерогатива на ww (round), pr получает остаток
{ API.setState({ ...API.DEFAULT(), people: 10, priests: 1, woodWorkers: 99 });
  // sum=100, scale=0.1; ww=round(99×0.1)=round(9.9)=10; pr=10-10=0
  API.clampRoles();
  check('B3a: pr мал — ww=round(99×0.1)=10', API.state().woodWorkers === 10);
  check('B3b: pr мал — pr=p-ww=0', API.state().priests === 0); }

// B4: round до 0 — ww×scale < 0.5 (ww целый, scale < 0.5/ww)
{ API.setState({ ...API.DEFAULT(), people: 1, priests: 100, woodWorkers: 5 });
  // sum=105, scale=1/105=0.00952; ww=round(5×0.00952)=round(0.0476)=0; pr=1-0=1
  API.clampRoles();
  check('B4a: round→0 — ww=round(5/105)=0', API.state().woodWorkers === 0);
  check('B4b: round→0 — pr=p-ww=1', API.state().priests === 1);
  check('B4c: round→0 — sum=p=1', API.state().woodWorkers + API.state().priests === 1); }

// B5: pr=max(0, ...) — p - ww < 0 невозможно (ww ≤ p), но p=0 — pr=0, не -ww
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 3.3, woodWorkers: 0.5 });
  API.clampRoles();
  check('B5a: p=0 — pr=max(0,0)=0', API.state().priests === 0);
  check('B5b: p=0 — ww=round(0.5×0)=0', API.state().woodWorkers === 0); }

// B6: idempotency dробных — 2-й вызов no-op (в т.ч. после B2/B4)
{ API.setState({ ...API.DEFAULT(), people: 10, priests: 10, woodWorkers: 9.9 });
  API.clampRoles();
  const w1 = API.state().woodWorkers, p1 = API.state().priests;
  API.clampRoles();
  check('B6a: idempotent dробный — 2-й вызов no-op (ww=' + w1 + ', pr=' + p1 + ')',
        API.state().woodWorkers === w1 && API.state().priests === p1);
  check('B6b: idempotent dробный — sum=p', w1 + p1 === 10); }

// B7: точность round: ww×scale дробное — round (v12.117: floor → round)
{ API.setState({ ...API.DEFAULT(), people: 10, priests: 10, woodWorkers: 20 });
  // sum=30, scale=10/30=1/3; ww=round(20/3)=round(6.667)=7; pr=10-7=3
  API.clampRoles();
  check('B7a: 20/3 — ww=round(6.667)=7', API.state().woodWorkers === 7);
  check('B7b: 20/3 — pr=p-ww=3', API.state().priests === 3); }

// B8: total=0 (p=0, pr=0, ww=0) — no-op (не деление на 0)
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 0, woodWorkers: 0 });
  API.clampRoles();
  check('B8: total=0 — no-op (ww=0, pr=0)', API.state().woodWorkers === 0 && API.state().priests === 0); }

process.exit(failures ? 1 : 0);
