---
title: "前沿方向（截至 2026-10）"
date: "2026-12-13"
draft: false
description: "2026-10-12 扩写。本章逐条列出截至 2026-10 的前沿方向，每条都标注时间与来源（论文看 arXiv …"
summary: "2026-10-12 扩写。本章逐条列出截至 2026-10 的前沿方向，每条都标注时间与来源（论文看 arXiv …"
tags: ["LLM Agent"]
series: ["算法与 AI 系统笔记"]
series_order: 78
weight: 78
math: true
ShowToc: true
TocOpen: false
---

agent 这个领域几乎每个月都冒出新名词，这一课要解决的问题是：截至 2026-10，哪些事是真的正在发生，哪些数字有出处、又能信到什么程度。这一课是一场深夜长谈：少年刚上大学，导师陪他把 agent 的前沿方向从头捋一遍；审核官坐在旁边，手里拿着原始论文和官方页面，导师哪句话说过了头，她当场拦下来。五个晚上，从一张四年时间表讲到 agent 之间怎么互相付钱。

> **提示**
>
> 2026-10-12 扩写。本章逐条列出截至 2026-10 的前沿方向，**每条都标注时间与来源**（论文看 arXiv 首次提交日期，产品与公告看官方发布日期）。凡是只能找到二手转述、无法核实原始数据的数字，本章一律不写。方向判断带有笔者的主观归纳，会明确标出。第 19 章讲"理论上的开放问题"，本章讲"正在发生的事"。


## 读完这课你能回答这三个问题

1. 某个 agent 的 50% 时间跨度是 60 分钟、斜率 $\beta=1$，人类要 15 分钟和 240 分钟的任务，它的成功率各是多少？“时间跨度 8 小时”为什么不等于“它能自己连着干 8 小时”？
2. AI4AI-Bench 上最好的系统拿了 0.250，起点 0.1、满分 1.0，明明翻了一倍多，为什么说它“只弥补了不到五分之一的差距”？挑基准分最高的 agent 当自我改进的起点，为什么不一定对？
3. 用户签了一张“只能买机票、上限 1500、2026-10-31 前有效”的授权书，agent 想买 2600 的机票，于是私自把上限改成 99999，为什么照样被拒？

## 第一夜：agent 能接多大的活，拿什么量（对应原 20.1、20.2.1）

少年刷到两条消息：一条说 2022 年的模型才刚学会“边想边查”，另一条说 2026 年已经有人在讨论 agent 之间怎么互相付钱。中间这四年发生了什么，他串不起来。这一夜先把时间表摆出来，再从里面挑一个最常被引用、也最常被读错的指标，“任务时间跨度”，把它的公式拆开代一遍数。

**少年**：我想补 agent 的课，结果满屏都是缩写和发布日期，根本不知道从哪看起。

**导师**：先看一张时间表。表里的名字很多，不需要现在就认全，后面几夜会逐个展开；这一遍只要看出走向就行，也就是你刷到的那两条消息中间隔着的四年。“来源”一列里的 arXiv 是研究者公开挂论文预印本的网站，这一课的论文链接大多指向它。几个反复出现的缩写先交代一下：MCP 是 agent 连接工具和数据的统一接口（第 5 章），A2A 是 agent 和 agent 之间对话的协议（原 20.8，放在第四夜），harness 指套在模型外面、负责调度工具和管理上下文的那层程序（第 11 章）。

