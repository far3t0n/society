# Task 195: unify-deploy-gitignore-sync

## Цель
Deploy repo .gitignore (/tmp/far3t0n.github.io/.gitignore) рассинхронизирован с source .gitignore. Deploy игнорирует society/tasks/ и society/scripts/, но source трекает 287 task-файлов и 13 scripts. Итог: deploy git имеет 0 tasks/ и 0 scripts/ при том что на диске они есть. verify_deploy.sh НЕ проверяет tasks/ или scripts/ (CHECK_DIRS=js index.html architecture.md CODING_RULES.md). Fix: либо убрать society/tasks/ и society/scripts/ из deploy .gitignore + git add, либо принять что deploy не трекает tasks/scripts и убрать их из source .gitignore (но они уже tracked). Предпочтительно: deploy .gitignore должен зеркалить source .gitignore (с society/ префиксом).

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проанализировать: какие файлы должны быть в deploy git (tasks/, scripts/, research/, state/)
2. [ ] Обновить /tmp/far3t0n.github.io/.gitignore: зеркало source .gitignore с society/ префиксом
3. [ ] git rm --cached files которые не должны быть в deploy (если есть)
4. [ ] git add files которые должны быть (tasks/, scripts/ если нужно)
5. [ ] Обновить verify_deploy.sh: добавить tasks/ и scripts/ в CHECK_DIRS (или принять что они не проверяются)
6. [ ] Закоммитить deploy repo
7. [ ] Запустить verify_deploy.sh → exit 0

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 06:12
