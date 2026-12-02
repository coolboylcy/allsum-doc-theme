#!/usr/bin/env python3
"""把一份内容片段（content.html）套进 Allsum 文档主题，产出可直接上传 VibeClub 的单文件 HTML。

用法：
    python3 -I build.py content.html out.html [--keep-spec] [--local-fonts]

content.html 的格式（三个块，顺序随意）：
    <doc-title>页面标题（浏览器标签 + 顶栏）</doc-title>
    <doc-desc>一句话描述（可选）</doc-desc>
    <doc-cover> …封面里 logo 下方的内容：eyebrow / h1 / .sub / .meta… </doc-cover>
    <doc-body>  …正文：.docmeta + 若干 <section class="ch" id=… data-toc=…> … </doc-body>

--keep-spec 会保留「主题规范」视图和顶栏的视图切换（一般文档不需要）。
--local-fonts 会引用包内字体。离线使用时，保持输出文件和字体目录的相对位置。
"""
from os.path import relpath
import re
import sys
from pathlib import Path
from urllib.parse import quote

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parent / "assets"


def block(src: str, tag: str, required: bool = True) -> str:
    m = re.search(rf"<{tag}>(.*?)</{tag}>", src, re.S)
    if not m:
        if required:
            sys.exit(f"content 缺少 <{tag}> 块")
        return ""
    return m.group(1).strip()


def swap(tpl: str, tag: str, new: str) -> str:
    a, b = f"<!--{tag}-START-->", f"<!--{tag}-END-->"
    i, j = tpl.index(a), tpl.index(b)
    return tpl[:i] + new + tpl[j + len(b):]


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    keep_spec = "--keep-spec" in sys.argv
    if len(args) != 2:
        sys.exit(__doc__)
    src = Path(args[0]).read_text(encoding="utf-8")
    output = Path(args[1])
    tpl = (ASSETS / "template.html").read_text(encoding="utf-8")
    sym = (ASSETS / "symbols.svg.frag").read_text(encoding="utf-8")

    title = block(src, "doc-title")
    desc = block(src, "doc-desc", required=False) or title
    plain = re.sub(r"<[^>]+>", "", title)

    tpl = re.sub(r"<!--TITLE-->.*?<!--/TITLE-->", plain, tpl, flags=re.S)
    tpl = re.sub(r"<!--TOPTITLE-->.*?<!--/TOPTITLE-->", plain, tpl, flags=re.S)
    tpl = re.sub(r'<meta name="description" content="[^"]*">',
                 f'<meta name="description" content="{re.sub(chr(34), "", desc)}">', tpl)
    tpl = swap(tpl, "COVER", "    " + block(src, "doc-cover") + "\n")
    tpl = swap(tpl, "DOC", "\n" + block(src, "doc-body") + "\n")
    if not keep_spec:
        tpl = swap(tpl, "SPEC", "")
        tpl = swap(tpl, "SEG", "")
    else:
        tpl = tpl.replace("<!--SPEC-START-->", "").replace("<!--SPEC-END-->", "")
        tpl = tpl.replace("<!--SEG-START-->", "").replace("<!--SEG-END-->", "")
    tpl = tpl.replace("<!--SYMBOLS-->", sym)
    if "--local-fonts" in sys.argv:
        font_dir = quote(relpath(ASSETS / "fonts", output.resolve().parent))
        css = f'''<style>
@font-face {{ font-family: "Outfit"; src: url("{font_dir}/Outfit-wght.ttf") format("truetype"); font-weight: 100 900; font-display: swap; }}
@font-face {{ font-family: "Noto Sans SC"; src: url("{font_dir}/NotoSansSC-wght.ttf") format("truetype"); font-weight: 100 900; font-display: swap; }}
</style>'''
        tpl = swap(tpl, "FONTS", css)

    # 内容里若有内联 JSON 图表配置，确认能被解析
    import json
    for m in re.finditer(r'<script type="application/json">(.*?)</script>', block(src, "doc-body"), re.S):
        try:
            json.loads(m.group(1))
        except Exception as e:  # noqa: BLE001
            sys.exit(f"图表 JSON 配置解析失败：{e}\n{m.group(1)[:200]}")

    output.write_text(tpl, encoding="utf-8")
    print(f"OK → {args[1]}  ({len(tpl)//1024} KB)")


if __name__ == "__main__":
    main()
