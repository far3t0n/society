import re, glob, os
os.chdir('/home/u/society')
funcs = {}
for f in sorted(glob.glob('js/*.js')):
    for i, line in enumerate(open(f), 1):
        m = re.match(r'\s*(?:function\s+([A-Za-z_$][\w$]*)\s*\(|(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>))', line)
        if m:
            name = m.group(1) or m.group(2)
            funcs.setdefault(name, f'{f}:{i}')
blob = ''
for f in sorted(glob.glob('js/tests/*.js')):
    blob += open(f).read() + '\n'
no_direct = []
for n, loc in funcs.items():
    pat = r'(?:API\.|window\.)?' + re.escape(n) + r'\s*\('
    calls = len(re.findall(pat, blob))
    if calls == 0:
        no_direct.append((n, loc))
print('NO DIRECT CALL:', len(no_direct))
for n, loc in sorted(no_direct):
    print(' ', n, loc)