---
title: "被讨厌的算法 #03：激活函数进化史"
date: 2026-04-27
description: "从 Sigmoid → Tanh → ReLU → GELU → SwiGLU，每一代激活函数都不是换个曲线玩玩，而是在回答同一个问题：深层网络怎样既表达复杂世界，又让梯度活着回来？五夜对话，从「没有非线性，再深也是一条线」讲到现代 LLM 的门控 FFN。"
summary: "五夜对话：线性网络会坍缩成一层 → Sigmoid/Tanh 饱和杀死梯度 → ReLU 用硬切换来可训练性 → GELU/Swish 转向软门控 → SwiGLU 把激活升级成可学习结构"
tags: ["激活函数", "ReLU", "GELU", "SwiGLU", "梯度消失", "Transformer"]
categories: ["技术"]
series: ["被讨厌的算法"]
series_order: 3
ShowToc: true
TocOpen: true
math: true
topic: ai
book: algo
night: 3
status: done
---

## 研究生资料速记

- **Sigmoid / Logistic**：来自生物神经元“发放率”的直觉，也用于早期多层感知机；输出在 0 到 1，适合概率，但两端饱和导致梯度消失。
- **Tanh**：把输出中心移到 0，训练通常比 Sigmoid 顺一点，但仍然饱和，深层网络里梯度依旧会变弱。
- **ReLU**：2011 年 Glorot、Bordes、Bengio 系统展示 rectifier 的稀疏表示优势；2012 年 AlexNet 用 ReLU 成为深度学习复兴的标志之一。
- **ReLU 家族**：Leaky ReLU、PReLU、ELU 等试图修补 “dying ReLU”、负半轴信息丢失、均值偏移等问题。
- **GELU / Swish**：从“硬门”转向“软门”。GELU 是 $x\Phi(x)$，被 BERT 等 Transformer 广泛采用；Swish 是 $x\cdot\sigma(\beta x)$，来自自动搜索激活函数。
- **GLU / SwiGLU**：激活函数从“单点曲线”变成“门控模块”。Shazeer 的《GLU Variants Improve Transformer》推动了 SwiGLU 在现代 LLM FFN 中的流行。

---

## 第一夜：没有激活函数的世界——再深也是一条线

> **引言：** 上一篇我们手算了反向传播，知道神经网络靠梯度一点点修正参数。但还有一个更基础的问题：为什么每个神经元加权求和后，还要过一个奇怪的函数？如果只是把很多线性层叠起来，会不会自然变强？

这一夜我们要先把一个反直觉事实钉死：**没有非线性，神经网络再深也只是一个线性模型。** 激活函数不是装饰品，它是深度网络拥有“弯曲能力”的来源。

**少年：** 我有个朴素疑问：神经网络不是已经有很多层、很多权重了吗？为什么还非要加激活函数？把线性层堆深一点不行吗？

**导师：** 不行，而且不是“不够好”，是**本质上不会变强**。

想象你在折纸。每一层线性变换就像把纸平移、旋转、拉伸、压扁。你做多少次，最后仍然是一张平纸；它不会突然折出一个纸鹤。激活函数就像那一下“折叠”——它让空间出现弯曲、切割和组合。

数学上也很干净。两层线性变换：

$$
h = W_1x + b_1
$$

$$
y = W_2h + b_2 = W_2(W_1x+b_1)+b_2
$$

整理一下：

$$
y = (W_2W_1)x + (W_2b_1+b_2)
$$

这仍然是一个线性变换加偏置。你堆 2 层、20 层、200 层，只要中间没有非线性，最后都能合并成一个大矩阵。

**少年：** 所以深度本身不是魔法？没有激活函数，深度会被“压缩”掉？

**导师：** 对。深度的价值不是层数这个数字，而是“线性变换 + 非线性折叠”反复交替。

用地图类比：线性层像换坐标系，把城市地图旋转、缩放；激活函数像修一堵墙，把某些区域截断、保留、压缩。多次之后，模型才可以把复杂边界拼出来。

比如 XOR。上一章我们说一个感知机画一条线，分不开 XOR 的四个点。但如果你允许第一层用非线性把空间切一下，第二层就能把它重新组合。激活函数就是让“分不开”变成“先切开，再重组”。

**少年：** 那是不是任何非线性都行？我随便放一个平方函数、绝对值函数、阶跃函数也可以？

