---
name: review
description: Use when reviewing a code diff, branch, commit, or pull request, including independent review before shipping.
---

# review

Review a diff, branch, or PR and report ranked findings with a ship or don't-ship call.
Review the diff, not the whole codebase, and mark a defect you notice elsewhere as outside the diff.
This skill does not apply changes.

## Procedure

1. Scope the diff: working tree, branch against base, or GitHub PR.
2. Correctness. Read the changed code for bugs, missed cases, and broken callers.
   Follow the change past where a symbol search stops: the source of each library call it changes, at the pinned version and any local patch, and data that crosses a boundary, such as API responses, DB columns, config keys, and other languages reading the same bytes.
   Trace each untrusted input to where it is used, such as SQL, a shell command, a file path, HTML, or a URL fetch, and confirm that each new route or action checks authorization.
   Prove each finding with a run against the real code, and report the command and its output, or mark the finding unproven.
   Write repro scripts outside the reviewed tree.
3. Mechanical checks. Run them in parallel with step 4 through a subagent when one is available.
   - Run the repo's linter.
     A new violation is a finding.
   - Run the tests the change affects.
     When the review stands alone instead of running as a step of an implementation, also check the full suite's result on the reviewed commit, from CI or a local run.
   - Confirm a test exercises each behavior change, then run `scripts/tests_fail_on_base.sh <base> '<test paths>' -- <test command>`.
     The script reads commits, so for uncommitted work commit the changes in a scratch copy first.
     An added test that passes on the base is a finding.
     One that only errors there, such as a missing import, is unproven by this check.
   - Pick the added tests that guard the riskiest behavior, or that the base check left unproven.
     In a scratch copy of the reviewed code (`wt="$(mktemp -d)/head" && git worktree add --detach "$wt" <head>`), confirm each one passes, break only the behavior it claims to cover, and rerun it.
     A test that still passes is a finding, and one that fails for another reason, such as a setup error, is unproven.
     Remove the copy afterward (`git worktree remove --force "$wt"`).
   - When `gitleaks` is installed, scan a branch or PR with `gitleaks git --redact --log-opts='<base>..<head>' .`.
     For a working tree, run `gitleaks git --staged --redact .`, `gitleaks git --pre-commit --redact .`, and `git ls-files -o --exclude-standard -z | xargs -0 -n1 gitleaks dir --redact`.
     Otherwise search the added lines for credentials.
     A real credential is a don't-ship finding, and the report never prints its value.
   - Check added tests for unseeded randomness, real clocks, order dependence, and un-stubbed network calls.
   - Check the diff against the repo's `CODING-STANDARDS.md` and `GLOSSARY.md` when they exist.
     An added comment that restates the code is a finding.
4. Structure. Judge with these lenses and cite the one a finding breaks:
   - Depth: a module hides substantial functionality behind a narrow interface.
     When inlining it into its callers would remove its complexity, it is a pass-through.
   - Information hiding: a fact every caller must know to call something safely is a leak.
   - Seam: a new seam needs two adapters, usually production and a test substitute.
   - Error elimination: prefer making the precondition for an error impossible to adding an error branch.
   - Smallest sufficient change: the change fully solves the problem with the least new structure, extends an existing mechanism before adding a parallel one, and deletes what it makes dead.
   - Navigability: a concept lives in one place under its glossary name, and code that changes together lives together.
5. Conformance. Compare the diff with its linked issue or spec, or one the user supplies, and report missing requirements and out-of-scope additions.
   When none exists, say conformance was not assessed.
   Never reconstruct a spec from the diff.
6. Report findings most severe first, one or two sentences each with the location, the fix, and the proof or the word "unproven".
   When the change looks risky, state the fact that makes it safe, with its proof.
   End with the ship or don't-ship call.
   Include no summary of the diff and no list of checks that passed.
