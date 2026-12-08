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

The 0.1.0 wording-only review used the opaque drawer. Version 0.2.0 below replaces it; the installed Kiara Chrome extension has since been reloaded from this repository.


## 0.2.0 — automatic recording, December 7, 2026

- Added current-tab local extraction from loaded user/assistant messages; headings, bold phrases, lists and exact local sentence/token excerpts. Candidates remain undecided, and message author never automatically becomes idea source.
- Automatic first-turn backfill and root version; stable-text waiting, provider streaming guards, message fingerprints, exact character anchors, repeated-text disambiguation and reload deduplication.
- An explicit “Continue from here” checkbox sets the next-message parent. Existing and unselected paths remain. No acceptance inference from “OK”.
- Source highlights open and center their node; nodes find their exact excerpt inside the website's scroll container. Changed/unavailable originals are reported.
- Replaced the large opaque drawer with a compact frosted surface, opaque cards and two-column grid layout; collapse/resize and composer-aware height.
- Persistent pause/resume; deletion pauses re-creation. Updated privacy text to describe automatic reads and stored excerpts/fingerprints. No network/model API or automatic extra messages.
- Added targeted extraction/revision/deletion tests and fixture browser cases for automatic recording, SPA timing, streaming, inactive tabs and provider adapters.
- Production check found that page visibility and old ChatGPT message selectors needed more explicit handling; added an active-tab ID gate, recording-status text and additional role/container/author-heading selectors. See screenshot notes for observed limits.

This revision used one agent. No thesis, papers or synced source files were changed. Screenshots are recorded in `SCREENSHOTS.md`; fixture checks are technical evidence, not participant outcomes.

Live GPT correction: its accessible author headings include extra hidden author text (e.g. “你说：你”), and old conversations can remain cached in the DOM. Match role-heading prefixes, require rendered headings, and reject hidden/inert containers. Added a regression fixture containing both an inactive cached conversation and the current conversation. The installed GPT test conversation subsequently populated automatically; screenshot 04 records that observation.

Conversation scope confirmed by Kiara: “New chat” means a separate record, returning to an old chat restores it, and the same chat in multiple tabs shares its record. The UI clears the old workspace while switching, labels the current conversation, and refreshes the shared saved version on return.


## 0.2.1 — fixed English interface, December 8, 2026

Kiara reported controls switching between English and Chinese during use. The previous UI derived its language from each conversation's saved locale, so loading or refreshing a different session could change the interface. Per Kiara's preference for reliability, the UI now always selects English labels, the language toggle is removed, and new sessions no longer inherit the browser locale. Preview templates and export headings explicitly use English even for older Chinese-locale records. Existing conversation text, node content and choices are preserved. No additional features were added.


## 0.3.0 — continuous prompt-led route recording

Kiara's requested path now drives the interaction: copy a direction into the ordinary chat composer, send a follow-up about Invisible Interface / VR / 3D games, and continue through further AI replies without opening the plugin or checking nodes. Draft matches are temporary visual previews. Sent user messages connect matching prior AI directions; unmentioned siblings fade as “Not continued”, while their original text and user-set states remain. This is local phrase/term matching, not semantic interpretation or an assertion of adoption or disinterest. AI main-idea extraction now accepts only headings and bold text; user prompts can retain several subject phrases.

Two continuation blockers were fixed: ChatGPT's global Stop button incorrectly blocked old/user messages as streaming, and only the first formatted block of a split assistant reply was read. Old completed turns no longer block new user prompts, and the common body of formatted blocks is scanned.

The panel opens by default, drags by its header, remembers its position/open state for the tab session, and remains open across automatic updates and route changes. Explicit collapse still permits recording. Node details close on outside clicks. Automatic redraws defer while editing panel fields or dragging, preserving those interactions. Interface language stays English.

Verification: 28 core/background checks and 12 targeted unpacked-extension browser checks. The local browser fixture follows five turns, with a simulated copy/paste draft, a posted Invisible Interface/VR prompt while AI is streaming, split reply blocks, Spatial audio, Directional sound cues, a later exercise, outside dismissal, drag/refresh, and recording while collapsed. No live test messages were sent.

0.3.0 compatibility follow-up: five GPT layout checks and seven fixed-English checks also passed. The language fixture now waits for the isolated extension worker storage API before seeding its old record. No full historical screenshot suite was repeated.

Installed version check: 0.3.0 was reloaded in the existing Kiara Chrome profile. The current test conversation had an empty composer before refresh; the refreshed page showed the default-open movable panel and recording status. The update preserves saved records and does not submit prompts.
