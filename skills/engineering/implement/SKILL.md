---
name: implement
description: Use for any request to implement a feature, fix a bug or issue, resolve a ticket, or execute a plan or spec in a Git repo, including "ship a PR" and work delegated from another thread. Use before editing code. Not for review-only or refactor-only requests.
---

# implement

Implement the request in the current checkout, build behavior changes test-first, and open a PR.
The request can be a one-line prompt, an issue, a ticket, or a spec.
Do not require an issue and do not create one.

## 1. Ground

Read the request, the code it touches, and the repo's `CODING-STANDARDS.md` and `GLOSSARY.md` when they exist.
List every requested outcome, including the acceptance criteria in a linked issue or spec.
Splitting work across PRs does not narrow the request.
Follow a provided plan or spec exactly.
For a bug, reproduce it the way a user hits it before changing code.
For a change to what users see, screenshot each affected page or element before editing.
Before adding a function or dependency, search the repo for one to call or extend.
When the approach is uncertain, settle it with a throwaway experiment.

## 2. Select a branch

Work in the current checkout.
Do not create, switch, or remove worktrees; the user or their tool manages them.
On the default branch, create a `feat/` or `fix/` branch before editing.
Otherwise keep the current branch and its commits.
Keep uncommitted changes you did not make out of your commits, and never stash, reset, or check out over them.

## 3. Build

For each behavior change, write a failing test, confirm it fails because the behavior is missing, then write the minimum code to pass.
When a new test harness would cost more than the change warrants, prove the change in the running app and say so in the PR.
Delete the code, tests, config, and docs the change makes dead or redundant.
Run the linter, the typechecker, and the affected tests.
Exercise a change with a runtime surface through its real entry point.
Update the comments and documentation the change makes stale.

## 4. Review

Commit, then have a fresh subagent review the diff against the PR's base, which is the branch below it in a stack.
Run it on a model from a different provider than the one that wrote the change, or the same provider when no other is available.
The user's choice of reviewer overrides this.
Give it the base ref and the request, and leave out the conversation that produced the change.
When no reviewer can start, review the diff yourself and state in the PR that independent review did not happen.

Fix each finding within the requested change and rerun the affected tests.
Reject a finding that misreads the change's intent or guards against a case you checked and that does not occur, and give the reason in the final report.
When a second review finds more defects of the same kind, narrow the design to what the request needs instead of patching each case.

## 5. Validate the final commit

Update the branch from its base.
Run the full test suite once, on the final commit.
When CI runs the same suite, let CI do it.
For a change to what users see, retake the step 1 screenshots with the same viewport, theme, and data, and add any new page or element.
Map each requested outcome to its implementation and its proof.

## 6. Open the PR and watch CI

When the user asks to push to the default branch, push there after step 5, wait for the checks on that push, and finish without a PR.
Otherwise open the PR after step 5.
Do not open one, draft or ready, to hold work in progress.
When the branch builds on another unmerged PR's branch, add the PR to that stack with the stack's own commands, not `gh pr create`.

Wait for the required and expected checks, using the host's supported wait mechanism.
Read the required checks, workflow triggers, and path filters to know which to expect, and skip the wait when there are none.
When a required check cannot trigger, report the configuration blocker.
Confirm that GitHub reports the PR as mergeable before you finish.
On a conflict, update from the base, resolve it, repeat step 5, and push.

After the PR is open, push only conflict resolutions, fixes for failing checks, and fixes for reviewer or user feedback, with each round batched into one push.
After three failed fixes for the same check, confirm the root cause with a reproduction before the next push.
When that fix also fails, stop and report the failure and what you ruled out.
When the failure predates the change, ask the user how to proceed. When no user can answer, report it and stop.

Finish when every requested outcome is covered and validation passes on the final commit, or report what is blocked.
