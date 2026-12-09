// v12.372 (test-runall-manifest-boundary): мета-контракт манифеста run-all.js — files[] полон, не битый, без дублей.
// Gap: gameflow_pipeline_orphans_boundary.js (v12.354) ловит орфаны, но НЕ ловит: битый путь в files[],
// дубли файлов в массиве, изменение EXCLUDED-контракта. Здесь — парсинг манифеста как текста (без запуска тестов).
// Паттерн: gameflow_pipeline_orphans_boundary.js (чтение run-all.js как строки + check()).
const fs = require('fs'), path = require('path');
const testsDir = __dirname;
const runAll = fs.readFileSync(path.join(testsDir, 'run-all.js'), 'utf8');

let pass = 0, fail = 0;
function check(name, cond, detail) {
    if (cond) { pass++; console.log('PASS ' + name); }
    else { fail++; console.log('FAIL ' + name + (detail ? ' — ' + detail : '')); }
}

// Извлечение files[] из run-all.js: текст между "const files = [" и "];" перед "let pass"
const start = runAll.indexOf('const files = [');
const end = runAll.indexOf('];', start);
check('M0: files[] найден в run-all.js', start !== -1 && end !== -1 && end > start);
const arrText = runAll.slice(start + 'const files = ['.length, end);
// Парсим только строковые литералы-имена файлов: 'name.js' в начале строк (не в комментариях)
// Комментарии могут содержать кавычки — фильтруем по .js-суффиксу и отсутствию //
const entries = [];
const lines = arrText.split('\n');
for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed === '') continue; // пропуск комментариев
    // Извлекаем все 'name.js' из строки (игнорируем кавычки в комментариях)
    const re = /'([^']+\.js)'/g;
    let m;
    while ((m = re.exec(line)) !== null) entries.push(m[1]);
}

// M1: каждый файл js/tests/*.js (кроме EXCLUDED) есть в files[]
// v12.629 (task-332): EXCLUDED unified to canonical 3-file set (run-all.js, test_env.js, sim_env.js)
// bug-detector.js и dom_smoke.js — В suite (files[]), НЕ excluded.
const EXCLUDED = new Set(['run-all.js', 'test_env.js', 'sim_env.js']);
const onDisk = fs.readdirSync(testsDir).filter(f => f.endsWith('.js'));
const inFiles = new Set(entries);
const orphans = onDisk.filter(f => !EXCLUDED.has(f) && !inFiles.has(f));
check('M1: no orphans (files[] полон)', orphans.length === 0, orphans.join(', '));

// M2: каждый элемент files[] — существующий файл (нет битых путей)
const missing = entries.filter(f => !fs.existsSync(path.join(testsDir, f)));
check('M2: no broken paths in files[]', missing.length === 0, missing.join(', '));

// M3: нет дублей в files[] (tickmovement_boundary.js — дубль в run-all.js)
const seen = new Set(), dupes = [];
for (const f of entries) { if (seen.has(f)) dupes.push(f); seen.add(f); }
check('M3: no duplicate entries', dupes.length === 0, dupes.join(', '));

// M4: EXCLUDED-контракт стабилен — все 5 имён существуют на диске
// (если EXCLUDED-файл исчезнет — тест поймёт, что список устарел)
const exclMissing = [...EXCLUDED].filter(f => !fs.existsSync(path.join(testsDir, f)));
check('M4: EXCLUDED contract stable', exclMissing.length === 0, exclMissing.join(', '));

// M5: файлы в files[] — только .js (нет мусора вроде .json/.log)
const nonJs = entries.filter(f => !f.endsWith('.js'));
check('M5: entries are .js only', nonJs.length === 0, nonJs.join(', '));

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail > 0 ? 1 : 0);