**导师：** 原理上，非线性是必要条件，但工程上还要满足更多条件。

第一，它要让模型表达复杂函数；第二，它要让梯度好算、好传；第三，它不能太贵，因为大模型每次前向都要调用亿万次激活；第四，它最好不会让数值范围爆炸或全部挤成一团。

这就是激活函数进化史的主线：最早大家追求“像神经元”，后来追求“梯度能回来”，再后来追求“算得快、训得稳”，到了 Transformer 和 LLM 时代，又追求“门控选择信息”。

**少年：** 你说“梯度能回来”，这和上一章反向传播有关吧？激活函数会影响梯度？

**导师：** 影响巨大。反向传播里，每层都会乘上激活函数的导数。

$$
0.25^{10} \approx 0.00000095
$$

如果激活函数的导数经常很小，梯度从输出层往前传时就像过一串漏水阀门，越传越没。深层网络最怕这个：前面的层几乎收不到学习信号。

手算一个极端例子：假设每层激活导数平均是 0.25，传过 10 层：

这意味着最后的错误传到第一层时，几乎只剩百万分之一。模型不是不想学，是“听不见老师的批评”。

**少年：** 原来激活函数同时决定两个东西：前向时能不能表达复杂形状，反向时梯度能不能活着回来。

**导师：** 正是。

🔑 **关键洞察：激活函数是深度网络的“非线性折痕”。没有它，多层线性网络会坍缩成一层；选错它，反向传播的梯度会在深处消失。**

这一夜我们把必要性说清楚了。下一夜进入第一代主角：Sigmoid 和 Tanh。它们很优雅，也曾经统治神经网络；但它们的优雅，后来成了深层网络的枷锁。

---

## 第二夜：Sigmoid 与 Tanh——优雅曲线为什么拖垮深层网络

> **引言：** 早期神经网络很迷恋 Sigmoid。它平滑、可导、输出像概率，还像生物神经元从“不发火”到“发火”的过程。Tanh 后来又把输出中心移到 0，看起来更合理。

但深度学习真正变深后，这两条优雅曲线暴露了同一个致命问题：**饱和区的导数太小。** 这一夜我们从手算开始，看见梯度是怎么被它们一点点“温柔杀死”的。

**少年：** Sigmoid 我很熟：$\sigma(x)=\frac{1}{1+e^{-x}}$。它输出 0 到 1，不是很适合表示“激活概率”吗？为什么后来被嫌弃？

**导师：** 你说的是它的优点。Sigmoid 的确很自然：输入很负，输出接近 0；输入很正，输出接近 1；中间平滑过渡。

这像一个老式调光开关：旋钮从左到右，灯从暗到亮。对于“是否激活”的直觉，它非常漂亮。早期研究者喜欢它，不是没有道理。

但训练深层网络时，我们不只关心输出，还关心导数。Sigmoid 的导数是：

$$
\sigma'(x)=\sigma(x)(1-\sigma(x))
$$

最大值出现在 $x=0$，此时 $\sigma(0)=0.5$，导数最大也只有 0.25。

**少年：** 最大才 0.25？那上一夜那个 $0.25^{10}$ 就不是夸张，是 Sigmoid 真的会这样？

**导师：** 对，而且实际情况可能更糟。

当 $x=5$，$\sigma(5)\approx0.993$，导数约 $0.993\times0.007\approx0.00695$。当 $x=-5$，也差不多。也就是说，只要神经元输入稍微大一点或小一点，它就进入“饱和区”，梯度几乎归零。

我们手算 5 层，每层导数按 0.1 估算：

$$
0.1^5 = 0.00001
$$

再乘上权重矩阵里的缩放，前几层基本听不到信号。这就是梯度消失的经典来源之一。

**少年：** 那 Tanh 呢？$\tanh(x)$ 输出 -1 到 1，中心在 0，听起来比 Sigmoid 更平衡。

**导师：** Tanh 的确改进了一个大问题：**零中心化**。

Sigmoid 输出永远是正数，下一层收到的激活均值偏正，优化时容易出现“所有权重往同一方向扭”的低效路径。Tanh 输出有正有负，均值更接近 0，通常训练会顺一些。

但 Tanh 没解决饱和。它的导数是：

$$
\frac{d}{dx}\tanh(x)=1-\tanh^2(x)
$$

