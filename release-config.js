/* Keep empty until each signed installer / store page has been verified.
   Direct OS links must be HTTPS (or root-relative on this site).
   Shared trial page is an explicit fallback, not a direct installer. */
window.RESCUE_RELEASE = {
  vocal: { mac: "", windows: "", trialPage: "", buy: "", price: "" },
  stream: { mac: "", windows: "", trialPage: "", buy: "", price: "" },
  builderVideo: "",
  // Only set after measuring the specific named host/chain.
  benchmarks: { conventional: { samples: null, cpuPercent: null }, rescue: { samples: null, cpuPercent: null } }
};
