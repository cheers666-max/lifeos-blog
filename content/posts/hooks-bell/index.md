---
title: "小狗的铃铛：用 Hooks 把安全策略从'焊死'变成'挂载'"
date: 2026-07-15
description: "s03 的 Permission 是焊死在 agent_loop 里的——加一个新检查就得改循环。s04 用观察者模式做了一个铃铛系统：四个挂钩（UserPromptSubmit/PreToolUse/PostToolUse/Stop），铃铛随意挂卸。s03 的整个安全检查逻辑完整搬进 permission_hook 作为一颗铃铛挂上 PreToolUse——逻辑一行没少，但 agent_loop 不再有任何安全代码。"
summary: "焊死变挂载：观察者模式 × 责任链模式 → 四个 hook point 挂铃铛 → permission_hook 继承 s03 → Stop 钩子可挽留循环 → agent_loop 彻底对扩展封闭"
tags: ["Claude Code", "Agent", "Harness", "Hooks", "Observer Pattern", "Chain of Responsibility", "LLM"]
series: ["Claude Code Harness 内部架构"]
series_order: 3
ShowToc: true
TocOpen: true
math: false
cover:
  image: "01-collar-hooks.png"
  alt: "小狗项圈上的四个挂钩，挂着四枚铃铛"
  caption: "s04 的核心：项圈上焊了四个挂钩，铃铛想挂什么挂什么——agent_loop 一行不改"
topic: ai
---

先把前情接上，没看过前两篇也能跟。这个系列在一章一章拆一个开源教学项目，每章的代号是 s01、s02、s03……所以下面说"s03"，意思就是"第三章的那版代码"。主角是一只西高地小狗：大厨（大模型，也叫 LLM）负责动脑，喊"帮我跑一条命令""帮我写个文件"；小狗负责跑腿，把活干了、把结果端回去，等大厨下一声喊。这个"喊一声、跑一趟、再喊一声"的循环，在代码里是一个叫 `agent_loop` 的函数。大厨能喊的每一种活（跑命令、读文件、写文件）叫一个**工具**。

上一篇我们给小狗戴上了三道锁项圈（Permission，权限检查）：大厨喊的活如果太危险，比如删光整个硬盘，小狗先拦下来不干。但那三道锁是**焊死**的：负责检查的函数 `check_permission()` 直接写在 agent_loop 里面。想加一个日志记录？改 agent_loop。想加输出大小警告？再改 agent_loop。

s04 把这个焊死拆掉，改成**挂钩+铃铛**——四个挂钩焊在项圈上永远不会动，但铃铛可以随意挂上/取下/换新。"挂钩"的英文就是 Hook，这一章的名字就是这么来的。

## 这趟要走的路

1. **焊死的痛**：为什么 `check_permission()` 不该留在 agent_loop 里
2. **铃铛系统**：HOOKS 注册表 + register_hook + trigger_hooks 三件套
3. **四颗铃铛逐个拆**：permission_hook / log_hook / large_output_hook / summary_hook
4. **碰撞**：中断机制、优先级、Stop 死循环
5. **升级链路**：s03（焊死）→ s04（挂载）— 逻辑一行没少，耦合全部松开

---

{{< figure src="02-s03-vs-s04.png" alt="s03焊死的锁 vs s04可插拔的铃铛" caption="左边 s03：三道锁焊死在项圈上，火花表示『硬编码』。右边 s04：四个空挂钩，铃铛可以随时装上取下——安全逻辑一行没少，但不再锁死在循环里。" >}}

## 1 · 焊死的痛：为什么 agent_loop 不该管安全

先看"焊死"在代码里长什么样。回顾 s03 的 agent_loop，下面是它处理大厨喊话的那一小段：

```python
# s03: 安全检查焊死在循环里
for block in response.content:
    if block.type != "tool_use":
        continue
    if not check_permission(block):    # ← 这一行就是问题
        results.append("Permission denied.")
        continue
    handler = TOOL_HANDLERS.get(block.name)
    output = handler(**block.input)
```

不用逐字看懂，抓住三件事就够。`block` 是大厨这一轮喊的一个活，`block.name` 是工具的名字（比如 `bash`，意思是"跑一条命令"），`block.input` 是具体内容（比如命令 `ls`）。中间那行 `check_permission(block)` 是安检：不通过，就回大厨一句"Permission denied."（没权限），然后 `continue` 跳过这个活。最后两行才是真干活：按名字找到对应的工具，执行，结果存进 `output`。

