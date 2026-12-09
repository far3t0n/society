# Task 209: cleanup-debug-check-long-funcs

## Цель
scripts/check_long_funcs.py: untracked debug-скрипт (9 строк), создан во время task 206 для проверки длинных функций.
Не в git, не в .gitignore, не референсится. Risk: новый агент может закоммитить случайно (git add -A).
CODING_RULES 11: удалить неиспользуемые файлы.

## Контекст
- Файл: scripts/check_long_funcs.py (9 строк)
- Создан: 2026-12-09 07:16 (task 206 refactor)
- Функционал: дублирует scripts/check_long_functions.py (74 строки, полноценный скрипт)
- Status: untracked в git

## Шаги
1. [ ] Проверить: grep -rn "check_long_funcs" . (должно быть 0 результатов кроме самого файла)
2. [ ] Удалить: rm scripts/check_long_funcs.py
3. [ ] ИЛИ переместить в tasks/archive/scripts/ (если нужно сохранить для истории)
4. [ ] Git status должен показать чистый working tree (untracked файл исчез)

## Критерии
- scripts/check_long_funcs.py удалён
- git status clean (нет untracked scripts)
- verify_deploy.sh exit 0

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 07:19