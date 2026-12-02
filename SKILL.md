---
name: allsum-doc-theme
description: Allsum 品牌主题的管理咨询风格 HTML 文档（暗色角落点阵封面 + 会眨眼的 ring eyes logo + 浅色正文 + 图表/折叠/议题树/甘特等组件），产出单文件 HTML 并上传 VibeClub。触发词：「按照allsum主题设计」「用allsum主题」「allsum风格的文档/报告/方案/页面」「套allsum模板」。做 Allsum 相关的内部文档、方案、汇报、调研报告时使用。
---

# Allsum 文档主题

用户说「按照 allsum 主题设计」时，按本 skill 把内容做成 Allsum 主题的 HTML 文档，**上传 VibeClub 并回贴链接**。

- 视觉来源：Figma「Allsum品牌设计」品牌规范页，以及 #vi-extend-discussion 10/26 定稿的 OP2 绿色点阵 + 平面 ring eyes。
- 完整效果参考：`assets/demo.html`（用浏览器直接打开就能看），线上版是 https://v.longbridge-inc.com/p/chengyu.liang/allsum-doc-theme ，顶栏可切到「主题规范」视图。

## 文件

| 路径 | 作用 |
|---|---|
| `assets/template.html` | 主题母版（CSS + JS + 带标记的占位），**不要手改**，内容一律通过 build 注入 |
| `assets/symbols.svg.frag` | Figma 原矢量：ring、eyes、字标、12 种表情 symbol |
| `assets/figma-svg/` | Figma 原始 SVG，含完整表情与品牌图形 |
| `assets/fonts/` | Outfit、Noto Sans SC 字体和授权文件 |
| `assets/demo.html` | 完整示例成品 |
| `references/demo-content.html` | 示例的内容文件，新文档从这里复制改写 |
| `references/components.md` | **组件速查**：每个组件的 HTML 片段，以及图表 JSON 配置 |
| `scripts/build.py` | 内容文件 + 母版 → 单文件 HTML |
| `scripts/qa.cjs` | Playwright 自检：JS 报错、图表是否渲染、横向溢出，可选截图 |
| `source/` | 图表源码和 SVG symbol 生成脚本 |

## 前置依赖（第一次用时检查）

- `python3`：构建用，只用标准库。
- `node` + `playwright-core`：自检用，可选。没有的话执行 `npm i -g playwright-core && npx playwright install chromium`，也可以设环境变量 `PLAYWRIGHT_CORE=<路径>`。实在装不了就跳过第 4 步，改成用浏览器打开成品人工检查。
- **VibeClub CLI**：上传用，内网工具，需要连 VPN。
  - 先用 `command -v vibeclub || ls $HOME/.local/bin/vibeclub` 看看装没装。没装的话，到 https://vibeclub.longbridge-inc.com 按页面指引安装。
  - 第一次使用要登录：用 `run_in_background` 跑 `vibeclub auth login`，把它打印的链接和验证码交给用户，让用户在浏览器里确认。
  - 上传超时或报 SSL 错误，多半是 lbConnect VPN 的规则旧了：彻底退出 lbConnect 再重开。

## 流程

1. **定叙事**（管理咨询写法，先想清楚再动手）：
   - 答案先行：开头放 `.answer`，再接 SCQA，再给编号建议。有需要拍板的事就用 `.decide`。
   - 每个 `h2.action` 写成一句结论。读者只看标题，也应该能拿到主线。
   - 每节用 `.so` 收尾，写出 So what。
   - 每张图的 h4 写结论句，figcaption 写来源和口径。
   - 口径、方法论、反方观点、版本记录放进 `details.fold`。
   - 用户只给了零散材料时，先按这个结构组织；结构拿不准就先问。
2. **写内容文件**：放在 `~/Projects/<slug>/content.html`，复制 `references/demo-content.html` 后改写 `<doc-title>`、`<doc-desc>`、`<doc-cover>`、`<doc-body>` 四个块。组件按 `references/components.md` 选用，不要求每个都用，按内容挑合适的。
3. **构建**：
   ```bash
   python3 -I ~/.claude/skills/allsum-doc-theme/scripts/build.py ~/Projects/<slug>/content.html ~/Projects/<slug>/<slug>.html
   ```
4. **自检**：
   ```bash
   node ~/.claude/skills/allsum-doc-theme/scripts/qa.cjs ~/Projects/<slug>/<slug>.html <截图目录>
   ```
   要求无报错、图表都是 ✓、`overflowX:false`。再用 Read 抽看截图：封面、一张图表、手机首屏。
5. **上传**（vibeclub 不在 PATH 里时用 `$HOME/.local/bin/vibeclub`）：
   ```bash
   vibeclub upload ~/Projects/<slug>/<slug>.html --slug <slug>
   ```
   - 默认 `tenant_internal`，也就是公司内网。用户说「只给某某看」时用 `--access authorized_only`。
   - 同一 slug 再次上传就是更新版本。
   - 回贴完整 URL，并提醒需要 VPN。
6. 源文件留在 `~/Projects/<slug>/`，因为 scratchpad 会被清掉。

## 品牌与内容规则（硬性）

- **点阵只放在一个角上**（默认右上），越远越暗、越偏蓝（#B5F700 → #29557A）。不要做成环，参考的是 VI 延展稿里的登录页 demo V2。
- **不自绘 logo**：logo 和表情只用 symbol 引用 Figma 原矢量。不改眼睛比例，不用水晶、玻璃、外发光质感。
- 浅底上不用 #B5F700 做字色，强调文字用 `--accent-ink`（#4D6B00）。
- 每张图只留一个绿色焦点，其余灰掉。琥珀色只表示越线或当天必须处理。
- Allsum 是**泛金融 personal agent**，不是炒股工具。文案避免盯盘、个股、期权、下单这类交易向说法，用利率、汇率、净资产、现金流、旅行预算这类场景；说「不会动用你的资金」。
- 数据是虚构或估算的，必须在封面加 `chip warn「示例数据」`，并在 figcaption 注明。真实数据要写清楚来源和口径。
- 封面恒为暗色。正文默认跟随系统深浅色，用户可以按 T 切换。打印时折叠块自动展开。

## 改主题本身（仅主题维护者：承宇）

本包的母版在 `assets/template.html`。维护时保留各个内容占位符，按 README 的命令重建预览与 SVG symbol，并将变更同步回主题项目。
