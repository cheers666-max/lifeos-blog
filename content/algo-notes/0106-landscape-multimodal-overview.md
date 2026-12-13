---
title: "多模态全景：一张地图、最新动态与阅读路线（2026-10）"
date: "2026-12-13"
draft: false
description: "这一页不重讲基础（理解见第1–2章，生成见第3–11章，具身见第12–16章），只做：地图 + 指路、2026 年 …"
summary: "这一页不重讲基础（理解见第1–2章，生成见第3–11章，具身见第12–16章），只做：地图 + 指路、2026 年 …"
tags: ["全景导读"]
series: ["算法与 AI 系统笔记"]
series_order: 106
weight: 106
math: true
ShowToc: true
TocOpen: false
---

图片、声音、视频、三维模型、机器人，多模态这一部分有二十来章，代表作的名字多到记不住。这一课要解决的问题是：这些方向怎么排成一条线、最近三个月出了什么、手头只有一台 Mac 能跑什么。这一课是一场深夜长谈的开场：少年刚上大学，导师把多模态的整张地图摊开陪他认路。这一页是资料性质的导览，所以两个人只在每一块前面聊几句，表格和清单原样摆着。

> **提示**
>
> 这一页**不重讲基础**（理解见第1–2章，生成见第3–11章，具身见第12–16章），只做：地图 + 指路、2026 年 8–10 月最新动态、阅读路线、与 Agent 的交叉。标「二手」的来自聚合站/媒体，未在官方页逐项核对。截至 2026-10-27。


## 读完这课你能回答这三个问题

1. 一张 1024×1024 的图，VAE 在长和宽上各压 8 倍之后还剩多少个格子，是原来的几分之一？
2. 手头只有一台苹果电脑，表里的本地 VLM、语音转写、3D 生成，哪些能在本地跑，哪些大概率跑不了，凭什么判断？
3. 扩散、流匹配、自回归三种“造法”各是什么画面？想把生成背后的数学啃下来，该按什么顺序读哪几章？

**少年**：“多模态”三个字我就卡住了。模态是什么？

**导师**：模态就是信息的形式。文字是一种模态，图片、声音、视频、三维模型各是一种。多模态模型就是能同时处理好几种形式的模型：你发一张照片问“这是什么花”，它得既看懂图、又读懂字。

**少年**：那这一课是要把二十来章都讲一遍？

**导师**：不讲，只认路。上一课“Agent 全景”是一张导览图，这一页也是同样的做法：每一块只告诉你那里有什么、该去翻哪一章。Agent 后面还会碰到，它指的是能自己一步步调用工具把事情办成的程序。另外有两个缩写从头到尾都在用，先交代掉：LLM 是大语言模型，就是会聊天、会写字的那种模型；VLM 是在它前面接了一双“眼睛”、能看图的语言模型。其余不认识的词，先查最后一节的小词典，查不到的就当成一个名字放着，不耽误认路。

## 1. 一屏地图

先看整张地图。下面这张表一共四列，每一格里是一串章节链接。

**少年**：我先扫了一眼表头。前两列“看懂”和“造出来”我能猜到意思，第三列点进去全是机器人，机器人怎么也算多模态？

**导师**：把“动作”也看成一种输出形式就通了。前两列的输出是字和图，第三列的输出换成了机械臂怎么动。第四列叫“横切”，意思是它不属于哪一个方向，而是哪一列都绕不开的事：模型在什么硬件上跑、好坏怎么评、还有哪些问题没解决。读法和上一课那张地图一样：先记四个列标题，链接回头再点。表下面那句加粗的主线把四列串了起来。

