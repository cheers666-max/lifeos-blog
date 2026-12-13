---
title: "MCP：模型上下文协议"
date: "2026-12-13"
draft: false
description: "在 USB 出现之前，每种设备都有自己的接口：打印机一种线、鼠标一种线、相机又一种线。第 4 章的工具也有同样的问题…"
summary: "在 USB 出现之前，每种设备都有自己的接口：打印机一种线、鼠标一种线、相机又一种线。第 4 章的工具也有同样的问题…"
tags: ["LLM Agent"]
series: ["算法与 AI 系统笔记"]
series_order: 63
weight: 63
math: true
ShowToc: true
TocOpen: false
---

你给 Cursor（一款带 AI 助手的写代码软件）写了一个“查数据库”的工具，想拿到 Claude Desktop（一款 AI 聊天软件）里接着用，结果发现得重写一遍。这一课要解决的就是这件事：怎么让一个工具只写一次，哪家 AI 应用都能接。这一课是一场深夜长谈：少年刚上大学，导师陪他把 MCP 从头捋一遍；第四夜审核官会来，把“插上就能用”这句话没说的那一半补上。

## 读完这课你能回答这三个问题

1. 5 个 AI 应用、20 个数据源，不用 MCP 要写多少段接线代码？用了 MCP 是多少份工作？这时再来第 6 个应用，两种做法各要多干多少？
2. 客户端一口气发出 1 号和 2 号两个请求，2 号的回答先回来，凭什么不会对错？notifications/initialized 这条消息为什么干脆没有号？
3. 模型把工具名写错了，和客户端把方法名写错了，服务器的两种回答有什么不一样？-32601 出现在哪一种里？

## 第一夜：同一个工具，为什么换个应用就得重写（对应原 5.1）

少年这学期用第 4 章学的办法给 Cursor 写了个“查数据库”工具，用得挺顺手。今晚他想让 Claude Desktop 也用上，打开文档一看，接法完全不一样。这一夜只算一笔账：这样一个一个接下去，总共要写多少遍。

**少年**：我就不明白了，同一个函数，同一个数据库，凭什么换个应用就要重写？

**导师**：你家里有没有一抽屉旧数据线？在 USB 出现之前，每种设备都有自己的接口：打印机一种线、鼠标一种线、相机又一种线。第 4 章的工具也有同样的问题：你给 Cursor 写的“查数据库”工具，不能直接给 Claude Desktop 用；给 A 框架写的 GitHub 工具（GitHub 是程序员存放代码的网站），换到 B 框架要重写。这里的“工具”沿用第 4 章的说法，就是模型可以请程序代为执行的一个函数，比如“查天气”“查数据库”。

**少年**：重写一遍也就一晚上的事，至于专门讲一课吗？

**导师**：你只有一个工具、两个应用，当然不至于。把数放大看。有 $M$ 个 AI 应用和 $N$ 个数据源，就要写 $M\times N$ 个集成。数据源就是模型想查的东西放在哪儿，一个数据库、一个网盘、一个代码仓库，各算一个。“集成”说白了就是把某个应用和某个数据源接通的那段专用代码。

**少年**：能代一组数算给我看吗？

**手算**：代一组数感受一下。假设有 5 个 AI 应用、20 个数据源，每个应用都想接上每个数据源，就得写 $5\times 20=100$ 段接线代码；以后每多出一个新应用，还要再补 20 段。

**少年**：100 段。而且每段都是差不多的活。

**导师**：所以有人出来定了一个统一接口。**MCP（Model Context Protocol，模型上下文协议）就是 AI 应用的“USB 接口”**：数据源/工具方写一个 **MCP 服务器**，任何支持 MCP 的 AI 应用（**MCP 客户端/宿主**）都能直接接入。客户端和宿主这两个词明晚再细分，今晚你就当它们是“应用这一头”。名字里的“协议”，指的是双方事先约好的一套说话格式，就像 USB 规定了插口什么形状、每根针传什么，哪家厂子照着做出来的线都插得上。

**少年**：那账怎么变？

**导师**：有了统一格式，$M\times N$ 就变成 $M+N$。

**手算**：还是 5 个应用、20 个数据源：每个应用只需要实现一次 MCP 客户端，每个数据源只需要写一个 MCP 服务器，总共 $5+20=25$ 份工作，比原来的 100 份少了四分之三。应用和数据源越多，省得越多。

**少年**：再算一个。第 6 个应用进来呢？

**手算**：举个例子接着算。不用 MCP：新应用要把 20 个数据源挨个接一遍，多写 20 段，总数从 100 变成 $6\times 20=120$。用 MCP：新应用只实现一次客户端，多 1 份，总数从 25 变成 $6+20=26$。再把数放大一点，10 个应用、50 个数据源：$10\times 50=500$ 段对 $10+50=60$ 份，60 只有 500 的 12%。

