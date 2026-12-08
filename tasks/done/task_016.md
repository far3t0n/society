# Task 016: cleanup-root-scripts-and-task-copies

## Цель
Уборка: (a) 3 осиротевших task-файла вне очереди и вне done: tasks/test-doPrestige-reset-contract.md (поcovered 22 checks PASS, doPrestige_reset_contract.js), tasks/test-sliders-dup-boundary.md (поcovered setslider_boundary.js 21 checks), tasks/test-sliderlabel-btn-boundary.md (поcovered sliderlabelbtn_boundary.js 17 checks) → перенести в tasks/done/ с пометкой 'duplicate/covered'. (b) tasks/task_001.md и tasks/task_003.md — геймдизайн-таски (BLOCKED, запрещены правилами), лежат в tasks/ хотя копии уже в done/ (ДРУГИЕ таски с теми же номерами! task_001.md в done = ui-slider-page-shift). Уникальных имён нет — переименовать в done/ как task_001_slider-food-control_BLOCKED.md / task_003_wood-efficiency_BONUS_BLOCKED.md или архивировать. (c) Корень репо: 10 временных *.py (check_long_fns.py, check_long_functions.py, compact_context.py, create_tasks.py, create_tick_task.py, fix_current_task.py, fix_task_json.py, restore_queue.py, set_phase.py, update_tasks.py, test_browser_local.py) — ОСТАВИТЬ task_manager.py и compact_context.py (ссылка в CODING_RULES 18), остальные → scripts/ или удалить; refactor-tickdelta-deltacls-dedup.md (отчёт, уже реализован v12.317) → tasks/done/. (d) .gitignore: добавить *.md-отчёты в корне кроме 3 docs.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [x] Перенести 3 orphan test-*.md в tasks/done/ (пометить covered+файл теста)
2. [x] Разрешить конфликт task_001/003 (renames в done/, BLOCKED-пометка)
3. [x] Корень: временные *.py → scripts/ (кроме task_manager.py, compact_context.py); refactor-tickdelta md → tasks/done/
4. [x] .gitignore: исключения для корневых отчётов
5. [ ] Проверить: python3 task_manager.py phase работает, тесты не затронуты

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: in_progress
## Приоритет: P3
## Создано: 2026-12-08 19:27
