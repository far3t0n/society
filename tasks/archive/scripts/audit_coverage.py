import re, glob, os

os.chdir('/home/u/society')

# Find all prod function names and count direct test mentions
prod = {}
for f in sorted(glob.glob('js/*.js')):
    src = open(f).read()
    for m in re.finditer(r'^function ([a-zA-Z_$][\w$]*)', src, re.M):
        prod.setdefault(m.group(1), f)

# test files content (name -> count of mentions)
test_counts = {name: 0 for name in prod}
for tf in sorted(glob.glob('js/tests/*.js')):
    tsrc = open(tf).read()
    for name in prod:
        c = len(re.findall(r'\b' + re.escape(name) + r'\b', tsrc))
        if c:
            test_counts[name] += c

# sort by fewest mentions
rows = sorted(test_counts.items(), key=lambda x: x[1])
print(f"{'function':28} {'file':22} test-mentions")
for name, cnt in rows[:25]:
    print(f"{name:28} {prod[name]:22} {cnt}")