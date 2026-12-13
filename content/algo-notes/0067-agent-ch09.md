---
title: "多 Agent 协作与编排"
date: "2026-12-13"
draft: false
description: "一家公司不会让一个人包办所有事：前台分诊，财务处理退款，技术支持排查故障；大项目由经理拆分任务，交给几个人并行做，最…"
summary: "一家公司不会让一个人包办所有事：前台分诊，财务处理退款，技术支持排查故障；大项目由经理拆分任务，交给几个人并行做，最…"
tags: ["LLM Agent"]
series: ["算法与 AI 系统笔记"]
series_order: 67
weight: 67
math: true
ShowToc: true
TocOpen: false
---

一个 agent 干不过来的时候，多叫几个是不是就行了？这一课要解决的问题是：多个 agent 怎么分工、活怎么交到下一个手里，以及什么时候根本不该拆。这一课是一场深夜长谈：少年刚上大学，导师陪他把多 agent 协作与编排从头捋一遍，审核官会在第一夜进来，给“人多好办事”这句话泼一盆冷水。四个晚上，从公司前台讲到三段各自能跑的编排代码。

## 读完这课你能回答这三个问题

1. 一个调研问题，单个 agent 读 3 万 token 的资料就能答；拆给 3 个子 agent 之后总量为什么变成了 10 万 token？多花的钱买到了什么？
2. 用户说“订单 A1001 我想退款”，分诊 agent 一句话都没回答用户，最后回话的却是退款 agent。中间到底发生了什么？
3. 三个工作者各要 0.1 秒，为什么总共只等约 0.1 秒而不是 0.3 秒？写作—评审循环在最坏情况下会转几步才停？

## 第一夜：一个 agent 能干的活，为什么要拆给好几个（对应原 9.1）

少年上一课刚给自己的 agent 加上了规划，它现在能把一个长任务拆成步骤一步步做完。他的下一个念头很自然：既然能拆步骤，干脆每个步骤配一个专门的 agent，岂不是更强。这一夜先弄清多 agent 到底是什么，再算一笔账，看“多叫几个”要付多少钱。

**少年**：我想把我的 agent 拆成五六个，一个管搜索，一个管总结，一个管写作。专人专事，应该比一个什么都干的强吧？

**导师**：先看公司是怎么做的。一家公司不会让一个人包办所有事：前台分诊，财务处理退款，技术支持排查故障；大项目由经理拆分任务，交给几个人并行做，最后汇总。多 agent 系统就是这种分工：**多个各有专长（不同系统提示、工具、甚至不同模型）的 agent 协作完成任务**。

**少年**：“各有专长”听着很玄。同一个模型，怎么就有不同专长了？

**导师**：回忆一下前几章，一个 agent 就是“一个模型 + 一段系统提示 + 一组工具 + 一个循环”，系统提示是写在最前面、规定它身份和规矩的那段话。所以“不同专长”落到实处，就是给每个 agent 写不同的岗位说明、发不同的工具。退款专员的岗位说明写“你负责退款与账单”，手里有退款工具；技术支持的岗位说明写“你负责故障排查”，手里没有退款工具。就这么朴素。

**少年**：那标题里的“编排”呢？

**导师**：“编排”（orchestration）指的是安排谁先做、谁后做、谁把结果交给谁，像乐队指挥，自己不演奏，只管调度。分工解决“谁会干什么”，编排解决“活怎么流转”。分工清楚了，调度也有人管，按公司里的经验，专人专事一般比一个人包办做得好，你想拆成五六个，方向上说得通。

**审核官**：“专人专事比一个人包办好”，这句在公司里成立，搬到 agent 身上就说得太满了。公司里同事之间递句话几乎不花钱，agent 之间每传一次话、每多读一遍资料，都要按 token 算钱。token 是模型读写文字时的计量单位，读多少、写多少，账单就按它算。所以多 agent 不是越多越好，每多一个 agent，就多了通信成本和出错点。先别谈能干不能干，把账算一下。

**少年**：通信成本能有多大？不就是互相多说几句话吗。你算给我看。

**审核官**：随手举个数。一个调研问题，单个 agent 读 3 万 token 的资料就能答；拆给 3 个子 agent，每个各读 3 万，编排者自己拆任务、读结论再花 1 万。

**手算**：单 agent：3 万 token。多 agent：三个子 agent 一共 $3\times 3=9$ 万，加上编排者的 1 万，总量就是 $3\times 3+1=10$ 万 token。是单 agent 的三倍还多。

要是照少年说的拆成 5 个子 agent（这是我另设的例子，每个仍读 3 万，编排者仍算 1 万），就是 $5\times 3+1=16$ 万 token。

**少年**：三倍多的钱，买到了什么？

