---
title: "Agent 的强化学习训练"
date: "2026-12-13"
draft: false
description: "前面所有章节都在\"不改模型\"的前提下提升 agent：改提示、改工具、改流程。但有些能力很难靠提示教会——比如\"什么…"
summary: "前面所有章节都在\"不改模型\"的前提下提升 agent：改提示、改工具、改流程。但有些能力很难靠提示教会——比如\"什么…"
tags: ["LLM Agent"]
series: ["算法与 AI 系统笔记"]
series_order: 75
weight: 75
math: true
ShowToc: true
TocOpen: false
---

## 17.1 直觉

前面所有章节都在"不改模型"的前提下提升 agent：改提示、改工具、改流程。但有些能力很难靠提示教会——比如"什么时候该搜索、什么时候该直接回答"、"测试失败后该怎么排查"。人学这些靠的是**练习 + 反馈**：做对了被肯定，做错了吃教训。

强化学习（RL）就是让模型**在真实环境里反复尝试任务，根据结果好坏调整参数**。这里的"参数"指模型内部那一大堆可以调的数字，模型的一切行为都由它们决定；"训练"就是一点点改这些数字。打个比方：教小狗握手，你没法跟它讲道理，只能等它碰巧抬了爪子就给零食，没抬就不给。次数多了，它抬爪子的可能性越来越大。RL 训练模型是同一个套路，只不过"零食"换成了一个叫**奖励**的分数。

顺带说两个后面会反复出现的词。**harness** 指套在模型外面的那层程序：负责把任务交给模型、替它执行工具、再把结果送回去，模型是大脑，harness 是手脚和工位。**token** 是模型读写文字的最小单位，大致相当于一个字或半个英文单词，模型"说话"就是一个 token 一个 token 往外吐。

2025 年起，用 RL 专门训练 agent 能力（工具使用、多步编程、搜索）成为各大模型厂商的主流做法，也是"同样的 harness，新模型突然好用很多"的重要原因。

## 17.2 原理

### 回顾：大模型部分里的 RL

先统一几个说法，下面三条才读得顺。RL 里把"模型在某个情况下会怎么做"叫**策略**，记作 $\pi_\theta$：$\pi$ 是策略，下标 $\theta$ 代表模型的全部参数。$\pi_\theta(a\mid s)$ 读作"在情况 $s$ 下选择动作 $a$ 的概率"。训练的目标，就是调 $\theta$，让能拿高分的动作概率变大。

- RLHF（InstructGPT，Ouyang 等，2022）：先训练一个奖励模型模仿人类偏好，再用 PPO 优化策略模型，使其输出得到高奖励，同时用 KL 惩罚防止偏离原模型太远。这句话里有三个新词：**奖励模型**是一个专门学"人会给这个回答打几分"的打分模型，相当于请了个代班阅卷老师；**PPO** 是一种常用的 RL 算法，特点是每次只允许策略小步改动，免得一步迈太大把模型改坏；**KL 惩罚**里的 KL 散度是衡量"两个概率分布差多远"的一个数，两个模型的输出习惯越不一样它越大，把它当罚分，就等于给模型拴了根橡皮筋，离原来的自己越远拉力越大。
- 可验证奖励的 RL（RLVR）：数学题答案对不对、代码测试过不过，可以自动判定，不需要奖励模型——就像选择题有标准答案，机器对一下就知道对错。DeepSeek-R1（DeepSeek-AI，2025，后发表于 Nature）展示了仅用规则奖励的大规模 RL 就能让模型涌现长链推理。
- GRPO（Shao 等，2024，DeepSeekMath）：对同一个问题采样一组 $G$ 个回答，用组内标准化的奖励作为优势，省掉了 PPO 需要的价值网络（critic）：

$$A_i=\frac{r_i-\operatorname{mean}(r_1,\dots,r_G)}{\operatorname{std}(r_1,\dots,r_G)}$$

这个式子值得停下来看清楚。$r_i$ 是第 $i$ 个回答拿到的奖励，mean 是这组奖励的平均值，std 是标准差（衡量这组分数有多分散）。算出来的 $A_i$ 叫**优势**（advantage），意思是"这个回答比同组的平均水平好多少"。它和考试里的标准分是一回事：考 80 分算不算好，要看全班平均多少。PPO 原本要另外训练一个**价值网络**（critic）来估计"这道题平均能拿几分"，当作比较的基准；GRPO 的做法是直接多答几遍、拿这一组的平均分当基准，于是那个额外的网络就不需要了。

