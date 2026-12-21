---
name: review
description: Use when reviewing a code diff, branch, commit, or pull request, including independent review before shipping.
---

# review

Review a diff, branch, or PR and report ranked findings with a ship or don't-ship call.
Review that diff, not the whole codebase. Report every defect you see, including incidental ones, mark incidental ones as outside the diff, and ask the user which to open as GitHub issues.
This skill reviews and does not apply changes.

## Procedure

1. Scope the diff: working tree, branch against base, or GitHub PR.
2. Correctness. Read the changed code for bugs, missed cases, and broken callers.
   Follow the change past where a symbol search stops: the source of each library call it changes, at the pinned version and any local patch, and data that crosses a boundary, such as serialized fields, API responses, DB columns, wire formats, config keys, feature flags, and other languages reading the same bytes.
   Trace each untrusted input the diff handles to where it is used, such as SQL, a shell command, a file path, HTML, or a URL fetch, and confirm that each new route or action checks authorization.
   When the change looks risky, name the fact that makes it safe.
   Prove each correctness finding and that fact with a run against the real code: a failing test, a repro script, or command output that shows the behavior. Report the command and its output with the finding, or mark the finding unproven.
   Write repro scripts and tests outside the reviewed tree, in the OS temporary directory or a scratch copy.
3. Mechanical checks. Delegate these checks in parallel with step 4 when delegation is available and permitted.
   When already running as a child reviewer, or when another child cannot start, run the checks yourself:
   - Lint: run the repo's linter. Any new violation fails.
   - Tests: run the suite.
     When CI runs it for this change and the machine is short on resources, run the affected tests and read CI's result for the rest.
     Confirm the diff adds or updates tests that exercise the change.
   - Test-first: run `scripts/tests_fail_on_base.sh <base> '<test paths>' -- <test command>`.
     Each added test must fail an assertion on the base, and one that passes there is a finding.
     A test that only errors on the base, such as an import, collection, or missing-symbol error, is unproven by this check and rests on the mutation check.
     Skip documentation-only, formatting-only, and rename-only changes.
   - Mutation: make a scratch copy of the reviewed code (for a branch or PR, `wt="$(mktemp -d)/head" && git worktree add --detach "$wt" <head>`) and confirm each added test passes there.
     For each added test, restore the copy to the reviewed state (`git -C "$wt" checkout -- .` for a worktree), break the behavior the test claims to cover (return a wrong value, skip an effect, or do it twice), and rerun that test.
     The test must fail an assertion about that behavior.
     A test that still passes is a finding.
     An import, collection, setup, or unrelated failure leaves the test unproven, so report it as unproven.
     Remove the copy afterward (`git worktree remove --force "$wt"`).
   - Secrets: when `gitleaks` is installed, scan a branch or PR with `gitleaks git --redact --log-opts='<base>..<head>' .`.
     Scan a working tree from the repo root with all three of these:
     `gitleaks git --staged --redact .` for staged changes, `gitleaks git --pre-commit --redact .` for unstaged changes, and `git ls-files -o --exclude-standard -z | xargs -0 -n1 gitleaks dir --redact` for untracked files.
     When `gitleaks` is not installed, search the added lines for credentials.
     A real credential is a don't-ship finding, and the report never prints its value.
   - Flakiness: grep added tests for unseeded `random`, real clocks (`now()`, `sleep`), order dependence, and un-stubbed network.
   - Repo rules: check the diff against the repo's `CODING-STANDARDS.md` and `GLOSSARY.md` when they exist. Grep added identifiers for abbreviations and for synonyms of glossary terms. List the comments the diff adds with `git diff <base>..HEAD | grep -E -C2 '^\+.*(#|//|/\*|--|<!--)'`, which over-collects on purpose, and settle each against the surrounding code. A comment that restates the code, carries an example, or references this repo's issue or PR number is a finding.
4. Structure. Judge with these lenses and cite the one a finding breaks:
   - Depth: a **deep module** hides substantial functionality behind a narrow interface.
     Apply the deletion test: inline the module into its callers in your head.
     If its complexity disappears, it is a pass-through that adds a name and no depth.
     If the complexity reappears in each caller, it earns its place.
   - Information hiding: a fact every caller must know to call something safely is a leak. A leak repeated across callers means the boundary is misplaced.
   - Seam: tests attach at the real entry point, where behavior can be substituted without editing the code behind it. A seam inside a helper tests mechanics, and one only at the process boundary forces every test to drive the whole system.
     A new seam needs two adapters, usually production and a test substitute.
     A seam with one adapter is indirection.
   - Error elimination: ask whether the precondition that produces an error can be made impossible before accepting a new error branch.
   - Smallest sufficient change: the change fully solves the problem with the least new structure. A change that only patches the symptom fails.
   - Subtraction: the diff deletes the code, tests, config, and docs it makes dead or redundant.
   - Reuse: an existing mechanism is extended before a parallel one is added.
   - New concepts: when a concept enters the design, the interfaces around it are re-derived instead of keeping the old shape for compatibility.
   - Navigability: a concept lives in one place under its glossary name, and code that changes together lives together.
5. Conformance. Find the originating issue or spec: a linked issue, a spec path in the PR body, or one the user supplies. When none resolves, write "no originating spec located, conformance not assessed" and skip this step. Never reconstruct a spec from the diff. Otherwise report scope drift, missing requirements, and out-of-scope additions.
6. Report findings most severe first, one or two sentences each naming the location and the fix, followed by the proving command and its output or the word "unproven". Put the fact that makes a risky change safe next to the ship call. Include no summary of the diff, no list of checks that passed, and no closing restatement. End with the ship or don't-ship call.
   When no user can answer and the review runs as a gate, emit a machine-readable verdict followed by the ranked findings.
