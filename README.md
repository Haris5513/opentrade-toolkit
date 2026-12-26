# OpenTrade Suite

An offline-first, dependency-free export operations workspace for small exporters and sourcing businesses. The initial suite release is a **local MVP**, not a cloud ERP.

## Run locally

Download and extract the repository, then open `index.html` in a modern browser. Alternatively serve the directory with any static web server. There are no required dependencies or accounts; browser storage may be restricted for local files. A separate single-file build can also be opened offline.

## What changed in v0.4.0

- Professional dark teal workspace and refined document output.
- New optional seller registration, bank and signatory fields; packing and weight details, actual expiry date, proforma draft reference, amount in words, demo watermark.
- Persistent PDF preview with Save PDF/Open PDF fallback; clear save/error notifications.
- Working quotation draft auto-save, separate from saved quotation history. No user data or demo records in a new installation. The example can be loaded explicitly.
- Local browser data remains unencrypted; export private backups regularly. Browser print is recommended for multilingual documents; direct PDF supports basic Latin only.
- 44 automated tests passed; live browser and mobile verification still required.

## What changed in v0.3.0

- Built-in paginated A4 quotation and proforma draft PDF download; optional logo, buyer contact, commercial route and product packing/specifications. Browser print remains available for Unicode and alternative layouts.
- Linked buyer, product, supplier and shipment records using stable IDs. An accepted saved quotation can prepare a planned shipment; it is not automatically booked. Buyer-wise quote filtering and due follow-ups.
- Record duplicate checks and deletion guards for linked records. Existing quotation snapshots are not retroactively changed when master records change.
- Validated schema 2 to schema 3 migration, duplicate IDs and invalid quote checks, protected recovery on invalid stored data, optional AES-GCM encrypted backup with PBKDF2-SHA256 (600,000 iterations). Browser storage itself remains plaintext.

## Upgrade from v0.2.0

Export a JSON backup first. Replace the root application files and new modules together, on the same origin, then reload. The v0.2.0 local storage key is retained and existing valid records are migrated in memory. Save to persist the new schema. Older stale links are cleared during migration while display snapshots are preserved. Alternatively import the prior backup in Settings. Do not downgrade a v3 backup into v0.2.0.

## Modules

- Overview: buyers, suppliers, products, quotations, shipment status and accepted quote value grouped by currency.
- Costing: multiple line items, direct and seller-borne shipment costs, contingency, exchange-rate buffer, bank fees and revenue-based commission, margin or markup.
- Quotations: sequential reference numbers, draft, status, history, duplicate/delete, buyer-facing quotation and proforma **draft** print views; internal cost CSV.
- Master records: buyers, suppliers, products including HS reference, origin and MOQ; search/edit/delete/export CSV.
- Freight: dimensional CBM, gross weight, LCL weight/measure and minimum, FCL estimate with user-entered capacity and payload; transfer cost into quote.
- Shipments: manual booking/tracking references and milestones, ETD/ETA, carrier.
- Settings: seller details and logo; JSON backup and restore; local data wipe.

The old v0.1 calculator remains in `legacy/index.html`. Its local storage is separate and does not migrate automatically.

## Calculations and constraints

Cost = product quantity × (purchase + pack) plus seller-borne fixed charges and contingency. Revenue-based fees are a percentage of buffered revenue. Target margin price divides costs by (1 − target margin − revenue fee rate). Target markup price divides costs × (1 + markup) by (1 − revenue fee rate).

FX is cost currency per one buyer-currency unit. The optional buffer reduces this exchange rate for conservative pricing (same currency ignores FX). Shared costs are allocated by direct product cost share, or equally if all direct costs are zero. The proposed quote unit price is rounded up to its currency minor unit and line extensions are rounded to the same precision. Actual calculated margin is based on rounded totals; very small/fractional quantities can differ slightly from targets. Values use JavaScript floating point arithmetic, not accounting-grade decimal arithmetic.

The selected trade term is only a commercial label. Costs, rates, units, packing, tax/duty, document compliance, carrier limits and payment details are manual inputs and require independent verification. Freight estimates assume one package size and gross weight, generic weight/measure comparison, and user-provided usable volume and payload; actual carrier stowage and billing may differ. The proforma draft is **not** a tax invoice or customs document. Shipment tracking is manual, with no carrier API.

Saved product prices have an explicit cost currency and must match the quotation cost currency when added. Buyer records include manual lead stage and next follow-up date; there are no notifications.

## Data & security

The application stores data in local browser storage only when a save action is used. Browser storage is not encrypted. It has no account, multi-user support, server-side access controls, automatic backup, or live rates. Encrypted export requires a supported secure context, a 12–256 character passphrase and Web Crypto; keep the passphrase safely. It cannot be recovered. Browser storage may be cleared, may be unavailable, and can be visible to other people sharing your browser/device. Export encrypted/off-device backups independently if needed. JSON backups and internal CSV contain potentially sensitive buyer details and costs. Keep them private. Do not upload these data files to GitHub. Use fictional demo inputs.

## Tests

Requires Node.js 18+ only for automated tests.

```sh
node --test tests/*.test.cjs
```

Tests cover legacy and suite calculations, quote pricing, freight, CSV escaping, validated migration, record links, PDF structure and encrypted backup round-trip, and simulated DOM workflows. The direct PDF sample was rendered and inspected. Full real-browser UI, logo upload, browser print, encrypted backup UI and mobile visual verification remain required before production use. The direct PDF uses basic Latin text; non-Latin text requires browser printing.

## Release status

v0.4.0 release candidate. The proposed MIT license and attribution should be approved before public release. No adoption metrics or community contributors are claimed. See [CHANGELOG.md](CHANGELOG.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT (see LICENSE).
