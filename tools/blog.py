#!/usr/bin/env python3
"""Блог: заметки из posts/*.md → blog/ (лента по годам, заметки, теги, RSS).
python3 tools/blog.py          собрать в blog/ без черновиков (так же собирает GitHub после каждого изменения в posts/)
python3 tools/blog.py --lab    собрать с черновиками в lab/p/blog/ для просмотра, закрыто от поисковиков

Заметки пишутся в Pages CMS (app.pagescms.org, настройки в .pages.yml) или руками. Файл — Markdown с шапкой:
---
title: Заголовок
date: 2026-12-18
tags: [дизайн, инструменты]
draft: true          (необязательно: черновик не попадает на сайт)
cover: файл.jpg      (необязательно: превью для соцсетей из img/blog/, 1200×630 jpg; без него общее)
---
Абзацы через пустую строку. ## и ### заголовки, > цитата, - и 1. списки, ``` код.
Картинка отдельным абзацем: ![описание](/img/blog/файл.jpg "подпись").
**жирный**, *курсив*, `код`, [ссылка](адрес), сноска на полях: ^[текст сноски].
Адрес заметки берётся из имени файла без даты: 2026-12-18-pro-shrifty.md → blog/pro-shrifty.html.
"""
import re, os, html, datetime
import sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'posts')
LAB = '--lab' in sys.argv
OUT = os.path.join(ROOT, 'lab', 'p', 'blog') if LAB else os.path.join(ROOT, 'blog')
U = 'https://omarmardanov.github.io/blog/'
V = '3'
MONTHS = 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split()

def typo(s):
    """кавычки-ёлочки, тире, неразрывные пробелы; теги не трогаем (как nb в build.py)"""
    out = []
    for part in re.split(r'(<[^>]+>)', s):
        if not part.startswith('<'):
            part = re.sub(r'"(?=\w)', '«', part); part = part.replace('"', '»')
            part = re.sub(r' --? ', '\u00a0— ', part)
            for _ in range(2):
                part = re.sub(r'(?<![\w-])([А-Яа-яЁёA-Za-z]{1,2}|для|над|под|при|без|что|как|где|его|все|это|они|или) (?=\S)', '\\1\u00a0', part)
            part = re.sub(r'(\d) (?=\d{3})', '\\1\u00a0', part)
            part = re.sub(r'(\d) (?=[а-яё₽%])', '\\1\u00a0', part)
        out.append(part)
    return ''.join(out)

def inline(s, notes):
    """строка Markdown → HTML; сноски ^[...] копятся в notes"""
    code = []
    s = re.sub(r'`([^`]+)`', lambda m: code.append(m.group(1)) or f'\0{len(code) - 1}\0', s)
    s = re.sub(r'\^\\?\[(.+?)\\?\]', lambda m: '^[' + m.group(1) + ']', s)  # редактор может написать ^\[...\]
    esc = []
    s = re.sub(r'\\([\\`*_{}\[\]()#+\-.!>^~|"])', lambda m: esc.append(m.group(1)) or f'\1{len(esc) - 1}\1', s)
    s = html.escape(s, quote=False)
    s = re.sub(r'(\\| {2,})\n', '<br>', s).replace('\n', ' ')
    s = re.sub(r'(\*\*|__)(.+?)\1', r'<b>\2</b>', s)
    s = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<i>\1</i>', s)
    s = re.sub(r'(?<![\w_])_(?!\s)(.+?)(?<!\s)_(?![\w_])', r'<i>\1</i>', s)
    s = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', lambda m: f'<a href="{m.group(2)}"' + (' rel="noopener"' if m.group(2).startswith('http') else '') + f'>{m.group(1)}</a>', s)
    def note(m):
        notes.append(m.group(1)); n = len(notes)
        return (f'<label class="fn" for="fn{n}">{n}</label><input type="checkbox" id="fn{n}" hidden>'
                f'<small class="sn"><span>{n}</span> {m.group(1)}</small>')
    s = re.sub(r'\^\[(.+?)\]', note, s)
    s = typo(s)
    s = re.sub(r'\x01(\d+)\x01', lambda m: html.escape(esc[int(m.group(1))], quote=False), s)
    return re.sub(r'\0(\d+)\0', lambda m: f'<code>{html.escape(code[int(m.group(1))])}</code>', s)

