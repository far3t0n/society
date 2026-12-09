#!/usr/bin/env python3
"""check_long_functions.py — единая точка проверки длинных функций (CODING_RULES 3).

Находит функции >20 строк в js/*.js (prod-код, без tests/).
Скобочный баланс с очисткой строковых литералов и комментариев.
Exit 0 = чисто, exit 1 = найдены длинные функции (для CI-гейтинга).

Заменяет удалённые дубли: long_funcs_precise.py, audit_long_funcs.py, long_funcs_scan.py.
"""
import glob
import os
import re
import sys

MAX_LINES = 20


def strip_noise(line):
    """Убрать строковые литералы и комментарии — для корректного баланса скобок."""
    line = re.sub(r"'[^']*'", "''", line)
    line = re.sub(r'"[^"]*"', '""', line)
    line = re.sub(r'`[^`]*`', '``', line)
    line = re.sub(r'//.*$', '', line)
    return line


def scan(fname):
    """Вернуть список функций >MAX_LINES: (name, start_line, end_line, total)."""
    with open(fname, encoding='utf-8') as f:
        lines = f.readlines()
    found = []
    for i, raw in enumerate(lines):
        m = re.match(r'\s*function\s+(\w+)', raw)
        if not m:
            m = re.match(r'\s*const\s+(\w+)\s*=\s*(?:\(|function|async)', raw)
        if not m:
            continue
        name = m.group(1)
        braces = 0
        started = False
        end = i
        for j in range(i, min(i + 120, len(lines))):
            for ch in strip_noise(lines[j]):
                if ch == '{':
                    braces += 1
                    started = True
                elif ch == '}':
                    braces -= 1
            if started and braces == 0:
                end = j
                break
        total = end - i + 1
        if total > MAX_LINES:
            found.append((name, i + 1, end + 1, total))
    return found


def main():
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    files = sorted(glob.glob('js/*.js'))
    bad = []
    for fname in files:
        for name, s, e, n in scan(fname):
            bad.append((fname, name, s, e, n))
    for fname, name, s, e, n in bad:
        print(f"{fname}:{s}-{e} {name}(): {n} строк")
    if bad:
        print(f"\nFAIL: {len(bad)} функция(й) >{MAX_LINES} строк")
        return 1
    print(f"OK: 0 функций >{MAX_LINES} строк (просканировано {len(files)} файлов)")
    return 0


if __name__ == '__main__':
    sys.exit(main())