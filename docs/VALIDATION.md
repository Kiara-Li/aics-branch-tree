# Validation and limits

December 7, 2026 · version 0.2.0

## Technical checks

- `npm test`: 23 core/background checks passed, including exact repeated excerpts, deduplication, pause/delete, user-choice preservation on revision, parent inheritance, storage conflicts and active-tab ID gating.
- `npm run test:browser`: 37 checks passed with zero page runtime errors. The actual unpacked extension runs in isolated Chromium; host requests are intercepted local fixtures. Covers first-turn automatic capture/highlights, continuation, exact jumps, character-data updates/streaming deduplication, pause/refresh, exports, SPA old/new DOM timing, inactive-tab exclusion and deletion.
- `node test/adapters.mjs`: targeted ChatGPT checks passed for legacy author attributes, `data-turn` containers, and English/Chinese author-heading layouts, plus duplicate hidden author labels and cached inactive conversations. Verifies automatic capture before opening the panel, five exact excerpts, correct parent links, undecided states and unset idea sources.
- `npm run build` and `npm run package`: self-contained MV3 `dist/` and `artifacts/branch-tree-0.2.0.zip`; still only the `storage` permission.

Machine-readable browser results are in [technical-results.json](technical-results.json). Screenshot scope is recorded in [SCREENSHOTS.md](SCREENSHOTS.md).

## Production check

The already-installed extension in Kiara's Chrome profile was reloaded and showed version 0.2.0 and this repository's `dist/` path. Only the existing Branch record test conversation was used; no real test or summarization messages were sent. Initial live inspection showed the new frosted surface but no automatically matched messages, exposing a gap absent from the initial fixtures. Recording-status feedback and additional selectors were added during this iteration. After correcting hidden duplicate author labels (such as “你说：你”) and filtering cached inactive chats, the existing Rabbit Design Ideas conversation showed an automatic starting-point v1, highlighted excerpts, AI candidate cards and the correct conversation title. The live screenshot is `images/v0.2.0/04-chrome-gpt-auto-record.png`. This verifies this rendered conversation; future streaming/continuation and other live provider layouts remain covered by fixtures rather than a sent live test.

## Limits

- Local structural/text rules are not a semantic model. They can include generic headings or omit subtle themes; users can correct, reparent, set aside or delete candidates. Maximum 12 excerpts per message.
- Only rendered messages in the active conversation are scanned. No history auto-loading or other-tab content reads; active-tab checking exchanges only tab identity. Provider selectors can change.
- One active continuation parent; earlier choices remain visible. This is a user-set link, not an inferred causal relationship.
- Original text needs to remain loaded and anchored. Edited/regenerated/unloaded text can become unavailable; repeated excerpts are never relocated by an arbitrary text search.
- Pausing stops ingestion, including the panel-open backfill. Resume scans loaded content. Deletion retains a paused setting so it does not immediately regenerate.
- MD/PNG are readable exports, not full database backups; no cloud sync, mobile or native app support.
- No participant study, originality score, understanding assessment, creativity outcome or agency improvement is claimed.


## 0.2.1 language regression — December 8, 2026

The interface is fixed to English; per-conversation locale no longer changes controls, preview-template language or export headings. `npm test` passed all 23 checks. `npm run test:language` passed seven focused checks in a Chinese-locale isolated browser with a seeded legacy Chinese-locale record: preserved Chinese node content, English controls/templates/exports, automatic capture during composer typing, refresh, and new-chat/old-chat routing. No full screenshot suite was rerun. Results: [language-results.json](language-results.json).

The installed extension was reloaded in Kiara's Chrome profile and showed version 0.2.1. The existing test conversation showed Branch record, Pause recording and Starting point v1 in English, without a language toggle. One verification screenshot was saved at `images/v0.2.1/01-fixed-english.png`. No real chat message was sent.


## 0.3.0 continuous-route regression

`npm test`: 28 checks passed. `npm run test:continuous`: 12 targeted checks passed, zero page runtime errors. This loads the actual extension into isolated Chromium on local fixtures; five conversation turns are simulated without submitting a real prompt. See [continuous-results.json](continuous-results.json). The test covers automatic opening, drag/position/open recovery, draft preview without commitment, sent-prompt continuation while the newest AI reply is streaming, exact user VR/game excerpts, formatted ideas across multiple body blocks, outside-click dismissal, third/fourth/fifth turns without checkbox clicks, and continued recording when collapsed.

AI proposals now require bold/heading structure. Plain prose is no longer the fallback for assistant nodes. Unmentioned options are retained but faded as “Not continued”; this is an observation about the next prompt, not rejection, comprehension, originality or authorship. English stays fixed. The legacy UI tests were updated for the new default-open behavior.

0.3.0 compatibility follow-up: five GPT layout checks and seven fixed-English checks also passed. The language fixture now waits for the isolated extension worker storage API before seeding its old record. No full historical screenshot suite was repeated.

Installed-profile observation for 0.3.0: Chrome's extension details showed version 0.3.0 after reloading. The existing Design Future Interaction Game conversation was refreshed with an empty composer; its panel appeared without reopening, exposed the “Move Branch record” header, and showed “Auto: recording”. No new live message was sent; the complete five-turn sequence remains fixture-tested.