在 $x=0$ 时导数最大是 1，这比 Sigmoid 好；可一旦 $|x|$ 大，$\tanh(x)$ 接近 ±1，导数又接近 0。它只是把问题推迟了，不是消灭了。

**少年：** 所以 Sigmoid 的问题有两个：不零中心 + 梯度小；Tanh 解决前者，但后者还在。

**导师：** 很准确。

还有一个现实问题：Sigmoid 和 Tanh 都要算指数函数，早期硬件上成本不低。今天这点没那么致命，但在大规模模型里，简单函数仍然更受欢迎。

更深层的历史背景是：80、90 年代的神经网络不够深，Sigmoid/Tanh 还能撑住；一旦大家想训练更多层，它们就开始卡脖子。于是激活函数的评价标准从“像不像神经元”转成了“能不能训练深网络”。

**少年：** 那有没有办法救它们？比如初始化小一点，让输入都待在中间非饱和区？

**导师：** 有，这就是 Xavier/Glorot 初始化、BatchNorm/LayerNorm 等技术试图做的事：把每层的输入分布控制在合适范围内。

但这像开车时一直努力让车轮不要陷进泥里。更直接的办法是：换一种路面——找一个在正半轴导数不会变小的激活函数。

这就引出了 ReLU：

$$
\text{ReLU}(x)=\max(0,x)
$$

它粗糙、不可导于 0、甚至负数全砍掉。可它有一个深层训练最爱的特性：正半轴导数恒为 1。

**少年：** 这听起来像从优雅钢琴换成了斧头。

**导师：** 哈，ReLU 确实像斧头。但深度学习史上很多革命不是因为更优雅，而是因为更好训。

🔑 **关键洞察：Sigmoid/Tanh 的核心失败不是“非线性不够”，而是饱和区导数太小。深层网络里，激活函数的导数会层层相乘；一条优雅曲线，可能在反向传播中变成梯度的消音器。**

---

下一夜我们看这把“斧头”如何劈开深度学习复兴之门，也看它留下了哪些伤口。

## 第三夜：ReLU——简单到不像话的革命

> **引言：** ReLU 的公式粗暴得像一句玩笑：负数归零，正数原样通过。它不平滑，0 点不可导，还会杀死神经元。可就是这样一个函数，成为深度学习复兴的关键工具之一。

这一夜我们要回答：为什么一个看似“数学不优雅”的函数，反而比 Sigmoid/Tanh 更适合训练深层网络？

**少年：** ReLU 就是 $\max(0,x)$？这也太简单了吧。它真的比 Sigmoid 更强吗？

**导师：** 它的强不在“形状复杂”，而在“训练友好”。

ReLU 的导数非常直接：

$$
\text{ReLU}'(x)=\begin{cases}0, & x<0\\1, & x>0\end{cases}
$$

正半轴导数是 1。梯度从后往前传，只要神经元在正半轴打开，就不会被激活函数缩小。这一点对深层网络太重要了。

类比一下：Sigmoid 像一扇越来越窄的旋转门，人多时会卡住；ReLU 像单向闸门，打开时就是一条直通道。它粗糙，但通行效率高。

**少年：** 那负数全变成 0，不会损失信息吗？

**导师：** 会，但这也带来一个副作用中的好处：**稀疏激活**。

如果一层有 1000 个神经元，经过 ReLU 后可能只有一部分是非零的。模型不是所有神经元都同时说话，而是按输入选择一小群神经元响应。这让表示更稀疏，也更像“特征检测器”：看见边缘的神经元亮，看见纹理的神经元亮，看不见就沉默。

Glorot、Bordes、Bengio 2011 年的《Deep Sparse Rectifier Neural Networks》就强调了 rectifier 带来的稀疏表示。2012 年 AlexNet 在 ImageNet 上大放异彩，也让 ReLU 成为深度学习标准组件。

**少年：** 你说 ReLU 解决梯度消失，但它不是负半轴导数为 0 吗？那负数区域的神经元不也学不动？

**导师：** 这就是 ReLU 的阴影：**dying ReLU**。

如果一个神经元的输入长期为负，它输出一直是 0，导数也一直是 0。反向传播不会更新让它“复活”的方向。它就像一个被关掉的灯泡，再也不参与训练。

手算一下：某个神经元预激活 $z=-2$，ReLU 输出 $a=0$。假设后面传来的梯度 $\frac{\partial L}{\partial a}=3$，那么

