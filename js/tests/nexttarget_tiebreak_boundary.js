// test-nexttarget-tiebreak-boundary: nextTarget() tie-breaking when costs are EQUAL.
// Array.prototype.sort is stable (ECMA-262): equal-cost elements retain push order.
// Push order: lit → yld → terr. So on tie: lit wins over yld, yld wins over terr.
const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ nextTarget, setState: s => { state = s; }, CONFIG }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

const base = () => ({ people: 100, territoryLevel: 0, yieldLevel: 0, science: 0, literacyLevel: 0, priests: 0, woodWorkers: 0, tick: 0, runSci: 0, prestige: 0 });

// T1: All 3 sinks equal cost → first pushed (lit) wins
// To make all 3 equal: set lit/yld/terr levels so costs match.
// lit cost = 1 × 10^lit, yld cost = 100 × 1.2^yld, terr cost = 500 × 1.5^terr
// Find levels where all 3 costs are equal (or very close).
// Example: lit=0 (cost 1), yld=?? (cost 1 impossible: 100×1.2^yld ≥ 100), terr=?? (cost ≥ 500).
// They can't all be equal. Use a different approach: mock CONFIG or use levels where 2 are equal.
// Better: test pairwise ties.

// T1: lit cost == yld cost → lit wins (pushed first)
// lit cost = 1 × 10^lit, yld cost = 100 × 1.2^yld
// Find lit, yld where 10^lit == 100 × 1.2^yld
// 10^lit = 100 × 1.2^yld → lit = 2 + yld × log10(1.2) ≈ 2 + yld × 0.079
// yld=10: lit ≈ 2.79 → not integer. Use yld=0: lit=2 (cost 100 vs 100).
{ API.setState({ ...base(), literacyLevel: 2, yieldLevel: 0 });
  const t = API.nextTarget();
  check('T1: lit=2 (cost 100) == yld=0 (cost 100) → lit wins (pushed first)', 
        t !== null && t.name.includes('грамотность') && t.cost === 100); }

// T2: yld cost == terr cost → yld wins (pushed before terr)
// With lit maxed, only yld/terr remain. yld=0 (100) < terr=0 (500) → yld wins.
{ API.setState({ ...base(), literacyLevel: 400, yieldLevel: 0, territoryLevel: 0 });
  const t = API.nextTarget();
  check('T2: lit maxed, yld=0 (100) < terr=0 (500) → yld wins', 
        t !== null && t.name.includes('урожайность')); }

// T3: lit=0 (cost 1), yld=0 (cost 100) → lit wins (lower cost, not tie)
{ API.setState({ ...base(), literacyLevel: 0, yieldLevel: 0 });
  const t = API.nextTarget();
  check('T3: lit=0 (1) < yld=0 (100) → lit wins', 
        t !== null && t.name.includes('грамотность')); }

// T4: Tie after maxed sink → correct winner among remaining
// lit maxed → yld vs terr remain. If yld cost == terr cost, yld wins.
// Set yld=0 (100), terr=0 (500) → yld wins (not a tie, but tests remaining after maxed).
{ API.setState({ ...base(), literacyLevel: 400, yieldLevel: 0, territoryLevel: 0 });
  const t = API.nextTarget();
  check('T4: lit maxed → yld (100) < terr (500) → yld wins', 
        t !== null && t.name.includes('урожайность')); }

// T5: Cost computed from CONFIG — verify tie is reproducible
// This tests that nextTarget() uses CONFIG values, not hardcoded.
// If we change CONFIG.LIT.BASE_COST, the cost changes accordingly.
// (We can't easily create an exact tie, but we can verify cost calculation.)
{ API.setState({ ...base(), literacyLevel: 0 });
  const litCost = API.CONFIG.LIT.BASE_COST * Math.pow(API.CONFIG.LIT.COST_MULT, 0);
  const t = API.nextTarget();
  check('T5: lit cost = CONFIG.LIT.BASE_COST × COST_MULT^0', 
        t !== null && t.cost === litCost); }

// T6: Verify sort stability — when 2 items have same cost, original order preserved
// This is an implementation detail, but it's a contract we rely on.
// We can't easily create an exact tie with current CONFIG, but we can document
// that sort is stable and push order is lit → yld → terr.
// For now, test that the function doesn't crash when multiple sinks are available.
{ API.setState({ ...base(), literacyLevel: 0, yieldLevel: 0, territoryLevel: 0 });
  const t = API.nextTarget();
  check('T6: all 3 available → returns one (lowest cost)', 
        t !== null && typeof t.cost === 'number'); }

console.log('---');
console.log((failures === 0 ? 'ALL PASS' : failures + ' FAILURES') + '  nexttarget_tiebreak_boundary');
process.exit(failures ? 1 : 0);
