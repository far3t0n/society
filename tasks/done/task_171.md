# Task 171: deploy-commit-missing-v12576

## Цель
Deploy repo (/tmp/far3t0n.github.io/society/) имеет 6 dirty files после task 168-169. verify_deploy.sh показывает расхождения (config.js v12.575 vs v12.576). COMMIT phase копирует файлы, но НЕ коммитит deploy repo.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. Проверить git status в /tmp/far3t0n.github.io
2. [ ] 2. Закоммитить все изменения (cp + git add + git commit + git push)
3. [ ] 3. Запустить verify_deploy.sh — должен показать exit 0 (synced)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09) — superseded by task 173
## Приоритет: P2
## Создано: 2026-12-09 04:28

### Результат (заполнено task 175, docs-fix)
Задача фактически закрыта через task 173 (deploy-repo-commit-workflow-fix):
создан scripts/deploy_commit.sh, deploy repo закоммичен (0 dirty),
verify_deploy.sh exit 0. Дублирующая задача — superseded.
