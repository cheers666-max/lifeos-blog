---
title: "Agent 全景：一张地图、最新动态与阅读路线（2026-10）"
date: "2026-12-13"
draft: false
description: "这一页不重讲基础，只做三件事：一张地图把每个子方向指到已有章节；补上各章没覆盖到的 2026 年 8–10 月最新动…"
summary: "这一页不重讲基础，只做三件事：一张地图把每个子方向指到已有章节；补上各章没覆盖到的 2026 年 8–10 月最新动…"
tags: ["全景导读"]
series: ["算法与 AI 系统笔记"]
series_order: 105
weight: 105
math: true
ShowToc: true
TocOpen: false
---

Agent 这一部分有二十来章，新词一个接一个，这一课要解决的问题是：先看哪一块、哪个词归哪一章、最近三个月又冒出了什么。这一课是一场深夜长谈的开场：少年刚上大学，导师把 Agent 的整张地图摊在桌上陪他认路，讲到最新动态里的分数时，审核官会进来提醒一句这些数字的出处。这一页是资料性质的导览，所以三个人只在每一块前面聊几句，表格和清单原样摆着。

> **提示**
>
> 这一页**不重讲基础**，只做三件事：一张地图把每个子方向指到已有章节；补上各章没覆盖到的 **2026 年 8–10 月最新动态**；给一条阅读路线。日期按官方页面或 arXiv/GitHub 时间；只在聚合站/媒体上看到的标「二手」。截至 2026-10-27。


## 读完这课你能回答这三个问题

1. 某个 agent 单次成功率 90%，同一个任务连做 4 次全对的概率是多少？pass^k 这个指标想暴露什么？
2. 新闻里说某个模型在 Terminal-Bench 4.0 上从 21.5% 涨到 50.3%，这个数字该信几分？“厂商自报”和“二手”各是什么意思？
3. 二十来章没时间全读，想尽快动手做一个小 agent，最少先读哪几章？

**少年**：我连 Agent 是什么都说不清，直接看全景图，是不是顺序反了？

**导师**：不反。逛一座没去过的城市，先看一眼地图知道东南西北，再一条街一条街走，比闷头乱转省力。代价是这张图上的大部分词你现在都不认识，这很正常，认路阶段只要知道“有这么个地方、在哪一章”就够了。先用一句话把 Agent 说清楚。

如果你还不知道 Agent 是什么，先记住一句话：普通的聊天模型是你问一句、它答一句；Agent 则是让模型自己动手，它可以查资料、运行代码、点网页，做完一步看看结果，再决定下一步，直到把事情办完。这里说的模型，指的是聊天机器人背后那个会读写文字的程序，后面表里写的 LLM、大模型说的都是它。好比你不只是问同学“这道题怎么做”，而是把作业本交给他，他自己翻书、打草稿、验算，最后把写好的答案还给你。这一页是张导览图，表格里的每个词都对应后面某一章。看到不认识的词不用慌，先翻到最后的小词典，再顺着链接去读那一章。

## 1. 一屏地图

**少年**：这张表四列二十多个链接，我从哪看起？

**导师**：横着读列标题。四列是四个问题：①模型怎么转起来，②它手里有什么本事，③包装成什么样的产品，④怎么训、怎么考、怎么管住。链接先别点，表下面那句加粗的主线就是把这四列串成了一句话。

