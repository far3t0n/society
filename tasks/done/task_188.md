# Task 188: tooling-verify-deploy-git-sync-check

## Цель
verify_deploy.sh проверяет diff файлов source↔deploy, но НЕ проверяет git sync deploy repo (HEAD vs origin/main). Случаи: task 176 (deploy отстаval на 7 коммитов), task 182 (deploy lag 486 commits) — verify показывал 'in sync', Pages servил старую версию. Fix: добавить проверку git rev-list --count HEAD..origin/main после fetch.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] 1. Открыть /home/u/society/scripts/verify_deploy.sh
2. [ ] 2. Добавить после diff-проверки:
3. [ ]    cd /tmp/far3t0n.github.io && git fetch origin --quiet
4. [ ]    BEHIND=$(git rev-list --count HEAD..origin/main)
5. [ ]    if [ "$BEHIND" -gt 0 ]; then echo "WARNING: deploy repo behind origin/main by $BEHIND commits"; exit 1; fi
6. [ ] 3. Опционально: curl -s https://far3t0n.github.io/society/js/config.js | grep VERSION (CDN lag detection, warning only)
7. [ ] 4. Тест: временно revert deploy HEAD на 1 коммит → verify должен exit 1
8. [ ] 5. git commit + push (source repo)

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 05:42
