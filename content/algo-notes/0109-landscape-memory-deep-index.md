---
title: "记忆技术逐个拆解（系列：每个技术单独一页）"
date: "2026-12-13"
draft: false
description: "上篇 记忆演进全景 讲模型内部的记忆，下篇 Agent 记忆技术链路 讲 Agent 层的演进脉络。这个系列把其中每…"
summary: "上篇 记忆演进全景 讲模型内部的记忆，下篇 Agent 记忆技术链路 讲 Agent 层的演进脉络。这个系列把其中每…"
tags: ["全景导读"]
series: ["算法与 AI 系统笔记"]
series_order: 109
weight: 109
math: true
ShowToc: true
TocOpen: false
---

三十多种「让模型记住东西」的技术，每个都有自己的单页，这一课要解决的问题是：面对这么一长串名字，先点哪个、每个大概在干什么、它们之间怎么归类。这一课是一场深夜长谈的开场白：少年刚上大学，导师陪他把这张目录从头到尾过一遍。这一页本身是目录，所以不分夜，导师只在每一组前面说两句该怎么看，表格和解释都照原样摆着。

## 读完这课你能回答这三个问题

1. 三条记忆和问题的匹配分数是 2、1、0。硬读取（argmax）和软读取（softmax）各自从这三条里读多少？为什么 2014 年的 Memory Networks 非得有人额外标注「该看第几句」？
2. 语言模型自己给「巴黎」的概率是 0.2，库里查到的邻居有八成接的是「巴黎」，混合比例 $\lambda=0.25$，kNN-LM 最后给多少？这个过程为什么不用训练？
3. 用户 10 月 20 日说「我 10 月 1 日就搬到杭州了」，库里原来记着「用户住上海」。Mem0 该选四个操作里的哪一个？Zep 会给这条事实记哪两个时间，旧的那条怎么处理？

**少年**：我点开原站左边的目录，一眼望不到头。LSTM、ROME、MemGPT、Zep……这些名字我一个都不认识，是要我全背下来吗？

**导师**：不用背。这一页是张地图，你只要知道三件事：东西分成哪三堆，每堆里的名字大概在干什么，以后想查细节该点哪一页。先看下面这段提示，它交代了这个系列和前两课的关系。

