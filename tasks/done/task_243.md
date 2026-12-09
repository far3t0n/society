# Task 243: test-resetCycle-helpers

## Цель
js/tick-cycle.js:52 resetCycleAnim + :57 resetCycleStyle — новые функции из task 239 (refactor split), не покрыты unit-тестами. audit_untested_funcs.py показывает 2 untested: resetCycleAnim, resetCycleStyle. Нужны прямые тесты: animation-play-state paused→running, strokeDashoffset reset, transform rotate reset. Precedent: tasks 149 (flashTickPanel helpers), 126 (fmtTick subfunctions). Файлы: js/tests/test_resetCycle_helpers.js (новый), js/tests/run-all.js (регистрация).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Создать js/tests/test_resetCycle_helpers.js: mock DOM + прямые вызовы resetCycleAnim/resetCycleStyle
2. [ ] Тесты: playState paused→running, dashoffset=565, rotate(0deg), edge (null el)
3. [ ] Добавить файл в run-all.js files array
4. [ ] node js/tests/run-all.js — PASS

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 09:36