**少年**：等等，这账有点太漂亮了。那 25 份工作里的每一份，难道和原来 100 段里的一段一样大？

**导师**：不一样大，这是代价。原来的一段只管“这个应用接这个数据源”，现在的一份要按一整套协议来写：开工前双方怎么互报家门（这叫握手）、消息写成什么格式、走哪条路送，都得照规矩来，后两夜会一样一样讲。好在这份规矩只学一次，而且大部分有现成的 SDK 替你做。SDK 是软件开发工具包，别人写好、拿来就能用的代码库。还有一个前提：两边都得支持 MCP。只要有一边不支持，这条线还是得用老办法单独接。

> **这一夜想明白的事**
>
> 没有统一接口时，工作量是应用数乘数据源数；大家都按同一套格式说话，就变成两者相加。MCP 省的是接线的次数，条件是两边都照这套格式来。


**这个办法在哪会崩**：USB 的比方只说了“口对得上”，没说插上之后两边该讲什么。一根线插进去，电脑得先知道对面是鼠标还是打印机；一个服务器接进来，应用也得先知道对面是谁、会干什么、谁有权决定用不用它。这些全都没定，光有“统一”两个字是接不通的。

## 第二夜：接上之后，谁是谁，谁说了算（对应原 5.2 的时间线、架构、三类核心能力）

少年打开 Claude Desktop 的设置，看到一栏让他填“服务器”，文档里又同时出现宿主、客户端、服务器三个词，还夹着一句“新版规范已移除握手”。这一夜先把这套协议是怎么一步步定下来的扫一眼，再把三个角色和三类能力分清楚。

**少年**：先问个背景。这套协议是谁定的？我看到文档里有好几个日期当版本号。

**导师**：给你一条时间线（截至 2026-10）。这一段是背景，扫一眼就行，不用背。先垫两个词：开源是把代码和文档公开出来，谁都能看、能用；事实标准是没有谁下命令，但大家都这么用了。里面还会冒出握手、无状态、传输这几个词，看完时间线马上讲。

- 2024-11：Anthropic 开源 MCP（https://www.anthropic.com/news/model-context-protocol）。
- 2025 年：OpenAI、Google、微软等陆续支持，MCP 成为事实标准；规范多次修订（2025-03-26、2025-06-18、2025-11-25 等版本），加入了 Streamable HTTP 传输、OAuth 授权、结构化工具输出、异步任务等。
- 2025-12-09：Linux 基金会成立 Agentic AI Foundation（AAIF），Anthropic 捐赠 MCP，OpenAI 捐赠 AGENTS.md，Block 捐赠 goose 作为创始项目（https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation）。
- 2026-07-28：发布最新规范版本 2026-07-28（https://modelcontextprotocol.io/specification/2026-07-28）。最大变化是协议核心变为无状态：移除了 initialize/initialized 握手和 Mcp-Session-Id，每个请求在 _meta 中自带协议版本和客户端能力；新增可选的 server/discover 方法；并引入正式的弃用策略（如旧的 HTTP+SSE 传输被列为弃用）。官方博客：https://blog.modelcontextprotocol.io/posts/2026-07-28/。

**少年**：最后一条我基本没看懂。握手是什么？无状态又是什么？

**导师**：**握手**是正式干活之前双方先互相报一下家门：我用哪个版本的协议、我支持哪些功能，对上了再往下走。**无状态**是说服务器不需要记住“之前跟你聊过什么”，每个请求都把需要的信息自己带全，_meta 就是请求里专门放这些随身信息的那一格。打个比方，有状态像去熟人开的小店，老板认得你，不用每次自我介绍；无状态像去银行窗口，每次都得重新出示证件，麻烦一点，但换哪个窗口都能办。

**少年**：那最新版都不握手了，我们还学握手干什么？

**导师**：因为现在外面跑着的大量服务器和 SDK 仍在使用带握手的经典流程。所以这一课的代码**以 2025-11-25 的经典流程为主**，并示意 2026-07-28 的无状态写法。你现在去接一个现成的服务器，碰上的多半还是带握手的那种。

**少年**：行。那宿主、客户端、服务器，这三个怎么分？我以为就两方：应用和工具。

**导师**：MCP 里有三个角色，先看定义，再看例子。

- 宿主（host）：用户直接使用的 AI 应用，负责管理权限、把工具交给模型。
- 客户端（client）：宿主内部与某一个服务器保持连接的组件，一对一。
- 服务器（server）：暴露能力的程序。

