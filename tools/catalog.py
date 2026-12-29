"""Create a per-file source inventory from the reviewed pack manifests. No network."""
import csv
from hashlib import sha256
from io import StringIO
from pathlib import Path
import re
import wave

if __package__:
    from . import build_packs as packs, package_skill as skill
else:
    import build_packs as packs
    import package_skill as skill

CC0 = 'https://creativecommons.org/publicdomain/zero/1.0/'
FIELDS = ('path', 'event_id', 'take', 'name', 'pack', 'category', 'tags',
          'duration_s', 'loop', 'license', 'license_url', 'authors', 'source_pages',
          'original', 'source_sha256', 'sha256')


def check(condition, description):
    if not condition:
        raise ValueError(description)


def digest(data):
    return sha256(data).hexdigest()


def join(values):
    return ' | '.join(dict.fromkeys(values))


def require_hash(value, key):
    check(re.fullmatch('[a-f0-9]{64}', value or ''), f'Missing source hash for {key}')
    return value


def edit_log(folder):
    if folder.name in ('motion','fauna','piano','sports'):
        items = packs.read_json(folder/'edits.json')
    elif folder.name in ('arcana', 'foley'):
        sep, name = (',', 'processing.csv') if folder.name == 'arcana' else ('\t', 'processing.tsv')
        with (folder/name).open(encoding='utf-8', newline='') as f:
            items = list(csv.DictReader(f, delimiter=sep))
    else:
        return {}
    edits = {item['file']: item for item in items}
    check(len(edits) == len(items), f'Duplicate edits in {folder.name}')
    return edits


def short_rows(folder):
    bank = packs.read_json(folder/'pack.json')
    sources = bank['sources']
    for source in sources.values():
        packs.check_credit(source)
        check(source['title'] and source['changes'], 'Incomplete source metadata')
    edits = edit_log(folder)
    for key, event in bank['events'].items():
        mapping = event.get('take_sources')
        if mapping is not None:
            check(len(mapping) == len(event['files']) and set(mapping) == set(event['sources']),
                  f'Incorrect variant credits for {key}')
        elif len(event['sources']) > 1:
            # This is a mix of layers. For all other events resolve the source per take.
            check(folder.name == 'core' and key == 'boom', f'Unresolved variant credits for {key}')
        check(event['sources'] and event['files'] and len(event['files']) == len(event['originals']),
              f'Missing originals for {key}')
        for i, file in enumerate(event['files']):
            path = packs.asset(folder, file)
            original = event['originals'][i]
            ids = [mapping[i]] if mapping else event['sources']
            credits = [sources[k] for k in ids]
            check(original and all(s.get('author') for s in credits), f'Missing credits for {file}')
            with wave.open(str(path), 'rb') as w:
                frames, rate = w.getnframes(), w.getframerate()
                raw = w.readframes(frames)
                check(w.getnchannels() == 1 and w.getsampwidth() == 2 and len(raw) == frames*2
                      and 0 < frames <= rate*15 and any(raw), f'Invalid PCM in {file}')
            output_hash = digest(path.read_bytes())
            if 'sha256' in event:
                check(event['sha256'][i] == output_hash, f'Wrong file hash for {file}')
            edit = edits.pop(file) if folder.name in ('motion','fauna','arcana','foley','piano','sports') else None
            if edit:
                member = edit.get('original', edit.get('member'))
                check(member == original.split(' @ ')[0] and ids == [edit.get('source',ids[0])],
                      f'Edit points to the wrong original for {file}')
                check(edit.get('pcm_sha256', digest(raw)) == digest(raw)
                      and edit.get('wav_sha256', output_hash) == output_hash, f'Changed WAV for {file}')
                hashes = [edit.get('original_sha256') or edit['source_sha256']]
            else:
                member = original.split(' @ ')[0]
                hashes = [s['original_sha256'][member] if 'original_sha256' in s else s.get('sha256')
                          for s in credits]
            section = (event['tags'][0] if folder.name in packs.SECTION_TAG
                       else event.get('group', folder.name))
            yield dict(path=path.relative_to(packs.ROOT).as_posix(), event_id=key, take=i+1,
                       name=event.get('label',key), pack=folder.name, category=section,
                       tags=' '.join(event['tags']), duration_s=round(frames/rate, 4),
                       loop=False, license='CC0-1.0', license_url=CC0,
                       authors=join(s['author'] for s in credits), source_pages=join(s['url'] for s in credits),
                       original=original, source_sha256=join(require_hash(h, file) for h in hashes),
                       sha256=output_hash)
    check(not edits, f'Unknown files in {folder.name} processing log')


