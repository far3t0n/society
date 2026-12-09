# Task 182: deploy-sync-v12579

## Цель
Deploy repo (/tmp/far3t0n.github.io) имеет v12.579 файлы НЕ закоммиченными. Source repo HEAD=49dfb6a (v12.579), deploy HEAD=ceba448 (v12.577). Pages servит старую версию. verify_deploy.sh показывает in sync (проверяет файлы, не git status). Fix: cd /tmp/far3t0n.github.io && git add society/ && git commit + push.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] cd /tmp/far3t0n.github.io && git status --short
2. [ ] git add society/ && git commit -m "society: v12.579 sync" && git push origin main
3. [ ] curl live site, grep version
4. [ ] verify_deploy.sh → exit 0

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P1
## Создано: 2026-12-09 05:19