| ① 核心循环 | ② 能力模块 | ③ 系统形态 | ④ 训练·评测·安全 |
| --- | --- | --- | --- |
| [LLM+工具+记忆+循环](https://coriander-algo-notes.surge.sh/04-agent/ch01.html)（第1章） [Agent 分类](https://coriander-algo-notes.surge.sh/04-agent/ch02.html)（第2章） [CoT / ReAct / 反思 / ToT](https://coriander-algo-notes.surge.sh/04-agent/ch03.html)（第3章） [工程基础](https://coriander-algo-notes.surge.sh/04-agent/ch00.html)（第0章） | [函数调用](https://coriander-algo-notes.surge.sh/04-agent/ch04.html)（第4章） [MCP 协议](https://coriander-algo-notes.surge.sh/04-agent/ch05.html)（第5章） [上下文工程](https://coriander-algo-notes.surge.sh/04-agent/ch06.html)（第6章） [记忆](https://coriander-algo-notes.surge.sh/04-agent/ch07.html)（第7章） [规划与分解](https://coriander-algo-notes.surge.sh/04-agent/ch08.html)（第8章） [RAG](https://coriander-algo-notes.surge.sh/03-llm/ch15.html)（大模型第15章） | [多 Agent 编排](https://coriander-algo-notes.surge.sh/04-agent/ch09.html)（第9章：LangGraph/AutoGen/CrewAI/Agents SDK） [架构与设计模式](https://coriander-algo-notes.surge.sh/04-agent/ch10.html)（第10章） [编程 Agent / Harness / Skills](https://coriander-algo-notes.surge.sh/04-agent/ch11.html)（第11章） [浏览器 / 电脑操作](https://coriander-algo-notes.surge.sh/04-agent/ch12.html)（第12章） [多模态 Agent](https://coriander-algo-notes.surge.sh/04-agent/ch13.html)（第13章） [常驻个人 Agent（OpenClaw）](https://coriander-algo-notes.surge.sh/04-agent/ch18.html)（第18章） | [Agent RL](https://coriander-algo-notes.surge.sh/04-agent/ch17.html)（第17章） [评测：SWE-bench/OSWorld/WebArena/GAIA/τ-bench](https://coriander-algo-notes.surge.sh/04-agent/ch14.html)（第14章） [可靠性与安全](https://coriander-algo-notes.surge.sh/04-agent/ch15.html)（第15章） [成本与延迟](https://coriander-algo-notes.surge.sh/04-agent/ch16.html)（第16章） [理论](https://coriander-algo-notes.surge.sh/04-agent/ch19.html)（第19章）·[前沿](https://coriander-algo-notes.surge.sh/04-agent/ch20.html)（第20章） |

主线一句话：**模型在循环里调用工具 → 工具/上下文/记忆通过协议标准化 → 套上 harness 变成编程、电脑操作、研究等具体形态 → 用 RL 专门训练、用基准评测、用沙箱和权限约束。**

**少年**：这句主线里一半的词我都不认识。

**导师**：一个一个翻译。循环就是刚才说的“做一步、看结果、再决定下一步”，这样一圈一圈转下去。工具是模型能调用的外部功能，比如搜索、计算器、读写文件。上下文是模型这一刻能看到的全部文字，好比那位同学做作业时摊在桌面上的几页纸，桌面就那么大，摆不下的他就看不到，这张桌面也叫窗口；记忆是把桌面摆不下的东西另外收起来，要用时再翻出来。协议是大家约好的统一接口，就像不同牌子的手机都能用同一种充电口。harness 是包在模型外面的那层程序，负责把工具接上、把权限管住。RL（强化学习）是让模型反复尝试、做对了给奖励的训练方法。基准是一套统一的考题，用来比较谁做得好。沙箱是一个隔离出来的环境，模型在里面弄坏了东西，也不会影响真实的电脑。

## 2. 子方向速查（解决什么 · 代表作 · 去哪章）

**少年**：上一张表按章排，这张又按方向排，不重复吗？

**导师**：上一张回答“书里有什么”，这张回答“我碰到的麻烦归谁管”。举个例子：你做的 agent 聊久了就忘事，顺着“上下文与记忆”那一行，就知道该去第6、7章。要留意的是，里程碑一列从 2022 年排到 2026 年，新旧混在一起，别把它当时间线读。

下面这张表每行是一个研究方向。第二列用一句话说它想解决的麻烦，第三列是这个方向上最常被提到的论文或产品，括号里是年份，第四列告诉你去哪一章细读。第一遍不需要点开论文，扫一眼知道有这些方向就够了。

第二列里有几个说法先翻译一下。“结构化调用”是说模型不再回一段话，而是按固定格式填一张单子，写明要用哪个工具、参数填什么，程序才好照着执行。“编排”是安排几个 agent 谁先做、谁后做、结果交给谁。“可验证奖励”是能由程序自动判对错的打分，举个例子，代码跑没跑通就是一种。“提示注入”小词典里有，是网页或文件里夹带一句冒充指令的话，把 agent 带偏；“越权”是它做了没被允许的事；“不可逆操作”是做了就撤不回的事，比如删掉文件。

| 子方向 | 解决的问题 | 里程碑（年份） | 章节 |
| --- | --- | --- | --- |
| 推理-行动范式 | 让模型边想边查，而不是一次性回答 | [ReAct](https://arxiv.org/abs/2210.03629)（2022）、[Reflexion](https://arxiv.org/abs/2303.11366)（2023）、[ToT](https://arxiv.org/abs/2305.10601)（2023） | 第3章 |
| 工具 / 函数调用 | 把自然语言变成结构化调用 | [Toolformer](https://arxiv.org/abs/2302.04761)（2023）、原生 function calling（2023） | 第4章 |
| 协议 | 工具和 agent 之间的「USB 接口」 | MCP（2024-11）、[A2A](https://a2a-protocol.org/)（2025-04，v1.0 于 2026-03）、[AGENTS.md](https://agents.md/)、[Agent Skills](https://agentskills.io/specification)（2025-12） | 第5、11、20章 |
| 上下文与记忆 | 长任务里放什么进窗口、记住什么 | [MemGPT](https://arxiv.org/abs/2310.08560)（2023）、[Generative Agents](https://arxiv.org/abs/2304.03442)（2023） | 第6、7章；演进脉络见 [记忆演进全景](https://coriander-algo-notes.surge.sh/memory-lineage.html)（模型内部）与 [Agent 记忆技术链路](https://coriander-algo-notes.surge.sh/agent-memory-chain.html)（agent 层） |
| 规划 / 多 Agent | 拆任务、分角色、编排 | AutoGen（2023）、LangGraph、CrewAI、OpenAI Agents SDK（2025） | 第8、9、10章 |
| 编程 Agent | 改真实代码库 | [SWE-agent](https://arxiv.org/abs/2405.15793)（2024）、[Harness engineering](https://openai.com/index/harness-engineering/)（2026-02） | 第11章 |
| 电脑 / 浏览器操作 | 看屏幕、点鼠标、填表 | [WebArena](https://arxiv.org/abs/2307.13854)（2023）、[OSWorld](https://arxiv.org/abs/2404.07972)（2024） | 第12章 |
| Deep Research | 多轮搜索+阅读+写报告 | [OpenAI deep research](https://openai.com/index/introducing-deep-research/)（2025-02） | 第10、20章 |
| Agent RL | 用可验证奖励专门训练多步行为 | 见第17章与每日前沿 [Trajectory2Gym](https://coriander-algo-notes.surge.sh/06-daily/2026-10-27-frontier-trajectory2gym.html) | 第17章 |
| 评测 | agent 到底会不会干活 | SWE-bench、OSWorld、WebArena、GAIA、τ-bench、[METR 时间跨度](https://arxiv.org/abs/2503.14499)（2025） | 第14章 |
| 安全 | 提示注入、越权、不可逆操作 | [Mythos Preview 网安评估](https://www.anthropic.com/research/mythos-preview)（2026-04） | 第15、18章 |

## 3. 现在最热（2026 年 8–10 月，章节里还没有的）

前两张表讲的是书里已经写进章节的东西，这一节补的是章节还没来得及收的最近三个月。它是新闻性质的内容，时效性强，里面的型号和分数过几个月就会被刷新，新手可以先跳过。清单里的 Terminal-Bench、OSWorld 都是基准的名字，也就是上面说的统一考题。另外有几个词先交代一下：API 是程序之间互相调用的入口，“API 标价”就是按用量调用模型的收费价；“最高推理档”可以理解成让模型想得最久的那一挡；轨迹是 agent 做一个任务时从头到尾每一步的记录。至于 Responses API、无状态化、元数据转发这类工程名词，第一遍认不出没关系，这一节只要读出“谁在什么时候发了什么”就够了。

**少年**：第一条里 50.3% 对 21.5%，能算给我看差多少吗？

**手算**：$50.3\div 21.5\approx 2.34$，新模型的分数是上一代的 2.34 倍；相减是 $50.3-21.5=28.8$ 个百分点。百分点是两个百分数直接相减得到的差，和“涨了百分之多少”不是一回事。

**导师**：标价低了 50%，分数是上一代的两倍多。清单在这一条末尾给的“意义”是：电脑操作 agent 从“旗舰才能做”变成“便宜模型就能批量做”。单看这两个数，我也倾向这么读。

**审核官**：方向可以这么读，话别说满。清单同一条里写着，这几个分数“均为厂商自报”，也就是公司自己测、自己公布，没有第三方复核；下一条 OSWorld 还专门提醒，新版固定了任务、资产与镜像版本，比较分数时要注明版本。所以 2.34 倍眼下只能读成“OpenAI 自己测出来的两代差距”。再往下“框架 vs 模型”那条也用同样的读法：Arena 的结论是额外编排代码没有带来正确率优势，可它是单一团队、小规模场景，清单自己也只写了“仅供参考”。

**少年**：那标了“二手”的那一条呢？

**导师**：再打一层折扣。“二手”是说消息来自转载，原始出处没有逐条核对过，小米那条就写明了原始模型卡未逐项核对。读这一节就按这个顺序来：每一条先看出处标的是官方、自报还是二手，再决定信几分。我刚才那句也照这个规矩改成“官方数字指向这个方向”。

- GPT-6.1 Terra（OpenAI，2026-10-26）：主打「视觉推理 + 精准电脑操作」的快模型，工具调用需走 Responses API；官方称 API 标价比 GPT-5.6 Terra 低 50%，Terminal-Bench 4.0 最高推理档 50.3%（GPT-5.6 Terra 公布值 21.5%），并在 OSWorld 2.1、Agents' Last Exam 上报告提升（均为厂商自报）。发布页 · 模型文档。意义：电脑操作 agent 从「旗舰才能做」变成「便宜模型就能批量做」。
- OSWorld-V2 / v2.1（2026-09-16）：电脑操作主流基准的新版本，固定了任务、资产与镜像版本，比较分数时要注明版本。xlang-ai/OSWorld-V2
- 协议继续收敛：MCP 2026-07-28 规范（协议核心无状态化，官方博客）；A2A 于 2026-08-17 并入 Linux 基金会下的 AAIF（公告）。框架跟进：Microsoft Agent Framework Python 1.23.0（2026-10-22）加入 MCP 2.x 兼容基础与 A2A 元数据转发（releases，详情据 newreleases.io 转载的发布说明）；OpenAI Agents SDK v0.23.0（2026-10-01）加了 MCP 列表分页、沙箱选项（release）。
- 开源「agent 底座」模型带着 RL 环境一起放出：小米 MiMo-V2.6-Pro / Flash（2026-09-21，MIT）同时公开 RL 代码和 7,000+ 训练环境——二手（NYU Shanghai RITS 报道、ai-solutions.wiki），原始模型卡未逐项核对。
- 「框架 vs 模型」之争：Arena（ACM CAIS 2026 demo）在固定模型下对比 Claude Agent SDK、LangGraph、CrewAI 等 6 个框架，结论是额外编排代码没有带来正确率优势（repo，单一团队、小规模场景，仅供参考）。
- Agent 训练数据：Trajectory2Gym（arXiv 2610.33568，2026-10-24）——「成功轨迹≠每步都值得学」。
- 更早的 2026 动态（Harness engineering、A2A v1.0、METR 停更等）已在 第 20 章，此处不重复。

## 4. Agent × 多模态 交叉带

**少年**：Agent 的地图里为什么要插一块多模态？多模态又是什么？

**导师**：多模态指的是模型除了文字，还能处理图片、声音、视频。agent 要点网页、操作电脑，第一步得看懂截图，这正是多模态模型的活，所以 Agent 一旦能看屏幕、能听能说，两个领域就接上了，下表列的是重叠的几块。表里第一行最长，把 GUI 操作的四步演进塞在了一格里，顺着 ①②③④ 的箭头读就不乱。

表里有几个词先翻译一下。GUI 是图形界面，也就是你平时用鼠标点的窗口和按钮。token 是模型处理信息的最小单位，一个字、一小块图像都可以切成 token。全双工是说两边能同时说、同时听，像打电话，不像对讲机要等对方讲完。具身是说 agent 有了身体，走进物理世界去动手；VLA 是这类模型的叫法，按表里的说法，它把动作也当成 token 来输出。

| 交叉方向 | 是什么 | 读哪里 |
| --- | --- | --- |
| 电脑 / GUI 操作 | 看截图→输出鼠标键盘动作；Terra 这类模型的主战场 **演进**：① 看懂但点不准：[SeeAct](https://arxiv.org/abs/2401.01614)（2024）、[Set-of-Mark](https://arxiv.org/abs/2310.11441)（2023，截图上给元素编号，模型用编号作答）→ ② 专门训练 GUI 模型：[CogAgent](https://arxiv.org/abs/2312.08914)（2023，高分辨率截图）、[UI-TARS](https://arxiv.org/abs/2501.12326)（2025，只看截图→点击/输入）→ ③ 基准：[Mind2Web](https://arxiv.org/abs/2306.06070)（2023）、[WebArena](https://arxiv.org/abs/2307.13854)（2023）、[OSWorld](https://arxiv.org/abs/2404.07972)（2024，现行 v2.1 见 §3）→ ④ 到真实世界见下方 VLA 行 | [Agent 第12章](https://coriander-algo-notes.surge.sh/04-agent/ch12.html)、[第13章](https://coriander-algo-notes.surge.sh/04-agent/ch13.html)；基准见第14章 |
| 多模态 Agent | 看、听、说的实时助手（全双工语音+视频） | [Agent 第13章](https://coriander-algo-notes.surge.sh/04-agent/ch13.html)、[多模态第10章](https://coriander-algo-notes.surge.sh/05-mm/ch10.html) |
| VLA / 具身 | 动作也当 token，agent 走进物理世界：[RT-2](https://arxiv.org/abs/2307.15818)（2023）→ VLA | [多模态第15章](https://coriander-algo-notes.surge.sh/05-mm/ch15.html) |
| 创作类 Agent | agent 调图像/视频/3D 模型做成品（如代码驱动视频） | 见 [多模态全景 §3](https://coriander-algo-notes.surge.sh/multimodal-overview.html#s3) |

## 5. 建议阅读路线

路线里的“第几章”没有特别说明时都指 Agent 部分的章节，写了“大模型第 18 章”的才是大模型部分。五步不用一口气走完，前两步读完先动手做一个小 agent，后面的内容会好懂很多。

**少年**：我没时间全读。最少读哪几章就能动手？

**导师**：前两步。算一下：第 1 步是大模型第18章加 Agent 第1、3、4 章，一共 4 章；第 2 步是第5、6、7章加第21章实战，也是 4 章；合起来 8 章。其中第21章是实战章，第 1 节那张地图里没列它。代价是这样做出来的东西没有评测、没有安全约束，只能自己玩，想给别人用就得补上第 4 步。

1. 打底（1 周）：大模型第18章 → Agent 第1、3、4 章。
2. 工程核心：第5章 MCP → 第6章 → 第7章 → 动手 第21章实战。
3. 系统形态（挑感兴趣的）：编程 第11章 / 电脑操作 第12章 / 多 agent 第9章。
4. 做得靠谱：第14章评测 → 第15章安全 → 第16章成本。
5. 研究向：大模型第9章 RLVR → Agent 第17章 → 第19、20章 → 每日「前沿」。

## 6. 小词典

**少年**：别的词我能对上前面的解释，pass^k 那一行没看懂，能算给我看吗？

**导师**：能。先认记号：^ 是乘方，pass^k 读作“pass 的 k 次方”，k 是同一个任务连做的次数；τ-bench 是第 1 节地图里评测那一格列过的一个基准。算例在表后面，先看表。

| Harness | 包住模型的运行框架：工具、沙箱、上下文管理、权限 |
| --- | --- |
| MCP | Model Context Protocol，工具/数据接入 agent 的开放协议 |
| A2A | Agent2Agent，agent 之间通信的协议 |
| Skills | 按需加载的说明+脚本包，给 agent 扩展专长 |
| Computer use | 模型通过截图和键鼠动作操作电脑 |
| RLVR | 基于可验证奖励的强化学习 |
| pass^k | 同一任务连续 k 次都成功的比例（τ-bench 用来衡量稳定性） |
| 提示注入 | 外部内容里夹带指令劫持 agent |

小词典里的 pass^k 值得代个数体会一下。记单次成功率为 $p$，如果每次互不影响（像连抛硬币，这一次的结果不改变下一次的概率），连续 $k$ 次全对的概率就是 $p$ 自乘 $k$ 次，也就是 $p^k$。假如某个 agent 单次成功率是 90%，同一个任务连做 4 次：$0.9\times 0.9=0.81$，再乘 0.9 得 0.729，再乘 0.9 得 0.6561，所以全对的概率只有 $0.9^4\approx 0.66$。单看一次很漂亮的数字，一旦要求“次次都对”就掉得很快，这正是这个指标想暴露的问题。

**少年**：再算一个，要求更狠一点的呢？

**手算**：举个例子（数字是我设的）：单次成功率 95%，要求同一个任务连做 10 次全对，$0.95^{10}\approx 0.60$。单次比刚才还高 5 个百分点，“次次都对”却只剩六成。

**导师**：这笔账有个前提：每次互不影响。真实任务里这个前提不一定成立（这是推测，待核实），所以把它当粗估用，别当精确预测。

## 开头三个问题的答案

1. 第 6 节小词典后面算过：$0.9^4\approx 0.66$。pass^k 想暴露的是，单看一次很漂亮的成功率，一旦要求“次次都对”就掉得很快。
2. 第 3 节讲过：这两个数是厂商自报，没有第三方复核，只能读成“官方自己测出来的差距”。“厂商自报”是公司自己测的分数，“二手”是来自转载、原始出处没有逐条核对过的消息。
3. 第 5 节讲过：路线的前两步，大模型第18章、Agent 第1、3、4 章，再加第5、6、7章和第21章实战，一共 8 章。

> **原文对照**
>
> 这一课由公开笔记站 coriander-algo-notes 的对应页面转写而来，本课公式已按原站排版还原成 TeX（个别是按渲染结果重建的），有疑问时以原站为准。要对照原式看这一页：[Agent 全景：一张地图、最新动态与阅读路线（2026-10）](https://coriander-algo-notes.surge.sh/07-landscape/agent-overview.html)。
