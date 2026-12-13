---
title: "Agent 的类型与分类"
date: "2026-12-13"
draft: false
description: "本章是 2026-10-12 新增的。上一章讲了\"agent 是什么\"，这一章讲\"agent 有哪几种\"。分类本身不…"
summary: "本章是 2026-10-12 新增的。上一章讲了\"agent 是什么\"，这一章讲\"agent 有哪几种\"。分类本身不…"
tags: ["LLM Agent"]
series: ["算法与 AI 系统笔记"]
series_order: 60
weight: 60
math: true
ShowToc: true
TocOpen: false
---

“agent”这个词现在到处都是：终端里改代码的叫 agent，半夜给你发提醒的叫 agent，工厂里的机械臂也叫 agent。这一课要解决的问题是：拿到一个需求，怎么很快说出“这是哪一种 agent，该去翻哪些现成产品和论文”。这一课是一场深夜长谈：少年刚上大学，导师陪他把 agent 的七种分法从头捋一遍；讲到“要不要上多 agent”那一夜，审核官会进来泼一盆冷水。

> **提示**
>
> 本章是 2026-10-12 新增的。上一章讲了"agent 是什么"，这一章讲"agent 有哪几种"。分类本身不是目的，它的用处是：**拿到一个需求时，你能很快说出"这是一个什么类型的 agent，应该参考哪些现成产品和论文"**。


## 读完这课你能回答这三个问题

1. 天气预报说下雨的概率是 0.3，带伞记 $-1$ 分，不带伞被淋透记 $-10$ 分，“理性”的选择是哪个？概率降到 0.05 时为什么答案反过来了？
2. 同一条 8 格走廊、同一套计分规则，只看脚下的扫地机器人平均 $-5.96$ 分，会算“值不值”的那个平均 $16.32$ 分。差出来的二十多分是从哪来的？
3. “派个任务就走，几个小时后它交一个 PR 上来”，这种 agent 在自主等级上是 L 几？任务再大一点，为什么有人劝你“能用单 agent 就别用多 agent”？

## 第一夜：同一个词指那么多东西，它们到底共享什么（对应原 2.1、2.2.1–2.2.2）

少年这一周听了三场讲座，三位讲者都在讲 agent：一位演示在终端里自动改代码，一位演示一个会主动发微信提醒的程序，一位放了机械臂抓积木的视频。他回来翻笔记，发现三页纸上写的像是三门课。这一夜先回答两件事：这些东西凭什么共用一个名字，以及“做得好”的 agent 拿什么标准来量。

**少年**：上一章说 agent 就是“大模型 + 工具 + 记忆 + 循环”，由模型自己决定下一步做什么。可我这周看到的三样东西，除了都叫 agent，我看不出哪里像。

**导师**：想象你去动物园。“动物”这个词太宽了：老虎和蚂蚁都是动物，但养法完全不同。生物学家会从好几个角度分类——按脊椎（有/无）、按食性（肉/草/杂）、按栖息地（陆/水/空）。**同一只动物可以同时属于好几个类别**：老虎 = 脊椎动物 + 肉食 + 陆地。

“Agent”也一样。上一章那个骨架能长出很不一样的东西。2026 年人们嘴里的 agent，可能是：

- 在终端里帮你改代码的 Claude Code / Codex（编程 agent）；
- 花 20 分钟上网查资料、写出带引用报告的 deep research（研究 agent）；
- 装在你自己电脑上、通过微信/Telegram 跟你聊天、半夜还会主动提醒你的"龙虾" OpenClaw（常驻个人 agent，第 18 章）；
- 工厂里能听懂"把红色积木放进盒子"的机械臂（具身 agent）。

它们共享第 1 章的骨架（LLM + 工具 + 记忆 + 循环），但在**用途、自主程度、结构、运行方式、模态、部署位置**上差别很大。再加上教科书里最老的那种分法，一共七个维度。这几个晚上就沿这七个维度把 agent 分门别类，最后给一张总表。

**少年**：分完类又怎样？背一张表对我有什么用？

**导师**：分类本身不是目的。它的用处是：拿到一个需求时，你能很快说出“这是一个什么类型的 agent，应该参考哪些现成产品和论文”。就像兽医看到一只没见过的动物，先问它是不是脊椎动物、吃什么、住哪，问完就知道该翻哪本手册。

**少年**：那从最老的分法开始。有多老？