安检这一行是直接写死在循环里的，程序员管这叫**硬编码**。好比把"进门先查书包"刻在教学楼的承重墙上：哪天想加一条"进门量体温"，得凿墙；哪天想取消查书包，还得凿墙。

这 3 个问题会随着功能增长越来越痛：

1. **每加一个横切关注点就要改 loop**：想加日志？改。想加统计？改。想加大输出警告？改。agent_loop 变成大杂烩。（"横切关注点"这个词下面马上解释。）
2. **违反 SRP（单一职责）**：SRP 是写代码的一条老规矩，一个函数只干一件事。agent_loop 应该只管"调用 LLM → 分发工具 → 喂回结果"。安全检查、日志、统计——都不是循环的职责。
3. **移除一个检查要改循环**：如果某个环境下不需要权限检查（比如只读模式，小狗只许看不许改，本来就闯不了祸），你得改 agent_loop，或者在 `check_permission` 里再加一堆"如果是某某情况就跳过"的判断——两种都很丑。

**问题的本质**：agent_loop 是一个**流程**（循环/分发/反馈），但安全/日志/统计是**横切关注点**。这个词听着唬人，意思很朴素：有些事不属于流程的任何一步，却在好几步上都要插一脚。拿食堂打个比方，"排队 → 打饭 → 结账"是流程，而"每个窗口都要戴口罩""每个窗口都要记台账"就是横切的事，它横着穿过所有窗口。硬编码让流程和这些事**焊死在一起**。

s04 的解：把流程变成发布事件，把关注点变成订阅事件。换成小狗的话说：循环只负责在固定的几个时刻摇一下项圈（"我要执行工具了！""我要收工了！"），这叫发布事件；谁关心这个时刻，谁就提前把自己的铃铛挂上去，这叫订阅。摇的那一方不需要知道上面挂了几颗铃铛，也不需要知道它们各自响什么。

---

{{< figure src="01-collar-hooks.png" alt="小狗项圈上的四个挂钩挂着四枚铃铛" caption="四个挂钩焊在项圈上：UserPromptSubmit → PreToolUse → PostToolUse → Stop。铃铛挂在挂钩上，想换就换——agent_loop 只负责在正确的时机摇铃铛。" >}}

## 2 · 铃铛系统三件套

思路有了，看它落到代码上有多小。整个 Hook 系统的核心代码不到 10 行：

```python
# ① 事件注册表：四个 hook point，每个维护一个回调列表
HOOKS = {"UserPromptSubmit": [], "PreToolUse": [], "PostToolUse": [], "Stop": []}

# ② 挂铃铛：往事件上注册回调
def register_hook(event: str, callback):
    HOOKS[event].append(callback)

# ③ 摇铃铛：事件发生时依次触发所有回调
def trigger_hooks(event: str, *args):
    for callback in HOOKS[event]:
        result = callback(*args)
        if result is not None:   # 非 None = 拦截，中断后续铃铛
            return result
    return None                  # 全部 None = 放行
```

三块一块一块说。

① `HOOKS` 是一张表，四个名字对应项圈上的四个挂钩（hook point，直译"挂钩点"），每个名字后面跟一个空列表 `[]`，就是一根还没挂东西的空钩子。

② `register_hook` 是挂铃铛：往某个挂钩的列表末尾加一个**回调**。回调（callback）也是个新词，它就是一个"先交出去、到时候由别人来调用"的函数。像你在奶茶店留了手机号，奶茶好了店员打给你，你留的号码就是回调。铃铛就是回调，一颗铃铛就是一个函数。

③ `trigger_hooks` 是摇铃铛：把这个挂钩上的铃铛按挂上去的顺序挨个摇一遍。`*args` 的意思是"摇的时候带上的东西原样递给每颗铃铛"，比如把大厨这次喊的活 `block` 递过去。关键在每颗铃铛的回答，也就是函数的返回值。Python 里的 `None` 表示"空，什么都没有"。铃铛回答 `None`，等于说"我没意见，下一个"；回答任何别的东西（通常是一句话，比如拒绝的理由），等于说"停！"，这时 `trigger_hooks` 立刻带着这句话返回，后面的铃铛不摇了。

拿两条真实命令走一遍。假设 `PreToolUse`（工具执行前）这个挂钩上先后挂了两颗铃铛：`permission_hook`（安检）和 `log_hook`（记日志），这两颗下一节会细拆。

