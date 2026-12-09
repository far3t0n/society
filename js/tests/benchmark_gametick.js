// Task 142: benchmark gameTick() performance (через test_env.js)
// Task 248: proper test assertions for run-all.js detection
const { makeAPI } = require('./test_env.js');

const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, gameTick, DEFAULT: () => DEFAULT_STATE }');

console.log('=== Performance Benchmark: gameTick() ===\n');

let failures = 0;
function check(name, cond, detail = '') {
    console.log((cond ? 'PASS' : 'FAIL') + '  ' + name + (detail ? '  (' + detail + ')' : ''));
    if (!cond) failures++;
}

// Reset state to realistic values
API.setState({ ...API.DEFAULT(), people: 100, woodWorkers: 50, priests: 10, science: 0, runSci: 0, tick: 0 });

// Benchmark 1: 1000 тиков подряд
const ITERATIONS = 1000;
const start = process.hrtime.bigint();

for (let i = 0; i < ITERATIONS; i++) {
  API.gameTick();
}

const end = process.hrtime.bigint();
const totalMs = Number(end - start) / 1e6;
const avgMs = totalMs / ITERATIONS;

console.log(`Iterations: ${ITERATIONS}`);
console.log(`Total time: ${totalMs.toFixed(2)}ms`);
console.log(`Average per tick: ${avgMs.toFixed(3)}ms`);
console.log(`Target: <10ms per tick\n`);

check('base benchmark: avg < 10ms/tick', avgMs < 10, `${avgMs.toFixed(3)}ms`);

// Benchmark 2: стресс — 10000 тиков
console.log('=== Stress Test: 10000 ticks ===\n');
const STRESS_ITER = 10000;
const sStart = process.hrtime.bigint();

for (let i = 0; i < STRESS_ITER; i++) {
  API.gameTick();
}

const sEnd = process.hrtime.bigint();
const stressTotal = Number(sEnd - sStart) / 1e6;
const stressAvg = stressTotal / STRESS_ITER;

console.log(`Iterations: ${STRESS_ITER}`);
console.log(`Total time: ${stressTotal.toFixed(2)}ms`);
console.log(`Average per tick: ${stressAvg.toFixed(3)}ms\n`);

check('stress benchmark: avg < 10ms/tick', stressAvg < 10, `${stressAvg.toFixed(3)}ms`);

console.log('=== Summary ===');
console.log(`Base (1k ticks): ${avgMs.toFixed(3)}ms/tick`);
console.log(`Stress (10k ticks): ${stressAvg.toFixed(3)}ms/tick`);
console.log(`Recommendation: ${stressAvg > 5 ? 'Optimize needed' : 'Performance OK'}\n`);

console.log('=== Regression Check ===\n');

const BASELINE_TARGET = 1.0;  // ms per tick
const REGRESSION_LIMIT = 2.0; // fail if >2ms

// Check base benchmark against baseline target
console.log(`Baseline target: ${BASELINE_TARGET}ms/tick`);
check('baseline: avg < 1ms target', avgMs < BASELINE_TARGET, `${avgMs.toFixed(3)}ms`);

// Check stress benchmark against regression limit
console.log(`Regression limit: ${REGRESSION_LIMIT}ms/tick`);
check('stress: avg < 2ms limit', stressAvg < REGRESSION_LIMIT, `${stressAvg.toFixed(3)}ms`);

console.log(`\n${failures} FAIL, ${4 - failures} PASS`);
process.exit(failures > 0 ? 1 : 0);