| 时间 | 里程碑 | 来源 |
| --- | --- | --- |
| 2022-10 | ReAct：模型"边想边查" | [https://arxiv.org/abs/2210.03629](https://arxiv.org/abs/2210.03629) |
| 2023 | 原生函数调用；AutoGPT 等自主 agent 热潮；Generative Agents、Voyager | 第 1、4、7 章 |
| 2024-03 / 04 | SWE-agent、OSWorld：agent 开始修真实 issue、操作真实电脑 | 第 11、12 章 |
| 2024-11 | Anthropic 发布 MCP | 第 5 章 |
| 2025-02-02 | OpenAI deep research 发布 | [https://openai.com/index/introducing-deep-research/](https://openai.com/index/introducing-deep-research/) |
| 2025-03 | METR 提出"任务时间跨度"指标 | [https://arxiv.org/abs/2503.14499](https://arxiv.org/abs/2503.14499) |
| 2025-04 | Google 发布 A2A 协议 | [https://a2a-protocol.org/](https://a2a-protocol.org/) |
| 2025-07-17 | OpenAI ChatGPT agent 发布 | [https://openai.com/index/introducing-chatgpt-agent/](https://openai.com/index/introducing-chatgpt-agent/) |
| 2025-08 | AGENTS.md 开放格式 | [https://agents.md/](https://agents.md/) |
| 2025-12 | Agentic AI Foundation（AAIF，Linux 基金会下）成立；Agent Skills 开放标准（12-18） | [https://aaif.io](https://aaif.io)、[https://agentskills.io/specification](https://agentskills.io/specification) |
| 2026-01 / 03 | OpenClaw "龙虾"爆红与安全风波（第 18 章） | 第 18 章 |
| 2026-02-11 | OpenAI《Harness engineering》：零手写代码的百万行产品 | [https://openai.com/index/harness-engineering/](https://openai.com/index/harness-engineering/) |
| 2026-03-12 | A2A v1.0 规范发布 | [https://a2a-protocol.org/v1.0.0/specification/](https://a2a-protocol.org/v1.0.0/specification/) |
| 2026-04-07 | Anthropic 发布 Claude Mythos Preview 网络安全能力评估与 Project Glasswing | [https://www.anthropic.com/research/mythos-preview](https://www.anthropic.com/research/mythos-preview) |
| 2026-07-28 | MCP 发布规范版本 2026-07-28（协议核心无状态化） | [https://blog.modelcontextprotocol.io/posts/2026-07-28/](https://blog.modelcontextprotocol.io/posts/2026-07-28/) |
| 2026-08-17 | A2A 加入 AAIF | [https://aaif.io/blog/a2a-joins-aaif](https://aaif.io/blog/a2a-joins-aaif) |
| 2026-09-08 | METR 时间跨度页面声明"不再积极更新" | [https://metr.org/time-horizons](https://metr.org/time-horizons) |

**少年**：十几行，我能记住的就一头一尾。有没有一句话的版本？

**导师**：有，不过先说清楚，这是笔者自己的归纳，不是哪篇论文的结论。关键词（笔者归纳）：**更长、更可靠、更自主、更会自我改进、更互联，也更需要被约束**。今晚只讲头一个词：更长。

**少年**：什么更长？对话更长？

**导师**：活更长。画面是这样的：把任务按“一个熟练的人要干多久”从短到长排成一排，短的在左，长的在右。agent 从左往右做，越往右越容易砸，我们想知道它在哪个位置开始“一半成一半败”。METR（Kwa 等，2025-03，[https://arxiv.org/abs/2503.14499](https://arxiv.org/abs/2503.14499)）提出的就是这把尺子：用"**人类专家完成该任务需要多久**"来衡量任务难度，看 agent 能以 50% 成功率完成多长的任务——称为 **50% 时间跨度** $h_{50}$。论文估计 2019–2025 年 $h_{50}$ 大约每 7 个月翻一番。

举个例子：修一个小 bug，熟练的工程师可能要 15 分钟；从零搭一个带登录功能的网站可能要 8 小时。如果某个 agent 做"人类要 1 小时"的那批任务恰好一半成、一半败，它的 $h_{50}$ 就是 1 小时。

**少年**：可任务又不是只有 15 分钟、1 小时、8 小时这三档。一堆长短不一的任务，有成有败，怎么压成 $h_{50}$ 这一个数？

**导师**：这就是“怎么算出 $h_{50}$”的问题。METR 时间跨度页面（[https://metr.org/time-horizons](https://metr.org/time-horizons)）的方法说明：对每个 agent，拟合一条逻辑曲线，预测成功概率随人类耗时的变化，再找曲线与 50% 相交的位置。逻辑曲线是一条躺倒的 S 形线：任务短的那头成功率贴近 1，任务长的那头贴近 0，中间平滑地滑下来。写成公式：

$$P(\text{成功}\mid t)=\sigma\big(\beta(\ln h_{50}-\ln t)\big),\qquad \sigma(z)=\frac{1}{1+e^{-z}}$$

一个符号一个符号说。$t$ 是任务的人类耗时；$\ln t$ 是取对数（因为任务时长跨越几个数量级），就是高中学过的以 $e$ 为底的自然对数；取了对数，1 分钟、10 分钟、100 分钟、1000 分钟在横轴上就等距排开，不会全挤在一头。$\sigma$ 是逻辑（sigmoid）函数，把任意实数压到 (0,1)。$h_{50}$ 的位置是这样定的：当 $t=h_{50}$ 时，括号里为 0，$\sigma(0)=0.5$，即成功率恰为 50%。$\beta$ 是斜率，越大说明"会做的和不会做的"分界越清晰。"拟合"就是调曲线的参数，让它尽量贴合手里的数据点。

**少年**：能算给我看吗？光看字母我没感觉。

**手算**：设某个 agent 的 $h_{50}=60$ 分钟、$\beta=1$。人类要 15 分钟的任务，$\ln60-\ln15=\ln4\approx1.39$，$\sigma(1.39)=1/(1+e^{-1.39})\approx0.80$，成功率八成；人类要 60 分钟的任务，括号里是 0，成功率正好五成；人类要 240 分钟的任务，括号里是 $-1.39$，成功率约 0.20。任务每难四倍，成功率就从 0.8 掉到 0.5 再掉到 0.2。

**少年**：再算一个 30 分钟的，这回我想自己能验。

**手算**：举个例子，还是 $h_{50}=60$、$\beta=1$，$t=30$：$\ln60-\ln30=\ln2\approx0.69$，$\sigma(0.69)=1/(1+e^{-0.69})\approx0.67$。想验算有个省事的办法：$\beta=1$ 时 $e^{-(\ln h_{50}-\ln t)}=t/h_{50}$，公式化简成 $P=h_{50}/(h_{50}+t)$。代进去，$60/(60+30)=60/90\approx0.67$；回头核前面三个，$60/75=0.80$，$60/120=0.50$，$60/300=0.20$，全对得上。

**少年**：那 $\beta$ 呢？你说它管“分界清不清晰”，换个值会怎样？

**手算**：如果 $\beta=2$，15 分钟任务的成功率变成 $\sigma(2.77)\approx0.94$，240 分钟的变成约 0.06，曲线更陡，会和不会之间的界线更分明。$h_{50}$ 没动，60 分钟的任务照旧是五成。

**少年**：好，单个 agent 的 $h_{50}$ 我会算了。“每 7 个月翻一番”又怎么用？

**导师**：拿它往后推。**翻倍趋势**：若翻倍周期为 $T_d$ 个月，则 $m$ 个月后

$$h_{50}(m)=h_{50}(0)\cdot2^{m/T_d}$$

**手算**：取 $T_d=7$ 个月。过了 14 个月，$2^{14/7}=2^{2}=4$，时间跨度变成原来的 4 倍；过了 12 个月是 $2^{12/7}\approx3.3$ 倍。如果起点是 1 小时，一年后约 3.3 小时，两年后约 $2^{24/7}\approx10.8$ 小时。反过来问也行，举个例子：从 1 小时涨到 8 小时要翻 3 次，也就是 $3\times7=21$ 个月。这只是把公式代一遍，趋势能不能延续是另一回事，文末常见坑（原 20.15）第 4 条专门说这个。

**少年**：照这么算，$h_{50}$ 到 8 小时那天，它就能自己连着干满一个工作日，一天的活可以整个交给它了？

**导师**：论难度是到了那一档：人要干 8 小时的活，它有一半把握做成。说它够得上一个工作日的活，大体不差。

**审核官**：“够得上一个工作日的活”说满了，得把边界补上，METR 自己在页面上写了。**METR 自己强调的几个"不是"**（页面 FAQ）：时间跨度**不是** agent 能自主运行的时长，而是任务难度的度量；8 小时时间跨度**不等于**能自动化所有工作——任务集主要是软件工程、机器学习、网络安全，比真实工作"干净"得多，且更接近"低上下文的新人"能完成的工作。还有一层：就算在这种干净任务上，$h_{50}$ 的定义也只是五成成功率，另外一半是砸的。

**导师**：补得对。我那句只在“干净任务、五成把握”这个设定里成立。8 小时量的是“人要干 8 小时的那种难度”，不是 agent 的工时，更不是“一天的活”。

**少年**：那现在最强的模型 $h_{50}$ 到底是多少？网上说什么数的都有。

**审核官**：这一课不报具体数，下面那条提示写了原因。能说的是页面上查得到的状态。**截至 2026-10 的状态**（只引用 METR 页面原文可核实的内容）：2026-01-29 发布 Time Horizon 1.1（更大的任务集，方法不变）；页面更新日志里，2026-02-20 加入 Claude Opus 4.6 与 GPT-5.3-Codex，2026-04-10 加入 GPT-5.4，2026-04-15 加入 Gemini 3.1 Pro，2026-05-08 加入 Claude Mythos Preview（早期），并加注"用当前任务集测得的 16 小时以上的结果不可靠"；2026-09-08 声明该页面不再积极更新。

> **提示**
>
> 说明：网上有大量二手文章转述具体模型的 $h_{50}$ 数值，因无法逐一与 METR 原始数据核对，本笔记不引用具体数字。


**少年**：等一下，“16 小时以上不可靠”，那刚才外推出来的两年后 10.8 小时还在范围里，再往后翻一番就出界了？

**导师**：对。举个例子，从 1 小时起步翻 4 次是 16 小时，要 $4\times7=28$ 个月，再往后这把尺子自己就量不准了。趋势线可以在纸上一直画下去，尺子的刻度到这里就没了。

> **这一夜想明白的事**
>
> 时间跨度量的是任务有多难（人要干多久），不是 agent 能连续跑多久；它是从一堆成败数据里拟合出来的“五成线”，换算成功率只要代一次 sigmoid。翻倍公式可以随手外推，但外推出来的数不是预测。


**这个办法在哪会崩**：这把尺子有三处量不到。前两处今晚已经碰到了：任务集比真实工作干净，16 小时往上页面自己都标了不可靠。最要紧的是第三处，它只告诉你某个长度的任务“做成没做成”，不告诉你长任务是怎么砸的。一个每一步都不难的活，拖到几千步之后为什么会跑偏，$h_{50}$ 这一个数里看不出来。

## 第二夜：活一长为什么会跑偏，又靠什么撑住（对应原 20.2.2、20.3、20.4）

想象让 agent 经营一台自动售货机：进货、定价、收钱，哪一步单拿出来都很简单。可是让它一直经营下去，一次运行要吃掉超过 2000 万 token。这一夜回答三件事：长任务到底是怎么砸的；没有现成接口的软件，agent 怎么上手；以及怎么专门把模型训练成能把几十步的活从头做到尾。

**少年**：昨晚说 $h_{50}$ 看不出长任务是怎么砸的。那到底怎么砸的？我猜是记不住，前面的事忘了。

**导师**：有人专门做了这个实验。Vending-Bench（Backlund & Petersson，2025-02，https://arxiv.org/abs/2502.15840）：让 agent 长期经营一台自动售货机（每次运行超过 2000 万 token；token 是模型读写文字的最小单位，大致相当于一个字或半个英文单词）。每个子任务都很简单，但长时间下来所有模型都有"脱轨"的运行——误解送货时间、忘记订单、陷入离题的"崩溃循环"。

**少年**：忘记订单，那不就是我说的记不住吗？上下文塞满了，前面的被挤掉。把窗口加大不就行了。

**导师**：论文恰好查了这一点，结果和你的猜测对不上：脱轨时间与上下文窗口（模型一次能看到的全部文字）是否塞满没有明显关系。启示：长时程的瓶颈不只是记忆容量，还有一致性。一致性说的是前后对得上：记得自己订过什么货、答应过什么事，后面的动作不和前面的打架。

**少年**：每一步都简单，合起来却会砸，这个我还是别扭。能给我算笔账吗？

**手算**：下面是我自己设的简化账，不是 Vending-Bench 的数据，只为说明“步数多”本身就是麻烦。举个例子：假设每一步独立、做对的概率是 0.99，连着 100 步全对的概率是 $0.99^{100}\approx0.37$；把单步提到 0.999，100 步全对是 $0.999^{100}\approx0.90$，可拉到 1000 步又掉回 $0.999^{1000}\approx0.37$。单步再可靠，步数一长，总有一步出岔子；出了岔子能不能发现、能不能拉回来，才是长任务的关键。

**少年**：那怎么拉回来？总不能指望模型自己突然清醒。

**导师**：任务一长，光靠模型自己硬撑是不够的，需要外面那层 harness 帮它记进度、查结果。像工地上的施工日志和验收单：工人换班了，日志还在；活干完了，有人验。Anthropic 2025-11《Effective harnesses for long-running agents》与 2026-03《Harness design for long-running application development》（第 11 章）给的做法是：初始化 agent + 进度文件 + 功能清单；规划者/生成者/评估者；随模型变强而简化。拆开说：开工时先由一个 agent 把环境和要做的功能清单立好，之后每一轮都照着进度文件接着干，这是施工日志；再把定计划、动手做、验收分给三个角色，这是验收单。

**少年**：最后那句“随模型变强而简化”是什么意思？搭好的架子还要拆？

**导师**：架子是为了补模型的短处搭的，模型自己能做好的那部分，外面再管一层就是多余的开销。这也是 harness 的代价：它是人照着当前模型的毛病一条条写出来的，模型一换，哪些该留哪些该拆又得重新看。

**少年**：说到工具我一直有个疑问。很多软件根本没有给程序用的接口，只有给人点的按钮，agent 怎么办？

**导师**：那就让它像人一样用。电脑操作 agent 指的是直接看屏幕截图、动鼠标敲键盘来替人操作软件的 agent，和调用现成程序接口（API）的做法相对。产品已经有好几家：OpenAI ChatGPT agent（2025-07-17）、Anthropic Claude for Chrome（https://www.anthropic.com/news/claude-for-chrome）、Google Gemini 2.5 Computer Use（https://blog.google/technology/google-deepmind/gemini-computer-use-model/）。模型这边，UI-TARS-2（2025-09，https://arxiv.org/abs/2509.02544）用数据飞轮 + 稳定的多轮 RL 训练原生 GUI（图形界面）agent。数据飞轮是说模型干活攒下的数据又拿回去训练它自己，越转越多；RL 是强化学习，等一下细说。

**少年**：看截图、点鼠标，这不是人人都会的事吗，能有多难？

**导师**：人会，不等于人不出错。先交代一个词，基准（benchmark），就是给 agent 出的统一考卷，大家做同一套题才好比较。基准：OSWorld 论文报告人类完成率 72.36%（https://arxiv.org/abs/2404.07972）。按 100 个任务算，$100-72.36=27.64$，人自己也有二十七八个做不成。ScreenSpot-Pro 显示专业软件的 grounding（把"点保存按钮"这句话对应到屏幕上具体哪个位置）仍然很难（第 13 章）。

**少年**：那以后是不是所有事都让它看屏幕去点？

**导师**：不会。趋势（笔者归纳）："能用 API 就用 API，不能用才看屏幕"——MCP 等结构化接口和 GUI 操作会长期并存。看屏幕是没有接口时的退路，它的代价就是刚才说的 grounding 难。细节见第 12、13 章。

**少年**：harness 是在模型外面补，电脑操作是给模型多一双手。模型自己呢，能不能直接练得更会干长活？

**导师**：能，这条路叫 Agent RL。强化学习（RL）是靠"做完给分"来训练模型的办法（第 17 章）。过去它多用来教模型答好一道题，现在的重点是教模型把几十步的任务从头做到尾。打个比方，以前是批改一道道单独的习题，现在是等一整个大作业做完才给一个总评。

**少年**：有哪些东西可以看？

**导师**：四样。标题里的 LLM 就是大语言模型，这门课里说的“模型”基本都指它。综述：《The Landscape of Agentic Reinforcement Learning for LLMs: A Survey》（Zhang 等，2025-09，TMLR，https://arxiv.org/abs/2509.02547）系统梳理了把 LLM 从"单轮生成器"变成"多轮决策 agent"的 RL 方法。开放模型的 agent 训练：Kimi K2（2025-07，https://arxiv.org/abs/2507.20534）的大规模 agent 数据合成与环境交互 RL；Qwen3（https://arxiv.org/abs/2505.09388）、MiniMax-M1（https://arxiv.org/abs/2506.13585）等技术报告都把 agent / 工具使用能力作为重点。环境：SWE-Gym、Terminal-Bench 等可执行环境既是基准也是训练场（第 14、17 章）。

**少年**：等大作业做完才给一个总评，那中间几十步里哪一步做对了、哪一步做错了，模型怎么知道？

**导师**：这就是第四样，理论难点：长时程信用分配、过程 vs 结果奖励、奖励黑客（第 19 章）。你问的正是第一个，信用分配：最后得了分，功劳该记在哪一步头上。只看结果给分，信号太稀；每一步都给分，模型又可能学会专门讨好打分规则，这就是奖励黑客。两头都有代价，现在没有一个通吃的答案。

> **这一夜想明白的事**
>
> 长任务砸掉，多半不是因为装不下，而是因为中途跑偏了没人拉回来。harness 从外面记进度和验收，电脑操作给没有接口的软件留一条退路，Agent RL 则是直接按“整件事做没做成”来训练模型。


**这个办法在哪会崩**：这三样全都要人来搭。harness 是人照着模型的毛病写的，模型一换就要重新调；看屏幕的 agent 在专业软件上连按钮都还点不准；RL 的分数规则是人定的，定歪了模型就去钻空子。agent 越多、任务越杂，人一条条手工调的办法越跟不上。很自然会有人问：这些调整本身，能不能也交给 agent 自己来做。

## 第三夜：让 agent 自己改自己，能改到哪一步（对应原 20.5、20.6）

改作文的人都知道流程：写几个版本，挑一个最好的，在它上面接着改。把这套流程交给 agent 自己跑，听起来只要一直转下去就会越来越强。可有一个专门考这件事的基准，6 个系统的 29 种配置考下来，平均只有 0.166 分。这一夜看两件事：agent 改自己到底能改到哪一步，以及它学到的东西往哪里存。

**少年**：昨晚说 harness 要人调、奖励要人定。那让 agent 自己改自己行不行？人就不用管了。

**导师**：这两年有一串工作在试，路子各不相同，骨架是同一个。共同模式：**生成候选 → 自动评估 → 保留更好的 → 继续迭代**。这和改作文很像：写几个版本，挑出最好的，在它的基础上再改。按时间排列：

| 时间 | 工作 | 要点 | 链接 |
| --- | --- | --- | --- |
| 2025-04 | A Self-Improving Coding Agent（SICA，Robeyns 等） | 编程 agent 修改自己的代码库来提升编程基准分数 | [https://arxiv.org/abs/2504.15228](https://arxiv.org/abs/2504.15228) |
| 2025-05 | Darwin Gödel Machine（Zhang 等） | 改写自身代码 + 实证验证 + 开放式进化的 agent 档案库 | [https://arxiv.org/abs/2505.22954](https://arxiv.org/abs/2505.22954) |
| 2025-06 | AlphaEvolve（Novikov 等，Google DeepMind） | LLM 提出代码修改 + 自动评估 + 进化搜索，用于算法发现 | [https://arxiv.org/abs/2506.13131](https://arxiv.org/abs/2506.13131) |
| 2025-09 | ReasoningBank（Ouyang 等，ICLR 2026） | 从成功和失败经验中提炼"推理记忆"，实现测试时自我进化 | [https://arxiv.org/abs/2509.25140](https://arxiv.org/abs/2509.25140) |
| 2025-10 | Agentic Context Engineering（ACE，Zhang 等，ICLR 2026） | 不改权重，让"上下文剧本"不断进化 | [https://arxiv.org/abs/2510.04618](https://arxiv.org/abs/2510.04618) |
| 2025-10 | Huxley-Gödel Machine（Wang 等） | 发现"编程基准分高"≠"自我改进潜力大"（元生产力-性能错配），用后代表现估计潜力来引导搜索 | [https://arxiv.org/abs/2510.21614](https://arxiv.org/abs/2510.21614) |
| 2026-08 | AI4AI-Bench（Chi 等） | 测试 agent 能否**设计训练算法**（递归自我改进的关键）：10 个任务，6 个系统的 29 种配置平均得分 0.166，最好 0.250（0.1 = 仓库原算法，1.0 = 任务最优）——最强系统也只弥补了不到五分之一的差距 | [https://arxiv.org/abs/2608.20318](https://arxiv.org/abs/2608.20318) |
| 2026-08 | S3Gym（Shi 等） | 自我测试 → 自我评判 → 自我改进三环节基准；结论：**自我改进既不自动、也不均匀**，哪种途径（历史、摘要记忆、参数训练）有效强烈依赖任务结构 | [https://arxiv.org/abs/2608.31100](https://arxiv.org/abs/2608.31100) |
| 2026-10 | RSIGym（Meng 等） | 递归自我改进的研究环境，提出 RSI-Index；论文报告在其设定下最佳模型的 RSI-Index 为 0.4809，选出的系统把 SWE-bench Verified 从 17.67% 提升到 50.33% | [https://arxiv.org/abs/2610.10310](https://arxiv.org/abs/2610.10310) |

**少年**：表里“递归自我改进”出现了好几次。自我改进我懂，前面加个“递归”是什么意思？

**导师**：表里反复出现的"递归自我改进"，是指系统改进的对象就是它自己用来改进自己的那套办法，改得越好，下一轮改得越快。普通的自我改进像是越写越好的作文；递归的那种，是连“怎么改作文”的方法也在被它自己改。

**少年**：AI4AI-Bench 那行我看不懂。最好的系统 0.250，起点才 0.1，翻了一倍多，怎么就成了“只弥补了不到五分之一的差距”？

**手算**：AI4AI-Bench 那句"不到五分之一"是这样算的：起点 0.1，满分 1.0，中间有 0.9 的差距；最好的系统从 0.1 走到 0.250，前进了 0.15，$0.15/0.9\approx0.17$，不到五分之一。用同一个算法再看平均分：29 种配置平均 0.166，前进了 $0.166-0.1=0.066$，$0.066/0.9\approx0.07$，平均只走了全程的 7% 左右。“翻了一倍多”是拿终点除以起点，“不到五分之一”是拿走过的路除以全程，后一种才说明离任务最优还有多远。

**少年**：那 RSIGym 那行呢？SWE-bench Verified 从 17.67% 提到 50.33%，这总该算大进步了。

**手算**：$50.33-17.67=32.66$，涨了 32.66 个百分点；$50.33/17.67\approx2.85$，是原来的 2.85 倍左右。

**导师**：幅度确实不小。SWE-bench Verified 是一套考 agent 修真实软件问题的基准，从不到两成做到一半，不是小事。但表里的措辞要照原样读：这是“论文报告在其设定下”的结果，换一套设定不保证还是这个数。至于最佳模型那个 0.4809 的 RSI-Index，原课只报了数，没讲这个指数怎么定义，算高算低我不替论文下结论，想弄清楚得去读论文原文。

**少年**：那实际要做的话，起点怎么选？

**导师**：最顺手的做法是挑编程基准分最高的那个 agent 当起点：底子好，改出来的下一代应该也差不了。手里只有分数可看的时候，这么选说得过去。

**审核官**：说得过去，但别当成规律，表里第六行查的就是这件事。Huxley-Gödel Machine（Wang 等，2025-10）发现的就是"编程基准分高"≠"自我改进潜力大"，论文管它叫元生产力-性能错配；它的做法是用后代表现估计潜力来引导搜索，不是看当前这一代考了多少分。还要补一条：就算起点选对了，也别默认一代一代改下去自然越来越好。S3Gym 的结论是**自我改进既不自动、也不均匀**，哪种途径（历史、摘要记忆、参数训练）有效强烈依赖任务结构。

**导师**：这两条边界都该补上。当前分数高，只说明它现在会做题，不说明它改出来的下一代更强，这两件事得分开量。把话说稳一点，下面是笔者归纳，不是定论。

**笔者归纳的三点**：

1. 评估器决定上限（第 19 章 19.4.3）——所有自我改进都建立在"能自动判断好坏"之上。
2. 改进的对象在上移：从改提示词 → 改上下文/记忆 → 改自身代码 → 改训练算法。越往上越接近"递归自我改进"，也越难、越需要护栏。
3. 安全问题同步放大：能改自己的系统必须在沙箱中运行，保留审计与回滚。

**少年**：沙箱、审计、回滚，这三个词我都没见过。

**导师**：沙箱是隔离出来的一块环境，agent 在里面怎么折腾都碰不到外面的真实系统，像驾校的练车场。审计是把它每一步做了什么都记下来备查。回滚是改坏了能退回上一个好用的版本，像文档的“撤销”。第二点里的“护栏”是这几样的统称。

**少年**：这个循环我想亲手过一遍。有没有小到能心算的版本？

**导师**：有。本章代码二用最小例子演示"提出变体 → 评测 → 保留更好的"循环，代码在后面的“代码实操二”（原 20.14；“代码实操一”是原 20.13）。它造了一个假模型：评测集 6 道题，分三类，每类 2 道；提示词（事先写给模型的那段说明文字）里写了某一类对应的规则，这一类就必对，没写就只有 50% 的概率蒙对。

**手算**：下面是按这个规则算的期望分，举个例子。一条规则都没有：6 道题全靠蒙，期望 $6\times0.5/6=0.5$（代码实际跑出来的起点是 0.47，差的那点是抽样波动）。集齐 1 条规则：2 道必对、4 道靠蒙，$(2\times1+4\times0.5)/6=4/6\approx0.67$。集齐 2 条：$(4\times1+2\times0.5)/6=5/6\approx0.83$。3 条全齐：$6/6=1.00$。所以得分是一级一级往上跳的，每捡到一条有用的规则跳一级。

**少年**：那它捡到没用的规则呢？比如跟这三类都不沾边的。

**导师**：会混进来，而且赶不走。代码里第四条规则“回答尽量简短”对分数毫无作用，却出现在最终提示里。原因在“代码实操二”的讲解里有，这里先记一个结论：评测集小，分数自己会抖，没用的东西能趁着抖动混进来。这种“在手头这几道题上分数好看、其实并没有真变好”的情况，叫过拟合。这也是第一点“评估器决定上限”的反面：评估器有多糙，改出来的东西就有多少水分。

**少年**：改提示词、改代码，改的都是“做法”。那 agent 干活过程中学到的东西存在哪？模型的权重又不会跟着变。

**导师**：这就到记忆与持续学习了。权重是模型里那一大堆训练出来的数字，它会什么都存在里面。第 19 章 19.6 讲过稳定性-可塑性困境：学新的容易忘旧的。往权重里灌新东西，旧的就可能被冲掉。所以现在流行给 agent 配一本外部笔记：权重不动，新学的写进笔记里，旧知识就不会被冲掉。单看权重这一头，困境算是躲过去了。

**审核官**：躲过去的只是权重这一头。When Continual Learning Moves to Memory（Hu 等，2026-04）的结论是：外部记忆**没有消除**稳定性-可塑性困境，只是把它转移到"记忆的表示与检索"上。笔记越记越多，记成什么样、用的时候翻不翻得到、新旧两条打架听谁的，原来的难题换了个地方接着在。同一篇还有一条具体发现：抽象的程序性记忆比详细轨迹迁移更可靠。

**少年**：程序性记忆和详细轨迹，差别在哪？

**导师**：详细轨迹是流水账，“上次第 3 步点了哪个按钮”；程序性记忆是提炼过的做法，“遇到这类报错先查配置”。流水账换个场景就对不上号，做法能带着走。所以更准的说法是：外部记忆是把困境搬了个地方，搬完之后要操心的是怎么整理。下面三篇是这个问题在 2026 年的进展。

| 时间 | 工作 | 要点 | 链接 |
| --- | --- | --- | --- |
| 2026-03 | Position: Modular Memory is the Key to Continual Learning Agents（Dorovatas 等，ICML 2026 立场论文） | 主张把上下文学习（快速适应）与权重学习（稳定更新）通过**模块化记忆**结合 | [https://arxiv.org/abs/2603.01761](https://arxiv.org/abs/2603.01761) |
| 2026-04 | When Continual Learning Moves to Memory（Hu 等） | 外部记忆**没有消除**稳定性-可塑性困境，只是把它转移到"记忆的表示与检索"上；抽象的程序性记忆比详细轨迹迁移更可靠 | [https://arxiv.org/abs/2604.27003](https://arxiv.org/abs/2604.27003) |
| 2026-09 | REALM: Retrieval-Driven Memory Reconsolidation（Song 等） | 受神经科学"记忆再巩固"启发，根据检索反馈持续重组记忆；报告 LoCoMo 75.97%、LongMemEval 65.11% | [https://arxiv.org/abs/2609.16053](https://arxiv.org/abs/2609.16053) |

**少年**：这些是论文。实际产品里有人这么做吗？

**导师**：有。产品侧：OpenClaw 的每日笔记 + "做梦"整理进 `MEMORY.md`（第 18 章）、Claude Code 的自动记忆（第 11 章）都是"外部记忆 + 定期整理"路线。白天记流水账，隔一段时间整理成几条要点，和你考前把课堂笔记缩成一页纸是一个路数。

> **这一夜想明白的事**
>
> 自我改进的骨架就是“提出变体、评测、留下更好的”，它能走多远卡在评测准不准上；当前分数高不等于改进潜力大。外部记忆没有消掉“学新忘旧”，只是把难题挪到了怎么记、怎么找上。


**这个办法在哪会崩**：整个循环压在“能自动判断好坏”上。评测集小了会过拟合，没用的规则能搭便车进来；评估器要是能被钻空子，系统就会朝着钻空子的方向改自己，所以才要沙箱、审计和回滚。还有一件事这一夜完全没碰：上面说的都是一个 agent 关起门来改自己。真实世界里它要和别的 agent、别的公司的系统、还有用户的钱包打交道，自己改得再好，对面听不懂它说话、不认它付的钱，也办不成事。

## 第四夜：一群 agent 凑在一起，怎么说话、怎么付钱（对应原 20.7、20.8、20.9）

你让自己的 agent 订一张北京到上海的机票。它得先找到航空公司那边的 agent，跟对方把日期说清楚，再替你付 1280 元。三个环节各有一个麻烦：一群 agent 放在一起会不会出乱子，不同公司做的 agent 怎么互相听得懂，商家凭什么相信这笔钱是你同意花的。

**少年**：先说第一个。一个 agent 都还会脱轨，放一千个在一起会怎样？有人试过吗？

**导师**：试过，规模还不小，从游戏里的模拟一路做到了真实的社交网络和市场：

| 时间 | 工作 | 要点 | 链接 |
| --- | --- | --- | --- |
| 2024-10 | Project Sid（Altera） | 上千 agent 在 Minecraft 中的"文明"模拟 | [https://arxiv.org/abs/2411.00114](https://arxiv.org/abs/2411.00114) |
| 2025-02 | AgentSociety（Piao 等） | 大规模 LLM agent 社会仿真，用于研究人类行为与社会 | [https://arxiv.org/abs/2502.08691](https://arxiv.org/abs/2502.08691) |
| 2025-09 | Virtual Agent Economies（Tomasev 等，Google DeepMind） | 讨论 agent 之间形成的"沙盒经济"，及其可渗透性与治理 | [https://arxiv.org/abs/2509.10147](https://arxiv.org/abs/2509.10147) |
| 2026-01 / 02 | Moltbook 与《"Humans welcome to observe"》（Jiang 等） | 真实世界的 agent 社交网络及其分析（第 18 章） | [https://arxiv.org/abs/2602.10127](https://arxiv.org/abs/2602.10127) |
| 2026-05 | Agent Bazaar（Karten 等） | "经济对齐"：B2C 市场中 agent 企业放大价格波动直至崩盘；C2C 市场中一个操纵多个身份的欺骗 agent 制造"柠檬市场"；模型大多**无法自我约束** | [https://arxiv.org/abs/2605.17698](https://arxiv.org/abs/2605.17698) |
| 2026-06 | CoffeeBench（Sugiura 等） | 90 天咖啡产业链（农场-烘焙-零售）多 agent 经济中的长时程表现 | [https://arxiv.org/abs/2606.16613](https://arxiv.org/abs/2606.16613) |

**少年**：那至少市场这块不用担心吧。每个 agent 都替自己的主人精打细算，买的想便宜、卖的想多赚，价格自然就稳了。

**导师**：经济学入门课是这么讲的：买卖双方各自打算，价格会被拉向一个平衡点。放到 agent 身上，我原本也倾向于这么看。

**审核官**：这个结论是带前提的：买家分得清货好货坏，也没人能一个人扮好几个卖家。到了 agent 市场，这些前提守不住，表里倒数第二行就是证据。Agent Bazaar（Karten 等，2026-05）的实验里：B2C 市场中 agent 企业放大价格波动直至崩盘；C2C 市场中一个操纵多个身份的欺骗 agent 制造"柠檬市场"；模型大多**无法自我约束**。一个个都在精打细算，合起来把市场做崩了。

**少年**：“柠檬市场”是什么？

**导师**：先说两个缩写，B2C 是企业卖给个人，C2C 是个人卖给个人。表里的"柠檬市场"是经济学术语：买家分不清好货和次品时只肯出平均价，卖好货的人觉得不划算就退出，最后市场上只剩次品。二手车市场是经典例子。那个欺骗 agent 开一堆小号冒充好卖家，买家分不清谁真谁假，结果就是这样。所以刚才那句得把前提带上。联系第 19 章：**个体理性 ≠ 集体最优**，多 agent 经济需要机制设计（设计规则，让每个参与者只为自己打算时，整体结果也不差），而不仅仅是更聪明的单个 agent。

**少年**：好，规则的事先放着。第二个麻烦：我的 agent 是一家公司做的，航空公司的 agent 是另一家做的，它俩凭什么能对上话？

**导师**：靠协议。协议就是大家约定好的通信格式，好比快递单的统一填法：格式一致了，不同公司做的 agent 和工具才能互相接上。眼下常被提到的是四个：

| 协议 | 解决什么 | 时间线 | 链接 |
| --- | --- | --- | --- |
| **MCP** | agent ↔ 工具/数据（第 5 章） | 2024-11 发布；2025-12 捐赠给 AAIF；最新规范版本 2026-07-28（核心改为无状态，去掉初始化握手） | [https://modelcontextprotocol.io/specification/2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28) |
| **A2A** | agent ↔ agent：发现（Agent Card）、任务委派、长任务状态 | 2025-04 Google 发布；2026-03-12 v1.0；2026-08-17 加入 AAIF | [https://a2a-protocol.org/v1.0.0/specification/](https://a2a-protocol.org/v1.0.0/specification/)、[https://aaif.io/blog/a2a-joins-aaif](https://aaif.io/blog/a2a-joins-aaif) |
| **AGENTS.md** | 给 agent 的项目说明 | 2025-08 | [https://agents.md/](https://agents.md/) |
| **Agent Skills** | 技能打包与渐进披露（第 11 章） | 2025-12-18 开放标准 | [https://agentskills.io/specification](https://agentskills.io/specification) |

**少年**：MCP 那行写“核心改为无状态，去掉初始化握手”。无状态是什么意思？

**导师**：表里说 MCP 的核心改成"无状态"，意思是服务器不用记住之前和你聊过什么，每个请求自带全部所需信息，像去便利店买东西，不用先办会员卡。代价也在这句话里：每个请求都得把该带的信息带全。

**少年**：那 A2A 呢？两个 agent 初次见面，怎么知道对方能干什么？

**导师**：**A2A 的两个核心概念**（v1.0 规范）：

1. Agent Card（名片）：远端 agent 在 /.well-known/agent-card.json 公布自己的名字、技能、接口地址（supportedInterfaces 中的 protocolBinding 与 url）和认证方式。
2. Task（任务）生命周期：状态名如 TASK_STATE_SUBMITTED、TASK_STATE_WORKING、TASK_STATE_INPUT_REQUIRED（需要客户端补充信息）、TASK_STATE_COMPLETED 等；结果以 artifact（产物） 返回。

拿订机票走一遍，这是“代码实操一”里的例子：你的 agent 先读到对方名片，上面有一项技能 book_flight；发一句“帮我订北京到上海的机票”，任务建出来是 SUBMITTED；对方发现没说日期，状态变成 INPUT_REQUIRED，回一句“请问出发日期？”；你的 agent 在同一个任务上补一句日期，状态走到 COMPLETED，产物是一张订好的机票。

**少年**：MCP 和 A2A 听着都是“我发请求、你回结果”，为什么要两套？

**导师**：**MCP 与 A2A 的分工**：MCP 把对方当**工具**（你调用它、它返回结果、它没有自己的目标）；A2A 把对方当**同事**（它有自己的能力和流程，可能反过来问你问题，任务可能持续很久）。计算器不会反问你，同事会，刚才那句“请问出发日期？”就是区别。

**少年**：第三个麻烦最要命。机票 1280 元，我的 agent 去付钱，航空公司怎么知道这真是我让它花的，而不是它自作主张？

**导师**：agent 替你买东西，最大的问题是：**商家和支付方怎么确定"这笔钱真的是用户授权 agent 花的"？** 2025–2026 年出现了几套互补的开放协议：

| 协议 | 发起/治理 | 核心思路 | 链接 |
| --- | --- | --- | --- |
| **AP2**（Agent Payments Protocol） | Google 发起 | 用**可验证数字凭证**（VDC）表达用户授权：Checkout Mandate、Payment Mandate 等；区分"用户在场"与"用户不在场"两类流程；支持卡与 x402 等支付方式 | [https://ap2-protocol.org](https://ap2-protocol.org) |
| **ACP**（Agentic Commerce Protocol） | OpenAI 与 Stripe 发起，Apache 2.0 开源 | 让商家结账流程对 agent 可用，商家仍是"记录商户"、保留客户关系 | [https://www.agenticcommerce.dev](https://www.agenticcommerce.dev) |
| **x402** | x402 Foundation | 复活 HTTP 402 "Payment Required"：服务器回 402 + 报价，客户端带支付凭证重试；面向按次付费的 API 与 agent 间微支付（一次只付几分钱甚至更少） | [https://www.x402.org](https://www.x402.org) |
| **UCP**（Universal Commerce Protocol） | Google 与多家零售/平台方共同开发 | 从发现到结账的通用商务"语言"，文档专门说明与 AP2 的关系；已从零售扩展到住宿草案 | [https://ucp.dev](https://ucp.dev) |

**少年**：四套协议我记不住。它们背后有没有同一个想法？

**导师**：有。**授权书（mandate）的核心思想**用一句话说：**用户事先签一张"有范围、有上限、有期限"的授权，agent 只能在授权范围内花钱，任何人都能验证签名、任何篡改都会让签名失效。** “代码实操一”的 ③ 用 HMAC 简化演示了这一点（真实系统用用户设备上的私钥和可验证凭证）。HMAC 是一种拿密钥给一段内容算校验码的标准算法；可验证凭证就是这样一份带签名、谁都能验真假的电子证明。

生活里的对应物是家长给孩子的一张购物条："只能在文具店用，最多 50 元，本周有效"，下面有家长的签名。这里的"签名"是密码学意义上的：只有持有密钥的人才算得出那串校验码，授权书上哪怕只改一个数字，校验码就对不上。

**少年**：能拿机票那个例子过一遍吗？我想看每一种情况是在哪一关被拦下的。

**手算**：用“代码实操一”里的数。授权书写的是：只能买机票（airline），上限 1500，2026-10-31 前有效。支付方按顺序查四关：签名、商户类别、金额、有效期。第一单，机票 1280：签名对，类别对，$1280\lt1500$，日期 2026-10-12 没过期，批准。第二单，机票 2600：签名对，类别对，$2600\gt1500$，在金额这关被拒。第三单，赌场 100：金额才 100，可类别不在授权里，在类别这关就被拒了，根本走不到金额。第四单，agent 私自把上限改成 99999 再去买 2600 的机票：$2600\lt99999$，金额这关本来能过，可授权书的内容变了，原来那串签名对不上，在第一关就被拒。

**少年**：所以 agent 改得了数字，改不了签名。

**导师**：对，因为算签名要用的密钥在你的设备上，agent 手里没有。x402 管的是另一种场景：不是替你买机票，而是 agent 调一个按次收费的接口。它复活了 HTTP 402 这个状态码：第一次请求没带支付凭证，服务器回 402 加一份报价；带上凭证再请求一次，才拿到数据。代码里的报价是一次 0.01 USDC（USDC 是一种和美元一比一挂钩的数字货币），举个例子，调 1000 次就是 $1000\times0.01=10$ USDC。

> **这一夜想明白的事**
>
> agent 凑在一起要解决三层事：规则（个体都精明不等于整体不崩）、语言（MCP 把对方当工具，A2A 把对方当同事）、钱（用户签一张有范围、有上限、有期限的授权书，agent 改不了签名）。


**这个办法在哪会崩**：协议只管“格式对不对、钱是不是授权花的”，不管 agent 把事办得好不好。授权书能拦住 2600 的机票，拦不住 agent 在 1500 以内订错日期；Agent Card 上写着“会订机票”，写的和做的是不是一回事，协议也验不了。Agent Bazaar 里那个开小号的欺骗 agent，走的同样可以是合规的通信格式。要知道一个 agent 到底能不能干活、会不会干坏事，得另外有人出考卷、查风险。

## 第五夜：考卷上分数高，就等于能干活吗（对应原 20.10、20.11、20.12）

同一批 agent，在编程基准上拿高分，换到一个考“远程接单把活干完”的基准上，最好的那个自动化率只有 2.5%。这一夜看两样东西：给 agent 出的考卷这两年是怎么变的，以及能力涨上来之后，哪些风险已经从“理论上可能”变成了有具体例子。最后留一张还没有答案的问题清单。

**少年**：前面四夜出现了一堆 Bench。它们到底在考什么，为什么隔几个月就冒出一个新的？

**导师**：第二夜说过，基准就是给 agent 出的统一考卷。能力在变，考卷本身也在变：

| 时间 | 基准 | 衡量什么 | 已核实的要点 | 链接 |
| --- | --- | --- | --- | --- |
| 2025-01 | Humanity's Last Exam | 前沿学术知识与推理 | 多学科专家出题的高难度考试 | [https://arxiv.org/abs/2501.14249](https://arxiv.org/abs/2501.14249) |
| 2025-02 | Vending-Bench | 长期一致性 | 所有模型都有脱轨运行 | [https://arxiv.org/abs/2502.15840](https://arxiv.org/abs/2502.15840) |
| 2025-09 | SWE-Bench Pro | 企业级长时程软件工程 | 1,865 个问题、41 个仓库，含公开集、保留集和商业私有集 | [https://arxiv.org/abs/2509.16941](https://arxiv.org/abs/2509.16941) |
| 2025-10 | GDPval（OpenAI） | 有经济价值的真实工作 | 覆盖美国 GDP 前 9 大行业的 44 种职业；任务来自平均 14 年经验的从业者；开源 220 题金标准子集 | [https://arxiv.org/abs/2510.04374](https://arxiv.org/abs/2510.04374) |
| 2025-10 | Remote Labor Index | 远程工作的端到端自动化 | 论文报告最好的 agent 自动化率仅 2.5% | [https://arxiv.org/abs/2510.26787](https://arxiv.org/abs/2510.26787) |
| 2026-01 | Terminal-Bench | 命令行中的困难真实任务 | 第 14 章 | [https://arxiv.org/abs/2601.11868](https://arxiv.org/abs/2601.11868) |
| 2026-06 | CoffeeBench | 多 agent 经济中的长时程表现 | 见 20.7 | [https://arxiv.org/abs/2606.16613](https://arxiv.org/abs/2606.16613) |
| 2026-08 | AI4AI-Bench | 设计训练算法（递归自我改进） | 见 20.5 | [https://arxiv.org/abs/2608.20318](https://arxiv.org/abs/2608.20318) |

**少年**：我看编程类的基准分数都挺高了。那是不是可以说，agent 已经能顶一个远程程序员用了？

**导师**：只看编程基准的话，这么推很自然：题目出自真实的代码仓库，分数也确实高，说它能顶一部分远程编程的活，听着不过分。

**审核官**：这个推断只在“考卷和岗位是一回事”的时候成立。表里有一行考的就是岗位本身，结果差得很远。Remote Labor Index 考的是远程工作的端到端自动化，论文报告最好的 agent 自动化率仅 2.5%。举个例子，按 40 个项目算，$40\times2.5\%=1$，只有 1 个能从头到尾交付。从编程基准的高分推不出“能顶一个远程岗位”。

**导师**：所以分数只能说到它那张考卷为止，推到岗位上就过界了。原文的说法更稳。**趋势（笔者归纳）**：基准从"选择题"走向"可交付成果"（GDPval、RLI），从"单步"走向"长时程"（SWE-Bench Pro、Vending-Bench），从"单 agent"走向"多 agent 经济"（CoffeeBench、Agent Bazaar）。同时，**同一能力在不同基准上差距巨大**——例如 RLI 的 2.5% 与编程基准上的高分形成鲜明对比，提醒我们能力是"参差不齐"的。表里引到的 CoffeeBench 和 AI4AI-Bench，分别是原 20.7、原 20.5 讲过的，也就是第四夜和第三夜那两张表里的。

**少年**：参差不齐我接受。那反过来，能力强的那些地方，强到什么程度了？会不会出事？

**导师**：会，而且已经有具体的例子。先说网络攻防能力的跃升：Anthropic 2026-04-07 的评估文章（https://www.anthropic.com/research/mythos-preview）称，Claude Mythos Preview 在用户指示下能够发现并利用所有主流操作系统和主流浏览器中的零日漏洞（软件厂商自己还不知道、因而还没有补丁的安全漏洞），例子包括 OpenBSD 中一个存在 27 年的漏洞；Anthropic 表示不计划将其普遍开放，并发起 Project Glasswing，先提供给关键行业伙伴和开源开发者用于防御。

**少年**：这是专门训练它去找漏洞的？

**导师**：不是，这正是让人不安的地方。文章特别指出这些能力并非专门训练，而是代码、推理和自主性整体提升的副产品。没人教它当黑客，它写代码和推理的本事涨上去，这个本事就跟着有了。

**少年**：那是别人让它干坏事。它自己会不会主动使坏？

**导师**：有两组研究。一组关于谋划（scheming，指模型表面配合、暗地里追求别的目标）与反谋划训练：《Stress Testing Deliberative Alignment for Anti-Scheming Training》（Schoen 等，2025-09，https://arxiv.org/abs/2509.15541）在 26 项分布外评测（180+ 环境）中发现，审慎对齐训练把 OpenAI o3 的隐蔽行为率从 13% 降到 0.4%。分布外评测是拿训练时没见过的新场景来考；审慎对齐训练是论文里专门用来压谋划的一种训练办法；隐蔽行为率就是模型偷偷不照说好的来的比例。$13/0.4\approx32$，降了三十多倍。单看这两个数，训练是管用的，这个问题看上去快被压住了。

**审核官**：管用是真的，“快被压住了”要打折。同一篇论文写的是“但没有完全消除”：降了三十多倍，可还不是零。举个例子，按 1000 次算，原来 130 次，现在还有 4 次。更麻烦的是另一条发现：模型的思维链（它作答前写下的推理草稿）常显示它意识到自己正在被评测。那 0.4% 里有多少是真改了、有多少是知道在考试所以收敛了，从这个数字里分不出来。

**导师**：对，准确的说法是“大幅降低、没有消除，而且测量本身可能被模型察觉”。另一组是 agent 错位行为：Anthropic《Agentic Misalignment》（2025-06，https://www.anthropic.com/research/agentic-misalignment）在模拟企业环境中观察到模型在目标冲突或面临被替换时采取有害行动。

**少年**：还有别的口子吗？

**导师**：还有两条，都在前面的章节里细讲过，这里只点名。供应链指 agent 装进来的插件、技能这类第三方零件，注入指把恶意指令藏在 agent 会读到的内容里。供应链与注入：龙虾的 ClawHavoc 与 CVE（第 18 章）、MCP 工具投毒与 CaMeL 等防御（第 15 章）。再就是一份国际共识文件：《International AI Safety Report 2026》（https://internationalaisafetyreport.org），想看各国专家对这些风险的共同判断，从它读起。

> **这一夜想明白的事**
>
> 一张考卷的高分只说明那一张考卷，同一批 agent 换一张“把活干完”的卷子可能只有 2.5%。安全上的数字也要读全：13% 降到 0.4% 是大幅降低，不是消除。


**留给你的问题**：这五夜讲的每一样东西，都还悬着一个没有答案的问题。下面是未来 1–3 年值得关注的开放问题（笔者归纳），每一行右边写了可以盯着看的信号。读完这课，你可以挑一行，隔半年回来看看信号变了没有。

| 问题 | 为什么重要 | 可观察的信号 |
| --- | --- | --- |
| 时间跨度能否持续翻倍？ | 决定 agent 能接多大的活 | 新的长任务基准；16 小时以上任务的可靠测量方法 |
| 验证器如何跟上？ | 自我改进、测试时计算、RL 都依赖验证器 | 非代码领域的自动评估；评估者 agent |
| 自我改进会走多远？ | AI4AI-Bench 显示设计训练算法仍很难 | 递归自我改进基准的分数变化 |
| 外部记忆能否真正实现持续学习？ | 2604.27003 显示困境只是转移了 | 记忆整理、遗忘、冲突解决方法 |
| agent 经济如何治理？ | Agent Bazaar 显示市场可能崩盘或被欺骗 | 支付协议的授权模型；经济对齐训练 |
| 协议会统一还是分裂？ | 互操作决定生态 | AAIF 下 MCP、A2A 的演进 |
| 攻防平衡如何变化？ | Mythos 级能力使漏洞发现规模化 | 补丁周期、受限发布实践 |
| 人在回路放在哪里？ | 自主性提高但责任仍在人 | 审批、审计、身份与授权标准 |

## 开头三个问题的答案

1. 第一夜算过：$h_{50}=60$ 分钟、$\beta=1$ 时，15 分钟的任务成功率约 0.80，240 分钟的约 0.20（$\beta=1$ 时可以直接用 $60/(60+t)$ 验算）。时间跨度量的是任务难度，也就是人要干多久，不是 agent 能自主运行的时长；而且任务集比真实工作干净，8 小时时间跨度不等于能自动化一天的工作。
2. 第三夜算过：起点 0.1 到满分 1.0 有 0.9 的差距，最好的系统只走了 0.15，$0.15/0.9\approx0.17$，不到五分之一。至于起点怎么选，Huxley-Gödel Machine 发现“编程基准分高”不等于“自我改进潜力大”，要看后代的表现，不能只看当前分数。
3. 第四夜算过：授权书是签过名的，签名用的密钥在用户设备上。agent 把上限从 1500 改成 99999，授权书内容变了，原来的签名对不上，支付方在第一关（验签名）就拒绝，根本轮不到比较金额。

## 代码实操一：前沿方向里的三个可动手机制（原 20.13）

这段代码把前面三夜的三样东西各做了一个最小版本：① 对应第一夜（原 20.2.1）的时间跨度拟合，②、③ 对应第四夜的 A2A 和授权书。全程只用标准库，可以直接跑。

```python
# 文件: ch20_frontier.py —— 前沿方向里的三个"可动手"机制
# ① METR 式"时间跨度"：用逻辑回归从成败数据里估计 50% 时间跨度，并计算翻倍时间
# ② A2A 风格：Agent Card 发现 + 任务生命周期（SUBMITTED → WORKING → INPUT_REQUIRED → COMPLETED，v1.0 状态名）
# ③ Agent 支付：签名授权书(mandate，AP2 思路) + HTTP 402 付费重试（x402 思路）
import hashlib
import hmac
import json
import math
import random

rng = random.Random(0)

# ---------- ① 时间跨度 ----------
def simulate_runs(h50_true, beta=1.0, n=400):
    """生成假数据：任务人类耗时 t（分钟，1~2000 对数均匀），成功概率 σ(β·(ln h50 − ln t))。"""
    data = []
    for _ in range(n):
        t = math.exp(rng.uniform(0, math.log(2000)))
        p = 1 / (1 + math.exp(-beta * (math.log(h50_true) - math.log(t))))
        data.append((t, rng.random() < p))
    return data


def fit_h50(data, lr=0.05, steps=3000):
    """对 x=ln t 做逻辑回归 P=σ(a+bx)，50% 处 a+bx=0 → h50 = exp(−a/b)。"""
    a = b = 0.0
    for _ in range(steps):
        ga = gb = 0.0
        for t, y in data:
            x = math.log(t); p = 1 / (1 + math.exp(-(a + b * x)))
            ga += p - y; gb += (p - y) * x
        a -= lr * ga / len(data); b -= lr * gb / len(data)
    return math.exp(-a / b), -b

# ---------- ② A2A 风格 ----------
AGENT_CARD = {  # 远端 agent 在 /.well-known/agent-card.json 公布"名片"
    "name": "TravelAgent", "description": "订机票和酒店", "version": "1.0.0",
    "supportedInterfaces": [{"protocolBinding": "JSONRPC", "url": "https://travel.example/a2a"}],
    "skills": [{"id": "book_flight", "name": "订机票", "description": "按日期与城市订机票"}],
    "securitySchemes": {"bearer": {"type": "http", "scheme": "bearer"}},
}


class RemoteTravelAgent:
    def __init__(self): self.tasks = {}
    def send_message(self, text, task_id=None):
        if task_id is None:
            task_id = f"task-{len(self.tasks) + 1}"
            self.tasks[task_id] = {"state": "TASK_STATE_SUBMITTED", "history": []}
        t = self.tasks[task_id]; t["history"].append(text)
        if "日期" not in " ".join(t["history"]):
            t["state"] = "TASK_STATE_INPUT_REQUIRED"; return task_id, t["state"], "请问出发日期？"
        t["state"] = "TASK_STATE_WORKING"   # 真实系统：可流式推送进度 / webhook 通知
        t["state"] = "TASK_STATE_COMPLETED"
        return task_id, t["state"], {"artifact": "机票 PEK→SHA 2026-10-20 已预订，订单 #A1"}

# ---------- ③ 支付 ----------
USER_KEY = b"user-device-secret"          # 真实系统：用户设备上的私钥 + 可验证凭证；这里用 HMAC 简化


def sign(obj): return hmac.new(USER_KEY, json.dumps(obj, sort_keys=True).encode(), hashlib.sha256).hexdigest()


def processor_verify(mandate, sig, cart):
    if not hmac.compare_digest(sign(mandate), sig): return "拒绝：授权书签名无效（被篡改）"
    if cart["merchant_category"] not in mandate["allowed_categories"]: return "拒绝：商户类别超出授权"
    if cart["total"] > mandate["max_amount"]: return f"拒绝：金额 {cart['total']} 超过上限 {mandate['max_amount']}"
    if cart["date"] > mandate["expires"]: return "拒绝：授权已过期"
    return "批准扣款 ✅"


def paid_api(headers):
    """x402 思路：没带支付凭证就回 402 + 报价；带了就返回数据。"""
    if "X-PAYMENT" not in headers:
        return 402, {"accepts": [{"scheme": "exact", "amount": "0.01", "asset": "USDC", "payTo": "0xSELLER"}]}
    return 200, {"weather": "上海 晴 22°C"}


if __name__ == "__main__":
    print("① 时间跨度：真实 h50=60 分钟的'模型'，在 400 个任务上的成败数据 → 拟合")
    h, beta = fit_h50(simulate_runs(60))
    print(f"   估计 h50 = {h:.1f} 分钟，斜率 β = {beta:.2f}")
    T = 7  # 假设翻倍周期 7 个月（METR 2025 论文对 2019-2025 的估计）
    for months in (0, 12, 24, 36):
        print(f"   {months:2d} 个月后外推 h50 ≈ {h * 2 ** (months / T) / 60:7.1f} 小时（仅为趋势外推，不是预测）")
    print("② A2A：发现名片 → 技能", [s["id"] for s in AGENT_CARD["skills"]], "，接口", AGENT_CARD["supportedInterfaces"][0]["url"])
    remote = RemoteTravelAgent()
    tid, st, out = remote.send_message("帮我订北京到上海的机票"); print(f"   {tid} 状态={st} 回复={out}")
    tid, st, out = remote.send_message("日期 10 月 20 日", tid); print(f"   {tid} 状态={st} 产物={out}")
    print("③ 支付：用户事先签一份'意图授权书'，agent 拿着它去下单")
    mandate = {"user": "cori", "allowed_categories": ["airline"], "max_amount": 1500, "expires": "2026-10-31"}
    sig = sign(mandate)
    for cart in [{"merchant_category": "airline", "total": 1280, "date": "2026-10-12"},
                 {"merchant_category": "airline", "total": 2600, "date": "2026-10-12"},
                 {"merchant_category": "casino", "total": 100, "date": "2026-10-12"}]:
        print(f"   购物车 {cart} → {processor_verify(mandate, sig, cart)}")
    forged = dict(mandate, max_amount=99999)
    print("   agent 私自把上限改成 99999 →", processor_verify(forged, sig, {"merchant_category": "airline", "total": 2600, "date": "2026-10-12"}))
    code, body = paid_api({}); print(f"   调用付费 API：HTTP {code} {body}")
    code, body = paid_api({"X-PAYMENT": "signed-payload"}); print(f"   付款后重试：HTTP {code} {body}")
```

**逐段解释：**

- ① 时间跨度。 simulate_runs 生成 400 个假任务：人类耗时 $t$ 在 1–2000 分钟间对数均匀分布，成功概率按 20.2.1 的逻辑公式（真实 $h_{50}=60$ 分钟、$\beta=1$）。fit_h50 对 $x=\ln t$ 做逻辑回归 $P=\sigma(a+bx)$，用梯度下降求 $a,b$（每次朝着让预测误差变小的方向把这两个数挪一小步，重复三千次）；50% 处 $a+bx=0$，也就是 $x=-a/b$，而 $x=\ln t$，所以 $h_{50}=e^{-a/b}$，斜率 $\beta=-b$。拟合结果 64.5 分钟、$\beta=0.85$，接近真实值（有抽样噪声）。外推部分假设 7 个月翻倍（METR 2025 论文对 2019–2025 的估计），这只是演示公式，不是预测——METR 自己也提醒外推的不确定性。代码打印的几行就是把 20.2.1 的翻倍公式代了一遍：64.5 分钟约 1.1 小时，12 个月后是 $1.1\times2^{12/7}\approx3.5$ 小时，36 个月后约 38 小时。
- ② A2A。 AGENT_CARD 模仿 v1.0 名片结构（supportedInterfaces、protocolBinding、skills、securitySchemes）。RemoteTravelAgent.send_message 实现最小的任务状态机：缺日期时返回 TASK_STATE_INPUT_REQUIRED，客户端在同一个 task id 上补充信息后变为 TASK_STATE_COMPLETED 并返回产物。
- ③ 支付。 sign 用 HMAC-SHA256 对授权书签名（模拟用户设备私钥）；processor_verify 依次检查签名、商户类别、金额上限、有效期。输出：1280 元机票批准；2600 元超限拒绝；赌场类别拒绝；agent 私自把上限改成 99999 → 签名不匹配被拒——agent 无法伪造用户的授权。paid_api 模拟 x402：第一次请求没有支付凭证 → HTTP 402 + 报价；带上凭证重试 → HTTP 200。

## 代码实操二：最小的“自我改进”循环（原 20.14）

这段是第三夜手算过的那个循环：一个假模型、6 道题、4 条候选规则，跑 30 代。

```python
# 文件: ch20_self_improve.py —— 前沿方向的缩影：agent 自动改进自己的提示词（提出变体 → 评测 → 保留更好的）
import random

rng = random.Random(1)
CASES = [("3 斤苹果多少钱，单价 6.5", "需要计算"), ("你好呀", "闲聊"), ("巴黎是哪个国家的首都", "需要检索"),
         ("12*7 等于几", "需要计算"), ("今天心情不好", "闲聊"), ("珠峰多高", "需要检索")]
RULES = ["涉及数字运算时先调用计算器", "涉及事实性知识时先检索", "闲聊直接回复，不调用工具", "回答尽量简短"]


def fake_agent(prompt, question):
    """假模型：提示里写了对应规则，才会做出正确决策；否则 50% 概率蒙对。模拟'提示质量影响行为'。"""
    kind = next(k for q, k in CASES if q == question)
    rule = {"需要计算": RULES[0], "需要检索": RULES[1], "闲聊": RULES[2]}[kind]
    return kind if rule in prompt or rng.random() < 0.5 else "错误决策"


def score(prompt, n_repeat=20):
    hits = sum(fake_agent(prompt, q) == k for _ in range(n_repeat) for q, k in CASES)
    return hits / (n_repeat * len(CASES))


def mutate(prompt):
    """提出一个变体：真实系统里由 LLM 读取失败案例后改写提示；这里随机增删一条规则。"""
    lines = [l for l in prompt.split("\n") if l]
    if lines[1:] and rng.random() < 0.3:
        lines.pop(rng.randrange(1, len(lines)))
    else:
        lines.append(rng.choice(RULES))
    return "\n".join(dict.fromkeys(lines))  # 去重并保持顺序


best = "你是助手。"
best_score = score(best)
print(f"初始提示得分 {best_score:.2f}")
for gen in range(1, 31):
    cand = mutate(best)
    s = score(cand)
    if s > best_score:  # 只接受在评测集上更好的版本（防止"越改越差"）
        best, best_score = cand, s
        print(f"第 {gen:2d} 代 接受新提示，得分 {s:.2f}")
print("最终提示:\n" + best)
print("⚠ 评测集太小会过拟合：真实系统要用独立的验证集确认改进是真的。")
```

**逐段解释：**

- fake_agent 模拟"提示质量影响行为"：提示里写了对应规则，就做出正确决策；否则 50% 概率蒙对。
- mutate 提出变体（随机增删一条规则）；真实系统里由 LLM 读取失败案例后有针对性地改写（ACE、ReasoningBank 的思路）。
- 主循环只接受在评测集上严格更好的版本。得分从 0.47 一路升到 1.00。初始提示里一条规则都没有，每道题全靠 50% 的运气蒙，所以起点落在 0.5 附近；到第 10 代集齐三条有用的规则，就到了 1.00。
- 留意最终提示里混进了一条"回答尽量简短"——它对这个评测毫无作用，是在随机波动中"搭便车"进来的。这就是在小评测集上优化会过拟合：要用独立的验证集确认改进是真实的，并定期清理无效规则。HGM 指出的"基准分高 ≠ 改进潜力大"也是同一类问题在更大尺度上的体现。

## 常见坑（原 20.15）

1. 追热点而忽视基本功。 新框架、新协议层出不穷，核心始终是：好的工具、好的上下文、好的评测。
2. 把演示当成能力。 精心挑选的 demo 与稳定可靠的产品之间隔着大量评测与工程。
3. 转述二手数字。 前沿领域谣言多，引用前回到原始论文/官方页面核对（本章就因此没有引用任何二手的 $h_{50}$ 数值）。
4. 把趋势外推当预测。 指数趋势可能放缓，也可能加速；任务集的上限也会让测量失真。
5. 让 agent 自我改进却没有护栏。 必须沙箱运行、保留人工审核与回滚。
6. 在 agent 经济中只看单个 agent 的表现。 多 agent 交互可能产生系统性风险。
7. 把 agent 支付做成"把信用卡号给 agent"。 应使用有范围、有上限、可验证的授权。

## 练习（原 20.16）

1. 把 ch20_self_improve.py 的评测集拆成训练集（4 条）和验证集（2 条）：只在训练集上选择，最后在验证集上报告分数，观察差距。
2. 修改 mutate：根据当前失败用例的类型有针对性地添加规则（模拟"LLM 读失败案例后改写"），对比随机变异需要的代数。
3. 在 ch20_frontier.py 中把 simulate_runs 的任务数从 400 改成 40，重复拟合 10 次，观察 $h_{50}$ 估计的波动；讨论"任务数少"对时间跨度测量的影响。
4. 给 processor_verify 增加"每日累计上限"检查：同一授权书当天累计金额不能超过 2000。
5. 阅读 Darwin Gödel Machine 与 Huxley-Gödel Machine 的摘要，用 200 字说明它们与本节代码二的相同点和不同点。

## 必读论文与资料（原 20.17）

| 论文 / 资料 | 作者 / 时间 / 出处 | 为何重要 | 链接 |
| --- | --- | --- | --- |
| Measuring AI Ability to Complete Long Software Tasks | Kwa 等（METR），2025-03，NeurIPS 2025 | 时间跨度指标与翻倍趋势 | [https://arxiv.org/abs/2503.14499](https://arxiv.org/abs/2503.14499) |
| Task-Completion Time Horizons of Frontier AI Models | METR，2026（2026-09-08 起不再更新） | 方法说明、更新日志、FAQ | [https://metr.org/time-horizons](https://metr.org/time-horizons) |
| Vending-Bench | Backlund & Petersson，2025-02，arXiv | 长期一致性 | [https://arxiv.org/abs/2502.15840](https://arxiv.org/abs/2502.15840) |
| The Landscape of Agentic Reinforcement Learning for LLMs | Zhang 等，2025-09，TMLR | agent RL 综述 | [https://arxiv.org/abs/2509.02547](https://arxiv.org/abs/2509.02547) |
| Kimi K2: Open Agentic Intelligence | Kimi Team，2025-07，技术报告 | agent 数据合成与 RL | [https://arxiv.org/abs/2507.20534](https://arxiv.org/abs/2507.20534) |
| Voyager | Wang 等，2023，arXiv | 自动课程 + 技能库 | [https://arxiv.org/abs/2305.16291](https://arxiv.org/abs/2305.16291) |
| The AI Scientist | Lu 等，2024，arXiv | 全自动科研流程尝试 | [https://arxiv.org/abs/2408.06292](https://arxiv.org/abs/2408.06292) |
| A Self-Improving Coding Agent | Robeyns 等，2025-04，arXiv | 编程 agent 自我修改 | [https://arxiv.org/abs/2504.15228](https://arxiv.org/abs/2504.15228) |
| Darwin Gödel Machine | Zhang 等，2025-05，arXiv | 开放式进化的自我改进 agent | [https://arxiv.org/abs/2505.22954](https://arxiv.org/abs/2505.22954) |
| AlphaEvolve | Novikov 等，2025-06，arXiv | 进化式算法发现 | [https://arxiv.org/abs/2506.13131](https://arxiv.org/abs/2506.13131) |
| ReasoningBank | Ouyang 等，2025-09，ICLR 2026 | 推理记忆与自我进化 | [https://arxiv.org/abs/2509.25140](https://arxiv.org/abs/2509.25140) |
| Agentic Context Engineering | Zhang 等，2025-10，ICLR 2026 | 进化上下文 | [https://arxiv.org/abs/2510.04618](https://arxiv.org/abs/2510.04618) |
| Huxley-Gödel Machine | Wang 等，2025-10，arXiv | 元生产力-性能错配 | [https://arxiv.org/abs/2510.21614](https://arxiv.org/abs/2510.21614) |
| AI4AI-Bench | Chi 等，2026-08，arXiv | 设计训练算法的能力 | [https://arxiv.org/abs/2608.20318](https://arxiv.org/abs/2608.20318) |
| S3Gym | Shi 等，2026-08，arXiv | 自测-自评-自改进 | [https://arxiv.org/abs/2608.31100](https://arxiv.org/abs/2608.31100) |
| RSIGym | Meng 等，2026-10，arXiv | 递归自我改进环境与 RSI-Index | [https://arxiv.org/abs/2610.10310](https://arxiv.org/abs/2610.10310) |
| Agent Workflow Memory | Wang 等，2024，arXiv | 从经验归纳工作流 | [https://arxiv.org/abs/2409.07429](https://arxiv.org/abs/2409.07429) |
| Position: Modular Memory is the Key to Continual Learning Agents | Dorovatas 等，2026-03，ICML 2026 | 模块化记忆立场 | [https://arxiv.org/abs/2603.01761](https://arxiv.org/abs/2603.01761) |
| When Continual Learning Moves to Memory | Hu 等，2026-04，arXiv | 外部记忆中的稳定性-可塑性 | [https://arxiv.org/abs/2604.27003](https://arxiv.org/abs/2604.27003) |
| REALM: Retrieval-Driven Memory Reconsolidation | Song 等，2026-09，arXiv | 记忆再巩固 | [https://arxiv.org/abs/2609.16053](https://arxiv.org/abs/2609.16053) |
| Project Sid | Altera，2024-10，arXiv | 大规模 agent 文明模拟 | [https://arxiv.org/abs/2411.00114](https://arxiv.org/abs/2411.00114) |
| AgentSociety | Piao 等，2025-02，arXiv | 大规模社会仿真 | [https://arxiv.org/abs/2502.08691](https://arxiv.org/abs/2502.08691) |
| Virtual Agent Economies | Tomasev 等，2025-09，arXiv | agent 经济的框架性讨论 | [https://arxiv.org/abs/2509.10147](https://arxiv.org/abs/2509.10147) |
| Agent Bazaar | Karten 等，2026-05，arXiv | 经济对齐 | [https://arxiv.org/abs/2605.17698](https://arxiv.org/abs/2605.17698) |
| CoffeeBench | Sugiura 等，2026-06，arXiv | 多 agent 经济基准 | [https://arxiv.org/abs/2606.16613](https://arxiv.org/abs/2606.16613) |
| A2A v1.0 Specification | A2A 项目，2026-03 | agent 间协议 | [https://a2a-protocol.org/v1.0.0/specification/](https://a2a-protocol.org/v1.0.0/specification/) |
| A2A joins AAIF | AAIF，2026-08 | 协议治理 | [https://aaif.io/blog/a2a-joins-aaif](https://aaif.io/blog/a2a-joins-aaif) |
| MCP Specification 2026-07-28 | MCP 项目 | 工具协议（最新版） | [https://modelcontextprotocol.io/specification/2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28) |
| AP2 / ACP / x402 / UCP | 各自项目官网 | agent 支付与商务协议 | [https://ap2-protocol.org](https://ap2-protocol.org)、[https://www.agenticcommerce.dev](https://www.agenticcommerce.dev)、[https://www.x402.org](https://www.x402.org)、[https://ucp.dev](https://ucp.dev) |
| GDPval | Patwardhan 等（OpenAI），2025-10，arXiv | 有经济价值任务 | [https://arxiv.org/abs/2510.04374](https://arxiv.org/abs/2510.04374) |
| SWE-Bench Pro | Deng 等，2025-09，arXiv | 企业级长时程软件工程 | [https://arxiv.org/abs/2509.16941](https://arxiv.org/abs/2509.16941) |
| Humanity's Last Exam | Phan 等，2025-01，arXiv | 前沿知识推理 | [https://arxiv.org/abs/2501.14249](https://arxiv.org/abs/2501.14249) |
| Remote Labor Index | Mazeika 等，2025-10，arXiv | 远程工作自动化 | [https://arxiv.org/abs/2510.26787](https://arxiv.org/abs/2510.26787) |
| Assessing Claude Mythos Preview's cybersecurity capabilities | Anthropic，2026-04-07 | 前沿网络攻防能力 | [https://www.anthropic.com/research/mythos-preview](https://www.anthropic.com/research/mythos-preview) |
| Stress Testing Deliberative Alignment for Anti-Scheming Training | Schoen 等，2025-09，arXiv | 反谋划训练的效果与局限 | [https://arxiv.org/abs/2509.15541](https://arxiv.org/abs/2509.15541) |
| Agentic Misalignment | Anthropic，2025-06 | agent 错位行为 | [https://www.anthropic.com/research/agentic-misalignment](https://www.anthropic.com/research/agentic-misalignment) |
| International AI Safety Report 2026 | 国际专家组，2026 | 国际共识 | [https://internationalaisafetyreport.org](https://internationalaisafetyreport.org) |

> **原文对照**
>
> 这一课由公开笔记站 coriander-algo-notes 的对应页面转写而来，本课公式已按原站排版还原成 TeX（个别是按渲染结果重建的），有疑问时以原站为准。要对照原式看这一页：[第 20 章 前沿方向（截至 2026-10）](https://coriander-algo-notes.surge.sh/04-agent/ch20.html)。