大厨喊"跑一下 `ls`"（列出当前文件夹里的文件，完全无害）。先摇第 1 颗，安检没发现问题，返回 `None`；再摇第 2 颗，记一笔日志，返回 `None`。两颗都摇完了，`trigger_hooks` 返回 `None`，放行，工具照常执行。

大厨喊"跑一下 `rm -rf /`"（删掉整个硬盘，上一篇的黑名单里有它）。先摇第 1 颗，安检发现命令在黑名单上，返回一句 `"Permission denied by deny list"`。这不是 `None`，`trigger_hooks` 当场带着这句话返回。第 2 颗根本没被摇到，工具也不会执行。

**设计模式**：观察者模式 × 责任链模式的融合。"设计模式"是程序员给常见套路起的名字，像棋谱里的定式，知道名字方便交流，不知道也不耽误看懂上面的代码。**观察者模式**就是刚才的"谁关心谁挂铃铛，时候到了统一摇"；**责任链模式**就是"一个一个往下问，谁喊停就到谁为止"。对到代码上：

- `register_hook` = 订阅（Observer Pattern 的 subscribe）
- `trigger_hooks` = 发布 + 链式中断（Chain of Responsibility 的短路机制）
- 返回值 `None` = "没事，下一个"
- 返回值非 `None` = "出事了，中断链"

**为什么用 `append` 而不是 `=`？** `append` 是"往列表末尾再加一个"，`=` 是"整个换掉"。同一个挂钩上可以挂不止一颗铃铛，用 `=` 的话后挂的会把先挂的顶掉。比如 `PreToolUse` 上就挂了两颗：`permission_hook`（安全检查）+ `log_hook`（记录日志）。先挂的排前面、先摇，所以注册顺序 = 执行顺序——最简单的优先级机制。

四个挂钩不是随便选的，它们对应 agent_loop 跑一圈时的四个关键时刻：

| 挂钩 | 在哪触发 | 回调拿到什么 | 能干什么 |
|------|---------|-------------|---------|
| `UserPromptSubmit` | 用户输入后、LLM 调用前 | `query: str` | 上下文注入、输入预处理 |
| `PreToolUse` | 工具执行前 | `block: ToolUseBlock` | 权限拦截、日志记录 |
| `PostToolUse` | 工具执行后 | `block, output` | 输出校验、大小警告 |
| `Stop` | 循环即将退出 | `messages: list` | 统计摘要、**挽留循环** |

表里有几个词补一句。`query: str` 是用户打进来的那句话，`str` 表示它是一段文字。`ToolUseBlock` 就是前面那个 `block`，大厨喊的一个活。`messages` 是到目前为止的完整对话记录，一个列表。"上下文注入"是指在用户的话交给大厨之前，悄悄多补几句背景，比如"今天是星期几""当前在哪个文件夹"。"挽留循环"先记个名字，第 3 节的铃铛 D 会讲。

> **小结**：不到 10 行代码，四个事件。agent_loop 只负责在正确的时机喊 `trigger_hooks(...)`，铃铛响什么、响几个——循环完全不关心。

---

## 3 · 四颗铃铛逐个拆

钩子焊好了，现在往上挂东西。这一章一共挂了四颗铃铛，从最熟的那颗开始：上一篇的三道锁。

### 铃铛 A：permission_hook（PreToolUse）

这是 s03 的 `check_permission()` 搬过来的，**三道关卡的检查逻辑一条没少**：

```python
def permission_hook(block):
    if block.name == "bash":
        for pattern in DENY_LIST:            # Gate 1: 黑名单
            if pattern in block.input.get("command", ""):
                return "Permission denied by deny list"
        for kw in DESTRUCTIVE:               # Gate 2: 规则库 → Gate 3: 人工审批
            if kw in block.input.get("command", ""):
                choice = input("Allow? [y/N] ").strip().lower()
                if choice not in ("y", "yes"):
                    return "Permission denied by user"
    if block.name in ("write_file", "edit_file"):
        if not safe_path_check(block.input.get("path", "")):
            choice = input("Allow? [y/N] ").strip().lower()
            if choice not in ("y", "yes"):
                return "Permission denied by user"
    return None  # 全通过
```

没看过上一篇的话，这段代码顺着读是这样：如果大厨要跑命令（`bash`），先查黑名单 `DENY_LIST`，命令里出现了黑名单上的字样（比如 `rm -rf /`）就直接拒绝，这是第一关。再查一份"有破坏性的关键词"清单 `DESTRUCTIVE`，命中了不直接拒，而是停下来在屏幕上问人一句 `Allow? [y/N]`（允许吗？），人不答 y 就拒绝，这是第二、三关。如果大厨要写文件或改文件，就检查路径安不安全，不安全同样先问人。所有关都过了，走到最后一行，返回 `None`。

