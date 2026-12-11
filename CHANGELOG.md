## 6.0.1 — Lock-screen audio compatibility

- Added explicit locally rendered HTML media playback with 1, 2, 5 and 10 minute finite tracks, direct stereo protection and WAV download fallback.
- iOS lock-screen operation requires physical-device verification. Live frequency scans and automated routines remain foreground-only; volume and spatial settings are baked into the rendered track.

# Changelog

## 6.0.0 — Production Release Candidate
- New Home / Listen / Discover / Create / Library navigation with goal-based direct playback and always-visible gain controls.
- Complete versioned backup and restore for ratings, mixes, sessions, journal, tests, scenes, routines, comparisons, favorites, theme, spatial and effects settings. Legacy migration, corrupt-record preservation, optional IndexedDB recovery mirror, raw recovery export and local deletion.
- Data-boundary validation, CSV formula neutralization, import limits, microphone race protection and security headers.
- Pure validation and DSP modules, worker-based nature preparation where supported, 32 MiB retained nature-buffer cache and short looped instrument models. Audio-clock completion checks and conservative digital gain curve.
- Activity chart, octave-folded vocal pitch guide, contextual research explanations, recording of scan gain and dwell, sleep-timer continuation for simple sessions, more keyboard and screen-reader labels.
- Retains v5.1 iPhone safe-area protection, 75 original presets, 37 synthesis types and existing 12 workspaces.
- Version-aware service worker and update confirmation, reproducible unit/static and Chromium integration tests, CI configuration.

### Compatibility / migration
The original manifest identity and legacy localStorage keys are recognized. New data is stored in a single v6 snapshot; IndexedDB holds an asynchronous recovery copy. Legacy records remain until the user explicitly deletes them. Export a full backup before upgrading or rolling back: older versions do not understand v6-only data. The standalone HTML is for local use; installable offline behavior requires the ZIP hosted on HTTPS or a trusted localhost context.

### Not yet certified or complete
No real-origin browser lifecycle or physical mobile testing in the restricted build environment; CI is configured but has not run remotely. The old UI and graph override architecture remains partially in place. IndexedDB is a recovery mirror rather than the sole transactional primary database. Further refactor, security and accessibility audit, real-device profiling, audio sample quality evaluation, and product usability testing are release gates. No medical or scientific validation is implied.
