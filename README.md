# 别骂了，我记住了

> 把“AI 又犯蠢了”变成下一次真的能生效的项目规则。

![status](https://img.shields.io/badge/status-v0.1_ready-2ea44f)
![skill](https://img.shields.io/badge/type-Codex%20Skill-blue)
![memory](https://img.shields.io/badge/memory-pending_then_confirm-orange)
![rules](https://img.shields.io/badge/rules-update_not_duplicate-purple)

## 这是什么

`dont-scold-me-remembered` 是一个面向 Codex / Agent 工作流的失败记忆 Skill。

它的作用不是“检测脏话然后卖萌”，而是识别用户对 AI 的愤怒、生气、烦躁、强烈不满，把这类情绪视为一个高优先级失败信号。Skill 会先进入 `pending_failure`，等真正的问题点明确后，再把可复用教训写进项目规则文件。

最终反馈很短：

```text
别骂了别骂了，我记住啦！！！
```

## 为什么需要它

AI 协作里最让人崩溃的不是一次犯错，而是同一种错反复出现。

```mermaid
flowchart LR
    A["AI 犯蠢"] --> B["用户生气 / 骂人"]
    B --> C["AI 道歉"]
    C --> D["继续干活"]
    D --> E["下次又犯同类错误"]
    E --> B
```

常见痛点：

| 场景 | 用户感受 | 应沉淀的规则方向 |
| :--- | :--- | :--- |
| 用户只是讨论想法，AI 直接改文件 | “我还没让你动手！” | 执行前确认目标、范围、完成标准 |
| 用户给了路径，AI 绕开路径乱找 | “你看不懂我指定的地方吗？” | 优先遵守用户指定路径 |
| 用户指定模型/技术栈，AI 擅自替换 | “谁让你换方案了？” | 不得替换用户明确指定项 |
| 用户要求代码审查，AI 跑高成本验证 | “我不是让你测！” | 严格遵守验证边界 |
| 用户已经纠正过一次，AI 又犯 | “不是说过了吗？” | 相似错误更新成稳定规则 |

骂了没用，AI 下次可能还是忘。  
写成规则，下一次才有机会真的避开。

## 核心设计

这个 Skill 用两阶段机制避免“AI 被骂后又自作聪明”。

```mermaid
stateDiagram-v2
    [*] --> Normal
    Normal --> PendingFailure: 用户愤怒/生气/骂人/强烈不满
    PendingFailure --> ConfirmedFailure: 问题点明确
    PendingFailure --> Normal: 长时间不明确 / 用户说别记 / 对话转移
    ConfirmedFailure --> RuleUpdate: 蒸馏为可复用规则
    RuleUpdate --> Normal: 更新或新增项目规则
```

### `pending_failure`

只要用户对 AI 表现出明显愤怒、生气、烦躁、强烈不满，或者直接骂 AI，就进入 pending。

但 pending 不等于写规则。

pending 只代表：

- 停止扩大操作
- 不继续瞎改
- 不马上脑补规则
- 等用户后续澄清
- 问题长期不明确则退出

### `confirmed_failure`

只有当下面信息足够明确时，才允许写规则：

- AI 做错了什么
- 用户原本期望什么
- 哪个边界被违反
- 下次如何避免同类错误

## 触发范围

触发不依赖脏话。只要是面向 AI 的明确负面情绪或失败反馈，就应激活。

### 愤怒 / 烦躁 / 强烈不满

```text
气死我了
烦死了
无语
离谱
真服了
你到底在干嘛
还能不能好好干
I'm frustrated
this is ridiculous
```

### 直接辱骂

```text
你他妈
傻逼
弱智
有病
吃屎
垃圾
看不懂人话
```

这些词只作为触发信号，不应写进规则文件。

### 明确要求记规则

```text
这个要记
写进规则
以后别再这样
加到 AGENTS
更新项目规则
记住这个教训
```

### 后续澄清真正问题

```text
刚才不是因为 X，是因为 Y
问题不是这个
我骂你是因为...
这个才是要记的
```

## 写入策略

Skill 会优先搜索当前项目已有规则文件：

1. `AGENTS.md`
2. `agents.md`
3. `CLAUDE.md`
4. `AI_RULES.md`
5. `.cursorrules`
6. `.windsurfrules`
7. 其他明显属于当前项目的 agent/rules 文件

如果没有找到，就在项目根目录创建：

```text
AGENTS.md
```

不会默认创建个人化的文档体系，也不会依赖某个项目独有的 `pdoc/` 结构。

## 更新，不是堆叠

规则文件不是事故流水账。

如果已有类似规则，就更新原规则；只有新问题才新增。

错误示例：

```markdown
- 不要乱改文件。
- 不要没确认就改文件。
- 用户只是讨论时不要改。
- 改文件前问一下。
```

正确示例：

```markdown
- 当用户仍处于讨论、构思或方案确认阶段时，不得直接修改文件；进入执行前必须确认目标文件、修改范围和完成标准。
```

## 好规则标准

好规则应该：

- 描述未来可观察行为
- 覆盖一类失败，而不是一次情绪现场
- 不保存骂人原文
- 不记录用户情绪
- 不泄露隐私、密钥或一次性上下文
- 不增加和失败无关的流程负担

坏规则：

```markdown
- 不要犯蠢。
- 用户很生气，以后注意。
- 不要乱搞。
```

好规则：

```markdown
- 当用户指定路径、文件、模型、技术栈或验证方式时，必须优先遵守该指定；若确需偏离，先说明原因并等待确认。
```

## 工作流

```mermaid
flowchart TD
    A["检测到愤怒/骂人/强烈不满"] --> B["进入 pending_failure"]
    B --> C["停止扩大操作"]
    C --> D{"问题是否明确？"}
    D -->|不明确| E["等待后续澄清"]
    E --> F{"长期仍不明确？"}
    F -->|是| G["退出 pending，不写规则"]
    F -->|否| D
    D -->|明确| H["蒸馏失败类型"]
    H --> I["搜索项目规则文件"]
    I --> J{"已有相似规则？"}
    J -->|有| K["更新原规则"]
    J -->|无| L["新增规则"]
    K --> M["别骂了别骂了，我记住啦！！！"]
    L --> M
```

## 项目结构

```text
dont-scold-me-remembered/
├── SKILL.md
├── README.md
├── references/
│   └── SKILL_TRIGGER_STABILITY.md
├── scripts/
│   └── check_skill_trigger_descriptions.mjs
└── evals/
    ├── evals.json
    └── SELFTEST_REPORT.md
```

## 安装

把 `dont-scold-me-remembered/` 放进 Codex 全局 skills 目录：

```text
C:\Users\<你的用户名>\.codex\skills\dont-scold-me-remembered
```

本机当前安装路径：

```text
C:\Users\39215\.codex\skills\dont-scold-me-remembered
```

## 自测

当前版本已完成本地自测：

| 项目 | 结果 |
| :--- | :--- |
| 静态检查 | 26/26 PASS |
| 测试场景 | 16 条 |
| JSON 解析 | PASS |
| UTF-8 无 BOM | PASS |
| 发布判断 | READY_FOR_LOCAL_GLOBAL_INSTALL_V0_1_1 |

覆盖分支：

- 愤怒但原因不明：进入 pending，不写规则
- 辱骂但原因不明：进入 pending，不写规则
- 后续明确原因：写入或更新规则
- AI 初判错误：以后续用户澄清为准
- 相似规则：更新，不重复追加
- 无规则文件：创建根目录 `AGENTS.md`
- 引用脏话/创作文本：不触发规则写入
- 长时间不明确：退出 pending

详见：

```text
dont-scold-me-remembered/evals/SELFTEST_REPORT.md
```

## 触发不稳怎么办

如果你发现“明明满足条件，但 Skill 没有稳定触发”，先分两层排查。

### 1. 当前会话是否加载了这个 Skill

刚复制到全局目录的 Skill，当前已打开会话不一定能看到。  
如果系统 available skills 里没有它，它就不可能自动触发。

处理方式：

- 新开一个 Codex 会话
- 或刷新/重启，让全局 Skill 重新加载

### 2. description 是否足够像触发器

Skill 自动触发主要看 `SKILL.md` frontmatter 里的 `description`。  
正文 `## Trigger` 写得再详细，如果 description 太抽象，模型可能根本不会加载 Skill 正文。

本仓库提供了一份触发稳定性指南：

```text
docs/SKILL_TRIGGER_STABILITY.md
dont-scold-me-remembered/references/SKILL_TRIGGER_STABILITY.md
```

也提供了一个本地检查脚本：

```bash
node tools/check_skill_trigger_descriptions.mjs dont-scold-me-remembered
```

或者使用 Skill 自带脚本：

```bash
node dont-scold-me-remembered/scripts/check_skill_trigger_descriptions.mjs dont-scold-me-remembered
```

扫描全局 Skill：

```bash
node tools/check_skill_trigger_descriptions.mjs C:\Users\39215\.codex\skills
```

脚本会提示 description 是否太短、太长、缺少强触发语言、缺少真实用户短语，或者把触发条件藏在正文里。

## FAQ

### 用户一骂就写规则吗？

不会。

骂人、生气、烦躁只会进入 `pending_failure`。只有问题明确后才会写规则。

### 用户没骂人，只是说“以后别再这样”，会触发吗？

会。

Skill 关注的是失败信号，不是脏话本身。

### AI 自己猜错问题怎么办？

用户后续澄清优先。

如果 AI 以为问题是“没测试”，但用户说“不是，是你没看指定路径”，那就记录路径规则。

### 会污染规则文件吗？

设计目标是避免污染。

它不会保存辱骂原文，不写事故流水账，相似问题更新原规则，新问题才新增。

## 版本

### v0.1.0

- 支持愤怒/生气/骂人/强烈不满触发 pending。
- 支持明确问题后写入项目规则。
- 支持相似规则更新而非重复叠加。
- 支持无规则文件时创建根目录 `AGENTS.md`。
- 支持 pending 长时间不明确后退出。
- 支持不保存辱骂原文。

### v0.1.1

- 强化 frontmatter `description`，把 `MUST use this skill` 和中文高频触发词前置。
- 新增“为什么没有激活 / 我骂人了为什么没触发”触发失败自检路径。
- 新增 `docs/SKILL_TRIGGER_STABILITY.md`，总结 Skill 条件触发稳定性规则。
- 新增 `tools/check_skill_trigger_descriptions.mjs` 和 Skill 内置 `scripts/check_skill_trigger_descriptions.mjs`，可扫描 Skill description 是否具备稳定触发条件。
