# Task 237: deploy-cleanup-duplicate-js

## Цель
Deploy repo /tmp/far3t0n.github.io/society/ содержит дубликаты: 23 js файла на верхнем уровне (actions.js, config.js и т.д.) + 327 test файла в society/tests/ (untracked, git-ignored по .gitignore patterns?). Это мусор: index.html грузит js/ подпапку, верхний уровень не используется. Задача: удалить society/*.js и society/tests/ (не js/tests/) из deploy, проверить verify_deploy.sh EXIT=0, commit+push.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Прочитать deploy .gitignore, понять почему файлы untracked
2. [ ] Удалить society/*.js (23 файла верхнего уровня)
3. [ ] Удалить society/tests/ (327 файлов)
4. [ ] verify_deploy.sh EXIT=0
5. [ ] git commit + push deploy

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 09:19
