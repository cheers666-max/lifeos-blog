---
title: "给仓库打一个 AI agent 就绪度分：@kodus/agent-readiness 实测"
date: 2026-12-19
description: "Factory Agent Readiness 的开源版：一条命令、39 项检查、7 大支柱，给仓库打「AI coding agent 就绪度」分。我拿自己的仓库跑出来 Level 1（46%），又把 dist/index.js 拆了——它全是文件名启发式，对 Python/uv 生态误报不少。能当 checklist，不能当审计结论。"
summary: "Factory Agent Readiness 开源版实测：Level 1 / 46%（16/35）、7 支柱得分表、5 级打分规则，以及拆源码后发现的三类误报"
tags: ["agent", "agent-ready", "CS146S", "代码质量", "工具", "nodejs"]
categories: ["技术"]
series: ["工程笔记"]
ShowToc: true
TocOpen: true
cover:
  image: "01-scorecard.jpg"
  relative: true
  alt: "banana-slides-pr 的 agent-readiness 得分表：Level 1，46%"
  caption: "我拿自己的仓库跑出来的 7 支柱得分表"
---

CS146S 第 5 周讲 Agent-Ready Codebases，配套项目是 `@kodus/agent-readiness`——Factory.ai 那套 Agent Readiness 的开源版。

我拿自己正在提 PR 的仓库（banana-slides）跑了一遍：**Level 1，46%（16/35）**。

分数本身没什么好写的。有意思的是我把它的 `dist/index.js` 拆开看了一遍：这套 39 项检查、7 大支柱的打分，**基本全是文件名/关键词启发式**。它在 Python/uv 生态上的误报比我预想的多。

所以这篇分两半：前半怎么用它，后半它哪里不靠谱。

## 1 · 它是什么

一句话：评估你的代码库有多适合 AI coding agent（Claude Code、Cursor、Copilot、Codex…）自主干活。

- **39 项自动检查，7 大支柱，10+ 语言**
- 一条命令：`npx @kodus/agent-readiness .`
- 全部在本地跑，代码不出机器；MIT
- 还有 `--format json`、`--ci --min-level N`（CI 门禁用）、`--ai`（要 API key，会多跑 4 个 LLM 检查）

它背后的逻辑挺好理解：仓库有清晰约定、测试、文档、CI，agent 就少犯错；没有这些，agent 只能瞎猜。Agent readiness 就是把「有没有这些」量化。

## 2 · 它怎么打分

读完源码，规则比想象中简单：

- 每条检查自带一个 `level`（1–5）：Level 1 有 4 条、Level 2 有 10 条、Level 3 有 12 条、Level 4 有 8 条、Level 5 有 5 条；
- `LEVEL_THRESHOLD = 0.8`：**某一级的通过率 ≥ 80% 才能进下一级**，一碰到不达标就停；
- 4 个 `requiresLLM` 的检查直接跳过、也不算进分母；
- 所以总分 = 通过数 ÷（39 − 4）= 16 / 35 = 46%。

> 小坑：`highestPassed` 初始值就是 1 —— 哪怕 Level 1 一条不过，它也会显示 Level 1。

每条没过的建议都带 `effort` / `impact` / `reason` 三个字段，方便按性价比排 —— 这大概是它最实用的地方。

## 3 · 我的成绩

| 支柱 | 通过 | % |
|---|---|---|
| Style & Linting | 0/5 | 0% |
| Testing | 4/5 | 80% |
| Documentation | 2/6 | 33% |
| Developer Environment | 3/5 | 60% |
| CI/CD | 5/6 | 83% |
| Code Health | 0/3 | 0% |
| Security | 2/5 | 40% |

过的那些：pytest 配置、273 个测试文件、test script、README、CONTRIBUTING、Dockerfile、env 变量文档、setup script、CI（配置 / 跑测试 / lint / build / 部署）、LICENSE、CI 安全扫描。

没过的 Top 10：Runtime version pinned、Linter、Formatter、CODEOWNERS、AI context files（没有 AGENTS.md / CLAUDE.md）、Security policy、Type checker、Pre-commit hooks、API docs、依赖最近更新。

说实话，这份清单比分数有价值。

## 4 · 拆开源码后看到的三个误报

**① 不认 `uv.lock`**

它找的是 `package-lock.json` / `yarn.lock` / `pnpm-lock.yaml` / `poetry.lock`……

我的仓库明明有 `uv.lock`，它还是报「No dependency lock file」。

**② 不认 `pyproject.toml` 里的 flake8，也不认 `package.json` 的 lint script**

它只找 `ruff` 配置、`.eslintrc.*` 那一类文件名。我在 `pyproject.toml` 里写了 flake8 依赖、前端 `package.json` 里也配了 `"lint": "eslint ..."`，它照样报「No linter」。

**③ 同理，`tsconfig.json` 的 strict 没被认成 type checker**

结论一句话：

> **能当 checklist 找方向，不能当审计结论。**

对 Python/uv 生态的覆盖明显偏浅；拿来做「还有什么没配」的提醒挺好，当门禁会误伤。

## 5 · 我照着它补的第一批

按它的 impact 排序，我准备先补这 5 件：

1. `.editorconfig`（Level 1 就有）
2. ruff / biome 配置 + pre-commit（husky / lefthook）
3. `.python-version` / `.nvmrc` —— pin 住 runtime
4. `AGENTS.md` —— AI context files，正好是这两周在写的东西
5. `CODEOWNERS`、`SECURITY.md`、API 文档（FastAPI 自带 openapi 可以导）

## 最后

这个工具最好用的地方，不是给你一个分数，是给你一份**按 impact 排好序的 TODO**。

分数低不丢人 —— 拿去当 checklist，一项一项补，比读十条「如何写好 README」的推文实在。

项目地址：<https://github.com/kodustech/agent-readiness>
