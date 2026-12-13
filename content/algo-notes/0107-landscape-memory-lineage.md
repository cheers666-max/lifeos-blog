---
title: "记忆演进全景：从 RNN 隐状态到 Agent 文件系统记忆"
date: "2026-12-13"
draft: false
description: "记忆这条线从「网络内部」一路长到「agent 外部」。本页是地图 + 指路：每一层讲它解决什么、留下什么短板，下一层…"
summary: "记忆这条线从「网络内部」一路长到「agent 外部」。本页是地图 + 指路：每一层讲它解决什么、留下什么短板，下一层…"
tags: ["全景导读"]
series: ["算法与 AI 系统笔记"]
series_order: 107
weight: 107
math: true
ShowToc: true
TocOpen: false
---

模型怎么把之前看到的东西留到以后用，这件事前后换过三代办法。这一课要弄清的是：每一代补的是上一代哪块短板，自己又留下了什么坑。这一课本身是一张地图加一份指路清单，所以不拆成好几夜，只谈一个晚上：少年刚上大学，导师陪他把这张图从里到外走一遍，每到一块导师先说两句该怎么看，表格和清单保持原样。

## 读完这课你能回答这三个问题

1. 记忆里有三条内容，和当前问题算出来的权重是 0.7、0.2、0.1。"内容寻址"读出来的到底是什么？它和"去第三排第五个抽屉拿"差在哪？
2. 你只能通过网页或接口用别人的模型。对比表的六种方法里，哪几种你用不上，为什么？
3. MemGPT、RAG、MFM 这三个名字，各自补的是模型层的哪块短板？

