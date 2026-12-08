# 互动讲解文章的可视化：调研笔记

> 2026-12-08 调研，给夜谈体的交互组件找依据。结论先行：交互只在「它就是这一段要讲的东西」时才值得做；默认状态必须已经讲清楚；让读者先猜、再把猜测和真相画在同一张图上，是目前证据最硬的一招。

## 一、这类文章到底是什么

Bret Victor 2011 年给它起的名字叫 explorable explanation，核心是「反应式文档」：作者把论证背后的模型摊开，读者可以改作者的假设，文档立刻跟着变，「像一张看不见表格的电子表格」。他要的是把文字变成「思考的环境」，而不是待消费的信息。[Explorable Explanations](http://worrydream.com/ExplorableExplanations/) · [Tangle](https://worrydream.com/Tangle/)

他还有一篇更重要的：[Up and Down the Ladder of Abstraction](http://worrydream.com/LadderOfAbstraction/)。理解一个系统最有力的方式，是在抽象层级之间上下移动：底层是一个具体取值，往上一层是「这个变量取所有值时，结果长什么样」，一眼看到整条街。洞见在层级之间的切换里，向下走和向上走一样重要。

夜谈体对应关系：「算给你看」是梯子最底层（一个具体数）；「可调」是在底层换数；新加的「全景」是往上爬一层（所有取值一张图），当前取值是图上一个点，两层同时在场。

## 二、什么时候交互有用，什么时候是负担

- Distill 的综述 [Communicating with Interactive Articles](https://distill.pub/2020/communicating-with-interactive-articles/)（Hohman 等，2020）：「不是所有东西都需要交互」；最坏情况下交互会分散注意力，或者干脆没人用。NYT 的数据是只有一小部分读者会碰非静态内容，但当交互是文章主旨的核心时，读者会用。
- NYT 的 Archie Tse 2016 年的演讲「为什么我们做更少的交互」（二手转述，没看到原始幻灯片）：读者只想滚动；如果要读者做滚动以外的事，那件事必须很值得；藏在悬停提示里的内容当作没人看见。
- Red Blob Games 的 Amit Patel 在 [making-of](https://www.redblobgames.com/making-of/little-things/) 里写得最实在：图一打开就应处在「有用」的状态，不交互也能学到东西；与其让读者拖来拖去看变体，不如把所有变体并排摆出来；控件设计成到不了坏状态；不要「隔空作用」。

落到夜谈体：交互组件一律有静态退路；「全景」打开即画好、不用碰也能看懂；四个频率直接并排成四根柱子（Patel 的「把变体都摆出来」），而不是只让读者拨滑块一个个看。

## 三、先猜再看：证据最硬的一招

**Kim, Reinecke & Hullman, CHI 2017** [Explaining the Gap](https://mucollective.northwestern.edu/files/2017-ExplainingTheGap-CHI.pdf)：378 人，读者先在图上拖点预测，再看真实数据，3 分钟干扰后回忆。和不预测的对照组比，回忆误差：

| 条件（图表形式） | 误差变化（百分点） |
|---|---|
| 预测 + 解释 | −4.08 |
| 预测 + 反馈（自己的猜测和真相叠在一张图上，再配一句「你猜 66%，实际 23%」） | −3.54 |
| 只解释 | −3.52 |
| 只预测 | −2.30 |

几个对设计最关键的细节：

1. **用文字呈现时，预测没有带来好处**；作者认为图把「差距」免费摆在眼前。所以「先猜」揭晓时一定要画两根条，「先画」一定要把两条线叠在一起。
2. 只有「预测 + 解释」和「预测 + 反馈」改善了对**趋势**的记忆。揭晓后要紧跟一段「为什么」——夜谈体里就是导师接着拆。
3. 读者本来就知道的东西，没有差距，就没有收益。「先猜」只放在全篇最反直觉的那个数上。
4. 约 76% 的回忆值会被拉向自己的猜测（锚定），所以揭晓要显眼。

**展示别人的猜测**（Kim 等，[TVCG 2018](https://pages.cs.wisc.edu/~yeaseulkim/assets/papers/2018_socialev_vis.pdf)）：总体上不提升回忆；别人猜得很集中时有帮助，猜得很散时反而有害；如果别人和你一样猜错，你会更不信数据。静态博客没有后端收集猜测，这条先不做。

**学习科学**（以下只核对了摘要）：
- 预测试 / 失败的回忆尝试也有用：先答题再学，比多花时间学效果好，答错的题也一样。[Richland, Kornell & Kao 2009](https://pubmed.ncbi.nlm.nih.gov/19751074/) · [Kornell, Hays & Bjork 2009](https://pubmed.ncbi.nlm.nih.gov/19586265/)
- 测试效应：一周后，做过测试的组记得更多，重读组反而更自信。[Roediger & Karpicke 2006](https://pubmed.ncbi.nlm.nih.gov/16507066/)
- 高置信纠错（hypercorrection）：很有把握却答错的题，纠正后反而记得更牢，但一周后容易回潮。[Butler, Fazio & Marsh 2011](https://pubmed.ncbi.nlm.nih.gov/21989771/)

对应改动：「先猜」选完数后问一句「有多确定」（可不选，不加门槛），很确定却猜错时多说一句让读者停下来；「夜末三问」就是延迟的测试，没想起来的下次排前。

## 四、实现层面的规矩

- **移动端拖拽**：横向拖的控件用 `touch-action: pan-y`，竖着划照常滚页面；只在真正需要的最小区域用 `none`。统一用 Pointer Events + `setPointerCapture`，处理 `pointercancel`。[MDN touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action)
- **点击区域**：WCAG 2.5.8 最低 24×24，重要控件建议 44×44；可视的数字小没关系，用透明热区撑大。[WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- **滑块无障碍**：`role="slider"` + `aria-valuenow/min/max` + 标签；方向键一步，Home/End 到两端，PageUp/PageDown 大步；数字本身不说明问题时用 `aria-valuetext`。[APG Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)
- **图要有文字版**：每张图配说明，SVG 的 `aria-label` 写成一句完整的数据摘要。
- **滚动叙事**（scrollytelling）：The Pudding 自己也说它是否提升理解「有争议」；只在过渡本身有意义时用。夜谈体不做滚动叙事，交互就地嵌在它解释的那句话旁边。[Pudding](https://pudding.cool/process/responsive-scrollytelling/)

## 五、这次对夜谈体做的改动

| 改动 | 依据 |
|---|---|
| 新组件「全景」：把「算出」的结果对一个参数的所有取值画成曲线或一排柱子，当前值是图上的点；曲线可拖、柱子可点，和正文数字双向联动 | Victor 抽象阶梯；Patel「把变体都摆出来」「默认就有用」 |
| 「先猜」选完数后问把握度，很确定却猜错时多一句 | hypercorrection；Kim 2017 的反馈文案 |
| 「可调」：`touch-action: pan-y`、44px 热区、Home/End/PageUp/PageDown、`aria-valuetext` | MDN、WCAG 2.5.8、APG |
| 档位滑块和全景图互相同步 | 避免「隔空作用」造成的状态不一致 |
| 「先画」的 `fn` 可以直接写关于 x 的表达式，不用改 JS 登记 | 降低作者成本 |
| 财经夜谈 #01：第一夜加 λ 全景曲线，第三夜加四种频率并排柱 | 同上 |

## 六、还没做 / 没把握的

- **公式和正文联动高亮**（悬停 λ，公式和正文里所有 λ 一起亮）：需要 KaTeX `trust` 才能给符号加 class，先不动。
- **展示其他读者的猜测**：需要后端，而且证据显示只有在猜测集中时才有帮助。
- Tse 演讲的原始数字、Ciechanowski 的方法论没找到一手来源。
- 学习科学几篇只核对了摘要和新闻稿，具体效应量没看全文。
