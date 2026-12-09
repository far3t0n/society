# Task 213: fix-verify-deploy-pycache

## Цель
verify_deploy.sh не исключает __pycache__ при diff -rq → ложные DIFF в scripts/ при каждом прогоне. Добавить --exclude='__pycache__' в две строки diff.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать scripts/verify_deploy.sh
2. [ ] Добавить --exclude='__pycache__' в оба diff -rq вызова
3. [ ] Запустить verify_deploy.sh — должен быть exit 0
4. [ ] Commit

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 07:50
