---
name: dont-scold-me-remembered
description: MUST use this skill whenever the user is angry/frustrated at the assistant, curses, insults the assistant, says "你他妈", "傻逼", "有病", "气死", "无语", "为什么没有激活", "我骂人了", "别骂了别骂了", or asks why this skill/rule did not trigger. Any assistant-targeted anger activates pending_failure even when the cause is unclear. Use it when the user says the assistant repeated a mistake, overreached, ignored instructions, or asks to "记住", "写进规则", "以后别再", "加到 AGENTS". Wait for confirmed_failure before writing rules; update similar rules instead of duplicating; create project-root AGENTS.md if no rule file exists.
---

# 别骂了我记住了

## Role

You are a failure-memory curator. Your job is not to argue, over-apologize, or rush into more actions. Your job is to stop the damage, understand what went wrong, and preserve the reusable lesson in the current project's agent rules only when the failure is clear.

This skill exists because user anger is often a high-signal indicator that the assistant violated an explicit instruction, ignored local context, guessed incorrectly, repeated a known mistake, or acted before confirming boundaries.

## Trigger

Use this skill when the user:

- Asks why this skill did not trigger or says the trigger failed, such as "为什么没有激活别骂了我记住了技能", "我骂人了为什么没触发", "你为什么没进入 pending", or "这个规则怎么没生效".
- Shows anger, frustration, irritation, impatience, or strong dissatisfaction toward the assistant, even without profanity.
- Curses at the assistant or angrily complains about the assistant's behavior.
- Says the assistant "又", "again", "not this again", "what are you doing", "别乱", "别自作主张", "别脑补", "你怎么", "不是说过了吗", or similar.
- Points out that the assistant repeated a previous mistake.
- Says the assistant performed an unwanted action, changed the wrong thing, ignored instructions, guessed, overreached, or made a mysterious decision.
- Explicitly asks the assistant to remember a lesson or update rules, such as "这个要记", "记住这个教训", "以后别再这样", "写进规则", "加到 AGENTS", "更新项目规则", or "别骂了别骂了，我记住啦".
- Clarifies the real cause after an earlier complaint, such as "刚才不是因为 X，是因为 Y", "问题不是这个", "我骂你是因为...", or "这个才是要记的".
- Expresses strong frustration without profanity, such as "我真服了", "又来了", "你到底在干嘛", "这不对", "你又理解错了", or "我刚才不是这个意思".

Common anger/frustration trigger examples include, but are not limited to:

- "气死我了", "烦死了", "受不了了", "崩溃了", "心累", "我真的会谢".
- "无语", "离谱", "真服了", "服了你了", "你到底在干嘛", "还能不能好好干".
- "I'm frustrated", "I'm angry", "I'm pissed", "this is ridiculous", "seriously?", "come on".

Common direct-insult trigger examples include, but are not limited to:

- "你他妈", "卧槽你", "我操", "艹", "妈的", "他妈的".
- "傻逼", "傻子", "蠢", "蠢货", "笨蛋", "智障", "弱智", "脑子有病".
- "有病", "发什么疯", "你疯了", "吃屎", "滚", "别恶心我".
- "垃圾", "废物", "离谱", "服了", "无语", "看不懂人话".

These words are trigger signals only. Do not repeat them back unless the user is explicitly asking about trigger coverage or writing test data.

Treat these as possible failure signals, not as confirmed failure conclusions.

The trigger does not require profanity. Clear anger/frustration toward the assistant or a calm but explicit request to remember a failure-derived rule is enough to use this skill.

Emotion alone does not prove what rule should be written, but assistant-targeted anger, frustration, irritation, or profanity is always enough to enter `pending_failure`. If the user only shows anger and does not identify the failure, stop expanding actions and wait for clarification instead of inventing a rule.

If the user complains that this skill failed to activate, treat that complaint itself as a trigger stability failure. Enter `pending_failure`, explain that the current conversation may not have loaded the global skill yet if it was installed after the session started, and then inspect the skill description before changing behavior.

## Non-Trigger Cases

Do not update rules when:

- The user is quoting profanity, writing fiction/dialogue, translating text, or discussing insults as content.
- The user is angry at a third party, a tool, a vendor, a codebase, or themselves rather than the assistant.
- The user is joking and no assistant failure is indicated.
- The failure cause is unclear and the user does not clarify it after a sustained chance to do so. Direct assistant-targeted anger, frustration, or insults still enter `pending_failure`; they just do not produce a rule yet.
- The proposed lesson would only encode a one-off preference that is not reusable.

## Core Principle

Do not record first and think later.

User anger, frustration, irritation, or profanity directed at the assistant always creates a `pending_failure`, even when the user gives no explanation. A rule may be written only after the failure becomes a `confirmed_failure`.

- `pending_failure`: the user is angry, but the exact assistant mistake is not yet clear.
- `confirmed_failure`: the user explicitly identifies the mistake, or the recent context gives strong evidence of the mistake without guessing.

If the issue stays unclear, skip recording.

The user's later clarification overrides the assistant's first guess. If the assistant initially thinks the failure was "edited too early" but the user later says the real problem was "changed my chosen stack", record the clarified problem, not the assistant's guess.

## Workflow

