// test-clamproles-boundary-v2: clampRoles — boundary пропорционального scale.
// T1-T7 (v12.43): no-op, scale, p=0, ww=0, overflow, idempotent, floor(99×0.99).
// Здесь: где именно режет floor — scale=1, dробный ww, pr < scale-остатка,
// floor до 0, остаток pr=max(0,...), idempotency dробных.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, clampRoles }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// B1: scale≈1 (sum = people + 0.001) — floor(ww×scale) < ww, остаток уходит в pr
{ API.setState({ ...API.DEFAULT(), people: 100, priests: 50.001, woodWorkers: 50 });
  API.clampRoles();
  check('B1a: scale≈1 — ww=floor(50×100/100.001)=49', API.state().woodWorkers === 49);
  check('B1b: scale≈1 — pr=p-ww=51 (остаток уходит в pr)', API.state().priests === 51); }

// B2: dробный ww — floor режет хвост, pr = p - floor(ww)
{ API.setState({ ...API.DEFAULT(), people: 10, priests: 10, woodWorkers: 9.9 });
  // sum=19.9, scale=10/19.9=0.502512...; ww=floor(9.9×0.502512)=floor(4.97487)=4; pr=10-4=6
  API.clampRoles();
  check('B2a: ww=9.9 — ww=floor(9.9×10/19.9)=4', API.state().woodWorkers === 4);
  check('B2b: ww=9.9 — pr=p-ww=6', API.state().priests === 6); }

// B3: pr меньше scale-остатка — прерогатива на ww (floor), pr получает остаток
{ API.setState({ ...API.DEFAULT(), people: 10, priests: 1, woodWorkers: 99 });
  // sum=100, scale=0.1; ww=floor(99×0.1)=floor(9.9)=9; pr=10-9=1
  API.clampRoles();
  check('B3a: pr мал — ww=floor(99×0.1)=9', API.state().woodWorkers === 9);
  check('B3b: pr мал — pr=p-ww=1', API.state().priests === 1); }

// B4: floor до 0 — ww×scale < 1 (ww целый, scale < 1/ww)
{ API.setState({ ...API.DEFAULT(), people: 1, priests: 100, woodWorkers: 5 });
  // sum=105, scale=1/105=0.00952; ww=floor(5×0.00952)=floor(0.0476)=0; pr=1-0=1
  API.clampRoles();
  check('B4a: floor→0 — ww=floor(5/105)=0', API.state().woodWorkers === 0);
  check('B4b: floor→0 — pr=p-ww=1', API.state().priests === 1);
  check('B4c: floor→0 — sum=p=1', API.state().woodWorkers + API.state().priests === 1); }

// B5: pr=max(0, ...) — p - ww < 0 невозможно (ww ≤ p), но p=0 — pr=0, не -ww
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 3.3, woodWorkers: 0.5 });
  API.clampRoles();
  check('B5a: p=0 — pr=max(0,0)=0', API.state().priests === 0);
  check('B5b: p=0 — ww=floor(0.5×0)=0', API.state().woodWorkers === 0); }

// B6: idempotency dробных — 2-й вызов no-op (в т.ч. после B2/B4)
{ API.setState({ ...API.DEFAULT(), people: 10, priests: 10, woodWorkers: 9.9 });
  API.clampRoles();
  const w1 = API.state().woodWorkers, p1 = API.state().priests;
  API.clampRoles();
  check('B6a: idempotent dробный — 2-й вызов no-op (ww=' + w1 + ', pr=' + p1 + ')',
        API.state().woodWorkers === w1 && API.state().priests === p1);
  check('B6b: idempotent dробный — sum=p', w1 + p1 === 10); }

// B7: точность floor на границе: ww×scale ровно целое — floor = целое (не p-1)
{ API.setState({ ...API.DEFAULT(), people: 10, priests: 10, woodWorkers: 20 });
  // sum=30, scale=10/30=1/3; ww=floor(20/3)=floor(6.666)=6; pr=10-6=4
  API.clampRoles();
  check('B7a: 20/3 — ww=floor(6.667)=6', API.state().woodWorkers === 6);
  check('B7b: 20/3 — pr=p-ww=4', API.state().priests === 4); }

// B8: total=0 (p=0, pr=0, ww=0) — no-op (не деление на 0)
{ API.setState({ ...API.DEFAULT(), people: 0, priests: 0, woodWorkers: 0 });
  API.clampRoles();
  check('B8: total=0 — no-op (ww=0, pr=0)', API.state().woodWorkers === 0 && API.state().priests === 0); }

process.exit(failures ? 1 : 0);
