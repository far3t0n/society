# Task 172: js-tests-stray-py-files-deploy

## Цель
Deploy repo имеет 2 stray .py файла в js/tests/ (check_long_fns.py, find_long_fns.py) — удалены из source в task 159, но не удалены из deploy. verify_deploy.sh не проверяет удаление, только modification.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. Удалить js/tests/check_long_fns.py и js/tests/find_long_fns.py из /tmp/far3t0n.github.io/society/
2. [ ] 2. Обновить verify_deploy.sh: добавить проверку deletion (diff -rq вместо per-file check)
3. [ ] 3. Запустить verify_deploy.sh — exit 0

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 04:28

### Результат (заполнено task 175, docs-fix)
Выполнено в рамках task 173 (deploy-repo-commit-workflow-fix):
- js/tests/check_long_fns.py и find_long_fns.py удалены из deploy repo (проверено: нет *.py в deploy js/tests/)
- verify_deploy.sh переписан на diff -rq --exclude (ловит и deletion, и modification)
- Deploy repo clean (0 dirty), verify_deploy.sh exit 0
