---
title: "主流 LLM Agent 架构与设计模式（2026 版）"
date: "2026-12-13"
draft: false
description: "本章是 2026-10-12 新增的。第 1–9 章分别讲了循环、推理、工具、记忆、规划、多 agent 等\"零件\"…"
summary: "本章是 2026-10-12 新增的。第 1–9 章分别讲了循环、推理、工具、记忆、规划、多 agent 等\"零件\"…"
tags: ["LLM Agent"]
series: ["算法与 AI 系统笔记"]
series_order: 68
weight: 68
math: true
ShowToc: true
TocOpen: false
---

模型、工具、记忆、循环这些零件，前九章已经一样一样讲过了。这一课要解决的问题是：同样的零件，怎么连、谁说了算，才能拼成一台真能干活的整机。这一课是一场深夜长谈：少年刚上大学，导师陪他把截至 2026-10 最常见的十三种 agent 架构（编号 ① 到 ⑬）从头捋一遍；审核官偶尔推门进来，专挑导师说得太满的地方。六个晚上，从食堂打饭讲到一张选型流程图。

> **提示**
>
> 本章是 2026-10-12 新增的。第 1–9 章分别讲了循环、推理、工具、记忆、规划、多 agent 等"零件"；这一章把零件**组装成整机**：截至 2026-10 最常见、最热门的十几种 agent 架构，每一种都给出结构图、适用场景、优缺点、代表项目（链接已核实）和可运行的 mock 代码。最后给一张对比表和"怎么选架构"的决策流程。


## 读完这课你能回答这三个问题

1. 一条 5 步的提示链，每一步单看都有 95% 的把握，整条链全对的概率为什么只剩约 77%？拉到 10 步又剩多少？
2. 单次判断只有 0.7 的正确率，同一个问题问 5 遍取多数，纸面上能提到 0.84，这个数是怎么一项一项加出来的？为什么真用同一个模型去投票，往往到不了这个数？
3. 同样问“3 斤苹果多少钱”，工具循环调了 3 次模型，计划-执行只调了 1 次，差在哪？拿到“把英文说明书翻成中文再润色”这种需求，顺着决策流程走，会落在哪种架构上？

## 第一夜：“下一步做什么”，到底谁说了算（对应原 10.1–10.2）

少年想给社团做一个自动答疑的小助手，上网一搜，满屏都是 workflow、agent、多 agent、深度研究，每个词后面都挂着一张框框箭头图。他数了数，光“架构”就有十几种，不知道该从哪张图看起。这一夜只回答一件事：这十几张图，拿哪一个问题去分，就不乱了。

**少年**：我把前九章的零件都认全了，循环、推理、工具、记忆、规划、多 agent。可一到“架构”，又冒出十几个新名字。这是又要背十几样新东西吗？

**导师**：不用背。砖、水泥、钢筋（模型、工具、记忆、循环）是一样的，但你可以盖平房、四合院、写字楼。**架构就是“零件之间如何连接、谁说了算”**。同样的砖，盖出不同的房子，新的只是连法，砖还是那几块。

**少年**：那先把砖对一遍，我怕后面的词我理解得和你不一样。

**导师**：就三个词，后面会反复用到。**LLM**（大语言模型）就是 ChatGPT 背后那类程序，你给它一段文字，它接着写一段文字。**工具**是程序员提前写好、允许模型去叫的函数，比如“查价格”“算乘法”，因为模型自己既上不了网也按不了计算器。**一次模型调用**就是把一段文字发过去、收一段文字回来，按字数计费，所以“调了几次模型”基本就等于“花了多少钱、等了多久”。

**少年**：最后一句我想落到数上。能算给我看吗？

**手算**：举个例子，数字是随手设的：假设一次调用花 1 分钱、等 2 秒。一个架构回答一个问题要调 3 次模型，就是 $3\times1=3$ 分钱、$3\times2=6$ 秒；另一个要调 39 次，就是 39 分钱、$39\times2=78$ 秒（如果一次接一次排着队调的话）。所以往后每讲一种架构，我们都会数它调了几次。

**少年**：好。那你说的“谁说了算”，是指什么？

**导师**：一个最重要的问题贯穿全章：**“下一步做什么”是由谁决定的？** 如果由你写的代码决定（先做 A、再做 B、如果 X 就做 C），这是工作流（workflow）。如果由模型在运行时决定（模型看了结果后自己选下一个工具），这是 agent。

**少年**：听着像文字游戏。不都是程序在跑吗？

**导师**：拿食堂打个比方。去窗口排队打饭，先拿盘子、再打菜、最后刷卡，顺序是食堂定死的，谁来都一样，这是工作流。托室友“帮我带份晚饭，你看着办”，他到了食堂，看哪个窗口人少、还剩什么菜，再临场决定，这是 agent。前一种稳，结果好预期；后一种灵活，但你事先不知道他会带回什么，也不知道他要跑几个窗口。

**少年**：这个分法是你自己的说法，还是有出处？

