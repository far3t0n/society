# Task 176: deploy-repo-push-to-origin

## Цель
Deploy repo (/tmp/far3t0n.github.io) origin/main отстал от локального HEAD. GitHub Pages servит старую версию. Нужно: синхронизировать deploy repo с origin/main и убедиться что GitHub Pages обновился.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Проверить git status и git log в /tmp/far3t0n.github.io/society/
2. [ ] Выполнить git push origin main
3. [ ] Запустить scripts/deploy_commit.sh
4. [ ] Проверить через browser что GitHub Pages servит v12.577

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: pending
## Приоритет: P1
## Создано: 2026-12-09 04:50
