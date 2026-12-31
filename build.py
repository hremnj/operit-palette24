"""Build the ToolPkg archive after TypeScript compilation; no runtime dependency."""
from pathlib import Path
import hashlib, json, zipfile
root = Path(__file__).resolve().parent
manifest = json.loads((root / 'manifest.json').read_text())
assert manifest['toolpkg_id'] == 'com.local.palette24'
assert manifest['api_version'] == '2.0.1' and manifest['supported_platforms'] == ['android']
assert not manifest.get('subpackages')
files = [root / name for name in ['manifest.json', 'package.json', 'tsconfig.json', 'build.py', 'README.md', 'LICENSE', 'SOURCES.md', 'CHANGELOG.md']]
for directory in ['src', 'dist', 'resources', 'tests']:
    files.extend(f for f in (root / directory).rglob('*') if f.is_file())
assert all(f.is_file() for f in files)
assert all('probe' not in f.name for f in files)
out = root.parent / 'artifacts'
out.mkdir(exist_ok=True)
artifact = out / f'palette24-{manifest["version"]}.toolpkg'
with zipfile.ZipFile(artifact, 'w', zipfile.ZIP_DEFLATED) as archive:
    for file in sorted(files):
        archive.write(file, file.relative_to(root))
with zipfile.ZipFile(artifact) as archive:
    names = archive.namelist()
    assert 'manifest.json' in names and manifest['main'] in names
    assert not any(n.startswith(('private/', 'node_modules/', 'types/', 'compiler/')) for n in names)
checksum = hashlib.sha256(artifact.read_bytes()).hexdigest()
artifact.with_suffix('.toolpkg.sha256').write_text(f'{checksum}  {artifact.name}\n')
print(f'{artifact.name}: {artifact.stat().st_size} bytes; sha256 {checksum}')
