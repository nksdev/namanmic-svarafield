# namanmic FreqNadi v5.1 — Easy Mode

This is a usability upgrade to v4; the original audio engine, 75 presets, 37 synthesis types, and v4 workspaces are retained. No runtime dependencies, AI, or server-side processing.

## Start here
- Home: one tap to play a popular sound, or open the sound library, chakra meditation, frequency discovery, breathing, nature, mixer, or 3D sound worlds.
- Bottom player: always available on ordinary pages. Move the actual master volume slider or tap +/− (5 percentage points). The percentage is digital gain, not acoustic loudness. Startup remains at 8%; device volume is controlled separately by the OS. Stereo is preferred for fresh installations where local storage is accessible.
- Play/Pause and Stop: generated session audio resumes by restarting the remaining segment; other tools may stop instead of pause. The stop button also stops existing mic/breathing tools as in v4.
- Sounds: searchable category chips, direct playback, expandable details and custom synthesis. Nature cards remain available under an expandable section.
- Discover: quick 10-tone scan, blind 10-tone plus silence scan, and expandable custom scan settings.
- Tools: grouped, searchable links to all workspaces and direct links to the immersive workstation tabs. Use the global search for sounds and tools.
- Mobile: Home / Sounds / Chakras / Discover / Tools. Existing edge-back and bottom-nav gestures retained, with the tab swipe order updated.
- Advanced features remain in the full workspaces. Existing storage keys are unchanged; use the original backup/restore features before switching origins or browsers.

## Deployment
Upload all files in this directory to the root of your GitHub/Vercel static site. No build command. For local testing, serve the directory on localhost (for example `python3 -m http.server 8080`). The service worker uses a new v5 cache and includes `easy.css` and `easy.js`. After deployment, an old installed PWA may require reopening/reloading to pick up the new service worker.

## Verified
Chromium mobile-size tests: one-tap 432 Hz playback, visible master slider, +5 volume control, live audio gain change from 0.04 at 8% to approximately 0.375 at 75%, synchronization with the original volume controls, pause/resume, tool search and direct EQ routing, nature category and details expansion, quick scan with 10 tones, saving a frequency. No uncaught JS errors in those tests. Desktop and mobile screenshots were reviewed. Native phone installation, physical headphone loudness and offline reload were not tested. Previous v4 limitations still apply; this is a UI upgrade, not a rewrite of all DSP features.

## Previous version documentation (v4)

# namanmic FreqNadi v4.0 — Immersive Sound Workstation

Vanilla HTML, CSS and JavaScript. 75 built-in sound presets, 37 engine types (the original 33 plus four synthesized instruments). No AI, accounts, analytics, external runtime libraries or downloaded audio samples. All original 65 presets are retained.

## Run or deploy
- For a quick local preview open index.html, or the separately provided standalone HTML.
- For a PWA, serve this directory over HTTPS or localhost. For example, `python3 -m http.server 8080 --bind 127.0.0.1` then open http://localhost:8080. Deploy this directory as a static project (no build step) on Vercel, GitHub Pages or a comparable host. Keep manifest, service worker, JS, CSS and icon files beside index.html. A phone accessing a LAN IP over ordinary HTTP will generally not qualify for service-worker installation; use HTTPS.
- Android/desktop Chromium: use browser Install app when available. iOS Safari: Share → Add to Home Screen (browser wording varies). Visit online first so the service worker can cache assets. Standalone HTML does not provide the separate PWA assets.

## Nature soundscapes
Forest dawn, Birdsong, Forest river, Waterfall, Rain in the woods, Night forest, Open meadow, Coastal waves, Distant thunder and Pond at dusk. Original rain/ocean/wind/stream/fire presets also upgraded. Each scene uses locally generated filtered noise, layered chirps or other events as appropriate, stereo panning, a 24-second loop with overlap blending and deterministic procedural variation. Nature sounds are simulations, not actual field recordings. The nature studio includes editable forest and water mixer recipes. Mix any of the presets in up to eight layers, including pure tones and ambient beds, with individual level and pan. Broadband nature and noise are not single-frequency signals. WAV export is stereo 44.1 kHz 16-bit PCM (up to 120 seconds).

