---
name: token-efficient-work
description: Reduce repeated context and noisy command output in Sababar Transport without hiding failures or project decisions.
---

# Token-efficient work

- When the project RTK hook is active, run routine commands normally and let the hook condense their output. For an unhooked shell, check whether `rtk` is available and prefix routine Git, npm, and .NET commands with it. If unavailable, use focused commands and normal verbosity. Keep full output when diagnosing a failure or when a report needs complete test or coverage details.
- For codebase questions, use the existing Graphify skill when a graph is already available or when the question needs a cross-file map. Prefer a focused search for a small lookup. Do not add a second code graph or reread broad file sets when the existing map answers the question.
- When handing work to a fresh session, write a compact `.agents/HANDOFF.md` with the goal, confirmed decisions, files changed, checks and results, remaining work, and the next concrete step. Replace stale handoff content instead of keeping a transcript. Never put credentials, personal data, or raw production records in it; delete the file when the handoff is no longer useful.
- Summarize command results with the outcome and material errors. Do not suppress errors or omit validation limitations just to shorten output.
