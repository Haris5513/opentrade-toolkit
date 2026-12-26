# OpenTrade Suite

An offline-first, dependency-free export operations workspace for small exporters and sourcing businesses. The initial suite release is a **local MVP**, not a cloud ERP.

## Run locally

Download and extract the repository, then open `index.html` in a modern browser. Alternatively serve the directory with any static web server. There are no required dependencies or accounts; browser storage may be restricted for local files. A separate single-file build can also be opened offline.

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

The application stores data in local browser storage only when a save action is used. It has no account, encryption, multi-user support, server-side access controls, automatic backup, or live rates. Browser storage may be cleared, may be unavailable, and can be visible to other people sharing your browser/device. Export encrypted/off-device backups independently if needed. JSON backups and internal CSV contain potentially sensitive buyer details and costs. Keep them private. Do not upload these data files to GitHub. Use fictional demo inputs.

## Tests

Requires Node.js 18+ only for automated tests.

```sh
node --test tests/*.test.cjs
```

Tests cover legacy and suite calculation, quote pricing, freight, CSV escaping, backup validation, and simulated DOM workflows. A real-browser visual/print check is still required before public production use.

## Release status

v0.2.0 release candidate. The proposed MIT license and attribution should be approved before public release. No adoption metrics or community contributors are claimed. See [CHANGELOG.md](CHANGELOG.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT (see LICENSE).