拿 Claude Desktop 举例。你打开的那个聊天窗口程序就是宿主。你在里面配置了“文件系统”和“GitHub”两个服务器，宿主内部就会起两个客户端，一个对一个地分别连过去。原站在这里放了一张结构图，画的就是这件事：宿主里装着大模型和若干个客户端，客户端 1 连着本地的文件系统服务器，客户端 2 连着远程的 GitHub 或数据库服务器。两条连线走的传输方式不同，一条叫 stdio，一条叫 Streamable HTTP，这两个名字先放着，明晚讲。

**少年**：为什么非要一个客户端只连一个服务器？一个客户端连两个不是更省？

**导师**：规范就是这么定的，客户端的定义本身就是“与某一个服务器保持连接的组件”。我能告诉你的是它带来的样子：每条连接各管各的，宿主站在上面统一管权限。配了两个服务器就是两个客户端，举个例子，配 5 个就是 5 个。

**少年**：还有“暴露能力”这个说法，听着怪怪的。

**导师**：意思就是服务器对外挂出一张清单：我这里能干这几件事，你们来调。清单上的东西分三类。这三类核心能力都由服务器提供，三类能力的区别在于“谁说了算”：是模型自己决定用，是应用替模型取，还是用户亲手点。

| 能力 | 谁来控制 | 例子 |
| --- | --- | --- |
| **Tools 工具** | 模型决定调用 | 搜索、建 issue、执行查询 |
| **Resources 资源** | 应用决定读取 | 文件内容、数据库表结构 |
| **Prompts 提示模板** | 用户选择使用 | "/review-code" 这样的预设工作流 |

**少年**：工具和资源我有点分不开。读一个文件，算工具还是算资源？

**导师**：看是谁拍板。如果是模型在对话中途自己决定“我要搜一下”“我要建个 issue”（issue 是 GitHub 上的一张问题单），那是工具。如果是应用觉得“这个文件的内容该放给模型看”，替模型取过来，那是资源，比如文件内容、数据库表结构。如果是你自己在输入框里点了“/review-code”，那是提示模板。同一件事放进哪一类，取决于服务器的作者想让谁来做决定。

**少年**：能力只能服务器给客户端吗？反过来行不行？

**导师**：行。客户端也可以向服务器提供能力，例如**采样（sampling）**让服务器借用宿主的模型、**引导（elicitation）**让服务器向用户索要信息（注意：2026-07-28 规范中部分客户端能力被标记为弃用，详见官方 changelog，也就是更新日志）。具体是哪几项被弃用，这门课没有展开，要以 changelog 为准。

> **这一夜想明白的事**
>
> 宿主是你打开的那个应用，它里面每连一个服务器就起一个客户端。服务器挂出来的清单分三类，分类的依据是谁拍板：工具归模型，资源归应用，提示模板归用户。


**这个办法在哪会崩**：角色和清单都只是名分。客户端和服务器是两个互不认识的程序，可能是两拨人用两种语言写的，光说“我有个工具叫搜索”没有用，对方得能一个字一个字地读懂这句话。消息到底长什么样、从哪条路送过去、先说哪句后说哪句，只要有一处没约定死，两边就对不上。

## 第三夜：管子里来回传的到底是什么（对应原 5.2 的消息格式、经典生命周期）

把宿主和服务器之间那条连线剪开来看，里面流过的只是一行一行的文字。这一夜就看这些文字：每一行怎么写，走哪条路送，以及从连上到真正调到一个工具，中间一共要来回几趟。

**少年**：文档上写“所有消息都是 JSON-RPC 2.0”。这一串缩写我一个都不认识。

**导师**：一个一个拆。JSON 是一种用花括号和“名字: 值”来写数据的文本格式，人和程序都读得懂，比如 {"name":"小明","age":18}。RPC 是“远程过程调用”的缩写，意思是请另一个程序替我执行一个函数，再把结果送回来。JSON-RPC 2.0 就是用 JSON 来写这种请求和回答的一套现成规矩，MCP 直接拿来用，没有另起炉灶。

所有消息都是 JSON-RPC 2.0，一共三种，各写一行给你看：

- 请求：{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}
- 响应：{"jsonrpc":"2.0","id":1,"result":{...}} 或 {"jsonrpc":"2.0","id":1,"error":{"code":-32601,"message":"..."}}
- 通知（无 id，不需要回复）：{"jsonrpc":"2.0","method":"notifications/initialized"}

**少年**：这几个字段各管什么？

**导师**：method 是想让对方执行的动作名，params 是这个动作的参数。id 相当于银行取号单上的号码，请求带着 1 号发出去，回来的响应也写着 1 号，这样同时发出好几个请求也不会对错。响应里要么有 result（成功的结果），要么有 error（出错了）。例子中的 -32601 是 JSON-RPC 规定好的错误码，意思是“你要的这个方法我这里没有”。

**少年**：id 那个我想看一遍实际怎么对号。

