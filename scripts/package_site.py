#!/usr/bin/env python3
"""Package only public assets from HEAD, never credentials or local work directories."""
import argparse
import io
import json
import os
from pathlib import Path, PurePosixPath
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_ROOT = {'robots.txt', 'sitemap.xml', '_headers', '_redirects'}

def is_public(name):
    parts = PurePosixPath(name).parts
    if not parts or any(part.startswith('.') or part == '_backup' for part in parts):
        return False
    return (parts[0] in {'assets', 'topics', 'read'} or name in PUBLIC_ROOT or
            (len(parts) == 1 and (name.startswith('index') or name.startswith('404')) and name.endswith('.html')))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    git = os.environ.get('GIT_EXECUTABLE', 'git')
    def run(*cmd):
        return subprocess.check_output([git, *cmd], cwd=ROOT)
    commit = run('rev-parse', 'HEAD').decode().strip()
    dirty = run('diff', '--name-only', 'HEAD').decode().splitlines()
    if any(is_public(name) for name in dirty):
        raise SystemExit('Public files differ from HEAD; commit validated changes before packaging.')
    archive = zipfile.ZipFile(io.BytesIO(run('archive', '--format=zip', 'HEAD')))
    names = [name for name in archive.namelist() if not name.endswith('/') and is_public(name)]
    if 'index.html' not in names or 'assets/js/site.js' not in names:
        raise SystemExit('Incomplete public site.')
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(args.output, 'w', zipfile.ZIP_DEFLATED) as output:
        for name in names:
            output.writestr(name, archive.read(name))
        output.writestr('site-version.json', json.dumps({'commit': commit, 'files': len(names)}, indent=2)+'\n')
    print(json.dumps({'commit': commit, 'files': len(names)+1, 'archive': str(args.output.resolve())}))

if __name__ == '__main__':
    main()
