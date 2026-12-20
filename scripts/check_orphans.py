#!/usr/bin/env python3
"""
check_orphans.py — verify all test files in js/tests/ are registered in run-all.js.

Parses the `const files = [...]` array with a proper char-by-char lexer:
handles string literals, escape sequences, full-line comments, and inline
comments WITHOUT eating filenames that follow a comment on the same line.
(The old line-based approach failed: inline comments contain quotes and
apostrophes that corrupted string pairing → false-positive orphans.)

Usage: python3 scripts/check_orphans.py
Exit code: 0 if OK, 1 if orphans or broken references found.
"""
import re, glob, os, sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(BASE_DIR)

EXCLUDED = {'run-all.js', 'test_env.js', 'sim_env.js'}


def parse_files_array(src: str) -> list:
    """Extract filenames from run-all.js `const files = [...]` via char lexer."""
    m = re.search(r"const files = \[(.*?)\];\s*\nlet pass", src, re.S)
    assert m, "files array not found in run-all.js"
    captured = m.group(1)
    files = []
    i, n = 0, len(captured)
    while i < n:
        c = captured[i]
        if c in ' \t\n\r,':
            i += 1
            continue
        if c == '/' and i + 1 < n and captured[i + 1] == '/':
            while i < n and captured[i] != '\n':
                i += 1
            continue
        if c in ('"', "'"):
            i += 1
            start = i
            while i < n and captured[i] != c:
                if captured[i] == '\\':
                    i += 1
                i += 1
            files.append(captured[start:i])
            i += 1
            continue
        i += 1
    return files


def main() -> int:
    src = open('js/tests/run-all.js').read()
    files = parse_files_array(src)
    runall = {f for f in files if f.endswith('.js')}

    disk = {p.split(os.sep)[-1] for p in glob.glob('js/tests/*.js')}
    disk.discard('run-all.js')

    orphans = disk - EXCLUDED - runall
    broken = runall - disk

    print(f"parsed: {len(files)} entries, {len(runall)} .js filenames")
    print(f"disk: {len(disk)} test files")
    if orphans:
        print(f"ORPHANS (on disk, not in run-all): {len(orphans)}")
        for f in sorted(orphans):
            print("  ", f)
    if broken:
        print(f"BROKEN (in run-all, not on disk): {len(broken)}")
        for f in sorted(broken):
            print("  ", f)
    if not orphans and not broken:
        print("OK: 0 orphans, 0 broken paths")
        return 0
    return 1


if __name__ == '__main__':
    sys.exit(main())