算给你看：同一道题采样 $G=4$ 个回答，奖励分别是 0.9、0、−0.1、0.8。平均值是 $(0.9+0-0.1+0.8)/4=0.4$。每个奖励减去平均值得到 0.5、−0.4、−0.5、0.4，平方后是 0.25、0.16、0.25、0.16，平均为 0.205，开方得标准差约 0.453。于是四个优势约为 $0.5/0.453\approx 1.10$、$-0.88$、$-1.10$、$0.88$。正的两个回答比平均好，训练时它们的概率会被调高；负的两个会被调低。

有了优势，还要一个式子告诉模型"朝哪个方向改参数"，这就是目标函数（逐 token 的裁剪比率，外加对参考模型的 KL 惩罚）：

$$J(\theta)=\mathbb{E}\left[\frac{1}{G}\sum_{i=1}^{G}\frac{1}{|o_i|}\sum_{t=1}^{|o_i|}\min\big(\rho_{i,t}A_i,\ \operatorname{clip}(\rho_{i,t},1-\varepsilon,1+\varepsilon)A_i\big)-\beta D_{\mathrm{KL}}(\pi_\theta\,\|\,\pi_{\mathrm{ref}})\right]$$

其中 $\rho_{i,t}=\frac{\pi_\theta(o_{i,t}\mid q,o_{i,\lt t})}{\pi_{\theta_{\mathrm{old}}}(o_{i,t}\mid q,o_{i,\lt t})}$ 是新旧策略的概率比。

符号有点多，一个个拆开其实不难。$q$ 是问题，$o_i$ 是第 $i$ 个回答，$|o_i|$ 是它的 token 数，$o_{i,t}$ 是其中第 $t$ 个 token，$o_{i,\lt t}$ 是它前面已经写出的那些 token。$\mathbb{E}$ 表示"求平均"（期望），$\sum$ 是求和，所以前面那串 $\frac{1}{G}\sum\frac{1}{|o_i|}\sum$ 做的事只是：对一组里每个回答的每个 token 求平均。$\rho_{i,t}$ 说的是"改过参数的新模型写出这个 token 的概率，是采样时那个旧模型的几倍"，大于 1 表示新模型更爱写它了。$\operatorname{clip}(\rho,1-\varepsilon,1+\varepsilon)$ 是把 $\rho$ 夹在一个区间里，超出就按边界算，$\varepsilon$ 是个小数，常见取值 0.2 左右。最后一项里 $\pi_{\mathrm{ref}}$ 是训练前的参考模型，$D_{\mathrm{KL}}$ 就是上面说的 KL 散度，$\beta$ 控制这根橡皮筋有多紧。

算给你看：取 $\varepsilon=0.2$，于是 $\rho$ 被夹在 0.8 到 1.2 之间。假设某个 token 的 $\rho=1.5$，所在回答的优势 $A=1.10$。不裁剪的那项是 $1.5\times1.10=1.65$，裁剪后的那项是 $1.2\times1.10=1.32$，取较小的 1.32。意思是：这个好回答的概率已经涨了五成，再往上涨也不多给分了，别一口气改太猛。反过来如果优势是 $-0.88$、$\rho$ 还是 1.5，两项分别是 $-1.32$ 和 $-1.056$，取较小的 $-1.32$，没有被裁掉：模型把一个差回答的概率调高了，这个错要照实罚。取 min 的效果就是"奖励封顶，惩罚不打折"。

### 从单轮到多轮：agent RL 的特殊之处

上面的 GRPO 说的是"一问一答"：模型答一次，判一次分。agent 不一样，它要走很多步，每一步之后环境还会回话。所以得先把"很多步"这件事说清楚。

把第 1 章的视角形式化：agent 与环境的交互是一个（部分可观测的）马尔可夫决策过程。这个名字听着吓人，说的其实是一种回合制的过程：你处在某个**状态**，做一个**动作**，环境给你一个**观察**并进入新状态，如此往复，像下棋或者玩回合制游戏。"部分可观测"是说 agent 看不到环境的全貌，只能看到工具返回给它的那一部分，就像你隔着终端操作一台服务器，只看得见命令的输出。一条**轨迹**是

$$\tau=(s_0,a_0,o_1,a_1,o_2,\dots,a_T),\qquad R(\tau)=\text{任务是否完成}$$

