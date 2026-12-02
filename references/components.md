# 组件速查（全部可在 references/demo-content.html 里看到完整用法）

所有片段都写在 `<doc-body>` 里。正文栏默认宽 740px，加 `class="wide"` 后最宽 1040px。图表、表格、KPI、SCQA 这类组件用 wide，正文段落、callout 和折叠块不加。

## 1. 骨架

```html
<!-- 封面（<doc-cover>，logo 由模板自动放好） -->
<div class="eyebrow">Strategy Memo · Internal</div>
<h1>主标题前半：<br>后半<b>重点词</b></h1>
<p class="sub">一句话副标题</p>
<div class="meta">
  <span class="chip"><span class="dot"></span>v0.1 草稿</span>
  <span class="chip">2026-10-28</span>
  <span class="chip">作者 · 张三</span>
  <span class="chip warn"><span class="dot"></span>示例数据</span>   <!-- 仅当含虚构/估算数据 -->
  <span class="chip brand">仅限内部</span>
</div>

<!-- 正文开头的信息条 -->
<dl class="docmeta wide">
  <div><dt>Status</dt><dd><span class="status a">待拍板</span></dd></div>   <!-- g 绿 / a 琥珀 / r 红 / b 蓝 -->
  <div><dt>Decision by</dt><dd>11/04 周会</dd></div>
  <div><dt>Reading</dt><dd><span class="num" id="readMin">—</span> 分钟</dd></div>  <!-- 自动计算 -->
  <div><dt>Owner</dt><dd>LBAI 用增</dd></div>
</dl>

<!-- 章节：id 唯一，data-toc 是左侧目录名；编号 00/01…/A -->
<section class="ch" id="s1" data-toc="现状诊断">
  <div class="kicker"><span class="no">01</span>Diagnosis</div>
  <h2 class="action">用一整句话写出本节结论</h2>
  <p class="lede">一两句导语。</p>
  …
  <div class="so"><b>So what</b><span>本节对决策意味着什么，并引出下一节。</span></div>
</section>

<!-- 分隔带：放在 section 之间 -->
<div class="band wide"><canvas data-dots="tr" data-reach=".42" aria-hidden="true"></canvas><span>Part II · Why</span></div>
```

## 2. 执行摘要

```html
<div class="answer wide">
  <canvas data-dots="tr" data-reach=".75" aria-hidden="true"></canvas>
  <div class="tag">The Answer</div>
  <p class="big">一句话答案，关键数字用 <b>60%</b> 高亮。</p>
</div>
<div class="scqa wide">
  <div><div class="k"><span>S</span><span>现状</span></div><p>…</p></div>
  <div><div class="k"><span>C</span><span>冲突</span></div><p>…</p></div>
  <div><div class="k"><span>Q</span><span>问题</span></div><p>…</p></div>
  <div><div class="k"><span>A</span><span>答案</span></div><p>…</p></div>
</div>
<ol class="recs wide">
  <li><div><b>建议标题</b><span>一句说明</span></div><em>D7 +4.0pt</em></li>
</ol>
<div class="decide">
  <div class="hd"><svg viewBox="0 0 121.159 120.53" fill="currentColor"><use href="#ex-curious"/></svg>需要你拍板的事</div>
  <ol><li>…</li></ol>
  <div class="by"><span class="chip">决策人 A</span><span class="chip warn"><span class="dot"></span>11/04 前</span></div>
</div>
```

## 3. KPI 卡

```html
<div class="kpis wide">
  <div class="kpi focus">   <!-- focus = 本节结论指向的那张，最多一张 -->
    <div class="l">首问 → D7 回访</div>
    <div class="v num">9<small>%</small></div>
    <div class="d dn num">▼ 1.0pt WoW</div>      <!-- up 绿 / dn 红 -->
    <svg data-spark="11,10.5,10,10,9" data-color="focus"></svg>   <!-- focus | mute -->
  </div>
</div>
```

## 4. 图表（JSON 配置，自动渲染）

外层容器固定写成下面这样。`h4` 写结论句，不要只写图名；figcaption 必须写来源和口径。

```html
<figure class="chart wide">
  <div class="ct"><div><h4>结论句标题</h4><div class="unit">单位 · 口径</div></div>
    <!-- 可选图例 <div class="legend"><span><i style="background:var(--c-focus)"></i>焦点</span></div> -->
  </div>
  <svg class="c" data-chart="类型"><script type="application/json">{ …配置… }</script></svg>
  <figcaption><span>来源：…</span><span>口径：… <sup class="fn" data-fn="1">1</sup></span></figcaption>
</figure>
```

