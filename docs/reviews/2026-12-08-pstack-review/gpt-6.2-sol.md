# LifeOS 博客只读评审

## 一、一句话结论

- **A｜文章：** 硬币开场和三夜算例值得保留，先补上缺失的「全景」短代码，再把等感受金额、账面回本和分段记分明确分开，才能让三夜讲成同一个故事。
- **B｜网站：** 首页不缺入口，缺的是读完之后的一步；以「主题找文、系列续读、标签查词」收敛导航，先在原 URL 上补齐阅读顺序，再降级重复入口。

评审依据：本地源码、内容及 front matter 静态盘点；用 Python 正态分布公式独立复算，再运行仓库 JS 的计算表达式交叉校验，并查核三篇论文原文。快照的 `themes/PaperMod/` 为空（`.gitmodules:1–3`，正式 CI 在 `.github/workflows/hugo.yml:26,32–47` 拉取子模块并构建），本次未生成站点，未把推断的页面行为当成浏览器实测。B 中路径简称均相对于 `/lifeos-blog/`。

## 二、评审 A｜财经夜谈 #01

### 问题清单

| 优先级 | 问题与建议 | 证据 |
|---|---|---|
| **P0** | **先解除渲染阻断。** 两次调用「全景」，但仓库没有对应的 `layouts/shortcodes/全景.html`，只有脚本与样式；这是缺 shortcode 的构建问题，不是图表降级的问题。补模板，让图注和数据留在服务端 HTML，再用 JS 增强；若抢发，先拿掉两段 shortcode 包装，保留静态结论和数据。 | `content/posts/caijing-01-loss-aversion/index.md:87–89,158–160`；`layouts/_partials/extend_post_content.html:18–24`；`assets/js/yetan.js:140–234`；`assets/css/extended/yetan.css:230–264` |
| **P0** | **把 251 元写成模型结果，而非个人下注门槛。** 保留「公平，但我不赌」这句，补明公平指等概率；251 是相对起点的等感受金额，只有在赢输等权的简化设定下才是模型里的硬币平衡点。225 与 251 分别对应线性与幂函数两个设定，不是群体区间；删除无出处的个人系数 1.5／3，或明确只是滑块试值。同步改描述、揭晓和自测。 | `content/posts/caijing-01-loss-aversion/index.md:5,31–81,185–188` |
| **P0** | **第三夜的负号不是亏了钱。** 统一称「模型感受分」，有意把它和实际盈亏分开；定义平均赚项、平均亏项为**所有期间**上的平均，包括另一边记零的期间。标出固定本金、不复利、非重叠区间、逐段记分相加与正态近似的假设；默认数写明 λ=2.25，中间值取整不传入下一步。把「看了就会低点卖」和股权溢价的因果断言收成模型说明，季度查看指令改为纸上观察练习。 | `content/posts/caijing-01-loss-aversion/index.md:17–24,135–181,192–193` |
| **P1** | **把三夜串成因果递进，不把三笔账混算。** 因为同样金额的赚和亏，在模型里分量不同；所以先问账面回补是否也不对称——等额能回本，等比例受分母限制；但是即使最终账面结果一样，若把同一段涨跌拆开逐段打分，模型也会给出不同结论。第一句可用硬币替代重复标题的提问，保留「导师没去碰那枚硬币」；第二夜结尾必须提出「同一个年末结果，分几次结账会怎样」。 | `content/posts/caijing-01-loss-aversion/index.md:27–46,94–101,125–140,163–170` |
| **P1** | **先猜：保留在第一夜公式前，给跳过路径。** 文章描述先给答案，四个选项又全不超过 251（250 靠容差算中）；换成 120／225／250／300，声明猜的是模型结果、不是性格测试，揭秘后直接解释 225 与 251 的差别。JS 启用后把原生「看答案」藏起来；增加「直接看答案」。体例承诺的「有多确定」在模板缺节点，与其加一步，先将其降为可选，文档按实际实现描述。 | `content/posts/caijing-01-loss-aversion/index.md:5,46–72`；`layouts/shortcodes/先猜.html:8–22`；`assets/js/yetan.js:17–50`；`assets/css/extended/yetan.css:139–151`；`docs/brand/yetan-style.md:118–130` |
| **P1** | **第一夜可调／全景：顺序对，信息量可减。** 在手算后保留 λ 可调；把 α 调节和 λ 曲线收进「再试两个参数」，图注至少写「固定 α=0.88，λ 从 1 到 4，对应 100 到 483 元」。第三夜只沿用 λ，不沿用 α；在第三夜就近注明并给重置或返链，静态算例与实时结果分别标注。 | `content/posts/caijing-01-loss-aversion/index.md:74–92,153–160`；`assets/js/yetan.js:59–104,158–168,217–231` |
| **P1** | **先画：保留在第二夜推导前，别先报答案或强制手画。** 现有摘要与二级标题已经说出 50% → 100%，且 JS 要求在 17 个横向采样位填至少 11 个才揭晓，补点还可能被当成读者在 50% 处亲手画的值。先把横轴和纵轴分别写成「跌幅」「回本所需涨幅」，加键盘可达的「直接看真实曲线」，只比较实际填过的点；公式和四个例子始终可读。 | `content/posts/caijing-01-loss-aversion/index.md:6,94,108–123`；`layouts/shortcodes/先画.html:5–13`；`assets/js/yetan.js:243–249,271–297`；`assets/css/extended/yetan.css:203–223` |
| **P1** | **第三夜可调／全景：四柱最值得保留。** 它把四种频率和零线同时摆出来，位置应留在日／年手算后。静态列出日、周、月、年四值；实时图保留正负号和读屏摘要。滑块与柱子功能重复，但滑块现有原生键盘路径；等柱子实际通过键盘与读屏验收后再决定去重。 | `content/posts/caijing-01-loss-aversion/index.md:143–161`；`layouts/shortcodes/可调.html:8–16`；`assets/js/yetan.js:125–135,152–157,200–231` |
| **P2** | **夜末三问留在预告前，考区别而不是背数字。** 首题问「为什么不是 225」，末题问「为什么相同的年末余额会有不同感受分」，补「在本文模型与默认参数下」；兼顾语气，删掉「大多数人会犯的错」「你已经很清楚自己有多怕亏了」等替读者下判断的话。 | `content/posts/caijing-01-loss-aversion/index.md:46–49,185–197`；`layouts/shortcodes/自测.html:1–5`；`assets/js/yetan.js:300–324` |
| **P2** | **把体例规范变成可验收项。** 将「真实数字」改成「有来源，或明确标为假设，且给单位的可复算数字」；每夜加一句交接问题，公式首次给口语解释，交互用默认／禁用 JS／仅键盘三种路径检查。「少年说错」改为「说出一个可检验的直觉」；Muller 的实验支持显式拆误解，未单独证明对话体适用于所有博客。模板中空的「先猜」改成可选示例；四书系口径与「可跨主题／默认映射」也应一致。 | `docs/brand/yetan-style.md:8,21–30,48–53,66,78,198–209`；`archetypes/yetan.md:31–42`；[Muller 等的物理教学实验](https://doi.org/10.1111/j.1365-2729.2007.00248.x) |

**不操作是否看得懂？** 补齐 shortcode 后，只滚动就能从三个「算给你看」读完主线；现状仍缺两张图的数据版，而且 JS 开启时「先猜」「先画」盖住组件的直接揭晓。禁用 JS 时，「先猜」原生折叠、可调默认值、「先画」答案文字与自测原生折叠都有退路，但显式 `display:flex` 可能覆盖 `hidden`，KaTeX 也只在客户端工作。建议在 `assets/css/extended/yetan.css:139–151,203–228` 给两组隐藏控件显式样式，在 `layouts/shortcodes/先猜.html:17–22`、`layouts/shortcodes/先画.html:7–13` 留直接揭晓，在正文 `content/posts/caijing-01-loss-aversion/index.md:66–72,116–123,143–161` 保留不读 TeX 也懂的数值句；用键盘、移动端和关 JS 分别走一遍（渲染依赖见 `hugo.yaml:191–203`、`layouts/partials/extend_head.html:44–57`）。

### 数字与引用复核

- **第一夜（正文 54–85 行，calc 17–18 行）：** `100^0.88 = 57.543994`；亏损价值为 `−129.473986`；`G = 100 × 2.25^(1/0.88) = 251.308632` 元；线性取 α=1 得 225 元。文中 57.54、−129.5、指数 4.053／5.527、约 251 均可由未舍入数得到；严格说是 2.25 倍的**等额损益价值绝对值之比**，不是盈亏金额之比。1979 原文第 279 页谈相对参照点的损失更重；1992 原文第 309–312 页给幂函数和 25 位受试者估计中位数（收益、损失两侧指数各 0.88，λ=2.25），并分别估计正、负概率权重。表 6 第 3 题的 50/50 混合赌局中，亏 100 的实测配对中位数为 202 美元；251 是本文等权代入，别写成论文实测值。[Kahneman & Tversky 1979](https://faculty.econ.ucdavis.edu/faculty/nehring/teaching/econ106/readings/kahneman-tversky-prospect-theory.pdf#page=17)；[Tversky & Kahneman 1992，原文第 311–312 页](https://psych.fullerton.edu/mbirnbaum/teaching/psych466/articles/Tversky_Kahneman_JRU_92.pdf#page=15)
- **第二夜（正文 116–126 行）：** 跌幅 `L` 的范围是 `0 ≤ L < 1`，从剩下的 `1−L` 涨回 1，涨幅为 `L/(1−L)`。跌 10%、30%、50%、80% 分别需要涨约 11.11%、42.86%、100%、400%；四组正确。「回撤」第一次出现时可写「这里指相对原先水平跌了多少」。这推导只说明算术分母与曲线，不推出投资者如何在回撤、风险和回报间取舍。
- **第三夜（正文 17–24、136–179 行；`assets/js/yetan.js:54–57`）：** `k` 为一年内计分次数；用简单收益 `R ~ N(μ, σ²)`，其中 `μ=0.08/k`、`σ=0.16/√k`，即假设等长时期的波动按平方根缩放（如独立增量近似）；`z=μ/σ`。`Φ` 是标准正态累计概率，`φ` 是密度；`E[max(R,0)] = μΦ(z)+σφ(z)`，`E[max(−R,0)] = E[max(R,0)]−μ`。乘固定本金 ¥10,000 得下表「赚项／亏项」，再用 `k × (赚项−λ×亏项)` 得全年分。实际正文应先给「没赚就记 0，没亏也记 0」再给符号。日均约 0.032%、日波动约 1.01%、日／年下跌概率 48.7%／30.9%、月分 −1,493 都对；`−45.1×252` 实际是 −11,365.2，应用未舍入的 `−45.128202…×252`。年例同样用未舍入数，得到 +404.4069。
- **原论文和本文演示不是一回事（正文 136–140、168–170、203–205 行）：** [Benartzi & Thaler 1995，原文第 82–83 页](https://www.gedragseconomie.nl/s/Benartzi-1995-Myopic-loss-aversion-and-the-equity-premium-puzzle.pdf#page=11) 用历史数据模拟：所用前景理论参数下，股票与债券的吸引力在约 1 年的评估窗附近相当（名义约 13 个月，实际约 10–11 个月）。这说明当年的股权溢价量级**与模型相容**，不表示实测投资者一年看一次、频繁查看必然引发卖出或论文验证了本文的具体数字；论文也明确给了变更模型后的敏感性结果。

| 默认 λ=2.25 | 次数 | 每段下跌概率 | 赚项／亏项（每段，元；展示值） | 全年感受分（展示值） |
|---|---:|---:|---:|---:|
| 每交易日 | 252 | 48.74% | 41.8168／38.6422 | −11,372 |
| 每周 | 52 | 47.24% | 96.4223／81.0377 | −4,467 |
| 每月 | 12 | 44.26% | 219.5130／152.8463 | −1,493 |
| 每年 | 1 | 30.85% | 1,116.4745／316.4745 | +404 |

日／年异号也不是模型恒等式：λ=1 时四档都为 +800 分，λ=4 时连年度档也约 −149 分。正负同时由下跌概率和每段赚亏金额决定，单说「更像五五开」不足以推出负分。与正文联动的范围见 `content/posts/caijing-01-loss-aversion/index.md:17–24,84–91,153–179`。

### 可直接替换的改写（按价值排序，8 条）

下表行号均指 `content/posts/caijing-01-loss-aversion/index.md`。

| # | 原文／位置 | 改后 |
|---|---|---|
| 1 | 138–147：「一次查看的感受值……」「平均赚 ≈ 41.8 元，平均亏 ≈ 38.6 元」及日乘式 | 「假设一年平均涨 8%、波动 16%，本金固定按 10,000 元算。每次只给上次查看以来那一段记分；不滚入上一段盈亏，也不复利。没赚的日子，赚项记 0；没亏的日子，亏项记 0；分别在所有日子里求平均。用默认 λ=2.25 算，日均赚项约 41.8168 元、亏项约 38.6422 元，等于每交易日 −45.1282 感受分，乘 252 得约 −11,372 分。那是模型里的分数，不是账户亏损。」 |
| 2 | 54–59：「1992 年他们用实验把它量化了……」 | 「先拿抛硬币前的余额当起点。相对这个起点，模型把等额亏损记得比盈利重，这叫损失厌恶。1992 年的一项实验估出两个样本中位数：同样的金额，亏损一侧的感受绝对值是收益的 2.25 倍（λ=2.25）；金额越大，再加 1 元带来的感觉越淡（α=0.88）。我们先让正反两面的决策权重相同，只算这两种感受何时打平。」 |
| 3 | 97–101：「可这只是心里不舒服……」「账面上也平不了」 | 「少年：心里是一笔账，账户是另一笔。1000 块跌一半，再涨一半，不就回去了吗？ 导师：少 500 块，再补 500 块，账面当然能回去。但从 500 块涨一半只多 250，最后是 750。刚才两边比较的是金额，现在比的是百分比；两次的分母已经不一样了。」 |
| 4 | 125–136：「所以『亏不起』……」「那我拿一只长期会涨的东西……」 | 「导师：刚才我们只比较跌前和回本两个时点。再换个问法：同一条价格曲线，年初和年末都一样，沿途的波动要不要一段段记进心里的账？ 少年：最后余额一样，拆几次记分应该都一样吧？ 导师：现金账当然一样。感受账不一定：小亏单独结算，会先被乘上损失权重；和别的涨跌合在一段里，可能先被抵掉。我们用同一个假想资产算一遍。」 |
| 5 | 168–170：「最常见的就是在低点卖掉」「市场……在补偿……」 | 「默认 λ=2.25 时，每月记一次也得到约 −1,493 分。缩短窗口会让这个例子的涨跌概率更接近一半，但还有一点：亏掉多少也重要，亏项乘了更大的权重。贝纳茨和塞勒用历史收益做模拟；在他们的假设下，约一年评估一次时，历史股权溢价的量级与模型相容。这是一种解释，不是对查看或卖出行为的预测。」 |
| 6 | 27、46–49：「今晚只问……」「大多数人会犯的错……实际要……」 | 开头：「硬币落地：反面你给我 100 块。正面要给你多少，你才愿意玩？」先猜前：「120，有道理：赢面没变，只是奖金加了。先猜这组模型参数会把等感受的奖金算到多少。」揭晓：「你选了 {guess}{unit}，这组参数算出约 {answer}{unit}。下一步看为什么只乘 2.25 还不一样。」（用于先猜反馈，选项用 120／225／250／300。） |
| 7 | 79–81：「实际用时记个区间就行……」 | 「225 和 251 来自两种假设。把感受当直线，算出 225；允许每多赚 1 块的感觉变淡，就算到约 251。它们不是你个人的标准。想看看假设能改变多少，可以试着调下面两个数；第三夜只沿用 λ。」 |
| 8 | 176–181：「一次查看的感受……把 App 从手机首页挪走」 | 「全年感受分 = 计分次数 ×（每段平均赚项 − λ × 每段平均亏项）。在这个例子里，默认 λ=2.25、一天记一次，全年约 −11,372 分。想验证区别，可以在纸上拿同一条虚拟价格路径，分别用日、月、年为单位记账：先对照年末余额，再对照模型分。」 |

## 三、评审 B｜网站结构

### 现状地图

| 入口 | 当前入口与状态 | 仓库证据 |
|---|---|---|
| `/` 首页 | 品牌／关于、六个主题、最新长文、文章数、项目、四书系预览、其余文章；有了心流才显示近期心流。长文列表从第二篇开始，最新卡已经覆盖第一篇。 | `layouts/index.html:3–43,46–96,104–134` |
| `/topic/`、六个主题页 | 顶栏和首页直达。主题目录按权重；详情倒序列长文，有待写清单、相关推荐和其他主题跳转；空主题仍有卡。它回答「我想看什么」。 | `hugo.yaml:25–30,169–174`；`content/topic/_index.md:1–4`、`content/topic/{ai,growth,finance,eng,product,health}/_index.md`；`layouts/topic/taxonomy.html:2–10`、`layouts/topic/term.html:2–46`；`layouts/_partials/topic-card.html:2–13` |
| `/posts/`、`/archives/` | 前者是顶栏长文流，后者页脚及首页文章数直达、用归档视图回找；同一长文集合可有两种视图，首页文章数和归档容易被误认成第三个「文章」入口。 | `hugo.yaml:31–34,65–68`；`content/posts/_index.md:1–4`、`content/archives.md:1–6`；`layouts/index.html:70–72,123–134`；`layouts/_partials/footer.html:4–9` |
| `/series/`、书系 | 「系列」在顶栏及关于页。目录卡算了首篇，只把卡链到 term；仓库没有 `layouts/series/term.html`。书系没有独立总目录：在首页以 `book` 筛选，再要求存在配置好的 `series` term 才链接；目前算法、财经有内容且具备链接条件，自律、读书只有预告。 | `hugo.yaml:35–38,114–129`；`content/series/_index.md:1–4`；`content/about/index.md:23–25`；`layouts/series/taxonomy.html:8–26`；`layouts/index.html:77–96` |
| `/tags/`、`/categories/` | 标签在页脚和文章底部，有查词价值；分类仍生成 taxonomy，但所查导航、页面和模板中未找到明确入链，是兼容索引而非读者入口。 | `hugo.yaml:169–174`；`content/tags/_index.md:1–4`、`content/categories/_index.md:1–3`；`layouts/_partials/footer.html:4–9`；`layouts/_default/single.html:59–65` |
| `/start/`、`/explore/` | 「开始读」弱连接，不是零入链：明确入口是 LifeOS 项目页；首页主按钮走关于。「探索」在页脚，其六领域是门户组织法，并非六主题：工程横跨 AI／工程，学习重复 Learning OS 阅读线，人生系统／生活实验共用同一文章，项目目录又单列。数字生活有独立的资源归档与实操价值。 | `content/start/index.md:10–24`；`content/projects/lifeos/index.md:25–27`；`layouts/index.html:15–20`、`layouts/_partials/footer.html:4–9`；`content/explore/_index.md:1–5`；`data/lifeos.json:2–68`；`layouts/_default/explore.html:1`、`layouts/partials/lifeos-domains.html:1`、`layouts/_default/digital.html:6–23` |
| `/guides/`、`/guides/digital-life/` | 根目录近似孤岛，未找到直接入口；手册本身有「开始读」、数字生活与任务中心入链，适合按任务出现，无需上顶栏。 | `content/guides/_index.md:1–3`、`content/guides/digital-life/index.md:10–30`；`content/start/index.md:18–20`；`layouts/_default/digital.html:6,20–23`；`content/projects/task-center/index.md:25–29` |
| `/flows/`、`/links/` | 心流无正文子页，菜单注释、首页条件隐藏，但关于页有入口；公开空态暴露建文命令。推荐有页脚／关于入链，由数据驱动，站内长评是辅助而非另一文章目录。 | `content/flows/_index.md:1–4`；`hugo.yaml:43–46,165–167`；`layouts/index.html:104–120`、`layouts/flows/list.html:8–15`、`layouts/flows/single.html:13–20`；`content/about/index.md:23–25`；`content/links/_index.md:1–6`、`layouts/links/list.html:8–45` |
| `/projects/`、`/about/`、`/search/` | 项目、关于、搜索均有顶栏入口。项目主列表读 `data/projects.yaml`，列仓库／演示／关联长文，却不遍历本地项目子页；三个本地项目说明反而在「探索 → 项目与作品」聚齐。关于是作者和站点导览；搜索是快捷查词，不必代替阅读路线。 | `hugo.yaml:39–63,145–153`；`content/projects/_index.md:1–4`；`layouts/projects/list.html:8–40`；`content/explore/projects/index.md:10–16`；`content/about/index.md:11–33`、`content/search/index.md:1–7` |

**文章元数据盘点。** `content/posts/` 有 23 篇（不计栏目索引），按评审日 12 月 8 日日期已进入构建窗口计，标为可发的有 22 篇；排除 `content/posts/dialogue-writing-as-skill/index.md:2–13` 的草稿。主题：AI 12、成长 6、财经 1、工程 1、产品 0、健康 0；另有两篇无主题的旧编辑内容（`content/posts/hello-world.md:1–11`、`content/posts/inspiring-blogs/index.md:1–11`）。四书系实际为算法 5、财经 1、自律 0、读书 0。六个有内容的 `series` 共 19 篇：算法 5、Learning OS 5、偏好优化 4、Harness 3、财经 1、工程笔记 1。21 篇带 categories，其中 19 篇同属「技术」；81 个原始标签中 60 个只出现一次（未合并同义词）。因此保留主题、阅读顺序、词条三个用途；`book` 保留为书系标识、颜色与篇号元数据，而不再发展成第四套找文入口；`categories` 停止新增、兼容旧链接。

### 问题：从首页到读下一篇，要点几次？

- **财经 #01：** 按快照中日期，它作为最新长文从首页 **1 点击**；作为常态入口，首页书架 → 财经系列 → 正文，或首页财经主题卡 → 财经主题 → 正文，均 **2 点击**；经顶栏「主题」或「系列」总目录再进对应子页，是 **3 点击**。读完正文无需点交互；但当前 #02 不在仓库，尾部只是文字预告，没有下一篇可点。不是「再点 1 次」，而是此处暂时无同书系下一篇。证据：`layouts/index.html:3–6,32–58,77–92`；`layouts/topic/term.html:13–17`；`content/posts/caijing-01-loss-aversion/index.md:185–197`。
- **已经连载的系列：** 自定义单页标题下的主题是链接，书系和编号是文字；页尾只调用主题的通用相邻文章组件，仓库没有按 `book/night` 或 `series/series_order` 选同线邻篇的模板。上游 PaperMod 当前实现也筛 `mainSections`，并不按系列；这只作为参照，未核对本地锁定版本。不能指望日期凑巧排对：算法 #01 日期 4/14、#02 4/01、#04/#05 3/31。Learning OS 有硬编码相邻链接，但导读把手册排在架构前，架构正文却链向手册，手册也把架构叫上一篇。统一目录顺序后再改硬编码。证据：`layouts/_default/single.html:9–13,59–68`；`layouts/series/taxonomy.html:10–25`；`content/posts/hated-algorithms-{01-neuron,02-backprop,04-loss,05-optimizer}/index.md:2–9`；`content/explore/learning/index.md:14–22`、`content/posts/learning-os-architecture/index.md:241`、`content/posts/learning-os-handbook/index.md:19`。[PaperMod 上游相邻文章模板](https://raw.githubusercontent.com/adityatelange/hugo-PaperMod/master/layouts/_partials/post_nav_links.html)
- **入口重复比入口数量更伤路径：** 同一组内容在「探索领域、主题、系列」各自重新编排；但「去做一个项目」「按步骤用手册」不等同于「找一篇文章」，不宜全塞进主题。目标是让 `/start/` 按任务选起点，主题页只担任兴趣筛选，系列页是唯一顺序源；项目页接回目前绕道才能找到的案例。证据：`content/start/index.md:10–24`；`data/lifeos.json:13–42,52–68`；`layouts/topic/term.html:13–25`、`layouts/projects/list.html:8–40`。
- **路径前缀有两处具体断链风险：** `content/links/_index.md:6` 的 `/posts/inspiring-blogs/` 和 `content/posts/inspiring-blogs/index.md:302` 的 `/tags/reference/` 是硬编码根路径，按现有链接写法会从域名根解析，丢掉 `hugo.yaml:1` 的 `/lifeos-blog/`。正文用 `relref` 或从真实 page/term 取 `.RelPermalink`；模板中传给 `relURL` 的相对路径别带前导斜杠。修的是出链，不必迁页面。[Hugo 相对 URL 规则](https://gohugo.io/functions/urls/relurl/)

### 目标结构

**顶栏：** 开始读｜主题｜系列｜文章｜项目｜搜索。首页保留六主题和简短书架，把主按钮改成「开始读」，次链接「关于」。**页脚：** 关于｜归档｜标签｜推荐｜RSS；「探索」退出全局导航，心流有稳定内容后再从首页或页脚打开。下列是**站点路由树，不是移动源文件的清单**。

```text
/                          首页：一句话说清写法，给开始读、主题卡和书系首篇。
├── start/                 新访客选目标；每条路线直链一篇可读样章或一份手册。
├── topic/                 按兴趣筛文；ai / growth / finance / eng / product / health。
├── series/                按顺序读；目录内区分「夜谈书系」与「专题系列」。
│   └── <现有 term>/        从第 1 篇开始，显示完整的同系列顺序。
├── posts/                 全部长文的倒序浏览流，文章 URL 原样保留。
├── projects/              项目目录；先列本地案例，再列仓库和演示。
├── search/                已有关键词时直接找文章。
├── about/                 作者介绍、写作方法与站点导览。
├── archives/              按年份回找已知文章，是列表视图而非新分类。
├── tags/                  按术语交叉查找，留在页脚和文章末尾。
├── links/                 有理由的外部推荐，站内长评作为伴读。
├── flows/                 独立短记流；当前保留原址和读者友好的空态。
├── guides/                手册入口；仅从具体任务引导，digital-life/ 保持原路径。
├── explore/               兼容原门户链接；其子页以案例、路线或资源的身份存在。
└── categories/            旧分类兼容索引；不作新导航。
```

目标路径：有续篇的书系，首页「从第 1 篇开始」→ 正文 → 该系列下一篇，**2 点击**；不知道读什么，首页「开始读」→ 样章 → 同系列下一篇，**3 点击**。第 1 篇不显示「上一篇」，未发布下篇只显示文字预告和返回目录；不要把其他书系的文章伪装成下一篇。两个入口都由同一个顺序源生成（`layouts/index.html:77–96`、`layouts/_default/single.html:59–68`、拟新增 `layouts/series/term.html`）。

### 迁移步骤与 URL 保留

| 优先级 | 动作、具体文件与验收 | 旧 URL 怎么保留 |
|---|---|---|
| **P0** | 先修可发布性：按 A 补 `layouts/shortcodes/全景.html` 或先用静态文字，改财经正文两处；修 `content/links/_index.md:6`、`content/posts/inspiring-blogs/index.md:302` 的裸根链接。扩展 `scripts/check-portal.py:14–43` 和 `.github/workflows/hugo.yml:40–51`：用实际 Pages 前缀构建，检查推荐、标签、主题、系列与归档的站内链接和别名跳转。先存一份上个可用构建的路径清单，作为后续验收基线。 | `hugo.yaml:1,165–174` 的 baseURL、permalinks 和 taxonomy 都不动；既有 `/reference/inspiring-blogs/` 别名保留（`content/posts/inspiring-blogs/index.md:8`）。 |
| **P1** | 补真正的连载导航：新增 `layouts/series/term.html` 和共用顺序 partial；`layouts/series/taxonomy.html`、`layouts/index.html`、`layouts/_default/single.html` 共用顺序、首篇和同系列邻篇。书系用 `night`；普通系列先为偏好优化、Learning OS 明定顺序并在相应 `content/posts/*/index.md` 补齐 `series_order`；Harness 沿用已有顺序。过渡期仅对缺序组使用日期＋路径稳定排序。同步 `content/explore/learning/index.md` 和该组正文旧相邻链接，给 `archetypes/yetan.md`、`.pages.yml:24–27` 补 `book/night/series/series_order` 编辑约束，验证 `book→series` 映射、顺序唯一、跳过草稿。修 `layouts/topic/taxonomy.html:10` 和 `hugo.yaml:114` 漏算财经的文字。 | 只换视图和元数据，不换 `/series/<现有 term>/` 名称／slug，也不改任何 `/posts/<slug>/`；篇内 H2 如需为「先画」去剧透，先保留旧锚点，避免外部深链断开。 |
| **P1** | 把已有入口接通：`hugo.yaml:21–56` 改菜单；`layouts/index.html:15–20,70–96` 给「开始读」主按钮、书架首篇与目录两种链接，并把文章计数标成「按年归档」；`content/start/index.md` 增加直接进入夜谈的样章；`layouts/projects/list.html:8–40` 先纳入 `.Pages` 中三个本地案例；同步 `content/about/index.md:23–25` 与 `layouts/_partials/footer.html:3–10`。 | 不搬 `/start/`、`/about/`、`/projects/` 及子页；先补新入链，再撤旧全局入口。 |
| **P2** | 清重复入口但不撤有效内容：在 `content/explore/_index.md` 与 `layouts/_default/explore.html` 将门户改成指向「开始读／主题／项目」的路标；`content/explore/projects/index.md` 变成指向已补全的项目目录的兼容页；工程、学习和实验页只保留策展说明与对口入口，不再维护第二份通读顺序（`data/lifeos.json`、`content/explore/{engineering,learning,experiments}/index.md`）。数字生活照旧保有 iframe 及新窗口退路。更新 `content/guides/_index.md`、`layouts/flows/list.html:8–10` 的空态／导向；在 `archetypes/default.md:6–8`、`.pages.yml:25–27` 停新增 categories，现有分类继续生成。 | 优先原址兼容：保留 `/explore/*`、`/guides/digital-life/`、`/flows/`、`/categories/*`、`/archives/`、`/tags/*` 和既有 RSS。若以后真的合并路由，先从构建清单拿到实际旧路径、分页和 feed，对每个 HTML 路径单独添加目标页 `aliases` 或兼容页；保留仍在用的锚点和非 HTML 输出，验证目标带前缀、无循环，再撤旧源。不要把整棵树跳首页。[Hugo aliases 文档](https://gohugo.io/content-management/urls/#aliases) |

## 四、我最没把握的 3 点

1. **固定主题版本下的真实渲染与点击路径。** `themes/PaperMod/` 在快照为空；目前是源码推断，尤其是系列 term 的默认顺序、菜单最终 href、未绑定文章的主题是否都渲染，以及移动端或读屏上的图表操作。验收看 `.github/workflows/hugo.yml:26,32–51` 生成的站点，再沿上面的路径实点。
2. **「探索」哪些旧页仍值得保留独立正文。** 站内只有链接证据，未见流量、站外入链或读者访谈；`data/lifeos.json:2–68` 的两处重复不代表没人专程访问。先降入口层级、保留原址，再按实际访问与反馈判断是否合并。
3. **读者是否愿意做预测，以及希望走哪条 Learning OS 顺序。** `docs/brand/interactive-research.md:21–46` 的实验并非这篇文章的用户测试；`content/explore/learning/index.md:14–22` 和文章相邻链也表达了不同的教学选择。先观察几位新读者能否不交互复述三夜、能否一键找到续篇，再决定第一夜全景的默认展开和 Learning OS 的主序。