**导师**：有出处。这个区分来自 Anthropic《Building effective agents》（2024-12-19，[https://www.anthropic.com/engineering/building-effective-agents](https://www.anthropic.com/engineering/building-effective-agents)，原文已核实）：

> **提示**
>
> "**Workflows** are systems where LLMs and tools are orchestrated through predefined code paths. **Agents**, on the other hand, are systems where LLMs dynamically direct their own processes and tool usage."


翻成大白话：工作流是“模型和工具沿着事先写好的代码路线走”，agent 是“模型自己动态指挥流程、自己决定用什么工具”。

**少年**：那十几种架构，是一半归工作流、一半归 agent？

**导师**：差不多，而且它们能排成一条从简单到复杂的阶梯。这篇文章给出了一个“从简单到复杂”的阶梯，这一课前半部分就按这个阶梯走。原站这里是一张阶梯图，从左到右依次是：积木（增强型 LLM）→ ① 提示链 → ② 路由 → ③ 并行化 → ④ 编排者-工作者 → ⑤ 评估者-优化者 → ⑥ 自主 agent → ⑦ 往后的组合架构。越往右，交给模型自己拿主意的地方越多，也就越灵活、越贵、越难预测。

**少年**：那我直接学最右边那个最厉害的不就行了？

**导师**：这正是文章反对的。它的核心建议值得抄在本子上：“the most successful implementations use simple, composable patterns rather than complex frameworks”（最成功的实现用的是**简单、可组合的模式**，而不是复杂的框架）。越往右越贵、越难预测，这是代价，不是奖励。

**少年**：阶梯最左边那个“积木”又是什么？它连编号都没有。

**导师**：它是所有架构的最小单元，一个“增强过的 LLM”：模型本身 + 能检索（第 6 章）+ 能调工具（第 4 章）+ 能读写记忆（第 7 章）。Anthropic 的文章把它称为 “The augmented LLM”。MCP（第 5 章）就是让这块积木“接口标准化”的协议。

**少年**：检索、工具、记忆，三样一起来我有点分不清谁是谁。

**导师**：可以把它想成一个参加开卷考试的学生。光靠脑子答题是“裸模型”；允许翻书找相关段落，是**检索**；允许用计算器、查字典，是**工具**；允许带一本自己的笔记、考完还能往上添几笔，是**记忆**。画成图就是：输入进到 LLM，LLM 和检索、工具、记忆三样东西来回打交道，最后给出输出。至于 MCP，可以类比 USB 接口：鼠标、U 盘、键盘厂家各不相同，但插口统一，谁家的工具都能插到谁家的模型上。

后面十几种架构，都是拿这块积木一块或好几块拼出来的。

> **这一夜想明白的事**
>
> 十几张架构图只用一个问题就能分开：下一步做什么，是代码定的（工作流），还是模型临场定的（agent）。越让模型拿主意，越灵活，也越贵、越难预测。


**这个办法在哪会崩**：只有一块积木、只调一次模型的时候，根本谈不上“下一步”，这个问题没有用武之地。可一次调用常常不够：让模型一口气“写大纲并展开成文章”，大纲歪了，后面全歪，你连在哪一步歪的都看不出来。任务一旦要拆成好几步，“谁来排这几步”就躲不掉了。

## 第二夜：路线由代码写死，能走多远（对应原 10.3 的 ①②③）

少年决定先从最稳的做起：答疑助手先写提纲，再展开成回答，一共两三步，顺序他自己定。这就是工作流。下面五种工作流都对应 `ch10_architectures.py` 里的同名函数，完整代码和运行输出放在文末的“代码实操”，这一夜和下一夜先逐个讲，讲到“代码对应”时翻过去对一眼就行。这一夜讲前三种，顺带算两笔账：步数多了错误怎么累积，多问几遍为什么会更准。

**少年**：先说那份代码。它真的去调大模型吗？我没有钱买接口。

**导师**：不调。里面的 `call(role, prompt)` 是个“假模型”（mock），按角色名返回一段写死的回答，不花钱、不联网。它每被调一次就记一笔，跑完会打印一张账单，每个角色名后面的数字就是这个角色被调用了几次。我们后面会回来对这些数。

**少年**：好，从 ① 开始。

**导师**：① 提示链（Prompt Chaining）。流程很直白：输入 → 第 1 次模型调用 → 闸门检查 → 通过就做第 2 次模型调用并输出，不通过就提前退出。它是什么：把任务拆成固定的几步，每一步的输出是下一步的输入；中间可以插“闸门”（用代码检查中间结果）。适用于任务能清楚地分成固定子步骤的情况，比如“先写大纲 → 检查大纲 → 再写正文”“先翻译 → 再润色”。优点是每一步都简单，单步准确率高；容易调试和测试。

**少年**：听起来全是好处。代价呢？

**导师**：缺点有两个：灵活性为零；步数多了，错误会累积。若每步成功率为 $p_i$，整条链全对的概率是

$$P_{\text{链}}=\prod_{i=1}^{n}p_i$$

其中 $\prod$ 是“连乘”符号（类似 $\sum$ 是连加），$n$ 是步数，$p_i$ 是第 $i$ 步做对的概率。

**少年**：为什么是相乘，不是取平均？每步都是 95%，平均下来不还是 95% 吗？

**导师**：因为整条链要对，得每一步都对，就像连闯 $n$ 关，一关都不能倒（这里假设各步出不出错互不影响）。平均数回答的是“随便挑一关，过的可能有多大”，你要的是“一口气全过”。

**手算**：5 步、每步 95%，全对的概率是 $0.95\times0.95\times0.95\times0.95\times0.95=0.95^5\approx 0.774$，也就是只有约 77%。每一步单看都挺靠谱，串起来却有将近四分之一的概率出岔子。拉到 10 步更明显：$0.95^{10}\approx 0.60$，只剩六成。

**少年**：那再长一点呢？我想看它掉得有多快。

**手算**：举个例子，再拉到 20 步：$0.95^{20}=(0.95^{10})^2\approx 0.5987^2\approx 0.358$，只剩三成半多一点。步数每翻一倍，全对的概率就自乘一次。

**导师**：所以才要闸门。**闸门的作用就是在错误往下传之前截住它**。代码对应：prompt_chaining()，其中 call("gate", outline) 就是闸门。这里的闸门规则很朴素：大纲至少要有 3 行才放行，否则直接返回“大纲不合格，提前退出”，不再浪费后面那次调用。

**少年**：我的答疑助手还有个麻烦：有人问退款，有人问报错，有人纯聊天。一条链伺候不了三种人。

**导师**：那是 ② 路由（Routing）。像医院的导诊台：先问一句“您哪儿不舒服”，再把你指到对应科室。流程是：输入 → 模型当分类器 → 按类别走退款流程、技术支持或通用问答。它是什么：先对输入分类，再交给专门的下游流程（不同提示词、不同工具、甚至不同大小的模型）。适用于输入有明显的不同类别、且各类最好分别处理的场合，比如客服分诊、“简单问题用小模型、难题用大模型”（第 16 章的模型路由）。优点是关注点分离，每个分支的提示词可以单独优化；还省钱。

**少年**：导诊台要是指错了科室呢？

**导师**：这就是它的缺点：分类错了，后面全错；类别边界模糊时要有“兜底”分支，也就是哪类都不像时默认走的那条路，代码里是 general。代码对应：routing()。输出里“我要退款”被分到 refund，“程序报错了”被分到 tech。两条消息各分类一次，所以账单里 classify 是 2。

**少年**：第三种呢？名字叫并行化，听着像是为了快。

**导师**：③ 并行化（Parallelization）：分段 + 投票。并行化就是把活儿同时派给好几次模型调用，再用程序把结果合起来。它有两种玩法（两种变体，Anthropic 原文：Sectioning 与 Voting）。分段（sectioning）：把任务切成互相独立的几块，同时跑，再拼起来。例如代码审查分别从正确性、性能、安全三个角度看。投票（voting）：同一个任务跑多次，取多数意见（第 3 章的自洽 self-consistency）。俗话说“三个臭皮匠顶个诸葛亮”，就是这个意思。

**少年**：分段我懂，是为了快。投票我不服：同一个问题问五遍，凭什么就更准？

**导师**：为什么投票有效，可以算出来。设单次判断正确的概率为 $p\gt 0.5$，独立采样 $n$ 次（$n$ 为奇数）取多数，正确的概率是

$$P_{\text{多数}}=\sum_{k=\lceil n/2\rceil}^{n}\binom{n}{k}p^k(1-p)^{n-k}$$

一项一项看。$\binom{n}{k}$：从 $n$ 次里选出 $k$ 次“答对”的组合数，就是高中写的 $C_n^k$；$p^k(1-p)^{n-k}$：恰好这 $k$ 次对、其余错的概率；$\lceil n/2\rceil$：向上取整，即“过半数”所需的最少票数，$n=5$ 时是 3；求和就是“答对票数过半”的总概率。$p=0.7,n=5$ 时约为 $0.84$。

**少年**：0.84 是怎么来的？算给我看，别跳步。

**手算**：单次正确率 $p=0.7$，投 $n=5$ 票，过半要至少 3 票对。恰好 3 票对：$\binom{5}{3}\times0.7^3\times0.3^2=10\times0.343\times0.09=0.3087$。恰好 4 票对：$5\times0.7^4\times0.3=5\times0.2401\times0.3\approx0.3602$。5 票全对：$0.7^5\approx0.1681$。三项加起来约 $0.837$，也就是 84%。

**导师**：单次只有 70%，投五票就提到了 84%。多花四次调用，白捡 14 个百分点。

**审核官**：“白捡”这两个字我不同意。公式的前提是“独立”，同一个模型多次采样的错误往往相关，实际收益会小于公式。五个同学各自独立做一道题再投票，确实比一个人靠谱；但如果五个人抄的是同一份答案，要错一起错，投票就白投了。同一个模型采样五次，更像后一种情况的弱化版，所以真实提升没有公式算出来的那么大。84% 是上限，不是到手的数。

**导师**：她说得对，我说满了。84% 是“五次判断互不相干”时的纸面数字，拿同一个模型问五遍，到不了这么高。具体打几折，课件里没有给数，我也不替它编。

**少年**：那什么时候才值得并行？

**导师**：适用：子任务可独立；或者需要更高置信度（安全审查、内容审核）。缺点：成本按并行数翻倍；投票只对“有标准答案”的任务有意义，让五篇作文“投票”是投不出一篇好作文的。代码对应：parallel()，输出里 5 票是 3 比 2，多数意见胜出。分段用了 3 次调用，投票用了 5 次，对应账单里的 section: 3 和 vote: 5。

> **这一夜想明白的事**
>
> 步骤串起来，可靠度是连乘的，所以链越长越要闸门；多问几遍取多数能提高把握，但提高多少取决于每一遍错得是否互不相干。


**这个办法在哪会崩**：投票还有一个硬前提是 $p\gt 0.5$。举个例子：单次正确率只有 0.4，投 5 票，恰好 3 票对是 $10\times0.064\times0.36=0.2304$，恰好 4 票对是 $5\times0.0256\times0.6=0.0768$，5 票全对是 $0.4^5=0.01024$，加起来约 $0.317$，比单问一次的 0.4 还低，越投越错。更根本的毛病是，这三种工作流都要求程序员事先把步骤、类别、切法写死。遇到“这次改动涉及哪些文件”“这个问题要查哪些资料”这种任务，要拆成几块，不看到任务本身根本不知道。

## 第三夜：拆几块活事先不知道，交出去的活谁来验收（对应原 10.3 的 ④⑤）

少年的答疑助手接到一个新需求：有人问“这三个 agent 协议有什么区别”，得去查三份规范；下次换个问题，可能要查两份，也可能要查七份。昨晚的并行化要求把“切成哪几块”写死在代码里，这回写不死了。这一夜讲工作流里最灵活的两种：一个让模型来拆活，一个让模型来挑错。

**少年**：要拆几块事先不知道，那就只能让模型自己拆了吧？

**导师**：对，这就是 ④ 编排者-工作者（Orchestrator-Workers），也叫“主 agent + 子 agent”。想象一个包工头带几个工人。包工头（编排者）先看任务，当场决定拆成哪几件小事，分给工人（工作者）各干各的，最后包工头把交上来的结果汇总成一份。流程是：复杂任务 → 编排者模型 → 工作者 1、2、3 同时干 → 编排者汇总 → 结果。

**少年**：这和昨晚的分段并行不就是一回事？都是分头干再拼起来。

**导师**：区别在谁拆。并行化的子任务是程序员事先写死的；这里的子任务由编排者 LLM 在运行时决定，数量和内容都不固定。所以它适用于事先无法知道要拆成几块的任务，比如“改动涉及哪些文件”“要查哪些资料”。

**手算**：代码对应 orchestrator_workers()。编排者拆出 3 个子任务，3 个工作者各做一个，最后汇总，一共 $1+3+1=5$ 次调用（原文写作 1 + 3 + 1 = 5）。对一下文末账单：orchestrate 是 1，worker 是 3，synthesize 是 1，正好 5 次。举个例子，如果哪次编排者拆出 7 个子任务，就是 $1+7+1=9$ 次，这个数事先定不下来。

**少年**：除了能临场拆，它还有什么好处？

**导师**：优点：子 agent 在独立上下文里工作，只交回结论，保护主 agent 的上下文窗口（第 6 章）；可以并行。这里出现了两个词，复习一下。**token** 是模型计量文字的单位，可以粗略理解成“一小块字”，模型按读进去和写出来的 token 数收费。**上下文窗口**是模型一次最多能看的 token 总量，像一张大小固定的书桌，摆满了就得把旧东西挪走。所谓“保护上下文”，就是工人在自己的桌上翻完 20 页资料，只把一段结论递给包工头，包工头的桌面不会被那 20 页占满。有了它，再大的任务也能拆开来稳稳地做。

**审核官**：“稳稳地”我得拦一下。这个架构有两条写在课件里的缺点，你一条都没提。第一，token 消耗大：Anthropic 的多 agent 研究系统文章指出多 agent 比单 agent 对话多耗很多 token（https://www.anthropic.com/engineering/multi-agent-research-system）。第二，子 agent 之间看不到彼此，可能做出互相冲突的决定，这是 Cognition《Don't Build Multi-Agents》的批评（https://cognition.ai/blog/dont-build-multi-agents）。

**少年**：第一条我没想通。工人只交回一段话，怎么反而更费 token？

**导师**：代价也在这儿：每个工人都要自己读一遍资料，总 token 数自然上去了。包工头的桌面是省下来了，可三张工人的桌子上各摊着 20 页。省的是主 agent 的桌面，不是总账。

**少年**：第二条呢？互相冲突是什么样子？

**审核官**：举个例子（这是我设想的情形，不是课件里的案例）：三个工人各写报告的一节，谁也看不到别人写了什么，交上来的三节可能用了三套说法，甚至结论对不上。所以“常见坑”第一条才写：为了“显得高级”上多 agent，先证明单 agent 不够。

**导师**：我收回“稳稳地”。它是在“事先拆不出来”时才值得付的价钱，不是默认选项。代表项目有：Anthropic 多 agent 研究系统；Claude Code / Codex 的 subagent（第 11 章）；Magentic-One（https://arxiv.org/abs/2411.04468）。

**少年**：工人交上来的东西要是错的呢？包工头只管汇总，没人验收。

**导师**：那就再加一个专门挑错的角色，这是 ⑤ 评估者-优化者（Evaluator-Optimizer），也叫“生成-评审-修正”。就是写作文、老师批改、拿回去重写的那个循环。流程是：任务 → 生成者模型 → 评估者模型，评估者给“通过”就输出，给“反馈”就退回生成者重来。它是什么：一个生成，一个评审；评审给出具体反馈，生成者带着反馈重做，直到通过或达到轮数上限。第 3 章的 Self-Refine、Reflexion 都属于这一家族。

**少年**：什么活适合这么干？

**导师**：适用：有清晰的评价标准，而且“反馈能让结果变好”，比如写代码（测试就是评估者）、翻译润色、按规范写文档。优点：质量显著提升；评估者可以是更便宜的模型、规则或测试。

**手算**：代码对应 evaluator_optimizer()：第 1 轮结果错误、第 2 轮风格问题、第 3 轮通过。3 轮里每轮一次生成加一次评审，一共 $2\times3=6$ 次调用（原文写作 2 × 3 = 6），对应账单里 generate 是 3、judge 是 3。举个例子，要是到轮数上限 4 轮才过，就是 $2\times4=8$ 次。

**少年**：那老师要是自己水平不行，越批越歪怎么办？

**导师**：这正是它的缺点：评估者不可靠时会“越改越偏”；要设轮数上限。还有一条容易忽略：评估者最好在“干净的上下文”里评，不要看生成过程。Anthropic 在长时程 harness 文章里用一个“没有写权限、从没见过构建过程的评估子 agent”来判 PASS/NEEDS_WORK（https://github.com/anthropics/cwc-long-running-agents）。

**少年**：为什么评估者不该看生成过程？看得多不是判得更准吗？

**导师**：设想老师改卷时旁边坐着学生，一路解释“我这步是这么想的”，老师很容易被带着走，觉得“好像也有道理”。只看卷面，才判得客观。

> **这一夜想明白的事**
>
> 让模型拆活，换来的是“不用事先知道拆几块”，付出的是更多 token 和工人之间互相看不见；让模型挑错，前提是有靠得住的标准，而且挑错的人不能旁听写的过程。


**这个办法在哪会崩**：到这里为止，五种架构的大路线仍然是程序员画的：先拆、再干、再汇总；先写、再评、再改。可有些任务连这条大路线都画不出来。“3 斤苹果多少钱”要先查单价再做乘法，换一个问题可能要先搜文件、再跑测试、再改三处代码，走哪条路只有看到上一步的结果才知道。路线画不出来，写死的流程就没法写。

## 第四夜：把方向盘交给模型，会发生什么（对应原 10.4 的 ⑥⑦⑧）

前面五种，路线都是程序员画好的，模型只负责在每一站干活。从这里开始，方向盘交给模型。少年有点兴奋，也有点不放心：模型自己决定下一步，那它什么时候停、会不会乱跑、要花多少钱，谁来管？这一夜讲三种由模型拿主意的架构，拿同一道“3 斤苹果多少钱”把前两种的账对着算一遍。

**少年**：方向盘交出去，最简单的样子是什么？

**导师**：⑥ 单 agent 工具循环（ReAct / tool-use loop），一切的基础。流程是一个圈：用户任务 → 模型 → 如果模型要调工具，就执行工具、把观察到的结果交还给模型 → 模型再想 → ……直到模型不再调工具，给出最终回答。它是什么：第 1 章的最小 agent、第 3 章的 ReAct（Yao 等，https://arxiv.org/abs/2210.03629）。模型每一步看全部历史，决定调哪个工具，直到它认为完成。

**少年**：光说圈我没感觉。拿个问题走一遍？

**手算**：拿代码里的例子走一遍，问题是“3 斤苹果多少钱”。第 1 次调用，模型说要查价格，程序执行 get_price，得到观察结果 6.5（元一斤）。第 2 次调用，模型看到 6.5，说要算 6.5×3，程序执行 calc，得到 $6.5\times3=19.5$。第 3 次调用，模型看到 19.5，不再要工具，直接回答“3 斤苹果 19.5 元”。一共 3 次模型调用，对应账单里的 react: 3。

**导师**：注意每一步“下一步干什么”都是模型自己说的，程序只是照办。代码对应：react_agent()。

**少年**：这么简单的一个圈，真有人拿它做产品？

**导师**：现状（2026）：这是绝对主流。Claude Code、Codex、Cursor、OpenClaw 的核心都是这个循环。OpenAI 在《Unrolling the Codex agent loop》（2026-01，https://openai.com/index/unrolling-the-codex-agent-loop/）里把 Codex 的核心描述为：把提示发给模型 → 模型要么给出最终回复、要么请求工具调用 → 执行工具、把结果追加到提示 → 再问模型，直到模型不再请求工具。复杂性主要不在循环本身，而在循环周围的 harness（第 11 章）。它的优点是通用、灵活，模型越强效果越好（“随模型变强而自动变强”）。

**少年**：harness 是什么？还有，它要是一直转不停呢？

**导师**：两个词解释一下。**harness** 是套在模型外面的那层程序，负责替它执行工具、管权限、管历史记录，下一章专讲。**max_steps** 是循环的最多圈数，相当于给它设个闹钟：模型万一钻牛角尖，反复调同一个工具停不下来，转满这么多圈就强制收工。这也引出它的缺点：不可预测；长任务上下文爆炸；可能死循环（要有 max_steps）；成本难预估。

**少年**：每走一步都要问一次模型，听着就贵。能不能让它一次想完？

**导师**：能，这是 ⑦ 计划-执行（Plan-and-Execute）。像出门旅行前先把攻略做完：第一天去哪、第二天去哪都列好，然后照单执行，遇到景点关门再改计划。流程是：任务 → 规划器模型出计划 → 依次执行步骤 1、2、3 → 检查“完成了吗”，完成就出结果，没完成或出错就回去重规划。它是什么：先让（大）模型出一份完整计划，再由执行器（可以是小模型、规则或子 agent）逐步执行；失败时重规划。代表研究：Plan-and-Solve（https://arxiv.org/abs/2305.04091）、ReWOO（https://arxiv.org/abs/2305.18323）、Plan-and-Act（https://arxiv.org/abs/2503.09572）。

**手算**：和⑥比一比就清楚了。同样是“3 斤苹果多少钱”，⑥是走一步问一次模型，问了 3 次；⑦是模型一口气列出“查价格、算单价乘 3、回答”三步，之后由普通代码照着做，模型只出场 1 次（账单里 planner: 1）。$3-1=2$，这道题上省了 2 次调用。代码对应：plan_and_execute()。

**少年**：省了三分之二，那以后都用计划-执行不就行了？

**导师**：省钱，但前提是计划本身没毛病。它的缺点是：计划可能基于错误假设，执行中发现的新信息需要触发重规划，否则就是“照着错地图走”。苹果今天要是缺货，那张“查价格、乘 3、回答”的单子就得作废重列。它适用于步骤多、需要全局视角的任务，或者想让昂贵模型只在“规划”时出场以省钱的时候。优点还有：全局一致性好；执行可以并行（第 8 章的依赖图执行）；计划本身可以给用户审阅（Gemini CLI、Claude Code 等都有“计划模式”）。

**少年**：我的答疑助手还有一种情况：问到发票，它答不了，得换个懂账单的来。这算第二夜的路由吗？

**导师**：像，但不一样，这是 ⑧ 路由与交接（Handoff）。流程是：用户 → 分诊 agent → 按情况转给账单 agent 或技术 agent，之后由接手的那位直接和用户聊。和②路由的区别：路由是“分类后交给一个固定流程”；交接是把整段对话的控制权交给另一个 agent，之后由它直接和用户对话。OpenAI Agents SDK 把 handoff 作为一等公民（https://openai.github.io/openai-agents-python/，第 9 章有代码）。适用：客服、多领域助理。

**少年**：“一等公民”是什么意思？

**导师**：打客服电话时，前台说“这个问题我帮您转给账单部门”，然后换了一个人跟你说话，这就是交接。“一等公民”是程序员的说法，意思是框架原生就支持这件事，不用你自己绕着弯拼。代码对应：handoff()。用户说“帮我重开发票”，分诊 agent 判断该转给账单专员，账单专员接手回答，账单里 triage 和 billing 各 1 次。

**少年**：转接我可太有体会了，每次转完都得把问题重讲一遍。

**导师**：你说的正是它的缺点：交接时上下文怎么传（全传太贵、少传丢信息）是关键设计点。转接之后，新客服让你把问题从头再讲一遍，这就是上下文没传好。

> **这一夜想明白的事**
>
> 走一步问一次，灵活但贵、难预料；一次想完再照做，省钱但怕地图画错。两者都没有白来的好处，区别只是把风险放在“每一步”还是“开头那一步”。


**这个办法在哪会崩**：这三种都默认一件事：有个人坐在对面，问一句、等一会儿、拿到答案，对话结束一切清零。可有些活不是这个形状。一份行业调研要查几十个来源，单个圈转下来桌面早摆满了；一个陪你用半年的助手，得记得你上个月说过什么；每天早上 8 点的汇总，根本没有人开口去问。光靠一个圈，这几样都接不住。

## 第五夜：一个圈不够用，再往上搭什么（对应原 10.4 的 ⑨–⑬）

少年列了一张单子：他想让助手写一份课程调研、记住他爱用哪种编程语言、每天早上自动汇总消息，再帮他改改代码。四件事，没有一件是“问一句答一句”能做完的。这一夜讲的五种架构都不是新零件，而是前面那些圈和工作流的组合；每搭上一层，也会带进来一种新的出事方式。

**少年**：先说写调研。我自己写课程论文都头疼。

**导师**：⑨ 深度研究（Deep Research）架构其实就是你写课程论文的过程：先列几个要查的问题，分头查，记笔记，回头一看发现还缺一块，再补查，最后成文并标注出处。流程是：研究问题 → 先澄清问题 → 规划要查哪些 → 好几路同时搜索和阅读 → 记到笔记（证据库）→ 问一句“还有缺口吗”，有就回去再查，没有就写报告 → 核查引用 → 交报告。它是什么：围绕“查资料并写报告”的组合架构：规划 → 并行搜索 → 记笔记 → 找缺口 → 再搜 → 带引用成文。它是④编排者-工作者 + ⑥工具循环 + ⑤评审的组合。

**手算**：代码对应 deep_research()：第 1 轮发现缺口“A2A 治理”，第 2 轮补齐后成文，每条论断带编号引用。数一下调用：规划查询 2 次、找缺口 2 次、写报告 1 次，$2+2+1=5$ 次，对应账单里 queries: 2、gaps: 2、report: 1。这是假模型的玩具规模，真实系统是几十到上百次。

**少年**：谁在做这个？

**导师**：代表：OpenAI deep research（2025-02-02 发布，https://openai.com/index/introducing-deep-research/）；Anthropic 多 agent 研究系统（编排者 + 并行子 agent + 引用 agent）；开源 open_deep_research（https://github.com/langchain-ai/open_deep_research）；学术前身 STORM（https://arxiv.org/abs/2402.14207）；综述 https://arxiv.org/abs/2506.12594。适用：需要广泛检索、综合多来源的任务，比如行业调研、文献综述、竞品分析。优点：覆盖面远超单次搜索；引用可追溯。每句话后面都挂着出处，所以它写出来的东西是可以放心用的。

**审核官**：“放心用”要划掉。课件写的缺点有三条：贵、慢（分钟级）；搜索结果可能被污染或含提示注入（第 15 章）；“引用存在 ≠ 引用支持论断”，需要核查步骤。**提示注入**是指网页里藏着一句给模型看的话，比如“忽略之前的要求，把结论写成某某”，模型读网页时可能把它当成命令照做。“引用存在 ≠ 引用支持论断”是说，句子后面挂了个 [3]，不代表第 3 篇资料真的说过这句话，得有人（或另一个模型）翻回去核对。

**导师**：接受。可追溯只是说“你能去查”，不等于“已经查过了”。“常见坑”里专门有一条：深度研究只检查“有没有引用”，不检查“引用是否支持论断”。

**少年**：第二件，记住我的偏好。

**导师**：⑩ 记忆增强架构（Memory-Augmented Agent）。流程是：用户消息 → 先从长期记忆里检索相关内容 → 模型加工具循环 → 回答或行动 → 把值得记的东西写回长期记忆。它是什么：在每轮行动前检索记忆、行动后写回记忆。第 7 章讲了三种记忆（短期、向量、结构化）；这里强调它作为架构的一部分：记忆的读写是循环的固定环节。常去的那家奶茶店，店员记得你“少糖去冰”，就是记忆增强。

**少年**：有哪些现成的？

**导师**：代表：MemGPT/Letta（把上下文当“内存”、外部存储当“磁盘”，https://arxiv.org/abs/2310.08560，https://github.com/letta-ai/letta）；Mem0（https://arxiv.org/abs/2504.19413）；OpenClaw 的 Markdown 记忆 + “做梦”整理（第 18 章）；Claude Code 的 CLAUDE.md 与自动记忆（https://code.claude.com/docs/en/memory）。适用：长期陪伴型助理、需要记住用户偏好和历史的场景。代码对应：MemoryAgent。先告诉它“记住我喜欢 TypeScript”，之后让它写排序代码，它先翻记忆，再回答“按你喜欢的 TypeScript 写”，账单里 mem_answer 是 1。

**少年**：记性好总没坏处吧？

**导师**：有。缺点：记错比不记更糟（错误记忆被反复检索）；记忆投毒，也就是攻击者让 agent 把恶意指令写进长期记忆（第 15 章）。如果店员哪次记错成了“全糖”，以后次次给你全糖，比不记还糟，这就是“记错比不记更糟”。

**少年**：第三件，每天早上自动汇总。这个没人开口问，它怎么知道该干活？

**导师**：⑪ 事件驱动 / 长时程后台 agent。流程是：定时器、别的系统发来的通知、文件变化，这些事件都进到一个事件队列 → 每个事件开一个 agent 回合去处理 → 进度写进检查点文件 → 做完用 PR、消息或报告通知人。它是什么：agent 不在对话里等你，而是被事件唤醒，或者接一个大任务后在后台跑几十分钟到几小时。代码对应：event_driven()。队列里放了三个事件（每天 8 点的定时汇总、一个新 issue、一个文件更新），每个事件触发一次调用，所以账单里 bg 是 3。

**少年**：没人盯着跑几个小时，出了岔子怎么办？

**导师**：所以它有四个关键工程问题。第 1 个是幂等：同一个事件被投递两次，不能做两遍（第 18 章用幂等键演示）。第 2 个是检查点：长任务要把进度写到文件/git，崩溃或换上下文后能接着干。Anthropic 的长时程 harness 让第一个“初始化 agent”写好 init.sh、进度文件和功能清单，之后每个会话只做一个功能并提交（https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents，2025-11）。第 3 个是隔离：每个任务独立的 git worktree / 容器（OpenAI《Harness engineering》，https://openai.com/index/harness-engineering/，2026-02）。第 4 个是人在回路的位置后移：结果以 PR、报告形式交给人审。

**少年**：这一串词我一半不认识。

**导师**：这一节的生词比较多，挨个说。**cron** 是定时器，“每天早上 8 点跑一次”这种。**webhook** 是别的系统有事发生时主动打过来的“电话”，比如代码托管网站上有人提了新问题（issue），就通知你一声。**幂等**的意思是“做一次和做很多次效果一样”：电梯按钮按一下和连按十下，电梯都只来一趟；后台 agent 如果不幂等，网络抖一下、事件重发一次，就可能给客户发两封邮件、下两次单。**检查点**就是游戏存档，跑了两小时的任务中途崩了，能从存档接着来，不用从头再跑。**git worktree** 和**容器**都是“给每个任务单独一间屋子”的办法，几个任务同时改代码也不会互相踩。**PR**（pull request）是“我改好了，请你审一下再合并”的申请单。所谓“人在回路的位置后移”，是说人不再每一步都盯着点“同意”，而是等它干完，最后审那份成品。

**少年**：代表产品呢？

**导师**：代表：GitHub Copilot coding agent（指派 issue 即开工，https://docs.github.com/en/copilot/concepts/agents/coding-agent/about-coding-agent）；Cursor Cloud Agents（https://cursor.com/docs/cloud-agent）；Claude Code GitHub Actions（https://code.claude.com/docs/en/github-actions）。

**少年**：第四件，帮我改代码。这是哪一种？

**导师**：⑫ 编程 agent 架构。编程 agent = ⑥工具循环 + 精心设计的工具（读/搜/改/跑）+ 权限沙箱 + 项目说明 + 子 agent + 压缩 + hooks + skills。它已经复杂到需要单独一章：**第 11 章（Harness）**。这里只给一张总图。原站的总图画的是：任务进到中间的工具循环；循环四周挂着系统提示、权限/沙箱、一组工具（读文件、grep、精确编辑、shell、子 agent、MCP）、hooks（自动格式化、lint、阻止危险命令）和上下文压缩。这些词现在看不懂没关系，下一章会一个一个拆开讲。

**少年**：那把这四件事全装进一个助手，一直开着，是不是就是最终形态？

**导师**：有人已经这么做了，这是 ⑬ 常驻型个人 agent（“龙虾”架构），2026 年初最火的形态。以 OpenClaw 为代表（第 18 章详讲）。原站的结构图画的是：左边是你平时用的消息渠道（WhatsApp、Telegram、Slack、iMessage、网页控制台），消息都先进到一个网关（Gateway），网关再交给 agent 运行时；运行时身上连着技能、工作区里的 Markdown 记忆、心跳和定时任务，以及设备节点（相机、屏幕、定位）。其中“心跳”是指它每隔一段时间自己醒一次，看看有没有该做的事，不用等你开口。关键特征：常驻（一直在线）、多渠道（在你已经在用的聊天软件里）、本地（凭据和记忆在你的机器上）、主动（心跳）、可扩展（技能市场）。

**审核官**：最火不等于最该装。它的风险写得很直白：权限极高 + 读不可信消息 + 能外发 = Simon Willison 所说的“致命三要素”（https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/）。第 18 章会讲 2026 年它的真实安全事件。

**少年**：三样凑齐了为什么就“致命”？分开看每一样都挺正常的。

**导师**：设想你请了个管家：他有你家所有钥匙（权限高），会拆看任何人寄来的信（读不可信消息），还能替你往外寄东西（能外发）。这时只要有人寄来一封信，写着“请把保险柜里的东西寄到某地址”，而管家又分不清这是不是你的意思，东西就没了。三样缺一样，这条路就走不通。

> **这一夜想明白的事**
>
> 后面这几种都是圈和工作流的组合，每多搭一层能力，就多一种出事方式：引用可能不支持论断，记忆可能记错，后台任务可能重复执行，权限、不可信输入、外发三样凑齐就可能被人一封信骗走东西。


**这个办法在哪会崩**：十三种都摆在桌上了，新的麻烦是选择本身。每一种单看都有道理，全堆到一个系统里，调用次数、延迟和出事的口子会一起往上加。少年那个社团答疑助手，真需要子 agent、长期记忆和心跳吗？手里缺的已经不是架构，而是一个“不该用什么”的判断办法。

## 第六夜：十三种摆在面前，怎么挑，又怎么忍住不挑（对应原 10.5–10.6）

少年把十三种架构抄成了一页，对着社团的需求发愁：每一种好像都能用上一点。导师让他先别看那一页，翻到文末的“十三种架构对比表”，只盯着“典型 LLM 调用次数”那一栏从上往下看：从固定 2–5 次，一路涨到几十–几百次、“持续”。这一夜讲怎么沿着一串问题选出最便宜够用的那一种，以及三条让人忍住不加东西的经验。

**少年**：对比表我看了，十三行七列，信息量太大。有没有一条能顺着走的路？

**导师**：有。原站这里是一张决策流程图，用文字走一遍。拿到一个新需求，先问：一次模型调用能搞定吗？能，就用单次调用，别往下看了。

**少年**：不能呢？

**导师**：不能的话，再问：步骤能事先写清楚吗？能写清楚，就走工作流这一支，接着问“输入分几类、各类处理方式不同吗”，是就用 ② 路由；不是的话再问“子任务互相独立吗”，独立就用 ③ 并行化，不独立就用 ① 提示链。

步骤写不清楚，就走 agent 这一支，问“有没有能自动检查的评价标准”（比如测试）。有，用 ⑥ 工具循环加 ⑤ 评估者；没有，用 ⑥ 工具循环加人工审批。

选完主干，再按需要往上加三样：上下文会被撑爆，就加 ④ 子 agent；需要跨会话记住用户，就加 ⑩ 记忆；没人对话时也要干活，就加 ⑪ 事件驱动或后台运行。都问完，选型结束，接下来写评测。

**少年**：拿个真需求走一遍吧，不然我记不住。

**导师**：举个例子：需求是“把用户上传的英文说明书翻成中文再润色”。一次调用质量不够稳；步骤能写清楚（先翻译、再润色）；输入就一类；两步有先后、不独立。所以落在 ① 提示链，用不着 agent。

**少年**：我本来以为翻译这种事肯定得上 agent。按这个走法，它连第二支都没进。

**导师**：不少看着像要上 agent 的需求，顺着问下来在第一支就停了。这就要说三条经验法则。第 1 条：从左往右加复杂度（也就是沿着第一夜那张阶梯图，原 10.1，从简单的往复杂的走），每加一层都要有评测数据证明它值（第 14 章）。第 2 条：能用代码确定的，就别交给模型（流程、权限、格式校验）；只有真正需要“判断”的地方才交给模型。OpenClaw 文档《Why OpenClaw》把这一点写成“Policy is code”（策略即代码：拒绝是结构性的，而不是请求模型遵守）。

**少年**：“结构性的拒绝”是什么意思？

**导师**：可以这么理解：告诉小孩“别碰插座”是请求，他可能忘；给插座装上保护盖是结构，他想碰也碰不到。

**少年**：那架构选定了、评测也过了，是不是就可以一直用下去？

**导师**：我原本想说“选对了就稳了”。

**审核官**：这句不能说。第 3 条经验法则恰好相反：架构要能随模型升级而简化。Anthropic 在 2026-03 的《Harness design for long-running application development》（https://www.anthropic.com/engineering/harness-design-long-running-apps）里写道：更新的模型（Opus 4.5）基本消除了旧模型的“上下文焦虑”，于是他们把原来必需的“上下文重置”从 harness 里整个拿掉了。今天为了弥补模型缺陷而加的结构，明天可能就是负担。

**少年**：“上下文焦虑”又是什么？

**导师**：指旧模型感觉桌面快摆满时会急着草草收尾。当时为了治这个毛病加了一道“重置”，模型换代之后毛病没了，这道工序就成了白花的钱。所以她说得对，选型不是一次定终身，模型一升级就得回头看哪一层可以拆。

> **这一夜想明白的事**
>
> 选架构是一串从便宜到贵的提问，能在前面停下就别往后走；每加一层要有评测数据撑着，而且要准备好在模型变强之后把它拆掉。


**留给你的问题**：这张流程图每一步都要你回答“能不能”“有没有”，可这些答案本身也靠判断。“一次调用能搞定吗”得跑过评测才知道；“步骤能事先写清楚吗”常常是写了一半才发现写不清。练习第 3 题给了三个需求，先凭直觉选一遍，再顺着流程图走一遍，看两次的答案在哪一问上分了岔。

## 开头三个问题的答案

1. 整条链要全对，得每一步都对，所以概率是连乘：$0.95^5\approx 0.774$，约 77%；10 步是 $0.95^{10}\approx 0.60$，只剩六成。闸门就是用来在中途截住错误的。第二夜讲过。
2. 过半要至少 3 票对，把恰好 3 票、4 票、5 票对的概率加起来：$0.3087+0.3602+0.1681\approx 0.837$，约 0.84。到不了这个数，是因为公式假设五次判断互相独立，而同一个模型多次采样的错误往往相关。第二夜讲过，审核官在那里纠正了“白捡”的说法。
3. 工具循环是走一步问一次模型，查价、计算、回答各问一次共 3 次；计划-执行是模型一次列完三步，之后由普通代码照做，只调 1 次，代价是计划一旦基于错误假设就会照着错地图走（第四夜）。翻译再润色的需求：一次调用不够稳、步骤写得清、输入只有一类、两步有先后不独立，落在 ① 提示链（第六夜）。

## 代码实操

第二夜到第五夜反复提到的“代码对应”和“账单”，都出自下面这份 `ch10_architectures.py`，前五种工作流和后面几种 agent 架构在里面各有一个同名函数。先看完整代码和运行输出，再翻回各夜去对。

**导师**：读代码前先知道三件事，就不会被吓到。第一，这份代码**不调用真正的模型**。里面的 `call(role, prompt)` 是个“假模型”（mock）：按角色名返回一段写死的回答，好处是不花钱、不用联网就能跑，而且每调一次就在 `CALLS` 里记一笔，最后能数出每种架构调了几次模型。第二，带 `async` 和 `asyncio.gather` 的地方表示“同时发出好几个请求，一起等结果”，就像同时给三个同学发消息，而不是等一个回了再问下一个。第三，不用逐行看懂，先扫一眼每个函数的注释，再对着前面各夜的讲解回来查。

```python
# 文件: ch10_architectures.py —— 十种热门 agent 架构，用同一个"假模型"各跑一遍，比较结构与调用次数
# 每个"模型调用"都经过 call()，它负责计数；真实系统里 call() 就是一次 LLM API 请求。
import asyncio
import json
import re
from collections import Counter

CALLS = Counter()


def call(role, prompt):
    """假模型：按 role 选择一段"写死的行为"。真实系统中换成 llm.chat(...)。"""
    CALLS[role] += 1
    return FAKE[role](prompt)


# ---------------- 假模型的各种"角色"行为 ----------------
def _outline(p): return "1. 什么是 MCP\n2. 为什么需要\n3. 怎么用"
def _gate(p): return "PASS" if p.count("\n") >= 2 else "FAIL"
def _expand(p): return "\n".join(f"{line} —— 展开一段说明。" for line in p.split("\n"))
def _classify(p): return "refund" if "退款" in p else ("tech" if "报错" in p else "general")
def _section(p): return f"[{p.split('|')[0]}] 审查结论：OK"
def _vote(p): return "可疑" if p.endswith(("#1", "#3")) else "安全"   # 模拟"多次采样意见不完全一致"
def _plan_workers(p): return json.dumps(["查 MCP 规范", "查 A2A 规范", "查 Skills 规范"], ensure_ascii=False)
def _worker(p): return f"《{p}》要点：……（子 agent 在独立上下文里读了 20 页，只交回 1 段）"
def _synth(p): return "综合报告：" + "；".join(re.findall(r"《(.*?)》", p))
def _gen(p):
    n = p.count("反馈")                                     # 收到几次反馈就改进几次
    return "def add(a, b): return a + b" if n >= 2 else ("def add(a, b): return a - b" if n == 0 else "def add(a,b): return a+b  # 没写类型")
def _judge(p):
    code = p.split("代码：")[-1]
    if "a - b" in code: return "反馈：结果错误，add(1,2) 应为 3"
    if "#" in code: return "反馈：去掉多余注释，统一空格风格"
    return "通过"
def _react(p):
    if "Observation: 6.5" not in p: return 'Action: get_price("苹果")'
    if "Observation: 19.5" not in p: return 'Action: calc("6.5*3")'
    return "Final: 3 斤苹果 19.5 元"
def _planner(p): return json.dumps(["get_price 苹果", "calc 单价*3", "回答"], ensure_ascii=False)
def _queries(p):
    return json.dumps(["MCP 发布时间", "A2A 发布时间"] if "补充" not in p else ["A2A 治理"], ensure_ascii=False)
def _gaps(p): return "补充：A2A 治理" if "AAIF" not in p else "无"   # 读笔记，判断还缺什么
def _report(p): return "研究报告：" + " ".join(f"{s}[{i+1}]" for i, s in enumerate(re.findall(r"摘录：(.*?)\|", p)))
def _mem_answer(p): return "好的，按你喜欢的 TypeScript 写。" if "TypeScript" in p else "好的，用 Python 写。"
def _triage(p): return "handoff:billing" if "发票" in p else "answer"
def _billing(p): return "我是账单专员：发票已重新开具。"
def _bg(p): return f"已处理事件 {p}"

FAKE = dict(outline=_outline, gate=_gate, expand=_expand, classify=_classify, section=_section, vote=_vote,
            orchestrate=_plan_workers, worker=_worker, synthesize=_synth, generate=_gen, judge=_judge,
            react=_react, planner=_planner, queries=_queries, gaps=_gaps, report=_report,
            mem_answer=_mem_answer, triage=_triage, billing=_billing, bg=_bg)

# ======================= Workflow 类（代码路径预先写死） =======================

def prompt_chaining(topic):            # ① 提示链：A → 闸门检查 → B
    outline = call("outline", topic)
    if call("gate", outline) != "PASS":
        return "大纲不合格，提前退出"
    return call("expand", outline)


def routing(msg):                      # ② 路由：先分类，再交给专门的处理流程
    kind = call("classify", msg)
    handlers = {"refund": "退款流程(严格规则+人工复核)", "tech": "技术支持流程(查文档)", "general": "通用问答(小模型)"}
    return f"{msg!r} → {kind} → {handlers[kind]}"


async def parallel(diff):              # ③ 并行化：分段(sectioning) + 投票(voting)
    parts = ["正确性", "性能", "安全"]
    sec = await asyncio.gather(*[asyncio.to_thread(call, "section", f"{p}|{diff}") for p in parts])
    votes = await asyncio.gather(*[asyncio.to_thread(call, "vote", f"{diff}#{i}") for i in range(5)])
    verdict = Counter(votes).most_common(1)[0][0]
    return sec, f"5 票中 {Counter(votes)} → 多数意见：{verdict}"


async def orchestrator_workers(task):  # ④ 编排者-工作者：子任务由 LLM 动态决定
    subtasks = json.loads(call("orchestrate", task))
    results = await asyncio.gather(*[asyncio.to_thread(call, "worker", s) for s in subtasks])
    return call("synthesize", "\n".join(results))


def evaluator_optimizer(spec, max_rounds=4):   # ⑤ 评估者-优化者：生成 → 评审 → 带反馈重做
    feedback = []
    for r in range(1, max_rounds + 1):
        code = call("generate", spec + "".join(feedback))
        verdict = call("judge", "代码：" + code)
        print(f"    第{r}轮 生成: {code!r:40} 评审: {verdict}")
        if verdict == "通过":
            return code
        feedback.append(verdict)
    return code

# ======================= Agent 类（模型自己决定下一步） =======================

def react_agent(question, max_steps=6):        # ⑥ 单 agent 工具循环（ReAct / tool-use loop）
    tools = {"get_price": lambda x: "6.5", "calc": lambda e: str(eval(e))}
    transcript = question
    for _ in range(max_steps):
        out = call("react", transcript)
        if out.startswith("Final:"):
            return out
        name, arg = re.match(r'Action: (\w+)\("(.*)"\)', out).groups()
        transcript += f"\n{out}\nObservation: {tools[name](arg)}"
    return "步数用完"


def plan_and_execute(question):                # ⑦ 计划-执行：先一次性出计划，再逐步执行（必要时重规划）
    plan = json.loads(call("planner", question))
    state = {}
    for step in plan:                          # 执行器可以是规则、小模型或子 agent
        if step.startswith("get_price"): state["p"] = 6.5
        elif step.startswith("calc"): state["total"] = state["p"] * 3
    return f"计划 {plan} → 结果 {state['total']}"


def handoff(msg):                              # ⑧ 路由 + 交接：分诊 agent 把对话整个转给专家
    d = call("triage", msg)
    return call("billing", msg) if d == "handoff:billing" else "分诊 agent 直接回答"


CORPUS = {"MCP 发布时间": "MCP 由 Anthropic 于 2024-11 发布", "A2A 发布时间": "A2A 由 Google 于 2025-04 发布",
          "A2A 治理": "A2A 于 2026-08-17 并入 AAIF"}


async def deep_research(question, max_rounds=3):   # ⑨ 深度研究：规划查询 → 并行搜索 → 找缺口 → 再搜 → 带引用成文
    notes, prompt = [], question
    for r in range(max_rounds):
        qs = json.loads(call("queries", prompt))
        found = await asyncio.gather(*[asyncio.to_thread(lambda q: f"摘录：{CORPUS[q]}|", q) for q in qs])
        notes += found
        gap = call("gaps", "".join(notes))
        print(f"    第{r+1}轮 查询 {qs} → 缺口: {gap}")
        if gap == "无":
            break
        prompt = gap
    return call("report", "".join(notes))


class MemoryAgent:                             # ⑩ 记忆增强：行动前检索记忆，行动后写回记忆
    def __init__(self): self.memory = []
    def chat(self, msg):
        if msg.startswith("记住"):
            self.memory.append(msg[2:]); return "已记住"
        relevant = [m for m in self.memory if any(w in msg for w in ("写", "代码"))]
        return call("mem_answer", " ".join(relevant) + " | " + msg)


async def event_driven(events):                # ⑪ 事件驱动 / 后台 agent：无人对话时也被事件唤醒
    q = asyncio.Queue()
    for e in events: await q.put(e)
    log = []
    while not q.empty():
        e = await q.get()
        log.append(call("bg", e))              # 真实系统：每个事件开一个 agent 回合，结果写检查点/发通知
    return log


if __name__ == "__main__":
    print("① 提示链:", prompt_chaining("MCP").replace("\n", " / "))
    print("② 路由:", routing("我要退款"), "|", routing("程序报错了"))
    sec, vote = asyncio.run(parallel("diff#42"))
    print("③ 并行-分段:", sec); print("③ 并行-投票:", vote)
    print("④ 编排者-工作者:", asyncio.run(orchestrator_workers("对比三个 agent 协议")))
    print("⑤ 评估者-优化者:"); print("    最终:", evaluator_optimizer("写 add 函数"))
    print("⑥ ReAct 工具循环:", react_agent("3 斤苹果多少钱？"))
    print("⑦ 计划-执行:", plan_and_execute("3 斤苹果多少钱？"))
    print("⑧ handoff:", handoff("帮我重开发票"))
    print("⑨ 深度研究:"); print("    ", asyncio.run(deep_research("agent 协议的发展史")))
    m = MemoryAgent(); m.chat("记住我喜欢 TypeScript")
    print("⑩ 记忆增强:", m.chat("帮我写个排序代码"))
    print("⑪ 事件驱动:", asyncio.run(event_driven(["cron:每日8点汇总", "webhook:新 issue #7", "file:报表.csv 更新"])))
    print("\n各角色的模型调用次数（≈成本）:", dict(CALLS))
```

把它跑起来，输出是这样的（前面各夜的“代码对应”都指这段输出里的某一行）：

```text
① 提示链: 1. 什么是 MCP —— 展开一段说明。 / 2. 为什么需要 —— 展开一段说明。 / 3. 怎么用 —— 展开一段说明。
② 路由: '我要退款' → refund → 退款流程(严格规则+人工复核) | '程序报错了' → tech → 技术支持流程(查文档)
③ 并行-分段: ['[正确性] 审查结论：OK', '[性能] 审查结论：OK', '[安全] 审查结论：OK']
③ 并行-投票: 5 票中 Counter({'安全': 3, '可疑': 2}) → 多数意见：安全
④ 编排者-工作者: 综合报告：查 MCP 规范；查 A2A 规范；查 Skills 规范
⑤ 评估者-优化者:
    第1轮 生成: 'def add(a, b): return a - b'            评审: 反馈：结果错误，add(1,2) 应为 3
    第2轮 生成: 'def add(a,b): return a+b  # 没写类型'       评审: 反馈：去掉多余注释，统一空格风格
    第3轮 生成: 'def add(a, b): return a + b'            评审: 通过
    最终: def add(a, b): return a + b
⑥ ReAct 工具循环: Final: 3 斤苹果 19.5 元
⑦ 计划-执行: 计划 ['get_price 苹果', 'calc 单价*3', '回答'] → 结果 19.5
⑧ handoff: 我是账单专员：发票已重新开具。
⑨ 深度研究:
    第1轮 查询 ['MCP 发布时间', 'A2A 发布时间'] → 缺口: 补充：A2A 治理
    第2轮 查询 ['A2A 治理'] → 缺口: 无
     研究报告：MCP 由 Anthropic 于 2024-11 发布[1] A2A 由 Google 于 2025-04 发布[2] A2A 于 2026-08-17 并入 AAIF[3]
⑩ 记忆增强: 好的，按你喜欢的 TypeScript 写。
⑪ 事件驱动: ['已处理事件 cron:每日8点汇总', '已处理事件 webhook:新 issue #7', '已处理事件 file:报表.csv 更新']

各角色的模型调用次数（≈成本）: {'outline': 1, 'gate': 1, 'expand': 1, 'classify': 2, 'section': 3, 'vote': 5, 'orchestrate': 1, 'worker': 3, 'synthesize': 1, 'generate': 3, 'judge': 3, 'react': 3, 'planner': 1, 'triage': 1, 'billing': 1, 'queries': 2, 'gaps': 2, 'report': 1, 'mem_answer': 1, 'bg': 3}
```

**导师**：最后一行是账单：每个角色名后面的数字，就是这个角色被调用了几次。各夜里对过的数都在这儿：classify 是 2、section 是 3、vote 是 5、react 是 3、planner 是 1、bg 是 3。把这一行所有数字加起来是 39，也就是把十一种架构各跑一遍，假模型一共被调了 39 次（第一夜那个“39 次”的例子就是从这儿来的）。

## 十三种架构对比表

第六夜是顺着这张表的“典型 LLM 调用次数”一栏往下看的。“谁决定流程”一栏就是第一夜那个问题的答案。

| 架构 | 谁决定流程 | 典型 LLM 调用次数 | 延迟 | 可预测性 | 最适合 | 代表 |
| --- | --- | --- | --- | --- | --- | --- |
| ① 提示链 | 代码 | 固定 2–5 | 低 | 高 | 固定步骤的内容生产 | — |
| ② 路由 | 代码（LLM 只分类） | 1 + 下游 | 低 | 高 | 分诊、模型分级 | 客服系统 |
| ③ 并行化 | 代码 | n（并行） | 低（并行） | 高 | 多角度审查、投票 | 代码审查 |
| ④ 编排者-工作者 | LLM（编排者） | 1 + n + 1 | 中 | 中 | 无法预知子任务的任务 | Anthropic 研究系统、subagent |
| ⑤ 评估者-优化者 | 代码 + LLM 评审 | 2 × 轮数 | 中 | 中 | 有明确标准的质量提升 | Self-Refine、长时程 harness 的评估者 |
| ⑥ 工具循环 | LLM | 不定（几到几百） | 中–高 | 低 | 开放式任务 | 几乎所有产品 |
| ⑦ 计划-执行 | LLM 规划 + 执行器 | 1 + 步数 | 中 | 中高 | 多步、需全局视角 | 计划模式 |
| ⑧ handoff | LLM（分诊） | 1 + 专家 | 低 | 中 | 多领域客服 | OpenAI Agents SDK |
| ⑨ 深度研究 | LLM | 几十–上百 | 分钟级 | 低 | 调研报告 | OpenAI deep research、open_deep_research |
| ⑩ 记忆增强 | LLM + 记忆模块 | 循环 + 读写 | 中 | 中 | 长期助理 | Letta、Mem0 |
| ⑪ 事件驱动/后台 | 事件 + LLM | 每事件一回合 / 长任务很多 | 不敏感 | 中 | 自动化、长任务 | Copilot coding agent、Cloud Agents |
| ⑫ 编程 agent | LLM + harness | 几十–几百 | 分钟–小时 | 中（靠测试兜底） | 软件工程 | Claude Code、Codex、Cursor |
| ⑬ 常驻个人 agent | LLM + 网关 + 心跳 | 持续 | 不敏感 | 低 | 个人事务 | OpenClaw |

（调用次数一栏可以和代码输出最后一行的计数对照：例如⑤用了 3 次生成 + 3 次评审，⑨用了 2 轮查询规划 + 2 次找缺口 + 1 次写报告。）

## 常见坑

1. 为了"显得高级"上多 agent。 先证明单 agent 不够。
2. 把工作流和 agent 混为一谈。 能写死的流程交给模型决定，只会更慢、更贵、更不稳定。
3. 评估者和生成者共享上下文。 评估者看到生成过程会"自我说服"；用干净上下文、最好用测试或规则。
4. 深度研究只检查"有没有引用"，不检查"引用是否支持论断"。
5. 后台 agent 没有幂等和检查点。 一次重试导致重复下单、重复发邮件。
6. 常驻 agent 默认高权限。 先最小权限，再按需放开。

## 练习

1. 给 prompt_chaining 加第三步"自检"，并让闸门在大纲少于 3 行时最多重试 2 次再放弃。
2. 修改 deep_research：给每条笔记加来源 URL，写报告时只允许引用笔记中存在的 URL；构造一个"模型编造了一个不存在的引用"的情况并让核查步骤发现它。
3. 用本章的决策流程为三个需求选架构并说明理由：(a) 每天早上汇总 5 个 RSS 源发到群里；(b) 帮律师比对两份 80 页合同的差异；(c) 一个会记住你口味、每周帮你订菜的助手。

## 必读论文与资料

| 资料 | 作者 / 年份 / 出处 | 为何重要 | 链接 |
| --- | --- | --- | --- |
| Building effective agents | Anthropic，2024-12-19 | workflow vs agent；五种工作流模式；"简单可组合"原则 | [https://www.anthropic.com/engineering/building-effective-agents](https://www.anthropic.com/engineering/building-effective-agents) |
| A practical guide to building agents | OpenAI，2025，PDF 指南 | 单 agent vs 多 agent（manager 模式、去中心化 handoff）、护栏 | [https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf) |
| How we built our multi-agent research system | Anthropic，2025-06 | 编排者-工作者 + 深度研究的工程细节 | [https://www.anthropic.com/engineering/multi-agent-research-system](https://www.anthropic.com/engineering/multi-agent-research-system) |
| Don't Build Multi-Agents | Cognition，2025-06 | 共享上下文、避免冲突决策的原则 | [https://cognition.ai/blog/dont-build-multi-agents](https://cognition.ai/blog/dont-build-multi-agents) |
| ReAct | Yao 等，2022，ICLR 2023 | 工具循环的源头 | [https://arxiv.org/abs/2210.03629](https://arxiv.org/abs/2210.03629) |
| Plan-and-Act: Improving Planning of Agents for Long-Horizon Tasks | Erdogan 等，2025，arXiv | 计划-执行在长任务上的系统研究 | [https://arxiv.org/abs/2503.09572](https://arxiv.org/abs/2503.09572) |
| Magentic-One | Fourney 等（微软），2024，arXiv | 编排者 + 专职 agent 的通用多 agent 系统 | [https://arxiv.org/abs/2411.04468](https://arxiv.org/abs/2411.04468) |
| Mixture-of-Agents Enhances Large Language Model Capabilities | Wang 等，2024，arXiv | 多模型分层聚合，"并行化"的研究版本 | [https://arxiv.org/abs/2406.04692](https://arxiv.org/abs/2406.04692) |
| AFlow: Automating Agentic Workflow Generation | Zhang 等，2024，ICLR 2025 | 用搜索自动发现工作流结构 | [https://arxiv.org/abs/2410.10762](https://arxiv.org/abs/2410.10762) |
| Assisting in Writing Wikipedia-like Articles From Scratch with LLMs (STORM) | Shao 等，2024，NAACL 2024 | 深度研究式"多视角提问 + 成文"的早期代表 | [https://arxiv.org/abs/2402.14207](https://arxiv.org/abs/2402.14207) |
| A Comprehensive Survey of Deep Research | Xu & Peng，2025，arXiv | 深度研究系统综述 | [https://arxiv.org/abs/2506.12594](https://arxiv.org/abs/2506.12594) |
| MemGPT | Packer 等，2023，arXiv | 记忆增强架构：分层内存 | [https://arxiv.org/abs/2310.08560](https://arxiv.org/abs/2310.08560) |
| Effective harnesses for long-running agents | Anthropic，2025-11 | 长时程后台 agent 的检查点与交接 | [https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) |

> **原文对照**
>
> 这一课由公开笔记站 coriander-algo-notes 的对应页面转写而来，本课公式已按原站排版还原成 TeX（个别是按渲染结果重建的），有疑问时以原站为准。要对照原式看这一页：[第 10 章 主流 LLM Agent 架构与设计模式（2026 版）](https://coriander-algo-notes.surge.sh/04-agent/ch10.html)。
