# Upgrade instructions — OpenTrade Suite v0.3.0

1. Export your v0.2.0 JSON backup and store it privately.
2. At the root of the existing GitHub repository, replace the following files together: index.html, styles.css, suite-core.js, suite.js, README.md, CHANGELOG.md, SECURITY.md, PUBLISHING.md. Add suite-pdf.js, suite-security.js and UPGRADE.md to the same root. Do not upload the ZIP itself as source.
3. In the existing tests folder, replace suite-ui.test.cjs and add v03.test.cjs. Keep all other tests and the legacy directory.
4. Keep the current GitHub Actions workflow; it should automatically run all 32 tests after the commits. Wait until the Pages deployment and tests finish.
5. Open the site at the same origin and hard refresh. Your valid v0.2.0 data migrates when opened, and is saved in schema 3 on subsequent saves. If it cannot load, do not clear the old data — restore a tested backup.
6. Run a fictional test quotation, PDF download, buyer linkage, shipment planning, and encrypted backup restore. Test mobile layout and browser printing. Publish a v0.3.0 pre-release only after verification.

The test backup supplied by the project owner validated for migration; it is not included in public source or this bundle.
