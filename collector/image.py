import json, re, csv, pathlib
har = json.loads(pathlib.Path('images.har').read_text(encoding='utf-8'))
jpgs = {e['request']['url']
        for e in har['log']['entries']
        if re.search(r'/tos-alisg-v-2774/', e['request']['url'])}
pathlib.Path('cover_urls.txt').write_text('\n'.join(jpgs))
print('抓到', len(jpgs), '张封面图')