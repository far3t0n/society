# Task 206: refactor-taskmanager-long-funcs

## Цель
task_manager.py: 6 функций >20 строк (CODING_RULES 2): main(74), complete_task(54), register_existing_tasks(49), add_task(49), block_task(29), get_next_phase(25). Разбить на подфункции по 10-20 строк.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [x] Прочитать task_manager.py, найти 6 длинных функций
2. [x] Разбить main() на подфункции (CLI dispatcher) — 78→38 строк, commit 800b3a6
3. [x] Разбить complete_task() на подфункции
4. [x] Разбить register_existing_tasks() на подфункции
5. [x] Разбить add_task() на подфункции
6. [x] Разбить block_task() на подфункции
7. [x] Разбить get_next_phase() на подфункции
8. [x] Запустить тесты: python3 tests/test_task_manager.py + complete/phase (все PASS)
9. [x] Bump VERSION, git commit + push, deploy

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: in_progress
## Приоритет: P2
## Создано: 2026-12-09 07:01
## Реализовано: шаг 6 (block_task разбит) — commit в pending
## Статус: done (2026-12-09)
## Реализовано: шаг 7 (get_next_phase разбит: _phase_for_status, _phase_for_queue) — 07:15