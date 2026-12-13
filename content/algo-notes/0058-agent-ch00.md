---
title: "工程基础：API、JSON、异步与本书工具箱"
date: "2026-12-13"
draft: false
description: "你在 ChatGPT 网页里聊天时，背后发生的事情是：浏览器把你的话打包成一段结构化文本（JSON），通过网络请求（…"
summary: "你在 ChatGPT 网页里聊天时，背后发生的事情是：浏览器把你的话打包成一段结构化文本（JSON），通过网络请求（…"
tags: ["LLM Agent"]
series: ["算法与 AI 系统笔记"]
series_order: 58
weight: 58
math: true
ShowToc: true
TocOpen: false
---

你在 ChatGPT 网页里敲一句话、等它回一段字，这中间到底发生了什么；想用自己的代码去做同样的事，得先会哪几样东西。这一课是一场深夜长谈：少年刚上大学，想自己动手写一个 agent（能自己调用工具、一步一步把事情办完的程序，下一章会正式讲），导师陪他把 JSON、HTTP API、异步和全书共用的工具箱从头捋一遍。四个晚上，前三夜各讲一样基本功，第四夜把它们装进一个一百多行的文件里。整课只用一个画面：打电话。

## 读完这课你能回答这三个问题

1. 模型回了一段 `{city: '上海'}`，程序一 `json.loads` 就报错。错在哪两处？程序接下来该怎么办，才不至于整个崩掉？
2. 每一轮对话新增 100 个 token，聊满 10 轮，一共往服务器发了多少个 token？为什么是 5500 而不是 1000？
3. 三个互不依赖的工具调用各要等 0.3 秒，一个个做要 0.9 秒，怎么压到约 0.3 秒？为什么代码里混进一句 `time.sleep` 就前功尽弃？

题目里的 `json.loads`、token、`time.sleep` 现在一个都不认识也没关系，它们分别在第一夜、第二夜、第三夜出场，出场时都会先用白话讲一遍。

## 第一夜：和模型聊天，电话里说的到底是什么（对应原 0.1、0.2 的 JSON 部分）

少年刚看完一段演示视频：别人写了几十行 Python，程序就自己查天气、订行程、写总结。他也打开编辑器，结果第一行就卡住了，因为他不知道“代码怎么跟模型说话”。这一夜先回答最前面的那个问题：网页里那次聊天，背后传过去的是什么东西，用的又是哪种“语言”。

**少年**：我天天用 ChatGPT，可我只会在网页里打字。别人说的“调模型”是调什么？模型不是在网页里吗？

**导师**：模型不在网页里，网页只是个传话的。你在 ChatGPT 网页里聊天时，背后发生的事情是：浏览器把你的话打包成一段**结构化文本（JSON）**，通过**网络请求（HTTP）**发给服务器（服务器就是放在机房里、专门等着别人来提问的那台电脑）；服务器上的模型生成回答，再打包成 JSON 发回来。你把它想成打电话就行：浏览器替你拨号、替你说话、替你把对方的回答念出来。

**少年**：那写 agent 呢？

**导师**：写 agent，就是**用代码代替浏览器去“打这个电话”**，而且一通电话接一通电话地打，中间穿插执行工具。比如模型在电话里说“我需要查一下上海的天气”，你的代码就先挂了电话去查，查完再拨回去把结果告诉它。

**少年**：听着不难。可“结构化文本”“网络请求”这两个词我都没见过，“一通接一通地打”我也不知道代码里该怎么写。

**导师**：正好是三样东西，一样一夜。开始之前要先会：**JSON**（电话里说的“语言”）、**HTTP API**（电话本身）、**异步**（同时打好几通电话）。今晚只讲第一样。

**少年**：JSON 是一门语言？像 Python 那样要学语法？

**导师**：比那简单得多。两个程序要交换数据，得先约定一种双方都看得懂的写法，就像电话两头得说同一种话。JSON 就是眼下最通用的那种写法，它本身只是一段有固定格式的文本。JSON 只有六种值：对象 `{"键": 值}`、数组 `[值, 值]`、字符串 `"..."`（必须双引号）、数字、`true/false`、`null`。它和 Python 的对应关系是 `dict / list / str / int,float / True,False / None`。

**少年**：那不就是 Python 的字典吗？我直接把字典发过去不行？

**导师**：不行，这正是最容易混的地方。字典活在你这个程序的内存里，电话线上只能跑文字。所以有两个动作要记住：

- `json.dumps(obj)`：Python 对象 → JSON 字符串（**序列化**）。
- `json.loads(s)`：JSON 字符串 → Python 对象（**反序列化**）。

这两个词听着唬人，意思很朴素。你手里有一本通讯录，电话里没法把本子递过去，只能一行一行念给对方听，这是序列化；对方边听边记回自己的本子上，这是反序列化。念出来的那串话和本子上的内容是一回事，可只有本子能翻。

**少年**：能给我看一个具体的吗？念之前和念之后各长什么样。

**手算**：比如 Python 里的字典 `{"city": "上海", "days": 3}`，序列化之后是一个字符串 `'{"city": "上海", "days": 3}'`。两者看起来几乎一样，但前者可以用 `d["days"] + 1` 得到 4，后者只是一串字符，要先 `loads` 回字典才能这样用。前面那个是本子，能翻到 `days` 那一行直接取数；后面那个是念出来的一串话，只能传，不能翻。

**少年**：我还是不服。模型那边直接回我一句人话不就完了，干嘛非得绕一道 JSON？

**导师**：你自己听，人话当然够了。可现在听回答的是你的程序。为什么 agent 里 JSON 无处不在？因为模型输出的是**文本**，而程序需要**结构**。工具调用的参数、计划、评分结果……都让模型以 JSON 形式输出，程序再 `loads` 回来使用。模型说“帮我查一下上海三天的天气”，你的程序没法从这句话里稳稳地抠出“城市是上海、天数是 3”；它要是说 `{"city": "上海", "days": 3}`，一个 `loads` 就全拿到了。

