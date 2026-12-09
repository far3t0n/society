# Task 233: deploy-commit-missing-v12601

## Цель
Deploy repo /tmp/far3t0n.github.io содержит v12.601 файлы (cp сделан), но НЕ закоммичены. GitHub Pages servит старую версию (deploy HEAD=0ba3010, task 229). Нужно: git add + commit + push в deploy repo.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] cd /tmp/far3t0n.github.io
2. [ ] git status — проверить modified files
3. [ ] git add society/
4. [ ] git commit -m deploy sync v12.601
5. [ ] git push origin main
6. [ ] verify: git log --oneline -1

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P1
## Создано: 2026-12-09 09:10
