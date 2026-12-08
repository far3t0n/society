// v12.354 (test-gameflow-pipeline-orphans-boundary): орфан-аудит js/tests/*.js → run-all.js files array.
// O1: файлы существуют, O2: подключены (или в явном EXCLUDED), O3: smoke-прогон каждого — 0 FAIL.
// Прецедент: v12.330 logmsg_dynamic_tick_boundary.js — 16 тестов silently skipped; v12.354 нашёл
// logmsg_render_integration.js (v12.348) — ещё один орфан → подключён в files array.
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const testsDir = path.join(__dirname);
const allTests = fs.readdirSync(testsDir).filter(f => f.endsWith('.js') && f !== 'run-all.js' && f !== 'test_env.js');
const runAll = fs.readFileSync(path.join(testsDir, 'run-all.js'), 'utf8');

let pass = 0, fail = 0;
function check(name, cond, detail) {
    if (cond) { pass++; console.log('PASS ' + name); }
    else { fail++; console.log('FAIL ' + name + (detail ? ' — ' + detail : '')); }
}

// O1: файлы существуют
check('O1: test files exist', allTests.length > 0, 'count=' + allTests.length);

// O2: каждый файл подключён к run-all.js (или в явном EXCLUDED)
// EXCLUDED: dom_smoke.js — отдельный JSDOM smoke (шаг 5 cron), bug-detector.js — фаззинг-скрипт
// (run-all.js header стр.3: «НЕ в suite»), sim_env.js — вспомогательная фабрика (не тест).
const EXCLUDED = new Set(['dom_smoke.js', 'bug-detector.js', 'sim_env.js']);
const orphans = [];
for (const f of allTests) {
    if (EXCLUDED.has(f)) continue;
    if (!runAll.includes("'" + f + "'")) orphans.push(f);
}
check('O2: no orphan test files', orphans.length === 0, orphans.join(', '));

// O3: smoke-прогон каждого орфан-кандидата — 0 FAIL
let orphanRuns = 0;
for (const f of orphans) {
    try {
        const out = execFileSync('node', [path.join(testsDir, f)], { encoding: 'utf8', timeout: 15000 });
        if (!/FAIL/.test(out)) orphanRuns++;
    } catch (e) { /* throw = fail */ }
}
check('O3: orphan smoke runs 0 FAIL', orphanRuns === orphans.length, 'ran=' + orphanRuns + '/' + orphans.length);

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail > 0 ? 1 : 0);