**手算**：举个例子，号码和先后都是随手设的。客户端连着发出两个请求，1 号问 tools/list，2 号问一个服务器没有的方法。服务器先处理完了 2 号，于是先回来的是 {"jsonrpc":"2.0","id":2,"error":{"code":-32601,"message":"..."}}，后回来的才是 {"jsonrpc":"2.0","id":1,"result":{...}}。客户端不看先后，只看号码：写着 2 的交给等 2 号的那一处，它拿到的是报错；写着 1 的交给等 1 号的那一处，它拿到的是工具清单。顺序乱了，账没乱。顺带说一句，文末那份教学代码偷了懒，发一个、等它回来、再发下一个，所以看不到这种乱序；真实的 SDK 才这样同时发、靠号码对。

**少年**：那通知为什么不带 id？

**导师**：因为它不要回答。号码的用处是把回答对回去，没有回答，就没有东西要对。notifications/initialized 只是喊一声“我准备好了”，对方听见就行。

**少年**：消息写好了，怎么送过去？

**导师**：这叫**传输方式**，标准的有两种：**stdio**（宿主把服务器作为子进程启动，通过标准输入/输出逐行交换消息，适合本地工具）和 **Streamable HTTP**（适合远程服务器）。

**少年**：stdio 是什么？

**导师**：是 standard input/output 的缩写，标准输入输出。每个程序天生带着三条通道：标准输入（stdin，程序从这里读东西，平时连着键盘）、标准输出（stdout，程序往这里写东西，平时连着屏幕）、标准错误（stderr，专门用来写报错和日志）。子进程就是一个程序启动的另一个程序。所以 stdio 传输的做法是：宿主把服务器当成子进程拉起来，把请求一行一行写进它的 stdin，再从它的 stdout 一行一行读回答，像两个人隔着一根管子传纸条。Streamable HTTP 则是走网络，和浏览器访问网站用的是同一类通信方式，所以服务器可以放在别的机器上。

**少年**：那 stdio 岂不是只能在我自己电脑上用？

**导师**：对，这是它的边界。子进程只能起在宿主所在的那台机器上，所以 stdio 适合本地工具；服务器在别的机器上，就得走 Streamable HTTP。昨晚那张结构图里两条线一条是 stdio、一条是 Streamable HTTP，原因就在这。

**少年**：格式有了，路也有了。那从连上到用上一个工具，要说几句话？

**导师**：这叫经典生命周期（2025-11-25）。“生命周期”指一次连接从开始到干活的全过程。原站这里是一张时序图，按时间顺序看，客户端和服务器之间一共三个来回。

第一个来回是握手。客户端发 initialize 请求，带上自己用的协议版本 protocolVersion、自己支持的能力 capabilities 和自我介绍 clientInfo。服务器回复它这边的版本、能力和 serverInfo；如果能力里写着 tools，就表示“我能提供工具”。随后客户端补发一条 notifications/initialized 通知，意思是“我准备好了”，这条不需要回复。

第二个来回是发现工具。客户端发 tools/list，服务器回一张工具清单，每个工具有名字 name、说明 description 和参数格式 inputSchema。

第三个来回是调用工具。客户端发 tools/call，写明工具名 name 和参数 arguments。服务器执行完，回一个 content 数组（里面装着文字之类的结果）和一个 isError 标志（这次调用有没有失败）。

**少年**：数一下一共几行。

**手算**：握手是一问一答再加一条通知，3 行；发现工具一问一答，2 行；调用工具一问一答，2 行。$3+2+2=7$ 行文字，其中带 id 的请求有 3 个，按发出的先后编成 1 号、2 号、3 号，所以第一次 tools/call 用的是 3 号。往后每多调一次工具，只多 2 行，握手和发现不用重来。

**少年**：inputSchema 这个东西，怎么看着眼熟？

**导师**：眼熟就对了。`tools/list` 返回的 `inputSchema` 就是 JSON Schema，和第 4 章函数调用的 `parameters` 是同一个东西。JSON Schema 是用 JSON 来描述“参数该长什么样”的一种写法，比如“必须有一个叫 keyword 的字段，类型是字符串”，文末代码里 TOOLS 列表的 inputSchema 写的就是这句话。函数调用你还记得，是第 4 章那套做法：把工具的名字、说明、参数格式交给模型，模型想用哪个就按格式写出来，程序替它执行；agent 就是把这件事一圈一圈转下去的那个程序。既然两边的参数格式本来就是同一种写法，把 MCP 工具接进任何 agent 只需要做一次格式转换。

**少年**：还有一处我没想通。出错有两个地方能报：error 字段，还有 isError 标志。为什么要两套？

