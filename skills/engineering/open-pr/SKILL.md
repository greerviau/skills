---
name: open-pr
description: Use when creating a pull request or writing or revising its title and description.
---

# open-pr

Write a pull request's title and body, then create it.

## Procedure

1. Diff against the base.
   The title and body describe the branch as it stands, not how it got there.
2. Title: conventional-commit form with a concise scope and summary, such as `fix(worktree): keep worktree alive until PR merges`.
3. Use the repo's PR template when one exists, in the root, `.github/`, `docs/`, or `.github/PULL_REQUEST_TEMPLATE/`, and omit sections with no useful content.
   Otherwise use the sections below, and only the ones that apply:
   - `## Problem`: the problem or request and what this PR does about it.
   - `## Changes`: what was done, grouped by behavior or component.
     Add a mermaid diagram when the PR changes how components interact, a state machine, or a data model.
   - `## Review focus`: up to three places that need human judgment, such as a design choice made without the user, or a risky change and the fact that makes it safe.
   - `## Evidence`: output or another artifact that shows the change works.
     A change to what users see always includes the screenshot table below, even under a repo template.
   - `## Testing`: test results, or the relevant tests that were not run and why.
   - `## Regressions`: known or plausible regressions to watch for.
4. Link the related issue when one exists: `Fixes #123` when the PR should close it, `Fixes owner/repo#123` for another repo, and `Related to #123` otherwise.
5. Keep the body to about 200 words, outside tables and diagrams, and check with `wc -w`.
   Cut what the diff already shows and details that go stale, such as counts and version bumps.
   Never claim verification you did not perform.
6. Create the PR ready for review unless the user asks for a draft.
   For a layer of a PR stack, open it with the stack's own commands and set this title and body with `gh pr edit`.

## Screenshots

```markdown
| Page or element | Before | After |
| --- | --- | --- |
| Settings, phone | ![Before](settings-before.png) | ![After](settings-after.png) |
```

- Use the same viewport, theme, and data within a row, and write "New" or "Removed" when one side does not exist.
  Add a phone or theme row only when the change looks different there.
- Crop to the changed element, and use the full page only when its layout changed.
- Show at most 8 rows and list the rest in one line.
- Use fixture data with no personal information.
- Capture a missing "before" from a temporary clone of the base branch.
- When the full app cannot run, render the changed screen alone with fixture data.
  When that also fails, give the error in place of the table.

Do not commit screenshots.
Save the body file and images in one temporary directory, reference each image by filename, and upload them after the PR is open (needs `gh` 2.99 or later):

```bash
gh pr edit <number> --body-file "$dir/body.md" --attach "$dir/settings-before.png" --attach "$dir/settings-after.png"
```

Confirm with `gh pr view <number> --json body` that no local image path is left, and start each later edit from that body.
