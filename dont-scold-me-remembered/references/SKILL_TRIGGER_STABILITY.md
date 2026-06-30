# Skill 条件触发稳定性指南

> 解决“Skill 明明写了规则，但用户说到条件时没有稳定触发”的问题。

## 先说结论

Skill 的自动触发主要看 `SKILL.md` frontmatter 里的 `description`。

很多 Skill 触发不稳，不是正文没写清楚，而是触发器还没读到正文之前，就已经决定“不用这个 Skill”了。

所以触发条件必须写在：

```yaml
---
name: your-skill
description: ...
---
```

而不是只写在正文的 `## Trigger` 里。

## 两类常见失败

### 1. 新装 Skill 当前会话没加载

如果 Skill 是刚复制到全局目录的，当前已经打开的会话可能还没有把它加入 available skills。

表现：

- 用户明确说了触发词
- 但模型完全没有提到该 Skill
- 当前系统 Skill 列表里也看不到新 Skill

解决：

- 新开一个 Codex 会话
- 或刷新/重启让全局 Skill 重新加载

这是加载问题，不是 Skill 正文问题。

### 2. 已加载 Skill 触发仍不稳

这通常是 `description` 写法问题。

典型坏写法：

```yaml
description: Helps improve project rules.
```

模型看不出来什么时候必须用它。

更好的写法：

```yaml
description: MUST use this skill whenever the user angrily complains, curses at the assistant, says "你他妈", "傻逼", "气死", "无语", "为什么没有激活", or asks to "写进规则". Enter pending_failure first; wait for confirmed_failure before editing rules.
```

## 稳定触发公式

一条稳定的 `description` 应该包含四段：

```text
MUST use this skill when [场景]
Trigger phrases include [真实用户会说的话]
Do [第一步行为]
Do not [最关键的误行为]
```

例如：

```yaml
description: MUST use this skill whenever the user shows anger/frustration toward the assistant, curses, says "你他妈", "傻逼", "气死", "为什么没有激活", or asks to "写进规则". Enter pending_failure first; do not write a rule until the failure is confirmed.
```

## 写 description 的规则

### 规则 1：最强触发词必须前置

不要把关键触发词藏在 500 字以后。

前 200-300 字应该出现：

- MUST use this skill
- when / whenever
- 真实触发短语
- 第一动作

### 规则 2：不要只写抽象能力

差：

```yaml
description: A skill for failure memory.
```

好：

```yaml
description: MUST use this skill when the user is angry at the assistant, says "我骂人了为什么没触发", "你又犯错", or asks to write a lesson into AGENTS.md.
```

### 规则 3：中英文触发都要写

如果用户主要用中文，description 里必须有中文原话。

只写：

```text
anger, frustration, complaint
```

不如写：

```text
"气死我了", "无语", "你到底在干嘛", "别自作主张"
```

### 规则 4：把“自检失败”也写成触发

如果用户说：

```text
为什么这个 Skill 没触发？
```

这本身就是触发稳定性问题，也应该触发对应 Skill。

### 规则 5：正文 Trigger 是补充，不是入口

`## Trigger` 可以写得详细，但它是 Skill 被加载之后才读到的。

触发入口一定要在 `description` 里。

## 最小检查表

发布前检查：

- `description` 是否存在？
- 前 300 字是否说明必须使用？
- 是否包含真实用户短语？
- 是否包含中文触发词？
- 是否说明第一步行为？
- 是否避免只写抽象能力？
- 是否覆盖“为什么没触发”这种自检反馈？
- 新装后是否用新会话测试？

## 本仓库脚本

运行：

```bash
node tools/check_skill_trigger_descriptions.mjs dont-scold-me-remembered
```

也可以扫描全局 Skill：

```bash
node tools/check_skill_trigger_descriptions.mjs C:\Users\39215\.codex\skills
```

脚本会检查：

- frontmatter 是否存在
- `name` / `description` 是否存在
- description 是否太短或太长
- 是否有强触发语言
- 是否有真实触发例子
- 是否把关键状态写进 description

## 对 dont-scold-me-remembered 的特殊结论

这次截图里的问题有两层：

1. 如果截图会话是在安装 Skill 前打开的，那当前会话没有加载新全局 Skill，无法自动触发。
2. 原 description 虽然语义正确，但最强中文触发词没有足够靠前，对中文辱骂/“为什么没激活”这种场景不够硬。

已经采取的修复：

- description 开头改成 `MUST use this skill whenever...`
- 把 `"你他妈"`, `"傻逼"`, `"有病"`, `"气死"`, `"无语"`, `"为什么没有激活"`, `"我骂人了"` 放到 frontmatter 前部
- 增加 “用户抱怨 Skill 没触发” 的触发规则
- 增加对应 eval 用例