**少年**：模型是在“写”这段 JSON 对吧，那它写错了怎么办？比如少个括号。

**导师**：会错，而且不算少见。模型偶尔会输出不合法的 JSON（单引号、缺括号），所以**解析必须放在 try 里，并把错误反馈给模型**。`try` 是 Python 里“先试试看，出错了也别崩溃，转去执行补救代码”的写法；把报错信息原样告诉模型，相当于在电话里说一句“你刚才那句我没听懂，错在这儿”，它通常能在下一次改对。

**手算**：拿模型常写出来的 `{city: '上海'}` 对一遍六种值的规矩。第一处，键 `city` 没有加双引号，而对象的键必须是双引号括起来的字符串。第二处，值 `'上海'` 用的是单引号，JSON 的字符串只认双引号。两处都不合规，`json.loads` 会直接报错。改成 `{"city": "上海"}` 就合法了。

**少年**：那格式对了就一定没问题吗？它要是写 `{"city": 123}`，括号引号都对，可城市怎么能是个数？

**导师**：你问到了下一层。格式合法只说明“这是一段 JSON”，没说明“这是我要的那种 JSON”。管后一件事的东西叫 **JSON Schema**，它是“描述 JSON 应该长什么样”的 JSON。例如“一个对象，必须有字符串字段 city”写成：

```json
{"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]}
```

逐字读一遍这行：`"type": "object"` 说整体是一个对象；`"properties"` 列出它可以有哪些字段，这里只有 `city`，类型是字符串；`"required": ["city"]` 说 `city` 这个字段不能缺。

**手算**：拿三段 JSON 去过这道关。按这个规定，`{"city": "上海"}` 合格，`{"city": 123}` 不合格（类型不对），`{}` 也不合格（缺了必填字段）。三段都是合法的 JSON，能过关的只有第一段。

**少年**：这东西是给谁看的？给我的程序做检查用？

**导师**：两头都用，更要紧的是给模型看。工具调用就是用 JSON Schema 告诉模型“这个工具接受什么参数”（第 4 章）。你把“查天气”这个工具的说明书连同这段 Schema 一起发过去，模型才知道该填一个叫 `city` 的字符串，而不是随手编个字段名。

> **这一夜想明白的事**
>
> 模型吐出来的永远是文字，程序要的是能直接取值的结构，JSON 就是电话两头约好的那种说法。说出去要 `dumps`，听回来要 `loads`，而且听回来那一步随时可能失败，得用 `try` 兜住。


**这个办法在哪会崩**：JSON 和 Schema 只管“写法”和“形状”，管不了内容对不对。举个例子：模型回了 `{"city": "火星"}`，引号齐全，字段是字符串，必填项也在，两道关全过，可你的天气工具照样查不出东西。这一层错误要等工具真的执行了才暴露，得靠后面章节的办法把执行结果再告诉模型。另一个更眼前的缺口是：到现在为止我们只讲了电话里该说哪种话，这通电话拨给谁、接通后先报什么、对方的回话里哪一句才是答案，一个字都还没说。

## 第二夜：一通电话长什么样，为什么越聊越贵（对应原 0.2 的 HTTP API 部分）

少年照着昨晚的办法拼出了一段 JSON，却不知道往哪儿发。更让他意外的是同学的一句抱怨：聊得越久，账单涨得越快，明明每次只多问了一句。这一夜把一次模型调用拆开来看：拨给谁、接通后先报什么、回话怎么听，然后算一笔账，看钱到底花在了哪里。

**少年**：文档里一上来就是 API、HTTP、POST、请求头、API key，五个词我一个都对不上号。

**导师**：一个一个来，先说前三个。**API**（应用程序接口）是一个服务对外开放的“办事窗口”，规定了你该递什么材料、它会还你什么结果。**HTTP** 是浏览器和网站之间通信用的那套规矩，一次通信由一个请求和一个响应组成，也就是你说一段、对方回一段。请求分几种类型，其中 **POST** 表示“我要提交一份数据给你”。

**少年**：那一个请求里面装了什么？就是昨晚那段 JSON？

**导师**：JSON 只是其中一半。一个请求有两部分：**请求头**是电话接通后先报的那几句，找谁、我是谁；**请求体**是报完之后说的正事，昨晚的 JSON 就放在这里。**API key** 是服务商发给你的一串密钥，相当于你报的会员号，证明这次请求是你发的，费用也记在你头上。

**少年**：所以昨晚学的是正事怎么说，今晚学的是号码怎么拨、开头怎么报。那每家模型的窗口规矩都不一样吗？我得一家一家学？

**导师**：好在有一种格式几乎成了通用的。目前最通用的接口格式是 OpenAI 的 **Chat Completions**：向 `POST {base_url}/chat/completions` 发送 JSON 请求体，请求头带上 `Authorization: Bearer <API key>`。这里 `base_url` 就是那家服务的总机号码，后面那一截是分机。许多其它厂商和开源推理服务（vLLM、Ollama 等）都提供兼容这种格式的接口，所以本书的真实模型客户端就按这个格式写。（OpenAI 自家还有更新的 Responses API，Anthropic 有 Messages API，结构类似但字段不同。）括号里这些名字现在不用记，知道“学会一种，大多数地方都能用”就够了。

**少年**：正事具体说什么？就说我那句问题？

**导师**：不止一句。请求里最重要的是 `messages`，一个消息列表，每条消息有 `role`：

| role | 含义 |
| --- | --- |
| `system` | 系统提示：给模型设定身份、规则（开发者写） |
| `user` | 用户说的话 |
| `assistant` | 模型之前的回复（多轮对话时要原样回传） |
| `tool` | 工具执行结果（第 4 章） |

**少年**：等等，`assistant` 那一行写着“要原样回传”。模型自己说过的话，为什么还要我再发给它？它不记得吗？