$$
\frac{\partial L}{\partial z}=\frac{\partial L}{\partial a}\cdot\text{ReLU}'(z)=3\times0=0
$$

这条路断了。

**少年：** 那为什么大家还用它？听起来也挺危险。

**导师：** 因为在大量任务上，它的收益大过风险。

第一，它计算极快，没有指数；第二，它正半轴不饱和，深层训练更稳；第三，稀疏性常常有助于泛化；第四，工程上可以用合适初始化、较小学习率、归一化层降低死亡概率。

但研究者当然没有停在这里。Leaky ReLU 给负半轴留一条小斜坡：

$$
\text{LeakyReLU}(x)=\max(0.01x,x)
$$

这样 $x<0$ 时导数不是 0，而是 0.01。PReLU 更进一步，把这个斜率变成可学习参数。ELU 则让负半轴平滑地靠近 -1，试图把输出均值拉回 0。

**少年：** 这些 ReLU 变体是不是都在修补同一个问题：负半轴太绝情？

**导师：** 对。可以这么总结：ReLU 革命性地解决了“正半轴梯度不缩小”，但付出的代价是“负半轴信息和梯度断掉”。后续变体就是在保留 ReLU 训练优势的同时，给负半轴一点生机。

我们做个小表：

| 函数 | 负半轴 | 正半轴 | 想解决的问题 |  
|---|---|---|---|  
| ReLU | 0 | x | 梯度消失、计算速度 |  
| Leaky ReLU | 0.01x | x | dying ReLU |  
| PReLU | ax，a 可学习 | x | 让模型自己学负斜率 |  
| ELU | $\alpha(e^x-1)$ | x | 负值饱和、均值更接近 0 |

**少年：** 我有点理解了。ReLU 不是完美函数，而是时代选择：它让深层网络终于能训起来。

**导师：** 正是。

🔑 **关键洞察：ReLU 的革命不在于更像生物神经元，而在于工程上让梯度在正半轴不再被连续压缩。它用“粗糙的硬切”换来了深层网络可训练性，但也留下了 dying ReLU 和负半轴信息丢失。**

下一夜，激活函数开始从“硬切”走向“软门”：GELU 与 Swish 会让输入不是被简单砍掉，而是被概率性、连续地筛选。

---

## 第四夜：GELU 与 Swish——从硬闸门到软门控

> **引言：** ReLU 像一把硬闸刀：负数不要，正数通过。可是现实世界的信息并不总是这么黑白分明。一个略微为负的特征，也许不是垃圾，只是“不太确定”。

GELU 与 Swish 的出现，代表激活函数审美的变化：从“阈值裁剪”转向“连续加权”。这与 Transformer 时代的统计建模气质非常契合。

**少年：** ReLU 已经很好用了，为什么 Transformer 里常看到 GELU？它到底比 ReLU 高级在哪里？

**导师：** GELU 的公式是：

$$
\text{GELU}(x)=x\Phi(x)
$$

其中 $\Phi(x)$ 是标准正态分布的累积分布函数。直觉上，它不是问“x 是否大于 0”，而是问“在高斯噪声视角下，x 有多大概率应该被保留”。

ReLU 是硬门：$x>0$ 就 100% 通过，$x<0$ 就 0% 通过。GELU 是软门：很大的正数几乎通过，小的正数部分通过，略微负的数也可能留下少量影响。

类比：ReLU 像保安只看身份证上年龄是否超过 18；GELU 像评委综合判断成熟度，给一个连续分数。

**少年：** 能手算一下吗？不然 $x\Phi(x)$ 有点抽象。

**导师：** 可以。

标准正态 CDF 的几个近似值：

- $\Phi(2)\approx0.977$
- $\Phi(1)\approx0.841$
- $\Phi(0)=0.5$
- $\Phi(-1)\approx0.159$

所以：

| x | ReLU(x) | GELU(x)=xΦ(x) |  
|---|---:|---:|  
| 2 | 2 | 1.954 |  
| 1 | 1 | 0.841 |  
| 0 | 0 | 0 |  
| -1 | 0 | -0.159 |

看见区别了吗？GELU 不会像 ReLU 那样对负数“一刀切”。它允许轻微负信号以较小权重存在。

**少年：** 那 Swish 呢？我听说它是 Google 用搜索发现的？

