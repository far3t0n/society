#!/usr/bin/env python3
"""
rotate_research_log.py — автоматическая ротация research_log.md.

Если state/research_log.md > THRESHOLD строк, переносит старые записи
в state/research_log_archive.md (append), оставляя последние KEEP_LATEST
записей в основном логе.

Использование:
    python3 scripts/rotate_research_log.py           # ротация если > THRESHOLD
    python3 scripts/rotate_research_log.py --check   # только проверка, без изменений
    python3 scripts/rotate_research_log.py --force   # принудительная ротация
"""

import os
import re
import sys
from datetime import datetime, timezone

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOG_PATH = os.path.join(BASE_DIR, "state", "research_log.md")
ARCHIVE_PATH = os.path.join(BASE_DIR, "state", "research_log_archive.md")

THRESHOLD = 1000  # строк
KEEP_LATEST = 10  # записей оставим в основном логе

HEADER_RE = re.compile(r"^## \d{4}-\d{2}-\d{2}", re.MULTILINE)


def count_lines(path):
    with open(path, "r", encoding="utf-8") as f:
        return sum(1 for _ in f)


def split_entries(content):
    """Разбивает контент на список записей (каждая начинается с '## ')."""
    # Находим позиции всех заголовков записей
    positions = [m.start() for m in HEADER_RE.finditer(content)]
    if not positions:
        return []

    # Первая запись может содержать header файла до первого '## '
    # Но header файла — это '# Research Log...', а записи начинаются с '## '
    # Ищем начало первой записи
    entries = []

    # Если есть что-то до первой записи — это header файла
    first_pos = positions[0]
    file_header = content[:first_pos] if first_pos > 0 else ""

    # Извлекаем записи
    for i, pos in enumerate(positions):
        end = positions[i + 1] if i + 1 < len(positions) else len(content)
        entries.append(content[pos:end].rstrip() + "\n")

    return file_header, entries


def append_to_archive(entries, archive_path):
    """Дописывает записи в архив."""
    timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

    # Читаем существующий архив
    if os.path.exists(archive_path):
        with open(archive_path, "r", encoding="utf-8") as f:
            existing = f.read()
    else:
        existing = "# Research Log Archive (устаревшие записи)\n"

    # Добавляем записи
    new_content = existing.rstrip() + f"\n\n---\nАрхивировано: {timestamp}\n\n" + "\n".join(entries)

    with open(archive_path, "w", encoding="utf-8") as f:
        f.write(new_content)


def write_main_log(file_header, entries, log_path):
    """Записывает основной лог (header + последние записи)."""
    content = file_header.rstrip() + "\n\n" + "\n".join(entries)
    with open(log_path, "w", encoding="utf-8") as f:
        f.write(content)


def main():
    check_only = "--check" in sys.argv
    force = "--force" in sys.argv

    if not os.path.exists(LOG_PATH):
        print(f"ERROR: {LOG_PATH} not found")
        return 1

    lines = count_lines(LOG_PATH)
    print(f"research_log.md: {lines} lines (threshold: {THRESHOLD})")

    if lines <= THRESHOLD and not force:
        print("OK: log is within threshold, no rotation needed")
        return 0

    if check_only:
        print(f"WARNING: log exceeds threshold by {lines - THRESHOLD} lines")
        return 1

    # Ротация
    with open(LOG_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    result = split_entries(content)
    if not result:
        print("ERROR: no entries found in log")
        return 1

    file_header, entries = result

    if len(entries) <= KEEP_LATEST:
        print(f"WARNING: only {len(entries)} entries, nothing to rotate")
        return 1

    # Определяем какие записи архивировать
    to_archive = entries[:-KEEP_LATEST]
    to_keep = entries[-KEEP_LATEST:]

    print(f"Rotating: {len(to_archive)} entries → archive, keeping {len(to_keep)}")

    # Дописываем в архив
    append_to_archive(to_archive, ARCHIVE_PATH)

    # Перезаписываем основной лог
    write_main_log(file_header, to_keep, LOG_PATH)

    new_lines = count_lines(LOG_PATH)
    archive_lines = count_lines(ARCHIVE_PATH)
    print(f"Done: log={new_lines} lines, archive={archive_lines} lines")

    return 0


if __name__ == "__main__":
    sys.exit(main())