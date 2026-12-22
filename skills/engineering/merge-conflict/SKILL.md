---
name: merge-conflict
description: Use when resolving Git merge or rebase conflicts, including conflicts encountered during other work.
---

# merge-conflict

Resolve a Git merge or rebase by the intent of each side: keep both where they are compatible, and where they are not, choose the behavior the target branch and the repo's policy require.

1. Identify the operation in progress, the target branch, and every unmerged path.
   When no operation is active, follow the repo's policy, or rebase a private branch and merge a shared or reviewed one.
   Do not switch methods after conflicts appear.
2. For each conflict, find why each side changed: the versions against the merge base (`git diff :1:<path> :2:<path>` and `git diff :1:<path> :3:<path>`, for the stages `git ls-files -u` lists), the commits (`git log --left-right --merge -- <path>`), and their PRs and issues.
   In a rebase, `ours` is the target branch plus the commits already replayed, and `theirs` is the commit being replayed.
3. Resolve by behavior. Do not add new behavior to make a hunk compile, and take a whole file from one side only when all of it belongs to that side.
   When both behaviors satisfy the policy and the choice changes a public interface, migration, data format, or security boundary, ask the user. When no user can answer, stop before that hunk and report the decision.
4. Read each resolved file in full, regenerate generated files and lockfiles, and stage the resolved paths.
   Confirm that `git diff --cached` shows no unrelated change and `git diff --cached --check` reports no markers.
5. Run the linter, the typechecker, and the tests the resolution affects, even when the conflict looks documentation-only.
   Fix only failures the resolution caused.
6. Continue the operation, repeating steps 2 to 5 at each conflict, and rerun the checks on the final tree when later commits replayed after them.
   Never use `--skip` or `--abort` to get past a conflict you do not understand.

Report the resulting commit, the behavior you kept or dropped for each incompatible hunk, and the check results.
