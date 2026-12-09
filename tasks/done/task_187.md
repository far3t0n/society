# Task 187: tests-bug-report-json-untrack-deploy

## Цель
bug-report.json (генерируется bug-detector.js при каждом suite прогоне) отслеживается deploy repo (/tmp/far3t0n.github.io). Source repo: файл в .gitignore (OK). Deploy repo: файл tracked → verify_deploy.sh ловит diff КАЖДЫЙ прогон → ложный alert 'out of sync'. История: task 174 добавил exclude в verify_deploy.sh (временный фикс), но корень — файл под git-контролем в deploy repo. Fix: untrack + deploy .gitignore.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. cd /tmp/far3t0n.github.io && git ls-files society/js/tests/bug-report.json (проверить tracked)
2. [ ] 2. git rm --cached society/js/tests/bug-report.json
3. [ ] 3. Добавить строку 'js/tests/bug-report.json' в /tmp/far3t0n.github.io/.gitignore (создать если нет)
4. [ ] 4. git add .gitignore && git commit -m 'untrack bug-report.json (generated artifact)' && git push
5. [ ] 5. Прогнать suite (создаст новый bug-report.json) → verify_deploy.sh должен быть exit 0

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 05:42