def long_rows(folder):
    specs = packs.read_json(folder/'sources.json')['recordings']
    tracks = packs.read_json(folder/'ambience.json')['tracks']
    check([s['id'] for s in specs] == [t['id'] for t in tracks], f'Stale {folder.name} sources')
    for track, info in zip(tracks, specs):
        key = track['id']
        path = packs.asset(folder, track['file'])
        packs.check_credit(track)
        check(all(track.get(k) == info.get(k) for k in
                  ('label','author','duration','section','license','source','tags'))
              and track['loop'] is bool(info['overlap']) and track['duration'] > 0
              and track['file'] == key+'.ogg' and track['sha256'] == digest(path.read_bytes()),
              f'Check audio or source metadata for {key}')
        start = info['start']
        end = start+info['duration']+info['overlap']
        yield dict(path=path.relative_to(packs.ROOT).as_posix(), event_id=key, take=1,
                   name=track['label'], pack=folder.name, category=track['section'],
                   tags=' '.join(track['tags']), duration_s=track['duration'], loop=track['loop'],
                   license=track['license'], license_url=CC0, authors=track['author'],
                   source_pages=track['source'], original=f'{start:g}–{end:g} s',
                   source_sha256=require_hash(info['source_sha256'], key), sha256=track['sha256'])


def inventory():
    rows = []
    for kind in (*skill.BANKS, *packs.TITLE):
        folder = (skill.SKILL/'assets' if kind in skill.BANKS else packs.PACKS)/kind
        rows.extend(long_rows(folder) if kind in packs.AMBIENCE else short_rows(folder))
    for field in ('path', 'sha256'):
        check(len({row[field] for row in rows}) == len(rows), f'Duplicate {field} in inventory')
    check(len({(row['event_id'],row['take']) for row in rows}) == len(rows), 'Duplicate event ID')
    return rows


def csv_bytes(rows):
    out = StringIO(newline='')
    writer = csv.DictWriter(out, fieldnames=FIELDS, lineterminator='\n')
    writer.writeheader()
    for row in rows:
        # Keep metadata as text in spreadsheets.
        safe = {k: "'" + str(v) if str(v).lstrip().startswith(('=', '+', '-', '@')) else v
                for k, v in row.items()}
        writer.writerow(safe)
    return out.getvalue().encode('utf-8-sig')


# Stable section names let all localized READMEs link to the same credits.
SOURCE_SITES = {
    'opengameart.org': 'OpenGameArt',
    'nox-sound-design.itch.io': 'Nox Sound Design',
    'kenney.nl': 'Kenney',
    'bigsoundbank.com': 'BigSoundBank',
    'freesound.org': 'Freesound',
    'github.com': 'Meta Piano',
    'commons.wikimedia.org': 'Wikimedia Commons',
    'zenodo.org': 'Sensing the Forest',
}


