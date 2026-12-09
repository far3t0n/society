# Task 177: verify-deploy-check-git-sync

## Цель
verify_deploy.sh проверяет diff файлов, но НЕ проверяет git sync с origin/main. Нужно добавить проверку git log origin/main..HEAD.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Добавить проверку git sync в verify_deploy.sh
2. [ ] Если > 0 unpushed commits — exit 1

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 04:50
