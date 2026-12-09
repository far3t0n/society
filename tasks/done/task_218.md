# Task 218: docs-footer-changelog-sync-v12596

## Цель
architecture.md footer STALE (v12.594) и changelog gaps (missing v12.593-596). Footer drift — повторный класс бага (8-й случай за день: tasks 153, 161, 167, 170, 186, 193, 205, 208).

## Контекст
- Header (line 5): v12.596
- Footer (last line): v12.594
- Changelog: последняя запись v12.592 (task 206)
- Missing: v12.593 (task 213), v12.594 (task 213), v12.595 (task 214), v12.596 (task 215)

## Шаги
1. [ ] Обновить footer: v12.594 → v12.596
2. [ ] Добавить changelog entries:
   - v12.593 — task 213 (verify_deploy.sh __pycache__ exclude)
   - v12.594 — task 213 (verify_deploy.sh __pycache__ exclude)
   - v12.595 — task 214 (compact_context refactor)
   - v12.596 — task 215 (task_manager refactor add_task/register_existing_tasks)
3. [ ] Commit + push

## Критерии
- Header == Footer == config.js VERSION
- Changelog содержит все версии до v12.596

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 08:04
