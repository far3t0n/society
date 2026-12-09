# Task 206: refactor-taskmanager-long-funcs

## Цель
task_manager.py: 6 функций >20 строк (CODING_RULES 2): main(74), complete_task(54), register_existing_tasks(49), add_task(49), block_task(29), get_next_phase(25). Разбить на подфункции по 10-20 строк.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [x] Прочитать task_manager.py, найти 6 длинных функций
2. [x] Разбить main() на подфункции (CLI dispatcher) — 78→38 строк, commit 800b3a6
3. [ ] Разбить complete_task() на подфункции
4. [ ] Разбить register_existing_tasks() на подфункции
5. [ ] Разбить add_task() на подфункции
6. [ ] Разбить block_task() на подфункции
7. [ ] Разбить get_next_phase() на подфункции
8. [ ] Запустить тесты: python3 tests/test_task_manager.py + complete/phase (все PASS)
9. [ ] Bump VERSION, git commit + push, deploy

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: in_progress
## Приоритет: P2
## Создано: 2026-12-09 07:01
