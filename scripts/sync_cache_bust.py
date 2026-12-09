#!/usr/bin/env python3
# v12.574 (task 166): sync ?v= в index.html с CONFIG.VERSION (cache-bust guard)
# Использование: python3 scripts/sync_cache_bust.py [--check|--fix]
# --check: только проверка (exit 0 = sync, exit 1 = рассинхрон)
# --fix: синхронизировать все ?v= с CONFIG.VERSION

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / 'js' / 'config.js'
INDEX = ROOT / 'index.html'


def get_version(text: str):
    # CONFIG.VERSION: 'v12.xxx' — единая точка (CODING_RULES: одна формула = одно место)
    m = re.search(r"VERSION:\s*'(v[\d.]+)'", text)
    if not m:
        raise SystemExit('ERROR: VERSION not found in config.js')
    return m.group(1)


def main():
    mode = '--fix' if '--fix' in sys.argv else '--check'
    config_text = CONFIG.read_text(encoding='utf-8')
    html = INDEX.read_text(encoding='utf-8')
    version = get_version(config_text)

    # Все ?v= значения в index.html
    matches = re.findall(r"\?v=([^\"'\s>]+)", html)
    if not matches:
        print('FAIL: no ?v= patterns found in index.html')
        sys.exit(1)

    stale = sorted({v for v in matches if v != version})
    if not stale:
        print(f'OK: all {len(matches)} ?v= values == {version}')
        sys.exit(0)

    print(f'MISMATCH: {len(stale)} stale version(s): {", ".join(stale)} (expected {version})')

    if mode == '--check':
        sys.exit(1)

    # --fix: заменяем все ?v=<anything> на ?v=<version>
    fixed = re.sub(r"\?v=[^\"'\s>]+", f'?v={version}', html)
    INDEX.write_text(fixed, encoding='utf-8')
    print(f'FIXED: {len(matches)} ?v= values synced to {version}')
    sys.exit(0)


if __name__ == '__main__':
    main()