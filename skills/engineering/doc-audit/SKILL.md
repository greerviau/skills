---
name: doc-audit
description: Use when writing code documentation or comments, and before completing code changes that affect existing documentation.
---

# doc-audit

Documentation and comments describe the current code in present tense, never how it used to work, what changed, or which ticket motivated it.
Records that exist to capture a decision or history (ADRs, CHANGELOGs, release notes, migration guides, commit messages, PR descriptions) may describe before and after.

## Rules

- Rewrite an affected passage instead of appending a "changed from ..." note.
- Do not add repo layouts to documentation.
- In prose markdown, put one sentence per line with no hard-wrapping.
- Prefer mermaid to ASCII diagrams.
  When the change alters a structure or flow that a diagram shows, update the diagram and render it.
- A code comment carries a fact the code cannot state, in at most two lines and with no example.
  Do not reference this repo's issue or PR numbers in one.
- A docstring has a one-line summary of what the thing does, then parameters, return, and raises in the language's standard format.
  Omit what the signature and types already state.

## Procedure

1. List the functions, modules, behaviors, and comment lines the diff touches.
2. Find the documentation that covers them: docstrings, surrounding comments, the nearest directory README, `docs/`, and examples.
3. Check each against the code and rewrite what is stale.
   For a claim about a limit, timeout, retry, default, failure mode, or charge, read the code that enforces it, and qualify what the code does not guarantee.
4. Say what you checked and updated.

Skip changes with no documentation surface, such as test-only and formatting-only diffs.