**导师**：不记得，这是今晚最要紧的一句话。**关键事实：API 是无状态的。** 服务器不会记住你上一次说了什么，**每次请求都要把完整的历史重新发一遍**。这直接决定了 agent 的成本结构（第 16 章）和上下文管理问题（第 6 章）。

无状态可以这样想：你每次打电话过去，接线员都是一个完全不认识你的新人，所以你得把前面聊过的内容从头复述一遍，再说新的问题。

**少年**：那网页版怎么记得我之前说的？

**导师**：是网页替你做了复述。它把整段历史存在自己那边，每次你按回车，它就把从头到尾的对话重新打包发一遍。换成你自己写代码，这件事就落到你头上了。忘了做会怎样，文末常见坑第 2 条有一句话的版本。

**少年**：听起来很浪费。能算给我看吗，到底浪费多少？

**导师**：能，不过要先有个计量单位。模型那边不按字数算，按 **token** 算。你暂时把 token 当成“一小片文字”，一个汉字或者小半个英文单词差不多就是一片，等账算完我再细说它。

**手算**：假设每一轮对话（你的话加上模型的回复）新增 100 个 token，第 1 轮要发 100 个，第 2 轮要发 200 个，第 10 轮要发 1000 个。十轮下来一共发了 $100+200+\cdots+1000=5500$ 个 token，而真正的新内容只有 1000 个。对话越长，重复发送的部分占比越大。

**少年**：5500 除以 1000 是 5.5 倍。再聊久一点呢？

**手算**：举个例子，把轮数加到 20。第 20 轮要发 $100\times 20=2000$ 个，二十轮总共是 $100\times(1+2+\cdots+20)=100\times 210=21000$ 个，新内容只有 2000 个，倍数是 $21000/2000=10.5$。轮数翻一倍，总量从 5500 涨到 21000，接近四倍。这就是你同学那张账单的来历：他每次只多问一句，付的却是整段历史的钱。

**少年**：明白了。那对方的回话呢，我该听哪一句？

**导师**：响应里的 `choices[0].message` 是模型的回复；`usage` 记录输入 / 输出 token 数（计费依据）。`choices` 是一个列表，`[0]` 是取其中第一个。前一个是答案，后一个是这通电话的话费单。

**少年**：现在可以细说 token 了吧。它到底是字数还是词数？

**导师**：都不是，介于两者之间。**Token** 回顾：模型处理的基本单位，由分词器把文本切成子词。分词器是一段专门负责“切”的程序，子词就是比一个完整单词还小的片段，举个例子，一个长的英文单词可能被切成前后两三截，每截算一个 token。英文大约 4 个字符一个 token；中文因分词器而异，常见是 1 个汉字约 1–2 个 token。服务商按 token 数收费；模型一次最多能读进去多少 token 也有个上限，叫上下文窗口。所以写 agent 时要一直留意“这次请求有多少 token”。

**少年**：可我手上又没有分词器，怎么“留意”？

**导师**：本书用一个粗略的估算函数 `approx_tokens`，只为演示预算管理，真实计数要用对应模型的分词器。它的规则是汉字一个算 1 个 token，其余字符每 4 个算 1 个。

**手算**：拿 `"你好 world"` 来算：一共 8 个字符，其中汉字 2 个，记 2 个 token；剩下 6 个字符（一个空格加 world），6 整除 4 得 1，记 1 个 token；合计 3 个。

**少年**：再算一个。就拿 `"明天上海天气 sunny"`。

**手算**：举个例子，这一串共 12 个字符。汉字 6 个，记 6 个 token；剩下 6 个字符（一个空格加 sunny），6 整除 4 得 1，记 1 个 token；合计 $6+1=7$ 个。

**少年**：那只有 `"你好"` 两个字呢？应该是 2 吧。

**导师**：按规则口算是 2，可工具箱里那个函数会给你 3。它在“其余字符”那一项上写了个“至少算 1 个”，哪怕一个非汉字字符都没有，也会加 1。这是粗估留下的毛边，我不替它辩护：它只够用来演示“预算快超了该怎么办”，拿它去对账单一定对不上。

> **这一夜想明白的事**
>
> 一次模型调用就是一通电话：接通先报地址和密钥，然后把一整份 `messages` 说过去。接线员不记事，所以每一轮都得把历史从头复述一遍，钱是按“说了多少”算的，不是按“新说了多少”算的。


**这个办法在哪会崩**：每次重发全部历史，账只会越滚越大。按刚才的算法，十轮 5500，二十轮 21000，而上下文窗口是有上限的，总有一轮会装不下，那时候就得决定丢掉哪些旧内容，这是第 6 章的事。还有一个更急的麻烦跟钱无关，跟时间有关：每一通电话、每一次工具调用，程序大部分时间都只是举着听筒等对方回话。agent 一步里常常要同时查好几样东西，要是一样一样排队等，用户早就走了。

## 第三夜：三件慢事，能不能一起等（对应原 0.2 的异步部分）

少年写了个小脚本，让它依次查天气、查汇率、查航班，每样都要等一会儿，跑一次慢得让人想关窗口。他盯着屏幕发现，程序绝大部分时间什么都没在算，只是在等。这一夜回答的是：等的时候能不能去干点别的。

**少年**：我看了一下，电脑风扇都没转，程序就是卡在那儿。它到底在忙什么？

**导师**：它什么都没忙。调用模型和工具大部分时间都在**等网络**。如果三个工具调用互不依赖，串行做（一个做完再做下一个）要等三倍时间：每个等 0.3 秒，三个就是 0.9 秒。这就像你要打三通电话问三件事，每一通对方都说“我查一下，您稍等”，你就举着听筒干等，这通查完了才去拨下一通。更聪明的做法是三通都先拨出去，各自说完要问的事就把听筒搁在桌上，哪边查好了就去听哪边，总时间差不多只是最慢那一通的时间，也就是约 0.3 秒。“异步”说的就是后一种做法，第一夜那句“同时打好几通电话”指的就是它。