$s_0$ 是初始状态（比如用户的问题），$a_t$ 是第 $t$ 步的动作，$o_t$ 是环境在第 $t$ 步返回的观察，$T$ 是最后一步的编号，$R(\tau)$ 是整条轨迹的奖励。（注意这里的 $o$ 是 observation，和上一小节表示回答的 $o_i$ 不是一回事。）举个例子，问题是"37 乘 48 等于多少"：$s_0$ 是这道题，$a_0$ 是调用计算器，$o_1$ 是计算器返回的 1776，$a_1$ 是回答"1776"。答对了，$R(\tau)=1$。

策略梯度的基本形式（REINFORCE）：

$$\nabla_\theta J=\mathbb{E}_{\tau\sim\pi_\theta}\left[\sum_t\nabla_\theta\log\pi_\theta(a_t\mid s_t)\cdot A(\tau)\right]$$

这是整个 RL 训练的发动机，读法是这样的。$\nabla_\theta$ 叫**梯度**，可以理解成一张"每个参数往哪边拧、拧多少"的清单；$\nabla_\theta\log\pi_\theta(a_t\mid s_t)$ 回答的是"想让模型下次在 $s_t$ 更愿意选 $a_t$，参数该怎么拧"。后面乘上的 $A(\tau)$ 是这条轨迹的优势：是正数，就照这个方向拧，动作变得更常见；是负数，就反着拧，动作变少见。$\mathbb{E}_{\tau\sim\pi_\theta}$ 表示用当前策略跑很多条轨迹再取平均。一句话：**好结果里出现过的每个动作都加点分，坏结果里的每个动作都减点分。**

再补两个词。模型并不直接输出概率，而是先给每个候选动作打一个原始分，叫 **logits**；**softmax** 是把这些原始分换算成概率的函数（先各自取指数，再除以总和，保证加起来等于 1）。对 softmax 策略，$\log\pi$ 对 logits 的梯度就是 $\operatorname{onehot}(a)-\pi(\cdot\mid s)$，这正是下面代码里那一行的来源。$\operatorname{onehot}(a)$ 是一个只在被选中的动作位置为 1、其余为 0 的向量。

算给你看：三个动作（计算器、搜索、直接作答）当前的概率是 $(0.2,\,0.3,\,0.5)$，这一步实际选了计算器，所以 onehot 是 $(1,0,0)$，梯度是 $(1-0.2,\,0-0.3,\,0-0.5)=(0.8,\,-0.3,\,-0.5)$。如果这条轨迹的优势是 $+1.10$，学习率（每次改动的步子大小）取 0.5，三个 logits 就分别加上 $0.5\times1.10\times(0.8,-0.3,-0.5)=(0.44,\,-0.165,\,-0.275)$：计算器的原始分涨了，另外两个降了，下次再遇到这种情况，选计算器的概率就会超过 0.2。优势如果是负的，三个数全部变号，计算器反而被压下去。

道理就这么简单，但放到真实的 agent 上会碰到一串麻烦。和单轮 RL 相比，agent RL 多了这些难题：

1. 只对模型自己生成的 token 求梯度。 轨迹里夹着工具返回的内容（搜索结果、命令输出），它们不是模型生成的，必须在损失中**屏蔽（mask）**掉。（"损失"是训练时要压低的那个数，可以看成把上面的目标函数取了负号；屏蔽就是算损失时把这些位置乘以 0，让它们不参与。好比批改作文只批学生自己写的部分，引用的材料不算他的。）Search-R1（Jin 等，2025）明确使用了"检索 token 屏蔽"来稳定训练。
2. 信用分配（credit assignment）。 奖励往往只在最后给出（稀疏奖励），30 步里哪一步是关键？这就像一盘棋下了 30 手最后输了，你只知道输了，却不知道败着是第几手。ArCHer（Zhou 等，2024）用分层的方法处理多轮信用分配；Agent Lightning（Luo 等，2025）提出把任意 agent 的轨迹分解为可训练的转移，并把 agent 执行与训练解耦。
3. 环境是瓶颈。 每条轨迹都要真实执行工具：启动容器、跑测试、访问网页，又慢又贵，还要可复现、可并行。（**容器**是一种轻量的隔离运行环境，可以理解成给每次尝试单独开一间一模一样的小实验室，做坏了直接扔掉重开。）SWE-Gym（Pan 等，2024）提供了 2,438 个带可执行环境和单元测试（一小段自动检查代码对不对的程序）的真实 Python 任务，用于训练软件工程 agent。
4. 训练不稳定。 RAGEN（Wang 等，2025）在多轮 agent RL 中观察到一种反复出现的"回声陷阱（Echo Trap）"：奖励方差骤降、梯度尖峰，模型陷入重复的推理模式，并提出了稳定化的变体。奖励方差骤降的意思是同一组轨迹的得分变得几乎一样，下面"常见坑"第 3 条会说到，这种时候优势接近 0，模型学不到东西。
5. 奖励黑客（reward hacking）。 模型会钻奖励的空子：改测试让它通过、输出能骗过判分器的格式。奖励设计和环境隔离要格外小心。

