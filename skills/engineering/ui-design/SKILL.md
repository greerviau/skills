---
name: ui-design
description: Use when building, restyling, or polishing user interface, when the user asks for UI mockups, visual explorations of a feature, or screen redesigns before implementation, or when a screen looks generic, templated, or AI-made. Excludes disposable experiments that test technical feasibility, data plots, and software diagrams.
---

# ui-design

Build user interface, render it, and check the render before showing it.
For a **mockup** (a reviewable UI artifact built before implementation), build a standalone artifact and leave application source, dependencies, and configuration unchanged.
Otherwise build in the project's own stack.

## Ground the design

Read the affected screens, the product rules behind them, and populated, empty, and error states when you can reach them.
Find the project's design tokens, component library, icon set, and fonts, and build with them.
Add a token before hard-coding a new value.
Preserve the existing logo, fonts, terminology, and product facts unless the request changes them.
Turn the user's visual constraints into checks you can observe in a render.

When the project has no design system, or it leaves something open, read [references/design-standard.md](references/design-standard.md) and apply its defaults there.
Before writing headings, empty states, onboarding, or marketing text, read [references/ui-copy-tells.md](references/ui-copy-tells.md).

## Build

- Design the populated, empty, loading, and error states, and the longest realistic content.
- Assume users know the product's domain.
  Leave out subheadings, helper text, and tips that restate a heading or label.
  Keep text that states a consequence, a limit, or a recovery step.
- Write button labels as a verb and an object ("Export report"), the empty state as what belongs there and how to add the first one, and the confirmation in the button's own words.
- Give a button with no resting fill or border the same padding as a filled one, because its hover, focus, and press styles show the box.
  To line its label up with the text above, keep the padding and offset the button with an equal negative margin.
- Never invent testimonials, customer logos, metrics, or people in product copy.

For a mockup:

- Save it where the user asks, or in the OS temporary directory.
- Prefer one standalone HTML file per feature.
  For several screens, share assets and add navigation.
  When the product does not render in a browser, such as a game or a native app, use the product's renderer in a scratch copy of the project and apply the checks below that fit.
- Make the interactions under review work with local state, and label the rest as placeholders.
- Use synthetic fixtures, and never change a live account or database.
- Say which behavior is proposed, and mark API support you have not verified as unknown.

## Check the result

Render and inspect with the commands in [references/render-check.md](references/render-check.md):

- Render at the user's reported viewport, at 1280 and 390 wide, at 320 for overflow, and at breakpoints where the layout changes.
- Run the accessibility, overflow, and padding audit at 1280 and 390, and again with each menu, dialog, notice, and error state open, because it measures only what is rendered.
  Fix every violation in the change.
- Screenshot unfilled controls with their boxes outlined and check the padding on all four sides.
- Walk the page with Tab and confirm the focus ring shows on each control.
- Look for clipped controls, missing assets, console errors, and wrong scrolling, and play animations to their final state.
- Read the screenshots against the user's constraints and the design system or standard you built with.

After three fix rounds, stop and report what remains open and any check that could not run.

## Show and revise

Give a clickable path to the artifact and show it through the host's HTML renderer when it has one (`html_preview` then `html_render` in T3 Code).
Do not start a server to show static HTML.
Apply all feedback from the current message, recheck the affected screens, and preserve approved choices.
Move from a mockup to implementation when the user requests it.
First say which approved parts the chosen approach cannot reproduce, and before reporting completion, compare screenshots of the build with the mockup.
