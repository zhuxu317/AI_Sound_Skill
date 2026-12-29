"""Compare BigSoundBank's displayed bylines against catalog.csv using saved HTML."""
from argparse import ArgumentParser
import csv
from html.parser import HTMLParser
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.text = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style', 'template', 'noscript'):
            self.skip += 1

    def handle_endtag(self, tag):
        if tag in ('script', 'style', 'template', 'noscript'):
            self.skip = max(0,self.skip-1)

    def handle_data(self, data):
        if not self.skip:
            self.text.append(data)


def byline(page):
    """Fail closed if the visible Author or Sound number field moves or disappears."""
    parser = Text()
    parser.feed(page)
    parser.close()
    visible = ' '.join(' '.join(parser.text).split())
    match = re.search(r'\bAuthors?\s*:\s*(.{1,180}?)\s+Sound number\s*:\s*([\d,]+)\b',
                      visible,re.I)
    if not match or 'cc0 (public domain)' not in visible.casefold():
        raise ValueError('Check the byline, sound number and CC0 notice')
    return int(match[2].replace(',','')),match[1]


def compare(catalog, pages):
    saved = {}
    for path in pages:
        key, name = byline(path.read_text(encoding='utf-8'))
        if key in saved and saved[key].casefold()!=name.casefold():
            raise ValueError(f'Different bylines for sound {key}')
        saved[key] = name
    checked = set()
    with catalog.open(encoding='utf-8-sig',newline='') as stream:
        for row in csv.DictReader(stream):
            url = row['source_pages']
            if 'bigsoundbank.com/' not in url:
                continue
            match = re.fullmatch(r'https://bigsoundbank\.com/[^/\s]+-s(\d+)\.html',url)
            if not match:
                raise ValueError('Review source list for '+row['path'])
            key = int(match[1])
            if key not in saved or saved[key].casefold()!=row['authors'].casefold():
                raise ValueError(f"{row['path']} expected {row['authors']}, saved page shows {saved.get(key)}")
            checked.add(key)
    if not checked:
        raise ValueError('No BigSoundBank records')
    return len(checked)


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('pages',type=Path,help='Local folder containing only saved BigSoundBank track pages')
    parser.add_argument('--catalog',type=Path,default=ROOT/'catalog.csv')
    args=parser.parse_args()
    print('Matched',compare(args.catalog,args.pages.glob('*.html')),'BigSoundBank bylines and CC0 notices')