### 奖励从哪里来

既然一切都靠奖励驱动，奖励本身怎么算就成了头等大事。常见的来源有下面几种，实际训练里经常几种混着用。

| 奖励类型 | 例子 |
| --- | --- |
| 结果可验证 | 答案精确匹配（Search-R1）、单元测试通过、环境最终状态正确 |
| 基于规则的相似度 | SWE-RL（Wei 等，2025）用生成补丁与真实补丁的相似度作为轻量奖励（补丁指一次代码修改，即"删了哪几行、加了哪几行"），从大量开源软件演化数据中学习 |
| 奖励模型 / LLM 裁判 | 开放式任务，用模型打分（注意偏差，第 14 章） |
| 过程奖励 | 对中间步骤打分，信号更密集但标注成本高 |
| 效率惩罚 | 每多一次工具调用扣分，鼓励简洁 |

### 训练流程

把前面的零件串起来，一轮训练是这样转的：从任务池里取一批任务；让当前模型并行地去做，每个任务做好几遍（这个"放手让模型跑一遍"的过程叫 **rollout**）；得到的轨迹里，模型自己写的 token 和工具输出交错在一起；用测试、标准答案或裁判模型给每条轨迹打出奖励；同一个任务的几条轨迹放在一组里算 GRPO 的组内优势；计算损失时屏蔽掉工具输出的 token；最后更新参数。然后带着新参数回到第一步，再来一轮。

代表工作：**ReTool**（Feng 等，2025）用 RL 教模型在长推理中何时调用代码解释器；**Kimi K2**（Kimi Team，2025）技术报告描述了大规模 agent 数据合成流水线以及与真实和合成环境交互的联合 RL 阶段。

### 不训练模型的"类 RL"

训练模型要大量显卡和工程投入，多数人没有这个条件。如果你没有训练模型的条件，也可以借用 RL 的思想：

- Reflexion（第 3 章）：把反馈写进上下文，"语言形式的强化"。
- 经验/工作流记忆（第 7 章 Agent Workflow Memory）：把成功轨迹总结为可复用的流程。
- 自动优化提示/工具（第 20 章）：用评测分数作为"奖励"搜索更好的配置。
- 拒绝采样微调：采样很多轨迹，只保留成功的，拿来做监督微调。监督微调就是拿"题目 + 标准做法"的样例让模型照着学，这里的标准做法正是模型自己碰巧做对的那些轨迹。

## 17.3 代码：用 GRPO 风格的策略梯度训练一个玩具 agent

任务：三类问题（算术 / 事实 / 闲聊），agent 每步可以选择调用计算器、调用搜索或直接作答。只有"用对了工具再作答"才得 1 分，每多调用一次工具扣 0.1 分。策略是一个"状态 → 动作 logits"的表格（相当于一个极小的模型）。

读代码前先对一下账，看奖励是怎么算的。算术题需要计算器：先调计算器再作答，得 $1-0.1\times1=0.9$ 分；不调工具直接作答，答不对，得 0 分；计算器和搜索都调了再作答，得 $1-0.1\times2=0.8$ 分；只调了搜索就作答，工具用错了，得 $0-0.1=-0.1$ 分。闲聊题不需要工具，直接作答得满分 1 分。代码里判断"成功"的标准是奖励大于 0.5。