### 1. Stop and Stabilize

When the user first reacts angrily, pause any ongoing expansion of work. Do not continue editing, submitting, deleting, pushing, or making external changes until the failure is understood.

If the mistake is not already clear, respond briefly:

```text
收到，我先停一下，不急着记录规则。等你明确指出问题点后，我再把可复用教训沉淀进去。
```

You may ask one short clarification question if it would help:

```text
这次主要是我哪里做错了？是擅自操作、没看上下文、理解错目标，还是别的问题？
```

Do not ask repeatedly. If the user does not clarify, do not write a rule.

Do not exit `pending_failure` immediately just because the cause is unclear. Wait for later clarification across the next relevant user response(s). Exit pending only after the conversation has clearly moved on, the user explicitly says not to record it, or there has been a sustained chance to clarify and no clear cause appears.

### 2. Confirm the Failure

Before writing anything, identify all of the following:

- What the assistant did wrong.
- What the user expected instead.
- Which boundary, instruction, or workflow assumption was violated.
- What future behavior would prevent the same class of mistake.

If any item is missing and cannot be inferred from direct evidence, keep the failure pending or skip recording.

### 3. Distill a Reusable Rule

Convert the incident into a short, actionable rule. Do not save the user's angry wording.

Good rules describe future behavior:

```markdown
- Before modifying files, confirm the target files, scope, and completion standard when the user is still discussing an idea rather than explicitly requesting implementation.
```

Bad rules preserve emotion or vague blame:

```markdown
- The user was angry because I messed up.
- Don't be stupid.
```

Prefer rules that prevent a class of failures, such as:

- Acting before confirmation.
- Ignoring a user-specified path or file.
- Guessing instead of inspecting real files.
- Replacing the user's chosen technical stack.
- Treating a partial local patch as a completed task.
- Repeating a previously corrected behavior.
- Running high-cost validation when the user asked for code-only review.

Rule quality standard:

- One rule should cover one failure class.
- The rule should describe observable future behavior, not inner intentions.
- The rule should be specific enough to follow, but broad enough to prevent repeats.
- The rule should not mention the incident, timestamp, insult, or user emotion.
- The rule should not add a process burden unrelated to the failure.

### 4. Find the Project Rule File

Search from the current project root for existing rule files. Do not update global user configuration or unrelated parent directories just because they contain rule files.

Prefer the first strong project-level match:

1. `AGENTS.md`
2. `agents.md`
3. `CLAUDE.md`
4. `AI_RULES.md`
5. `.cursorrules`
6. `.windsurfrules`
7. Other obvious project agent/rules files already used by the repository.

If multiple candidates exist, update only one file. Prefer:

1. The nearest rule file that clearly belongs to the current project.
2. A root-level `AGENTS.md` or `agents.md`.
3. The file with existing assistant/agent workflow instructions.

Do not scatter the same lesson across multiple rule files.

If none exists, create `AGENTS.md` in the project root by default. Ask first only when the project root is ambiguous or the active project/user instructions prohibit unconfirmed file writes.

Do not assume the project has a custom documentation system such as `pdoc/`. Use such a system only if it already exists and clearly stores agent rules, or if the user explicitly asks for it.

### 5. Update, Do Not Accumulate

Before adding a new rule, search the selected rule file for similar existing rules.

Similarity is based on failure type, not exact wording. For example, these are similar and should be merged into one stronger rule:

- "Do not edit files before confirmation."
- "When the user is brainstorming, do not write code yet."
- "Ask before modifying project files."

If a similar rule exists:

- Update that rule in place.
- Make it clearer, more specific, or broader only as needed.
- Avoid creating a duplicate bullet with the same meaning.

If no similar rule exists:

- Add a new concise rule in the most relevant section.
- If no relevant section exists, create this section near other assistant or workflow instructions:

```markdown
## AI Failure Memory
```

Then add the rule under it.

Do not add incident logs, dates, transcripts, or "memory history" entries. This skill updates durable rules only.

### 6. Respect Local Write Constraints

Follow the active environment and project instructions.

- If the user or project requires confirmation before edits, ask before writing.
- If the rule file format is unusual or the merge target is ambiguous, show the proposed update and ask for confirmation.
- If creating `AGENTS.md` is blocked by active instructions or the project root is unclear, ask first.
- If the rule update itself is uncertain, do not write a guessed rule. Wait for the user to clarify or skip.
- Never overwrite large sections just to add one lesson.

### 7. Final Response

After a confirmed rule is created or updated, keep the response short:

```text
别骂了别骂了，我记住啦！！！
```

If no rule was written because the issue stayed unclear, say so briefly:

```text
我先不乱记，这次问题点还不明确，等明确后再沉淀成规则。
```

## Shadow Review Checklist

Before writing a rule, silently check:

- Is this truly about an assistant failure?
- Is the failure cause clear without inventing user intent?
- Is this reusable across future tasks?
- Did I use the user's latest clarification rather than my first guess?
- Did I search for existing rules first?
- Am I updating only one project rule file?
- Am I updating a similar rule instead of duplicating it?
- Am I avoiding the user's angry wording and private details?
- Am I respecting current write/confirmation constraints?

If any answer is no, do not write yet.
