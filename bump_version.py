#!/usr/bin/env python3
"""Bump VERSION in js/config.js"""
import re
from pathlib import Path

config_file = Path("/home/u/society/js/config.js")
content = config_file.read_text()

# Find VERSION line (format: VERSION: 'v12.513')
version_match = re.search(r"VERSION:\s*'(v\d+\.\d+)'", content)
if not version_match:
    print("ERROR: VERSION not found in config.js")
    exit(1)

current_version = version_match.group(1)
print(f"Current VERSION: {current_version}")

# Bump version (increment minor by 1)
# Format: v12.513 -> v12.514
prefix = "v"
major, minor = current_version[1:].split('.')
minor = int(minor) + 1
new_version = f"{prefix}{major}.{minor:03d}"
print(f"New VERSION: {new_version}")

# Replace in config.js
new_content = re.sub(
    r"VERSION:\s*'v\d+\.\d+'",
    f"VERSION: '{new_version}'",
    content
)
config_file.write_text(new_content)
print("Updated js/config.js")