// v12.258 (test-distributekill-boundary P3): distributeKill() прямые unit-тесты D1-D12
// Gap: 38 тестовых ссылок, но 0 isolated unit — только через killDeficit (kosvenno)
// D1-D12: kill=0, kill<ww, kill=ww, ww<kill<ww+pr, kill=ww+pr, kill>ww+pr, ww=0, pr=0,
//          fractional kill, edge cases, monotonicity, idempotent
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, distributeKill }');

let pass = 0, fail = 0;
function check(name, cond) {
    if (cond) { pass++; console.log(`PASS ${name}`); }
    else { fail++; console.log(`FAIL ${name}`); }
}

// D1: kill=0 → no mutations, return {wood:0,priests:0,people:0}
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
const d1 = API.distributeKill(0);
check('D1 kill=0 → {wood:0,priests:0,people:0}', d1.wood === 0 && d1.priests === 0 && d1.people === 0);
check('D1 kill=0 → no ww mutation', API.state().woodWorkers === 30);
check('D1 kill=0 → no pr mutation', API.state().priests === 20);
check('D1 kill=0 → no people mutation', API.state().people === 100);

// D2: kill < ww → all from woodWorkers
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
const d2 = API.distributeKill(10);
check('D2 kill=10 < ww=30 → {wood:10,priests:0,people:0}', d2.wood === 10 && d2.priests === 0 && d2.people === 0);
check('D2 kill=10 → ww reduced to 20', API.state().woodWorkers === 20);
check('D2 kill=10 → pr unchanged', API.state().priests === 20);

// D3: kill = ww → woodWorkers=0, rest from priests
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
const d3 = API.distributeKill(30);
check('D3 kill=30=ww → {wood:30,priests:0,people:0}', d3.wood === 30 && d3.priests === 0 && d3.people === 0);
check('D3 kill=30 → ww=0', API.state().woodWorkers === 0);
check('D3 kill=30 → pr unchanged (20)', API.state().priests === 20);

// D4: ww < kill < ww+pr → all ww + part priests
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
const d4 = API.distributeKill(40);
check('D4 kill=40 (30<40<50) → {wood:30,priests:10,people:0}', d4.wood === 30 && d4.priests === 10 && d4.people === 0);
check('D4 kill=40 → ww=0', API.state().woodWorkers === 0);
check('D4 kill=40 → pr=10', API.state().priests === 10);

// D5: kill = ww+pr → ww=0, pr=0
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
const d5 = API.distributeKill(50);
check('D5 kill=50=ww+pr → {wood:30,priests:20,people:0}', d5.wood === 30 && d5.priests === 20 && d5.people === 0);
check('D5 kill=50 → ww=0', API.state().woodWorkers === 0);
check('D5 kill=50 → pr=0', API.state().priests === 0);

// D6: kill > ww+pr → ww=0, pr=0, people = kill-ww-pr
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
const d6 = API.distributeKill(80);
check('D6 kill=80 > ww+pr=50 → {wood:30,priests:20,people:30}', d6.wood === 30 && d6.priests === 20 && d6.people === 30);
check('D6 kill=80 → ww=0', API.state().woodWorkers === 0);
check('D6 kill=80 → pr=0', API.state().priests === 0);
check('D6 kill=80 → people unchanged (100)', API.state().people === 100);

// D7: ww=0, pr>0 → all from priests (if kill<pr) or priests+people
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 0, priests: 20 });
const d7 = API.distributeKill(10);
check('D7 ww=0, kill=10 < pr=20 → {wood:0,priests:10,people:0}', d7.wood === 0 && d7.priests === 10 && d7.people === 0);
check('D7 ww=0 → ww unchanged (0)', API.state().woodWorkers === 0);
check('D7 ww=0, kill=10 → pr=10', API.state().priests === 10);

// D8: ww>0, pr=0 → all from woodWorkers (if kill<ww) or woodWorkers+people
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 0 });
const d8 = API.distributeKill(15);
check('D8 pr=0, kill=15 < ww=30 → {wood:15,priests:0,people:0}', d8.wood === 15 && d8.priests === 0 && d8.people === 0);
check('D8 pr=0 → pr unchanged (0)', API.state().priests === 0);
check('D8 pr=0, kill=15 → ww=15', API.state().woodWorkers === 15);

// D9: kill > ww+pr+people → edge (people can be large)
API.setState({ ...API.DEFAULT(), people: 200, woodWorkers: 30, priests: 20 });
const d9 = API.distributeKill(150);
check('D9 kill=150 > ww+pr=50, < p=200 → {wood:30,priests:20,people:100}', d9.wood === 30 && d9.priests === 20 && d9.people === 100);

// D10: fractional kill (10.7) → NO truncation, preserves fractional values
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
const d10 = API.distributeKill(10.7);
check('D10 kill=10.7 → wood=10.7 (no truncation)', d10.wood === 10.7);
check('D10 kill=10.7 → ww reduced by 10.7 → 19.3', Math.abs(API.state().woodWorkers - 19.3) < 0.0001);
check('D10 kill=10.7 → priests=0, people=0', d10.priests === 0 && d10.people === 0);

// D11: idempotent (multiple calls with same kill)
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
API.distributeKill(10);
const ww_after_1 = API.state().woodWorkers;
API.distributeKill(10);
check('D11 idempotent: second call reduces ww further', API.state().woodWorkers === ww_after_1 - 10);

// D12: monotonicity (larger kill → larger wood component, up to ww)
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
const m1 = API.distributeKill(5).wood;
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
const m2 = API.distributeKill(10).wood;
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 30, priests: 20 });
const m3 = API.distributeKill(20).wood;
check('D12 monotonicity: kill 5<10<20 → wood ≤5 ≤10 ≤20', m1 === 5 && m2 === 10 && m3 === 20);

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail > 0 ? 1 : 0);

// Note: D10 fractional kill behavior — distributeKill uses Math.min, not Math.floor
// kill=10.7 → wood=10.7 (not 10), ww reduced by 10.7 → 19.3 (not 20)
// This is fact: function does NOT truncate, preserves fractional values
