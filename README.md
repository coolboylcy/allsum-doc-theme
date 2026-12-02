# Allsum 文档主题 · Claude Code Skill

在 Claude Code 里说「**按照 allsum 主题设计**」，就会生成 Allsum 品牌风格的管理咨询文档（HTML），并上传到 VibeClub 内网。

## 安装

```bash
unzip allsum-doc-theme.zip -d ~/.claude/skills/
# 确认路径是 ~/.claude/skills/allsum-doc-theme/SKILL.md
```

装好后新开一个 Claude Code 会话即可生效。

## 预览

解压后用浏览器打开 `assets/demo.html`。顶栏可切换「示例文档 / 主题规范」，按 T 切换深浅色。预览直接使用包内字体，支持离线打开。

## 设计素材

- `assets/template.html` 包含色板、渐变、单角点阵、排版、深浅色和打印样式，以及交互组件。组件用法见 `references/components.md`。
- `assets/figma-svg/` 收录 [Allsum 品牌规范](https://www.figma.com/design/9U988aNGY56SE5iUwQNnRx/Allsum?node-id=241-2)的原始 SVG。`assets/symbols.svg.frag` 包含环形标志、眼睛、字标和 12 款表情。可打开 `source/sheet.html` 或 `source/sheet.png` 快速查看表情。
- `assets/fonts/` 包含 [Outfit](https://github.com/google/fonts/tree/main/ofl/outfit) 和 [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) 的完整变量字体（WOFF2）和 SIL OFL 授权文件。
- `source/charts.js` 是图表的独立源码。正式母版已内联图表脚本。

## 重建

在解压后的 `allsum-doc-theme/` 目录运行：

```bash
python3 -I source/mksym.py assets/figma-svg > assets/symbols.svg.frag
python3 -I scripts/build.py references/demo-content.html assets/demo.html --keep-spec --local-fonts
python3 -I scripts/build.py references/demo-content.html report.html
```

最后一条会生成可独立分享的报告 HTML，沿用 Google Fonts 在线加载。要离线查看生成的报告，可加 `--local-fonts` 并保持报告与包内字体的相对位置。

## 依赖

- python3（构建）
- node + playwright-core（自检，可选）
- VibeClub CLI（上传，需要 VPN；第一次使用时运行 `vibeclub auth login`）

## 用法示例

> 按照 allsum 主题设计：把这份调研结论做成一份汇报文档，slug 叫 allsum-xxx-report

内部资产，请勿外传。主题问题找承宇。
