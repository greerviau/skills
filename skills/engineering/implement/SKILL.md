---
name: implement
description: Use for any request to implement a feature, fix a bug or issue, resolve a ticket, or execute a plan or spec in a Git repo, including "ship a PR" and work delegated from another thread. Use before editing code. Not for review-only or refactor-only requests.
---

# implement

Implement the request in the current checkout, build behavior changes test-first, and open a PR.
The request can be a one-line prompt, an issue, a ticket, or a spec. Do not require an issue and do not create one.

## 1. Ground

Read the request and the code it touches. Read the repo's `CODING-STANDARDS.md` and `GLOSSARY.md` when they exist, and use the glossary's terms verbatim.
Identify every requested outcome, including the acceptance criteria in a linked issue or spec.
Splitting work across PRs does not narrow the original request.
For a bug, reproduce it end to end the way a user hits it before changing code.
For a change to what users see, screenshot each affected page or element before editing.
When the approach is uncertain, answer the question with a throwaway experiment before building.
Follow a provided plan or spec exactly.

## 2. Select a branch

Work in the current checkout. Do not create, switch, or remove worktrees; the user or their tool manages them.
When the checkout is on the default branch, create a `feat/` or `fix/` branch before editing.
Otherwise keep the current branch, its changes, and its commits.

## 3. Build test-first

Every behavior change is test-driven: write a failing test at the real entry point, confirm it fails because the behavior is missing, write the minimum code to pass, then refactor under green.
Record each red run's test name and failure message for the PR.
Run the typechecker and the test file you are changing after each edit.
Delete the code, tests, config, and docs the change makes dead or redundant.

## 4. Validate

Run the linter, the typechecker, and the full test suite.
When CI runs the suite and the machine is short on resources, run the affected tests locally and rely on CI for the rest.
Exercise a change with a runtime surface end to end through its real entry point.
For a change to what users see, retake the step 1 screenshots on the final version.
Audit every comment the change adds and every documentation surface it touches, and rewrite what went stale.
Before opening the PR, map each requested outcome to its implementation and verification.
Report blocked outcomes and user-approved scope changes without describing unfinished scope as complete.

## 5. Review

Commit, then have a fresh subagent that did not write the change review the diff against `origin/<default-branch>` when delegation is available and permitted.
Run the reviewer on a model from a different provider than the model that wrote the change, unless the user selects a reviewer.
When no other provider is available, use a model from the same provider.
Pass it the base ref and the request, and leave out the conversation that produced the change.
When delegation is prohibited or no reviewer can start, review inline and state in the PR that independent review remains unperformed.
Continue other validation and report the restriction.
Fix every finding in the change, then rerun step 4. Reject a finding when it misreads the change's intent or guards against a case that does not occur, after checking whether the case occurs. Give the reason in the final report.
When a second review finds more defects of the same kind, narrow the design to what the request needs instead of patching each case.
Fix every lint error, failing test, and flaky test the change causes.
Leave defects outside the change unfixed, including pre-existing lint errors and test failures.
List them for the user and ask which to open as GitHub issues. When no user can answer, list them in the final report.

## 6. Open the PR and watch CI

When the user asks to push to the default branch, complete steps 4 and 5, then push there instead of opening a PR.
Otherwise open the PR only after step 5's findings are fixed and step 4 passes on the final commit.
Before opening it, fetch the base branch. When the base has moved, update the branch from it and rerun step 4.
Do not open a PR, draft or ready, to hold work in progress.
Push, open the PR, and link the related issue whenever one exists. Use a closing reference when the PR should close it.
When the branch builds on another unmerged PR's branch, open the PR as a layer of that PR stack with the stack's own commands, not `gh pr create`.
Link specs, plans, and other files only when they are committed and have a remote URL PR readers can access. Omit local paths, uncommitted files, and unpushed branches; summarize relevant details in the PR instead.
Inspect workflow event triggers and path filters, required checks, and checks on the pushed PR head.
Workflow files with only manual or release triggers do not imply PR checks will appear.
Wait for checks that are required or expected for this PR, using the host's supported wait mechanism.
When a required check cannot trigger, report the configuration blocker instead of waiting for it to appear.
When no checks are expected and none are pending or required, report that state and skip the wait.
Once the PR is open, push only fixes for failing checks and for feedback from reviewers or the user, and batch each round of fixes into one push.
On failure caused by the change, investigate, fix, and push until it passes.
When the failure predates the change, stop and ask the user how to proceed. When no user can answer, report the failure and stop.
Before finishing, confirm that GitHub reports the PR as mergeable, and resolve any conflict.
Finish when the requested outcomes are covered, required validation passes, and the PR is open.
Report any blocked outcome or validation without claiming completion.
Do not keep watching the PR after its checks finish, or when no checks are expected.