**少年**：三件事各等的时间不一样呢？比如一个 0.3 秒、一个 0.5 秒、一个 0.2 秒。

**手算**：举个例子，就按这三个数算。串行是把它们加起来：$0.3+0.5+0.2=1.0$ 秒。一起等的话，三通电话同时拨出去，最后一通回话的时刻就是总时间，也就是三个数里最大的那个，0.5 秒。省下来的是 $1.0-0.5=0.5$ 秒，刚好一半。

**少年**：道理我懂了。Python 里怎么写？我平时写的函数都是一行一行往下走的，走到哪行就得等哪行做完，没法“先搁下”。

**导师**：你平时写的那种叫同步写法，所以要换一种函数。Python 的 `asyncio` 让你在等待一件事时去做别的事：

- `async def f()` 定义一个**协程**（可以暂停的函数）；
- `await x` 表示“在这里等 x 完成，等的时候把控制权让给别的任务”；
- `asyncio.gather(a, b, c)` 同时运行多个协程，全部完成后一起返回；
- `asyncio.run(main())` 启动事件循环。事件循环是一个调度员，手里拿着所有任务的清单，谁在等待就先放下谁，谁等的东西到了就接着做谁。

**少年**：“把控制权让给别的任务”这句我没懂。让给谁？谁来接？

**导师**：让给那个调度员。回到桌上那三部电话：你对第一部说完“帮我查上海天气”，就相当于写了一句 `await`，意思是“您先查，我把听筒搁这儿，查好了喊我”。调度员看了一眼清单，发现汇率那一通还没拨，就让你去拨。哪部电话里先传来“查好了”，调度员就把你叫回哪一部去听。从头到尾桌前只有你一个人，没有谁在同时讲两通电话，只是没有人举着听筒干等。

**少年**：那 `gather` 就是一口气把三通都拨出去？

**导师**：对，拨出去，然后等最慢的那一通回话。

**少年**：等一下，要是其中一件事不是“等”，而是真的要算很久呢？比如算一个大矩阵。

**导师**：那异步帮不上忙，这是它的边界。对方去查，你才能把听筒搁下；要是这件事得你自己埋头算，那就没有什么可搁的，别的电话响了你也腾不出手。异步省的是“等别人”的时间，不是“自己干活”的时间。好在 agent 里的慢，绝大多数是等网络。

**少年**：我手上有一堆以前写的同步函数，总不能全部重写成 `async` 吧？

**导师**：不用重写，有第二条路。另一种办法是**线程池**（`concurrent.futures.ThreadPoolExecutor`），适合把已有的同步函数并发执行。线程池相当于多雇几个人，每人守一部电话；asyncio 则是一个人在几部电话之间来回听。两者都能省下干等的时间。本书两种都会用到。

**少年**：一个人来回听，和多雇几个人，听起来后者更省心。那为什么不全用线程池？

**导师**：雇人是有开销的，人多了还得协调谁往哪个本子上记。一个人来回听几乎不花钱，但有个前提：他手上的每一通都得肯“搁下”。只要有一通他攥着听筒不放，另外几部响了也没人接。

> **这一夜想明白的事**
>
> 模型和工具的慢，慢在等。几件互不依赖的事一起等，总时间就从“全部加起来”变成“最慢的那一件”。`await` 的意思是“这一通我先搁下”，搁不下的事不能直接写在异步代码里。


**这个办法在哪会崩**：最常见的翻车是在异步代码里混进一句不肯撒手的调用。举个例子：你用 `gather` 同时发起三个任务，每个里面写的却是 `time.sleep(0.3)`。这句话的意思是“我攥着听筒睡 0.3 秒，谁也别叫我”，调度员根本插不上手，三个任务只能一个接一个地睡，总时间又回到 $0.3\times 3=0.9$ 秒，并发白写了。改法有三种，完整的在文末常见坑第 5 条。第二种崩法在对方那边：你一口气打出去几十通电话，服务商会嫌你问得太频繁，直接拒接。还有一件事三个晚上都没碰：到现在为止每个例子都假设电话那头有一个真的模型，可你手上既没有密钥，也不想为了练手花钱。

## 第四夜：不联网、不花钱，怎么知道代码写对了（对应原 0.3、0.4、0.5）

少年想把前三夜学的东西真跑一遍，却发现自己既没有 API key，也舍不得为了调试几十次去付费。更麻烦的是，就算有 key，模型每次回答都不一样，出了错都没法重现。这一夜讲全书共用的那个工具箱是怎么解决这件事的，代码本身放在后面的代码实操里，这里先把思路说清楚。

**少年**：没有模型，怎么写调用模型的程序？电话那头没人，我打给谁？

**导师**：先找个人假扮。全书所有章节都会导入同一个文件 `agentkit.py`，今晚只认里面三个名字：`LLM`、`MockLLM`、`OpenAICompatLLM`，分别是“模型该长什么样”的约定、不联网的假模型、真的会发网络请求的客户端。它们都是 Python 的类，你先把类理解成“一种东西的模板”，模板里写着这种东西会做哪些动作，每个动作叫一个方法。

**少年**：“模型该长什么样的约定”是什么意思？模型不就是模型吗？

**导师**：对你的 agent 代码来说，模型只是“一个能接电话的东西”。`class LLM` 是模型接口，只规定一个方法 `chat(messages, tools) -> 助手消息`：给它一份消息列表，它还你一条助手消息。接口就是这种“对外只约定怎么问、怎么答”的说明。所有 agent 代码只依赖这个接口，所以换模型不用改 agent。打电话的人只管拨号、说话、听回话，电话那头坐的是谁，他不用管。

**少年**：那假模型凭什么“回答”？它又不会思考。

