# Task 174: deploy-repo-gitignore-bug-report

## Цель
bug-report.json отслеживается в deploy repo (закоммичен в b4e23dd) хотя в source в .gitignore. bug-detector.js переписывает его каждый прогон suite -> verify_deploy.sh ловит diff КАЖДЫЙ прогон (ложный alert, уже 3+ случая: tasks 168, 171, 173). Fix: git rm --cached society/js/tests/bug-report.json в deploy repo + добавить bug-report.json в deploy .gitignore + commit+push. Проверка: verify_deploy.sh exit 0 после прогона suite.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] git rm --cached society/js/tests/bug-report.json в /tmp/far3t0n.github.io
2. [ ] Добавить society/js/tests/bug-report.json в /tmp/far3t0n.github.io/.gitignore
3. [ ] git commit + push
4. [ ] Прогнать node js/tests/run-all.js (создаст новый bug-report.json) и verify_deploy.sh -> exit 0

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 04:41
