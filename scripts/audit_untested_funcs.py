import re, os, glob

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(BASE_DIR)

# collect prod function names
prod_funcs = {}
for f in glob.glob('js/*.js'):
    src = open(f).read()
    for m in re.finditer(r'^function ([a-zA-Z_$][\w$]*)', src, re.M):
        prod_funcs.setdefault(m.group(1), []).append(f)

# collect all test content
tests = ''
for f in glob.glob('js/tests/*.js'):
    tests += open(f).read()

# functions with no mention in tests
missing = []
for name, files in sorted(prod_funcs.items()):
    if not re.search(r'\b' + re.escape(name) + r'\b', tests):
        missing.append((name, files))

print(f"prod funcs: {len(prod_funcs)}, untested (0 mentions): {len(missing)}")
for name, files in missing:
    print(f"  {name}: {', '.join(files)}")