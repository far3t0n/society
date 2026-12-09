# Task 197: verify-deploy-catch-tasks-scripts-drift

## Цель
verify_deploy.sh проверяет только CHECK_DIRS="js index.html architecture.md CODING_RULES.md". НЕ проверяет: tasks/, scripts/, state/, research/.Deploy repo может иметь drift в этих директориях (например: source обновил task файл, deploy скопировал старую версию) — verify покажет exit 0. Fix: добавить tasks/ и scripts/ в CHECK_DIRS (если они должны быть синхронизированы) ИЛИ явно задокументировать что они НЕ проверяются (проектное решение).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Решить: должны ли tasks/ и scripts/ быть синхронизированы source→deploy?
2. [ ] Если да: добавить в verify_deploy.sh CHECK_DIRS + обновить deploy .gitignore (убрать society/tasks/ society/scripts/ игноры)
3. [ ] Если нет: задокументировать в CODING_RULES.md или architecture.md что tasks/ и scripts/ не синхронизируются
4. [ ] Запустить verify_deploy.sh → exit 0

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P3
## Создано: 2026-12-09 06:12
