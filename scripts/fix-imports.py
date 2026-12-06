import os
import re
import subprocess
import sys

# Rewrites import paths after files were moved with git mv.
# Run from the repo root. Prints changes; pass --write to save them.

WRITE = '--write' in sys.argv
ROOTS = ['web/src', 'supertrackerwebapp/src']
ALIAS = {'@web/': 'web/src'}
EXTS = ['', '.ts', '.tsx', '/index.ts', '/index.tsx']
IMPORT = re.compile(r"""((?:from|import)\s+)(['"])([^'"]+)\2""")


def git(*args):
    return subprocess.run(['git', *args], capture_output=True, text=True, check=True).stdout


head_files = set(git('ls-tree', '-r', '--name-only', 'HEAD').splitlines())
renames = {}
for line in git('diff', '--cached', '-M', '--name-status', 'HEAD').splitlines():
    parts = line.split('\t')
    if parts[0].startswith('R'):
        renames[parts[1]] = parts[2]
back = {new: old for old, new in renames.items()}

names = {}
for dirpath, _, files in os.walk('web/src/supertracker'):
    for n in files:
        key = re.sub(r'\.(ts|tsx)$', '', n)
        names.setdefault(key, []).append(os.path.join(dirpath, n))


def base_of(file, spec):
    for prefix, real in ALIAS.items():
        if spec.startswith(prefix):
            return os.path.join(real, spec[len(prefix):]), prefix
    if spec.startswith('.'):
        return os.path.join(os.path.dirname(file), spec), None
    return None, None


def resolve(base, exists):
    for ext in EXTS:
        p = os.path.normpath(base + ext)
        if exists(p):
            return p
    return None


def make_spec(file, target, spec, prefix):
    t = target
    if not os.path.splitext(spec)[1]:
        t = re.sub(r'\.(ts|tsx)$', '', t)
        if not spec.rstrip('/').endswith('index'):
            t = re.sub(r'/index$', '', t)
    if prefix:
        return prefix + os.path.relpath(t, ALIAS[prefix])
    r = os.path.relpath(t, os.path.dirname(file))
    return r if r.startswith('.') else './' + r


changes = []
problems = []

for root in ROOTS:
    for dirpath, dirs, files in os.walk(root):
        dirs[:] = [d for d in dirs if d not in ('node_modules', 'dist')]
        for n in files:
            if not n.endswith(('.ts', '.tsx')):
                continue
            path = os.path.join(dirpath, n)
            old_path = back.get(path, path)
            with open(path) as f:
                text = f.read()

            def fix(m):
                lead, q, spec = m.groups()
                cur_base, prefix = base_of(path, spec)
                if cur_base is None:
                    return m.group(0)
                old_base, _ = base_of(old_path, spec)
                was = resolve(old_base, lambda p: p in head_files)
                if was:
                    target = renames.get(was, was)
                else:
                    if resolve(cur_base, os.path.isfile):
                        return m.group(0)
                    hits = names.get(os.path.basename(spec), [])
                    if len(hits) != 1:
                        problems.append(f'{path}: {spec} ({len(hits)} matches)')
                        return m.group(0)
                    target = hits[0]
                new = make_spec(path, target, spec, prefix)
                if new != spec:
                    changes.append(f'{path}: {spec} -> {new}')
                return lead + q + new + q

            fixed = IMPORT.sub(fix, text)
            if WRITE and fixed != text:
                with open(path, 'w') as f:
                    f.write(fixed)

print('\n'.join(changes))
print(f'\n{len(changes)} imports {"changed" if WRITE else "to change"}')
if problems:
    print('\nCould not fix:')
    print('\n'.join(problems))