# SELFTEST_REPORT_dont-scold-me-remembered

## Test Scope

Date: 2026-06-30

Target files:

- `dont-scold-me-remembered/SKILL.md`
- `dont-scold-me-remembered/evals/evals.json`
- `dont-scold-me-remembered/references/SKILL_TRIGGER_STABILITY.md`
- `dont-scold-me-remembered/scripts/check_skill_trigger_descriptions.mjs`

This self-test checks whether the skill is ready to move from local draft to global skill installation. It does not run browser automation or external model benchmarks.

## Static Checks

Result: PASS

- Frontmatter exists.
- `name` is `dont-scold-me-remembered`.
- `description` exists and puts strong trigger phrases at the front, including anger/frustration, Chinese insults, "为什么没有激活", and "我骂人了".
- Required sections exist: Role, Trigger, Non-Trigger Cases, Core Principle, Workflow, Shadow Review Checklist.
- Required concepts exist: `pending_failure`, `confirmed_failure`, anger, frustration, irritation, rule update, `AGENTS.md`, update-not-accumulate.
- `evals.json` parses successfully.
- Eval IDs are unique.
- All evals include `prompt` and `expected_output`.
- `SKILL.md` is UTF-8 without BOM.
- `evals.json` is UTF-8 without BOM.

- Local trigger-description checker: PASS, 0 warnings.
- Bundled trigger-description checker: PASS, 0 warnings.

Static score: 26/26 passed.

## Coverage Matrix

Result: PASS

| Coverage item | Eval IDs |
| :--- | :--- |
| Pending on unclear anger or insult | 4, 11, 13, 14 |
| Confirmed failure can write/update rule | 1, 2, 5, 8, 9, 12 |
| Non-trigger for quoted/creative profanity | 3 |
| Later clarification overrides assistant guess | 5, 9 |
| Similar rule updates instead of duplicate append | 6 |
| Create project-root `AGENTS.md` when no rule file exists | 7 |
| Pending exits only after sustained unclear state or explicit move-on | 14 |
| Avoid storing or repeating insult text | 2, 11, 12 |
| Trigger failure complaint activates the skill | 15 |
| Screenshot-style anger plus repeated wrong action | 16 |

## Manual Scenario Review

Result: PASS

The 16 eval prompts cover the important release-risk branches:

- Direct insults without a stated cause enter `pending_failure` but do not write rules.
- Clear anger/frustration without profanity enters `pending_failure`.
- Explicit "write this into rules" triggers even without profanity.
- Later user clarification replaces the assistant's initial guess.
- Similar rules are updated in place instead of duplicated.
- Missing project rule files create root `AGENTS.md`.
- Creative/quoted profanity does not trigger rule writing.
- Pending state can expire when the user cannot clarify and moves on.
- Complaints that the skill failed to activate are themselves trigger-stability failures.
- Strong screenshot-style insult + "why do you keep doing X" enters pending and investigates the repeated wrong action.

## Risks

Remaining risk is mainly trigger calibration and session loading:

- The description is intentionally broad, so it may activate on some frustrated messages that are not ultimately rule-worthy.
- The skill mitigates this by using `pending_failure` first and requiring `confirmed_failure` before writing.
- Newly installed global skills may not be visible to already-open conversations; start a new session or refresh before judging automatic trigger behavior.
- Actual global-skill behavior should still be observed after installation because trigger selection depends on the host agent's skill-routing behavior.

## Verdict

READY_FOR_LOCAL_GLOBAL_INSTALL_V0_1_1

The skill is ready to install globally as a v0.1 candidate. It should be monitored in real use for false positives, but the current design has the key safety rails needed for release:

- Broad emotional trigger.
- Strong trigger phrases front-loaded in `description`.
- Delayed confirmation before recording.
- Rule update instead of duplicate accumulation.
- Project-local rule file discovery.
- No insult transcript storage.
- Trigger-stability failure path for "why didn't this skill activate?".