**导师**：由你替它想。`MockLLM` 把“模型的决策”写成普通函数 `policy(messages, tools)`，相当于你请室友坐在电话那头，再塞给他一张纸条，上面写着“听到什么就回什么”。返回字符串就当作文本回答，返回字典就当作完整消息（比如工具调用）。它同样记录 `usage`，方便后面算成本。还有一个更省事的 `ScriptedLLM`：按剧本依次返回，写单元测试时最方便。单元测试是一小段专门检查“某个功能还对不对”的代码，每次改完程序跑一遍；你事先写好“第一次回这句、第二次回那句”，它就照着念。

**少年**：这不是自己骗自己吗？室友永远按我的纸条念，真模型可不会。

**导师**：它骗不了你关于模型聪不聪明的事，也不打算骗。它验证的是另一半：模型说“调这个工具”之后，你的程序有没有真的去调、有没有把结果按对的格式送回去、循环会不会停。这些全是你写的代码，跟模型聪不聪明无关，而且恰好是最容易写错的地方。用假模型，同一个错可以重现一百次，一分钱不花。

**少年**：有个细节我想问。第一夜说工具调用的参数是 JSON，那在消息里它是字典还是字符串？

**导师**：是字符串，不是字典，这是 OpenAI 格式的规定。原因第一夜说过：模型生成的本来就是文本，可能不合法，所以拿到手先 `loads`，而且要包在 `try` 里。新手最常在这里栽，文末常见坑第 1 条就是它；工具箱里构造这种消息的是 `assistant_tool_calls`，逐段解释里有。

**少年**：好，假模型我接受了。那个真的客户端呢，它复杂吗？

**导师**：`OpenAICompatLLM` 是真实客户端，只用标准库 `urllib`（标准库是 Python 自带、不用另外安装的那部分）：拼请求体 → 加请求头 → 发送 → 解析。就是第二夜那通电话的四个动作。多出来的只有一件事：对 429（限流）和 5xx（服务器错误）做指数退避重试（等 1s、2s、4s……），这是调用任何网络 API 的基本功。

**少年**：429 和 5xx 是什么？

**导师**：HTTP 的状态码，也就是服务器对这次请求的三位数答复。200 是成功；429 是“你问得太频繁了，等会儿再来”，昨晚说的“对方拒接”就是它；5 开头的是服务器自己出了故障。这两类往往过一会儿就好，所以值得再拨一次，而且每次多等一倍。完整的说明在代码实操一后面的逐段解释里。

**少年**：能算一下最坏情况吗？一直失败的话，它要耗多久才放弃？

**手算**：工具箱里默认最多重试 3 次，等待时间是 2 的“第几次”次方。第一次失败后等 $2^0=1$ 秒，第二次失败后等 $2^1=2$ 秒，第三次失败后等 $2^2=4$ 秒，然后发第四次；第四次还失败就不再等，直接报错。光是等待就花了 $1+2+4=7$ 秒，一共发了 4 次请求。

**少年**：所有错误都重试吗？比如我密钥填错了。

**导师**：不重试，也不该重试。密钥错了，等多久它还是错的。说“5xx”其实也说宽了：这份代码里只对 429、500、502、503 这四个状态码重试，别的错误立刻抛出来让你看见。

**少年**：真实客户端这段代码，没有 key 怎么验证它没写错？总不能假模型测假的，真的那段从来没跑过。

**导师**：这个担心是对的，前面的例子确实一次网络请求都没发过。办法是打一通内线：在本机起一个模仿 OpenAI 格式的 HTTP 服务器，让 `OpenAICompatLLM` 真的走一遍网络请求。电话是真打了，只不过接电话的是你自己电脑上的另一段程序。

**少年**：打给自己？那请求会不会跑到网上去？

**导师**：不会。`127.0.0.1` 是“本机自己”的地址，发到这里的请求不会离开你的电脑。假服务器会核对你报的密钥是不是约定好的测试值（这一步叫鉴权，也就是验明身份），然后按 OpenAI 的格式回话。客户端要是哪个字段拼错了、哪一层取错了，当场就会露馅。端口之类的细节在代码实操三的逐段解释里。

**少年**：真要用真模型的时候，key 填在哪？直接写在代码里？

**导师**：千万别，后果在文末常见坑第 3 条。工具箱里有个 `get_real_llm`：读环境变量决定用不用真模型。环境变量是操作系统替你保管的一组“名字 = 值”，程序启动时能读到，但它不在代码文件里，也就不会跟着代码一起传出去。没设环境变量，示例就自动退回假模型，所以这本书的代码你不花钱也能全部跑通。

> **这一夜想明白的事**
>
> agent 代码只认“能接电话的东西”这个接口，所以可以先用自己写的假模型把流程调通，再换上真模型。假模型验证的是你的程序对不对，不是模型聪不聪明；真实客户端那段网络代码，则靠本机的假服务器真跑一遍来验证。


**这个办法在哪会崩**：这一夜留给你的问题有三个。第一，假模型的每一步决策都是你亲手写的，它永远不会写出少个括号的 JSON，也不会突然跑题，所以“假模型下全通过”只能说明流程没写错，真模型会犯的那些错你一个都还没遇到。第二，后面代码实操里的假服务器每次都回 200，客户端那段重试逻辑其实一次也没被走到，怎么让它被走到，是练习第 2 题。第三，这份客户端只在“电话接通了、对方明确回了一个错误码”的时候才重试：代码里 `except` 那一行只接 `urllib.error.HTTPError` 这一种错。要是电话根本没拨通，或者等到超时也没人应，抛出来的是另一种错，循环不会再拨，程序直接报错退出。文末常见坑第 4 条说的“超时和重试”，在这份代码里只做了一半。你可以想想，那种情况该不该重试，重试几次。

## 开头三个问题的答案

