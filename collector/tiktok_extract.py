from bs4 import BeautifulSoup
import csv, pathlib, re

html_path = pathlib.Path('tiktok.html')
html_text = html_path.read_text(encoding='utf-8')
soup = BeautifulSoup(html_text, 'html.parser')

# 每张卡片的最外层
cards = soup.find_all(lambda tag:
    tag.name in ('li', 'div') and
    tag.get('class') and
    any('ItemCard' in c for c in tag.get('class'))
)

rows = []
for card in cards:
    title = card.find('span', class_=re.compile('ItemCard_musicName__'))
    artist = card.find('span', class_=re.compile('ItemCard_autherName__'))
    # 图片：找真正的 <img> 标签，过滤掉 <url> 占位
    img = card.find('img', src=re.compile(r'^https://p\d+-sg\.tiktokcdn\.com/'))

    rows.append([
        title.get_text(strip=True) if title else '',
        artist.get_text(strip=True) if artist else '',
        img['src'] if img else ''
    ])

# 去重（按 title+artist 组合）
seen = set()
rows = [r for r in rows if r[0] and (r[0], r[1]) not in seen and not seen.add((r[0], r[1]))]

csv_path = pathlib.Path('tiktok_hot.csv')
with csv_path.open('w', newline='', encoding='utf-8-sig') as f:
    csv.writer(f).writerows([['title', 'artist', 'cover']] + rows)

print(f'去重后抓到 {len(rows)} 条记录，已写入 {csv_path.absolute()}')