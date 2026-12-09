# Task 173: deploy-repo-commit-workflow-fix

## Цель
COMMIT phase копирует файлы в deploy repo но НЕ коммитит их. Deploy repo (/tmp/far3t0n.github.io/society/) имеет 497 dirty files после task 168-172. Нужно автоматизировать git commit + push в deploy repo после cp.

## Контекст
- Deploy repo last commit: 94d8efe (v12.534)
- Source repo: v12.576
- verify_deploy.sh показывает: bug-report.json differs
- Task 171 (deploy-commit-missing) создан но не выполнен — файл в done/ но status "pending"

## Шаги
1. [ ] 1. Обновить COMMIT workflow: после cp в deploy repo → git add + git commit + git push
2. [ ] 2. Создать скрипт scripts/deploy_commit.sh: cd deploy repo, git add ., git commit -m "sync from source vXXXX", git push
3. [ ] 3. Интегрировать в COMMIT phase (или создать отдельную фазу DEPLOY_COMMIT)
4. [ ] 4. Запустить для очистки текущих 497 dirty files
5. [ ] 5. verify_deploy.sh → exit 0 (synced)

## Критерии
- Deploy repo clean (0 dirty files)
- verify_deploy.sh exit 0
- Tests PASS

## Статус: pending
## Приоритет: P1 (active bug, blocking deploy)
## Создано: 2026-12-09 04:34
