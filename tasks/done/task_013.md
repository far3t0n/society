# Task 013: cleanup-orphan-task-files

## Цель
Очистка осиротевших task-файлов в tasks/ (24 файла).

1. В tasks/done/ — 11 файлов с уже написанными тестами:
   test-donutwoodpct-boundary, test-equipment-boundary, test-gameflow-functions-boundary,
   test-rendercorescience-boundary, test-savekey-boundary, test-scicelpercap-boundary,
   test-snapshot-boundary, test-stick-v5-boundary, progress_almost_edge_boundary,
   refactor-updateui-sections, ui-tick-delta-signals.
2. В tasks/done/ — отчёты-спрашки: task_007, task_022, task_031, task_032, task_033,
   docs-architecture-sync-v12.312 (заменена новой docs-задачей).
3. git mv refactor-tickdelta-deltacls-dedup.md из корня в tasks/done/.
4. НЕ трогать: test-doPrestige-reset-contract.md, test-sliders-dup-boundary.md
   (в очереди), task_001/task_003/feature-svg-icons (геймдизайн/SVG — запрещены,
   но и не исполнять).


## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] git mv 11 покрытых task-файлов в tasks/done/
2. [ ] git mv 6 отчётов-спрашек в tasks/done/
3. [ ] git mv refactor-tickdelta-deltacls-dedup.md tasks/done/
4. [ ] Проверить ls tasks/*.md: остались только OPEN и запрещённые

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-08 18:01
