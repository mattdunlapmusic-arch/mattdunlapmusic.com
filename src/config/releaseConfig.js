/* Rescue DSP release configuration — edit here, never in UI components.
   Do not populate URLs or mark assets verified before testing the release. */
window.RELEASE_CONFIG = Object.freeze({
  brandName: "Rescue DSP",
  pricing: { vocalRescue: 79, streamRescue: 79, rescueBundle: 129 },
  installers: { vocalMacUrl: "", vocalWinUrl: "", streamMacUrl: "", streamWinUrl: "" },
  checkout: { vocalUrl: "", streamUrl: "", bundleUrl: "" },
  benchmarks: { vocalLatencySamples: null, vocalCpuPercent: null, streamLatencySamples: null, streamCpuPercent: null },
  featureFlags: { hasRealAudioStems: false, hasWalkthroughVideo: false, hasVerifiedBenchmarks: false },
  assets: { walkthroughVideo: "", signature: "/assets/matt-signature.svg", studioPortrait: "" },
  notification: {
    // A static site cannot independently store an email list. A verified
    // same-origin endpoint may accept JSON {email, product, os, action}.
    endpoint: "",
    email: "matt@mattdunlapmusic.com"
  },
  domains: { hub: "rescuedsp.com", stream: "streamrescue.app", vocal: "vocalrescue.app" },
  stems: {
    vocal: [
      { id: "dynamic-lead-vocal", label: "Dynamic Lead Vocal" },
      { id: "harsh-wireless-handheld", label: "Harsh Wireless Handheld" },
      { id: "intimate-studio-vocal", label: "Intimate Studio Vocal" }
    ],
    stream: [
      { id: "spoken-to-full-band-transition", label: "Spoken-to-Full-Band Transition" },
      { id: "raw-board-matrix-feed", label: "Raw Board Matrix Feed" },
      { id: "dynamic-livestream-program", label: "Dynamic Livestream Program" }
    ]
  }
});
