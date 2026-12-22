# Signal Bench — release handoff

This is a static, dependency-free replacement homepage. Keep the existing privacy page, stylesheet and product image assets; main remains untouched until review.

## Production asset drop
Export matched, consistently channel-mapped raw/processed files from the **same time origin**, including any plugin delay compensation. Exact path pairs at the site root:

- `/audio/dynamic-lead-vocal-raw.mp3`, `/audio/dynamic-lead-vocal-rescued.mp3`
- `/audio/spoken-to-full-band-transition-raw.mp3`, `/audio/spoken-to-full-band-transition-rescued.mp3`
- `/audio/raw-board-matrix-feed-raw.mp3`, `/audio/raw-board-matrix-feed-rescued.mp3`

Compare decoded waveform alignment offline; MP3 encoder padding and processing offsets cannot be inferred reliably by the browser. Export both at the same length with the same encoding settings. The engine rejects gross duration mismatches, uses one Web Audio clock and two simultaneous sources, and changes gains over 12 ms without seeking or restarting. Current fallback is a labeled procedural signal, **not** a plugin output or real-world recording.

Browser readings are sample peak and approximately K-weighted short-term loudness, not laboratory LUFS or true peak. For actual plugin gain-reduction measurements, supply a synchronized telemetry export and implement a reader; MP3 alone does not contain it. Synthetic GR reports the browser compressor's actual gain envelope.

## Release settings
Edit `release-config.js`:
- Fill `vocal.mac`, `vocal.windows`, `stream.mac`, `stream.windows` with verified direct signed installers.
- Optional `trialPage` is the shared Gumroad trial page, labeled as such.
- Fill `buy` and `price` only when store pages are verified.
- Fill `builderVideo` with a same-origin capture video. Existing video placeholder is intentional.
- Populate measured latency samples and CPU percentages only after documenting same-host/sample-rate/buffer/settings/transport benchmarks for the conventional and Rescue chains. A dash means not measured.

The primary link adapts to OS and chosen product; empty values route to the existing support email as clearly labeled requests, not dead or misleading download buttons. Unknown OS defaults to a macOS option with Windows shown immediately beneath it.

## Review gates
- Confirm builder note wording and brand mark.
- Verify offline activation versus offline operation, lack of iLok/daemon and perpetual plugin licensing on signed release builds. Daemon-free operation is a target pending verification.
- Verify signed OS installers, store URLs, exports, level matching and intended listening level.
- Test real A/B pairs in macOS Safari, Chromium/Firefox, Windows and iOS/Android; check decode, routing, playback/seek, loop, no clipping, and sustained metering performance. The canvas uses requestAnimationFrame rather than promising a guaranteed device-independent 60 fps.
- Remove remaining placeholder disclosures only after evidence is supplied.

## Editorial refinement (v2)
The hero uses two instrument-style product buttons in place of a native select. The selected plugin image, audition stem, and trial CTA remain synchronized. Dedicated full-width GUI exhibits follow the bench, with open technical rows and configured (not fabricated) pricing. Desktop composition keeps the monitor reachable; small screens use a single full-width screenshot at a time, rather than two side-by-side thumbnails.
