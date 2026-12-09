#!/usr/bin/env python3
"""Точная проверка длинных функций: скобочный баланс + реальный конец функции."""
import re

FILES = ['js/ui.js', 'js/main.js', 'js/tickdelta-render.js', 'js/tickdelta.js',
         'js/core.js', 'js/buttons.js', 'js/formatters.js', 'js/game.js',
         'js/state.js', 'js/actions.js', 'js/prestige.js', 'js/hint.js',
         'js/progress.js', 'js/stick.js', 'js/tick-cycle.js', 'js/foodcap.js',
         'js/territory.js', 'js/sliders.js', 'js/config.js', 'js/tickdelta-cache.js',
         'js/tickdelta-core.js', 'js/slider-cache.js', 'js/slider-input.js',
         'js/slider-render.js']

def strip_noise(line):
    # убрать строковые литералы и комментарии (упрощённо, для баланса скобок)
    line = re.sub(r"'[^']*'", "''", line)
    line = re.sub(r'"[^"]*"', '""', line)
    line = re.sub(r'`[^`]*`', '``', line)
    line = re.sub(r'//.*$', '', line)
    return line

def scan(fname):
    lines = open(fname).readlines()
    i = 0
    found = []
    while i < len(lines):
        raw = lines[i].strip()
        m = re.match(r'function\s+(\w+)', raw)
        if not m:
            m = re.match(r'const\s+(\w+)\s*=\s*(\(|function|async)', raw)
        if m:
            name = m.group(1)
            braces = 0; started = False; end = i
            for j in range(i, min(i+80, len(lines))):
                clean = strip_noise(lines[j])
                for ch in clean:
                    if ch == '{': braces += 1; started = True
                    elif ch == '}': braces -= 1
                if started and braces == 0:
                    end = j; break
            total = end - i + 1
            if total > 20:
                found.append((name, i+1, end+1, total))
        i += 1
    return found

for f in FILES:
    try:
        res = scan(f)
    except FileNotFoundError:
        continue
    for name, s, e, n in res:
        print(f"{f}:{s}-{e} {name}(): {n} строк")