---
name: transport-testing
description: Write, review, and debug Sababar Transport tests for C# domain rules, ASP.NET Core endpoints, and React user flows. Use when adding behavior, fixing regressions, or reporting test coverage.
---

# Transport testing

1. Read AGENTS.md, the relevant acceptance criteria, and the closest existing tests. For a bug, capture the failing behavior before fixing it when feasible.
2. Pick the smallest layer that can prove the rule. Use NUnit for calculations and state transitions, API integration tests for validation, authorization and persistence, and browser tests for visible workflows such as Excel preview, filters and dialogs. Avoid repeating every domain case in the browser.
3. Keep tests independent and deterministic. Use synthetic fixtures and fresh state. Control the clock for date-dependent behavior. Stub external services at the boundary; never send real payments or use production credentials.
4. Name each test for its scenario and expected result. Use Arrange–Act–Assert and NUnit `[TestCase]` for meaningful input variants. Compute expected values from the requirement, not from production helpers. Check externally visible results and check that rejected requests leave data unchanged where applicable.
5. For React, assert visible text, accessible roles, and outcomes. In browser automation use role or label locators and retrying assertions; avoid CSS selectors tied to layout and fixed sleeps. Use the configured browser workflow for smoke checks. A manual or agent-driven browser check is not an automated regression test.

## Run and review

- Run the smallest relevant NUnit fixture first: `dotnet test tests/Transport.Tests --filter FullyQualifiedName~SettlementTests`. Substitute the affected fixture.
- For a stage report, run `dotnet test tests/Transport.Tests --collect:"XPlat Code Coverage" --results-directory TestResults`. Record pass/fail/skip counts, line and branch coverage, measured assemblies, and remaining gaps in TEST-COVERAGE.md.
- For React changes, start with `npm --prefix ui run quality`. Validate affected workflows separately; lint and build do not cover browser behavior.
- In review, ask whether the test fails if the business rule breaks, runs alone, and diagnoses the failure. Check the most relevant boundaries: Excel row numbers and leading zeroes, organization scope, and exact rial amounts. Use these only where the feature calls for them.

References: [NUnit TestCase](https://docs.nunit.org/articles/nunit/writing-tests/attributes/testcase.html), [Testing Library principles](https://testing-library.com/docs/guiding-principles/), [Playwright best practices](https://playwright.dev/docs/best-practices).
