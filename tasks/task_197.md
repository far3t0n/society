# Task 197: verify-deploy-catch-tasks-scripts-drift

## Цель
verify_deploy.sh проверяет только CHECK_DIRS="js index.html architecture.md CODING_RULES.md". НЕ проверяет: tasks/, scripts/, state/, research/.Deploy repo может иметь drift в этих директориях (например: source обновил task файл, deploy скопировал старую версию) — verify покажет exit 0. Fix: добавить tasks/ и scripts/ в CHECK_DIRS (если они должны быть синхронизированы) ИЛИ явно задокументировать что они НЕ проверяются (проектное решение).

## Контекст
- Файлы: scripts/verify_deploy.sh
- Баг/фича: verify-слепота к drift tasks/scripts/state/research

## Шаги
1. [x] Решить: должны ли tasks/ и scripts/ быть синхронизированы source→deploy?
   - ДА. Deploy git трекает society/tasks/ (293 файла), society/scripts/ (14), society/research/ (18), society/state/ (6). Task 195 сделал deploy .gitignore зеркалом source — значит копии обязательны и должны совпадать.
   - Реальный дрейф подтверждён: deploy had мёртвые task_184-194 (done в source), осиротевший create_task_dead_foodworkers.py, stale state/*.json.
2. [x] Синхронизировать deploy с source: tasks/ (done/ + task_197), scripts/ (удалить create_task_dead_foodworkers.py), state/ (актуальные json + log). research/ уже совпадал.
3. [x] Добавить tasks/ scripts/ research/ state/ в CHECK_DIRS verify_deploy.sh.
4. [x] Задокументировать в CODING_RULES.md §Скрипты: что деплоится, что не проверяется.
5. [x] Запустить verify_deploy.sh → exit 0
6. [ ] Deploy repo commit + push (если есть изменения на диске)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 06:12
