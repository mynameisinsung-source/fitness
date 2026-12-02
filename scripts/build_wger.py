"""wger 운동 DB(https://wger.de) 데이터를 앱에 넣을 작은 JSON으로 만들어요.

원본: github.com/wger-project/wger 의 wger/exercises/fixtures/*.json
라이선스: 운동 내용은 CC BY-SA (일부 CC0). 결과 파일도 같은 조건(CC BY-SA 4.0)으로 배포돼요.

사용법:  python3 scripts/build_wger.py <fixtures 폴더>
         (폴더에 exercise-base-data.json, translations.json, muscles.json, equipment.json, categories.json)
결과:    data/wger-exercises.json, data/WGER-CREDITS.md
"""
import json, re, sys, html, os
from datetime import date

src = sys.argv[1]
L = lambda n: json.load(open(os.path.join(src, n), encoding='utf-8'))
bases = {b['pk']: b['fields'] for b in L('exercise-base-data.json')}
rows = L('translations.json')
tr = [r for r in rows if r['model'] == 'exercises.translation' and r['fields']['language'] == 2]  # 2 = English
alias = {}
for r in rows:
    if r['model'] == 'exercises.alias':
        alias.setdefault(r['fields']['translation'], []).append(r['fields']['alias'])
muscles = {m['pk']: m['fields']['name'] + (' (' + m['fields']['name_en'] + ')' if m['fields']['name_en'] else '') for m in L('muscles.json')}
equip = {e['pk']: e['fields']['name'] for e in L('equipment.json')}
cats = {c['pk']: c['fields']['name'] for c in L('categories.json')}

def clean(s):
    s = re.sub(r'<(li)[^>]*>', '. ', s or '')
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s))
    s = re.sub(r'[#*_`>]+', ' ', s)          # 마크다운 기호
    s = re.sub(r'https?://\S+', '', s)        # 링크
    s = re.sub(r'\s+', ' ', s).strip(' .-')
    s = re.sub(r'(\.\s*){2,}', '. ', s)
    if len(s) > 320:
        cut = s[:320]
        k = cut.rfind('. ')
        s = cut[:k + 1] if k > 120 else cut.rstrip() + '…'
    return s

out, seen, authors = [], set(), set()
for r in sorted(tr, key=lambda r: r['fields']['exercise']):
    f = r['fields']
    b = bases.get(f['exercise'])
    if not b:
        continue
    name = re.sub(r'\s+', ' ', f['name']).strip()
    key = name.lower()
    if not name or key in seen:
        continue
    d = clean(f.get('description_source') or f.get('description'))
    if not b['muscles'] and not b['muscles_secondary'] and len(d) < 30:
        continue  # 근육 정보도 설명도 없는 항목은 빼요
    seen.add(key)
    for a in (f.get('license_author'), b.get('license_author')):
        if a: authors.add(a.strip())
    out.append({
        'id': f['exercise'],
        'n': name,
        'a': alias.get(r['pk'], []),
        'c': cats.get(b['category'], ''),
        'p': b['muscles'], 's': b['muscles_secondary'], 'e': b['equipment'],
        'd': d,
    })

data = {
    'source': 'wger (https://wger.de) exercise database',
    'license': 'CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/) — contents by wger contributors, see WGER-CREDITS.md',
    'built': date.today().isoformat(),
    'muscles': muscles, 'equipment': equip,
    'ex': out,
}
os.makedirs('data', exist_ok=True)
json.dump(data, open('data/wger-exercises.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
with open('data/WGER-CREDITS.md', 'w', encoding='utf-8') as fp:
    fp.write('# wger 운동 데이터 출처\n\n'
             '`wger-exercises.json`은 [wger](https://wger.de) 운동 데이터베이스'
             '([github.com/wger-project/wger](https://github.com/wger-project/wger))의 영어 운동 이름·근육·기구·설명을 '
             '줄이고 다듬어 만든 파일이에요.\n\n'
             '- 원본 라이선스: CC BY-SA 3.0 / 4.0, 일부 CC0\n'
             '- 이 파일의 라이선스: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)\n'
             '- 변경 사항: 영어 항목만 골라 설명을 짧게 자르고 HTML을 지웠어요.\n\n'
             '## 기여자 (wger license_author)\n\n' + ', '.join(sorted(authors, key=str.lower)) + '\n')
print(len(out), 'exercises,', os.path.getsize('data/wger-exercises.json'), 'bytes,', len(authors), 'authors')