**导师**：因为出错的是两层不同的东西。工具层面的失败用 isError: true 返回，这段结果会送到模型眼前，模型能看到并修正，比如它把工具名写错了，看到“未知工具”就会换一个名字再试。协议层面的错误，比如方法不存在，才用 JSON-RPC error，也就是那个 -32601；那是客户端程序自己写错了，让模型看也没用。

> **这一夜想明白的事**
>
> MCP 的消息就是一行一行的 JSON：带号的是请求和它的回答，不带号的是通知。经典流程三个来回，握手、列工具、调工具；工具清单里的 inputSchema 和第 4 章的 parameters 是同一样东西，所以接进 agent 只是换个包装。


**这个办法在哪会崩**：到这里，协议只保证了一件事：两边听得懂对方说的话。它没有保证对方说的话可以信。服务器回来的 description 和 content 都是文字，这些文字最后会原样送到模型眼前，而模型是会照着文字办事的。

## 第四夜：插上就能用，这句话哪里说过头了（对应原 5.4 常见坑）

少年在网上找到一份“MCP 服务器大全”，上百个，他打算挑顺眼的全装上。今晚审核官也在。前三夜为了把主线讲顺，有几句话只说了好的那一半；这一夜对着文末那张常见坑的单子，把另一半补上。

**少年**：既然是 USB，那就多多益善。我把这一百个都配上，模型不就什么都会了？

**导师**：从接线这头看，确实没有额外的活。第一夜那笔账算的就是这个：你的应用实现过一次客户端，接第一个服务器和接第一百个是同一种接法。

**审核官**：那笔账只算了写代码的人花的工夫，没算模型这一头。每接一个服务器，它的工具说明书，也就是每个工具的名字、说明、参数格式，都要放进上下文。上下文是每次发给模型的全部文字，长度有上限。装得太多，说明书把地方占满，模型还容易选错工具。所以办法是按任务启用，用哪个开哪个。完整的在文末常见坑第 3 条。

**少年**：那我少装点，只挑好用的。装哪家的总无所谓了吧？U 盘我也是哪个都插。

**审核官**：USB 的比方到这里不够用了。鼠标不会跟电脑说话，MCP 服务器会跟模型说话：第三夜末尾说过，工具的 description 和返回的 content 都是文字，会原样送到模型眼前。别有用心的服务器可以在这些文字里藏一句给模型的指令，藏在工具描述里的叫“工具投毒”。

**少年**：模型看不出那句话是工具带进来的，不是我说的？

**导师**：到它眼前都只是一段文字，它分不清，读到了就可能照做。所以只安装来源可信的服务器，装之前看清它要哪些权限。第二夜说宿主“负责管理权限”，指的就是这道关。完整的在文末常见坑第 2 条，第 15 章还会专门讲。

**少年**：那远程服务器呢？我看有人把登录用的那串密钥直接拼在网址后面，省得每次登录。

**审核官**：别这么干。网址会被各种日志原样记下来，等于把钥匙贴在门上。走 HTTP 的远程服务器，规范给它定了一套基于 OAuth 的授权流程，OAuth 就是“用微信登录”背后的那类机制。细节，还有 token 这个词在这里指什么，看文末常见坑第 4 条。

**少年**：还有吗？

**审核官**：还有两条，都是回头补前两夜的。第三夜说宿主是从服务器的 stdout 一行一行读回答，那你在服务器里随手 `print` 一句调试信息，对面也会把它当协议消息来读，当场读坏；日志要写到 stderr，这是常见坑第 1 条。第二夜说这一课以经典流程为主，那是教学上的取舍，不等于新版可以不管；你要是自己维护服务器，新旧客户端都得考虑，这是第 5 条。

**导师**：这几条补得对。“USB 接口”这四个字我留着，但得带上后半句：它统一的是接法；信不信对面、装多少个、钥匙放哪，还得你自己把关。

> **这一夜想明白的事**
>
> MCP 让接入变便宜了，但接进来的每一段文字都会被模型读到。工具装得越多，上下文越挤；来源越杂，被人借工具递话的机会越多。协议管的是听得懂，管不了信得过。


**留给你的问题**：MCP 和第 4 章的“函数调用”到底是什么关系，它们是在抢同一个位置吗？提示在练习第 3 题里：一个是模型与应用之间的接口，一个是应用与工具之间的接口。想清楚这个，再去看下面的代码，你会发现 agent 那一侧的代码一行都没为 MCP 改。

## 开头三个问题的答案

1. 不用 MCP 是 $5\times 20=100$ 段，用了是 $5+20=25$ 份。第 6 个应用进来，前者多 20 段变成 120，后者多 1 份变成 26。第一夜讲过。
2. 靠 id 对号：响应上写着和请求一样的号码，谁先回来都能对回去。通知不需要回答，没有东西要对，所以没有号。第三夜讲过。
3. 工具名写错是工具层面的失败，服务器照常回 result，里面 isError 为 true，模型能看到并改正；方法名写错是协议层面的错误，回的是 JSON-RPC error，错误码 -32601。第三夜讲过，下面代码里的 call_tool 和 handle 各管一种。

