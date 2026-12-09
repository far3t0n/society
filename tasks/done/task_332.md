# Task 332: fix-check-orphans-excluded-sync

## Цель
check_orphans.py EXCLUDED = {run-all.js, test_env.js, sim_env.js} (3 файла), но runall_manifest_completeness_boundary.js EXCLUDED = {run-all.js, test_env.js, sim_env.js} (3 файла) — ОК. НО runall_manifest_boundary.js EXCLUDED = {run-all.js, test_env.js, dom_smoke.js, bug-detector.js, sim_env.js} (5 файлов!) — рассинхрон. check_orphans.py показывает 'disk: 341 test files' (исключает run-all.js), но реально 342 .js файлов на диске. bug-detector.js и dom_smoke.js В suite (files[]), но runall_manifest_boundary.js считает их EXCLUDED. Это не баг (тесты проходят), но путаница в EXCLUDED-контрактах. Задача: унифицировать EXCLUDED-контракт — все 3 файла (check_orphans.py, runall_manifest_boundary.js, runall_manifest_completeness_boundary.js) должны использовать ОДИН список.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать EXCLUDED в 3 файлах
2. [ ] сверить с фактическим suite
3. [ ] унифицировать
4. [ ] запустить тесты
5. [ ] проверить consistency

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 15:16