**审核官**：换来的是三路同时进行、查得更广，但账单是实打实涨了的。这不是我一个人的说法。Anthropic 在介绍其多 agent 研究系统时提到，这类系统消耗的 token 远多于单 agent 对话，适合价值高、可以大量并行的任务（[https://www.anthropic.com/engineering/multi-agent-research-system](https://www.anthropic.com/engineering/multi-agent-research-system)，2025-06）。注意它的限定词：价值高、能大量并行。你那个“搜索、总结、写作”是一个接一个的流水线，并行不起来，钱花了，快不了。

**少年**：那除了贵，还有别的毛病吗？

**审核官**：有，出错点。研究“Why Do Multi-Agent LLM Systems Fail?”（Cemri 等，2025）系统归纳了多 agent 系统的失败模式，包括规格与设计问题、agent 之间的错位、任务验证不足等。岗位说明没写清、两个 agent 对同一件事理解不一样、做完了没人检查，这三样在单 agent 里要么不存在，要么轻得多。

**导师**：我那句话得补上边界。专人专事搬到 agent 这里，要先过算账这一关：单 agent 加上好工具通常更便宜、更容易调试，文末常见坑第 1 条说的就是这个；只有任务值这个钱、又确实能并行或确实需要隔离职责的时候，才拆。

> **这一夜想明白的事**
>
> “不同专长的 agent”只是不同的岗位说明加不同的工具。拆开不是免费的：3 万 token 的活拆成三路要花 10 万，换到的是并行和更广的覆盖，换不到的时候就别拆。


**这个办法在哪会崩**：就算认定了要拆，“像公司一样分工”这句话还是落不了地。公司里有流程图、有工单系统、有经理盯着。几个 agent 摆在那里，第一个干完之后下一步该谁干？是程序员事先写死，还是让模型自己看着办？这个问题不回答，多 agent 就只是几个互不相干的单 agent。

## 第二夜：下一步该谁干，谁说了算（对应原 9.2「常见的编排模式」、9.3 ①）

少年决定先做一个最小的多 agent：一个负责写一句定义，一个负责挑毛病，挑出毛病就打回去重写。两个 agent，却已经碰到了昨晚留下的问题：写完了交给谁，评审完了又回到谁。这一夜把常见的几种分工方式摆出来，再把其中最“死板”的一种走一遍。

**少年**：分工有哪些现成的套路？

**导师**：分工的方式有好几种，区别主要在“下一步该谁干”由谁说了算：是程序员事先画好的流程，还是模型临场决定。

| 模式 | 控制方式 | 适用场景 |
| --- | --- | --- |
| 状态图 / 工作流 | 程序员定义节点与（条件）边，状态在节点间流转 | 流程较确定、需要检查点/人工审批/可回放 |
| 交接（handoff） | 当前 agent 通过特殊“转交”工具把对话交给另一个 agent | 客服分诊、按领域路由 |
| agent 作为工具 | 主 agent 把子 agent 当成普通工具调用，拿回结果后继续主导 | 主 agent 需要保持控制权 |
| 编排者—工作者 | 编排者动态拆分子任务，并行派发，再汇总 | 研究、大范围检索、可并行的分析 |
| 辩论 / 评审 | 多个 agent 互相质疑或一个生成一个评审 | 提升事实性、质量把关 |
| 角色扮演社会 | 多个角色（产品经理、工程师、测试）按流程协作 | 研究性质的软件开发模拟（MetaGPT、ChatDev） |

**少年**：我那个“写了再评”像是第五行，辩论 / 评审。可它怎么实现？第一行的“状态图”我完全看不懂，节点、边、状态、检查点，一个词都没见过。

**导师**：你的写作—评审正好可以用第一行来实现，所以这几个词得多说两句。把流程画成一张图：节点是流程里的一个环节（代码里就是一个函数），边是环节之间的箭头，条件边是带判断的箭头，比如“评审通过就结束，不通过就回去重写”。状态是所有环节共用的一张记录表，谁干完活就往上面填一栏。检查点相当于游戏存档，每过一个环节存一次，出了问题可以读档重来，也可以停在某一步等人来审批。

**少年**：那我的图就是两个节点：写作连到评审，评审那里分个岔。

**导师**：对。原站在这里放了一张图，画的正是 9.3 节代码要实现的三种模式。第一种是状态图：写作节点连到评审节点，不通过就绕回写作，通过就结束。第二种是交接：分诊 agent 看问题类型，调用 transfer_to_billing 把对话交给退款 agent，或者调用 transfer_to_tech 交给技术 agent。第三种是编排者—工作者：编排者把任务分给三个子 agent 同时做，最后汇总。今晚走第一种，后两种留到明晚。

**少年**：能拿我的例子一步步走给我看吗？

**导师**：代码里负责照着图把流程跑起来的那段程序叫 StateGraph，下面管它叫引擎，只有 40 行。每个节点是一个函数，读状态表，返回“要更新的那几栏”；引擎负责合并状态、按边跳转；每步保存一个检查点。

**手算**：状态表一开始只有一栏：rounds 等于 0。

第 1 步，write 节点：写手交出“初稿：agent 就是会用工具的模型。”，rounds 变成 1。存档。边是固定的，走向 review。

第 2 步，review 节点：评审看到的是初稿，回了一条“意见：定义太窄，缺少记忆与循环。”，填进 feedback 一栏。存档。这里是条件边：feedback 不是“通过”，rounds 是 1，没到 3，所以绕回 write。

第 3 步，write 节点：这次带着意见重写，得到“修订稿：agent = LLM + 工具 + 记忆 + 循环，能自主多步完成任务。”，rounds 变成 2。存档，走向 review。

第 4 步，review 节点：看到“修订稿”，回“通过”。条件边走向结束。

所以这段跑出来的执行路径是 write、review、write、review 四步，存了四个档。文末逐段解释 ① 里写的是同一条路径。

**少年**：要是评审永远不说“通过”呢？两个 agent 岂不是互相打回到天亮？

**导师**：所以条件边上除了“通过”还有第二个出口：rounds >= 3。写作—评审循环必须有上限。

**手算**：最坏情况，评审每次都给意见。write（rounds=1）、review、write（rounds=2）、review、write（rounds=3）、review，这时 rounds 到了 3，条件边强制走向结束。一共 $3\times 2=6$ 步就停。

引擎自己还有一道保险 max_steps，默认 20 步，超过就报“超过最大步数，可能出现了死循环”。6 步远没碰到 20，但如果有人把条件边写错、忘了 rounds 这个出口，这道保险会兜住。

**少年**：流程全是我事先画死的，模型一点自主权都没有。这还叫 agent 吗？

**导师**：这是状态图的短处，也是它的卖点。你精确知道每一步会去哪，能存档、能回放、能停下来等人审批。LangGraph 是一个现成的框架，第四夜会讲，它的持久化（把存档存牢，程序重启也不丢）、回放、人工审批靠的正是这一套。代价是死板：图上没画的路，它一步也不会走。流程较确定的活适合它，问题五花八门的活就不适合了。

> **这一夜想明白的事**
>
> 状态图就是“节点干活、边决定去哪、状态表记账、检查点存档”。它把“下一步该谁干”完全交给程序员，换来可控和可回放。带循环的图一定要有第二个出口。


**这个办法在哪会崩**：状态图要求你事先把所有的路都画出来。可客服台前来的人问什么的都有，退款的、报故障的、问发票的，你没法给每一种问题预先画一条边。再比如调研一个问题，该拆成几个子任务、各是什么，事先根本不知道。这两种情况，“下一步该谁干”只能让模型看了具体问题之后临场定。

## 第三夜：把对话转给别人，和把活派给别人（对应原 9.2 图中的后两种模式、9.3 ②③）

同一个客服入口，有人说“订单 A1001 我想退款”，有人说“我家网断了”。昨晚的状态图画不完这些岔路。这一夜看两种让模型自己决定走向的办法：一种是把整段对话转给别人，自己退场；一种是把活拆了派出去，自己等着收结果。

**少年**：让模型决定“交给谁”，它总得有个办法把这个决定告诉程序吧？它只会输出文字和调用工具。

**导师**：就用调用工具。交接被实现为特殊工具 transfer_to_<名字>。分诊 agent 的模型“调用”它，程序就把当前 agent 换成目标 agent，目标 agent 默认看到完整历史，也就是到这一刻为止用户和各个 agent 说过的全部内容。这个工具本身什么都不干，调用它只是一个信号：换人。OpenAI Agents SDK 的 handoff 正是这样设计的（它还提供 input_filter 来过滤传给下一个 agent 的历史）。SDK 是官方打包好的一套开发工具，第四夜会和别的框架放在一起看。

**少年**：拿退款那句话走一遍？

**手算**：用户说“订单 A1001 我想退款”。

第一轮，当前 agent 是分诊台，它手里有两个转交工具：transfer_to_billing 和 transfer_to_tech。它看到“退款”两个字，就调用 transfer_to_billing。程序发现这是个转交工具，把当前 agent 换成退款 agent，回到循环开头。

第二轮，当前 agent 是退款 agent，它没有可交接的对象，只有一个 refund 工具。它调用 refund，订单号填 A1001，拿到“订单 A1001 已退款”，最后回答“已为你办理退款，3-5 个工作日到账”。

分诊 agent 自己一句话都没回答用户，它只负责转接。要是用户说的话里没有“退款”，分诊台就调用 transfer_to_tech，技术 agent 会回一句“请重启路由器。”

**少年**：两个 agent 要是互相转来转去呢？分诊转给退款，退款又转回来。

**导师**：代码里有上限 max_handoffs，默认是 3。循环最多跑 $3+1=4$ 轮，还没人给出回答就返回“交接次数过多”。这和昨晚的 rounds 是同一个道理，带圈的流程都得有个强制出口。两个 agent 互相“客气”转个没完的情形，完整的在文末常见坑第 4 条。

**少年**：“默认看到完整历史”不会有问题吗？

**导师**：会，有两个毛病：历史越传越长，而且可能把不该给下一个 agent 看的内容也带过去，完整的在文末常见坑第 2 条。先看“越传越长”有多费钱，数字是我举例设的：对话历史已经有 2 万 token，前后交接 3 次，每个接手的 agent 都要把这 2 万读一遍，光读历史就是 $3\times 2=6$ 万 token。办法是传摘要，或用过滤器，input_filter 干的就是这个，比如只传最近一条用户消息。

**少年**：那第三种呢，编排者—工作者？和交接有什么不一样？

**导师**：交接是“这事归你了，我退场”，控制权交出去不回来。编排者—工作者是“你们各去查一块，查完告诉我”，控制权始终在编排者手里。编排者让模型把问题拆成子任务（JSON 列表，一种程序容易读取的固定格式清单），并行派给工作者，并行就是几件事同时做。上下文是一个 agent 当下能看到的全部文字；每个工作者有独立上下文，各看各的资料，只交回压缩后的结论，这也是第 6 章说的“上下文隔离”。例子里的问题是“2026 年如何系统学习 LLM agent？”，拆出来三个子任务：ReAct 原理、MCP 协议、agent 评测方法。每个工作者交回的是“三条要点（已压缩为 200 字以内）”。

**少年**：三个一起派出去，要等多久？

**手算**：三个工作者各用 sleep 0.1 秒假装干活，sleep 就是让程序原地等一会儿。排队做是 $3\times 0.1=0.3$ 秒。因为是同时进行的，三个一起等，总共只等约 0.1 秒，而不是 0.3 秒。

**少年**：三个工作者要是都去改同一个文件呢？

**导师**：那就打架了。三个人分头查资料没问题，三个人同时改一份稿子就不行，所以并行适合读多写少的任务（检索、分析）。这是文末常见坑第 5 条。

> **这一夜想明白的事**
>
> 交接和派活都是让模型临场决定走向，区别在控制权：交接是换人接管整段对话，派活是主 agent 留在原地等结果。两者都靠“工具调用”这一个动作来表达决定，也都需要次数上限。


**这个办法在哪会崩**：三段手写代码都是玩具。状态图的存档放在一个 Python 列表里，程序一关就没了；交接出了问题，你不知道是哪个 agent 在哪一轮转错的；真要让流程停下来等人审批一天再接着跑，这几十行撑不住。存档、记录、长时间运行这些事，自己从头写的工作量很快就超过编排逻辑本身。

## 第四夜：这些模式要不要自己写（对应原 9.2「框架思路对比」、9.4）

少年在网上搜了一圈，发现光是多 agent 框架就有五六个，每个都说自己最好用。这一夜回答两件事：这些框架各自替你做了什么，以及什么时候才值得把它们请进来。

**少年**：昨晚说的存档、记录这些，是不是有人写好了？

**导师**：有。上面这些模式不用每次都自己从头写，有现成的框架（别人写好的代码库）。下面这张表信息很密，第一次读只要记住前两行的区别就够了：LangGraph 让你自己把流程图画死，OpenAI Agents SDK 把走向交给模型临场决定。表的截止时间是 2026-10。

| 框架 | 核心抽象 | 思路 | 何时考虑 |
| --- | --- | --- | --- |
| **LangGraph**（LangChain 团队） | `StateGraph`：节点（函数）+ 边（含条件边）+ 共享状态；`checkpointer` 持久化；`interrupt()` 实现人在回路 | **显式的图**：你精确控制流程；持久化、断点续跑、"时间旅行"调试是强项 | 需要可控、可恢复、长时间运行的流程 |
| **OpenAI Agents SDK** | `Agent`（指令+工具+handoffs）、`Runner`、`function_tool`、guardrails、内置 tracing | **轻量、以 agent 为中心**：控制流主要由模型通过工具调用和交接决定 | 快速搭建多 agent、需要交接与护栏 |
| **AutoGen**（微软） | 可对话的 agent，多 agent 通过消息交互 | **多 agent 对话** | 研究多 agent 交互 |
| **Google ADK** | Agent、工具、多 agent 层级 | 面向 Google 生态的 agent 开发套件 | 使用 Gemini / Google Cloud |
| **Claude Agent SDK** | 把 Claude Code 背后的 agent harness 作为库提供 | **以通用 harness 为核心**：文件、shell、子 agent、skills | 想要"编程 agent 级"能力的自定义 agent |

**少年**：前两行我能对上：LangGraph 就是第二夜的状态图，Agents SDK 就是第三夜的交接。可表里又是一堆生词。

**导师**：表里的几个术语：持久化是把状态存到硬盘或数据库里，程序重启也不丢。“人在回路”是在关键步骤停下来，等人点头再继续。guardrails（护栏）是对输入和输出做的安全检查，比如拦住不该回答的问题。tracing（追踪）是把每一步谁调用了谁、说了什么都记成日志，方便事后回看。harness 是包在模型外面的那层程序，循环、工具、权限管理都由它负责，第 4 章几十行的 agent 循环就是一个最小的 harness。

文档链接：LangGraph [https://docs.langchain.com/oss/python/langgraph/overview](https://docs.langchain.com/oss/python/langgraph/overview)；OpenAI Agents SDK [https://openai.github.io/openai-agents-python/](https://openai.github.io/openai-agents-python/)；AutoGen [https://microsoft.github.io/autogen/](https://microsoft.github.io/autogen/)；Google ADK [https://google.github.io/adk-docs/](https://google.github.io/adk-docs/)。

**少年**：那我现在就该挑一个装上？手写的那几十行可以扔了？

**导师**：反过来。**选型建议**：先用第 4 章那样几十行的循环把问题跑通，确认真的需要多 agent、需要持久化或复杂分支时再引入框架。框架的价值在于持久化、追踪、部署、生态集成，而不是“agent 循环”本身。部署是把程序放到服务器上长期运行，生态集成是和别的现成工具接得上。循环你自己已经会写了，框架替你做的是昨晚说撑不住的那几样。

**少年**：框架里的写法和我们手写的差得远吗？

**导师**：概念是一一对应的。LangGraph 里同样叫 StateGraph，同样是加节点、加边，条件边用 add_conditional_edges，存档换成了一个叫 checkpointer 的东西，用 thread_id 标识一条对话线程。Agents SDK 里同样是 Agent 加 handoffs 列表，转交工具它替你生成了。两份真实框架的代码放在后面的可选小节里，对照着手写版读就行。

**少年**：框架有没有坑？

**导师**：有两个现成的。第一，框架 API 迭代很快，API 就是框架提供给你调用的那些函数和写法。后面的代码是在 langgraph 1.2.14 和 openai-agents 0.23.1（2026-10）上验证的，版本不同要对照官方文档。第二，开发时图省事用的内存存档 InMemorySaver，程序一关就没了，和昨晚那个 Python 列表是同一个毛病；正式给用户用的时候该换成什么，文末 LangGraph 那段代码后面的要点里写了。还有一条和框架无关但更要命，是常见坑第 6 条：没有 tracing，出了问题你找不到是哪个 agent 的错。tracing 是第 14 章的内容。

> **这一夜想明白的事**
>
> 框架卖的不是 agent 循环，是循环外面那一圈：存档、追踪、部署。先用几十行手写代码确认问题真的需要它，再请进来。


**这个办法在哪会崩**：留给你一个问题。这一课的三种模式，每一种都是单独演示的。真实系统里它们会套在一起：一张状态图里某个节点是一次交接，交接过去的 agent 自己又是个编排者，手下还有三个工作者。这时候第一夜审核官算的那笔账要重算：每套一层，token 乘一遍，出错点加一批，上限要设在哪一层？课件末尾的提示说第 10 章会把这些模式和单 agent 模式放在一起对比，读之前先自己想想这个问题。

## 开头三个问题的答案

1. 三个子 agent 各读 3 万是 $3\times 3=9$ 万，编排者拆任务、读结论再花 1 万，合计 $3\times 3+1=10$ 万 token。买到的是三路同时进行、查得更广。第一夜讲过，前提是任务价值高、能并行。
2. 分诊 agent 调用了 transfer_to_billing 这个转交工具，程序据此把当前 agent 换成退款 agent；退款 agent 看到完整历史，调用 refund 工具后回答用户。第三夜讲过，交接就是一次特殊的工具调用。
3. 三个工作者是同时等的，所以总共约 0.1 秒，排队才是 $3\times 0.1=0.3$ 秒，第三夜讲过。写作—评审循环最坏转 $3\times 2=6$ 步，因为条件边上有 rounds >= 3 这个出口，第二夜讲过。

## 代码实操：用纯 Python 实现三种编排模式（原 9.3）

第二夜走的是 ①，第三夜走的是 ② 和 ③，三段都在下面这一份文件里。

代码按 ①②③ 分三段，各自独立，可以一段一段看。几个写法先说明一下：lambda 是 Python 里写一次性小函数的简写，lambda s: ... 就是"输入 s，返回冒号后面的东西"。MockLLM 是前面章节用过的"假模型"，按我们写的规则回话，不联网。最后一行直接写 await 是 Jupyter 笔记本里才允许的写法，存成普通 .py 文件运行要改成 asyncio.run(orchestrator(...))。

```python
# 文件: ch09_multi_agent.py —— 多 agent：①状态图编排(类 LangGraph) ②交接 handoff(类 Agents SDK) ③编排者-工作者并行
import asyncio
import json

from agentkit import MockLLM, assistant_tool_calls, last_user_text
from toolkit import Tool, ToolRegistry, run_agent, tool

# ================= ① 一个 40 行的状态图引擎 =================
END = "__end__"


class StateGraph:
    def __init__(self):
        self.nodes, self.edges = {}, {}

    def add_node(self, name, fn):  # fn(state) -> 对 state 的部分更新(dict)
        self.nodes[name] = fn

    def add_edge(self, src, dst):  # dst 可以是固定节点名，也可以是函数 route(state)->节点名
        self.edges[src] = dst

    def run(self, state, start, max_steps=20):
        node, checkpoints = start, []
        for _ in range(max_steps):
            state = {**state, **self.nodes[node](state)}  # 合并更新
            checkpoints.append((node, dict(state)))       # 检查点：可用于回放、断点续跑、人工审批
            nxt = self.edges[node]
            node = nxt(state) if callable(nxt) else nxt
            if node == END:
                return state, checkpoints
        raise RuntimeError("超过最大步数，可能出现了死循环")


writer = MockLLM(lambda m, t: "初稿：agent 就是会用工具的模型。" if "意见" not in last_user_text(m)
                 else "修订稿：agent = LLM + 工具 + 记忆 + 循环，能自主多步完成任务。")
critic = MockLLM(lambda m, t: "通过" if "修订稿" in last_user_text(m) else "意见：定义太窄，缺少记忆与循环。")

g = StateGraph()
g.add_node("write", lambda s: {"draft": writer.chat([{"role": "user", "content": f"写定义。{s.get('feedback', '')}"}])["content"],
                               "rounds": s["rounds"] + 1})
g.add_node("review", lambda s: {"feedback": critic.chat([{"role": "user", "content": s["draft"]}])["content"]})
g.add_edge("write", "review")
g.add_edge("review", lambda s: END if s["feedback"] == "通过" or s["rounds"] >= 3 else "write")  # 条件边

final_state, cps = g.run({"rounds": 0}, start="write")
print("① 状态图执行路径:", [n for n, _ in cps])
print("   最终稿:", final_state["draft"])


# ================= ② Handoff：分诊 agent 把对话"交接"给专家 agent =================
class Agent:
    def __init__(self, name, instructions, llm, tools=(), handoffs=()):
        self.name, self.instructions, self.llm = name, instructions, llm
        self.tools, self.handoffs = list(tools), list(handoffs)


def run_with_handoffs(agent, user_input, max_handoffs=3):
    history = [{"role": "user", "content": user_input}]
    for _ in range(max_handoffs + 1):
        # 交接被实现成一种特殊工具：transfer_to_<专家名>，模型"调用"它就表示要交接
        transfer_tools = [Tool(f"transfer_to_{h.name}", lambda: "ok", {"type": "function", "function": {
            "name": f"transfer_to_{h.name}", "description": f"把对话交给 {h.name}：{h.instructions}",
            "parameters": {"type": "object", "properties": {}, "required": []}}}) for h in agent.handoffs]
        reg = ToolRegistry(agent.tools + transfer_tools)
        msgs = [{"role": "system", "content": agent.instructions}] + history
        reply = agent.llm.chat(msgs, tools=reg.schemas())
        calls = reply.get("tool_calls") or []
        target = next((h for c in calls for h in agent.handoffs if c["function"]["name"] == f"transfer_to_{h.name}"), None)
        if target:
            print(f"② {agent.name} → 交接给 {target.name}")
            agent = target  # 新 agent 接管，默认看到完整历史
            continue
        out, _ = run_agent(agent.llm, reg, msgs)  # 没有交接：当前 agent 自己用工具完成
        return f"[{agent.name}] {out}"
    return "交接次数过多"


@tool
def refund(order_id: str) -> str:
    """为订单办理退款。

    Args:
        order_id: 订单号
    """
    return f"订单 {order_id} 已退款"


def billing_policy(m, t):
    if m[-1]["role"] == "tool":
        return "已为你办理退款，3-5 个工作日到账。"
    return assistant_tool_calls(("refund", {"order_id": "A1001"}))


billing = Agent("billing", "你是退款专员，负责退款与账单问题。", MockLLM(billing_policy), tools=[refund])
tech = Agent("tech", "你是技术支持，负责故障排查。", MockLLM(lambda m, t: "请重启路由器。"))
triage = Agent("triage", "你是分诊台，判断问题类型并交接给合适的专家。",
               MockLLM(lambda m, t: assistant_tool_calls(("transfer_to_billing", {}))
                       if "退款" in last_user_text(m) else assistant_tool_calls(("transfer_to_tech", {}))),
               handoffs=[billing, tech])
print("   结果:", run_with_handoffs(triage, "订单 A1001 我想退款"))


# ================= ③ 编排者-工作者：拆子任务 → 并行派给子 agent → 汇总 =================
async def worker(subtask):
    await asyncio.sleep(0.1)  # 每个子 agent 有自己独立的上下文，只把精简结论交回来
    return {"subtask": subtask, "finding": f"关于「{subtask}」的三条要点（已压缩为 200 字以内）"}


async def orchestrator(question):
    plan = MockLLM(lambda m, t: json.dumps(["ReAct 原理", "MCP 协议", "agent 评测方法"], ensure_ascii=False))
    subtasks = json.loads(plan.chat([{"role": "user", "content": f"把研究问题拆成子任务: {question}"}])["content"])
    findings = await asyncio.gather(*(worker(s) for s in subtasks))
    return "汇总报告：\n" + "\n".join(f" - {f['subtask']}: {f['finding']}" for f in findings)


print("③", (await orchestrator("2026 年如何系统学习 LLM agent？")))
```

**逐段解释：**

- ① 状态图：StateGraph 只有 40 行。每个节点是函数 state -> 部分更新，引擎负责合并状态、按边跳转；边可以是函数（条件边），实现"评审不通过就回到写作"的循环。每步保存一个检查点，这正是 LangGraph 持久化、回放、人工审批的基础。注意 max_steps 防止死循环，以及 rounds >= 3 的退出条件——写作—评审循环必须有上限。这段跑出来的执行路径是 write、review、write、review 四步：第一次写出"初稿"，评审回了一条"意见"；带着意见重写得到"修订稿"，评审回"通过"，条件边走向结束。
- ② 交接：交接被实现为特殊工具 transfer_to_<名字>。分诊 agent 的模型"调用"它，程序就把当前 agent 换成目标 agent，目标 agent 默认看到完整历史。OpenAI Agents SDK 的 handoff 正是这样设计的（它还提供 input_filter 来过滤传给下一个 agent 的历史）。例子里用户说"订单 A1001 我想退款"，分诊 agent 看到"退款"两个字就调用 transfer_to_billing；退款 agent 接手后调用 refund 工具，拿到"订单 A1001 已退款"，最后回答"已为你办理退款，3-5 个工作日到账"。分诊 agent 自己一句话都没回答用户，它只负责转接。
- ③ 编排者—工作者：编排者让模型把问题拆成子任务（JSON 列表），用 asyncio.gather 并行派给工作者；每个工作者有独立上下文，只交回压缩后的结论——这也是第 6 章说的"上下文隔离"。三个工作者各用 sleep 0.1 秒假装干活，因为是同时进行的，总共只等约 0.1 秒，而不是 $3\times 0.1=0.3$ 秒。

## 代码实操（可选）：用真实框架实现（原 9.4）

上面是自己手写的玩具版，这一节看真实框架里同样的事怎么写，对照着读会发现概念是一一对应的。这一节跳过也不影响后面的章节。

下面两个文件需要安装框架：`pip install langgraph openai-agents`（pip 是 Python 安装第三方库的命令）。我在本机用 **langgraph 1.2.14** 和 **openai-agents 0.23.1**（2026-10）验证过。框架 API 迭代很快，若版本不同请对照官方文档。

**LangGraph 版写作—评审循环**（节点里不调用真实模型，所以不需要 API key，可以直接运行）。API key 是调用模型服务商接口时用的密钥，相当于你的账号凭证，按它计费：

```python
# 可选示例：需要额外安装依赖（见上文说明），未安装时这一格会报错，可直接跳过，不影响后面的单元
# 文件: ch09_langgraph_demo.py —— 【可选，需要 pip install langgraph】用真实 LangGraph 重写 ① 的写作-评审循环
# 本机用 langgraph 1.2.14 实测通过（2026-10）。节点函数里的"模型"仍用规则代替，所以不需要 API key。
from typing import TypedDict

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph


class State(TypedDict, total=False):
    draft: str
    feedback: str
    rounds: int


def write(state: State) -> dict:
    revised = "意见" in state.get("feedback", "")
    return {"draft": "修订稿：LLM+工具+记忆+循环" if revised else "初稿：会用工具的模型",
            "rounds": state.get("rounds", 0) + 1}


def review(state: State) -> dict:
    return {"feedback": "通过" if state["draft"].startswith("修订稿") else "意见：定义太窄"}


def route(state: State) -> str:
    return END if state["feedback"] == "通过" or state["rounds"] >= 3 else "write"


builder = StateGraph(State)
builder.add_node("write", write)
builder.add_node("review", review)
builder.add_edge(START, "write")
builder.add_edge("write", "review")
builder.add_conditional_edges("review", route, ["write", END])
graph = builder.compile(checkpointer=InMemorySaver())  # 检查点：同一 thread_id 可续跑/回放

config = {"configurable": {"thread_id": "demo-1"}}
print(graph.invoke({"rounds": 0}, config))
history = list(graph.get_state_history(config))
print("检查点数量:", len(history), "| 最近一次 next:", history[0].next)
```

要点：`StateGraph(State)` 用 `TypedDict` 声明状态；`add_conditional_edges` 定义条件边；`compile(checkpointer=InMemorySaver())` 启用检查点，`thread_id` 标识一条对话线程，`get_state_history` 可以取回每一步的快照。生产环境要用数据库支持的持久化 checkpointer，`InMemorySaver` 只适合开发，因为它把存档放在内存里，程序一关就没了。`TypedDict` 是 Python 里给字典每个键标注类型的写法，这里用来说明状态表有 draft、feedback、rounds 三栏。

**OpenAI Agents SDK 版交接：**

```python
# 可选示例：需要额外安装依赖（见上文说明），未安装时这一格会报错，可直接跳过，不影响后面的单元
# 文件: ch09_agents_sdk_demo.py —— 【可选，需要 pip install openai-agents】OpenAI Agents SDK 的 handoff 写法
# 本机用 openai-agents 0.23.1 验证了下面的对象能正确构建（2026-10）；真正运行 Runner 需要 OPENAI_API_KEY。
import os

from agents import Agent, Runner, function_tool


@function_tool
def refund(order_id: str) -> str:
    """为订单办理退款。"""
    return f"订单 {order_id} 已退款"


billing = Agent(name="billing", instructions="你是退款专员。", tools=[refund])
tech = Agent(name="tech", instructions="你是技术支持。")
triage = Agent(name="triage", instructions="判断问题类型并交接给合适的专家。", handoffs=[billing, tech])

print("triage 可交接给:", [a.name for a in triage.handoffs], "| billing 的工具:", [t.name for t in billing.tools])
if os.getenv("OPENAI_API_KEY"):
    result = Runner.run_sync(triage, "订单 A1001 我想退款")
    print(result.final_output, "| 最后回答的 agent:", result.last_agent.name)
else:
    print("未设置 OPENAI_API_KEY，跳过真实运行。")
```

要点：`@function_tool` 从函数签名和 docstring 自动生成工具 schema（和我们第 4 章的 `@tool` 思路一样，docstring 就是函数开头那段三引号里的说明文字）；`handoffs=[...]` 声明可交接对象；`Runner.run_sync` 运行整个循环，`result.final_output` 是最终输出，`result.last_agent` 是最后作答的 agent。SDK 默认开启 tracing（第 14 章）。

> **提示**
>
> 延伸：这一章讲了「多个 agent 如何协作」的基本编排模式；第 10 章会把这些模式与单 agent 模式放在一起，系统整理 2026 年最主流的十几种 LLM agent 架构，并给出对比表与选型决策流程。


## 常见坑（原 9.5）

1. 为了"多 agent"而多 agent。 单 agent + 好工具通常更便宜、更容易调试。
2. agent 之间传递完整历史，上下文爆炸且泄露不该共享的信息。传摘要，或用过滤器。
3. 职责重叠、边界模糊，导致互相推诿或重复工作。每个 agent 的指令要写清"负责什么、不负责什么、什么时候交接"。
4. 没有全局终止条件，两个 agent 互相"客气"无限循环（"你先说"）。每转一圈都在花 token，所以前面的代码里处处有 max_steps、max_handoffs 这样的上限。
5. 并行子 agent 写同一份资源产生冲突。并行适合读多写少的任务（检索、分析）。
6. 调试困难：没有 tracing 时几乎无法定位多 agent 系统的问题（第 14 章）。

## 练习题（原 9.6）

1. 给 ① 的状态图引擎增加"人工审批"：在 review 节点之后暂停，等待 input() 输入"通过/修改意见"，再继续（提示：可以把检查点存下来，从某个节点恢复运行）。
2. 给 ② 增加一个 input_filter：交接给 billing 时，只传最近一条用户消息。
3. 用 ③ 的模式实现"三个工作者分别从三个角度评审一段代码（正确性、性能、安全），编排者汇总成一份报告"。

## 必读论文（原 9.7）

| 论文 | 作者 / 年份 / 发表处 | 解决了什么、为何重要 | 链接 |
| --- | --- | --- | --- |
| CAMEL: Communicative Agents for "Mind" Exploration of Large Language Model Society | Li 等，2023，NeurIPS 2023 | 角色扮演式的双 agent 协作 | [https://arxiv.org/abs/2303.17760](https://arxiv.org/abs/2303.17760) |
| AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation | Wu 等，2023，COLM 2024 | 多 agent 对话框架 | [https://arxiv.org/abs/2308.08155](https://arxiv.org/abs/2308.08155) |
| MetaGPT: Meta Programming for A Multi-Agent Collaborative Framework | Hong 等，2023，ICLR 2024 | 把标准作业流程（SOP）编码进多 agent 协作 | [https://arxiv.org/abs/2308.00352](https://arxiv.org/abs/2308.00352) |
| ChatDev: Communicative Agents for Software Development | Qian 等，2023，ACL 2024 | 模拟软件公司的多角色开发 | [https://arxiv.org/abs/2307.07924](https://arxiv.org/abs/2307.07924) |
| Improving Factuality and Reasoning in Language Models through Multiagent Debate | Du 等，2023，ICML 2024 | 多 agent 辩论提升事实性与推理 | [https://arxiv.org/abs/2305.14325](https://arxiv.org/abs/2305.14325) |
| Why Do Multi-Agent LLM Systems Fail? | Cemri 等，2025，arXiv | 多 agent 系统失败模式的系统分类 | [https://arxiv.org/abs/2503.13657](https://arxiv.org/abs/2503.13657) |

工程文章：Anthropic《How we built our multi-agent research system》（2025-06）[https://www.anthropic.com/engineering/multi-agent-research-system](https://www.anthropic.com/engineering/multi-agent-research-system)。

> **原文对照**
>
> 这一课由公开笔记站 coriander-algo-notes 的对应页面转写而来，本课公式已按原站排版还原成 TeX（个别是按渲染结果重建的），有疑问时以原站为准。要对照原式看这一页：[第 9 章 多 Agent 协作与编排](https://coriander-algo-notes.surge.sh/04-agent/ch09.html)。
