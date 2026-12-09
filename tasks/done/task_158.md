# Task 158: fix-check-orphans-excluded

## Цель
check_orphans.py EXCLUDED содержит bug-detector.js и dom_smoke.js, но ОБОИЕ реально в run-all.js и исполняются. Скрипт маскирует расхождение disk(326) vs runall(324) неверным exclusion-множеством. Реальные helper-файлы только test_env.js и sim_env.js. Fix: убрать bug-detector.js и dom_smoke.js из EXCLUDED.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Убрать bug-detector.js и dom_smoke.js из EXCLUDED в scripts/check_orphans.py
2. [ ] Запустить check_orphans.py — убедиться что 0 orphans по-прежнему (оба файла в run-all)
3. [ ] Проверить что вывод корректно показывает disk/runall счётчики

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-09 03:29
