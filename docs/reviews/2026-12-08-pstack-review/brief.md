# 任务：只读评审 LifeOS 博客（Hugo + PaperMod）

你是资深内容策划 + 信息架构评审。**不要修改、新建或删除任何文件，除了在仓库根目录写一个 `REVIEW.md`**。先读文件再下结论，每条建议都要写到具体文件路径。

## 背景
- 作者 Ajing，大模型训练工程师，个人博客（「数字花园」），部署在 GitHub Pages，baseURL 带 `/lifeos-blog/` 前缀。
- 写作体例叫「夜谈体」：少年问、导师答，分三夜，每个公式后立刻拿真实数字「算给你看」。规范见 `docs/brand/yetan-style.md`。
- 四个书系：被讨厌的算法（algo）、自律夜谈（zilv）、读书夜谈（dushu）、财经夜谈（caijing）；六个主题方块 ai / growth / finance / eng / product / health（`content/topic/`）。
- 刚新增交互组件：先猜、可调/算出、全景、先画、夜末三问（`layouts/shortcodes/`、`assets/js/yetan.js`、`assets/css/extended/yetan.css`）。调研依据见 `docs/brand/interactive-research.md`。
- 红线：财经不荐股；不能让已发布文章的 URL 失效（要搬就加 aliases）；不引入重前端框架。

## 评审 A：文章内容
对象：`content/posts/caijing-01-loss-aversion/index.md`（财经夜谈 #01），兼看 `docs/brand/yetan-style.md` 体例本身。
请评估：
1. 开头钩子、三夜主线是否连成一条「因为…所以…但是…」的链，而不是三个并列知识点。
2. 交互是否服务于理解：每个先猜/可调/全景/先画放的位置对不对、有没有多余或缺失；不碰交互能不能看懂。
3. 事实与数字：核对文中所有算例（λ=2.25、α=0.88 → 251；回本公式；短视损失厌恶每天 −11,372 / 每年 +404 等）是否自洽，引用是否准确。
4. 可读性：术语首次出现是否解释、句子是否有 AI 腔、有没有说教。
5. 给出可直接替换的改写片段（原文 → 改后），最多 8 条，按价值排序。

## 评审 B：网站结构
读 `hugo.yaml`（菜单、params）、`content/` 下所有一级目录及其 `_index.md`、`layouts/index.html`、`layouts/topic/`、`layouts/series/`、`layouts/_default/`、`layouts/projects/`、`layouts/flows/`、`layouts/links/`、`content/posts/` 的文章列表及 front matter（topic/book/series/tags）。
请评估：
1. 信息架构：主题 / 文章 / 系列 / 书系 / tags / categories / explore / flows / guides / links / start / archives 这些入口是否重叠、哪些是孤岛（菜单进不去、没人链接）、哪些该合并或下线。
2. 读者路径：新访客从首页到「读懂一篇夜谈并继续读下一篇」要点几次；书系内上一夜/下一夜导航是否存在。
3. 导航与 URL：菜单项是否合理；分类体系（topic vs series vs book vs tags vs categories）是否该收敛为更少的维度。
4. 给出一个目标结构（菜单 + 目录树 + 每个入口的职责一句话），以及按 P0/P1/P2 排序的迁移步骤，每步写清改哪些文件、旧 URL 如何保留。

## 输出格式（写进 REVIEW.md，中文）
1. 一句话结论（A、B 各一句）
2. 评审 A：问题清单（P0/P1/P2，附文件:行号）+ 改写片段
3. 评审 B：现状地图（发现的入口及其状态）→ 问题 → 目标结构 → 迁移步骤
4. 你最没把握的 3 点
