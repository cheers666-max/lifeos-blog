#!/usr/bin/env python3
"""StudyMate algo-notes lessons -> Hugo posts under content/algo-notes/."""
import glob, json, os, re, sys

SRC = os.path.expanduser('~/StudyMate/.learning/subjects/algo-notes/lessons')
DST = sys.argv[1]
DATE = '2026-12-13'
SERIES = '算法与 AI 系统笔记'
PART = {'ml': '机器学习', 'dl': '深度学习', 'llm': '大模型', 'agent': 'LLM Agent',
        'mm': '多模态与具身', 'landscape': '全景导读'}

files = sorted(glob.glob(f'{SRC}/*.md'))
slug_of = {}
for f in files:
    base = os.path.basename(f)[:-3]           # 0040-llm.ch03
    slug_of[base] = base.replace('.', '-')     # 0040-llm-ch03


def front(text):
    m = re.match(r'---\n(.*?)\n---\n', text, re.S)
    fm = {}
    for line in m.group(1).splitlines():
        k, _, v = line.partition(':')
        fm[k.strip()] = v.strip().strip('"')
    return fm, text[m.end():]


def link(target):
    t = target.strip()
    if t in slug_of:
        return '{{< relref "/algo-notes/%s" >}}' % slug_of[t]
    return t


def strip_private(s):
    s = re.sub(r'[；;，,]?\s*离线副本在 `~/[^`]+`', '', s)
    return s


def convert_block(kind, args, body):
    kind = kind.strip()
    if kind == 'quiz':
        return []
    if kind in ('note', 'tip'):
        title = args.strip()
        lines = [l for l in body if not re.search(r'`~/', l)]
        lines = [strip_private(l) for l in lines]
        out = [f'> **{title}**' if title else '>', '>']
        out += [('> ' + l) if l.strip() else '>' for l in lines]
        return out + ['']
    if kind == 'practice':
        title = args.replace('|', '：', 1).strip()
        return [f'### {title}', ''] + body + ['']
    if kind == 'svg' or kind == 'code':
        meta, i = {}, 0
        while i < len(body) and re.match(r'^(alt|caption):', body[i]):
            k, _, v = body[i].partition(':'); meta[k] = v.strip(); i += 1
        rest = body[i:]
        while rest and not rest[0].strip():
            rest = rest[1:]
        while rest and not rest[-1].strip():
            rest = rest[:-1]
        cap = meta.get('caption', '')
        if kind == 'svg':
            svg = '\n'.join(l for l in rest if l.strip())
            return ['<figure class="algo-svg" style="margin:1.5em 0;text-align:center">', svg,
                    f'<figcaption>{cap}</figcaption>' if cap else '', '</figure>', '']
        lang = args.strip()
        return ([f'*{cap}*', ''] if cap else []) + [f'```{lang}'] + rest + ['```', '']
    if kind == 'resources':
        out = ['### 延伸资源', '']
        for l in body:
            if '~/' in l or not l.strip():
                continue
            out.append(l.replace(' | ', '：', 1))
        return out + ['']
    if kind == 'related':
        out = ['### 相关课', '']
        for l in body:
            out.append(re.sub(r'\]\(([^)]+)\)', lambda m: '](' + link(m.group(1)) + ')', l))
        return out + ['']
    raise SystemExit(f'unknown directive {kind}')


def convert_body(body):
    out, lines, i, fence = [], body.split('\n'), 0, None
    while i < len(lines):
        l = lines[i]
        fm = re.match(r'^(`{3,}|~{3,})', l)
        if fence:
            out.append(l)
            if fm and l.startswith(fence) and l.strip() == fence:
                fence = None
            i += 1; continue
        if fm:
            fence = fm.group(1); out.append(l); i += 1; continue
        m = re.match(r'^::: *([a-z]+)\s*(.*)$', l)
        if m:
            kind, args = m.group(1), m.group(2)
            j, blk, inner_fence = i + 1, [], None
            while j < len(lines):
                lj = lines[j]
                fm2 = re.match(r'^(`{3,}|~{3,})', lj)
                if inner_fence:
                    if fm2 and lj.strip() == inner_fence:
                        inner_fence = None
                elif fm2:
                    inner_fence = fm2.group(1)
                elif lj.strip() == ':::':
                    break
                blk.append(lj); j += 1
            out += convert_block(kind, args, blk)
            i = j + 1; continue
        if '~/' in l and re.search(r'`~/', l):
            l = strip_private(l)
            if re.search(r'`~/', l):
                i += 1; continue
        l = re.sub(r'\]\((\d{4}-[a-z]+\.[a-z0-9.\-]+)\)', lambda m: '](' + link(m.group(1)) + ')', l)
        l = l.replace('\\$', '<span>&#36;</span>')
        out.append(l)
        i += 1
    return fix_math('\n'.join(out))


MATH = re.compile(r'\$\$[\s\S]+?\$\$|\$(?:\\\$|[^$\n])+?\$')


def fix_math(text):
    # 公式里的 < > 会被浏览器当成 HTML 标签吞掉，换成 \lt \gt（代码块不动）
    parts = re.split(r'(^```[^\n]*\n[\s\S]*?^```[ \t]*$)', text, flags=re.M)
    for i in range(0, len(parts), 2):
        parts[i] = MATH.sub(lambda m: m.group(0).replace('<', r'\lt ').replace('>', r'\gt '), parts[i])
    return ''.join(parts)


os.makedirs(DST, exist_ok=True)
index = {}
for f in files:
    base = os.path.basename(f)[:-3]
    num = int(base[:4])
    part = base[5:].split('.')[0]
    fm, body = front(open(f).read())
    title = fm['title']
    desc = fm.get('goal', '')
    head = {
        'title': title, 'date': DATE, 'draft': False,
        'description': desc, 'summary': desc,
        'tags': [PART[part]], 'series': [SERIES], 'series_order': num,
        'weight': num, 'math': True, 'ShowToc': True, 'TocOpen': False,
    }
    y = '---\n' + '\n'.join(f'{k}: {json.dumps(v, ensure_ascii=False)}' for k, v in head.items()) + '\n---\n\n'
    open(f'{DST}/{slug_of[base]}.md', 'w').write(y + convert_body(body).strip() + '\n')
    index.setdefault(part, []).append((num, slug_of[base], title))

order = ['ml', 'dl', 'llm', 'agent', 'mm', 'landscape']
idx = ['---', f'title: "{SERIES}"',
       'description: "109 课夜谈体课程：机器学习 → 深度学习 → 大模型 → LLM Agent → 多模态与具身，少年问、导师答，每个公式都代数字算一遍。"',
       'math: false', '---', '',
       '整套笔记沿着「机器学习 → 深度学习 → 大模型 → LLM Agent → 多模态与具身」这条线，一共 109 课。'
       '大多数课写成几夜长谈：少年提问，导师先给画面、再上公式、再代数字；审核官只在有真实争议时出场。'
       '每课末尾保留代码实操、常见坑、练习题和必读论文。', '']
for p in order:
    idx += [f'## {PART[p]}', '']
    for num, slug, title in index[p]:
        idx.append(f'{num}. [{title}]({{{{< relref "/algo-notes/{slug}" >}}}})')
    idx.append('')
open(f'{DST}/_index.md', 'w').write('\n'.join(idx))
print('wrote', len(files), 'posts')
