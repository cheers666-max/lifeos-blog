#!/usr/bin/env python3
"""把 Notion 导出的 markdown 正文转成 Hugo 能直接用的格式。

只做机械转换，不改写内容：
  - Notion 行内公式 $`x`$        → $x$
  - HTML <table> 块              → Markdown 表格
  - ```plain text                → ```text
  - <br> / <br><br>              → 换行 / 空行
  - 抽出所有外链图片，输出下载清单（图不能留在别人的图床上）

用法:
    python3 notion2hugo.py raw.md out.md          # 转换
    python3 notion2hugo.py raw.md out.md --images # 另外打印图片清单
"""
import re
import sys
from html.parser import HTMLParser


class TableParser(HTMLParser):
    """把一个 <table> 解析成行列二维表。"""

    def __init__(self):
        super().__init__()
        self.rows, self.cell, self.row = [], None, []
        self.has_header = False

    def handle_starttag(self, tag, attrs):
        if tag == "table":
            self.has_header = dict(attrs).get("header-row") == "true"
        elif tag == "tr":
            self.row = []
        elif tag in ("td", "th"):
            self.cell = []

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.cell is not None:
            self.row.append("".join(self.cell).strip())
            self.cell = None
        elif tag == "tr":
            self.rows.append(self.row)
            self.row = []

    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)

    def handle_startendtag(self, tag, attrs):
        if tag == "br" and self.cell is not None:
            self.cell.append(" ")


def convert_tables(text: str) -> str:
    def render(match):
        parser = TableParser()
        parser.feed(match.group(0))
        rows = [r for r in parser.rows if r]
        if not rows:
            return match.group(0)
        width = max(len(r) for r in rows)
        rows = [r + [""] * (width - len(r)) for r in rows]
        # Notion 的表格第一行即表头；没有表头时补一行空的，Markdown 才立得住
        head, body = (rows[0], rows[1:]) if parser.has_header else ([""] * width, rows)
        out = ["| " + " | ".join(head) + " |",
               "|" + "---|" * width]
        out += ["| " + " | ".join(r) + " |" for r in body]
        # 前后留空行：goldmark 要求表格是独立的块，紧贴正文会被当成普通段落
        return "\n\n" + "\n".join(out) + "\n"

    return re.sub(r"<table[^>]*>.*?</table>", render, text, flags=re.S)


def convert(text: str) -> str:
    # 行内公式：Notion 用反引号把 TeX 包在 $...$ 里，KaTeX 不认
    text = re.sub(r"\$`(.+?)`\$", r"$\1$", text, flags=re.S)
    text = convert_tables(text)
    text = re.sub(r"```plain text\b", "```text", text)
    text = re.sub(r"(?:<br\s*/?>){2,}", "\n\n", text)
    text = re.sub(r"<br\s*/?>", "\n", text)
    # Notion 偶尔会把表格里的竖线转义成 \|，Markdown 表格外不需要
    text = text.replace(r"\|", "|")
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip() + "\n"


def images(text: str):
    return re.findall(r"!\[[^\]]*\]\((https?://[^)\s]+)", text)


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    raw = open(sys.argv[1], encoding="utf-8").read()
    out = convert(raw)
    open(sys.argv[2], "w", encoding="utf-8").write(out)
    urls = images(raw)
    print(f"已写出 {sys.argv[2]}（{len(out)} 字符），外链图片 {len(urls)} 张")
    if "--images" in sys.argv:
        for i, u in enumerate(urls, 1):
            print(f"{i:02d}\t{u}")


if __name__ == "__main__":
    main()
