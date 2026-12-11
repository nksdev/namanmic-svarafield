# Release acceptance and verification — v6.0.0 RC

## Verified in this build
- Node syntax checks, eleven automated unit/static tests: nested schemas, versioned backup, legacy migration, corrupt-record preservation, CSV formula neutralization, digital gain, instrument PCM, memory cache, worker PCM and precache consistency.
- Isolated Chromium: sixteen smoke assertions/groups including 75 presets / 37 synthesis types, no duplicate live IDs, real gain adjustment, pause/resume, saved scan, saved scene and routine, full JSON export, malformed backup rejection, WAV file structure and nonzero PCM, multi-source scene playback, bounded node count for 30-minute instrument, five screen sizes with accessible search and Zen dialogs. Simulated notched and landscape layouts passed.
- Local test HTTP server returned the configured CSP and other headers via curl. This is not verification of deployed Vercel headers.

## Not verified: release blockers for production sign-off
The restricted browser returned `ERR_BLOCKED_BY_ADMINISTRATOR` for HTTP and synthetic HTTPS navigation. `--isolated` injects the standalone document at about:blank and simulates localStorage. This does not verify IndexedDB persistence, real-origin CSP enforcement, worker scheduling in a real browser, service-worker cache/reload behavior or native app installation. The default CI test uses a real localhost server and includes persistence and offline checks. It is provided but has not been executed remotely.

| Gate | Acceptance |
|---|---|
| Real-origin CI | Run `python3 tests/browser.py` without `--isolated` in an unrestricted environment. No console/security failures; persistence and offline shell pass. |
| Service-worker upgrade | Install v5.1, migrate data, deploy v6; install pending update only when idle. Test old/new assets, offline reopen, cache eviction, rollback. |
| Physical mobile | iPhone Safari installed PWA and Android Chrome PWA, portrait/landscape, dynamic text, Dynamic Island, keyboard, safe-area spacing and system back gestures. |
| Audio reliability | Lock screen, calls, Bluetooth disconnection, interruptions, volume/mute, sleep expiry, long scenes, eight-source mixes, 3D/8D, recording and offline export. |
| Performance | Establish reference hardware and browser; measure startup, cached tone latency, 30-minute and 60-minute session CPU, memory, thermal/battery and audio glitches. |
| Accessibility | Keyboard and screen reader navigation, contrast in both themes, zoom/large text, focus restoration, reduced motion, WCAG 2.2 AA assessment and automated accessibility scans. |
| Security | Review dynamic DOM sinks, import/restore and cross-tab race cases; validate Vercel response headers and permissions. Formal independent review of applicable OWASP ASVS requirements. |
| DSP quality | Headphone listening tests and objective spectral/loudness checks. Optional authentic, properly licensed nature/instrument sound packs are not bundled. |
| Research | Listening preferences are not medical efficacy. Real loudness matching and calibrated physiological measurement are outside the app's verified capability. |
| UX | Test with new users: one-tap play, ability to find volume and stop, discovery flow, complete backup and restore, mobile onboarding. |
| Legal | Maintainer chooses a software license and confirms third-party credits before public commercial distribution. |

Targets: startup <2 s and cached tone <200 ms on defined reference hardware; zero critical unresolved security/regression issues; fully verified backup/restore and offline startup. These are targets, not measured results.
