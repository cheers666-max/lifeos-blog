---
title: "被讨厌的算法 #04：损失函数"
date: 2026-03-31
description: "模型怎么知道自己「错」了？损失函数是训练的指南针，是梯度下降的起点。三夜对话，从 MSE 讲到交叉熵，用信息论解释为什么 CE + Sigmoid 的梯度永远是 ŷ - y，再到 Label Smoothing、Focal Loss、KL 散度和 Perplexity。"
summary: "三夜对话：MSE 为什么不适合分类 → 交叉熵是信息论的馈赠 → Label Smoothing / Focal Loss / KL 散度 / PPL"
tags: ["损失函数", "交叉熵", "信息论", "Focal Loss", "KL 散度", "Perplexity"]
categories: ["技术"]
series: ["被讨厌的算法"]
series_order: 4
ShowToc: true
TocOpen: true
math: true
cover:
  image: "01.jpg"
  alt: "损失函数：在损失曲面上寻找最低点"
  caption: "损失函数给模型的输出打分，告诉它离正确答案还有多远"
topic: ai
book: algo
night: 4
status: done
---

反向传播告诉我们怎么算梯度，但梯度的起点是什么？是损失函数——它给模型的输出打分，告诉模型「你离正确答案还有多远」。选错损失函数，就像拿着错误的地图爬山——再努力也到不了目的地。

---

## 第一夜：MSE——最直觉的距离

**少年：** 最简单的损失函数是什么？

**导师：** 均方误差（MSE）：L = (1/n) Σ(ŷᵢ - yᵢ)²

直觉：预测值和真实值的差，平方后取平均。为什么要平方？

1. **正负误差不抵消**：+2 和 -2 的误差都是 4  
2. **大误差惩罚更重**：误差 2 的惩罚是误差 1 的 4 倍（平方关系）  
3. **处处可导**：梯度 ∂L/∂ŷ = 2(ŷ-y)/n，简单清晰

回归问题（预测房价、温度）用 MSE 就很合适。

**少年：** 那分类问题呢？比如预测一张图是猫还是狗？

**导师：** 分类问题用 MSE 就有问题了。

假设模型对「猫」的预测概率是 0.9，真实标签是 1（是猫）：  
MSE = (0.9-1)² = 0.01，梯度很小，几乎不更新。

但如果预测概率是 0.01（几乎确定不是猫）：  
MSE = (0.01-1)² = 0.98，梯度很大。

看起来还行？问题在 sigmoid 输出。当 ŷ≈0.9 时，sigmoid 已经很饱和，局部梯度 σ'(z) 接近 0。MSE 的梯度 × sigmoid 的梯度 = 几乎为零。

**MSE + Sigmoid = 双重梯度消失。** 模型已经很确定但还差一点的时候，学不动了。

这就需要交叉熵。

> 🔑 MSE 适合回归，不适合分类。原因不是 MSE 本身有问题，而是 MSE + Sigmoid 的组合导致梯度消失——模型在「几乎正确」的时候反而学不动。

---

## 第二夜：交叉熵——信息论的馈赠

**少年：** 交叉熵为什么更适合分类？

**导师：** 先从信息论说起。

**信息量：** 一件事越不可能发生，发生时传递的信息量越大。  
I(x) = -log(p(x))

p=1（确定会发生）→ I=0（没有新信息）  
p=0.01（极不可能）→ I=6.6（信息量巨大）

**熵：** 一个分布的平均信息量。H(p) = -Σ p(x) log(p(x))

**交叉熵：** 用分布 q 来编码分布 p 的平均信息量。  
H(p,q) = -Σ p(x) log(q(x))

在分类中：  

- p 是真实分布（one-hot：正确类 = 1，其他 = 0）

- q 是模型预测的概率分布

对于二分类：L = -[y·log(ŷ) + (1-y)·log(1-ŷ)]

**少年：** 具体算一下？和 MSE 有什么区别？

**导师：** 对比同样的例子——真实标签 y=1（是猫）：

当 ŷ=0.9 时：  

- MSE = (0.9-1)² = 0.01

- CE = -log(0.9) = 0.105

当 ŷ=0.01 时：  

- MSE = (0.01-1)² = 0.98

- CE = -log(0.01) = 4.605

区别明显：CE 对「非常错」的情况惩罚更重（4.605 vs 0.98）。

更关键的是梯度：  
CE + Sigmoid 的梯度 = ŷ - y

