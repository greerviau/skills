---
name: tdd
description: Use before implementing any code behavior change, including features and bug fixes, even when tests are not explicitly requested.
---

# tdd

Write the test before the implementation, every time.
Writing the implementation first and the test afterward is not test-driven and is never reported as such, including when the implementation already exists.

## Loop

1. Pick the seam. Attach the test at the change's public boundary and drive the real entry point (CLI, endpoint, UI flow). Weight tests toward end to end over narrow unit tests.
2. Build the harness first when none exists: the fixture, runner, or driver for the seam, in its own commit. A missing harness is not an exemption.
3. Red. Write one failing test for the desired behavior and run it. Confirm it fails because the behavior is missing, not because of an import error or a missing fixture. Record the test name and failure message for the PR.
4. Green. Write the minimum code to pass.
5. Refactor while the tests stay green.
6. Repeat per behavior.

## Rules

- Commit your change, then check each test against two separate edits, and revert each one before the next step. Break the behavior (return a wrong value, skip an effect, or do it twice), and the test must fail. Restructure the internals while keeping every observable result, and the test must pass. Rewrite or delete a test that fails either check.
  Keep uncommitted changes you did not make out of that commit, and never stash, reset, or check out over them.
- Derive expected values from the requirement, never from a run of the code under test or from a helper that production code also calls.
- When a rule holds for every input, such as a round trip, a total, or idempotence, add a property test with a fixed seed, and keep each failing input as a regression test.
- Substitute only an external system the test cannot run, such as a third-party API, and only at the seam production code already puts in front of it.
  Run the code under test and its in-process collaborators for real.
- A bug fix starts from its reproduction, which becomes a regression test that fails before the fix and passes after.
- Changes with no behavior to test are exempt: documentation, comments, formatting, and renames the existing suite covers. Changes another guard proves are also exempt: dependency upgrades (the existing suite), refactors (characterization tests), performance work (a benchmark), and prototypes (discarded).
- Flakiness is a defect. Do not use unseeded randomness, real clocks, order-dependent tests, or un-stubbed network calls.