> **提示**
>
> 记忆这条线从「网络内部」一路长到「agent 外部」。本页是地图 + 指路：每一层讲它解决什么、留下什么短板，下一层怎么补；细节去对应章节。所有论文链接已核对 arXiv 标题。配套的最新案例见每日前沿 [MFM：多模态文件系统记忆](https://coriander-algo-notes.surge.sh/06-daily/2026-10-27-frontier-multimodal-filesystem-memory.html)。截至 2026-10-27。


这里说的"记忆"，是指模型怎么把之前看到的东西留到以后用。人聊天时记得对方上一句说了什么，也记得昨天学过的知识，模型要做到这些并不是理所当然的。这一页按时间顺序讲三代办法：最早是把记忆藏在神经网络内部的一小串数字里；后来是靠模型的参数，加上它一次能读进去的那段文字；现在是在模型外面给它配笔记本和资料库。每一代都是因为上一代有补不上的短板才出现的。

## 1. 一屏地图：三层记忆，上层补下层的短板

**少年**：这张表一共才三行，可每一格都塞得满满的，全是没见过的名字。我该从哪看起？

**导师**：先别读"形态"那一列，里面的名字后面都有去处。竖着只看后两列，"短板"和"上一层怎么补"：每一行的短板，正好是下一行出现的理由。把这条线看顺了，再回头认名字。表下面有一段专门解释隐状态、参数、上下文窗口、检索这四个词，卡住就先跳过去读它。

| 层 | 形态 | 短板 | 上一层怎么补 |
| --- | --- | --- | --- |
| **① 网络内部** | RNN 隐状态、LSTM 门控[〔拆解〕](https://coriander-algo-notes.surge.sh/memory-deep/lstm.html)（[深度学习第9章](https://coriander-algo-notes.surge.sh/02-dl/ch09.html)）；NTM[〔拆解〕](https://coriander-algo-notes.surge.sh/memory-deep/ntm.html) 的可读写外部存储（2014，按内容相似度加位置移动（卷积移位）来寻址读写）；Memory Networks[〔拆解〕](https://coriander-algo-notes.surge.sh/memory-deep/memnn.html)（2014，需人工标注支撑事实）→ End-to-End Memory Networks[〔拆解〕](https://coriander-algo-notes.surge.sh/memory-deep/memn2n.html)（2015，可端到端训练）；注意力[〔拆解〕](https://coriander-algo-notes.surge.sh/memory-deep/attention.html) = 单次输入内的内容寻址（[第10章](https://coriander-algo-notes.surge.sh/02-dl/ch10.html)、[第11章](https://coriander-algo-notes.surge.sh/02-dl/ch11.html)） | 隐状态容量小、会遗忘；注意力只看当前输入 | → 把「记」交给参数、长上下文和外挂存储 |
| **② 模型层（模型自带的记忆）** | (1) 参数记忆：知识在权重里（[大模型第4章 预训练](https://coriander-algo-notes.surge.sh/03-llm/ch04.html)、[第7章 LoRA](https://coriander-algo-notes.surge.sh/03-llm/ch07.html)、ROME 知识编辑） (2) 上下文记忆：Transformer-XL → 长上下文（[第12章](https://coriander-algo-notes.surge.sh/03-llm/ch12.html)） (3) 架构内置外部记忆：kNN-LM、Memorizing Transformers、RMT | 参数：改一次要训练，难溯源 上下文：窗口有限、贵，还会「中间丢失」 内置记忆：要改模型，闭源 API 用不了 | → 不动模型，在模型外面管记忆 |
| **③ Agent 层（模型外部）** | RAG（[第15章](https://coriander-algo-notes.surge.sh/03-llm/ch15.html)）→ Generative Agents → MemGPT → … → MFM（[Agent 第7章](https://coriander-algo-notes.surge.sh/04-agent/ch07.html)、[第6章 上下文工程](https://coriander-algo-notes.surge.sh/04-agent/ch06.html)） | 检索质量、写入什么、何时遗忘、摘要丢细节 | 见下篇 [Agent 记忆技术链路](https://coriander-algo-notes.surge.sh/agent-memory-chain.html) |

对应关系一眼看：**窗口有限 → MemGPT 分层换页**；**参数难更新、难溯源 → RAG 把知识放外面、带出处**；**长上下文中间丢失 → 检索后只放相关片段**；**摘要丢视觉细节 → MFM 文字当索引、原图当证据**。

表里几个词先解释一下。隐状态是循环神经网络读句子时随身带着的一小串数字，读一个字更新一次，相当于它的草稿纸。参数（也叫权重）是模型训练完后固定下来的那一大堆数字，模型"学会"的知识都压在里面。上下文窗口是模型一次能读进去的文字长度上限，超出的部分它根本看不到。检索就是先去资料库里搜出相关的几段，再交给模型读，RAG 就是这种做法的名字。

## 2. 从头讲：网络内部的记忆

**少年**：现在大家用的都是大模型，RNN、NTM 这些老东西我还有必要看吗？

**导师**：不用记细节，只盯一件事：下面三条里，"先找相关条目，再基于它回答"这个动作是怎么一步步长出来的。后面的检索和 RAG 做的还是这个动作。代价我也先说：这一节每条只有两三句，真要弄懂得去它指的章节和拆解页。

先看最早的一代。那时候还没有今天的大模型，研究者关心的是：一个神经网络读一长段话，读到后面怎么还能记得前面。

1. RNN 隐状态与 LSTM 门控：隐状态是一个固定大小的向量，「记忆」就是它；LSTM 用遗忘门/输入门决定留什么、写什么，缓解长程遗忘。〔拆解〕 见 深度学习第9章。短板：容量固定，信息被反复覆盖。
2. 2014：显式外部记忆：Neural Turing Machine 〔拆解〕（Graves 等，2014）给网络配一块可读写的记忆矩阵，按内容相似度加位置移动（卷积移位）来寻址读写。Memory Networks 〔拆解〕（2014，Weston）提出了记忆槽加按相关性读取，但训练时需要人工标注支撑事实；End-to-End Memory Networks 〔拆解〕（2015）把它做成了可以端到端训练。这正是后来检索式记忆的前身：先找相关条目，再基于它回答。
3. 注意力 / Transformer：注意力本身就是内容寻址——用 query 和 key 的相似度从 value 里加权读取，只不过「记忆库」是这一次输入的上下文窗口。〔拆解〕见 第10章、第11章。

"内容寻址"这个词会反复出现，举个例子就清楚了。按地址找东西，是"去第三排第五个抽屉拿"；按内容找东西，是"把抽屉里跟“猫”最有关系的拿出来"。注意力和后来的检索都是后一种。假设记忆里有三条内容，和当前问题的相似度算出来的权重分别是 0.7、0.2、0.1，那读出来的结果就是这三条按 0.7、0.2、0.1 的比例混在一起，最像的那条说话分量最重。

**少年**："按比例混在一起"我还是没画面。能算给我看吗？

**手算**：举个例子（数字是我随手设的）。假设三条记忆各自存的就是一个数：10、20、30，权重还是 0.7、0.2、0.1。读出来的结果是

$$0.7\times 10+0.2\times 20+0.1\times 30=7+4+3=14$$

14 离第一条的 10 最近，因为第一条占了七成。三个权重加起来是 $0.7+0.2+0.1=1$，所以读出来的数一定落在 10 和 30 之间。

**少年**：那它读出来的 14，三条里哪条都不是啊。按地址拿抽屉，起码拿到的是一件完整的东西。

**导师**：对，这就是两种找法的差别。按地址拿，拿到的是某一格里原封不动的内容；按内容读，拿到的是一份按相似度调出来的混合。真实模型里每条记忆是一串数而不是一个数，混法一样，逐个位置按权重加起来。

## 3. 模型层：从一般到具体的四种记忆

**少年**：一下子四种记忆，我怕看完表就串了。

**导师**：先记下面这个考试的比方，再看表。看表时每一行只问两件事：知识改起来费不费劲，回答时能不能说出出处。比方是为了好记才打的，四种记忆的边界以表里"要点"那一列为准。

到了大模型时代，记忆有了四个去处，可以拿考试来类比。参数记忆是背进脑子里的知识，张口就来，但改起来费劲。上下文记忆是摊在桌上的那几页草稿，看得见，可桌子就那么大。架构内置外部记忆是给大脑加装了一块专用存储，效果好，但得动手术。检索记忆是开卷考试，随用随查，还能指出答案在书上哪一页。

| 类型 | 代表作 | 要点 | 章节 |
| --- | --- | --- | --- |
| (1) 参数记忆 | 预训练本身；[ROME](https://arxiv.org/abs/2202.05262)[〔拆解〕](https://coriander-algo-notes.surge.sh/memory-deep/rome.html)（Meng 等，2022，定位并编辑 GPT 中的事实关联） | 知识存在权重里；更新靠微调（全量或 LoRA）或知识编辑。快、无需检索，但更新成本高、无法给出出处、可能幻觉 | [大模型第4章](https://coriander-algo-notes.surge.sh/03-llm/ch04.html)、[第7章](https://coriander-algo-notes.surge.sh/03-llm/ch07.html) |
| (2) 上下文记忆 | [Transformer-XL](https://arxiv.org/abs/1901.02860)[〔拆解〕](https://coriander-algo-notes.surge.sh/memory-deep/transformer-xl.html)（Dai 等，2019，段级循环缓存上一段隐状态）→ 现代长上下文 | 窗口里的东西模型都「看得见」。短板：成本随长度增长；[Lost in the Middle](https://arxiv.org/abs/2307.03172)（Liu 等，2023）发现信息放在长上下文中间时利用率明显下降 | [第12章 长上下文](https://coriander-algo-notes.surge.sh/03-llm/ch12.html) |
| (3) 架构内置外部记忆 | [kNN-LM](https://arxiv.org/abs/1911.00172)[〔拆解〕](https://coriander-algo-notes.surge.sh/memory-deep/knn-lm.html)（Khandelwal 等，2019，用最近邻检索的下一词分布插值）；[Memorizing Transformers](https://arxiv.org/abs/2203.08913)[〔拆解〕](https://coriander-algo-notes.surge.sh/memory-deep/memorizing-transformers.html)（Wu 等，2022，注意力层可查询历史 key/value 的 kNN 记忆）；[Recurrent Memory Transformer](https://arxiv.org/abs/2207.06881)[〔拆解〕](https://coriander-algo-notes.surge.sh/memory-deep/rmt.html)（Bulatov 等，2022，用记忆 token 在段间传递） | 记忆成了模型结构的一部分，可以很大；但需要改模型或训练，闭源 API 用户用不上 | [第12章](https://coriander-algo-notes.surge.sh/03-llm/ch12.html)（相关） |
| (4) 检索记忆 | [RAG](https://arxiv.org/abs/2005.11401)[〔拆解〕](https://coriander-algo-notes.surge.sh/memory-deep/rag.html)（Lewis 等，2020） | 知识放在外部库，按需检索后拼进上下文；可更新、可溯源。这是通往 agent 层的桥 | [第15章 RAG](https://coriander-algo-notes.surge.sh/03-llm/ch15.html) |

每个方法的逐个拆解（在做啥、怎么做、小例子、效果、局限）见系列 [记忆技术逐个拆解](https://coriander-algo-notes.surge.sh/memory-deep/index.html)：[ROME](https://coriander-algo-notes.surge.sh/memory-deep/rome.html) · [Transformer-XL](https://coriander-algo-notes.surge.sh/memory-deep/transformer-xl.html) · [kNN-LM](https://coriander-algo-notes.surge.sh/memory-deep/knn-lm.html) · [Memorizing Transformers](https://coriander-algo-notes.surge.sh/memory-deep/memorizing-transformers.html) · [RMT](https://coriander-algo-notes.surge.sh/memory-deep/rmt.html) · [RAG](https://coriander-algo-notes.surge.sh/memory-deep/rag.html)。

### 一张对比表

**少年**：上面那张表是按类型分的，这张又按方法列了六行，不重复吗？

**导师**：上一张回答"有哪几类"，这一张回答"具体到某个方法，我能不能用、改起来方不方便"。六行对应的就是刚才那六个拆解链接。

表里"要不要训练"一列值得留意：凡是写"要"的，都意味着得拿到模型本体重新训练，只能通过网页或接口用别人模型的人就用不上。BPTT 是训练循环结构时用的"沿时间反向传播"，这里只需要知道它又慢又占内存。

| 方法 | 记忆存在哪 | 要不要训练 | 能否随时更新 | 主要短板 |
| --- | --- | --- | --- | --- |
| [ROME](https://coriander-algo-notes.surge.sh/memory-deep/rome.html) | 权重 | 不用整体训练，单条编辑 | 能，但只能一条一条改 | 批量编辑后退化，相关推论不一定跟着更新 |
| [Transformer-XL](https://coriander-algo-notes.surge.sh/memory-deep/transformer-xl.html) | 上一段的隐状态缓存 | 要 | 自动滚动 | 缓存长度有限 |
| [kNN-LM](https://coriander-algo-notes.surge.sh/memory-deep/knn-lm.html) | 外部 token 级数据库 | 不用 | 能（换库） | 存储大，推理慢 |
| [Memorizing Transformers](https://coriander-algo-notes.surge.sh/memory-deep/memorizing-transformers.html) | 某一层的历史键值库 | 要 | 自动追加 | 闭源用不了，键会过时 |
| [RMT](https://coriander-algo-notes.surge.sh/memory-deep/rmt.html) | 几个记忆 token | 要（BPTT） | 自动滚动 | 容量小，训练难 |
| [RAG](https://coriander-algo-notes.surge.sh/memory-deep/rag.html) | 外部文档库 | 检索器和生成器要微调（简化版不用） | 能（换索引） | 依赖检索质量，只读不写 |

**少年**：RAG 那行"要不要训练"写的是"检索器和生成器要微调（简化版不用）"，那它到底算要还是不要？

**导师**：表里说的就是两种情况：原本的做法里检索器和生成器要微调，简化版不用。简化到什么程度，这一页没展开，去 RAG 的拆解页看。另外别只看这一列，RAG 最后一格写着"依赖检索质量，只读不写"，不用训练不等于没有代价。

## 4. Agent 层：接下篇

**导师**：这一节只有一段，是块路牌。读的时候顺手做个小检查：它点了 MemGPT、RAG、MFM 三个名字，看你能不能不翻回去，就说出各自补的是第 1 节地图里的哪块短板。

本页只讲模型内部这一半。Agent 层的记忆（RAG 作为记忆、Generative Agents、Reflexion、Voyager、MemGPT、图记忆、记忆管理、RL 训练的记忆、2026-10 的新工作与争论）完整写在**下篇 [Agent 记忆技术链路：从起点到 2026-10](https://coriander-algo-notes.surge.sh/agent-memory-chain.html)**。读下篇时可以对照本页 §1 的地图：每一代 agent 记忆，基本都在补模型层的某块短板，比如 MemGPT 的分层换页补的是窗口有限，RAG 补的是参数难更新、没有出处，MFM 补的是文字摘要丢了视觉细节。

## 5. 建议阅读路线

**少年**：这么多章，我这学期肯定读不完。

**导师**：不用全读。下面给了一条完整路线，也给了时间紧时的最短走法，先照最短的走。

路线按三层来排，从里到外。时间紧的话，第 1 步可以先只读第 11 章，第 2 步先只读第 15 章 RAG，其余的回头再补。

1. 深度学习第9章 → 第10章 → 第11章（网络内部）
2. 大模型第4章 → 第7章 → 第12章 → 第15章（模型层）
3. Agent 第6章 → 第7章（agent 层）→ MFM 每日前沿
4. 选读原始论文：NTM → End-to-End MemNN → Transformer-XL → kNN-LM → RAG → MemGPT。

## 6. 小词典

**导师**：小词典是回头查用的，不用背。六个词前面都出现过，哪个对不上号，就回到它出现的那一节重读一遍。

| 内容寻址 | 按「和查询多像」来读记忆，而不是按地址；注意力、检索都是这一类；NTM 在内容寻址之外还加了位置移动 |
| --- | --- |
| 参数记忆 | 存在模型权重里的知识 |
| 知识编辑 | 不重新训练，直接改少量权重来更新某条事实（如 ROME） |
| 段级循环 | Transformer-XL 把上一段的隐状态缓存下来给下一段用 |
| Lost in the Middle | 长上下文中间位置的信息更容易被忽略 |
| 分层记忆 | MemGPT 式「主上下文 + 外部存储」，像内存与硬盘 |

分层记忆那个"内存与硬盘"的比喻可以再具体一点：窗口好比书桌，只放得下眼前要用的几页；外部存储好比书柜，放得多，但要起身去拿。MemGPT 的做法就是桌上快满时把旧的几页收进书柜，要用时再取回来。

## 开头三个问题的答案

1. 读出来的是三条内容按 0.7、0.2、0.1 的比例混在一起的结果，最像的那条分量最重；按地址找是去固定位置拿一件原封不动的东西，按内容找是看"和查询多像"。在第 2 节讲过，手算的例子（10、20、30 混出 14）也在那里。
2. "要不要训练"一列写"要"的三种用不上：Transformer-XL、Memorizing Transformers、RMT，因为得拿到模型本体重新训练。另外按第 3 节类型表的说法，架构内置外部记忆这一类（kNN-LM 也在里面）需要改模型或训练，闭源 API 用户用不上。在第 3 节讲过。
3. MemGPT 的分层换页补的是窗口有限；RAG 补的是参数难更新、没有出处；MFM 补的是文字摘要丢了视觉细节。在第 1 节的对应关系和第 4 节讲过。

> **原文对照**
>
> 这一课由公开笔记站 coriander-algo-notes 的对应页面转写而来，本课公式已按原站排版还原成 TeX（个别是按渲染结果重建的），有疑问时以原站为准。要对照原式看这一页：[记忆演进全景：从 RNN 隐状态到 Agent 文件系统记忆](https://coriander-algo-notes.surge.sh/07-landscape/memory-lineage.html)。
