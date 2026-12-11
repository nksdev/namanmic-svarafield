# Architecture and engineering boundaries

## Runtime
Static HTML/CSS/JavaScript, no runtime dependencies. Existing v5.1 implementation remains the compatibility layer: `app.js` contains the original workspaces and Web Audio graph, `immersive.js` extends DSP/spatial/scene features, `easy.js` provides existing UI, and `safe-area.js` calculates phone layout. New code separates reusable concerns:

| Module | Responsibility |
|---|---|
| core/schema.js | Pure data schemas, limits, backup serialization and CSV escaping; testable in Node. |
| core/storage.js | One versioned validated snapshot, legacy migration, best-effort IndexedDB recovery, revision checking. |
| core/dsp.js | Digital gain curve, bounded short instrument cycles and cache accounting. |
| core/nature.js | Procedural stereo PCM generation. |
| core/nature-worker.js / nature-client.js | Worker synthesis with transferable arrays, cancellation checks and fallback. |
| core/io.js | Bounded JSON and audio-file decoding. |
| core/production.js / production.css | New navigation, data center, activity and vocal pitch guide, accessibility/lifecycle. |
| core/release.js / sw.js | Controlled updates, immutable release shell, offline cache. |

## Audio path
Source layers -> normalized gains / spatial paths -> compressor -> master app gain -> optional effects and spatial bus -> analyser and output. Binaural and blind test paths retain direct stereo. App gain is not SPL. Instruments use repeated short synthesized buffers rather than scheduling thousands of events for long sessions; models have changed slightly and require listening QA. Cached nature PCM is bounded to approximately 32 MiB of retained buffers (active sources, temporary arrays, offline rendering and decoded files are additional). Workers prepare nature sounds when supported on hosted HTTP(S), with fallback to the main thread. Scheduling and other DSP are still partly on the main thread.

## State and data
The compatibility UI uses synchronous localStorage access via `FreqStore`, which validates all recognized collections into one bounded snapshot. An asynchronous IndexedDB snapshot is a recovery copy. This is deliberately not a claim of IndexedDB-only transactional migration. Revision checks catch many stale-tab overwrites; simultaneous writes are not a fully atomic cross-tab transaction. A corrupt stored snapshot blocks ordinary writes and can be exported raw. Explicit restore validates before replacing and reloads the app on a real origin.

`freqnadi-production-v6` is the main key, `freqnadi-v6` the IndexedDB database, `snapshots/current` the recovery record. Versioned JSON uses `format: freqnadi-backup`, `version: 6` and `data`. Legacy v1 backups restore main collections without deleting current workstation collections. Personal recording data is not in these snapshots. Maximum JSON import/snapshot budget 4 MiB. Users should download recordings and backups independently.

## Remaining architectural debt
The existing classic scripts still depend on shared lexical state and wrapped global functions. A full TypeScript/ES module conversion, centralized playback state machine and independently scheduled AudioWorklet graph are not included in this release. A future refactor should isolate existing behavior behind typed adapters with golden DSP tests before replacing it. A framework is not required. No server services, authentication or microservices have been introduced.
