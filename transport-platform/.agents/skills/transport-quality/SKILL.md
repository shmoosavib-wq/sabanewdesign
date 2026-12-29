---
name: transport-quality
description: Apply the Sababar Transport standards when implementing or reviewing a feature and when reporting test coverage.
---

1. Read the project AGENTS.md and the relevant legacy flow, specification and fixtures.
2. Keep API endpoints responsible for HTTP and application modules responsible for business decisions. Keep storage behind the owning module. Add abstractions when a real boundary needs one.
3. Give each component a single responsibility. Split a file when unrelated concerns change independently; use about 150–250 lines as a review signal, not a hard limit. Favor explicit names and early exits. Comment non-obvious business rules, constraints and tradeoffs.
4. Check permissions and inputs on the server. Keep secrets and personal data out of logs and test fixtures. Use synthetic data by default.
5. Add tests for observable behavior and failure paths. Run the test command in README. Report tests passed, line and branch coverage, measured scope and untested paths. Update the coverage report for each delivered stage.
