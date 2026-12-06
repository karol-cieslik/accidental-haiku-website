# Curating the anthology

The static gallery reads approved.json. The ten opening selections are editorial finds in public-domain books. Each links to the exact source edition. Discovery dates describe editorial selection, independently of publication. No public submission inbox is configured.

## Preview

From repository root: `python -m http.server 8755` then open http://localhost:8755/gallery/

## Manually publishing an approved entry

Add a JSON object to ./approved.json:

```json
{
  "id": "unique-safe-slug",
  "lines": ["Original first line", "Original second line", "Original third line"],
  "sourceTitle": "Source title / author",
  "sourceUrl": "https://public.example/article",
  "rightsNote": "Documented public-domain / valid license / authorization evidence",
  "discoveredAt": "2026-11-23",
  "publishedAt": "2026-11-24",
  "sourcePublishedAt": null
}
```

Before adding: independently verify 5/7/5 syllables; verify consecutive original text; verify license or permission; check for personal/sensitive text; verify source and attribution; ensure no unrelated material in URL; save approval evidence privately outside the public repository. This static view's client-side checks do NOT establish copyright clearance or independently check syllables.

## Release gates

Do not enable submissions until extension testing, user interest, legal/privacy review and a private moderation route are complete. The extension project roadmap is in `Accidental-Haiku/docs/COMMUNITY_GALLERY_ROADMAP.md` (draft PR #2).

## Low-cost manual moderation (no backend)

The first 10–20 real entries can be handled entirely by a private email inbox or another separately configured contact route, without public submissions or a database. Do **not** publish the submitter's email address, the original private message, or unreviewed content in this repository.

1. Receive the user's deliberately sent proposal via a contact route that has its own accurate privacy notice.
2. Independently check that the source page is public, wording remains verbatim, syllables total 5/7/5, no personal data appears, and publication rights are established. Request legal review where needed.
3. Store the **private** moderation record outside this public repository.
4. Create a local JSON file with only the approved public fields shown above.
5. Run `node gallery/add-approved.mjs path/to/local-reviewed.json --approve`.
6. Run `node gallery/validate.mjs` and inspect the diff before merging. The CLI checks structure only; the human must check syllables and rights.
7. For takedown, remove the entry from `approved.json`, commit, publish, and verify caches/search indexing; handle private records according to the retention policy.

The contact address is intentionally unspecified; no inbox is configured or receiving submissions yet.
