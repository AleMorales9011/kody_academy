#!/usr/bin/env python3
"""Synchronize displayed app release, changelog, and offline cache from version.json."""
from pathlib import Path
import json,re
base=Path(__file__).resolve().parent
info=json.loads((base/'version.json').read_text('utf8'))
version=info['version']
assert re.fullmatch(r'\d+\.\d+\.\d+',version), 'Expected MAJOR.MINOR.PATCH'
html_file=base/'index.html'
content=html_file.read_text('utf8')
block='/* KODY_RELEASE_BUILD_START - generated from version.json */\nconst APP_RELEASE='+json.dumps(info,ensure_ascii=False,separators=(',',':'))+';\n/* KODY_RELEASE_BUILD_END */'
content,n=re.subn(r'/\* KODY_RELEASE_BUILD_START.*?KODY_RELEASE_BUILD_END \*/',lambda m:block,content,count=1,flags=re.S)
assert n==1,'Release config anchor missing'
html_file.write_text(content,'utf8')
sw_file=base/'service-worker.js'
sw=sw_file.read_text('utf8')
sw,n=re.subn(r"const CACHE_NAME='[^']+';",f"const CACHE_NAME='kody-academy-v{version}';",sw,count=1)
assert n==1
sw_file.write_text(sw,'utf8')
notes=f"# Kody Academy — Change Log\n\n## v{version} — {info['releaseName']} ({info['releaseDate']})\n\n"
notes+=''.join(f"- **{item['title']}:** {item['detail']}\n" for item in info.get('notes',[]))
(base/'CHANGELOG.md').write_text(notes,'utf8')
print(f'Updated app UI, service-worker cache, changelog to v{version}')