注意它的回答方式正好对上铃铛的规矩：要拦，就返回一句拒绝理由；不拦，就返回 `None`。

和 s03 的区别只有两点：
1. **不再叫 `check_permission`，叫 `permission_hook`**——语义从"必须调用的检查函数"变成"可插拔的回调"
2. **通过 `register_hook("PreToolUse", permission_hook)` 挂上去**，而不是硬编码在 agent_loop 里

如果哪天想**去掉权限检查**（比如只读模式），s03 要改 agent_loop，s04 只需要不注册这个钩子，少写一行 `register_hook` 就行，循环本身碰都不用碰。

### 铃铛 B：log_hook（PreToolUse）

第二颗铃铛干的是 s03 里完全没有的事：记日志，也就是每执行一个工具，就在屏幕上留一行记录，方便事后回看小狗都跑了哪些腿。

```python
def log_hook(block):
    args_preview = str(list(block.input.values())[:2])[:60]
    print(f"[HOOK] {block.name}({args_preview})")
    return None  # ← 永远返回 None，只记录不拦截
```

第一行看着绕，其实是在做"预览"：把这个活的内容取前 2 项、转成文字、最多留 60 个字符，免得一条超长的命令把屏幕刷满。比如大厨喊的是 `bash` 工具、命令是 `ls`，屏幕上就会多出一行 `[HOOK] bash(['ls'])`。

这枚铃铛也挂在 `PreToolUse` 上，但在 `permission_hook` **之后**注册——所以它只在安全检查通过后才执行。如果 `permission_hook` 返回了非 None（被拦截），链中断，`log_hook` 根本不会被触发——这是正确的，因为工具没被执行，没东西可记。这就是上一节 `rm -rf /` 那个例子里发生的事。

### 铃铛 C：large_output_hook（PostToolUse）

前两颗都挂在"工具执行前"。第三颗换一个挂钩，挂到"工具执行后"。

```python
def large_output_hook(block, output):
    if len(str(output)) > 100000:
        print(f"[HOOK] ⚠ Large output from {block.name}: {len(str(output))} chars")
    return None
```

挂在 `PostToolUse` 上——工具执行**之后**触发。和 PreToolUse 的区别：它拿到的不只是 `block`，还有 `output`（工具执行结果）。它做的事很简单：数一数结果有多少个字符，超过 100000 就在屏幕上喊一声。

代个数进去。假设以后接进来一个没做截断的工具（第一篇的 `run_bash` 自己会截到 5 万字，碰不到这条线），一口气吐出 250000 个字符。250000 > 100000，于是屏幕上多一行 `[HOOK] ⚠ Large output from 这个工具: 250000 chars`。如果结果只有 300 个字符，300 不大于 100000，什么都不打印。不管哪种情况它都返回 `None`，只警告不拦截——大输出本身不是安全问题，只是值得提醒一下：这么长的结果要原样端回给大厨，大厨读起来又慢又费钱。

### 铃铛 D：summary_hook（Stop）

最后一颗挂在第四个挂钩 `Stop` 上，小狗收工前才响。

```python
def summary_hook(messages: list):
    tool_count = sum(1 for m in messages
                     for b in (m.get("content") if isinstance(m.get("content"), list) else [])
                     if isinstance(b, dict) and b.get("type") == "tool_result")
    print(f"[HOOK] Stop: session used {tool_count} tool calls")
    return None
```

中间那三行是这篇里最难读的代码，但它干的事一句话就能说完：把整段对话记录 `messages` 翻一遍，数一数里面有多少条"工具结果"（`tool_result`）。小狗每跑完一趟腿，都会往对话记录里放一条工具结果，所以这个数就是这次一共用了几次工具。比如小狗先后跑了 `ls`、读了一个文件、又改了一个文件，记录里有 3 条工具结果，收工时屏幕上就是 `[HOOK] Stop: session used 3 tool calls`。

挂在 `Stop` 上——循环结束前触发。它自己老老实实返回 `None`，只报个数。**但 Stop 这个挂钩有一个隐藏的超能力**，得看 agent_loop 是怎么摇它的：