def md(text):
    """Markdown заметки → HTML. Только то, что описано в шапке файла."""
    notes, out = [], []
    blocks = re.split(r'\n\s*\n', text.strip())
    i = 0
    while i < len(blocks):
        b = blocks[i]
        if b.startswith('```'):  # код может содержать пустые строки: склеиваем до закрывающих ```
            while not (b.rstrip().endswith('```') and b.count('```') >= 2) and i + 1 < len(blocks):
                i += 1; b += '\n\n' + blocks[i]
            out.append('<pre><code>' + html.escape(re.sub(r'^```\w*\n|\n?```$', '', b.strip())) + '</code></pre>')
        elif m := re.fullmatch(r'(#{1,6}) (.+)', b):
            n = min(max(len(m.group(1)), 2), 3)  # # и #### из редактора сводятся к двум уровням
            out.append(f'<h{n}>{inline(m.group(2), notes)}</h{n}>')
        elif m := re.fullmatch(r'!\[([^\]]*)\]\((\S+?)(?: "([^"]*)")?\)', b):
            alt, src, cap = m.groups()
            src = src if src.startswith(('http', '../')) else '..' + src if src.startswith('/') else '../img/blog/' + src
            out.append(f'<figure><img src="{src}" alt="{html.escape(alt)}" loading="lazy">' + (f'<figcaption>{inline(cap, notes)}</figcaption>' if cap else '') + '</figure>')
        elif b.startswith('>'):
            out.append('<blockquote>' + md(re.sub(r'^> ?', '', b, flags=re.M)) + '</blockquote>')
        elif re.match(r'([-*]|\d+\.) ', b):
            tag = 'ol' if b[0].isdigit() else 'ul'
            items = re.split(r'\n(?:[-*]|\d+\.) ', '\n' + b)[1:]
            out.append(f'<{tag}>' + ''.join(f'<li>{inline(x, notes)}</li>' for x in items) + f'</{tag}>')
        else:
            out.append(f'<p>{inline(b, notes)}</p>')
        i += 1
    return '\n'.join(out)

def value(v):
    """значение из шапки: строка в кавычках, список [a, b], да/нет, дата или просто текст"""
    v = v.strip()
    if v[:1] == "'" and v[-1:] == "'": return v[1:-1].replace("''", "'")
    if v[:1] == '"' and v[-1:] == '"': return v[1:-1].replace('\\"', '"')
    if v[:1] == '[' and v[-1:] == ']': return [value(x) for x in re.findall(r"""'[^']*'|"[^"]*"|[^,\s][^,]*""", v[1:-1])]
    return {'true': True, 'false': False}.get(v, v)

def meta(head):
    """шапка заметки в простом YAML, как её пишут руками и Pages CMS"""
    out, key = {}, None
    for line in head.splitlines():
        if m := re.match(r'^\s+- (.*)$', line):
            if not isinstance(out.get(key), list): out[key] = []
            out[key].append(value(m.group(1)))
        elif m := re.match(r'^(\w+):\s*(.*)$', line):
            key = m.group(1); out[key] = value(m.group(2)) if m.group(2).strip() else []
    return out

def latin(t): return re.sub(r'[^a-z0-9]+', '-', ''.join(LAT.get(c, c) for c in t.lower())).strip('-')

def read(f):
    t = open(os.path.join(SRC, f), encoding='utf8').read().replace('\r\n', '\n')
    m = re.match(r'---\n(.*?)\n---\n?', t, re.S)
    h = meta(m.group(1))
    tags = h.get('tags') or []
    if isinstance(tags, str): tags = tags.split(',')
    slug = latin(re.sub(r'^\d{4}-\d{2}-\d{2}-?', '', f[:-3])) or latin(str(h['title']))
    return {'slug': slug, 'title': str(h['title']), 'date': datetime.date.fromisoformat(str(h['date'])[:10]),
            'tags': [str(x).strip() for x in tags if str(x).strip()], 'draft': h.get('draft') is True, 'cover': h.get('cover'), 'body': md(t[m.end():])}

def day(d): return f'{d.day}\u00a0{MONTHS[d.month - 1]} {d.year}'
LAT = dict(zip('абвгдеёжзийклмнопрстуфхцчшщъыьэюя', 'a b v g d e e zh z i y k l m n o p r s t u f h ts ch sh sch - y - e yu ya'.split()))
def tagurl(t): return 'tag-' + latin(t) + '.html'
def taglinks(p): return ' '.join(f'<a href="{tagurl(t)}">{t}</a>' for t in p['tags'])

