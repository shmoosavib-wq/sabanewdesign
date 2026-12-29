---
name: security-guidance
description: Review security boundaries in Sababar Transport changes, especially tenant access, imports, secrets, and payment state.
---

# Security guidance for Sababar Transport

Use this skill when changing or reviewing API, domain, persistence, worker, import/export, authentication, or payment-related code.

- Treat every request, imported cell, callback, and persisted value as untrusted. Validate type, size, range, and allowed state at the owning server-side boundary. Keep SQL parameterized through EF Core or parameters; never concatenate user input into SQL, shell commands, or file paths.
- Enforce organization ownership and permission checks on the server for reads, writes, reports, exports, and background jobs. Do not treat possession of an ID, a selected UI organization, or a business relationship as authorization.
- Keep passwords, tokens, provider credentials, IBANs, national identifiers, and raw provider payloads out of source control, logs, errors, and test fixtures. Use synthetic data in tests, redact operational diagnostics, and resolve credentials through the configured secret store.
- For payment work, preserve idempotency and legal state transitions under concurrency. A timeout or lost response is an unknown result: query the provider with the same stable reference before considering another send. Do not let duplicate or out-of-order callbacks undo a final state.
- For file handling, enforce size and format limits, reject unsafe paths, and avoid executing or trusting spreadsheet formulas. Keep previews non-mutating until explicit confirmation and report row-level errors without exposing unrelated data.
- Prefer existing framework protections and project boundaries. Add a dependency or a new security mechanism only when the change needs it.
- When reporting a finding, state the affected file and flow, the attacker or failure condition, and the practical impact. Separate confirmed issues from questions that need runtime or deployment evidence.