```python
# agent_loop 的 Stop 处理
if response.stop_reason != "tool_use":
    force = trigger_hooks("Stop", messages)
    if force:                         # ← Stop 钩子返回了非 None
        messages.append({"role": "user", "content": force})
        continue                      # ← 循环不退出！回到 while True
    return
```

`stop_reason` 是大厨每次说完话附带的一个标记，说明"我为什么停在这"。如果是 `"tool_use"`，意思是"我还要用工具，小狗快去跑"；如果不是，就是大厨觉得活干完了。第一篇里这是循环唯一的出口：不是 `tool_use`，直接 `return` 收工。

s04 在收工前多摇了一下 `Stop`。分两种情况看。挂钩上只有 `summary_hook` 时，它返回 `None`，`force` 就是 `None`，`if force` 不成立，照常 `return`，和以前一样。但如果挂钩上有一颗铃铛返回了一句话，比如"你还有 3 个 TODO 没完成，继续"，`force` 就是这句话，`if force` 成立：这句话被当成用户说的一条新消息，追加进对话记录，然后 `continue` 回到循环开头。大厨下一轮一看，对话里多了一句催促，只好接着干。

这意味着一个 Stop 钩子可以**挽留循环**——返回一段提示词，追加进 messages，agent_loop 继续跑。后面的 s17 Autonomous Agents（自主代理）讲"空闲自驱动"，靠的就是这个机制：模型说"我做完了"，Stop 钩子说"你还有 3 个 TODO 没完成，继续"，循环被挽留。

{{< figure src="03-stop-hook.png" alt="Stop钩子挽留小狗继续跑" caption="小狗刚要停步，Stop 铃铛摇晃闪烁：『还有3件事没做完，继续！』——这就是 s17 自主代理的前身。" >}}

---

## 4 · 碰撞：铃铛系统的边界

四颗铃铛都挂好了，一切看起来很顺。照这个系列的惯例，接下来故意拿几个刁钻的情况去撞它，看这不到 10 行代码会在哪里露怯。

### 问题 1：一个铃铛意外返回非 None，后面的全被跳过

```python
for callback in HOOKS[event]:
    result = callback(*args)
    if result is not None:
        return result   # ← 链中断，后面的 callback 永远不执行
```

"非 None 就是喊停"这条规矩很省事，但它不分你是有意还是手滑。如果 `log_hook` 因为 bug 返回了 `True` 而不是 `None`——`True` 不是 `None`，系统就认定它在喊停：排在它后面的铃铛全部被静默跳过，而且因为它挂在 `PreToolUse` 上，这次工具本身也会被当成"被拦截"而不执行。一颗本来只管记日志的铃铛，手一滑就让小狗什么活都干不成，屏幕上还没有任何报错。

这个契约是刻意的：**返回值就是控制权**。编写钩子的人必须遵守"只想拦截时才返回非 None，否则必须显式 `return None`"。

### 问题 2：注册顺序 = 优先级，但没有显式保证

```python
register_hook("PreToolUse", permission_hook)  # 先注册 → 先执行
register_hook("PreToolUse", log_hook)         # 后注册 → 后执行
```

前面说过先挂的先摇。在当前文件里一目了然——所有 `register_hook` 调用都在一个地方，谁先谁后看一眼就知道。但这个"先后"全靠代码写在第几行来决定，没有任何地方明说"安检必须排第一"。当 s07 Skill Loading 引入"不同 skill 各自注册钩子"时，铃铛分散在好几个文件里各挂各的，谁先挂上去取决于哪个文件先被加载，跨文件的注册顺序可能出乎意料。万一日志排到了安检前面，被拦下的危险命令也会被记成"执行了"。s07 的 `SkillManifest` 会引入显式的优先级字段，也就是让每颗铃铛自己报一个号，按号排队。

### 问题 3：Stop 钩子被滥用 → 无限循环

```python
if force:
    messages.append(...)
    continue  # 如果 Stop 钩子每次返回同样的提示词 → 死循环
```

铃铛 D 那里讲的"挽留"是把双刃剑。当前代码没有防护。`summary_hook` 永远返回 `None` 所以没事，但如果有人写了一个"总觉得没做完"的钩子——大厨说做完了，它说继续；大厨又说做完了，它又说继续。每轮 Stop 都挽留，小狗永远收不了工，而每跑一轮都要花一次调用大模型的钱。s17 会加 `idle_turns_max` 上限，意思是"最多挽留这么多次，再多就放它走"。