**导师：** 对。Swish 来自 Ramachandran、Zoph、Le 2017 年的《Searching for Activation Functions》。公式是：

$$
\text{Swish}(x)=x\cdot\sigma(\beta x)
$$

当 $\beta=1$ 时，就是 $x\sigma(x)$。它和 GELU 很像：都是“输入 x 乘上一个 0 到 1 的软门”。区别是 GELU 的门是高斯 CDF，Swish 的门是 Sigmoid。

手算 $\beta=1$：

- $x=2$，$\sigma(2)\approx0.881$，Swish≈1.762
- $x=1$，$\sigma(1)\approx0.731$，Swish≈0.731
- $x=-1$，$\sigma(-1)\approx0.269$，Swish≈-0.269

它也让负数保留一点点，而不是直接归零。

**少年：** 但保留负数一定好吗？会不会引入噪声？

**导师：** 不一定总好。这是激活函数最容易被误解的地方：没有一个函数在所有任务、所有架构、所有规模上绝对胜出。

GELU 在 BERT、GPT 系列早期 Transformer 里很常见，部分原因是它与大规模预训练中的连续统计特征很搭；Swish 在一些视觉模型、自动搜索结果中表现不错；但 ReLU 仍然在大量 CNN 和工程系统里很强，因为便宜、稳定、够用。

选择激活函数不是选“最高级”，而是选“在这个架构和硬件预算下最划算”。大模型里哪怕一点点性能提升，如果乘上万亿 token，也可能值得。

**少年：** 所以 GELU/Swish 的本质是从“符号阈值”走向“概率门控”？

**导师：** 很漂亮的总结。

GELU 的论文标题里有一个重要直觉：它把非线性和随机正则化联系起来。你可以把它想成：不是确定地保留或丢弃某个神经元，而是按照输入大小给保留概率。这个视角和 Dropout 的随机性有点亲缘关系，只不过 GELU 是确定可导的期望形式。

🔑 **关键洞察：GELU/Swish 不再把激活看成“过阈值就开”的硬决策，而是把输入乘上连续门控权重。它们保留 ReLU 的非线性筛选直觉，同时减少硬切带来的信息损失。**

下一夜我们进入现代 LLM 的秘密武器：SwiGLU。它不只是一个点对点曲线，而是把激活函数升级成了“门控结构”。

---

## 第五夜：SwiGLU——LLM 里的门控秘密

> **引言：** 如果说 ReLU/GELU 是“每个数自己决定怎么变”，那么 GLU/SwiGLU 就更进一步：让一条分支产生内容，另一条分支产生门，二者相乘。激活函数从“曲线”升级成了“结构”。

现代大模型里，Transformer 的 FFN 层不只是扩大维度再缩回来，它也是信息筛选器。SwiGLU 正是在这个位置，把“该让哪些特征通过”变成了可学习的门控机制。

**少年：** SwiGLU 听起来像 Swish + GLU。它和普通 GELU FFN 有什么区别？

**导师：** 先看普通 Transformer FFN，简化写法通常是：

$$
\text{FFN}(x)=W_2\,\phi(W_1x)
$$

这里 $\phi$ 可以是 ReLU 或 GELU。流程是：升维 → 激活 → 降维。

SwiGLU 则像这样：

$$
\text{SwiGLU}(x)=\text{Swish}(xW_g)\otimes(xW_v)
$$

再接一个输出投影：

$$
\text{FFN}(x)=W_o\left(\text{Swish}(xW_g)\otimes xW_v\right)
$$

其中 $\otimes$ 是逐元素相乘。你可以把 $xW_v$ 看成“内容分支”，$\text{Swish}(xW_g)$ 看成“门控分支”。

**少年：** 为什么要两条分支？一个 GELU 不也能筛选信息吗？

**导师：** GELU 是“自己给自己打分”：每个值根据自己的大小决定通过多少。

SwiGLU 是“另一个投影来决定你能不能过”：门控分支可以学习更复杂的条件。比如内容分支里某个特征是“语法关系”，门控分支可以根据上下文决定这个特征此刻该不该放大。

类比：GELU 像每个员工根据自己的状态决定要不要发言；SwiGLU 像会议里有一个主持人分支，专门决定哪些发言此刻重要。

**少年：** 手算一个最小例子吧。逐元素相乘我懂，但门控效果想更具体一点。