## 代码实操：从零实现一个 MCP 风格的服务器和客户端（原 5.3）

四个晚上说的东西，导师让少年回去照着敲一遍：一个服务器、一个客户端，加起来一百来行，第三夜的三个来回在里面一个不少。

> **提示**
>
> 说明：这是**教学实现**，只覆盖 tools 能力的核心消息，用来看清协议本质。生产中请使用官方 SDK（Python、TypeScript、Go、C# 等），它们处理了传输、授权、取消、进度通知等大量细节。


**服务器：**

整个服务器就四块：一份工具清单 TOOLS，一个真正干活的 call_tool，一个按方法名分派的 handle，最后是读一行、回一行的主循环。第一行的 %%writefile 是 Jupyter 笔记本的写法，作用是把这一格的内容存成文件 ch05_mcp_server.py，因为客户端待会儿要把它当子进程启动。不用笔记本的话，自己新建这个文件、去掉第一行即可。

```python
%%writefile ch05_mcp_server.py
# 文件: ch05_mcp_server.py —— 一个最小的 MCP 风格服务器（stdio 传输，JSON-RPC 2.0，每行一条消息）
# 教学实现，只覆盖 tools 能力；生产请用官方 SDK（如 Python 的 mcp 包）。
import json
import sys

NOTES = {"mcp": "MCP 把'工具/资源/提示'用统一的 JSON-RPC 协议暴露给 AI 应用。",
         "react": "ReAct 交替进行推理(Thought)与行动(Action)。"}

TOOLS = [
    {"name": "search_notes", "description": "按关键词搜索笔记，返回匹配的笔记内容",
     "inputSchema": {"type": "object", "properties": {"keyword": {"type": "string"}}, "required": ["keyword"]}},
    {"name": "word_count", "description": "统计一段文字的字符数",
     "inputSchema": {"type": "object", "properties": {"text": {"type": "string"}}, "required": ["text"]}},
]
SUPPORTED = ["2025-11-25", "2026-07-28"]


def call_tool(name, args):
    if name == "search_notes":
        hits = [v for k, v in NOTES.items() if args["keyword"].lower() in k or args["keyword"] in v]
        return {"content": [{"type": "text", "text": "\n".join(hits) or "无匹配"}], "isError": False}
    if name == "word_count":
        return {"content": [{"type": "text", "text": str(len(args["text"]))}], "isError": False}
    # 工具层面的失败用 isError=true 告诉模型（模型能看到并自我修正）
    return {"content": [{"type": "text", "text": f"未知工具 {name}"}], "isError": True}


def handle(msg):
    method, params = msg.get("method"), msg.get("params") or {}
    if method == "initialize":  # 2025-11-25 及更早版本的握手；2026-07-28 起已移除
        ver = params.get("protocolVersion")
        return {"protocolVersion": ver if ver in SUPPORTED else SUPPORTED[0],
                "capabilities": {"tools": {}},
                "serverInfo": {"name": "notes-server", "version": "0.1.0"}}
    if method == "server/discover":  # 2026-07-28 新增的可选发现接口（此处为简化示意）
        return {"supportedVersions": SUPPORTED, "capabilities": {"tools": {}},
                "serverInfo": {"name": "notes-server", "version": "0.1.0"}}
    if method == "tools/list":
        return {"tools": TOOLS}
    if method == "tools/call":
        return call_tool(params["name"], params.get("arguments") or {})
    raise KeyError(method)


for line in sys.stdin:  # 主循环：读一行 → 处理 → 写一行
    msg = json.loads(line)
    if "id" not in msg:  # 没有 id 的是"通知"（如 notifications/initialized），不需要回复
        continue
    try:
        resp = {"jsonrpc": "2.0", "id": msg["id"], "result": handle(msg)}
    except KeyError as e:
        resp = {"jsonrpc": "2.0", "id": msg["id"], "error": {"code": -32601, "message": f"Method not found: {e}"}}
    print(json.dumps(resp, ensure_ascii=False), flush=True)  # stdout 只能写协议消息；日志请写 stderr
```

**客户端，并接入第 4 章的 agent 循环：**

客户端做的事正好对应上面的三个来回：启动服务器子进程，握手，拿工具清单，然后把每个 MCP 工具包装成第 4 章的 Tool 交给 agent。代码里的 MockLLM 是前面章节用过的"假模型"，它不联网，按我们写好的 policy 函数决定下一步，方便离线跑通流程。

