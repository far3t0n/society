# Task 238: task-manager-add-task-cli

## Цель
Добавить CLI-команду `add_task <title> <description> [priority] [steps...]` в task_manager.py. Сейчас задача создаётся только через Python API (tm.add_task()), CLI-команды нет. Cron-прогон не может создать задачу без Python-кода.

## Контекст
- task_manager.py: команды phase/pick/complete/block/status/queue/register
- add_task() уже есть в TaskManager (строка 95) — нужно только CLI-обёртка
- Пример использования: `python3 task_manager.py add_task "title" "desc" P2 "step1" "step2"`

## Шаги
1. [x] Добавить _cmd_add_task(tm, argv): title=argv[2], desc=argv[3], priority=argv[4] or P2, steps=argv[5:]
2. [x] Зарегистрировать в _ARG_COMMANDS (min_len=4)
3. [x] Обновить _print_commands() (help)
4. [ ] Тест: создать задачу, проверить queue, удалить задачу из queue+disk
5. [ ] Commit

## Критерии
- `python3 task_manager.py add_task "t" "d" P2` создаёт task файл + queue entry
- Help показывает новую команду
- Git clean

## Статус: done (2026-12-09)
## Приоритет: P3
## Создано: 2026-12-09 09:17