**导师：** 假设某个 token 经过两条投影后得到：

内容分支：

$$
v=[2, -1, 0.5]
$$

门控预激活：

$$
g=[1, -2, 0]
$$

Swish 门：

$$
\text{Swish}(g)=g\cdot\sigma(g)
$$

近似算：

- $1\cdot\sigma(1)=1\times0.731=0.731$
- $-2\cdot\sigma(-2)=-2\times0.119=-0.238$
- $0\cdot\sigma(0)=0$

逐元素乘内容：

$$
[2,-1,0.5]\otimes[0.731,-0.238,0]=[1.462,0.238,0]
$$

第三个内容特征被完全关掉，第一维被保留并缩放，第二维因为负门和负内容相乘变正。这比单纯 ReLU/GELU 多了“交互选择”的能力。

**少年：** 这是不是也意味着参数更多、计算更贵？

**导师：** 是的，所以工程里会调整 FFN 的隐藏维度来保持参数量接近。

普通 Transformer FFN 常见是 $d_{ff}=4d_{model}$。使用 SwiGLU 时，因为有两条输入投影，很多实现会把中间维度调成约 $\frac{2}{3}\times4d$，也就是 $\frac{8}{3}d$ 左右，以便参数量和计算量不要膨胀太多。

这就是大模型工程的典型权衡：更强的结构，但用维度缩放把成本拉回可接受范围。PaLM、LLaMA 等模型采用 SwiGLU/GLU 变体，说明这个权衡在大规模语言建模中很划算。

**少年：** 那激活函数一路进化，最后是不是变成了“门控”这件事？

**导师：** 至少在 Transformer FFN 里，趋势很明显：从单个数的非线性，到上下文相关的可学习门控。

我们回看这条线：

- Sigmoid：像神经元发火概率，但会饱和。
- Tanh：零中心更好，但还是饱和。
- ReLU：硬切，正半轴梯度畅通，深层网络复兴。
- GELU/Swish：软门控，减少硬切损失。
- SwiGLU：双分支门控，让“保留什么信息”由网络学出来。

**少年：** 我现在觉得激活函数不是小配件了。它像网络的“性格”：保守、果断、柔和、会选择。

**导师：** 这个比喻很好。

🔑 **关键洞察：SwiGLU 把激活函数从“固定曲线”推进到“可学习门控结构”。现代 LLM 不只是靠注意力建模 token 关系，也靠 FFN 内部的门控机制筛选和变换特征。**

---

## 全景回顾：每一代到底解决了什么问题？

| 时代 | 代表函数 | 核心公式 | 解决的问题 | 新问题 |  
|---|---|---|---|---|  
| 生物直觉时代 | Sigmoid | $1/(1+e^{-x})$ | 输出像概率，平滑可导 | 非零中心、饱和、梯度消失 |  
| 早期改进 | Tanh | $\tanh(x)$ | 零中心，训练更顺 | 仍然饱和 |  
| 深度学习复兴 | ReLU | $\max(0,x)$ | 正半轴梯度不缩小，计算快，稀疏 | dying ReLU、负半轴丢失 |  
| 修补 ReLU | Leaky/PReLU/ELU | 负半轴留斜率或平滑 | 缓解死亡、改善均值 | 收益依任务而变 |  
| Transformer 常用 | GELU | $x\Phi(x)$ | 软门控、连续加权 | 比 ReLU 更贵 |  
| 搜索发现 | Swish | $x\sigma(\beta x)$ | 自门控、非单调柔滑 | 并非所有场景稳定胜出 |  
| LLM FFN | SwiGLU | $\text{Swish}(xW_g)\otimes xW_v$ | 双分支可学习门控 | 参数/计算需重新配平 |

## 最小代码验证

```python
import torch
import torch.nn.functional as F

x = torch.tensor([-2., -1., 0., 1., 2.])

sigmoid = torch.sigmoid(x)
tanh = torch.tanh(x)
relu = F.relu(x)
gelu = F.gelu(x)
swish = x * torch.sigmoid(x)

print('x      ', x)
print('sigmoid', sigmoid)
print('tanh   ', tanh)
print('relu   ', relu)
print('gelu   ', gelu)
print('swish  ', swish)
```

你会看到：Sigmoid 把所有值压进 0~1；Tanh 压进 -1~1；ReLU 直接砍掉负数；GELU/Swish 则让负数保留一点柔和影响。

