---
name: open-pr
description: Use when creating a pull request or writing or revising its title and description.
---

# open-pr

Write a pull request's title and body, then create it.

## Procedure

1. Diff against the base to see what changed. The title and body describe the branch as it stands, not how it got there.
2. Title: conventional-commit form, `feat(...)` or `fix(...)`, with a concise scope and summary, such as `fix(worktree): keep worktree alive until PR merges`.
3. Link the related issue whenever one exists.
   Use a closing reference in the body such as `Fixes #123` when the PR should close it.
   A same-repository reference closes the issue when the PR merges into the default branch; the branch name alone does not.
   Use `Fixes owner/repo#123` for another repository, and `Related to #123` when the PR should not close it.
   Link a spec, plan, or other file only when it is committed and has a remote URL that PR readers can access.
   Do not link a local path, an uncommitted file, or an unpushed branch. Summarize the relevant details in the PR when no readable URL exists.
4. Find a matching PR template in the repository root, `.github/`, `docs/`, or `.github/PULL_REQUEST_TEMPLATE/`.
   Use its section order and prompts, retain template-specific sections, and omit standard sections that have no useful content for this PR.
   Format standard sections with the built-in template's headings and keep the Evidence format below when you include Evidence.
   When no matching template exists, read [references/pr-template.md](references/pr-template.md) and fill it in.
   - Problem / request: the problem or requested feature and what this PR does about it.
   - Changes: a short summary of what was done, grouped instead of file by file. When the PR changes how components interact, a state machine, or a data model, include a mermaid diagram of the result, taken from the spec when it has one.
   - Review focus: include this section when parts of the change need human judgment.
     List up to three places, such as a design choice made without the user, or a risky change and the fact that makes it safe.
   - Evidence, for a change to what users see: always include it as a table with one row per changed page or element, including when a repo template exists:
     ```markdown
     ## Evidence
     | Page or element | Before | After |
     | --- | --- | --- |
     | Settings, phone | ![Before](settings-before.png) | ![After](settings-after.png) |
     ```
     - Match the viewport, theme, and data within a row.
       Write "New" or "Removed" when one side does not exist.
     - Crop each screenshot to the changed element, and use the full page only when its layout changed.
     - Add a phone or theme row only when the change looks different there.
     - Show every change up to 8 rows.
       Beyond that, show the 8 most significant and list the rest in one line.
     - When the full app cannot run, render the changed screen alone with fixture data, in a browser for web UI or in the product's own renderer.
     - When no "before" screenshot exists, capture one from a temporary clone of the base branch.
     - Omit screenshots only when neither the app nor the screen alone renders, and give the error.
     - Use fixture data with no personal information.
     - Do not commit screenshots to the repo.
       Step 6 uploads them.
   - Evidence, for any other change: include it when output or another concrete artifact helps show the change. Omit it when the change has no useful before-and-after evidence, such as a new skill or other text-only addition.
     When included, use this exact structure, including when a repo template exists:
     ```markdown
     ## Evidence
     Before:
     [Previous behavior or state.]
     After:
     [New behavior or state, with evidence.]
     ```
     Keep Before and After as separate subsections, not list items or inline labels. Include relevant command output or test results when they show the change. When useful evidence cannot be captured, state what blocked it and give the strongest verification you have. Never claim verification you did not perform.
     Choose the content for each subsection based on what demonstrates the change. Prefer concise bullet points that make behavior differences clear, and include output or command results when they provide stronger evidence.
   - Testing: include this section when you ran tests or when relevant tests exist but were not run. List test results, or say which relevant tests were not run and why. Omit it when no meaningful test applies.
   - Additional testing required: include this section only when a reviewer or QA needs to run specific tests.
   - Regressions: include this section only when there are known or plausible regressions to watch for.
5. Keep it evergreen and short:
   - The body stays accurate as the branch changes and holds no volatile details such as version bumps or transient counts.
   - Aim for about 200 words and rarely exceed 400. Check with `wc -w`, because authors read their own drafts as short. Leave diagram source and screenshot tables out of the count.
   - Cut what the diff already shows: file walkthroughs, signatures, line counts, quoted code. State each fact once. Link an accessible spec or issue for depth.
6. Open the PR with the title and body, for example with `gh pr create`.
   For a layer of a PR stack, open it with the stack's own commands and set this title and body with `gh pr edit`.
   Open it ready for review unless the user asks for a draft.
   When the body has screenshots, save the body file and the images in one temporary directory and reference each image by filename.
   After the PR is open, upload them with one `--attach` per image, which needs `gh` 2.99 or later:

   ```bash
   gh pr edit <number> --body-file "$dir/body.md" --attach "$dir/settings-before.png" --attach "$dir/settings-after.png"
   ```

   Confirm with `gh pr view <number> --json body` that no local image path is left.
   Start each later edit from that body, which holds the uploaded links.