| ① 理解（看懂） | ② 生成（造出来） | ③ 走进物理世界 | ④ 横切 |
| --- | --- | --- | --- |
| [全景](https://coriander-algo-notes.surge.sh/05-mm/ch00.html)（第0章） [ViT / CLIP / 音频 token](https://coriander-algo-notes.surge.sh/05-mm/ch01.html)（第1章；ViT 前置：[深度学习第11章 Transformer](https://coriander-algo-notes.surge.sh/02-dl/ch11.html)） [LLaVA 类·原生多模态·视频理解](https://coriander-algo-notes.surge.sh/05-mm/ch02.html)（第2章） [多模态大模型](https://coriander-algo-notes.surge.sh/03-llm/ch13.html)（大模型第13章） [CNN](https://coriander-algo-notes.surge.sh/02-dl/ch08.html)·[表示学习](https://coriander-algo-notes.surge.sh/02-dl/ch14.html)（深度学习） | [自编码器与VAE](https://coriander-algo-notes.surge.sh/02-dl/ch12.html)·[GAN与扩散简介](https://coriander-algo-notes.surge.sh/02-dl/ch13.html)（深度学习第12–13章）→[VAE](https://coriander-algo-notes.surge.sh/05-mm/ch03.html)→[GAN](https://coriander-algo-notes.surge.sh/05-mm/ch04.html)→[扩散](https://coriander-algo-notes.surge.sh/05-mm/ch05.html)→[Flow Matching](https://coriander-algo-notes.surge.sh/05-mm/ch06.html)→[潜扩散 / DiT](https://coriander-algo-notes.surge.sh/05-mm/ch07.html)（第3–7章；DiT 前置：[深度学习第11章 Transformer](https://coriander-algo-notes.surge.sh/02-dl/ch11.html)） [图像生成与编辑、自回归](https://coriander-algo-notes.surge.sh/05-mm/ch08.html)（第8章） [视频生成](https://coriander-algo-notes.surge.sh/05-mm/ch09.html)（第9章） [语音·音乐·全双工](https://coriander-algo-notes.surge.sh/05-mm/ch10.html)（第10章） [3D 与世界模型](https://coriander-algo-notes.surge.sh/05-mm/ch11.html)（第11章） | [机器人学基础](https://coriander-algo-notes.surge.sh/05-mm/ch12.html)（第12章） [模仿学习 / Diffusion Policy](https://coriander-algo-notes.surge.sh/05-mm/ch13.html)（第13章） [RL 与 sim2real](https://coriander-algo-notes.surge.sh/05-mm/ch14.html)（第14章） [VLA](https://coriander-algo-notes.surge.sh/05-mm/ch15.html)（第15章） [人形机器人](https://coriander-algo-notes.surge.sh/05-mm/ch16.html)（第16章） [ROS 2](https://coriander-algo-notes.surge.sh/05-mm/ch18.html)（第18章） | [硬件与端侧部署](https://coriander-algo-notes.surge.sh/05-mm/ch17.html)（第17章） [评测：MMMU、FID、VBench 等](https://coriander-algo-notes.surge.sh/05-mm/ch19.html)（第19章） [开放问题](https://coriander-algo-notes.surge.sh/05-mm/ch20.html)（第20章） [论文总清单](https://coriander-algo-notes.surge.sh/05-mm/x22.html) |

主线一句话：**先把各模态变成 token/潜变量（理解）→ 用扩散/流匹配/自回归把它们生成回来（生成）→ 理解+生成合进一个模型（统一/全模态）→ 输出再加上「动作」就是 VLA。**

**少年**：这句主线里一半的词我不认识。

**导师**：拆成四步说。第一步，图片和声音本来是一大堆像素和波形，模型没法直接拿来算，要先切成小块、换成一串数字，这串数字里的每一小段叫 token；压得更狠的版本叫潜变量，可以理解成一张图的“压缩包”。第二步反过来，从这些数字把图片、声音重新造出来。扩散、流匹配、自回归是三种造法：扩散是从一团雪花噪点里一步步擦出画面；流匹配是它的近亲，学的是从噪点走到画面的路线；自回归则像写作文，一个 token 接一个 token 往下写。第三步是把“看懂”和“造出来”装进同一个模型，这就是主线里说的“统一”；能吃的形式凑齐了文字、图片、声音、视频，就叫“全模态”。第四步，如果模型输出的不是文字和图片，而是机械臂该怎么动，它就成了 VLA，这三个字母是视觉、语言、动作的英文首字母。

## 2. 子方向速查

地图只给了四个大方向。每个方向里具体有哪些模型，是下面这张表的事：每行一个方向，中间一列是代表作，括号里是年份，最右一列是该去翻的章节。

**少年**：一行里七八个名字，我该记谁？

**导师**：第一遍只要对每行最前面的一两个有印象，再加第一行末尾那句“三种接入方式”。那是这张表里唯一讲机制的一句话，说的是图片的特征怎么送进 LLM。

**少年**：交叉注意力、Q-Former、MLP 投影，这三个我一个都不认识。

**导师**：先各记一个画面，够认路就行。交叉注意力是让语言模型一边读字、一边回头去“看”图片的特征；Q-Former 是夹在中间的一个小模块，先把图片的特征提炼成少量几条，再交给语言模型；MLP 投影最省事，用一个很小的网络把图片的特征直接换算成语言模型读得懂的 token。它们各自怎么算在第1–2章。只记名字的代价是不知道它们怎么工作，所以最右边的章节号才是这张表真正有用的一列。

| 子方向 | 代表作（年份） | 章节 |
| --- | --- | --- |
| 视觉-语言理解 | CLIP（2021）、[Flamingo](https://arxiv.org/abs/2204.14198)（2022）、[BLIP-2](https://arxiv.org/abs/2301.12597)（2023）、LLaVA（2023）、[InternVL](https://arxiv.org/abs/2312.14238)（2023）、Qwen-VL 系列、原生多模态 Gemini 系 视觉特征接入 LLM 的三种方式：交叉注意力（Flamingo）、Q-Former（BLIP-2）、MLP 投影（LLaVA） | 第1–2章 |
| 图像生成 | DDPM（2020）、LDM/Stable Diffusion（2022）、DiT（2023）、Rectified Flow / SD3、FLUX 系、自回归路线 | 第5–8章 |
| 视频生成 | Sora（2024，已停服，见第9章）、Veo、Wan、HunyuanVideo、LTX | 第9章 |
| 音频 | Whisper、TTS/声音克隆、音乐生成、Qwen-Omni 全双工 | 第10章 |
| 3D / 世界模型 | NeRF（2020）、3DGS（2023）、TRELLIS 系图生 3D、Genie 3 | 第11章 |
| 统一理解+生成 | Chameleon、Emu3、Janus、Transfusion；全模态代表 [Qwen2.5-Omni](https://arxiv.org/abs/2503.20215)（2025，与 §3 的 Omni 条目呼应） | 第2、8、20章 |
| VLA / 具身 | RT-2、OpenVLA、π0 系、GR00T、Gemini Robotics 2 | 第13–16章 |

## 3. 现在最热（2026 年 8–10 月）

上面那张表里的代表作，最晚也是一两年前的了。这一节补的是最近三个月的新东西。它和上一课的第 3 节一样是新闻，过几个月就会旧，新手可以整节跳过，不影响后面。

要读的话，会碰到几个说法。开源和开放权重是指模型文件可以下载到自己的电脑上跑，闭源就是只能通过厂商的服务来用；括号里的 MIT、Apache-2.0 是许可证的名字，规定了你能不能拿去商用；3B、29B 说的是模型的参数量，参数就是模型里那些靠训练学出来的数字，B 是十亿，数字越大模型越大，也越吃显卡。每条末尾的 GitHub、HF（Hugging Face 的缩写）是放代码和模型文件的网站，arXiv 是论文还没正式发表时先挂出来的网站。“端侧”指不联网、直接在手机或电脑本机上跑。

**少年**：下面第一条写 3B Lite / 29B Pro，这两档差多少？能算给我看吗？

**手算**：B 是十亿。3B 是 30 亿个参数，29B 是 290 亿个，$29\div 3\approx 9.7$，Pro 大约是 Lite 的 9.7 倍。第二条的 2B/21B 同理，$21\div 2=10.5$ 倍。

**导师**：同一个模型放出一大一小两档，差了十倍上下，小的那档更容易在自己的机器上跑起来。读这一节照旧先看出处：标“二手”的没在官方页逐项核对，写“官方称”的是厂商自己的说法，写“未实测”的就是没人替你试过。条目里的型号和指标名不用记，知道每个小标题下大概在发生什么就够了。

**视频：音画同出成为开源标配**

- Kandinsky 6.0 Video（2026-10-06 开源，MIT）：3B Lite / 29B Pro，5 秒视频 + 同步 44 kHz 音频（含口型），已接入 Diffusers、ComfyUI。GitHub
- Kandinsky S2V 1.0（arXiv 2610.19290，2026-10-15，MIT）：一张照片 + 语音 → 说话人长视频，2B/21B。论文
- FastH3-Omni（2026-10-20）：MiniMax H3 的开放权重加速版，图/视频/音频多参考输入，5–15 秒带音频；官方称支持 Apple Silicon（MLX）。发布页
- SenseNova 6.8 Code2Video（2026-10-24）：不生成像素，而是写代码渲染动效视频，基于 Qwen3.8-27B；作者只给了定性示例。GitHub

**全模态（omni）理解**

- GPT-6.1 Terra（2026-10-26）：闭源，视觉推理+电脑操作；官方称 MMMU-Pro 接近 GPT-6 Astra。发布页
- 小米 MiMo-V2.6-Pro/Flash（09-21，MIT，原生文/图/视频/音频输入）、腾讯 Gander 9B 流式全模态（09-09，Apache-2.0）、Qwen3.8-Omni-Flash（09-18，发布时无权重）——均为二手：ai-solutions.wiki、ai-tldr。
- Liquid AI d1-3B / d1-omni-600M（2026-10-07）：面向端侧的单次前向「决策模型」。HF 博客

**图像**

- Qwen-Image-2.1（09-14）：生成+编辑一体、可出透明 RGBA，非商用许可——二手（ai-solutions.wiki）。

**3D（和 3D 打印直接相关）**

- Hi3D v1.0（2026-10-23）：参考图条件下把粗网格精修到 1536³ 有效分辨率，仅几何、无贴图，开放推理代码与权重。GitHub；同团队 Hi3D 3.0 / Twinkle3D 技术报告（arXiv 2610.11685）称 2048³ 水密网格。
- Mira-Scene（VAST，2026-09-20 建仓，MIT）：单张图 → 可编辑的分物体 3D 场景。GitHub
- Pixal3D 多视图版（腾讯 ARC，基于 TRELLIS.2，08-31 权重）——二手（creativeaishow）。

更早的（Nano Banana 2.1、FLUX.2、Sora 停服、Gemini Robotics 2、π0.7 等）见 [第 20 章](https://coriander-algo-notes.surge.sh/05-mm/ch20.html) 及第 8、9、15 章。

## 4. 多模态 × Agent 交叉带

上一节的新闻里已经出现了“电脑操作”“写代码渲染视频”这样的条目，那其实是 Agent 的活。多模态模型负责看、听和生成，Agent 负责一步步把事情办成，两边越走越近，下面几条是交汇得最明显的地方。

**少年**：这一节和 Agent 全景的第 4 节是不是同一张表？

**导师**：同一块地，从另一边看。那边按 agent 的形态列成表，这边按多模态的能力列成清单。清单里有两个词先说一下：GUI 是图形界面，就是你平时用鼠标点的窗口和按钮；全双工是像打电话那样，两边可以同时说、同时听，不用等对方说完。GUI 演进的那条脉络只在上一课展开，这里最后一条是指过去的路标。

- GUI / 电脑操作：本质是「截图理解 + 动作输出」，见 Agent 第12章，最新进展见 Agent 全景 §3（GPT-6.1 Terra、OSWorld-V2.1）。
- 实时多模态助手：全双工语音+视频，前台快模型、后台慢推理 agent（Gander 的「小脑-大脑」分工即此思路，二手），见 Agent 第13章、第10章。
- VLA：把动作当输出模态，见 第15章。
- 创作 Agent：Code2Video 让模型写代码去串联图像/视频/3D 工具；Mira-Scene 的 README 也拿 agent 搭场景做对比——生成模型越来越常作为 agent 的「工具」出现。
- GUI Agent 演进脉络（SeeAct / Set-of-Mark → CogAgent / UI-TARS → Mind2Web / WebArena / OSWorld → RT-2 / VLA）见 Agent 全景 §4。

## 5. Mac Studio 上能跑的（实用）

前面几节都在讲别人做出了什么。这一节换成自己动手：手头只有一台苹果电脑，哪些东西能在本地跑起来。表里有几个词要先认识。Apple Silicon 是苹果自家的芯片；MLX 是苹果为这种芯片做的机器学习框架，MPS 是在苹果显卡上做加速的后端；CUDA 则是 NVIDIA 显卡专用的。

**少年**：我只有一台 Mac。3D 那一行为什么直接劝我别在本地跑？

**导师**：判断只有一条：安装说明里只写 NVIDIA/CUDA 的，Mac 上大概率跑不了，因为 Mac 里没有 NVIDIA 的显卡。表里五行，前四行能跑或者号称能跑，其中视频那行标着“未实测”，大视频模型就算能跑也会慢；最后一行三个 3D 项目都卡在 CUDA 上，出路是用它们放在 HF 网站上的在线 demo，或者租云 GPU，也就是按时间付费用别人机房里的显卡。

| 用途 | 工具 | 说明 |
| --- | --- | --- |
| 多模态理解 / 本地 VLM | [mlx-vlm](https://github.com/Blaizzy/mlx-vlm)、[llama.cpp](https://github.com/ggml-org/llama.cpp)、Ollama | Apple Silicon 原生，部署见 [大模型第11章](https://coriander-algo-notes.surge.sh/03-llm/ch11.html)、[多模态第17章](https://coriander-algo-notes.surge.sh/05-mm/ch17.html) |
| 图像/视频生成工作流 | [ComfyUI](https://github.com/comfyanonymous/ComfyUI)（支持 MPS）、Draw Things | Kandinsky 6.0 已有 ComfyUI 支持；大视频模型在 Mac 上会慢 |
| 视频（开放权重） | FastH3-Omni（官方称支持 MLX） | 未实测，显存/内存需求看其文档 |
| 语音 | [mlx-examples](https://github.com/ml-explore/mlx-examples)（含 Whisper） | 本地转写 |
| 3D | Hi3D、Mira-Scene、Pixal3D | ⚠ 这几个参考安装都写的是 NVIDIA/CUDA，Mac 上大概率跑不了，建议用其 HF 在线 demo 或云 GPU |

## 6. 建议阅读路线

地图、名字、新闻、能跑什么都看过了，剩下的问题是从哪一章读起。下面五步是建议的顺序，章节号没有特别说明时都指多模态部分。

**少年**：第 2 步为什么要绕回深度学习第12、13章？又凭什么说它“最值得花时间”？

**导师**：绕回去是因为第 1 节地图的第二列就写着这条链：深度学习第12–13章的自编码器与 VAE、GAN 与扩散简介在最前面，后面才接多模态第3章往下。算一下这一步的量：深度学习 2 章，加多模态第3、5、6、7 共 4 章，一共 6 章，GAN 第4章可略读。这 6 章公式最密，读得最慢。说它最值得，是因为后面图像、视频、音频的生成几乎都建立在这几章的数学上，这里省掉了，第 3 步挑哪个应用都会卡。

1. 理解线：第0章 → 第1章 → 第2章。
2. 生成数学（最值得花时间）：先读 深度学习第12章、第13章，再读多模态 第3 → 5 → 6 → 7 章（GAN 第4章可略读）。
3. 按兴趣挑应用：图像 第8章 / 视频 第9章 / 音频 第10章 / 3D 第11章（3D 打印方向首选）。
4. 具身：第12 → 13 → 15 章。
5. 收尾：第19章评测 → 第20章开放问题 → 每日「前沿」。

## 7. 小词典

最后是前面一直让你“先查”的那张词表。每行一个词、一句话解释，解释里再碰到不认识的词，就顺着括号里的章节去找。

**少年**：我先挑一行问。“潜空间”那一行说省算力，省多少？能算给我看吗？

**导师**：能，表后面就算这笔账。先把表看完。

| DiT | Diffusion Transformer，用 Transformer 做扩散的去噪网络 |
| --- | --- |
| Flow Matching | 学一个把噪声推向数据的速度场；路径越直（如 Rectified Flow），采样所需步数越少 |
| CFG | Classifier-Free Guidance，无分类器引导：同时算有条件/无条件预测并外推，加强对提示的服从（[第5章](https://coriander-algo-notes.surge.sh/05-mm/ch05.html)） |
| 潜空间 / VAE latent | 先用 VAE 把图像压成小的潜变量，再在潜空间里扩散，省算力（[第3章](https://coriander-algo-notes.surge.sh/05-mm/ch03.html)、[第7章](https://coriander-algo-notes.surge.sh/05-mm/ch07.html)） |
| Omni / 全模态 | 一个模型同时吃文/图/音/视频，有的还能出语音 |
| T2AV | 文本生成带同步音频的视频 |
| S2V | 语音驱动的人物视频 |
| 3DGS | 3D 高斯泼溅，用大量高斯点表示场景 |
| 水密网格 | 没有破洞的封闭网格，3D 打印需要 |
| VLA | 视觉-语言-动作模型 |

**导师**：现在算“潜空间省算力”那笔账。VAE 就是把图压成第 1 节说的那种“压缩包”的工具。一张 1024×1024 的图有大约 105 万个像素格子；如果 VAE 在长和宽上各压 8 倍，就变成 128×128 的潜变量，只剩 16,384 个格子，是原来的 1/64。扩散模型在这张小得多的“压缩包”上干活，要处理的格子少了，自然快得多。

**少年**：换一个尺寸还是 1/64 吗？

**手算**：举个例子（尺寸是我设的）：512×512 的图有 $512\times 512=262{,}144$ 个像素格子，长和宽各压 8 倍变成 $64\times 64=4{,}096$ 个，$262{,}144\div 4{,}096=64$，还是 $1/64$。长宽各除以 8，格子数就除以 $8\times 8=64$，和图多大没关系。

**导师**：不过别把 1/64 直接当成“快 64 倍”。这笔账只数了格子的个数，VAE 自己压缩和还原要花的算力没算进去，细节在第3章和第7章。

## 开头三个问题的答案

1. 第 7 节小词典后面算过：从大约 105 万个像素格子变成 128×128 的潜变量，剩 16,384 个，是原来的 1/64。
2. 第 5 节讲过：本地 VLM（mlx-vlm、llama.cpp、Ollama）和语音转写（mlx-examples 里的 Whisper）能跑；Hi3D、Mira-Scene、Pixal3D 这几个 3D 项目的参考安装都写的是 NVIDIA/CUDA，Mac 上大概率跑不了。判断依据就是安装说明里支持的是 MLX、MPS 还是只有 CUDA。
3. 第 1 节讲过三种造法：扩散是从一团雪花噪点里一步步擦出画面，流匹配学的是从噪点走到画面的路线，自回归是一个 token 接一个 token 往下写。阅读顺序在第 6 节第 2 步：先深度学习第12、13章，再多模态第3、5、6、7章。

> **原文对照**
>
> 这一课由公开笔记站 coriander-algo-notes 的对应页面转写而来，本课公式已按原站排版还原成 TeX（个别是按渲染结果重建的），有疑问时以原站为准。要对照原式看这一页：[多模态全景：一张地图、最新动态与阅读路线（2026-10）](https://coriander-algo-notes.surge.sh/07-landscape/multimodal-overview.html)。