> **小结**：三个问题都不是 bug——它们是**刻意的简化**。在 5-10 个钩子的规模下，显式优先级是过度设计；`idle_turns_max` 在还没遇到自主代理的上下文里是 YAGNI（You Aren't Gonna Need It，"你现在还用不上"，意思是别为还没出现的需求提前写代码）。每个问题的解法都精确地出现在后续章节里。

---

## 5 · s01 → s04 升级链路

到这里 s04 讲完了。退后一步，把前四章排成一排看，会发现一件挺漂亮的事。

四代进化，agent_loop 核心逻辑变动量：

| 版本 | 核心机制 | agent_loop 改动行数 | 设计模式 |
|------|---------|-------------------|---------|
| s01 | 只有 bash | — | — |
| s02 | 5 个工具，查表分发 | 改 2 行 | 策略模式（dispatch map） |
| s03 | 三关审批管道 | 加 1 行 | 责任链模式 |
| s04 | 铃铛系统 | 改 1 行 + 加 2 行 | 观察者模式 |

最后一列的名字不认识不要紧。"策略模式"在这里就是 s02 那张"工具名 → 对应函数"的对照表，按名字查表找人干活；另外两个上面都见过了。要看的是第三列：每一章加了那么多本事，循环本身只动了一两行。

**四次升级，agent_loop 的 while + stop_reason + messages 循环骨架从头到尾没变过。** 每次升级都是"在循环外面加东西"——从不在循环里面改逻辑。

把四章里循环中变动的那几行抽出来摆在一起：

```python
# s01: output = run_bash(cmd)
# s02: handler = TOOL_HANDLERS.get(name); output = handler(**input)
# s03: if not check_permission(block): continue
# s04: if trigger_hooks("PreToolUse", block): continue
#      ...
#      trigger_hooks("PostToolUse", block, output)
#      ...
#      if trigger_hooks("Stop", messages): continue  # 可挽留
```

对比 s03 和 s04 那两行最有意思。s03 的循环指名道姓地调用 `check_permission`，它"知道"有安检这回事。s04 的循环只说"摇一下 PreToolUse"，上面挂的是安检、是日志、还是什么都没挂，它一概不知。安检的逻辑一条没少，只是从循环里搬到了铃铛里。往后再加多少颗铃铛，这几行都不用再动，这就是开头说的把"焊死"变成"挂载"。

---

## 6 · 白月光调查档案：Hooks

最后照例用七个问题，把这一章压成一张可以回头查的档案。里面提到的后续章节（s05、s07、s10、s17）现在只当路标看就行。

| 七问 | 回答 |
|------|------|
| **它是谁** | 一个观察者模式回调系统：4 个事件 + register_hook（订阅） + trigger_hooks（发布），链式中断（返回值非 None = 拦截） |
| **它从哪来** | s03 的 `check_permission()` 焊死在 loop 里——每加一个横切关注点就要改循环 |
| **为什么存在** | 把流程（agent_loop）和横切关注点（权限/日志/统计）解耦——循环只发事件，铃铛各管各的 |
| **如果它消失** | 所有安全/日志/统计/上下文注入逻辑堆回 agent_loop → 一个几百行的大杂烩函数 |
| **关系网** | 上游 ← s03 Permission 逻辑搬入 / 同级 → s02 Tool Use / 下游 → s07 Skill Loading、s10 System Prompt、s17 Autonomous Agents |
| **谁依赖它** | s07 技能加载（批量注册钩子）、s10 上下文注入（UserPromptSubmit 的升级）、s17 自主代理（Stop 挽留循环） |
| **下一条线索** | 四个 hook point 在循环的关键节点上，但循环**中间**怎么办？→ s05 TodoWrite（计划系统，在循环中插入结构化任务管理） |

## 下一篇预告

s05 TodoWrite：**小狗的记事本**——怎么把一个非结构化的用户需求拆解成可追踪的 TODO 列表？怎么防止模型"做了三件事忘了第四件"？

---

> **系列文章：《Claude Code Harness 内部架构》**
>
> 每篇文章一个核心机制，一只西高地小狗贯穿始终。
> - 第一篇：[s01 Agent Loop — 小狗传菜](https://cheers666-max.github.io/lifeos-blog/posts/agent-loop-harness/)
> - 第二篇：[s02+s03 — 五个房间与三道锁项圈](https://cheers666-max.github.io/lifeos-blog/posts/tool-use-permission/)
>
> 项目源码：[shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)（MIT 开源，20 章递进式教学）