1. 错在两处：键 `city` 没加双引号，值用了单引号，而 JSON 的键和字符串都只认双引号。程序要把 `json.loads` 放在 `try` 里，出错了不崩溃，把报错信息反馈给模型让它重写。第一夜讲过。
2. 一共发了 $100+200+\cdots+1000=5500$ 个 token。因为 API 无状态，服务器不记得上文，每一轮都要把完整历史重发一遍，真正的新内容只有 1000 个。第二夜讲过。
3. 让三件事一起等：用 `asyncio.gather` 同时发起，总时间约等于最慢那一件的 0.3 秒，而不是加起来的 0.9 秒。`time.sleep` 是同步阻塞函数，它攥着控制权不放，事件循环被卡住，三个任务又变回排队。第三夜讲过，常见坑第 5 条给了改法。

## 代码实操一：本书工具箱 `agentkit.py`（原 0.3）

下面这个文件会被后面所有章节导入。请先通读它。文件有一百多行，第一遍不用逐行弄懂，抓住三样东西就够了：`LLM` 这个类规定了“模型”对外长什么样，`MockLLM` 是不联网的假模型，`OpenAICompatLLM` 是真的会发网络请求的客户端。代码后面有逐段解释。读的时候可以对着第四夜的顺序找：先找 `class LLM`，再找 `MockLLM`，最后看 `OpenAICompatLLM` 里那个带 `time.sleep(2 ** attempt)` 的循环，就是手算过的 1 秒、2 秒、4 秒。

```python
# 文件: agentkit.py  —— 全书共用的最小工具箱（第 0 章）
"""
agentkit 只做三件事：
1. 定义"模型接口"：任何模型都实现 chat(messages, tools) -> assistant 消息(dict)
2. 提供不联网的假模型 MockLLM / ScriptedLLM，让全部示例能离线跑通
3. 提供一个真实可用的 OpenAICompatLLM（兼容 OpenAI Chat Completions 格式的服务都能接）
只用 Python 标准库。
"""
import itertools
import json
import os
import re
import time
import urllib.error
import urllib.request

_counter = itertools.count(1)


def new_id(prefix: str = "call") -> str:
    """生成唯一 id，用于 tool_call_id 等。"""
    return f"{prefix}_{next(_counter)}"


def approx_tokens(text: str) -> int:
    """粗略估算 token 数：中日韩字符约 1 字 1 token，其余约 4 字符 1 token。
    真实数字请用对应模型的分词器（如 tiktoken）；这里只为演示预算管理。"""
    if not text:
        return 0
    cjk = len(re.findall(r"[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]", text))
    return cjk + max(1, (len(text) - cjk) // 4)


def messages_tokens(messages) -> int:
    """估算一组消息的 token 总数（含工具调用参数）。"""
    total = 0
    for m in messages:
        total += 4  # 每条消息的角色/格式开销，粗估
        total += approx_tokens(m.get("content") or "")
        for tc in m.get("tool_calls") or []:
            total += approx_tokens(tc["function"]["name"] + tc["function"]["arguments"])
    return total


def assistant_text(text: str) -> dict:
    """构造一条普通的助手文本消息。"""
    return {"role": "assistant", "content": text}


def assistant_tool_calls(*calls) -> dict:
    """构造一条"请求调用工具"的助手消息。calls 是若干 (name, args_dict) 元组。
    格式与 OpenAI Chat Completions 的 tool_calls 一致：arguments 是 JSON 字符串。"""
    return {
        "role": "assistant",
        "content": None,
        "tool_calls": [
            {
                "id": new_id(),
                "type": "function",
                "function": {"name": name, "arguments": json.dumps(args, ensure_ascii=False)},
            }
            for name, args in calls
        ],
    }


class LLM:
    """模型接口。所有模型都要实现 chat()。usage 记录每次调用的 token 估算，方便算成本。"""

    name = "base"

    def __init__(self):
        self.usage = []  # [(input_tokens, output_tokens), ...]

    def chat(self, messages, tools=None, **kwargs) -> dict:
        raise NotImplementedError


class MockLLM(LLM):
    """假模型：把"模型的决策"写成一个普通 Python 函数 policy(messages, tools) -> str|dict。
    返回 str 视为文本回答；返回 dict 视为完整的 assistant 消息（例如工具调用）。"""

    def __init__(self, policy, name: str = "mock"):
        super().__init__()
        self.policy = policy
        self.name = name

    def chat(self, messages, tools=None, **kwargs) -> dict:
        out = self.policy(messages, tools or [])
        msg = assistant_text(out) if isinstance(out, str) else out
        self.usage.append((messages_tokens(messages), messages_tokens([msg])))
        return msg


class ScriptedLLM(MockLLM):
    """按剧本依次返回预设回复，适合写单元测试。"""

    def __init__(self, replies, name: str = "scripted"):
        self._replies = list(replies)
        super().__init__(lambda m, t: self._replies.pop(0), name)


class OpenAICompatLLM(LLM):
    """调用任何兼容 OpenAI Chat Completions 接口的服务（OpenAI、各类国产模型、vLLM、Ollama 等）。
    只用标准库 urllib；失败时对 429/5xx 做指数退避重试。"""

    def __init__(self, model: str, base_url: str, api_key: str, timeout: float = 120, max_retries: int = 3):
        super().__init__()
        self.name, self.base_url, self.api_key = model, base_url.rstrip("/"), api_key
        self.timeout, self.max_retries = timeout, max_retries

    def chat(self, messages, tools=None, **kwargs) -> dict:
        payload = {"model": self.name, "messages": messages, **kwargs}
        if tools:
            payload["tools"] = tools
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        req = urllib.request.Request(
            self.base_url + "/chat/completions",
            data=data,
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {self.api_key}"},
        )
        for attempt in range(self.max_retries + 1):
            try:
                with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                    body = json.loads(resp.read().decode("utf-8"))
                break
            except urllib.error.HTTPError as e:
                if e.code in (429, 500, 502, 503) and attempt < self.max_retries:
                    time.sleep(2 ** attempt)  # 1s, 2s, 4s ... 指数退避
                    continue
                raise RuntimeError(f"HTTP {e.code}: {e.read().decode('utf-8', 'ignore')[:500]}")
        msg = body["choices"][0]["message"]
        u = body.get("usage") or {}
        self.usage.append((u.get("prompt_tokens", 0), u.get("completion_tokens", 0)))
        # 只保留下一轮需要回传的字段
        clean = {"role": "assistant", "content": msg.get("content")}
        if msg.get("tool_calls"):
            clean["tool_calls"] = msg["tool_calls"]
        return clean


def get_real_llm():
    """若设置了环境变量则返回真实模型，否则返回 None（示例会退回到 MockLLM）。
    AGENT_BASE_URL 例: https://api.openai.com/v1   AGENT_MODEL 例: 你的模型名"""
    key, model = os.getenv("AGENT_API_KEY"), os.getenv("AGENT_MODEL")
    if key and model:
        return OpenAICompatLLM(model, os.getenv("AGENT_BASE_URL", "https://api.openai.com/v1"), key)
    return None


def last_user_text(messages) -> str:
    for m in reversed(messages):
        if m["role"] == "user":
            return m.get("content") or ""
    return ""


def tool_results(messages):
    """返回最后一条 user 消息之后的所有工具结果 [(name, content), ...]，供假模型做决策。"""
    out, names = [], {}
    for m in messages:
        if m["role"] == "user":
            out, names = [], {}
        for tc in m.get("tool_calls") or []:
            names[tc["id"]] = tc["function"]["name"]
        if m["role"] == "tool":
            out.append((names.get(m["tool_call_id"], "?"), m["content"]))
    return out
```