## 选择建议

- **传统 MLP/CNN 快速基线**：先试 ReLU，简单、便宜、稳定。
- **担心 dying ReLU**：试 Leaky ReLU / PReLU / ELU。
- **Transformer Encoder/Decoder 常规配置**：GELU 是稳妥默认项。
- **现代 LLM FFN**：优先理解 SwiGLU / GEGLU 这类门控 FFN。
- **不要迷信单个函数**：激活函数要和初始化、归一化、学习率、模型宽深、硬件成本一起看。

---

## 📚 推荐资料

### 必读论文

- [Deep Sparse Rectifier Neural Networks](https://proceedings.mlr.press/v15/glorot11a.html) (Glorot, Bordes, Bengio, 2011) — ReLU/Rectifier 稀疏表示的重要论文。⭐⭐⭐⭐⭐
- [ImageNet Classification with Deep Convolutional Neural Networks](https://proceedings.neurips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html) (Krizhevsky, Sutskever, Hinton, 2012) — AlexNet，让 ReLU 进入深度学习主流视野。⭐⭐⭐⭐⭐
- [Delving Deep into Rectifiers](https://arxiv.org/abs/1502.01852) (He et al., 2015) — PReLU 与 He 初始化，理解 ReLU 家族绕不开。⭐⭐⭐⭐
- [Fast and Accurate Deep Network Learning by Exponential Linear Units](https://arxiv.org/abs/1511.07289) (Clevert, Unterthiner, Hochreiter, 2015) — ELU 的代表论文。⭐⭐⭐
- [Gaussian Error Linear Units (GELUs)](https://arxiv.org/abs/1606.08415) (Hendrycks, Gimpel, 2016) — GELU 原始论文，BERT 等模型的重要激活函数。⭐⭐⭐⭐⭐
- [Searching for Activation Functions](https://arxiv.org/abs/1710.05941) (Ramachandran, Zoph, Le, 2017) — Swish 的来源，展示自动搜索激活函数。⭐⭐⭐⭐
- [GLU Variants Improve Transformer](https://arxiv.org/abs/2002.05202) (Shazeer, 2020) — SwiGLU/GEGLU 进入 Transformer FFN 的关键论文。⭐⭐⭐⭐⭐
- [Activation Functions in Deep Learning: A Comprehensive Survey and Benchmark](https://arxiv.org/abs/2109.14545) (Dubey et al., 2021) — 激活函数综述，适合查全景。⭐⭐⭐

### 推荐书籍/教材

- Ian Goodfellow, Yoshua Bengio, Aaron Courville, [Deep Learning](https://www.deeplearningbook.org/) — 第 6 章前馈网络与激活函数基础。
- Michael Nielsen, [Neural Networks and Deep Learning](http://neuralnetworksanddeeplearning.com/) — 用直觉和手算理解 Sigmoid、反向传播、梯度消失。
- Dive into Deep Learning, [Multilayer Perceptrons](https://d2l.ai/chapter_multilayer-perceptrons/index.html) — 适合配合代码看 ReLU/GELU 实现。

### 优质视频/博客

- [3Blue1Brown: Neural Networks](https://www.3blue1brown.com/topics/neural-networks) — 最适合理解神经元、激活与反向传播直觉。
- [Hugging Face Paper: GELU](https://huggingface.co/papers/1606.08415) — 快速查 GELU 论文信息。
- [Hugging Face Paper: GLU Variants Improve Transformer](https://huggingface.co/papers/2002.05202) — 快速查 SwiGLU/GEGLU 论文信息。

### 代码实现

- PyTorch Activations: [torch.nn activation layers](https://pytorch.org/docs/stable/nn.html#non-linear-activations-weighted-sum-nonlinearity) — 查看 ReLU、GELU、SiLU/Swish 等官方实现。
- nanoGPT: [karpathy/nanoGPT](https://github.com/karpathy/nanoGPT) — 看 Transformer FFN 里 GELU 的简洁实现。
- LLaMA-style SwiGLU: [Meta Llama GitHub](https://github.com/meta-llama/llama) — 现代 LLM 使用门控 FFN 的参考。

---

## 下一篇预告

下一篇是 **#04 损失函数**：模型怎么知道自己错了？我们会从 MSE 到 CrossEntropy，再到 Focal Loss，看「错误」是如何被设计成可优化信号的。
