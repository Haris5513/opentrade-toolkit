# Security and privacy

This local-only application is not suitable for sharing sensitive records across users or teams. Local browser storage has no encryption, access control or backend. Optional encrypted backup exports use Web Crypto AES-GCM, PBKDF2-SHA256 and random salt and IV. This protects exported encrypted backup contents, not the active browser workspace or plain CSV files. Use a strong unique passphrase; there is no recovery. Do not upload backups or real buyer details to the public repository.

Report security issues privately using the maintainer's contact listed on their public repository profile. Avoid posting secrets, customer information or exploitable details in public issues. The maintainer must review and establish a response process before a public release.
