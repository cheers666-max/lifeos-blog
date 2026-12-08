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

{{< 旁白 >}}{{< /旁白 >}}

{{< 答 >}}
{{< /答 >}}

<!-- 少年先说一个错的直觉，导师再拆 -->
{{< 问 >}}
{{< /问 >}}

{{< 先猜 min="" max="" step="1" answer="" unit="" >}}
{{< /先猜 >}}

{{< 算给你看 title="" result="" >}}
1.
{{< /算给你看 >}}

<!-- 想让读者换参数：front matter 加 calc，正文用 可调 / 算出，再用 全景 把所有取值画成一张图（见体例「全景」） -->

## 第二夜：

<!-- 结尾：一个算式或一个行动 -->

{{< 夜末三问 >}}
{{< 自测 q="一、" >}}{{< /自测 >}}
{{< 自测 q="二、" >}}{{< /自测 >}}
{{< 自测 q="三、" >}}{{< /自测 >}}
{{< /夜末三问 >}}

**下一夜**：