```python
# 文件: ch17_agent_rl.py —— 用强化学习"训练"一个玩具 agent 学会何时调用哪个工具（GRPO 风格的组内相对优势）
import math
import random

rng = random.Random(0)
TASKS = ["math", "fact", "chat"]            # 三类任务：算术题 / 事实题 / 闲聊
ACTIONS = ["calculator", "search", "answer"]  # 每步可选动作；answer 表示结束并作答
NEED = {"math": "calculator", "fact": "search", "chat": None}  # 每类任务真正需要的工具


def rollout(policy, task, max_steps=3):
    """跑一条多轮轨迹。状态 = (任务类型, 已用过的工具)。返回 (轨迹[(状态, 动作)], 奖励)。"""
    used, traj = (), []
    for _ in range(max_steps):
        state = (task, used)
        probs = softmax(policy[state])
        a = rng.choices(range(len(ACTIONS)), probs)[0]
        traj.append((state, a))
        if ACTIONS[a] == "answer":
            break
        used = tuple(sorted(set(used) | {ACTIONS[a]}))
    # 结果奖励（outcome reward）：作答且用对了工具 → 1；每多调用一次工具扣 0.1（鼓励高效）
    finished = ACTIONS[traj[-1][1]] == "answer"
    correct = finished and (NEED[task] is None and not used or NEED[task] in used)
    reward = (1.0 if correct else 0.0) - 0.1 * len(used)
    return traj, reward


def softmax(logits):
    m = max(logits)
    e = [math.exp(x - m) for x in logits]
    return [x / sum(e) for x in e]


def all_states():
    return [(t, u) for t in TASKS for u in [(), ("calculator",), ("search",), ("calculator", "search")]]


policy = {s: [0.0, 0.0, 0.0] for s in all_states()}  # 初始：均匀随机


def evaluate(policy, n=300):
    return sum(rollout(policy, rng.choice(TASKS))[1] > 0.5 for _ in range(n)) / n


G, LR = 8, 0.5  # 每个任务采样一组 G 条轨迹
for it in range(41):
    if it % 10 == 0:
        print(f"迭代 {it:2d}: 成功率 {evaluate(policy):.0%}")
    grads = {s: [0.0] * 3 for s in policy}
    for task in TASKS:
        group = [rollout(policy, task) for _ in range(G)]
        rewards = [r for _, r in group]
        mean = sum(rewards) / G
        std = (sum((r - mean) ** 2 for r in rewards) / G) ** 0.5 or 1.0
        for traj, r in group:
            adv = (r - mean) / std  # GRPO：组内标准化的优势，不需要单独训练价值网络(critic)
            for state, a in traj:   # 只对"模型自己选的动作"求梯度；工具返回的内容不算模型输出
                probs = softmax(policy[state])
                for j in range(3):  # ∇ log π(a|s) 对 logits 的梯度 = onehot(a) - probs
                    grads[state][j] += adv * ((j == a) - probs[j]) / G
    for s in policy:
        policy[s] = [w + LR * g for w, g in zip(policy[s], grads[s])]

for task in TASKS:
    p = softmax(policy[(task, ())])
    print(f"{task:5s} 首步动作概率:", {a: round(x, 2) for a, x in zip(ACTIONS, p)})
```

**逐段解释：**

- rollout：跑一条多轮轨迹。状态是"任务类型 + 已用过的工具"，按 softmax 概率采样动作，选 answer 就结束。结果奖励只在最后给出。
- 训练循环：对每类任务采样一组 $G=8$ 条轨迹，计算组内均值和标准差，得到每条轨迹的优势 adv。比平均好的轨迹，其中每个动作的概率被提高；比平均差的被降低。
- (j == a) - probs[j] 就是 $\nabla\log\pi$ 对 logits 的梯度，也就是上面算过的 $\operatorname{onehot}(a)-\pi(\cdot\mid s)$：j 等于被选中的动作时前一项是 1，否则是 0。注释特别说明：只对模型自己选的动作求梯度——在真实的 LLM agent RL 中，这对应于屏蔽工具返回的 token。
- 结果：成功率从约 29%（随机）提升到 97% 左右（实际运行每 10 轮打印一次，依次是 29%、81%、94%、98%、97%）；三类任务首步选对动作的概率都到了 0.98 以上；最终策略学会了"算术题先用计算器、事实题先搜索、闲聊直接回答"。效率惩罚让它不去调用多余的工具。

这当然只是一个玩具：真实系统的"策略"是几十亿参数的语言模型，动作是生成的 token 序列，环境是容器里的代码库或浏览器。但**采样一组 → 组内比较 → 强化好的、抑制差的**这个核心逻辑完全一样。

## 17.4 常见坑

1. 奖励可被钻空子。 例如以"测试通过"为奖励，但模型能改测试文件。环境要隔离，判分逻辑对模型不可见、不可改。
2. 对工具输出 token 也计算了损失，模型会去"学着生成"搜索结果，训练不稳定。
3. 组内奖励全相同（全对或全错）时优势为 0，没有学习信号。比如 8 条轨迹全拿 0.9 分，每条减去平均值都是 0，谁也不比谁好，参数就不知道往哪改。（这时标准差也是 0，没法做除数，代码里用 `or 1.0` 把它换成了 1。）需要难度合适的任务池（太难太易都没用）。
4. 只看训练奖励上升，没在独立评测集上验证，可能只是学会了钻空子。
5. 环境不可复现（依赖外部网站、时间），导致奖励噪声大。
6. 没有约束偏离（KL），模型可能丢失通用能力、输出变得怪异。

