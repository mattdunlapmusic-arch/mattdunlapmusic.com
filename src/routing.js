"use strict";
(() => {
  const host = location.hostname.toLowerCase().replace(/^www\./, "");
  const path = location.pathname.replace(/\/+$/, "").replace(/\/index\.html$/, "");
  const config = window.RELEASE_CONFIG;
  const hosts = config.domains;
  const mappedHost = Object.keys(hosts).find(key => hosts[key] === host);
  const pathRoute = path === "/stream-rescue" ? "stream" : path === "/vocal-rescue" ? "vocal" : null;
  const route = pathRoute || mappedHost || "hub";
  window.RESCUE_ROUTE = route;
  window.RESCUE_ROUTE_LINK = key => mappedHost ?
    "https://" + hosts[key] + "/" :
    (key === "hub" ? "/" : key === "stream" ? "/stream-rescue/" : "/vocal-rescue/");
  document.documentElement.dataset.route = route;
  const title = route === "stream" ? "Stream Rescue — Broadcast Bus Processing" :
    route === "vocal" ? "Vocal Rescue — Vocal Channel Strip" : "Rescue DSP — Two Inserts. One Signal Chain.";
  document.title = title;
})();