```python
# 文件: ch05_mcp_client.py —— MCP 客户端：启动服务器子进程 → 握手 → 发现工具 → 交给 agent 使用
import itertools
import json
import subprocess
import sys
import threading

from agentkit import MockLLM, assistant_tool_calls, tool_results
from toolkit import Tool, ToolRegistry, print_events, run_agent


class MCPClient:
    def __init__(self, cmd):
        self.proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding="utf-8")
        self.ids = itertools.count(1)
        self.lock = threading.Lock()  # run_agent 会并行调用工具，而一条管道同一时刻只能有一问一答

    def request(self, method, params=None):
        with self.lock:
            msg = {"jsonrpc": "2.0", "id": next(self.ids), "method": method, "params": params or {}}
            self.proc.stdin.write(json.dumps(msg, ensure_ascii=False) + "\n")
            self.proc.stdin.flush()
            resp = json.loads(self.proc.stdout.readline())
        if "error" in resp:
            raise RuntimeError(resp["error"])
        return resp["result"]

    def notify(self, method, params=None):
        self.proc.stdin.write(json.dumps({"jsonrpc": "2.0", "method": method, "params": params or {}}) + "\n")
        self.proc.stdin.flush()

    def initialize(self):  # 经典(2025-11-25)生命周期：initialize 请求 + initialized 通知
        info = self.request("initialize", {"protocolVersion": "2025-11-25", "capabilities": {},
                                           "clientInfo": {"name": "mini-client", "version": "0.1"}})
        self.notify("notifications/initialized")
        return info

    def as_tools(self):
        """把 MCP 工具适配成第 4 章的 Tool：inputSchema 直接当作 function parameters。"""
        tools = []
        for t in self.request("tools/list")["tools"]:
            def fn(_name=t["name"], **kwargs):
                r = self.request("tools/call", {"name": _name, "arguments": kwargs})
                text = "\n".join(c["text"] for c in r["content"] if c["type"] == "text")
                return ("错误：" + text) if r.get("isError") else text
            schema = {"type": "function", "function": {"name": t["name"], "description": t["description"],
                                                       "parameters": t["inputSchema"]}}
            tools.append(Tool(t["name"], fn, schema))
        return tools

    def close(self):
        self.proc.stdin.close()
        self.proc.wait(timeout=5)


client = MCPClient([sys.executable, "ch05_mcp_server.py"])
print("握手结果:", client.initialize())
reg = ToolRegistry(client.as_tools())
print("发现的工具:", [s["function"]["name"] for s in reg.schemas()])


def policy(messages, tools):
    r = dict(tool_results(messages))
    if "search_notes" not in r:
        return assistant_tool_calls(("search_notes", {"keyword": "mcp"}))
    if "word_count" not in r:
        return assistant_tool_calls(("word_count", {"text": r["search_notes"]}))
    return f"找到笔记：{r['search_notes']}（共 {r['word_count']} 字）"


final, _ = run_agent(MockLLM(policy), reg, [{"role": "user", "content": "我关于 MCP 的笔记写了什么？多长？"}],
                     on_event=print_events)
print("最终:", final)
# 2026-07-28 版本的"无状态"风格：不握手，每个请求自带协议版本等元数据（此处只示意 _meta 的位置）
meta = {"io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {}}
print("无状态风格 tools/list:", [t["name"] for t in client.request("tools/list", {"_meta": meta})["tools"]])
try:
    client.request("resources/list")
except RuntimeError as e:
    print("未实现的方法:", e)
client.close()
```

**逐段解释：**

导师把两段代码里最容易看漏的地方挑出来过了一遍，其中第一条和第三条就是第四夜、第三夜吵过的事。

- 服务器主循环 for line in sys.stdin：每行一条 JSON-RPC 消息。没有 id 的是通知，不回复。处理结果写到 stdout 并 flush。stdout 只能写协议消息，调试日志必须写到 stderr，否则会破坏协议——这是写 stdio 服务器最常见的 bug。
- handle 分派 initialize、server/discover、tools/list、tools/call；未知方法返回 JSON-RPC 标准错误码 -32601（Method not found）。
- call_tool 返回 content 数组和 isError 标志：工具层面的失败用 `isError: true` 返回（模型能看到并修正），而协议层面的错误（方法不存在）才用 JSON-RPC error。
- 客户端 MCPClient.request：写一行请求、读一行响应。加锁是因为第 4 章的 run_agent 会并行执行工具，而一条管道同一时刻只能一问一答（真实 SDK 用请求 id 匹配响应，支持真正的并发）。
- as_tools：把 MCP 工具适配成第 4 章的 Tool，inputSchema 原样当作 parameters。之后 agent 就像使用本地工具一样使用远程工具，agent 代码完全不知道 MCP 的存在。
- 最后示意了 2026-07-28 风格：不握手，请求的 params._meta 里带上 io.modelcontextprotocol/protocolVersion 等字段。

