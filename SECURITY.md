# Security and privacy

This local-only application is not suitable for sharing sensitive records across users or teams. Local browser storage has no encryption, access control or backend. Optional encrypted backup exports use Web Crypto AES-GCM, PBKDF2-SHA256 and random salt and IV. This protects exported encrypted backup contents, not the active browser workspace or plain CSV files. Use a strong unique passphrase; there is no recovery. Do not upload backups or real buyer details to the public repository.

Report security issues privately using the maintainer's contact listed on their public repository profile. Avoid posting secrets, customer information or exploitable details in public issues. The maintainer must review and establish a response process before a public release.

## v0.4.0 privacy notes

The public source contains no real buyer, supplier, banking or quotation data. Demo data is loaded only by explicit action. Browser local storage remains plaintext and is shared by the same origin and browser profile. Draft autosave does not replace private external backups. Optional bank details are included in buyer-facing documents when entered; verify before sharing. Do not publish any backup JSON or real business records.