## Mobile navigation
- Fixed five-tab bottom navigation with safe-area spacing.
- Swipe right from the left content edge to go back; swipe horizontally across bottom navigation to change main section; drag a sheet handle downward to close. Standard buttons remain available. Native browser/OS gestures may take precedence.
- Dialog and view navigation is represented in app-owned browser history. Search, themes, volume, global stop, Zen mode and sleep timer remain available.

## Earlier-version verification (v2/v3)
Node syntax checks; isolated Chromium mobile viewport tests: 75 presets, 10 nature cards, nature playback state, 4-layer forest recipe, offline audio rendering for every new nature preset with nonzero finite stereo samples, stereo WAV export header (44.1 kHz, 16-bit, 2 channels), modal close, simulated edge swipe and bottom-tab swipe, pointer drag to dismiss sheet, save 369 Hz scanner trial. No uncaught JavaScript errors during those checks. Real hardware sound quality and native touch behavior not assessed. HTTP navigation blocked in the test environment; service-worker activation, offline reload, PWA installation and Safari/iPhone device compatibility still need device testing.

## Retained limitations
Original app is a functional prototype, not an exact implementation of all prior specifications. Sleep timer stops/fades audio but does not extend shorter sessions; full protocol URL sharing, vocal octave-folding gauge and weekly streak chart remain incomplete. Browser microphone permissions, actual persistence and background audio depend on device/browser. All generated nature/instrument sounds are approximations, and repeated loops can be audible. Keep hardware volume low. User preference ratings and spiritual associations are not proof of medical effects.

## v3 spatial audio
- Master digital gain range is now 0–0.50 (previously 0–0.12), default slider 8% on every reload. This is approximately +12.4 dB of gain at the same slider position before spatial processing and compression; perceived loudness varies. Use a low hardware volume. A final compressor and bounded soft ceiling limit digital peaks, not actual ear SPL.
- Global Stereo, 3D Space (fixed HRTF virtual sources), and 8D Orbit (two moving HRTF virtual sources), adjustable depth and 5–40 s orbit. Browser fallback uses stereo panning. Binaural-containing mixes, discovery, and L/R test tones bypass spatial processing.
- WAV mix export and local audio/recording export (maximum 120 s) use selected spatial setting. No audio uploaded. Mic monitoring is never enabled.
- Spatial settings are saved locally; volume is deliberately reset to 8% at reload.
- HRTF is a generic browser model, not personalized spatial audio, Dolby Atmos, or a true eight-dimensional format. Actual physical listening and device-specific behavior require testing.