NAV = [('./', 'Блог'), ('../resume.html', 'Резюме'), ('https://t.me/omarmardanov', 'Телеграм'), ('mailto:omarmardanov@gmail.com', 'omarmardanov@gmail.com')]
def page(f, title, desc, body, cls='', og='img/og/index.jpg'):
    nav = ''.join(f'<a href="{u}"' + (' aria-current="page"' if u == './' and f == 'index.html' else '') + (' target="_blank" rel="noopener"' if u.startswith('http') else '') + f'>{s}</a>' for u, s in NAV)
    open(os.path.join(OUT, f), 'w', encoding='utf8').write(f'''<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{'<meta name="robots" content="noindex">' if LAB else f'<link rel="canonical" href="{U}{"" if f == "index.html" else f}">'}
<title>{title}</title>
<meta name="description" content="{html.escape(desc)}">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="{U.rsplit('blog/', 1)[0]}{og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../img/icon.png?v=9">
<link rel="alternate" type="application/rss+xml" title="Блог Омара Марданова" href="rss.xml">
<link rel="stylesheet" href="../site.css?v=103">
<link rel="stylesheet" href="../blog.css?v={V}">
{"" if LAB else '<script data-goatcounter="https://omarmardanov.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>\n'}</head>
<body class="blog {cls}">
<nav class="top"><a class="who" href="../"><img src="../img/omar.jpg?v=11" width="800" height="800" alt=""><span>Омар Марданов<small>Дизайн‑инженер, Баку</small></span></a><div>{nav}</div></nav>
<main>
{body}
</main>
<script src="../site.js?v=103"></script>
</body>
</html>
''')

def lede(p): return re.sub(r'<[^>]+>', '', re.search(r'<p>(.*?)</p>', p['body']).group(1)).strip() if '<p>' in p['body'] else ''
def listing(ps):
    out, year = [], None
    for p in ps:
        if p['date'].year != year:
            year = p['date'].year; out.append(('</ol>' if out else '') + f'<h2 class="yr">{year}</h2><ol class="list">')
        out.append(f'<li><a href="{p["slug"]}.html"><b>{typo(html.escape(p["title"]))}</b><span>{lede(p)}</span></a>'
                   f'<time datetime="{p["date"]}">{day(p["date"])}</time></li>')
    return ''.join(out) + '</ol>'

def build():
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.html') or f == 'rss.xml': os.remove(os.path.join(OUT, f))
    ps = sorted((read(f) for f in os.listdir(SRC) if f.endswith('.md')), key=lambda p: p['date'], reverse=True)
    pub = [p for p in ps if not p['draft']]
    assert len({p['slug'] for p in ps}) == len(ps), 'у двух заметок одинаковый адрес'
    for p in (ps if LAB else pub):
        k = pub.index(p) if p in pub else None
        nxt = pub[k - 1] if k else None; prv = pub[k + 1] if k is not None and k + 1 < len(pub) else None
        foot = '' if not (prv or nxt) else '<nav class="pn">' + (f'<a href="{prv["slug"]}.html" rel="prev"><span>Раньше</span>{typo(html.escape(prv["title"]))}</a>' if prv else '<i></i>') + \
               (f'<a href="{nxt["slug"]}.html" rel="next"><span>Позже</span>{typo(html.escape(nxt["title"]))}</a>' if nxt else '') + '</nav>'
        page(p['slug'] + '.html', f'{p["title"]}. Блог Омара Марданова', lede(p)[:160],
             f'<article><header><time datetime="{p["date"]}">{day(p["date"])}</time>' + (' <mark>черновик</mark>' if p['draft'] else '') +
             f'<h1>{typo(html.escape(p["title"]))}</h1></header>\n<div class="post">{p["body"]}</div>\n'
             f'<footer>{taglinks(p)}</footer></article>{foot}', 'entry', *(['img/blog/' + p['cover']] if p['cover'] else []))
    page('index.html', 'Блог Омара Марданова', 'Заметки о дизайне, инструментах и работе с ИИ.',
         '<h1>Блог</h1><p class="sub">Заметки о дизайне, инструментах и работе с ИИ. <a href="rss.xml">RSS</a></p>' + listing(pub), 'home-blog')
    for t in sorted({t for p in pub for t in p['tags']}):
        page(tagurl(t), f'{t}. Блог Омара Марданова', f'Заметки с тегом «{t}».',
             f'<h1>{html.escape(t)}</h1><p class="sub"><a href="./">Все заметки</a></p>' + listing([p for p in pub if t in p['tags']]), 'home-blog')
    items = ''.join(f'<item><title>{html.escape(p["title"])}</title><link>{U}{p["slug"]}.html</link><guid>{U}{p["slug"]}.html</guid>'
                    f'<pubDate>{datetime.datetime.combine(p["date"], datetime.time(12)).strftime("%a, %d %b %Y %H:%M:%S +0300")}</pubDate>'
                    f'<description>{html.escape(p["body"].replace('src="../', 'src="' + U[:-5]))}</description></item>' for p in pub[:20])
    open(os.path.join(OUT, 'rss.xml'), 'w', encoding='utf8').write(
        f'<?xml version="1.0" encoding="utf-8"?>\n<rss version="2.0"><channel><title>Блог Омара Марданова</title><link>{U}</link>'
        f'<description>Заметки о дизайне, инструментах и работе с ИИ.</description><language>ru</language>{items}</channel></rss>\n')
    print(f'{OUT}: заметок {len(pub)}, черновиков {len(ps) - len(pub)}' + ('' if LAB else ' (не собраны)'))

if __name__ == '__main__': build()