**导师**：在大模型出现之前三十年，AI 教科书就已经系统地讨论过 agent。最经典的是 Russell 与 Norvig 的《Artificial Intelligence: A Modern Approach》（简称 AIMA，第 4 版 2020，官网 [https://aima.cs.berkeley.edu/](https://aima.cs.berkeley.edu/)）。它的第 2 章《Intelligent Agents》几乎是所有 agent 讨论的起点。

AIMA 把 agent 定义为：**通过传感器感知环境、通过执行器作用于环境的任何东西**。传感器是“眼睛耳朵”，负责把外面的情况收进来；执行器是“手脚”，负责对外面做事。用数学写出来，就是一个函数：

$$f: P^* \to A$$

**少年**：又是星号又是箭头，这一行我一个符号都不认识。

**导师**：别被符号吓到，它和高中学的函数 $y=f(x)$ 是同一个意思：喂进去一样东西，吐出来一样东西。只不过这里喂进去的是“到目前为止看到的一切”，吐出来的是“下一步做什么”。逐个符号解释：

- $P$：所有可能的**感知（percept）**组成的集合。对扫地机器人，一个感知是"(我在第几格, 脚下脏不脏)"；对 LLM agent，一个感知是"用户发来的一条消息"或"一次工具返回的结果"。
- $P^*$：右上角的星号表示"由感知组成的任意长度的序列"，即从开机到现在看到过的全部东西，叫感知序列（percept sequence）。
- $A$：所有可能的**动作（action）**组成的集合。扫地机器人的动作是"左/右/吸尘/不动"；LLM agent 的动作是"调用某个工具（带参数）"或"输出一段回答"。
- $f$：agent 函数——给定到目前为止的全部感知，决定下一步做什么。
- $\to$：表示"从左边的集合映射到右边的集合"。

**少年**：能拿个具体的东西走一遍吗？我想看 $P^*$ 里的“一个元素”长什么样。

**手算**：扫地机器人开机后依次看到三条感知：(第 3 格, 脏)、(第 3 格, 干净)、(第 4 格, 干净)。这三条按顺序排在一起，就是 $P^*$ 里的一个元素；$f$ 读完它，输出“向右走”，这是 $A$ 里的一个元素。注意 $f$ 看的是整串历史而不只是最后一条，所以同样是“脚下干净”，前面看到的东西不同，决定也可以不同。

**少年**：这和我上一章写的那个循环对得上吗？那里面可没有什么 $P^*$。

**导师**：有，只是换了名字。**和 LLM agent 的对应关系**：第 1 章的消息列表 `messages` 就是 $P^*$ 里的一个元素（感知序列被原样保存下来）；模型的一次 `chat(messages)` 调用就是在计算 $f$；返回的 tool_call 或文本就是 $A$ 中的一个元素。

**少年**：照这个定义，随便输出动作的也算 agent。那好 agent 和烂 agent 怎么分？

**导师**：AIMA 定义的**理性 agent（rational agent）**：对每一个可能的感知序列，选择那个**期望性能度量最大**的动作。写成公式：

$$a^* = \arg\max_{a \in A} \mathbb{E}[U \mid p_{1:t}, a]$$

- $a^*$：最优动作。右上角的星号在这里只是"最好的那个"的记号，和上一小节 $P^*$ 的星号不是一回事。
- $\arg\max_{a \in A}$：在所有可选动作 $a$ 里，找出让后面那个式子最大的那个 $a$（而不是最大值本身）。$a \in A$ 读作"$a$ 属于集合 $A$"。
- $\mathbb{E}[\cdot]$：期望，即"按概率加权的平均"。因为世界有不确定性，同一个动作的结果不一定，所以要取平均。
- $U$：**效用（utility）**或性能度量——"结果有多好"的打分。
- $p_{1:t}$：从第 1 步到第 $t$ 步的感知序列。
- 竖线 $\mid$：读作"在……已知的条件下"。

整句话连起来读：“在已经看到 $p_{1:t}$ 的前提下，把每个可选动作的平均得分算出来，挑平均得分最高的那个动作。”

**少年**：能算给我看吗？“按概率加权的平均”我只在概率课上见过骰子的版本。

**手算**：代一组数字算一遍。早上出门，你只有两个动作可选：带伞、不带伞。你看了天气预报（这就是感知），知道下雨的概率是 0.3。再给结果打个分：带伞的话，下不下雨都淋不着，只是手里多个累赘，记 $-1$ 分；不带伞的话，下雨被淋透记 $-10$ 分，不下雨记 $0$ 分。于是：

$$\mathbb{E}[U \mid \text{带伞}] = 0.3 \times (-1) + 0.7 \times (-1) = -1$$

$$\mathbb{E}[U \mid \text{不带伞}] = 0.3 \times (-10) + 0.7 \times 0 = -3$$

$-1$ 比 $-3$ 大，所以 $a^*$ 是“带伞”。这里 $\max$ 的结果是 $-1$（一个分数），$\arg\max$ 的结果是“带伞”（一个动作），两者的区别就在这。

**少年**：那要是预报说下雨概率只有 0.05 呢？我总不能天天背把伞。

**手算**：如果预报说下雨概率只有 0.05，不带伞的期望变成 $0.05 \times (-10) = -0.5$，比 $-1$ 大，这时理性的选择反而是不带伞。可见“理性”选什么，取决于你手里有什么信息。

**少年**：0.3 带，0.05 不带，中间总有个分界线吧？

**手算**：有，沿用上面的打分自己就能解出来。设下雨概率是 $p$，不带伞的期望是 $p \times (-10) + (1-p) \times 0 = -10p$，带伞恒为 $-1$。两边相等时 $-10p = -1$，得 $p = 0.1$。概率高过 0.1 就带，低过 0.1 就不带，正好 0.1 时两个动作一样好。这条线是这套打分定出来的：你要是更怕淋雨，把淋透记成 $-20$，分界线就挪到 $1/20 = 0.05$。

**少年**：可我要是带了伞结果一滴雨没下，不是白带了吗？这也叫理性？

**导师**：叫。直观地说：**理性 ≠ 全知**。理性只要求“根据已经看到的信息，做期望最好的事”。一个没看过天气预报就出门、结果被淋湿的人不一定不理性；明明看到下雨还不带伞才是不理性。LLM agent 常见的不理性行为，是“已经看到测试失败还宣布完成”——这正是第 11 章 Stop hook 要防的。

> **这一夜想明白的事**
>
> 不管外表差多远，agent 都是同一个函数：读进到目前为止看到的一切，吐出下一步动作。“理性”量的是有没有用好手里的信息，不是结果有没有碰巧变好。


**这个办法在哪会崩**：带伞这道题能算，是因为概率 0.3 有天气预报给，$-1$ 和 $-10$ 是我们自己定的。公式本身只说了“挑期望最高的”，没说这些数从哪来，也没说 agent 肚子里得装些什么才算得出来。一个只看得到脚下那一格的扫地机器人，连“别的格子脏不脏”都不知道，它拿什么去算期望？同样叫 agent，有的只会条件反射，有的会记事，有的会算账，肚子里装的东西差得很远，光靠一个 $f$ 分不出来。

## 第二夜：做决定时，它到底看了些什么（对应原 2.2.3–2.2.4）

一条 8 格的走廊，机器人从第 3 格出发，吸掉一格灰尘加 10 分，每走一步扣 1 分，每吸一次扣 0.5 分，一局最多 30 步。五台机器人在这条走廊里各跑 300 局，平均分从 $-5.96$ 一路排到 $16.32$。它们的轮子和吸尘口一模一样，差别只在做决定时脑子里装了什么。这一夜把这五种“脑子”挨个看一遍，再看它们所在的“走廊”有多难。

**少年**：昨晚的 $f$ 是个黑盒子。AIMA 把盒子打开了吗？

**导师**：打开了。有了“agent 是一个函数”和“理性是挑期望最好的动作”这两个定义，AIMA 接着按“做决定时到底看了些什么”把 agent 分成五类，一类比一类看得多、想得远。表里最后一列提到的几个名字后面章节都会细讲，现在只需要有个印象：Plan-and-Execute 是“先列出整份计划，再一条条执行”的做法；ReAct 是“想一步、做一步”交替进行的做法（第 3 章）；RL 是强化学习的缩写，上一章提过，就是靠试错和奖励来学习。

| 类型 | 决策依据 | 生活例子 | LLM agent 中的对应物 |
| --- | --- | --- | --- |
| ① 简单反射 agent（simple reflex） | 只看**当前感知**，用"条件→动作"规则 | 膝跳反射；恒温器"低于 20℃就加热" | 只靠系统提示里的规则、不看历史的单轮机器人；关键词路由 |
| ② 基于模型的反射 agent（model-based reflex） | 维护**内部状态**（对看不见部分的估计） | 开车时记得"后视镜里刚才有辆车" | 保存消息历史、待办清单、项目笔记的 agent（第 6–8 章） |
| ③ 基于目标的 agent（goal-based） | 有明确**目标**，会**搜索/规划**能达到目标的动作序列 | 导航软件规划路线 | Plan-and-Execute、ReAct 中"为了回答问题先查价格再计算" |
| ④ 基于效用的 agent（utility-based） | 不只问"能否达到"，还问"**值不值**"——在多个目标、代价、风险间权衡 | 打车时在"快"和"便宜"之间权衡 | 模型路由（小模型够用就不用大模型，第 16 章）、预算感知的搜索深度 |
| ⑤ 学习型 agent（learning） | 从经验中改进；由**性能元件、评论家、学习元件、问题生成器**四部分组成 | 学骑自行车 | 用 RL 训练的 agent（第 17 章）、会积累记忆和技能的 agent（第 7、20 章） |

**少年**：表我看得懂，但感觉是五个名词解释。多“看”一点东西，真能差出分数来？

**导师**：能，而且差得很实在。课后“代码实操”里把这五类在刚才那条走廊上各实现了一遍，同一个世界、同一个评分标准。走廊左边两格（0 号、1 号）有 90% 的概率是脏的，2 号、3 号是 10%，右边四格只有 5%。机器人每步只能看到“我在第几格、脚下脏不脏”。300 局平均下来：简单反射 $-5.96$，基于模型的反射 $10.76$，基于目标 $11.76$，基于效用 $16.32$。

**少年**：第一台怎么会是负分？它见脏就吸，没干错事啊。

**导师**：它只有两条规则：脏就吸，否则朝当前方向走、到墙掉头。它不知道“已经扫完了”，所以 30 步里每一步不是在吸就是在走，一步都不歇。

**手算**：粗算一笔账。设一局里它吸到了 $k$ 格灰尘，那 30 步里有 $k$ 步在吸，剩下 $30-k$ 步在走。得分是 $10k - 0.5k - (30-k) = 10.5k - 30$。走廊里平均有几格脏？$0.9 + 0.9 + 0.1 + 0.1 + 4 \times 0.05 = 2.2$ 格。30 步足够它把 8 格都走到，所以期望得分大约是 $10.5 \times 2.2 - 30 = -6.9$。实测那 300 局运气稍好，平均每局有 2.29 格脏（我按课里的代码和随机种子数过），$10.5 \times 2.29 - 30 = -5.955$，四舍五入就是表上的 $-5.96$。灰尘挣来的二十来分，全被停不下来的那二十多步路吃光了。

**少年**：所以第二台只是多记了一件事，“哪些格子我看过是干净的”，8 格都确认完就停，分数就从负的变成 $10.76$？

**导师**：对，这个“记住”就是内部状态。第三台再多一点：有个明确目标“所有格子都确认干净”，每一步直奔最近的未确认格子，比第二台少走冤枉路（第二台先往右走到底再折返），平均多拿 1 分，到 $11.76$。

**少年**：那第四台凭什么又高出 4 分多？目标都“所有格子确认干净”了，还能怎么更好？

**导师**：它不追求“所有”。它知道每格脏的概率，对每个没看过的格子算一笔期望效用 $u = p \times 10 - 0.5p - \text{距离}$，只有 $u$ 是正的才去。$p \times 10$ 是那格有灰尘、吸掉能拿的分的期望，$0.5p$ 是为此吸一次的期望耗电，距离是走过去要扣的步数分。

**手算**：机器人站在起点第 3 格，刚确认脚下干净。看第 1 格，$p=0.9$，距离 2，$u = 0.9 \times 10 - 0.5 \times 0.9 - 2 = 6.55$，值得去。看第 0 格，$p=0.9$，距离 3，$u = 9 - 0.45 - 3 = 5.55$，也是正的，但不如第 1 格，所以先奔第 1 格。看右手边的第 4 格，$p=0.05$，距离 1，$u = 0.5 - 0.025 - 1 = -0.525$，负的。最远的第 7 格，距离 4，$u = 0.5 - 0.025 - 4 = -3.525$，更亏。右边四格一个都不值得去，它扫完左边就停。

**少年**：等等，第 2 格呢？它就在左手边隔壁，$p=0.1$。

**手算**：$u = 0.1 \times 10 - 0.5 \times 0.1 - 1 = 1 - 0.05 - 1 = -0.05$，差一点点，也是负的。单为它跑一趟不值。不过去第 1 格本来就要路过它，路过时脚下脏不脏是看得到的，脏了就顺手吸掉，这一趟不另收路费。

**少年**：这不就是偷懒吗？右边万一真有灰尘，它就漏了。

**导师**：是漏了，这是它明着付的代价：右边每格有 5% 的概率留着灰尘没人管。可是按这套计分规则，为了 5% 的可能去走那几步就是亏的。“效用”比“目标”多出的东西就在这：不是能不能做到，而是值不值得做。放到 LLM agent 身上，就是“为了 1% 的可能性多花 10 次工具调用值不值”的判断。要是换一套规则，漏一格灰尘罚 100 分，它算出来的答案自然就变了。

**少年**：第五类呢？表里它有四个部件，我对不上号。

**导师**：学习型 agent 的四个组件值得单独说一下，因为它们和今天的 agent RL 一一对应。四者的关系是这样的：环境把感知同时交给性能元件和评论家；评论家按标准打完分，把反馈交给学习元件；学习元件一边据此修改性能元件，一边给问题生成器定下“接下来想学会什么”；问题生成器提议一些探索性的动作；最后由性能元件拍板，对环境做出动作。拿学骑车打比方：性能元件是你现在的骑法，评论家是“摔没摔”，学习元件是你摔了之后调整姿势，问题生成器是你心里那句“要不这次试试松开一只手”。

- 性能元件：就是当前的策略（今天就是 LLM 本身）。
- 评论家：按固定的性能标准给结果打分——对应 RL 中的奖励函数、测试是否通过、LLM 裁判（第 14 章）。
- 学习元件：根据评论家的反馈改进性能元件——对应策略梯度 / GRPO 更新（两种根据奖励调整模型参数的算法，第 17 章），或"把教训写进记忆"（Reflexion，第 3 章）。
- 问题生成器：提议"有点冒险但能学到东西"的动作——对应 RL 中的探索（采样温度、ε-贪心）。ε-贪心的意思是：大部分时候选目前看来最好的动作，但留一个小概率 ε（比如 5%）随便选一个试试，免得永远只走熟路。采样温度是控制模型输出随机程度的旋钮，调高了模型更敢选冷门的答案。

**手算**：举个例子看 ε 有多大分量（数字是我设的）：一局 30 步，$\varepsilon = 5\%$，平均有 $30 \times 0.05 = 1.5$ 步是闭着眼随便选的，剩下 28.5 步照目前最好的走。就靠这一步半的“乱试”，它才有机会发现熟路之外的走法。

**少年**：它在走廊里跑得怎么样？

**导师**：起步最差。训练 100 局、2000 局后评测都是 $-9.70$，比只会条件反射的那台还低。训练 20000 局后到了 $16.32$，和手工设计的第四台一模一样。没有任何人告诉它每格脏的概率，它自己“发现”了右边不值得去。代价也摆在那：两万局的试错。在走廊里摔两万次不要钱，换成真的在你电脑上删两万次文件就是另一回事了。

**少年**：五类我有数了。可它们都在同一条走廊里比。换个地方，排名还作数吗？

**导师**：这正是下一个要看的东西。光看 agent 自己还不够。AIMA 还教我们先分析**环境**。同一个 agent 设计，在不同环境下难度天差地别，好比同一个司机，在空旷的驾校场地和在晚高峰的市中心，难度完全是两回事。环境可以从下面七个性质来看：

| 性质 | 两端 | LLM agent 的典型情况 |
| --- | --- | --- |
| 可观测性 | 完全可观测 ↔ 部分可观测 | 几乎总是**部分可观测**：看不到整个代码库、整个网页、用户心里想什么 |
| 确定性 | 确定 ↔ 随机 | **随机**：网页会变、API 会超时、模型本身采样有随机性 |
| agent 数 | 单 agent ↔ 多 agent | 越来越多**多 agent**：其他 agent、其他用户、攻击者 |
| 情节性 | 情节式（每次独立）↔ 序列式（现在影响将来） | **序列式**：一步删错文件，后面全错 |
| 动态性 | 静态 ↔ 动态（思考时世界在变） | 常是**动态**：你思考时股价、库存在变 |
| 连续性 | 离散 ↔ 连续 | 文本/工具是离散的；机器人控制是连续的 |
| 已知性 | 已知规则 ↔ 未知规则 | 常是**未知**：不知道一个陌生 API 会返回什么 |

一个记忆窍门：**LLM agent 面对的几乎总是“最难的那一端”**——部分可观测、随机、序列式、动态、未知。这解释了为什么它们需要第 6 章的上下文工程、第 7 章的记忆、第 8 章的重规划、第 15 章的安全护栏。第 19 章会把这些性质写成 POMDP（部分可观测马尔可夫决策过程，一种专门描述“看不全、还带随机”的决策问题的数学模型）的形式，现在不用管它的细节。

**少年**：那条走廊算哪一端？

**导师**：拿七个性质对一下。看不到别的格子，是部分可观测；可是灰尘不会自己长出来，世界不会在它思考时变，规则它全知道，只有它一台机器。除了“看不全”这一条，其余几乎都在容易的那一端。所以走廊里的分数只能说明“多一点状态、目标、效用、学习能力各带来了什么”，不能直接搬到真实环境里去。

> **这一夜想明白的事**
>
> 五类 agent 的差别不在手脚，在做决定时看了多少东西：只看眼前、记得过去、盯着目标、算值不值、从结果里学。同一个设计放进不同环境，难度可以差出几个量级，所以先看环境再谈 agent。


**这个办法在哪会崩**：这套分法回答的是“它怎么做决定”，拿去给今天的产品分类就不够用了。在终端里改代码的、花 20 分钟写研究报告的、替你点鼠标操作网页的，按这张表大多都落在“基于目标”那一格里，挤成一堆。你去问一个工程师“我该参考哪个产品”，他不会先问你“你要基于目标还是基于效用”，他会先问：你要它干什么？出了错谁兜着？

## 第三夜：它是干什么的，又敢放它自己跑多远（对应原 2.3、2.4）

少年想给实验室做个东西，师兄头一句问的是“写代码的还是查资料的”，第二句问的是“它改完直接推上去，还是等人点头”。这两句话正好是两个维度：用途和自主程度。这一夜把这两条都走一遍，顺手算一笔“放手越多、越容易出岔子”的账。

**少年**：先说用途。这个最直白，还需要讲吗？

**导师**：需要的是那张带链接的表。经典分类回答的是“它怎么做决定”，而平时聊天时大家更关心“它是干什么的”。这是工程师最常用的分类。表里有两个编程圈的常用词先解释一下：issue 是代码仓库里的一张“问题单”，用来报告 bug 或提需求；PR（Pull Request）是“我改好了代码，请你审核后合并”的申请。下表列出 2026-10 时点最主要的几类，以及**核实过链接**的代表产品/论文（产品迭代很快，以官方页面为准）。

| 用途 | 它做什么 | 代表（链接） | 本书相关章节 |
| --- | --- | --- | --- |
| 编程 agent | 读代码、改代码、跑测试、提 PR | Claude Code [https://code.claude.com/docs/en/overview](https://code.claude.com/docs/en/overview)；OpenAI Codex [https://developers.openai.com/codex](https://developers.openai.com/codex)（开源 CLI：[https://github.com/openai/codex](https://github.com/openai/codex)）；Cursor [https://cursor.com/docs](https://cursor.com/docs)；OpenCode [https://github.com/anomalyco/opencode](https://github.com/anomalyco/opencode)；Gemini CLI [https://github.com/google-gemini/gemini-cli](https://github.com/google-gemini/gemini-cli)；论文 SWE-agent [https://arxiv.org/abs/2405.15793](https://arxiv.org/abs/2405.15793) | 第 11 章 |
| 深度研究 agent | 多轮搜索、阅读、综合，写出带引用的长报告 | OpenAI deep research（2025-02）[https://openai.com/index/introducing-deep-research/](https://openai.com/index/introducing-deep-research/)；开源 open_deep_research [https://github.com/langchain-ai/open_deep_research](https://github.com/langchain-ai/open_deep_research)；Anthropic 多 agent 研究系统 [https://www.anthropic.com/engineering/multi-agent-research-system](https://www.anthropic.com/engineering/multi-agent-research-system)；综述 [https://arxiv.org/abs/2506.12594](https://arxiv.org/abs/2506.12594) | 第 9、10 章 |
| 浏览器 / 电脑操作 agent | 看屏幕、点鼠标、敲键盘，操作网页和桌面软件 | ChatGPT agent（2025-07）[https://openai.com/index/introducing-chatgpt-agent/](https://openai.com/index/introducing-chatgpt-agent/)；Claude for Chrome [https://www.anthropic.com/news/claude-for-chrome](https://www.anthropic.com/news/claude-for-chrome)；Gemini Computer Use 模型 [https://blog.google/technology/google-deepmind/gemini-computer-use-model/](https://blog.google/technology/google-deepmind/gemini-computer-use-model/)；UI-TARS-2 [https://arxiv.org/abs/2509.02544](https://arxiv.org/abs/2509.02544)；Agent S [https://arxiv.org/abs/2410.08164](https://arxiv.org/abs/2410.08164) | 第 12、13 章 |
| 客服 agent | 按业务规则与数据库交互，处理退款、改签等 | Sierra [https://sierra.ai](https://sierra.ai)；评测 τ-bench [https://arxiv.org/abs/2406.12045](https://arxiv.org/abs/2406.12045)、τ²-bench [https://arxiv.org/abs/2506.07982](https://arxiv.org/abs/2506.07982) | 第 14 章 |
| 数据分析 agent | 写代码读数据、画图、出结论 | Data Interpreter [https://arxiv.org/abs/2402.18679](https://arxiv.org/abs/2402.18679)；CodeAct [https://arxiv.org/abs/2402.01030](https://arxiv.org/abs/2402.01030) | 第 4 章 |
| 个人助理 agent | 管日程、邮件、提醒；常驻、跨渠道 | OpenClaw（"龙虾"）[https://github.com/openclaw/openclaw](https://github.com/openclaw/openclaw) | 第 18 章 |
| 科研 agent | 提假设、设计实验、分析结果、写论文 | Google AI co-scientist [https://arxiv.org/abs/2502.18864](https://arxiv.org/abs/2502.18864)；Robin [https://arxiv.org/abs/2505.13400](https://arxiv.org/abs/2505.13400)；The AI Scientist [https://arxiv.org/abs/2408.06292](https://arxiv.org/abs/2408.06292)；AlphaEvolve [https://arxiv.org/abs/2506.13131](https://arxiv.org/abs/2506.13131) | 第 20 章 |
| 具身 / 机器人 agent | 看、听、动手，在物理世界完成任务 | π0 [https://arxiv.org/abs/2410.24164](https://arxiv.org/abs/2410.24164)；Gemini Robotics [https://arxiv.org/abs/2503.20020](https://arxiv.org/abs/2503.20020)；GR00T N1 [https://arxiv.org/abs/2503.14734](https://arxiv.org/abs/2503.14734)；SayCan [https://arxiv.org/abs/2204.01691](https://arxiv.org/abs/2204.01691) | 第 13 章 |

**少年**：八类。那是不是做编程 agent 的和做研究 agent 的，手里是八套完全不同的技术？

**导师**：不是，而且越来越不是。**一个观察**：这些用途在架构上越来越像。OpenAI 的 ChatGPT agent 就是把 Operator（电脑操作）和 deep research（研究）合并成一个系统；编程 agent 加上浏览器工具就能做网页测试。“按用途”更多决定的是**工具集、评测集和安全边界**，而不是核心循环。

**少年**：那我换个问法。都说 agent 是“自己决定下一步”，可我用的代码补全也叫 AI，它算不算？“自己决定”到什么程度才算数？

**导师**：这就是自主程度这一维。Anthropic 在《Building effective agents》（2024-12-19，[https://www.anthropic.com/engineering/building-effective-agents](https://www.anthropic.com/engineering/building-effective-agents)）里给出了业界最常引用的区分（原文核实）：

> **提示**
>
> **Workflows** are systems where LLMs and tools are orchestrated through **predefined code paths**. **Agents**, on the other hand, are systems where LLMs **dynamically direct their own processes and tool usage**, maintaining control over how they accomplish tasks.


翻译：**工作流**是“LLM 和工具按预先写死的代码路径被编排”；**agent** 是“LLM 自己动态决定流程和工具使用，掌控完成任务的方式”。两者合称“agentic systems（智能体系统）”。

画面是这样的：工作流像流水线，工位顺序是工程师事先排死的，模型只在每个工位上干活；agent 像把钥匙交给一个新来的同事，先干哪件、用哪样工具，他自己看着办。

在两者之间还有一个大家熟悉的形态——**Copilot（副驾驶）**：人在主导，AI 在旁边给建议或完成小块工作（例如编辑器里的代码补全、选中一段文字让 AI 改写）。你说的代码补全就在这。于是有了一条光谱，从左到右依次是：

1. 单次调用：问一句答一句，比如问答、翻译。
2. 工作流（Workflow）：代码决定流程。比如提示链（上一步的输出接着当下一步的输入）、路由（先判断问题属于哪一类，再交给对应的流程处理）。
3. 副驾驶（Copilot）：人主导，AI 辅助。比如代码补全。
4. 半自主 agent：AI 主导，关键步骤由人审批。比如编程 agent 的默认模式。
5. 全自主 agent：AI 主导，人只旁观。比如后台长时程任务。

越往右，**能力上限越高，但可预测性、可控性越低，成本和风险越高**。

**少年**：“可预测性越低”这种话太虚了。能算给我看吗？

**手算**：举个例子，数字是我随手设的，不是哪篇论文的结论。假设 agent 每自己走一步，有 95% 的把握不出错，而且各步互不影响。一口气自己连走 5 步全对的概率是 $0.95^5 \approx 0.774$；连走 20 步全对的概率是 $0.95^{20} \approx 0.358$。单步看着挺靠谱，放它自己跑 20 步，三次里就有将近两次中途出过岔子。往光谱右边走，就是把越来越长的一串步子交给它自己走。

**少年**：那我就该永远待在最左边？

**导师**：也不对，最左边干不了大活。工程上的建议（也是 Anthropic 那篇文章的核心观点）：**先用最简单的方案，只有当简单方案确实不够时，才往右移**。

**少年**：光谱上“半自主”“全自主”还是太粗。有没有像自动驾驶那样分级的？

**导师**：有。借鉴自动驾驶的 L0–L5，研究者也提出了 agent 的自主等级。两个核实过的框架：

**(a) Feng, McDonald, Zhang《Levels of Autonomy for AI Agents》（2025，[https://arxiv.org/abs/2506.12469](https://arxiv.org/abs/2506.12469)）**——按**用户扮演的角色**划分五级（摘要原文："operator, collaborator, consultant, approver, and observer"）：

| 等级 | 用户角色 | 含义 | 例子 |
| --- | --- | --- | --- |
| L1 | 操作者（operator） | 用户主导每一步，agent 按指令执行 | 让 agent 运行一条指定命令 |
| L2 | 协作者（collaborator） | 用户与 agent 一起规划、交替执行 | 和编程 agent 结对，各写一部分 |
| L3 | 顾问（consultant） | agent 主导，需要时向用户征询意见 | deep research 开始前问你几个澄清问题 |
| L4 | 审批者（approver） | agent 主导，只有高风险动作需要用户批准 | 编程 agent 改文件自动、执行 `git push`（把代码推送到远程仓库）前弹审批 |
| L5 | 旁观者（observer） | agent 完全自主，用户只能观察和叫停 | 后台 agent 跑几个小时后交 PR |

**少年**：我懂了，越强的模型等级越高。等模型再强一点，大家就都是 L5。

**导师**：这句话正是那篇论文要反对的。它的要点是：**自主程度是一个“设计决策”，应当与能力分开考虑**——一个能力很强的 agent 也可以被有意设计成 L3。一位顶尖的外科医生，动刀之前照样要你签字。签字这一步跟他手艺好不好没关系，是因为这一刀下去收不回来。

**少年**：第二个框架呢？

**导师**：**(b) Morris 等《Levels of AGI》（Google DeepMind，2023，[https://arxiv.org/abs/2311.02462](https://arxiv.org/abs/2311.02462)）**——在讨论 AGI 等级的同时给出了“人机交互范式”的自主等级（从论文 HTML 版核实）：Level 0 无 AI；Level 1 **AI 作为工具**；Level 2 **AI 作为顾问**（只在人调用时出力）；Level 3 **AI 作为协作者**（平等协作）；Level 4 **AI 作为专家**（AI 主导，人提供指导和反馈）；Level 5 **AI 作为 agent**（完全自主）。

两个框架方向一致：**越往上，人在回路中的位置越靠后**。第 15 章的人工审批、第 11 章的权限模式，就是在工程上实现“把 agent 放在哪一级”。

**少年**：等一下，这两张表里“顾问”的位置不一样。Feng 那张顾问是 L3，Morris 这张顾问是 Level 2。

**导师**：看得仔细。两边说的“顾问”不是同一个人：Feng 那张表的五个词是**用户**扮演的角色，L3 是用户当顾问、agent 主导；Morris 这张的词是 **AI** 扮演的角色，Level 2 是 AI 当顾问、人主导。所以引用等级的时候要带上是哪家的，光说“L3”别人不知道你指谁。

> **这一夜想明白的事**
>
> 用途决定的主要是工具集、评测集和安全边界，核心循环大同小异。自主等级是设计出来的旋钮，跟模型强不强是两回事：先用最简单的方案，确实不够再往右拧。


**这个办法在哪会崩**：用途和自主等级，看的都是一个 agent、一个循环、一份消息历史。模型一次能读的文字是有上限的。让它连读几十个网页，或者在一个大仓库里连改几个小时，消息历史越积越长，早晚装不下。这时候把自主等级从 L4 拧到 L5 一点用也没有，卡住它的是那一个脑袋的容量。

## 第四夜：一个 agent 不够，就上一群吗（对应原 2.5）

少年的 agent 读到第二十几个网页时报了错：上下文太长。他的第一反应和多数人一样：一个不够就多开几个，分头去读。这一夜讲“结构”这个维度，也就是几个 agent、怎么搭。导师先讲分工的好处，然后审核官会进来，把其中一句话改掉。

**少年**：我的想法很简单：三个 agent 分头读，读完汇总。这不就是公司里的分工吗？

**导师**：这就是“结构”这个维度。前面三个维度看的都是一个 agent。任务一大，人们自然会想：能不能让好几个 agent 分工合作？读表之前先知道一个限制：模型一次能读的文字是有上限的，这个上限叫上下文窗口。任务做久了，消息历史越积越长，就会“撑爆”窗口。把一部分活儿分给子 agent（subagent），让它在自己的窗口里干完、只交回结论，是缓解这个问题的常见办法。

**手算**：举个例子，数字是我设的。假设窗口能装 20 万个 token（token 可以先当成“字”的计量单位），每读一个网页要占 1 万。一个 agent 读 30 个网页，就是 $30 \times 1 = 30$ 万，超过 20 万，装不下。换成一个主 agent 带 3 个子 agent，每个子 agent 读 10 个网页，占自己窗口 $10 \times 1 = 10$ 万，装得下；读完各交回一份 2000 token 的结论，主 agent 的窗口只多了 $3 \times 2000 = 6000$。30 万的阅读量，落到主 agent 头上只剩 6000。

| 结构 | 形状 | 优点 | 缺点 | 例子 |
| --- | --- | --- | --- | --- |
| 单 agent | 一个模型 + 一组工具 + 一个循环 | 简单、上下文统一、好调试 | 上下文会被撑爆；不能并行 | 多数编程 agent 的主循环 |
| 层级式（主-从 / 编排者-工作者） | 主 agent 拆任务，派给子 agent，子 agent 只交回结论 | 并行、保护主上下文 | 子 agent 之间信息不共享，可能做出冲突决定 | Anthropic 多 agent 研究系统；Claude Code / Codex 的 subagent；Magentic-One [https://arxiv.org/abs/2411.04468](https://arxiv.org/abs/2411.04468) |
| 平等协作 | 多个 agent 对等对话、辩论、轮流发言 | 多视角、互相纠错 | 容易"聊天跑题"、成本高、难收敛 | 多 agent 辩论 [https://arxiv.org/abs/2305.14325](https://arxiv.org/abs/2305.14325)；AutoGen 群聊 |
| agent 社会 / 市场 | 大量独立 agent 在共享环境中自发互动 | 研究涌现行为、经济协作 | 难以控制，安全风险可扩散 | Generative Agents 小镇；Moltbook（2026-01，第 18、20 章） |

**导师**：所以任务一大，就该往表的下面走：拆给几个 agent 并行，又快又省窗口，这是自然的升级路线。

**审核官**：这句话我要拦一下。表里“缺点”那一列你念得太轻了。Cognition（Devin 的开发商）2025-06 的文章《Don't Build Multi-Agents》（[https://cognition.ai/blog/dont-build-multi-agents](https://cognition.ai/blog/dont-build-multi-agents)）提出了两条原则（原文核实）："Share context, and share full agent traces, not just individual messages" 和 "Actions carry implicit decisions, and conflicting decisions carry bad results"。翻译：**要共享完整上下文与轨迹，而不只是几条消息；行动隐含着决策，相互冲突的决策会带来坏结果**。这是“能用单 agent 就别用多 agent”的有力论据。

**少年**：“行动隐含着决策”是什么意思？我那三个 agent 只是读网页，能冲突到哪去？

**审核官**：拿你刚才那笔账说。30 万的阅读量压成了 6000，省下来的那二十九万多是什么？是子 agent 一路上看到了什么、为什么这么取舍。举个例子（这是我设的场景）：让两个子 agent 各写报告的一半，一个顺手决定金额统一用美元，另一个顺手决定用人民币。谁也没把这个决定写进结论里，因为在它们各自看来这算不上“决定”。主 agent 把两半拼起来，数字对不上，而且它手里只有两份结论，看不出是哪一步岔开的。表里那句“子 agent 之间信息不共享，可能做出冲突决定”，说的就是这种事。

**导师**：这一条我认，刚才那句话得改。“任务大了就拆”不成立。该问的是：拆出去的几块之间，需不需要互相知道对方做了什么决定。各读各的网页、互不依赖，拆开是划算的；要拼成同一个东西的活，拆开就容易打架。能用单 agent 就别用多 agent，确实装不下、而且几块活互不牵扯时，再考虑层级式。第 9、10 章会细讲多 agent 的适用场景。

**少年**：那表里后两行，“平等协作”和“agent 社会”，是不是更容易打架？

**导师**：表里写得很直白。平等协作的缺点是容易“聊天跑题”、成本高、难收敛；agent 社会是难以控制，安全风险可扩散。它们的用处也写在那：一个是多视角、互相纠错，一个是研究涌现行为、经济协作。拿来做研究合适，拿来交付一个要准点干完的活，得先掂量。

> **这一夜想明白的事**
>
> 多 agent 省下的窗口，是拿“彼此看不见对方的决定”换来的。先问这几块活是不是互不牵扯，再决定要不要拆；能用一个就先用一个。


**这个办法在哪会崩**：结构只回答了“几个、怎么搭”。同一个层级式的研究系统，你坐在屏幕前等它两分钟，和你下班前丢给它、第二天早上来收，是两套完全不同的工程：前一种怕慢，后一种怕它半路断了、怕它悄悄把钱烧光。再往下问，它看的是文字还是截图，它跑在你的笔记本上还是别人的机房里，结构这张表一个字都没提。

## 第五夜：谁叫醒它、它看什么、它跑在谁的机器上（对应原 2.6–2.9）

少年最后想做的东西是这样的：实验室的代码仓库里一有新 issue，就有个 agent 自己试着修，改完提一个 PR 等师兄审。师兄问了他三个问题：谁来启动它？它要不要看截图？代码和密钥放在谁的机器上？这三问正好是剩下的三个维度。这一夜把它们讲完，再把七个维度拼成一张总表。

**少年**：先说“谁启动”。我以前用的都是我发一句、它回一句，还有别的启动方式？

**导师**：结构说的是“几个 agent、怎么搭”，运行方式说的是“谁叫醒它、它干多久”。表里有几个工程词：流式输出是指模型边生成边把字吐给你看，不用等整段写完；检查点是中途存档，断了能从存档处接着干；webhook 是“有事发生时对方主动通知你”的机制，像快递到了给你发短信；幂等是指同一件事做一遍和做两遍效果一样，比如把开关拨到“开”，拨几次都是开，这样同一个事件万一被重复通知了也不会出错。

| 运行方式 | 谁触发 | 持续多久 | 关键工程问题 | 例子 |
| --- | --- | --- | --- | --- |
| 同步对话 | 用户发消息 | 秒到分钟 | 延迟、流式输出 | 聊天助手、IDE 里的 agent 模式 |
| 后台长时程 | 用户派一个任务后离开 | 几十分钟到几小时 | 检查点、上下文压缩、进度汇报、成本上限 | Codex 云端任务；Cursor Cloud Agents [https://cursor.com/docs/cloud-agent](https://cursor.com/docs/cloud-agent) |
| 事件触发 | 外部事件：新 issue、定时器、webhook、文件变化 | 每个事件一个回合 | 幂等、去重、权限范围 | GitHub Copilot coding agent（把 issue 指派给它）[https://docs.github.com/en/copilot/concepts/agents/coding-agent/about-coding-agent](https://docs.github.com/en/copilot/concepts/agents/coding-agent/about-coding-agent)；Claude Code GitHub Actions [https://code.claude.com/docs/en/github-actions](https://code.claude.com/docs/en/github-actions) |
| 常驻（always-on） | 自己定时醒来（心跳）+ 随时接收消息 | 一直在线 | 记忆、主动性的分寸（别打扰）、长期安全 | OpenClaw 的 Gateway + heartbeat（第 18 章） |

**少年**：幂等我没懂为什么单拎出来。通知重复一次能出多大事？

**导师**：拿你要做的东西说（举个例子）。仓库来了一张新 issue，webhook 因为网络抖动把同一个通知发了两遍。你的 agent 要是每收到一次就开工一次，就会对同一张 issue 提两个 PR，两个改法还不一定一样，师兄得审两遍。要是它开工前先查一下“这张 issue 我是不是已经在处理了”，第二遍通知就什么也不会发生。做一遍和做两遍结果一样，这就是幂等。事件触发那一行把“幂等、去重、权限范围”列成关键工程问题，原因就在这。

**少年**：常驻那一行写着“主动性的分寸（别打扰）”。主动还不好吗？

**导师**：一个半夜会主动提醒你的助手，提醒得准是贴心，一晚上提醒五回你就把它卸了。常驻 agent 的难处是它一直在线、一直拿着你的东西，所以表里同一格还写着记忆和长期安全。第 18 章讲 OpenClaw 时会细说。

**少年**：第二问，“看什么”。

**导师**：“模态”指信息的形式：文字、图片、声音、动作各是一种模态。agent 能看什么、能输出什么，决定了它能干哪类活。

| 模态 | 输入/输出 | 大脑 | 例子 |
| --- | --- | --- | --- |
| 文本 | 文字进、文字/工具调用出 | LLM | 绝大多数 agent |
| 视觉多模态 | 截图/图片/视频进，点击坐标或文字出 | 视觉语言模型（VLM） | 电脑操作 agent、UI-TARS |
| 语音 | 实时音频流进出 | 端到端语音模型或"语音识别 + LLM + 语音合成"级联 | OpenAI Realtime API [https://platform.openai.com/docs/guides/realtime](https://platform.openai.com/docs/guides/realtime)；Gemini Live API [https://ai.google.dev/gemini-api/docs/live](https://ai.google.dev/gemini-api/docs/live)；Moshi [https://arxiv.org/abs/2410.00037](https://arxiv.org/abs/2410.00037) |
| 具身 | 相机/力传感器进，关节动作出 | 视觉-语言-动作模型（VLA） | RT-2、OpenVLA、π0 |

第 13 章专门讲多模态 agent。

**少年**：我那个修 issue 的只读代码和文字，文本那一行就够了。第三问，“放在谁的机器上”。

**导师**：最后一个维度很实在：程序和模型到底跑在谁的机器上。这直接关系到隐私、费用和安全。

| 部署 | 模型和数据在哪 | 优点 | 缺点 | 例子 |
| --- | --- | --- | --- | --- |
| 云端 | 都在服务商的服务器 | 用最强的模型、免运维、可长时间后台跑 | 隐私、费用、依赖网络 | ChatGPT agent、Codex 云端 |
| 本地 | agent 程序在你的电脑/服务器；模型可以是云 API 也可以是本地模型 | 数据和凭据留在自己手里，能操作本机 | 自己负责安全与运维；本机被攻破风险更大 | OpenClaw；Claude Code / Codex CLI；本地模型运行器 Ollama [https://github.com/ollama/ollama](https://github.com/ollama/ollama) |
| 端侧（on-device） | 模型直接跑在手机/PC 芯片上 | 离线、低延迟、隐私最好 | 模型小、能力有限 | Apple 端侧基础模型（约 3B 参数）[https://arxiv.org/abs/2507.13575](https://arxiv.org/abs/2507.13575)；手机 GUI agent AutoGLM [https://arxiv.org/abs/2411.00820](https://arxiv.org/abs/2411.00820)、Mobile-Agent [https://arxiv.org/abs/2401.16158](https://arxiv.org/abs/2401.16158) |

**少年**：我选本地。数据和凭据留在自己手里，听着最安全。

**导师**：表里“本地”那行的缺点你跳过去了：自己负责安全与运维；本机被攻破风险更大。本地 agent 手里拿着你所有的凭据，它被骗了，就等于你的电脑被骗了。留在自己手里和安全是两回事。另外，实际系统常常是**混合**的：OpenClaw 的程序和记忆在本地，模型调用走云 API；手机助手用端侧小模型处理简单请求、复杂请求转到云端。

**少年**：七个维度齐了。能不能拿几个真产品，一个维度一个维度拆给我看？

**导师**：同一个 agent 在每个维度上都有一个取值。下表把几个代表产品“分解”到七个维度（2026-10 时点的公开描述，概括性的）：

| 代表 | 经典类型 | 用途 | 自主等级（Feng 等） | 结构 | 运行方式 | 模态 | 部署 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Claude Code / Codex CLI | 基于目标 + 效用（会权衡何时问人） | 编程 | 默认 L4，可调到 L2–L5 | 单 agent + 子 agent | 同步为主，可后台 | 文本（可看图） | 本地程序 + 云模型 |
| Deep research | 基于目标 | 研究 | L3（开始时澄清问题）→ L5 | 层级式（常见实现） | 后台长时程 | 文本 + 网页 | 云端 |
| ChatGPT agent | 基于目标 | 浏览器/电脑操作 + 研究 | L4（敏感操作需确认） | 单 agent 多工具 | 同步 + 后台 | 视觉 + 文本 | 云端（虚拟电脑） |
| OpenClaw | 基于模型（Markdown 记忆）+ 学习型（技能工坊） | 个人助理 | 可配置，L4 为宜 | 单 agent，可多 agent | 常驻 + 事件触发 | 文本 + 语音 + 相机（节点） | 本地 |
| GitHub Copilot coding agent | 基于目标 | 编程 | L5（结果以 PR 形式交人审） | 单 agent | 事件触发（指派 issue） | 文本 | 云端 |
| π0 机器人 | 学习型 | 具身 | L5（在受控场景内） | 单 agent（高层规划 + 低层控制） | 实时闭环 | 视觉 + 语言 + 动作 | 机器人本体/边缘 |

**少年**：那我自己那个也拆一遍，看我学会没有。

**手算**：需求是“仓库一有新 issue，agent 自己试着修，改完提 PR 等师兄审”。逐个维度填：经典类型，有明确目标“把这张 issue 修好”，基于目标。用途，读代码改代码提 PR，编程。运行方式，被“新 issue”这个外部事件叫醒，事件触发。结构，一张 issue 一个循环，单 agent。模态，文本。自主等级，中途没人管，结果以 PR 形式交人审，对照总表是 L5。部署还没定。把这一行和总表比，前六格和“GitHub Copilot coding agent”那一行一模一样。所以动手之前该先读的就是它的文档，再加上“事件触发”那行列的幂等、去重、权限范围。

**少年**：中途没人管就算 L5？可师兄明明要审 PR 才合并。按 Feng 那张表，“高风险动作需要用户批准”是 L4。

**导师**：你抓到了一处确实含糊的地方。Feng 那张表里，L5 的例子就是“后台 agent 跑几个小时后交 PR”，总表也照这个把它记成 L5，括号里特意注了“结果以 PR 形式交人审”。分界看的是 agent 干活的**过程中**有没有人插手：L4 是干到一半停下来等你批，L5 是一口气干完再交卷。合并前那一审是卷子交上来以后的事。至于这道审查该不该算进自主等级里，不同的人划法可能不一样（这是我的理解，待核实）。你只要说清楚“过程中无人、结果有人审”，别人就不会误会。

> **这一夜想明白的事**
>
> 拿到一个需求，沿七个维度各填一格，填完去总表里找最像的那一行，就知道该先读谁的文档、先防哪类问题。分类的用处在这，不在背表。


**这个办法在哪会崩**：这张表有三处靠不住，留给你自己掂量。第一，七个维度不互斥，一个产品在每个维度上各有取值，有的格子里还是个范围，比如 Claude Code 默认 L4、可调到 L2–L5。第二，表是 2026-10 时点的概括性描述，产品迭代很快，以官方页面为准。第三，表只告诉你“像谁”，没告诉你“该不该做成这样”：每往更自主、更多 agent 的方向挪一格，都得有评测证明值得。留给你的问题：你最常用的那个 AI 产品，这一行你填得出来吗？它的自主等级可以怎么调高或调低？

## 开头三个问题的答案

1. 带伞的期望是 $-1$，不带伞是 $0.3 \times (-10) = -3$，$-1$ 更大，所以带伞。概率降到 0.05 时不带伞的期望是 $-0.5$，比 $-1$ 大，答案就反过来了；按这套打分，分界线在 0.1。理性选什么取决于手里的信息。第一夜讲过。
2. 只看脚下的那台不知道“已经扫完了”，30 步一步不歇，得分是 $10.5k - 30$，灰尘挣的分全被走路扣光。后面几台依次多了内部状态（知道停）、目标（少走冤枉路）、效用（右边四格 $u$ 为负，不去），一路涨到 $16.32$。第二夜讲过。
3. 按 Feng 等的五级，这是 L5 旁观者：过程中无人插手，结果以 PR 形式交人审。至于多 agent，Cognition 的理由是行动隐含着决策，子 agent 之间看不到彼此的决定，冲突的决定会带来坏结果，所以能用单 agent 就别用多 agent。第三夜、第四夜和第五夜讲过。

## 代码实操：五类经典 agent 在同一个世界里比一比

第二夜引用的那几个分数，都是下面这段代码跑出来的。导师的话：分数是环境给的，不是我说的，你自己跑一遍才算数。

下面用 AIMA 的经典例子"扫地机器人"把五类 agent 都实现一遍，在同一个世界、同一个评分标准下比较。这能让你直观看到"多一点内部状态 / 目标 / 效用 / 学习能力"到底带来了什么。

世界很简单：一条 8 格的走廊，格子编号从 0 到 7，机器人从第 3 格出发。左边两格（0 号、1 号）有 90% 的概率是脏的，2 号、3 号是 10%，右边四格只有 5%。吸掉一格灰尘加 10 分，每走一步扣 1 分，每吸一次扣 0.5 分，一局最多 30 步。代码有点长，第一遍不必逐行读懂，先看每个类上方的注释，再看后面的运行结果和解释。

```python
# 文件: ch02_agent_types.py —— Russell & Norvig 的五类经典 agent，在同一个"扫地机器人"世界里比一比
# 世界：一条 8 格走廊，每格可能有灰尘。agent 每步只能看到"我在第几格、脚下脏不脏"（部分可观测）。
# 计分：吸掉一格灰尘 +10；每走一步 -1；每吸一次 -0.5（耗电）。一局最多 30 步。
import random
from collections import defaultdict

N, MAX_STEPS, START = 8, 30, 3
ACTIONS = ["Left", "Right", "Suck", "NoOp"]


class World:
    def __init__(self, rng, p_dirt):
        self.dirt = [rng.random() < p for p in p_dirt]   # 每格独立以各自概率脏
        self.pos = START                                # 机器人从第 3 格出发
        self.score = 0.0

    def percept(self):
        return self.pos, self.dirt[self.pos]             # 传感器只告诉 agent 这两件事

    def step(self, a):
        if a == "Suck":
            self.score -= 0.5
            if self.dirt[self.pos]:
                self.dirt[self.pos] = False
                self.score += 10
        elif a == "Left" and self.pos > 0:
            self.pos -= 1; self.score -= 1
        elif a == "Right" and self.pos < N - 1:
            self.pos += 1; self.score -= 1


# ① 简单反射 agent：只看"当前感知"，用 条件→动作 规则
class SimpleReflex:
    def __init__(self): self.dir = "Right"
    def act(self, percept):
        pos, dirty = percept
        if dirty: return "Suck"
        if pos == N - 1: self.dir = "Left"      # 撞墙掉头（其实已经偷偷用了一点状态）
        if pos == 0: self.dir = "Right"
        return self.dir                          # 永远不会停：不知道"已经全扫完了"


# ② 基于模型的反射 agent：维护内部状态（世界模型），记住哪些格子看过且干净
class ModelBased:
    def __init__(self):
        self.known_clean = set(); self.dir = "Right"
    def act(self, percept):
        pos, dirty = percept
        if dirty: return "Suck"
        self.known_clean.add(pos)                # 用感知更新内部模型
        if len(self.known_clean) == N: return "NoOp"   # 模型告诉它：全干净了，可以停
        if pos == N - 1: self.dir = "Left"
        if pos == 0: self.dir = "Right"
        return self.dir


# ③ 基于目标的 agent：有明确目标"所有格子都确认干净"，并搜索到达目标的动作序列
class GoalBased:
    def __init__(self): self.known_clean = set()
    def act(self, percept):
        pos, dirty = percept
        if dirty: return "Suck"
        self.known_clean.add(pos)
        unknown = [c for c in range(N) if c not in self.known_clean]
        if not unknown: return "NoOp"            # 目标达成
        target = min(unknown, key=lambda c: abs(c - pos))   # 规划：去最近的"未确认"格子
        return "Right" if target > pos else "Left"


# ④ 基于效用的 agent：不只问"能否达成目标"，还问"值不值"——期望收益 vs 代价
class UtilityBased:
    def __init__(self, p_dirt): self.p = list(p_dirt); self.known = set()
    def act(self, percept):
        pos, dirty = percept
        if dirty: return "Suck"
        self.known.add(pos)
        best, best_u = None, 0.0
        for c in range(N):
            if c in self.known: continue
            # 去 c 的期望效用 = P(c 脏)*10 - 0.5（吸） - 距离。只在期望收益为正时才出发
            u = self.p[c] * 10 - 0.5 * self.p[c] - abs(c - pos)
            if u > best_u: best, best_u = c, u
        if best is None: return "NoOp"           # 剩下的格子"不值得"去
        return "Right" if best > pos else "Left"


# ⑤ 学习型 agent：一开始什么规则都没有，靠"评论家"(奖励)和"问题生成器"(探索)自己学（表格 Q-learning）
class Learning:
    def __init__(self, rng):
        self.Q = defaultdict(float); self.rng = rng; self.eps = 1.0
        self.visited = set()
    def state(self, percept):
        pos, dirty = percept
        return (pos, dirty, frozenset(self.visited))     # 状态：位置、脚下脏不脏、去过哪些格子
    def act(self, percept, learn=True):
        s = self.state(percept)
        if learn and self.rng.random() < self.eps:       # 问题生成器：偶尔随便试试
            return self.rng.choice(ACTIONS)
        return max(ACTIONS, key=lambda a: self.Q[(s, a)])  # 性能元件：按当前 Q 表行动
    def update(self, s, a, r, s2, alpha=0.2, gamma=0.95):  # 学习元件：时序差分更新
        target = r + gamma * max(self.Q[(s2, b)] for b in ACTIONS)
        self.Q[(s, a)] += alpha * (target - self.Q[(s, a)])


def run(agent, world):
    for _ in range(MAX_STEPS):
        a = agent.act(world.percept())
        world.step(a)
    return world.score


def evaluate(make_agent, p_dirt, episodes=300, seed=0):
    rng = random.Random(seed)
    return sum(run(make_agent(), World(rng, p_dirt)) for _ in range(episodes)) / episodes


if __name__ == "__main__":
    p_dirt = [0.9, 0.9, 0.1, 0.1, 0.05, 0.05, 0.05, 0.05]   # 左边常脏，右边很少脏（agent ④ 知道这个先验）
    print("每局平均得分（300 局，越高越好）：")
    print(f"  ① 简单反射      {evaluate(SimpleReflex, p_dirt):6.2f}  —— 来回走个不停，白白耗电")
    print(f"  ② 基于模型的反射 {evaluate(ModelBased, p_dirt):6.2f}  —— 记得哪里干净，扫完就停")
    print(f"  ③ 基于目标      {evaluate(GoalBased, p_dirt):6.2f}  —— 直奔最近的未确认格子")
    print(f"  ④ 基于效用      {evaluate(lambda: UtilityBased(p_dirt), p_dirt):6.2f}  —— 右边格子'不值得'专门去")

    # ⑤ 学习型：先训练，再用贪心策略评测
    rng = random.Random(1); learner = Learning(rng)
    for ep in range(1, 20001):
        learner.eps = max(0.05, 1 - ep / 15000)            # 探索率从 1 慢慢降到 0.05
        w = World(rng, p_dirt); learner.visited = set()
        for _ in range(MAX_STEPS):
            s = learner.state(w.percept()); learner.visited.add(w.pos)
            a = learner.act(w.percept()); before = w.score
            w.step(a); learner.visited.add(w.pos)
            learner.update(s, a, w.score - before, learner.state(w.percept()))   # 评论家：得分变化就是奖励
        if ep in (100, 2000, 20000):
            ev_rng = random.Random(0); tot = 0
            for _ in range(300):
                w2 = World(ev_rng, p_dirt); learner.visited = set()
                for _ in range(MAX_STEPS):
                    learner.visited.add(w2.pos); w2.step(learner.act(w2.percept(), learn=False))
                tot += w2.score
            print(f"  ⑤ 学习型(训练 {ep:5d} 局后) {tot / 300:6.2f}")
```

运行后打印的结果是：

```text
每局平均得分（300 局，越高越好）：
  ① 简单反射       -5.96  —— 来回走个不停，白白耗电
  ② 基于模型的反射  10.76  —— 记得哪里干净，扫完就停
  ③ 基于目标       11.76  —— 直奔最近的未确认格子
  ④ 基于效用       16.32  —— 右边格子'不值得'专门去
  ⑤ 学习型(训练   100 局后)  -9.70
  ⑤ 学习型(训练  2000 局后)  -9.70
  ⑤ 学习型(训练 20000 局后)  16.32
```

从 ① 到 ④，分数一路从 $-5.96$ 涨到 $16.32$；⑤ 起步最差，练够了却追平了 ④。下面逐个说为什么。

**逐段解释：**

1. `World`（环境）：8 格走廊，每格以各自的概率有灰尘。percept() 只返回 (位置, 脚下脏不脏)——这就是"部分可观测"：agent 看不到别的格子。step() 实现执行器并按性能度量计分（吸到灰尘 +10，走一步 −1，吸一次 −0.5）。注意分数由环境给，不由 agent 自报——这是评测的基本原则（第 14 章）。
2. ① 简单反射：只有两条规则——脏就吸，否则朝当前方向走、到墙掉头。它不知道"已经扫完了"，所以在 30 步里一直来回走，白白扣分，平均得分是负的（$-5.96$）。
3. ② 基于模型的反射：多了一个 known_clean 集合——这就是内部状态 / 世界模型。当它确认 8 格都干净后就 NoOp（停下）。得分一下子涨到 $10.76$。对应到 LLM agent：有没有"记住已经做过什么"的状态，差别巨大。
4. ③ 基于目标：目标是"所有格子都确认干净"，并用最简单的"规划"——去最近的未确认格子。比 ② 少走冤枉路（② 先往右走到底再折返），平均多拿 1 分，到 $11.76$。
5. ④ 基于效用：它知道每格脏的先验概率 p_dirt，对每个候选格子算期望效用 $u = p \times 10 - 0.5p - \text{距离}$，只有 $u\gt 0$ 才去。式子里 $p \times 10$ 是"那格有灰尘、吸掉能拿的分"的期望，$0.5p$ 是为此吸一次的期望耗电，距离是走过去要扣的步数分。代个数：机器人站在起点第 3 格，刚确认脚下干净。看第 1 格，$p=0.9$，距离 2，$u = 0.9 \times 10 - 0.5 \times 0.9 - 2 = 9 - 0.45 - 2 = 6.55$，值得去。看右手边的第 4 格，$p=0.05$，距离 1，$u = 0.05 \times 10 - 0.5 \times 0.05 - 1 = 0.5 - 0.025 - 1 = -0.525$，是负的，不值得。右边四格脏的概率都只有 5%，离得再近也是亏的，于是它扫完左边就停，得分 $16.32$，比 ③ 高出 4 分多。这正是"效用"比"目标"多出的东西：不是能不能做到，而是值不值得做。在 LLM agent 里，这对应"为了 1% 的可能性多花 10 次工具调用值不值"的判断。
6. ⑤ 学习型：一开始什么规则都没有（Q 表全 0）。act 里的 ε-随机动作就是"问题生成器"；w.score - before（得分变化）就是"评论家"给的奖励；update 是"学习元件"（Q-learning 的时序差分更新，第 19 章会讲公式；现在可以把 Q 表理解成一本账，记着"在某种情况下做某个动作，往后总共大概能拿多少分"，每走一步就按实际拿到的分把账上的数字往真实值挪一点）；按 Q 表选最好动作的部分是"性能元件"。训练 100 局、2000 局时还很差（探索率仍很高，Q 表没学好），训练 20000 局后达到了与手工设计的效用型 agent 相同的分数——它自己"发现"了"右边不值得去"，没有任何人告诉它先验概率。这就是第 17 章 agent RL 的极简版本。

## 常见坑

1. 把分类当成互斥的。 一个产品在七个维度上各有取值，"编程 agent"同时也是"本地部署 + 同步/后台 + L4"。
2. 一上来就选最右边（全自主、多 agent）。 先用工作流，确实不够再升级；每升一级都要有评测证明值得。
3. 忽略环境性质。 同一个设计，在"完全可观测、确定性"的 demo 环境里表现完美，搬到真实的部分可观测、随机环境就崩溃。评测环境要尽量接近真实环境。
4. 把"自主等级"等同于"能力"。 能力强的 agent 也应根据风险选择较低的自主等级（Feng 等的核心论点）。
5. 部署位置只考虑方便、不考虑信任边界。 本地 agent 拿着你所有的凭据——第 18 章"龙虾"的安全事件就是教训。

## 练习

1. 用本章七个维度分析你最常用的一个 AI 产品，填一行总对比表，并说出它在"自主等级"上可以如何调高或调低。
2. 修改 ch02_agent_types.py：让右边四格脏的概率提高到 0.5，重新运行。效用型 agent 的行为会怎么变？学习型 agent 需要重新训练吗？为什么？
3. 给简单反射 agent 只加一条规则（不允许加任何内部状态），让它的得分尽量提高。你能做到多少分？这说明了什么？

## 必读论文与资料

| 资料 | 作者 / 年份 / 出处 | 为何重要 | 链接 |
| --- | --- | --- | --- |
| Artificial Intelligence: A Modern Approach（第 2 章 Intelligent Agents） | Russell & Norvig，第 4 版 2020，教材 | agent 函数、理性、五类 agent、环境性质的经典定义 | [https://aima.cs.berkeley.edu/](https://aima.cs.berkeley.edu/) |
| Building effective agents | Anthropic，2024-12-19，工程博客 | workflow vs agent 的定义与五种工作流模式 | [https://www.anthropic.com/engineering/building-effective-agents](https://www.anthropic.com/engineering/building-effective-agents) |
| Levels of Autonomy for AI Agents | Feng, McDonald, Zhang，2025，arXiv（Knight First Amendment Institute 文集） | 按用户角色划分的五级自主 | [https://arxiv.org/abs/2506.12469](https://arxiv.org/abs/2506.12469) |
| Levels of AGI for Operationalizing Progress on the Path to AGI | Morris 等（Google DeepMind），2023，ICML 2024 | 能力等级 × 自主等级的二维框架 | [https://arxiv.org/abs/2311.02462](https://arxiv.org/abs/2311.02462) |
| A Survey on Large Language Model based Autonomous Agents | Wang 等，2023，arXiv | LLM agent 的构建、应用、评测综述，可当分类索引 | [https://arxiv.org/abs/2308.11432](https://arxiv.org/abs/2308.11432) |
| Cognitive Architectures for Language Agents (CoALA) | Sumers 等，2023，TMLR | 用认知科学框架给语言 agent 分类：记忆、动作空间、决策过程 | [https://arxiv.org/abs/2309.02427](https://arxiv.org/abs/2309.02427) |
| Don't Build Multi-Agents | Cognition，2025-06，博客 | 单 vs 多 agent 的反方观点 | [https://cognition.ai/blog/dont-build-multi-agents](https://cognition.ai/blog/dont-build-multi-agents) |

> **原文对照**
>
> 这一课由公开笔记站 coriander-algo-notes 的对应页面转写而来，本课公式已按原站排版还原成 TeX（个别是按渲染结果重建的），有疑问时以原站为准。要对照原式看这一页：[第 2 章 Agent 的类型与分类](https://coriander-algo-notes.surge.sh/04-agent/ch02.html)。
