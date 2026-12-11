# Security policy — SvaraField v6.0.0 RC

## Scope
SvaraField is a local-first browser/PWA application. No account, analytics, AI service or backend is required. Hosting infrastructure still processes ordinary HTTP request metadata. Browser storage is not encrypted by the application and is accessible to scripts running on the same origin; it is not a secure vault. Do not store sensitive clinical data or secrets in journals. External research/social links open third-party websites when clicked.

## Reporting
Report suspected vulnerabilities privately to the repository maintainer (use GitHub private vulnerability reporting when enabled). Include the release, affected browser, reproduction steps and impact; do not include other people's recordings or journals. Avoid public disclosure of exploitable details before a fix is available.

## Controls in this release
- Explicit deployment CSP (self-only scripts, no eval; legacy inline CSS remains allowed), nosniff, frame denial, referrer and permissions policies in `vercel.json`.
- Schema validation at the unified storage, backup and configuration import boundaries; limits on lengths, collection sizes, numerical ranges and decoded audio.
- CSV neutralization of formula-leading strings; escaped display text remains important in legacy template rendering.
- Cancellable microphone acquisition; tracks stopped on navigation/backgrounding; recordings stay in memory unless explicitly downloaded.
- Confirmation before backup replacement, destructive deletion or updating a controlled session; local recovery and migration backups.

## Known residual risk
This is not a penetration-test report or ASVS certification. Legacy `innerHTML` rendering and global function wrappers remain and require complete code review. Browser decoding can allocate memory before decoded-size checks; a 30 MiB file bound does not prevent every resource-exhaustion case. Multi-tab version checking mitigates stale writes, but localStorage is not a fully transactional multi-tab database. Hosted response headers, service-worker lifecycle and browser permission behavior require real-origin testing. No physical sound-pressure calibration is performed. No promise of secure deletion from device backups or browser sync is made.