**逐段解释：**

- `new_id` / `approx_tokens` / `messages_tokens`：生成唯一 id；粗估 token 数（汉字按 1 个、其它字符按 4 个字符 1 个）。
- `assistant_text` / `assistant_tool_calls`：构造两种助手消息。注意工具调用的 `arguments` 是 JSON 字符串而不是字典——这是 OpenAI 格式的规定，因为模型生成的本来就是文本，可能不合法，需要由你来解析。
- `class LLM`：模型接口。只规定一个方法 `chat(messages, tools) -> 助手消息`。所有 agent 代码只依赖这个接口，所以换模型不用改 agent。
- `MockLLM`：把"模型的决策"写成普通函数 `policy(messages, tools)`。返回字符串就当作文本回答，返回字典就当作完整消息（比如工具调用）。它同样记录 `usage`，方便后面算成本。
- `ScriptedLLM`：按剧本依次返回，写单元测试时最方便。
- `OpenAICompatLLM`：真实客户端。只用标准库 `urllib`：拼请求体 → 加请求头 → 发送 → 解析。对 429（限流）和 5xx（服务器错误）做指数退避重试（等 1s、2s、4s……），这是调用任何网络 API 的基本功。429 和 5xx 是 HTTP 的状态码，也就是服务器对这次请求的三位数答复：200 表示成功，429 表示“你问得太频繁了，等会儿再来”，500 到 599 表示服务器自己出了故障。这两类错误往往过一会儿就好，所以值得重试；每次等待的时间翻倍，是为了不在服务器最忙的时候再去添乱。
- `get_real_llm`：读环境变量决定用不用真模型。API key 永远不要写进代码，用环境变量或密钥管理服务。
- `last_user_text` / `tool_results`：给假模型用的小工具，从消息列表里取出"最近的用户问题"和"这一轮已经拿到的工具结果"。

## 代码实操二：JSON、请求体与异步演示（原 0.4）

这一段把前三夜各演一遍，四个小段正好对上：第一夜的 JSON 往返，第二夜的请求体和 token 估算，第四夜的假模型，第三夜的串行和并发。

```python
# 文件: ch00_basics.py —— 工程基础：JSON、一次 API 请求长什么样、异步并发
import asyncio
import json
import time

from agentkit import MockLLM, approx_tokens, messages_tokens

# ---------- 1. JSON：Python 对象 <-> 字符串 ----------
obj = {"city": "上海", "days": 3, "units": None, "tags": ["旅行", "天气"]}
s = json.dumps(obj, ensure_ascii=False)  # ensure_ascii=False 让中文原样输出
print("JSON 字符串:", s)
back = json.loads(s)
print("解析回来 days+1 =", back["days"] + 1, "| None 变成了 JSON 的", json.dumps(None))
try:
    json.loads("{city: '上海'}")  # 模型常犯的错：键没加双引号、用了单引号
except json.JSONDecodeError as e:
    print("非法 JSON 会报错:", e.msg)

# ---------- 2. 一次聊天 API 请求的请求体（不真正发送） ----------
messages = [
    {"role": "system", "content": "你是简洁的助手。"},
    {"role": "user", "content": "用一句话解释什么是 agent。"},
]
payload = {"model": "某个模型名", "messages": messages, "temperature": 0}
print("\nPOST /v1/chat/completions 请求体:\n", json.dumps(payload, ensure_ascii=False, indent=2))
print("估算输入 token:", messages_tokens(messages), "| '你好 world' ≈", approx_tokens("你好 world"), "tokens")

# ---------- 3. 用假模型代替真模型 ----------
llm = MockLLM(lambda msgs, tools: "agent = 模型 + 工具 + 记忆 + 循环。")
reply = llm.chat(messages)
print("\n假模型回复:", reply, "| usage:", llm.usage)


# ---------- 4. 异步：同时等待多个慢 I/O ----------
async def slow_tool(name: str, seconds: float) -> str:
    await asyncio.sleep(seconds)  # 模拟网络请求；await 时让出控制权给别的任务
    return f"{name} 完成"


async def main():
    t0 = time.perf_counter()
    r1 = await slow_tool("查天气", 0.3)
    r2 = await slow_tool("查汇率", 0.3)
    serial = time.perf_counter() - t0
    t0 = time.perf_counter()
    rs = await asyncio.gather(slow_tool("查天气", 0.3), slow_tool("查汇率", 0.3))
    parallel = time.perf_counter() - t0
    print(f"\n串行: {[r1, r2]} 用时 {serial:.2f}s；并发: {rs} 用时 {parallel:.2f}s")


await main()
```

