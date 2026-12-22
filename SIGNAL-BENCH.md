# Rescue DSP — Signal Bench V3

## One codebase, three storefronts
The root document is the single page shell; `src/routing.js` selects a storefront from hostname or path before first paint. Static path entry points `/vocal-rescue/` and `/stream-rescue/` are generated copies of the shell with dedicated title metadata (regenerate after HTML edits). Configure all three production domains to serve this same build using a multi-host static hosting configuration; GitHub Pages' existing custom domain settings are unchanged. Configure DNS, certificate, and host mapping separately. Preview paths work without purchasing or changing domains.

- `rescuedsp.com` (and preview root): both products, synchronized selector, combined pricing, licensing, builder.
- `streamrescue.app` or `/stream-rescue/`: Stream-only interface/three stems/CTAs, Pro & Easy images, optional bundle link.
- `vocalrescue.app` or `/vocal-rescue/`: Vocal-only interface/three stems/CTAs, 6-to-1 chain, Simple & Tune images. Replace Tune with verified Channel screenshot if supplied.

## Central configuration
Edit `src/config/releaseConfig.js`. Single prices are $79, bundle $129 (save $29); OS links and Gumroad checkout URLs are intentionally empty until verified. Real trial and buy URLs navigate directly when populated. Empty URLs use the accessible native Download Center dialog. Without a configured verified same-origin POST notification endpoint, the dialog prepares a mailto signup; the visitor must send it. The static site does not persist emails or fake subscriptions. A production notification endpoint must validate addresses, handle consent/security, and provide real confirmation.

## Recorded proof
Put these aligned, delay-compensated pairs at the public site root `/audio/{id}-raw.mp3` and `/audio/{id}-rescued.mp3`:
- dynamic-lead-vocal
- harsh-wireless-handheld
- intimate-studio-vocal
- spoken-to-full-band-transition
- raw-board-matrix-feed
- dynamic-livestream-program

Set `hasRealAudioStems: true` when assets are verified. Until then, the working monitor clearly identifies **test signal / demo processor**, not actual Rescue processing. Browser meters report sample peak, approximate K-weighted loudness, and measured demo-processor gain reduction. Recorded MP3 files do not contain actual plugin GR; that reading is hidden in recorded mode. Both channels share an audio clock and gain-switch without restarting. Confirm MP3 alignment offline.

Set `hasWalkthroughVideo` only with a verified same-origin video; set `hasVerifiedBenchmarks` only after documenting the release host/sample rate/buffer/settings. Unverified benchmark rows and video are fully hidden. Existing legal publisher disclosures are retained until the legal entity/DBA is verified. No daemon-free or fully offline activation claims are asserted without verification.

Replace `assets/matt-signature.svg` with the approved scan; current file is a crisp typeset name, not a simulated handwritten signature. Optional monochrome portrait is hidden until configured.

## Release checks
Verify prices/license terms, signed installers and checkout, emails, DNS/TLS and all host/path routes, Safari/mobile audio, and the actual aligned audio export. Check privacy/consent when enabling signup endpoint.
