# Development record

2026-12-07. Implemented with Codex assistance from Kiara's supplied specification and reference images. This repository contains extension code and delivery documentation, not interview records, private conversations, or the thesis website.

## Scope decisions

- Chrome MV3 content-script overlay on ChatGPT, Claude and Gemini webpages.
- No added model, semantic classification or network calls. User-controlled sources, states, parent relationships and colour families.
- Grid under the editable map; pale colour groups, fine connectors, dark text.
- Selected passage and message role are separate from an asserted idea source. A node can remain undecided and unclassified.
- Unpinned content is not an attention judgment. Changing an initial direction is allowed.

## Stages

1. Manifest, site adapters, selection-to-pin, local storage and overlay.
2. Editable tree, starting-point versions, outline, source/state labels, original-message lookup and ghost estimates.
3. Editable message previews and explicit draft/send actions, return/uncertainty modes, operation events.
4. Three adapter implementations, Markdown/PNG export and language switch.
5. Grid/palette, installable package, browser checks and delivery.

## Independent review and corrections

- Recompute ghost estimates after deleting a pin; avoid counting overlapping selections twice.
- Do not use repeated `data-testid` values as unique message identifiers.
- Use stored selected offsets when marking a repeated passage.
- Disable an old workspace during route loading; verify conversation identity again before sending a preview.
- Cancel stale queued saves after a revision conflict instead of overwriting another tab's record.
- Use a per-tab draft key for a new conversation, then migrate the draft when a stable conversation URL appears.
- Browser fixtures use an explicit locale and UTF-8 so test assertions do not depend on the machine's language.

The developer sub-agent produced the first implementation. Its turn ended on a usage limit; the main agent continued the review, browser debugging, packaging and GitHub delivery. Technical tests are not participant trials.

## Remaining research evidence

Whether this record helps a student's next creative decision, and whether maintaining it becomes a burden, require real participant use. No such outcomes are claimed by the code or this development record.


## Interface wording review

Kiara requested functional labels and removal of promotional copy. Removed the tagline and replaced the headline with “Branch record / 分支记录”. Replaced “Bring outline” with “Attach outline” and “Unsure” with “Review directions”; made the unset source and keep-for-later states explicit. The root placeholder now describes the action available. Existing browser checks passed after the wording changes, and screenshots were regenerated.

The layout remains the existing opaque drawer for this review. A less intrusive, partly transparent layer is a requested direction, not a completed redesign. Installation into the daily Chrome profile awaits the local-extension permission confirmation.
