# namanmic SvaraField v6.0.0 — Production Release Candidate

Discover your own frequency. A private, local-first meditation, frequency discovery, spatial audio and acoustic experimentation workstation. Retains 75 sound presets, 37 synthesis types, 12 original workspaces, eight-layer mixing and WAV export. No AI, account, backend or external runtime dependency.

## Run
From the project root:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://localhost:8080. For a local server that mirrors deployment security headers, use `python3 tests/serve.py 8080`. On Vercel, use **Other**, project root, no build or install command. HTTPS is needed for PWA and microphone support on remote hosts. Install via Safari Share → Add to Home Screen or the browser's Android/Desktop installation control. System support varies. The standalone HTML distributed separately can play generated tones without hosting, but cannot provide the hosted service worker and worker fallback may run on the main thread.

## Daily use
Home offers one-tap Sleep, Relax and Focus sound choices, chakra practice and direct discovery. Listen includes the library, chakras, breathing, mantras and nature. Discover scans and saves preferences, including blind trials and silence. Create opens the mixer with direct links to custom tones, 3D scenes, EQ, instruments and automation. Library includes frequency profiles, journal, evidence, experiments, acoustic tools and Data & Privacy. A persistent player exposes app gain, plus/minus, stop, playback, spatial mode and timer. Begin at low device volume.

## Upgrade safely
1. Back up your old data. v5.1's main export does not include every workstation collection; save its scene/routine configurations separately if possible.
2. Deploy this project. For an in-place upgrade, keep the original HTTPS origin and manifest identity. For the new SvaraField site, export the old app backup and restore it manually; browser storage does not transfer across origins.
3. Open the installed app while online. If prompted, finish active sessions in all tabs and accept the update. The service worker does not automatically reload active sessions.
4. Confirm footer v6.0, verify data migration in Library → Data & Privacy, then download the complete v6 backup.
5. If the app does not update, open the new URL in Safari/Chrome and check the footer. Reinstall only after preserving backups. Some OS status-bar configurations persist until reinstallation.

Older releases cannot read v6-only changes. Do not roll back without a verified backup. Rollback should deploy a new versioned shell from a known-good commit and preserve data; test it on staging. Legacy keys remain for recovery until deletion is confirmed.

## Data and privacy
One validated versioned local snapshot replaces the separate primary collections; IndexedDB is an asynchronous recovery mirror. Complete backup covers ratings, mixes, sessions, journal, tests, scenes, routines, comparisons, favorites and settings, not raw audio. Import rejects malformed nested data before replacement. Data is not encrypted by this application. Download audio and backup files independently. Browser storage can be cleared by the OS. Local processing is not a claim of anonymity from the website host.

## Development checks

```sh
npm run check
npm test
python3 -m pip install playwright==1.57.0
python3 -m playwright install chromium
python3 tests/browser.py
```

`CHROMIUM_PATH=/usr/bin/chromium` can select an installed browser. `python3 tests/browser.py --isolated` runs a fallback smoke suite using the standalone document and simulated localStorage. It is not a service-worker/IndexedDB test. The GitHub Actions workflow runs the real-origin test in CI. CI is supplied, not remotely executed during this build. No npm runtime libraries are required.

## Documentation and status
- `docs/ARCHITECTURE.md` — implementation boundaries and residual architecture debt.
- `docs/RELEASE-GATES.md` — verified findings and required production acceptance tests.
- `docs/V5-1-FEATURE-REFERENCE.md` — prior feature documentation for reference, not the authoritative v6 verification record.
- `SECURITY.md` — policy and residual risks.
- `CHANGELOG.md` — version changes and migration.

This is a production-hardening **release candidate**, not certified enterprise software. Physical iPhone/Android compatibility, real-origin offline lifecycle, full WCAG/ASVS verification, performance benchmarking, authentic sound packs and complete legacy-to-TypeScript/AudioWorklet migration remain outstanding. 3D/8D is virtual spatial sound; not Dolby Atmos or eight physical dimensions. Frequency ratings and experiments are subjective; no medical treatment or chakra activation claims. The user/maintainer must decide the public distribution license; none has been assigned on their behalf.

## New brand and deployment
SvaraField is the public name of the FreqNadi v6 release candidate. Internal storage keys and backup schema identifiers retain their legacy names intentionally. The release is not certified enterprise software. See docs/RELEASE-GATES.md for pending checks.

To create a separate public repository under nksdev, run `bash publish-github.sh` from this folder after installing and authenticating GitHub CLI. It will refuse to overwrite an existing repository. Then import the repository at https://vercel.com/new (Other framework, no build command, project root).

## GitHub Pages deployment

Use `bash publish-github.sh` from a freshly extracted project folder after authenticating GitHub CLI as nksdev. It creates a public repository and attempts to enable Pages from main / (root). Alternatively enable Pages in repository Settings manually. The expected URL is https://nksdev.github.io/namanmic-svarafield/. The `.nojekyll` file bypasses Jekyll. Runtime assets use relative paths. Vercel-specific headers in vercel.json are not applied on Pages; the remaining production release gates still apply. GitHub Pages project sites under the same owner share a browser origin: legacy data keys are retained and may be shared with another FreqNadi/SvaraField project at that origin. Back up data before use.
