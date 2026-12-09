# Task 181: dead-code-foodworkers-state-key

## Цель
DEFAULT_STATE.foodWorkers объявлен (js/state.js), но НЕ присваивается ни одним runtime-путём (slider/gameTick/killDeficit). Слайдер 'еда' пишет woodWorkers/priests, а food = остаток (foodLabor()). Мёртвый ключ = риск ошибки нового кода (CODING_RULES 11: нет мёртвого кода).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Удалить foodWorkers из DEFAULT_STATE (js/state.js)
2. [ ] Обновить state_structure_keys_boundary.js (11→10 ключей)
3. [ ] Обновить computefood_edge_cases.js E6 (если читает foodWorkers)
4. [ ] Запустить node js/tests/run-all.js → PASS
5. [ ] Закоммитить + bump VERSION

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 05:16