> **提示**
>
> 上篇 [记忆演进全景](https://coriander-algo-notes.surge.sh/memory-lineage.html) 讲模型内部的记忆，下篇 [Agent 记忆技术链路](https://coriander-algo-notes.surge.sh/agent-memory-chain.html) 讲 Agent 层的演进脉络。这个系列把其中每个技术**单独拆开讲**：它在做啥、之前卡在哪、具体机制（存什么、怎么写、怎么取、怎么改/忘、谁来决定）、一个走一遍的小例子、原论文里的数字、局限，以及原文链接。所有 arXiv 链接和数字都对照过原文摘要或正文。截至 2026-10-28。


## 网络层（网络结构自带的记忆）

**少年**：三堆是按什么分的？

**导师**：按「记忆放在哪一层」。下面先说分法，再看第一堆。第一堆的表你第一遍肯定看不懂，这很正常，我在表后面把生词一个个拆了，其中软读取那一处有一笔手算，你跟着按一遍计算器。

这一页是一张目录，本身不讲任何一个技术的细节，作用是让你知道有哪些页面、每页大概讲什么、该先点哪个。三十多个技术按「记忆放在哪一层」分成三组：网络层、模型层、Agent 层。可以拿一个学生来比：网络层相当于大脑的构造本身就能记事，模型层相当于给这个大脑配一本能随时翻的参考书，Agent 层相当于学生自己养成了记笔记、翻笔记的习惯。越往后离模型内部越远，也越容易看懂和修改。

先看网络层。这一组的记忆是神经网络结构的一部分，读和写都发生在网络内部的计算里。表里的「一句话」写得很浓缩，第一次看不懂很正常，表后面有几个词的解释，对着看就行。

| 页面 | 记忆存在哪 | 一句话 |
| --- | --- | --- |
| [LSTM](https://coriander-algo-notes.surge.sh/lstm.html) | 记忆单元 $c_t$ | 遗忘/输入/输出门控制读写，信息能传很远 |
| [Neural Turing Machine](https://coriander-algo-notes.surge.sh/ntm.html) | 外部可微内存矩阵 | 内容寻址 + 位置移位的软读写头 |
| [Memory Networks（2014）](https://coriander-algo-notes.surge.sh/memnn.html) | 记忆槽（每句一条） | I/G/O/R 四模块，argmax 选支撑事实，需强监督 |
| [End-to-End Memory Networks](https://coriander-algo-notes.surge.sh/memn2n.html) | 记忆槽的键/值嵌入 | softmax 软读取、多跳，端到端训练 |
| [注意力 = 内容寻址](https://coriander-algo-notes.surge.sh/attention.html) | 编码器各位置 / 上下文窗口 | 按查询-键相似度加权读值，Transformer 的核心 |

几个词说明一下。

LSTM 是一种按顺序一个词一个词读句子的神经网络。它内部有一条专门用来记事的通道，读到第 $t$ 个词时这条通道里的内容记作 $c_t$，下标 $t$ 就是「第几步」，这就是表里的记忆单元。**门**是一个 0 到 1 之间的数，像水龙头的开度：遗忘门管旧内容留多少，输入门管新内容写进多少，输出门管读出多少。比如遗忘门是 0.9、输入门是 0.1，意思就是旧记忆留九成、新信息只掺进一成。

**内容寻址**是按「像不像」去找，而不是按「第几格」去找。在通讯录里按名字找人是内容寻址，按「第 37 行」找是位置寻址。

**软读写**和 **argmax、softmax** 说的是一回事的两面。假设有三条记忆，和问题的匹配分数是 2、1、0。argmax 是只挑分数最高的那一条，另外两条完全不看，这叫硬读取。softmax 是把分数换成加起来等于 1 的比例，每条都读一点、分高的多读，这叫软读取。换算办法是对每个分数取 $e$ 的指数再除以总和：

$$\text{softmax}(2,1,0) = \left(\frac{e^2}{e^2+e^1+e^0},\ \frac{e^1}{e^2+e^1+e^0},\ \frac{e^0}{e^2+e^1+e^0}\right) \approx (0.67,\ 0.24,\ 0.09)$$

算给你看：$e^2\approx 7.39$，$e^1\approx 2.72$，$e^0=1$，加起来是 11.11，三个数分别除以它，得到 0.67、0.24、0.09。于是第一条读 67%，第二条读 24%，第三条读 9%。软读取的好处是整个过程平滑，网络可以从最后答得对不对一路往回推出该怎么调参数，这就是表里的**端到端训练**。硬挑一条做不到这一点，所以 2014 年的 Memory Networks 需要**强监督**，也就是训练数据里得有人额外标好「这道题该看第几句」。

**多跳**是连着读好几次：第一次读到「小明在厨房」，拿着这个结果再读一次，读到「厨房在一楼」，于是能回答「小明在几楼」。

最后一行说的是，把软读取这套办法用到一句话内部的每个词上，就是**注意力**，它是 Transformer（现在所有大模型用的网络结构）的核心。表里的查询、键、值可以这么对应：查询是「我现在想找什么」，键是每条记忆的标签，值是记忆的内容；拿查询去和每个键比相似度，再按比例把值混起来读出。

## 模型层（模型自带的记忆）

**少年**：网络层那几样既然都融进 Transformer 了，那模型训练完不就定型了吗，还谈什么记忆？

**导师**：定型了才麻烦：它读不了太长的东西，学过的事实过时了也改不掉。第二堆全是冲着这两件事来的。看表的时候留意「记忆存在哪」那一列，有的写着权重，那是直接动模型里的数字；有的写着外部的库，那是在模型旁边挂东西。表后面 kNN-LM 那一处也有一笔手算。

网络层那几样后来都融进了 Transformer。到了模型层，问题变成：一个已经训练好的语言模型，怎么让它记住更多、看得更远、知识还能更新。这一组里有的是直接改模型里的数字，有的是在旁边挂一个可以查的库。

| 页面 | 记忆存在哪 | 一句话 |
| --- | --- | --- |
| [ROME](https://coriander-algo-notes.surge.sh/rome.html) | 权重 | 定位事实所在的 MLP 层，做秩一更新改一条事实 |
| [Transformer-XL](https://coriander-algo-notes.surge.sh/transformer-xl.html) | 上一段的隐状态缓存 | 段级循环 + 相对位置编码，突破固定段长 |
| [kNN-LM](https://coriander-algo-notes.surge.sh/knn-lm.html) | 外部 token 级键值库 | 最近邻的下一个词分布与 LM 插值，不用训练 |
| [Memorizing Transformers](https://coriander-algo-notes.surge.sh/memorizing-transformers.html) | 某一层的历史键值库 | 注意力层做 kNN 查旧键值，门控合并 |
| [RMT](https://coriander-algo-notes.surge.sh/rmt.html) | 几个记忆 token | 记忆 token 在段间传递，跨段反向传播训练 |
| [RAG](https://coriander-algo-notes.surge.sh/rag.html) | 外部文档索引 | 先检索段落再生成，换索引即更新知识 |

这张表里的生词也过一遍。

**权重**就是模型里那几十亿个训练出来的数字，模型知道的事都藏在里面。ROME 做的事是先找到某条事实（比如「埃菲尔铁塔在巴黎」）主要存在哪一层，再只对那一层的数字做一次很小的修改，把这条事实改掉。MLP 层是 Transformer 里的一种子模块；**秩一更新**是线性代数里的说法，可以先理解成「改动量最小的那一类修改」，细节在 ROME 那一页。

**隐状态**是模型读完一段文字后内部留下的中间结果。早期的模型一次只能读固定长度的一段，读下一段时前一段就全忘了。Transformer-XL 把上一段的隐状态留着，读下一段时还能回头看到，这就是「段级循环」。

**kNN** 是 k 近邻的缩写，意思是在一堆存好的东西里找出和当前最像的 k 个。kNN-LM 把训练文本里「前文是什么、下一个词是什么」全部存成一个库，预测时去库里找和当前前文最像的几条，看它们后面接的是什么词，再和语言模型（LM）自己的预测按比例混合，这个混合就是表里说的**插值**：

$$p = \lambda\, p_{\text{kNN}} + (1-\lambda)\, p_{\text{LM}}$$

算给你看：假设 $\lambda=0.25$，对「巴黎」这个词，语言模型自己给的概率是 $p_{\text{LM}}=0.2$，从库里查到的邻居里有八成后面接的是「巴黎」，即 $p_{\text{kNN}}=0.8$。混合后 $p = 0.25\times 0.8 + 0.75\times 0.2 = 0.2 + 0.15 = 0.35$，比模型自己猜的 0.2 高了不少。整个过程不改模型的任何数字，所以表里说「不用训练」。这里的数字是为演示编的。

**token** 是模型处理文字的最小单位，大约一个汉字或半个英文单词。RMT 的做法是在每段文字前面加几个特殊的 token 专门用来装摘要，读完一段后把它们带到下一段，像传纸条一样一段一段传下去。

RAG 是先去外部文档里搜出相关段落，再让模型照着这些段落回答，相当于开卷考试。想更新知识只要换文档，不用动模型。

## Agent 层（模型外部）

**少年**：这一堆的表多了一列，而且名字比前两堆加起来还多。

**导师**：多出来的那一列「谁来决定写/取」是这一堆的看点，读每一行都先看它。名字多是因为这一层离模型最远、最容易动手改，所以做的人也最多。先看头八个，表后面有几处拆解；再往下还有二十三个，每个只给一句话。

前两组的记忆都在模型内部或紧贴着模型。Agent 层换了个思路：模型本身不动，在它外面用普通的程序、文件、数据库来存东西，由一套流程决定什么时候写、什么时候读。Agent（智能体）指的是在大模型外面包了一层程序，让它能自己调用工具、分很多步去完成任务的系统。这一组多了一列「谁来决定写/取」，这是区分各家做法最要紧的一点：是程序员写死的规则，是大模型（LLM）自己看着办，还是用强化学习（RL，做对了给奖励、让模型自己试出来的训练方法）学出来的。

| 页面 | 存什么 | 谁来决定写/取 | 一句话 |
| --- | --- | --- | --- |
| [MemGPT / Letta](https://coriander-algo-notes.surge.sh/memgpt.html) | 工作上下文 + FIFO + 回忆/档案存储 | LLM 自己调函数 | 像操作系统换页一样管理上下文 |
| [Generative Agents](https://coriander-algo-notes.surge.sh/generative-agents.html) | 记忆流（观察/反思/计划） | 规则打分 + LLM 打重要性、写反思 | 近因+重要性+相关性检索，定期反思 |
| [Reflexion](https://coriander-algo-notes.surge.sh/reflexion.html) | 失败后的文字反思 | LLM 写反思，规则保留最近几条 | 不改权重，从试错中学习 |
| [Mem0（含图记忆）](https://coriander-algo-notes.surge.sh/mem0.html) | 事实条目 / 实体关系图 | 固定流程，LLM 选 ADD/UPDATE/DELETE/NOOP | 每轮抽取 → 更新 |
| [A-MEM](https://coriander-algo-notes.surge.sh/a-mem.html) | 带关键词/标签/上下文的笔记卡 + 链接 | LLM 建链接、改旧笔记 | 卡片盒笔记法，记忆网络自我演化 |
| [Zep / Graphiti](https://coriander-algo-notes.surge.sh/zep-graphiti.html) | 情节 + 实体 + 社区三层时序知识图 | LLM 抽取与判冲突，规则管时间戳 | 双时间轴，旧事实标失效而不删 |
| [HippoRAG / HippoRAG 2](https://coriander-algo-notes.surge.sh/hipporag.html) | OpenIE 知识图（v2 含段落节点） | LLM 抽取/过滤 + 个性化 PageRank | 模仿海马体索引的多跳联想检索 |
| [MemAgent](https://coriander-algo-notes.surge.sh/memagent.html) | 固定长度的文字记忆 | RL（扩展 DAPO）学出来 | 分块读长文，每块覆盖重写记忆 |

表里比较费解的几处：

FIFO 是「先进先出」，像排队，最早进来的消息最先被挤出去。MemGPT 把上下文比作电脑内存，装不下时把旧内容挪到外面的存储，要用再调回来，操作系统里这叫**换页**。

Generative Agents 那行的「近因」就是新近度，越是刚发生的事分越高。它检索时把近因、重要性、相关性三项分数加起来排序，上一课 3.3 节算过一个例子。

Mem0 那行的 ADD、UPDATE、DELETE、NOOP 是四个操作：新增一条、改一条、删一条、什么都不做。比如库里有「用户住上海」，新对话里用户说搬到杭州了，模型应该选 UPDATE；用户只是说了句「今天天气不错」，就选 NOOP。

Zep 的「双时间轴」是给每条事实记两个时间：这件事在现实里什么时候成立，以及系统是什么时候知道的。用户 10 月 20 日说「我 10 月 1 日就搬到杭州了」，前一个时间是 10 月 1 日，后一个是 10 月 20 日。旧的「住上海」不删，只标上「到 10 月 1 日为止有效」。

OpenIE 是从句子里自动抽出「谁—做了什么—对谁」这种三元组的技术，比如从「小明搬到了杭州」抽出（小明，搬到，杭州），很多条这样的三元组连起来就是一张知识图。个性化 PageRank 是在图上找相关内容的办法：从问题里提到的点出发沿着线随机走，常走到的点就算关系近。

MemAgent 那行的 DAPO 是一种强化学习训练算法的名字，这里只需要知道「它的记忆策略是训练出来的，不是人写的规则」。它读长文的方式像人做阅读理解时在手边放一张便签：文章切成几块，每读完一块就把便签重写一遍，便签大小固定，所以文章再长也不怕。

### Agent 层（第二批，23 个）

按年份排列。

下面这 23 个是后来补的，每个只有一句话的定位，想知道细节再点进去。其中好几个名字在上一课的七代演进表里出现过，那边讲的是它们在历史上的位置，这边的单页讲的是内部怎么运作。

| 页面 | 一句话 |
| --- | --- |
| [MemoryBank](https://coriander-algo-notes.surge.sh/memorybank.html) | 会遗忘的长期陪伴记忆 |
| [Voyager](https://coriander-algo-notes.surge.sh/voyager.html) | 把技能存成代码 |
| [ChatDB](https://coriander-algo-notes.surge.sh/chatdb.html) | 用 SQL 数据库当记忆 |
| [ExpeL](https://coriander-algo-notes.surge.sh/expel.html) | 从经验里总结「心得」 |
| [GraphRAG](https://coriander-algo-notes.surge.sh/graphrag.html) | 用图和社区摘要回答「全局问题」 |
| [Agent Workflow Memory](https://coriander-algo-notes.surge.sh/awm.html) | 把做过的事归纳成工作流 |
| [Titans](https://coriander-algo-notes.surge.sh/titans.html) | 推理时还在学习的神经记忆 |
| [ATLAS](https://coriander-algo-notes.surge.sh/atlas.html) | 按一段上下文来记，而不是只看最后一个 token（Titans 的后续） |
| [MemoryOS](https://coriander-algo-notes.surge.sh/memoryos.html) | 像操作系统一样分三级存储 |
| [MEM1](https://coriander-algo-notes.surge.sh/mem1.html) | 用强化学习学会「边想边压缩」 |
| [MemOS](https://coriander-algo-notes.surge.sh/memos.html) | 三种记忆统一调度 |
| [MIRIX](https://coriander-algo-notes.surge.sh/mirix.html) | 六类记忆，多个 agent 一起管 |
| [Memory-R1](https://coriander-algo-notes.surge.sh/memory-r1.html) | 用强化学习训练「增、改、删」 |
| [ReasoningBank](https://coriander-algo-notes.surge.sh/reasoningbank.html) | 从成功和失败里提炼推理策略 |
| [ACE](https://coriander-algo-notes.surge.sh/ace.html) | 上下文是一本不断修订的「操作手册」 |
| [Uni-Mem](https://coriander-algo-notes.surge.sh/uni-mem.html) | 一个策略同时学「存」和「取」 |
| [RSPM「Let Them Sleep」](https://coriander-algo-notes.surge.sh/rspm.html) | 定期睡觉、删掉原始记录 |
| [REM](https://coriander-algo-notes.surge.sh/rem.html) | 编程 agent 的经验记忆，管好存、取、忘三件事 |
| [Anti-Persistence](https://coriander-algo-notes.surge.sh/anti-persistence.html) | 只存轨迹，不存规则 |
| [Stratum](https://coriander-algo-notes.surge.sh/stratum.html) | 跟着仓库走的编程记忆 |
| [AgentMemRec](https://coriander-algo-notes.surge.sh/agentmemrec.html) | 把挑记忆当成推荐问题 |
| [PerMIT](https://coriander-algo-notes.surge.sh/permit.html) | 可证明不被投毒的记忆 |
| [MFM](https://coriander-algo-notes.surge.sh/mfm.html) | 多模态文件系统记忆 |

### 评测基准

**导师**：前面那么多技术，各家论文都说自己好，总得有张统一的卷子来比。下面这一小段就是说这张卷子长什么样。

- LoCoMo 与 LongMemEval：长期对话记忆的两个常用基准，各自怎么测、怎么用。

**基准**（benchmark）是公开的统一考卷。这两套卷子的大致考法是先给系统看一段跨很多天的长对话，然后问一些要记得前面内容才能答的问题，比如「用户上个月提到的那只猫叫什么」。上面这些技术的论文里报的分数，多数就是在这两套卷子上测的。

## 怎么读

**少年**：地图看完了。可我还是不知道明天该从哪一页开始。

**导师**：看你想干什么。下面四条路线，挑一条走，别想着全点一遍。

页面这么多，没必要从头点到尾。下面给了四种读法，按你手头的目的挑一种就行。零基础的话建议走第一种，先看两篇全景建立大图，再回来挑感兴趣的单页。

- 想先看全局：记忆演进全景 → Agent 记忆技术链路，再回来按需点开单页。
- 按演进顺序读：网络层 LSTM → NTM → Memory Networks → MemN2N → 注意力；Agent 层见原站左侧目录（已按年份排列）。
- 按「谁来决定」对比：规则（Generative Agents 的打分）→ LLM 提示词（MemGPT、Mem0、A-MEM、Zep）→ RL 训练（MemAgent、MEM1、Memory-R1）。
- 教材章节：Agent 第 7 章 记忆、大模型第 12 章 长上下文、第 15 章 RAG。

共 5 个网络层、6 个模型层、31 个 Agent 层页面，加 1 个评测基准页。

## 开头三个问题的答案

1. 硬读取只读分数最高的那一条，另外两条完全不看；软读取按 softmax 换成比例，三条分别读 67%、24%、9%。硬挑一条没法从答案对错一路往回推出怎么调参数，所以 2014 年的 Memory Networks 需要强监督。在「网络层」表后面的软读写那一段讲过。
2. $p = 0.25\times 0.8 + 0.75\times 0.2 = 0.35$，比模型自己猜的 0.2 高。整个过程只是查库再按比例混合，不改模型的任何数字，所以不用训练。在「模型层」表后面 kNN 那一段讲过，那里的数字是为演示编的。
3. Mem0 选 UPDATE。Zep 记两个时间：这件事在现实里成立的时间是 10 月 1 日，系统知道它的时间是 10 月 20 日；旧的「住上海」不删，只标上「到 10 月 1 日为止有效」。在「Agent 层」第一张表后面讲过。

> **原文对照**
>
> 这一课由公开笔记站 coriander-algo-notes 的对应页面转写而来，本课公式已按原站排版还原成 TeX（个别是按渲染结果重建的），有疑问时以原站为准。要对照原式看这一页：[记忆技术逐个拆解（系列：每个技术单独一页）](https://coriander-algo-notes.surge.sh/07-landscape/memory-deep/index.html)。
