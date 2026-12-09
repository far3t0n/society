# Task 219: refactor-taskmanager-print-usage

## Цель
task_manager.py: 2 функции >20 строк (_print_usage 27 строк, pick_task 21 строка). CODING_RULES 2: "30 — ок с комментарием почему, 50 — разбивать". Разбить для consistency с предыдущими refactor tasks (206, 210, 215).

## Контекст
- _print_usage(27 строк, L397) — CLI help text, можно разбить на подфункции
- pick_task(21 строка, L165) — state machine transition, можно вынести status-branch

## Шаги
1. [ ] Прочитать task_manager.py (functions _print_usage, pick_task)
2. [x] Разбить _print_usage на подфункции (print_commands(), print_usage()) (например, print_commands(), print_examples())
3. [ ] Разбить pick_task если нужно (например, handle_pending_task(), handle_blocked_task())
4. [ ] Tests: python3 -m unittest discover tests/
5. [ ] Check long funcs: python3 scripts/check_long_functions.py
6. [ ] Commit

## Критерии
- Все функции ≤20 строк (или ≤30 с комментарием почему)
- Tests PASS (17 python tests)
- check_long_functions.py PASS

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 08:04

