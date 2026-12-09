// Task 142: benchmark gameTick() performance (через test_env.js)
const { makeAPI } = require('./test_env.js');

const API = makeAPI(null, '{ state: () => state, setState: s => { state = s; }, gameTick, DEFAULT: () => DEFAULT_STATE }');

console.log('=== Performance Benchmark: gameTick() ===\n');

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
console.log(`Target: <10ms per tick`);
console.log(`Status: ${avgMs < 10 ? '✅ PASS' : '❌ FAIL'}\n`);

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
console.log(`Average per tick: ${stressAvg.toFixed(3)}ms`);
console.log(`Status: ${stressAvg < 10 ? '✅ PASS' : '❌ FAIL'}\n`);

console.log('=== Summary ===');
console.log(`Base (1k ticks): ${avgMs.toFixed(3)}ms/tick`);
console.log(`Stress (10k ticks): ${stressAvg.toFixed(3)}ms/tick`);
console.log(`Recommendation: ${stressAvg > 5 ? 'Optimize needed' : 'Performance OK'}`);
// Task 248: proper test assertions for run-all.js detection
console.log('\n=== Regression Check ===\n');

const BASELINE_TARGET = 1.0;  // ms per tick
const REGRESSION_LIMIT = 2.0; // fail if >2ms

// Check base benchmark against baseline target
if (avgMs < BASELINE_TARGET) {
  console.log(`PASS  baseline: ${avgMs.toFixed(3)}ms/tick < ${BASELINE_TARGET}ms target`);
} else {
  console.log(`FAIL  baseline: ${avgMs.toFixed(3)}ms/tick >= ${BASELINE_TARGET}ms target`);
}

// Check stress benchmark against regression limit
if (stressAvg < REGRESSION_LIMIT) {
  console.log(`PASS  stress: ${stressAvg.toFixed(3)}ms/tick < ${REGRESSION_LIMIT}ms regression limit`);
} else {
  console.log(`FAIL  stress: ${stressAvg.toFixed(3)}ms/tick >= ${REGRESSION_LIMIT}ms regression limit`);
}

// Exit with error if any regression check failed
const hasFailures = avgMs >= BASELINE_TARGET || stressAvg >= REGRESSION_LIMIT;
if (hasFailures) {
  process.exit(1);
}
