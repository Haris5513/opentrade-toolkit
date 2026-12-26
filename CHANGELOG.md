# Changelog

## 0.4.0 — release candidate
- Dark teal navigation, refined dashboard and quotation workspace based on approved preview.
- Seller IEC/GST, optional bank details and signatory; package count, net and gross weight fields with validation.
- Actual expiry date, PI draft reference derived from quote number, amount in words, signature area, optional DEMO watermark.
- Direct PDF and browser print layouts, v0.3.1 preview and download fallback. Browser print supports installed Unicode fonts; direct PDF remains basic Latin.
- Draft auto-save; no preloaded private or demo records. Existing schema 3 and storage key retained.
- 44 automated tests passed; sample direct PDF rendered. Live Chrome/mobile testing remains pending.

## 0.3.1 — PDF and feedback patch
- Visible dismissible save and error notifications regardless of scroll position.
- PDF preview with persistent manual Save PDF and Open PDF links; synchronous no-logo export and retry path for logo exports.
- No storage schema change; existing local data remains compatible.

## 0.3.0 — release candidate
- Direct multi-page A4 PDF export with optional logo; enhanced print styling and buyer/route/specification details.
- Linked buyer, supplier, product and shipment IDs, buyer-wise quotes and planned shipment generation from accepted quotes.
- Protected linked record deletion and duplicate detection.
- Strict backup validation and schema migration, optional encrypted backups.
- Improved dashboard and responsive styling.
- 32 automated tests; PDF sample rendered. Browser/mobile visual verification still pending.

## 0.2.0 — release candidate
- Added multi-item cost-based quote engine, currency risk buffer, fixed and revenue-based charges.
- Added local contact and product records, quote histories/status and manual shipment records.
- Added freight estimation, seller settings, logo, backup and restore.
- Added buyer-facing quote and indicative proforma print views, internal and record CSV exports.
- Preserved the earlier v0.1 calculator under legacy.
- Added automated tests. Real browser verification and independent user testing remain pending.

## 0.1.0
- Initial single-product export costing, quote print and local draft.