就是这么简单！不管 sigmoid 是否饱和，梯度永远是 ŷ-y。**没有梯度消失。**

这不是巧合——这是交叉熵和 sigmoid 在数学上的完美配合。log 正好抵消了 sigmoid 的指数。

**少年：** 那多分类呢？

**导师：** 多分类用 Softmax + Categorical Cross-Entropy：

Softmax: q_i = e^(z_i) / Σ e^(z_j)（把 logits 转成概率分布）  
CE = -Σ y_i · log(q_i)

因为 y 是 one-hot，只有正确类 y_k=1，其他都是 0：  
CE = -log(q_k)

也就是只看模型给正确答案的概率有多高。概率越接近 1，loss 越接近 0。

**语言模型的 Next Token Prediction 就是这个。** 每个位置都做一次 Softmax 分类（词表大小可能 30000+），取正确下一个 token 的交叉熵。

> 🔑 交叉熵 + Sigmoid/Softmax 的梯度 = ŷ - y，永远不会消失。这不是偶然——是 log 和 exp 的数学对消。语言模型的训练本质就是在最小化 Next Token 的交叉熵。

---

## 第三夜：进阶损失函数——解决更难的问题

**少年：** 交叉熵解决了梯度消失，但所有场景都够用吗？

**导师：** 几个重要的变体：

**1. Label Smoothing**  
标准 one-hot：[0, 0, 1, 0]（100% 确定是第 3 类）  
Label Smoothing (ε=0.1)：[0.033, 0.033, 0.9, 0.033]

为什么？One-hot 要求模型 100% 确定，但现实中标注可能有错。Label Smoothing 让模型不要太自信，提高泛化能力。GPT 和大部分 LLM 都用。

**2. Focal Loss**  
FL = -α(1-ŷ)^γ · log(ŷ)

当 ŷ 接近 1 时，(1-ŷ)^γ 接近 0 → 简单样本的 loss 被压低  
当 ŷ 接近 0 时，(1-ŷ)^γ 接近 1 → 困难样本的 loss 不变

解决类别不平衡——10000 个背景 vs 10 个目标，不加权的话模型只会学「都预测背景」。

**3. KL 散度**  
KL(p||q) = Σ p(x) log(p(x)/q(x)) = H(p,q) - H(p)

交叉熵 = KL 散度 + 常数（p 的熵）。因为 H(p) 是常数（标签固定），所以最小化交叉熵 = 最小化 KL 散度。

KL 散度在 RLHF 和蒸馏中很重要——约束新模型不能偏离参考模型太远。

**少年：** 那 Perplexity 和 Loss 是什么关系？经常看到论文里报 PPL。

**导师：** PPL = e^(CrossEntropyLoss) = 2^(H)

直觉：PPL 是模型在每个位置的「有效选择数」。

- PPL=1：完美预测，每个位置只有 1 个可能的 token

- PPL=100：模型觉得有 100 个 token 差不多可能

- PPL=30000：完全随机（等于词表大小）

为什么用 PPL 而不直接报 Loss？因为 PPL 更直观——「模型在 100 个选项中做选择」比「loss 是 4.6」更好理解。

> 🔑 Perplexity = e^Loss。PPL 越低，模型越好。PPL=1 是完美预测。语言模型论文报 PPL 而非 Loss，因为更直观。

---

## 📚 推荐资料

**必读论文**  

- Lin et al. (2017). "Focal Loss for Dense Object Detection" — Focal Loss 原始论文 ⭐⭐⭐⭐

- Szegedy et al. (2016). "Rethinking the Inception Architecture" — Label Smoothing 首次大规模使用 ⭐⭐⭐⭐

**推荐书籍**  

- Ian Goodfellow,《Deep Learning》第 3.13 节 — 信息论基础（熵/交叉熵/KL散度）

- Christopher Bishop,《Pattern Recognition and Machine Learning》第 1.6 节 — 信息论与机器学习的关系

**优质视频/博客**  

- StatQuest: "Cross Entropy, Clearly Explained" — 最直白的交叉熵讲解

- 3Blue1Brown: "Information Theory" 系列（如有）

- Lilian Weng: "From Autoencoder to Beta-VAE" — KL 散度在变分推断中的应用

**代码实验**  

- 用 PyTorch 自己实现 MSE 和 CrossEntropy，对比梯度大小

- torch.nn.CrossEntropyLoss 源码阅读——理解 LogSoftmax + NLLLoss 的组合
