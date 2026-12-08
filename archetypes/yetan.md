---
# 夜谈体长文模板，规范见 docs/brand/yetan-style.md
# 用法：hugo new --kind yetan posts/<slug>/index.md
title: "<书系名> #NN：<一个问题>"
date: {{ .Date }}
draft: true
topic: ai         # ai | growth | finance | eng | product | health
book: algo        # algo 被讨厌的算法 | zilv 自律夜谈 | dushu 读书夜谈 | caijing 财经夜谈
night: 1          # 书系序号，与标题 #NN 一致
status: writing   # writing | done | revising
description: ""   # 今晚聊什么 → 最后算出/落到什么，带一个关键数字
summary: ""       # 第一夜 … → 第二夜 … → 第三夜 …
tags: []
math: true
ShowToc: true
TocOpen: true
---

<!-- 开头：今晚的问题，一两句话 -->

## 第一夜：

{{< 问 >}}
{{< /问 >}}

{{< 答 >}}
{{< /答 >}}

{{< 算给你看 title="" result="" >}}
1.
{{< /算给你看 >}}

## 第二夜：

<!-- 结尾：一个算式或一个行动，然后写「下一夜」预告 -->