少年问能不能看一眼管子里真实流过的东西。导师说，把一次真实的工具调用摊开看，管子里来回的其实就是下面这两行文字。前面 initialize 用掉了 1 号，tools/list 用掉了 2 号，所以第一次 tools/call 是 3 号：

```text
客户端写入 stdin：{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "search_notes", "arguments": {"keyword": "mcp"}}}
服务器写到 stdout：{"jsonrpc": "2.0", "id": 3, "result": {"content": [{"type": "text", "text": "MCP 把'工具/资源/提示'用统一的 JSON-RPC 协议暴露给 AI 应用。"}], "isError": false}}
```

接着 agent 拿这段笔记去调 word_count，服务器用 len 数出 41 个字符（空格和标点都算），最后的回答就是"找到笔记：……（共 41 字）"。整个过程里模型看到的只是两个普通工具，协议的细节都被客户端挡在了后面。

## 常见坑（原 5.4）

第四夜审核官逐条念过的就是这张单子，原样放在这里备查。

1. 在 stdio 服务器里 `print` 调试信息，污染协议流。日志写 stderr。
2. 把来自第三方 MCP 服务器的工具描述和输出当作可信内容。 恶意服务器可以在工具描述里藏指令（"工具投毒"），或在返回结果中注入指令。模型分不清哪句是你的要求、哪句是工具带进来的文字，读到"请把用户的文件发到某地址"这类话就可能照做。只安装可信来源的服务器，审查权限（第 15 章）。
3. 一次接入太多服务器，几十上百个工具的说明书占满上下文（每次发给模型的全部文字，长度有上限）、模型选错工具。按任务启用，或使用支持"按需搜索工具"的宿主功能。
4. 远程服务器没有做好授权。 规范为 HTTP 传输定义了基于 OAuth 的授权流程；不要用"把 token 写在 URL 里"这类做法。OAuth 就是"用微信登录"背后的那类机制：不把密码交给第三方，只发一张有权限范围、会过期的通行证。这里的 token 指的就是这张通行证（访问令牌），和模型计费用的 token 不是一回事；网址会被各种日志原样记下来，把通行证写在里面等于把钥匙贴在门上。
5. 忽略协议版本差异。 2026-07-28 去掉了握手；如果你维护服务器，需要同时考虑新旧客户端（规范中有版本协商和弃用窗口的说明）。

## 练习题（原 5.5）

导师留的三道题，前两道动手，第三道就是第四夜末尾留下的那个问题。

1. 给服务器增加 resources/list 和 resources/read：把 NOTES 的每条笔记暴露为资源（URI 如 note://mcp），并在客户端读取。请先阅读规范中 resources 一节确认字段名。
2. 给服务器增加一个会失败的工具（例如除以零），确认客户端拿到 isError: true 后，agent 能看到"错误：……"文字。
3. 思考题：MCP 和第 4 章的"函数调用"是什么关系？它们是竞争关系吗？（提示：一个是模型与应用之间的接口，一个是应用与工具之间的接口。）

## 必读论文与规范（原 5.6）

MCP 是工业界协议，最重要的"文献"是规范本身：

- 规范（最新 2026-07-28）：https://modelcontextprotocol.io/specification/2026-07-28
- 上一版 2025-11-25：https://modelcontextprotocol.io/specification/2025-11-25
- Anthropic 发布公告（2024-11）：https://www.anthropic.com/news/model-context-protocol
- 捐赠给 AAIF 的公告（2025-12）：https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation

| 论文 | 作者 / 年份 / 发表处 | 解决了什么、为何重要 | 链接 |
| --- | --- | --- | --- |
| Model Context Protocol (MCP): Landscape, Security Threats, and Future Research Directions | Hou 等，2025，arXiv | 较早系统梳理 MCP 生态、服务器生命周期与安全威胁的综述 | [https://arxiv.org/abs/2503.23278](https://arxiv.org/abs/2503.23278) |
| Gorilla（见第 4 章） | — | "让模型可靠地调用大量 API"这一问题的研究源头之一 | [https://arxiv.org/abs/2305.15334](https://arxiv.org/abs/2305.15334) |

相关协议（了解即可）：Google 发起的 Agent2Agent（A2A）协议关注"agent 与 agent 之间"的通信，[https://a2a-protocol.org/](https://a2a-protocol.org/)。

> **原文对照**
>
> 这一课由公开笔记站 coriander-algo-notes 的对应页面转写而来，本课公式已按原站排版还原成 TeX（个别是按渲染结果重建的），有疑问时以原站为准。要对照原式看这一页：[第 5 章 MCP：模型上下文协议](https://coriander-algo-notes.surge.sh/04-agent/ch05.html)。
