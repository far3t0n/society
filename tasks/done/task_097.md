# Task 097: architecture-md-test-counts-sync

## Цель
architecture.md: заявляет 317 tests / 4835 PASS. Реально: 317 files on disk, но run-all.js manifest = 309 files (6 outside: bug-detector, doPrestige_reset_contract, initSliders_boundary, isPinned_boundary, sim_env, tickcycle-dashlen-config-boundary). Проверить какие должны быть в manifest.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] List: 6 files not in run-all.js manifest
2. [ ] Определить: тест (добавить) или utility (exclude)
3. [ ] Обновить architecture.md: точные цифры
4. [ ] Запустить run-all.js — verify PASS count
5. [ ] Обновить research_log.md

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P2
## Создано: 2026-12-09 00:01
