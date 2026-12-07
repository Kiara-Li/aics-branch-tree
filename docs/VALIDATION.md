# Validation and limits

Date: December 7, 2026. Version: 0.1.0.

## What was actually run

- `npm run build`: generates a self-contained MV3 extension in `dist/`.
- `npm test`: 16 core/background checks passed, covering branch inheritance and cycle prevention, root versions, optional classifications, overlapping/partial pin estimates, deletion, source/adaptation export, revision conflicts, stale-tab resurrection after deletion, origin isolation, and absence of network primitives in runtime source.
- `npm run test:browser`: loads the actual unpacked extension into an isolated Chromium profile. Requests for the three host URLs are intercepted and served local fixtures; no real account or real AI conversation is used. All 24 browser checks passed with no recorded page runtime errors; the final [machine-readable result](technical-results.json) is saved alongside this document.
- `npm run package`: creates `artifacts/branch-tree-0.1.0.zip` from `dist/`.

The browser checks exercise selection-to-pin, node editing, source/state controls, preview/insert-only/explicit send, reload persistence, manual nodes and colour groups, root revision, visible events, comparison/cancel, outline, MD/PNG export, conversation isolation, SPA routing, rereading and pinning a further passage, and deletion of the current local record.

## Screenshots

Files in `images/` are **simulated examples used for technical testing**, not participant sessions or proof of research outcomes. The chat page visibly carries that label. More local screenshots are retained in `test/results/`, which is excluded from git.

## Not verified

- Authenticated production ChatGPT, Claude and Gemini pages have not been exercised with the user's real accounts in this validation. The adapters use the known selectors; live websites may change. No real messages were sent.
- No participant trial, effectiveness comparison, long-term memory result, creativity score, or agency/ownership improvement is claimed.
- Cross-device sync, importing a database backup, mobile support, and native desktop/IDE integration are outside this version.
- Automatic semantic grouping, authorship scoring, and an added model are deliberately absent.

## Specific limitations

- A message must be present in the page DOM for original-message lookup. Edited/regenerated/unloaded messages may be unavailable; the extension reports that instead of silently substituting another message.
- A new unsent conversation uses a per-tab draft identity and migrates when a stable conversation URL appears. MD/PNG exports are readable records, not a full database restore format.
- Pin estimates use sentence intersections, including partial selections. They are approximate and do not imply unread content.
- Moving a node changes its position; changing its parent is an explicit editor action. This intentionally avoids conflating layout tidying with changing the recorded relationship.
- Conflict handling preserves the newer stored record and warns that a stale local action was not saved. It does not merge simultaneous edits automatically.

## Official implementation references

- [Chrome's unpacked-extension loading instructions](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world).
- [Storage API](https://developer.chrome.com/docs/extensions/reference/api/storage).
- [Content scripts and isolated worlds](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts).

Official documentation was checked on the validation date. These references describe platform capabilities; the checks above establish only the scope actually exercised here.