| data-chart | 配置 | 说明 |
|---|---|---|
| `funnel` | `{"rows":[["访问",100000],["注册",38000]…],"focus":3,"note":"最大流失…","prefix":"","suffix":""}` | 漏斗，自动算环节转化，focus 行标绿 |
| `hbar` | `{"rows":[["Google",18]…],"sort":"asc","focusTop":2,"prefix":"$","max":45,"ref":{"value":25,"label":"上限 $25"}}` | 横向排序条；也可以用 `"focus":[0,3]` 指定焦点行 |
| `waterfall` | `{"steps":[["现状",9,"total"],["动作A",4],["动作B",-0.5],["目标",12.5,"total"]],"unit":"%","focus":1,"note":"贡献 44%","max":20}` | 桥图，负值自动标红 |
| `line` | `{"x":["W1"…],"unit":"k","target":{"value":100,"label":"目标"},"active":"base","series":{"base":{"name":"基准","data":[…]},…},"titles":{"base":"切到该情景时 h4 的结论句"}}` | 多个系列时会自动生成情景切换标签 |
| `matrix` | `{"x":{"label":"投入","max":10},"y":{"label":"影响度","max":10},"split":[5,5],"quads":["速赢","战略投入","填充","暂缓"],"focusQuad":"tl","points":[["托付卡",4,8.5,23,"悬停补充说明"]…]}` | 2×2 气泡矩阵，quads 顺序是左上、右上、左下、右下 |

热力表与甘特图：

```html
<div class="tbl-wrap wide"><table class="t heat" data-heat><script type="application/json">
{"rowHead":"CAC ＼ D7","rows":["$15","$20"],"cols":["9%","12%"],"values":[[2.4,3.2],[1.8,2.4]],"digits":1,"mark":{"gte":3},"highlight":[1,1],"note":"● = ≥3 · 绿框 = 推荐落点"}
</script></table></div>

<div class="gantt wide" data-gantt><script type="application/json">
{"cols":[["W45","11/02"],["W46","11/09"]],"rows":[["事项","负责人",0,2,"f"]],"milestones":[[1,"上线"],[1,"评审",true]],"today":{"col":0,"label":"今天 10/28"}}
</script></div>
<!-- 行类型：f 关键路径（绿）/ "" 并行（蓝）/ g 条件触发（虚线）；止列不含 -->
```

**配色规则**：每张图只留一个绿色焦点（`--c-focus`），对比系列用蓝色（`--c-2`），其余灰掉（`--c-mute`）。红色和琥珀色只用来表示负值或越线。

## 5. 标注块（callout）

表情 symbol 和语义的对应：

| class | 表情 | 小标签 |
|---|---|---|
| `callout insight` | `#ex-excited`（viewBox 宽 126.857） | Insight |
| `callout risk` | `#ex-sad` | Risk |
| `callout risk` | `#ex-guilty` | Caution |
| `callout note` | `#ex-peaceful` | Note |
| `callout data` | `#ex-normal` | Data |

```html
<div class="callout insight">
  <svg class="ex" viewBox="0 0 126.857 120.53" fill="currentColor"><use href="#ex-excited"/></svg>
  <div><div class="h">一句话标题<small>Insight</small></div><p>正文，可以用 <mark>荧光笔</mark> 标出关键句。</p></div>
</div>
```

其余可用的表情有 `#ex-joyful`、`#ex-happy`、`#ex-tired`、`#ex-curious`、`#ex-blink`（viewBox 均为 `0 0 121.159 120.53`），以及 `#ex-surprised`（`0 0 128 121`）、`#ex-sleepy`（`0 0 122 121`）。

## 6. 折叠块、表格、议题树、方案卡、引言、脚注

```html
<details class="fold"><summary><span class="plus"></span>口径说明：…<span class="meta">4 条</span></summary>
  <div class="body"><p>…</p></div></details>

<div class="tbl-wrap wide"><table class="t sortable">   <!-- sortable：th 加 data-sort="text|num" 可点击排序 -->
  <thead><tr><th data-sort="text">项</th><th data-sort="num" class="r">数值</th><th>状态</th></tr></thead>
  <tbody><tr><td>…</td><td class="r num">23,600</td><td><span class="status g">已证实</span></td></tr>
  <tr class="rec">…推荐行高亮…</tr></tbody></table></div>
<!-- Harvey ball：<svg class="harvey"><use href="#harvey-0…4"/></svg>；负责人：<span class="owner"><i>张</i>张三</span> -->

<div class="tree wide"><ul><li><div class="node root"><button>−</button>根问题</div>
  <ul><li><div class="node hit"><button>−</button>H1 … <span class="status g st">已证实</span></div>
    <ul><li><div class="node">叶子</div></li></ul></li></ul></li></ul></div>

<div class="opts wide">
  <div class="opt"><div class="lt">OPTION A</div><div class="ttl">方案名</div><p>…</p><dl><dt>指标</dt><dd>值</dd></dl></div>
  <div class="opt rec"><span class="badge">推荐</span>…</div>
</div>

<blockquote class="voice">「用户原话」<cite>—— 来源</cite></blockquote>

正文里的脚注：<sup class="fn" data-fn="1">1</sup>，悬停显示 <li id="fn-1"> 的内容
<ol class="fnlist"><li id="fn-1">注释内容</li></ol>

<div class="foot wide"><span>左侧落款</span><span>快捷键：T 深浅色 · E 展开折叠</span></div>
```

## 7. 点阵（canvas）

点阵只放在**一个角**上（默认右上），不要做成环。`data-dots` 可选 `tr|tl|br|bl|diag`，`data-reach` 控制扩散范围，取值 0.3–1.2。只在封面、答案框和分隔带里用。
