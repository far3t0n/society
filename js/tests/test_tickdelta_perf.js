// test_tickdelta_perf.js — performance profiling renderTickDelta (task 342)
// Goal: measure avg render time over 100 ticks, identify if optimization needed.

const { makeAPI } = require('./test_env.js');
const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, DEFAULT: () => DEFAULT_STATE, gameTick, computeFood, renderTickDelta, CONFIG: () => CONFIG, EPSILON: () => CONFIG.UI.EPSILON }');

let failures = 0;
function check(name, cond) {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name);
    if (!cond) failures++;
}

// --- Setup ---
API.setState({ ...API.DEFAULT(), people: 100, tick: 0 });

// --- P1: baseline — 10 ticks, warm-up ---
for (let i = 0; i < 10; i++) {
    API.gameTick();
}

// --- P2: measure 100 ticks ---
const times = [];
for (let i = 0; i < 100; i++) {
    const t0 = performance.now();
    API.gameTick();
    const t1 = performance.now();
    times.push(t1 - t0);
}

// --- P3: stats ---
const avg = times.reduce((a, b) => a + b, 0) / times.length;
const min = Math.min(...times);
const max = Math.max(...times);
const median = times.sort((a, b) => a - b)[50];

console.log('---');
console.log(`Ticks: 100`);
console.log(`Avg: ${avg.toFixed(3)}ms`);
console.log(`Min: ${min.toFixed(3)}ms`);
console.log(`Max: ${max.toFixed(3)}ms`);
console.log(`Median: ${median.toFixed(3)}ms`);
console.log(`---`);

// --- Contract checks ---
check('P1: avg < 1ms (no optimization needed)', avg < 1.0);
check('P2: max < 5ms (no outliers)', max < 5.0);
check('P3: median < 1ms (typical fast)', median < 1.0);

// --- Decision ---
if (avg >= 1.0) {
    console.log('⚠️  OPTIMIZATION NEEDED: avg >= 1ms');
    console.log('   → Profile hot paths (DOM cache, batching)');
} else {
    console.log('✅ PERF OK: no optimization needed');
}

console.log('---');
console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
process.exit(failures ? 1 : 0);