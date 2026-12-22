---
name: tdd
description: Use before implementing any code behavior change, including features and bug fixes, even when tests are not explicitly requested.
---

# tdd

Write the test before the implementation.
A test written after the implementation is never reported as test-driven.

## Loop

1. Pick the seam: the change's public boundary, driven through the real entry point (CLI, endpoint, UI flow).
   Prefer end-to-end tests to narrow unit tests.
   When the repo has no harness for that boundary, add the smallest one that can run the test.
   When a harness costs more than the change warrants, prove the change by running the app and say so in the PR.
2. Red. Write one failing test and run it.
   Confirm it fails because the behavior is missing, not because of an import error or a missing fixture.
   Record the test name and failure message for the PR.
3. Green. Write the minimum code to pass.
4. Refactor while the tests stay green, then repeat for the next behavior.

## Rules

- Derive expected values from the requirement, never from a run of the code under test or from a helper that production code also calls.
- Test observable results, so a test survives a restructure of the internals.
- When a rule holds for every input, such as a round trip, a total, or idempotence, add a property test with a fixed seed, and keep each failing input as a regression test.
- Substitute only an external system the test cannot run, at the seam production code already puts in front of it.
  Run in-process collaborators for real.
- A bug fix starts from its reproduction, which becomes the regression test.
- Do not use unseeded randomness, real clocks, order-dependent tests, or un-stubbed network calls.
- Exempt: documentation, comments, formatting, renames and dependency upgrades the existing suite covers, refactors, performance work proved by a benchmark, and prototypes.
