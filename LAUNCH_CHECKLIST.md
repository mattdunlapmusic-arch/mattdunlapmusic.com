# Rescue Series desktop launch checklist

The December 22 desktop launch requires six owner-confirmed values in index.html:
both prices (USD), both Gumroad trial URLs, both Gumroad checkout URLs. Do not
publish guessed URLs, and do not treat publicly visible GitHub build ZIPs as a
substitute for the intended licensed trial or checkout flow.

Run from the repository root with Node 18+:
```sh
node scripts/check-launch.mjs --prelaunch  # tests UI behavior and prints missing values
node scripts/check-launch.mjs              # fails until all six values are syntactically valid
```
No requests are made to Gumroad and no secrets are required. After configuration:
1. Verify both checkout pages are owned by Matt Dunlap Music, show the approved price,
   and deliver the specific approved licensed binaries.
2. Download both trials on clean Mac and Windows test machines; check install,
   activation, expiry, and refund/support paths. Do not claim notarization unless verified.
3. Remove/update all static "Launching Dec 22" copy and metadata when the owner
   authorizes actual launch, including launch-notice CTAs. Review privacy/terms.
4. Exercise the purchase flow using Gumroad's supported test mechanism; confirm
   no unexpected charge or live customer data. Review mobile and desktop layout.
5. Owner approves release, checkout links, price and deployment. This PR does
   not change live DNS, prices or checkout links.
