"""Проверки разбора заметок: python3 tools/test_blog.py"""
import re
from blog import md, meta
def has(src, *want):
    out = md(src)
    for w in want: assert w in out, f'\n{src!r}\nждали {w!r}\nполучили {out!r}'
has('Привет, **мир** и *курсив*.', '<i>курсив</i>')
has('Он сказал "да" - и ушёл.', '«да»\u00a0— и')
has('## Раздел', '<h2>Раздел</h2>')
has('- раз\n- два', '<ul><li>раз</li><li>два</li></ul>')
has('1. раз\n2. два', '<ol><li>раз</li><li>два</li></ol>')
has('> цитата', '<blockquote><p>цитата</p></blockquote>')
has('![кот](/img/blog/cat.jpg "Подпись")', '<img src="../img/blog/cat.jpg" alt="кот"', '<figcaption>Подпись</figcaption>')
has('Смотри [сайт](https://a.ru).', '<a href="https://a.ru" rel="noopener">сайт</a>')
has('Текст^[сноска] дальше', 'for="fn1">1</label>', '<small class="sn"><span>1</span> сноска</small>')
has('```\na <b>\n\nb "x"\n```', '<pre><code>a &lt;b&gt;\n\nb &quot;x&quot;</code></pre>')
has('код `a "b" - c` тут', '<code>a &quot;b&quot; - c</code>')
has('a < b & c', '&lt;', '&amp;')
assert '<a' not in md('мой_файл_тут и 2*3*4')
assert '<i>' not in md('2 * 3 * 4')
# так пишет редактор Pages CMS
has('Цена 5\\*3 и \\[скобки\\]', '5*3', '[скобки]')
has('сноска^\\[текст\\] тут', '<small class="sn"><span>1</span> текст</small>')
has('_курсив_ и __жирный__', '<i>курсив</i>', '<b>жирный</b>')
has('строка\\\nновая', 'строка<br>новая')
has('# Большой', '<h2>Большой</h2>')
has('* раз\n* два', '<ul><li>раз</li><li>два</li></ul>')
# шапка заметки
h = meta("title: 'Пример: ''кавычки'''\ndate: '2026-12-18'\ntags:\n  - дизайн\n  - сайт\ndraft: false")
assert h == {'title': "Пример: 'кавычки'", 'date': '2026-12-18', 'tags': ['дизайн', 'сайт'], 'draft': False}, h
assert meta('tags: [дизайн, "ИИ, агенты"]\ndraft: true') == {'tags': ['дизайн', 'ИИ, агенты'], 'draft': True}
assert meta('tags: дизайн, сайт')['tags'] == 'дизайн, сайт'
from blog import latin
assert latin(re.sub(r'^\d{4}-\d{2}-\d{2}-?', '', '2026-12-18-pro-shrifty')) == 'pro-shrifty'
assert latin('Как устроен блог') == 'kak-ustroen-blog'
print('ok')
