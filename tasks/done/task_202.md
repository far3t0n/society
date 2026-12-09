# Task 202: remove-vestigial-deploy-git

## Цель
Удалить ветающий nested .git из deploy society/ (38MB, 14 commits behind, 114 dirty files). Parent repo уже трекает файлы, nested repo опасен.

## Контекст
- Файлы: TBD
- Баг/фича: TBD

## Шаги
1. [ ] Удалить .git目录 из deploy society/
2. [ ] verify_deploy.sh exit 0
3. [ ] parent repo status clean

## Критерии
- Тесты PASS
- Browser check (если UI)

## Статус: done (2026-12-09)
## Приоритет: P2
## Создано: 2026-12-09 06:41