## v4 immersive workstation
Open Overview → Immersive Workstation (also in More and the desktop sidebar). Six sub-tabs:
- Environment: six editable scenes (Forest Sanctuary, Himalayan Sanctuary, Deep Ocean, Cosmic Journey, Rainy Night, Resonance Cave), up to eight virtual sources, HRTF per source, angle, elevation, distance, independent orbit, randomized gradual amplitude evolution, room/temple/cave impulse responses, optional full-screen canvas, local save, JSON import/export, configuration link, WAV rendering. Changes to scene source parameters require replay. Nature sources use procedural loops, not genuine recordings. Scene-specific positions bypass the global orbit to avoid double spatialization.
- Audio effects: ten-band EQ, bass shelf, reverb, feedback echo, stereo width, harmonic soft saturation, compression, bounded live RMS normalization. Effects default off. Adaptive RMS normalization is live only; offline export includes the other effects. Effects and spatialization are bypassed for blind comparisons, discovery, L/R tests and binaural-containing mixes. All levels remain digital values, not calibrated acoustic SPL.
- Frequency DNA: purpose-specific mean ratings and trial counts, blinded repeated A/B and randomized round-robin preference comparisons, optional silence, tie responses, CSV. These measure subjective preferences, not clinical or biological effects.
- Sound craft: flute, sitar-inspired, tabla-inspired and chime synthesis, major/minor/pentatonic, Bhupali/Yaman-inspired scales, just and Pythagorean tuning. Local pitch estimation and harmonic instrument approximation (not full speech conversion), reverse playback and WAV export. Maximum audio file size 30 MB; reverse/render uses up to 120 seconds.
- Automation: up to 20 stages/60 minutes, overlapping crossfades, initial/final amplitude, pure-tone/sweep pitch ramps and independent orbit. Routines containing binaural stages use direct stereo throughout. Local collections, JSON import/export and configuration share links. Links contain configuration, not audio or personal logs; use the hosted URL to share. Original v3 mixer and routine links are not retrofitted.
- Settings: persistent mini player, generated sound pause/resume, OS Media Session action handlers where supported, optional vibration, reduced motion, lower visual refresh and reverb bypass in battery mode, fullscreen and PWA install. Pause/resume restarts a remaining generated segment; file/automation/scan playback uses stop rather than exact seek. Background audio and hardware controls are browser-dependent.

## v4 test results
Node syntax checks for app.js and immersive.js. Isolated Chromium browser tests (inline HTML, actual Web Audio API): initialization with 75 presets, 37 types and 12 workspaces; mobile navigation; 5-source forest scene playback; pause/resume; EQ/effects playback; blind A/B trial completion and result reveal; flute playback; 2-stage automation with overlap; 6-second scene WAV download (44.1 kHz stereo 16-bit, nonzero distinct left/right channels); 220 Hz test audio estimated at about 220.5 Hz; voice-harmonic approximation; reverse WAV export; bypass for binaural; JSON scene/routine roundtrip. No uncaught JS errors during these checks. Test environment blocks HTTP/HTTPS navigation, so real-origin storage reload, link navigation, service-worker install/offline reload and native PWA/OS behavior are unverified. Real sound quality and physical headphone volume require device testing. Existing sleep timer extension, vocal octave-folding gauge and weekly streak charts are not implemented. No clinical efficacy is asserted.

## v5.1 — Safe-area PWA hotfix

- Requests an opaque iOS status bar (`black`) and `viewport-fit=contain` rather than drawing controls under the status bar. Standalone manifest identity and storage keys are unchanged.
- CSS honours all four browser safe-area insets; `safe-area.js` adds conservative missing-inset fallbacks for iPhone standalone or fullscreen shells. This may reserve extra space on some devices when iOS does not expose its actual geometry.
- ResizeObserver measures the header, fixed audio player and navigation, keeping the scrolling content clear of both. Tablets and landscape phones also get fixed navigation, with a compact landscape player. Modal heights, close buttons and Zen fullscreen controls account for safe areas. Visual viewport events update modal spacing when a keyboard is detected.
- Versioned CSS/JS asset URLs and a new service worker cache `freqnadi-rebuilt-v5.1` prevent stale v5.0 cached assets after deployment. Existing local data is not intentionally cleared.
- Tested in Chromium at 402×874 (simulated iPhone full-height, 64px/34px fallback), 874×402 landscape, 320×568, 430×932, 1280×800 and 402×812 (simulated OS-reserved status bar). No horizontal overflow or uncaught JavaScript errors in these layout tests; player and tabs align, scroll padding covers both, and search/Zen controls are clickable. Not a physical iPhone or actual iOS WebKit test.

Deploy all files together to the existing HTTPS site. Close and reopen the installed app after deployment, with internet access, then reopen once more if necessary. Check that the footer says v5.1. Some iOS releases retain install-time status bar metadata; if it still overlaps, export a JSON backup from My Frequency Profile before removing the old Home Screen icon and adding it again from Safari. Restore the backup if needed. Do not delete browser/site data unnecessarily.
