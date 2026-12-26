# OpenTrade Suite v0.4.0 — upgrade from v0.3.x

1. Export a private JSON or encrypted backup from the live app first. Never upload backups to the public repository.
2. Extract the v0.4.0 update ZIP. Upload all ten top-level files together to the root of the existing repository. Do not upload the ZIP itself or the tests directory at the root.
3. Inside the existing GitHub tests directory, upload v031.test.cjs and v04.test.cjs. Keep the other tests and legacy files and the existing GitHub Actions workflow.
4. Wait for successful Pages deployment and automated tests. Hard refresh at the same URL. The storage key and schema 3 are retained; old optional fields default to blank, and no records are preloaded for new visitors.
5. Confirm the quotation history and backup restore, then create a fictional test quotation. Configure a sample seller, enter valid packing weights, and test preview, quotation PDF, draft proforma PDF, browser printing and manual download fallback. Confirm one saved quotation remains unchanged when editing its working draft.
6. Publish v0.4.0 as a pre-release only after browser testing.

Direct PDF uses basic Latin text; browser print is the multilingual path, subject to installed fonts. Proforma drafts derive a separate PI reference from the quotation number. The draft is not an issued invoice. Autosave is on by default for quote field changes (working draft only); saved quotation history changes only on Save quotation. Browser storage remains unencrypted and is not a backup. No cloud login or sync is included. The approved design preview has been adapted to the existing functional workflow; no private test records or business credentials are included.
