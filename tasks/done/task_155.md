# Task 155: cleanup-scripts-dir

## Цель
Уборка scripts/: 27 .py файлов, 10+ одноразовых create_tasks_*.py скриптов (дубли паттерна создания задач). Перенести одноразовые в tasks/archive/scripts/ или удалить. Оставить только активные: check_long_functions.py, audit_coverage.py, audit_perf.py, audit_untested_funcs.py, check_orphans.py, bump-deploy.sh, idle_logger.sh, vision_cycle_check.py, update_cron_prompt.py

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Создать tasks/archive/scripts/
2. [ ] Перенести create_tasks*.py, create_*_task.py, fix_*.py, update_tasks.py, set_phase.py, restore_queue.py, task074_cleanup.py → archive/
3. [ ] Проверить что check_long_functions.py и audit_*.py не сломаны
4. [ ] Запустить suite: node js/tests/run-all.js
5. [ ] Commit + push

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (backfilled)
## Приоритет: P3
## Создано: 2026-12-09 03:20