def credits_markdown(rows):
    """Group the installer inventory by recording page, preserving layered credits."""
    from urllib.parse import urlsplit
    from collections import defaultdict

    # One page can host multiple collections. Read each title from its pack.
    titles = defaultdict(list)
    for kind in (*skill.BANKS, *packs.TITLE):
        if kind in packs.AMBIENCE:
            continue
        folder = (skill.SKILL/'assets' if kind in skill.BANKS else packs.PACKS)/kind
        for src in packs.read_json(folder/'pack.json')['sources'].values():
            key = (src['url'], src['author'])
            if src['title'] not in titles[key]:
                titles[key].append(src['title'])

    groups = defaultdict(dict)
    for row in rows:
        check(row['license'] == 'CC0-1.0', 'Review license for '+row['path'])
        urls = row['source_pages'].split(' | ')
        authors = row['authors'].split(' | ')
        check(len(urls) == len(authors), 'Review source mapping for '+row['path'])
        for url, author in zip(urls, authors):
            host = urlsplit(url).hostname
            check(host in SOURCE_SITES, 'Add source site for '+url)
            title = ' / '.join(titles[url, author]) or row['name']
            groups[host].setdefault((url, author), (title, row['event_id']))

    def cell(value):
        return re.sub(r'([\\|\[\]_*])', r'\\\1', value.replace('\n', ' '))

    count = sum(len(group) for group in groups.values())
    output = [
        '# 音效来源清单 · Sound credits', '',
        '[中文首页](docs/zh-CN.md) · [English](README.md) · [逐文件清单 / File index](catalog.csv) · '
        '[非商用包及署名 / Noncommercial downloads](AUDIO.md#noncommercial)', '',
        f'完整版的 {len(rows):,} 条音效来自以下 {count} 个来源页。每行列出作者、原作或片段名称和一个示例事件。'
        '点击名称可查看原作。查找某个文件的全部来源时，请在逐文件清单中搜索文件名。', '',
        'These recordings are marked [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). '
        'Each row links to a source page and shows one example event. For every contributor to a layered '
        'sound, look up the filename in the file index. Long recordings use the project’s clip labels.', '',
        '[演示音效 / Demo](examples/showreel-credits.md) · [房间响应 / Room responses](packs/rooms/sources.json) · '
        '[视频取声 / Video excerpts](research/video-demo/README.md)', '',
        '<!-- Generated by tools/catalog.py from the CC0 manifests. -->', '',
    ]
    for host, label in SOURCE_SITES.items():
        group = groups[host]
        if not group:
            continue
        output.extend(['## '+label, '', '| 作者 / Creator | 原作或片段 / Source or clip | 示例 / Event |',
                       '| --- | --- | --- |'])
        for (url, author), (title, event) in sorted(group.items(), key=lambda p: (p[0][1].casefold(), p[0][0])):
            output.append(f'| {cell(author)} | [{cell(title)}](<{url}>) | `{event}` |')
        output.append('')
    return '\n'.join(output)


def update_guide(markdown, rows):
    # Only counts change. Prose and listening links stay intact.
    from collections import Counter
    counts = Counter(row['pack'] for row in rows)
    short = [r for r in rows if r['pack'] not in packs.AMBIENCE]
    long = [r for r in rows if r['pack'] in packs.AMBIENCE]
    ids = len({r['event_id'] for r in short})
    durations = [r['duration_s'] for r in long]
    minutes, seconds = divmod(int(sum(durations)), 60)
    loops = sum(r['loop'] for r in long)
    summary = (f'共有 **{len(rows):,} 条可选声音**，含 {ids:,} 类事件的 {len(short):,} 条短音和 '
               f'{len(long)} 条长音（{len(long)-1} 条环境声、1 条线圈拾音）。')
    length = (f'长音合计 {minutes} 分 {seconds} 秒，每条 {min(durations):g}–{max(durations):g} 秒，'
              f'{loops} 条做了循环处理。')
    def replace_once(pattern, value):
        nonlocal markdown
        markdown, n = re.subn(pattern, value, markdown, flags=re.M)
        check(n == 1, 'Missing or ambiguous inventory line: '+pattern)
    replace_once(r'^共有 \*\*[^。\n]+。', summary)
    replace_once(r'^长音合计 [^。\n]+。', length)
    for pack, title in [('core','核心库'),('field','连续实录'),('foley','动作拟音'),
                        ('motion','机械生活'),('held','持续动作'),('fauna','动物鸣叫'),('arcana','奇幻界面'),
                        ('piano','钢琴力度'),('sports','体育实录'),('nature','自然环境'),('city','城市长音')]:
        number = sum(counts[b] for b in skill.BANKS) if pack == 'core' else counts[pack]
        replace_once(r'^\| '+title+r' \| [0-9]+ \|',f'| {title} | {number} |')
    return markdown


if __name__ == '__main__':
    result = inventory()
    guide = packs.ROOT/'GUIDE.md'
    updated = update_guide(guide.read_text(encoding='utf-8'), result)
    guide.write_text(updated, encoding='utf-8')
    (packs.ROOT/'catalog.csv').write_bytes(csv_bytes(result))
    (packs.ROOT/'CREDITS.md').write_text(credits_markdown(result), encoding='utf-8')
    print(f'Wrote {len(result)} rows to catalog.csv and updated CREDITS.md')

