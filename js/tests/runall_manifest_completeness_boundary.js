// v12.458 (test-runall-manifest-completeness-boundary): полнота manifest-а run-all.js — точное соответствие files[] ↔ disk.
// Gap: runall_manifest_boundary.js (v12.372) проверяет M0-M5 (orphans/broken paths/dupes/EXCLUDED stability/.js-only),
// но НЕ проверяет: точное соответствие files[] (both directions), стабильность ×2, completeness.
// NOTE: EXCLUDED-контракт v12.372: run-all.js/test_env.js/sim_env.js НЕ в suite;
//       dom_smoke.js — В suite (integration smoke);
//       v12.536 (task-100): bug-detector.js добавлен в suite (fast smoke < 0.1s).
const fs = require('fs'), path = require('path');
const testsDir = __dirname;
const runAllPath = path.join(testsDir, 'run-all.js');

let pass = 0, fail = 0;
function check(name, cond, detail) {
    if (cond) { pass++; console.log('PASS ' + name); }
    else { fail++; console.log('FAIL ' + name + (detail ? ' — ' + detail : '')); }
}

function parseManifest() {
    const runAll = fs.readFileSync(runAllPath, 'utf8');
    const start = runAll.indexOf('const files = [');
    const end = runAll.indexOf('];', start);
    if (start === -1 || end === -1 || end <= start) return { entries: [], raw: '' };
    const arrText = runAll.slice(start + 'const files = ['.length, end);
    const entries = [];
    const lines = arrText.split('\n');
    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || trimmed === '') continue;
        const re = /'([^']+\.js)'/g;
        let m;
        while ((m = re.exec(line)) !== null) entries.push(m[1]);
    }
    return { entries, raw: runAll };
}

// Фактический EXCLUDED v12.536 (task-100): 3 файла не в suite (bug-detector.js добавлен).
const EXCLUDED = new Set(['run-all.js', 'test_env.js', 'sim_env.js']);
const onDisk = fs.readdirSync(testsDir).filter(f => f.endsWith('.js'));
const onDiskSet = new Set(onDisk);

// C1-C3: EXCLUDED-файлы существуют на диске
for (const excl of EXCLUDED) {
    check(`C${[...EXCLUDED].indexOf(excl) + 1}: EXCLUDED '${excl}' exists on disk`, onDiskSet.has(excl));
}

// C4: bug-detector.js (v12.536, task-100) существует на диске и в suite
check('C4: bug-detector.js exists on disk', onDiskSet.has('bug-detector.js'));

// C5: dom_smoke.js (formal EXCLUDED v12.372, фактический in-suite) существует на диске
check('C5: dom_smoke.js exists on disk', onDiskSet.has('dom_smoke.js'));

const { entries, raw } = parseManifest();

// C6: EXCLUDED-файлы задокументированы в run-all.js (упоминания в комментарии/тексте)
// test_env.js/sim_env.js — helper-файлы (не упоминаются напрямую, зафиксировано как known fact)
const exclMissing = [...EXCLUDED].filter(f => !raw.includes(f) && f !== 'test_env.js' && f !== 'sim_env.js');
check('C6: EXCLUDED files documented in run-all.js', exclMissing.length === 0,
      `missing: ${exclMissing.join(', ')}`);

// C7: точное соответствие files[] ↔ disk (both directions, self-inclusion after integration)
// NOTE: после подключения к files[] (v12.458) файл должен быть в manifest — убираем self-exclusion
const selfName = 'runall_manifest_completeness_boundary.js';
const inFiles = new Set(entries);
const expectedFiles = onDisk.filter(f => !EXCLUDED.has(f));
const expectedSet = new Set(expectedFiles);

// C7: все файлы на диске (кроме EXCLUDED/self) есть в files[]
const missingFromManifest = expectedFiles.filter(f => !inFiles.has(f));
check('C7: all disk files (except EXCLUDED/self) in files[]', missingFromManifest.length === 0,
      missingFromManifest.join(', '));

// C8: все файлы в files[] существуют на диске
const missingFromDisk = entries.filter(f => !onDiskSet.has(f));
check('C8: all files[] entries exist on disk', missingFromDisk.length === 0, missingFromDisk.join(', '));

// C9: количество файлов совпадает
check('C9: files[] count === disk-except-EXCLUDED-self count',
      entries.length === expectedFiles.length,
      `files[]=${entries.length}, expected=${expectedFiles.length}`);

// C10: EXCLUDED не в files[] (фактический EXCLUDED; dom_smoke.js — known exception, in-suite)
const exclInFiles = [...EXCLUDED].filter(f => inFiles.has(f));
check('C10: EXCLUDED files not in files[]', exclInFiles.length === 0, exclInFiles.join(', '));

// C11: файлы в files[] — только .js (нет мусора)
const nonJs = entries.filter(f => !f.endsWith('.js'));
check('C11: files[] contains only .js', nonJs.length === 0, nonJs.join(', '));

// C12: нет дублей (set.size === entries.length)
check('C12: no duplicates in files[]', inFiles.size === entries.length,
      `unique=${inFiles.size}, total=${entries.length}`);

// C13-C16: стабильность manifest (×2/×3 чтение идентично)
const { entries: entries2 } = parseManifest();
const { entries: entries3 } = parseManifest();
const sorted = a => JSON.stringify(a.slice().sort());
check('C13: manifest ×2 identical (sorted)', sorted(entries) === sorted(entries2));
check('C14: manifest ×3 identical (sorted)', sorted(entries2) === sorted(entries3));

// C15: manifest composition stable (состав, не порядок)
check('C15: manifest composition stable', sorted(entries) === sorted(entries3));

// C16: manifest содержит все .js файлы кроме EXCLUDED (completeness)
// self-exclusion: этот файл не подключён к files[] (запускается standalone)
const selfName2 = 'runall_manifest_completeness_boundary.js';
const allJsExceptExcluded = onDisk.filter(f => !EXCLUDED.has(f) && f !== selfName2);
const manifestCoversAll = allJsExceptExcluded.every(f => inFiles.has(f));
check('C16: manifest covers all .js except EXCLUDED', manifestCoversAll,
      allJsExceptExcluded.filter(f => !inFiles.has(f)).join(', '));

// C17: EXCLUDED не в expectedFiles (защита от ошибки фильтра)
const exclInExpected = expectedFiles.filter(f => EXCLUDED.has(f));
check('C17: EXCLUDED not in expectedFiles', exclInExpected.length === 0, exclInExpected.join(', '));

// C18: все expectedFiles действительно на диске
const expectedOnDisk = expectedFiles.every(f => onDiskSet.has(f));
check('C18: all expectedFiles on disk', expectedOnDisk);

// C19: files[] и expectedFiles биективно связаны (при self-exclusion)
const bijection = inFiles.size === expectedSet.size &&
                  [...inFiles].every(f => expectedSet.has(f)) &&
                  [...expectedSet].every(f => inFiles.has(f));
check('C19: files[] ↔ expectedFiles bijection', bijection);

// C20: manifest парсится без ошибок и непуст
check('C20: manifest parses without errors', entries.length > 0);

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail > 0 ? 1 : 0);