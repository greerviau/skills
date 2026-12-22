# Design standard

Defaults for whatever the project's design system, the user's request, and an agreed visual direction leave open.
The render audit reports text contrast, control names, and heading order.

## Layout

- Take every margin, gap, and padding from one spacing scale.
  Default: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Align every block to the container edges or the grid columns, with equal left and right content edges.
- Give each row of cards one height.
- Nest boxes at most two deep.

## Type

- Use one family, or a display face and a text face with fixed jobs, from at most four font files.
- Make each heading level at least 1.2 times the size of the next.
- Give each kind of element one size across the product (every card title, every figure).
- Set running text at 16px or more with line height 1.5 to 1.7 and lines of at most 75 characters.
  Dense UI (tables, sidebars, field hints) may use 14px.
  Set nothing under 12px.
- Use sentence case for headings, labels, and buttons, and never tracked capitals for labels.
- Set numbers that line up in columns with `font-variant-numeric: tabular-nums`.
- Keep every word as live text, never baked into an image.

## Colour

- Keep the interface mostly neutral.
  Colour comes from content, data, and state.
- Define text, surface, and hairline colours as tokens per theme.
  Use one text ink per theme that is not pure black or pure white, with hairlines at 10 to 15% of it.
- Use one accent for the primary action, links, focus, and selection.
- Give control boundaries and focus indicators 3:1 contrast against their neighbours in every theme.
- Use muted text only for labels, metadata, and timestamps, still at AA contrast.
- Pair every status colour with an icon or text.

## Components

- Mark the main action of each view with the only filled button.
  Give secondary actions one other style and use text links for the rest.
- Set inline padding on the base style of every control that has a label: 16px by default, 12px in dense UI, and never under 8px.
  A `padding: 0` reset is not a project choice to preserve, and `min-width` does not replace padding, because a longer label fills it.
- Pad cards, banners, and other filled or bordered containers by 16px, and never under 8px.
- Keep one radius scale, one card style, one link style, and one icon set at one stroke weight.
- Make targets 44 by 44px by default.
  In dense pointer UI, a target may shrink to 24 by 24px, or below that when a 24px circle centred on it overlaps no other target or circle (WCAG 2.2 AA).
- Put a visible label above each form field.
  A placeholder is never the label.
  Give each field the matching `type` and `autocomplete`, and use 16px input text on phones.
  Validate on submit, show each error under its field naming the field and what to enter, and move focus to the first invalid field.
- Keep Tab order equal to reading order (no `tabindex` above 0).
- Show the focus ring at once, never hidden under a sticky header.

## Motion

- Animate only `transform` and `opacity`, with one ease-out curve and no bounce.
  Use 100 to 200ms for hover and press.
- Never make content visibility depend on an animation finishing.
  Under `prefers-reduced-motion`, show every element in its final state.
- Do not reveal blocks as the page scrolls.

## Generated-UI patterns to avoid

- A small label (eyebrow) over every section heading.
- A row of three or four large figures over one-word labels (a stat strip).
  Show a number in the sentence or table it belongs to, and only from real data.
- The same block (heading, lede, three icon cards) in every section, every card the same length.
- Decorative gradients, gradient text, glows, and frosted-glass panels.
- A coloured left border as the only accent on cards and callouts.
- Emoji as icons or bullets.
- Centred text for everything.
