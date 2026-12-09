# Task 173: deploy-repo-commit-workflow-fix

## Цель
COMMIT phase копирует файлы в deploy repo но НЕ коммитит их. Deploy repo (/tmp/far3t0n.github.io/society/) имеет 497 dirty files после task 168-172. Нужно автоматизировать git commit + push в deploy repo после cp.

## Контекст
- Deploy repo last commit: 94d8efe (v12.534)
- Source repo: v12.576
- verify_deploy.sh показывает: bug-report.json differs
- Task 171 (deploy-commit-missing) создан но не выполнен — файл в done/ но status "pending"

## Шаги
1. [x] 1. Обновить COMMIT workflow: после cp в deploy repo → git add + git commit + git push
2. [x] 2. Создать скрипт scripts/deploy_commit.sh: cd deploy repo, git add ., git commit -m "sync from source vXXXX", git push
3. [x] 3. Интегрировать в COMMIT phase (или создать отдельную фазу DEPLOY_COMMIT)
4. [x] 4. Запустить для очистки текущих 497 dirty files
5. [x] 5. verify_deploy.sh → exit 0 (synced)

## Критерии
- Deploy repo clean (0 dirty files)
- verify_deploy.sh exit 0
- Tests PASS

## Статус: done (2026-12-09)
## Приоритет: P1 (active bug, blocking deploy)
## Создано: 2026-12-09 04:34
## Выполнено: 2026-12-09 04:40

### Результат
- scripts/deploy_commit.sh создан (git add+commit+push в deploy repo)
- Deploy repo clean (0 dirty files), verify_deploy.sh exit 0
- bug-report.json синхронизирован
- test_delete_check.txt удалён из deploy repo
- Коммиты: 6d4af5e, 6c1ee18, b4e23dd (deploy repo); cc9fe2e, aa05c64 (source repo)
