import re, glob

# find O(n^2) patterns: nested loops over same collection, indexOf in loop, etc
for f in glob.glob('js/*.js'):
    lines = open(f).read().split('\n')
    in_fn = None
    depth = 0
    for i, line in enumerate(lines, 1):
        if re.match(r'^(function|const [a-zA-Z_$]+ = )', line):
            in_fn = line.strip()[:60]
        # suspicious patterns
        if re.search(r'\.indexOf\(.*\)\s*[<>!]=?\s*-?\d*\s*\)|for.*for\b', line):
            print(f"{f}:{i}: {line.strip()[:100]}  [fn: {in_fn}]")
        # double loop detection: two .forEach/.for/.map in same function within 10 lines
    # simpler: detect .indexOf used for existence check inside loops
print("---DOM ops in render paths---")
for f in glob.glob('js/*.js'):
    src = open(f).read()
    # innerHTML += inside loops
    if re.search(r'for.*\{[\s\S]{0,200}innerHTML\s*\+=', src):
        print(f"{f}: possible innerHTML+= in loop")
    # querySelector inside loops
    if re.search(r'for\s*\([^)]*\)\s*\{[^}]*querySelector', src):
        print(f"{f}: querySelector inside for-loop")