**逐段解释：** 第 1 段演示 JSON 的往返和一个模型最常犯的错误（单引号、键不加引号）；第 2 段打印一次真实请求的请求体，让你看清"发出去的是什么"；第 3 段用假模型代替真模型；第 4 段对比串行与并发——两个各需 0.3 秒的"网络请求"，并发只用约 0.3 秒。按第三夜的算法，串行那一半应该是 $0.3+0.3=0.6$ 秒左右，你可以跑一下看对不对得上。

## 代码实操三：在本机起一个"假的模型服务"，验证真实客户端（原 0.5）

到这里，所有例子用的都是假模型，根本没有发过网络请求。光有假模型还不够放心：真实客户端那段 HTTP 代码到底对不对？我们在本机起一个模仿 OpenAI 格式的 HTTP 服务器，让 `OpenAICompatLLM` 真的走一遍网络请求。

```python
# 文件: ch00_fake_server.py —— 在本机起一个"假的 OpenAI 兼容服务"，验证真实客户端代码
import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

from agentkit import OpenAICompatLLM


class FakeAPI(BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers["Content-Length"])
        req = json.loads(self.rfile.read(length))  # 服务器收到的就是客户端发的 JSON 请求体
        assert self.headers["Authorization"] == "Bearer sk-test"
        question = req["messages"][-1]["content"]
        if req.get("tools"):  # 如果客户端声明了工具，就"决定"调用第一个工具
            msg = {"role": "assistant", "content": None, "tool_calls": [{
                "id": "call_1", "type": "function",
                "function": {"name": req["tools"][0]["function"]["name"], "arguments": json.dumps({"x": 1})}}]}
        else:
            msg = {"role": "assistant", "content": f"[假服务] 收到: {question}"}
        body = {"id": "chatcmpl-1", "object": "chat.completion", "model": req["model"],
                "choices": [{"index": 0, "message": msg, "finish_reason": "tool_calls" if req.get("tools") else "stop"}],
                "usage": {"prompt_tokens": 12, "completion_tokens": 7, "total_tokens": 19}}
        data = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):  # 关掉默认的访问日志
        pass


server = HTTPServer(("127.0.0.1", 0), FakeAPI)  # 端口 0 = 让系统挑一个空闲端口
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/v1"

llm = OpenAICompatLLM("fake-model", base, "sk-test")
print(llm.chat([{"role": "user", "content": "你好"}]))
tools = [{"type": "function", "function": {"name": "f", "description": "demo", "parameters": {"type": "object", "properties": {"x": {"type": "integer"}}}}}]
print(llm.chat([{"role": "user", "content": "调用工具"}], tools=tools))
print("usage:", llm.usage)
server.shutdown()
```

**逐段解释：** `FakeAPI.do_POST` 读取请求体、检查鉴权头（鉴权就是验明身份，这里检查请求头里带的密钥是不是约定好的测试值），如果请求里带了 `tools` 就返回一个 `tool_calls` 形式的回复（`finish_reason` 为 `tool_calls`），否则返回普通文本。`HTTPServer(("127.0.0.1", 0))` 让系统分配空闲端口（`127.0.0.1` 是“本机自己”的地址，发到这个地址的请求不会离开你的电脑；端口可以理解成同一台电脑上的不同门牌号，用来区分多个服务），服务器在后台线程运行。这样你就看到了一次完整的"请求→响应"，也确认了客户端能正确解析两种回复。

## 常见坑（原 0.6）

下面五条，前四夜里都埋过伏笔：第 1 条在第四夜，第 2 条在第二夜，第 3、4 条在第四夜，第 5 条在第三夜。

1. 把 `arguments` 当字典用。 OpenAI 格式里它是字符串，必须 `json.loads`；而且可能不合法。
2. 忘了 API 无状态。 以为服务器记得上文，结果第二轮模型"失忆"。
3. 把 API key 写进代码并提交到 Git。 一旦泄露要立刻作废重建。别人拿到你的 key 就能用你的额度调用模型，账单算在你头上。
4. 没有超时和重试。 网络请求一定会偶发失败；没有超时，程序可能永远卡住。
5. 在异步代码里调用同步阻塞函数（如 `time.sleep`、同步 HTTP 库），整个事件循环会被卡住，并发失效。要用 `await asyncio.sleep`、异步 HTTP 客户端，或把阻塞函数放进线程池（`asyncio.to_thread`）。

## 练习（原 0.7）

1. 用 `json.loads` 解析 `'{"a": 1, "b": [true, null]}'`，打印 Python 对象。再试着解析 `"{'a': 1}"`，观察报错，并写一个"尝试修复后再解析"的函数（提示：思考为什么简单地把单引号替换成双引号并不总是安全）。
2. 把 `ch00_fake_server.py` 改成：前两次请求返回 HTTP 429，第三次才成功。验证 `OpenAICompatLLM` 的重试逻辑确实生效。
3. 用 `asyncio.gather` 并发 10 个各需 0.2 秒的任务，再用 `asyncio.Semaphore(3)` 限制同时最多 3 个，比较总耗时。

## 必读材料（原 0.8）

本章是工程基础，没有对应论文。推荐两份官方文档：

- OpenAI 函数调用指南：https://platform.openai.com/docs/guides/function-calling
- Anthropic 工具使用文档：https://docs.anthropic.com/en/docs/build-with-claude/tool-use/overview

> **原文对照**
>
> 这一课由公开笔记站 coriander-algo-notes 的对应页面转写而来，本课公式已按原站排版还原成 TeX（个别是按渲染结果重建的），有疑问时以原站为准。要对照原式看这一页：[第 0 章 工程基础：API、JSON、异步与本书工具箱](https://coriander-algo-notes.surge.sh/04-agent/ch00.html)。