## 17.5 练习

1. 把组大小 G 改成 2 和 32，学习率改成 0.1 和 2.0，观察收敛速度和稳定性。解释为什么 G 太小时训练更不稳定。
2. 去掉"每次工具调用扣 0.1 分"的效率惩罚，重新训练。最终策略会有什么变化？（提示：看 fact 任务是否会"顺便"也调用计算器。）
3. 加入一个"作弊动作" peek_answer：调用它直接得到满分。观察策略如何迅速学会作弊，并思考在真实环境中如何防止这种奖励黑客。

## 17.6 必读论文

| 论文 | 作者 / 年份 / 发表处 | 解决了什么、为何重要 | 链接 |
| --- | --- | --- | --- |
| Training language models to follow instructions with human feedback (InstructGPT) | Ouyang 等，2022，NeurIPS 2022 | RLHF 的标准流程 | [https://arxiv.org/abs/2203.02155](https://arxiv.org/abs/2203.02155) |
| WebGPT: Browser-assisted question-answering with human feedback | Nakano 等，2021，arXiv | 早期用人类反馈训练使用浏览器的模型 | [https://arxiv.org/abs/2112.09332](https://arxiv.org/abs/2112.09332) |
| DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models | Shao 等，2024，arXiv | 提出 GRPO | [https://arxiv.org/abs/2402.03300](https://arxiv.org/abs/2402.03300) |
| DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning | DeepSeek-AI，2025，Nature 645 (2025) | 规则奖励的大规模 RL 激发长链推理 | [https://arxiv.org/abs/2501.12948](https://arxiv.org/abs/2501.12948) |
| ArCHer: Training Language Model Agents via Hierarchical Multi-Turn RL | Zhou 等，2024，ICML 2024 | 多轮 agent RL 的分层信用分配 | [https://arxiv.org/abs/2402.19446](https://arxiv.org/abs/2402.19446) |
| Training Software Engineering Agents and Verifiers with SWE-Gym | Pan 等，2024，ICML 2025 | 可执行的真实软件工程训练环境 | [https://arxiv.org/abs/2412.21139](https://arxiv.org/abs/2412.21139) |
| SWE-RL: Advancing LLM Reasoning via Reinforcement Learning on Open Software Evolution | Wei 等，2025，NeurIPS 2025 | 用开源软件演化数据和规则奖励做 RL | [https://arxiv.org/abs/2502.18449](https://arxiv.org/abs/2502.18449) |
| Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning | Jin 等，2025，arXiv | 多轮搜索 + 检索 token 屏蔽 + 结果奖励 | [https://arxiv.org/abs/2503.09516](https://arxiv.org/abs/2503.09516) |
| ReTool: Reinforcement Learning for Strategic Tool Use in LLMs | Feng 等，2025，arXiv | RL 学习何时调用代码解释器 | [https://arxiv.org/abs/2504.11536](https://arxiv.org/abs/2504.11536) |
| RAGEN: Understanding Self-Evolution in LLM Agents via Multi-Turn Reinforcement Learning | Wang 等，2025，arXiv | 多轮 agent RL 的不稳定现象（Echo Trap）与稳定化 | [https://arxiv.org/abs/2504.20073](https://arxiv.org/abs/2504.20073) |
| Kimi K2: Open Agentic Intelligence | Kimi Team，2025，技术报告（arXiv） | 大规模 agent 数据合成 + 联合 RL | [https://arxiv.org/abs/2507.20534](https://arxiv.org/abs/2507.20534) |
| Agent Lightning: Train ANY AI Agents with Reinforcement Learning | Luo 等，2025，arXiv | 解耦 agent 执行与 RL 训练，统一数据接口 | [https://arxiv.org/abs/2508.03680](https://arxiv.org/abs/2508.03680) |

> **原文对照**
>
> 这一课由公开笔记站 coriander-algo-notes 的对应页面转写而来，本课公式已按原站排版还原成 TeX（个别是按渲染结果重建的），有疑问时以原站为准。要对照原式看这一页：[第 17 章 Agent 的强化学习训练](https://coriander-algo-notes.surge.sh/04-agent/ch17.html)。
