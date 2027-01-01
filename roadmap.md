- [x] Audit remaining items (Dec 23): office-only "Refund needed" marker; working client cancellation (no refund); care report review/resend queue (63 since Sept 14, 131 older without a delivery record; nothing sent); payment amount from stored total only; payment reference attach verified; server-calculated check-in/sign-out distance; completion trigger no longer pre-stamps care reports. Database rules live; app and backend functions not published/deployed.
- [ ] Office: review the Care Reports queue and decide resend / do not resend per report
- [ ] Deploy of create-payment-intent changes pending owner approval (payment-link page must be published with it)
# Task Roadmap

## In Progress
- [x] "Crawled – currently not indexed" (Dec 27): language-city template rewritten without local-caregiver claims, unsupported languages show an honest noindex notice, 300 weekend pages merged into home-care city pages, links limited to eligible pages; preview inspected, no tests run, not published.
- [ ] Owner decision: keep or reduce language pages for languages listed by only one or two caregivers.
- [x] Search-intent wording for Ontario home care: 34 service pages on one shared template, 7 local service families, 607 city pages, PSW city pages and directory links updated; 50 km rule, sitemap and routes unchanged; preview checked; no tests/publication.
- [x] Search Console source repair: eligible recruitment pages retain self-canonicals; punctuated St. Thomas aliases consolidate to the valid canonical page, its breadcrumb link is repaired, and preview/sitemap/robots outcomes were checked without tests, validation, or publishing.
- [x] All 16 duplicate examples classified against preview; no source changes needed. Dotted St. Thomas URL stays a true 404 (Lovable hosting serves dotted paths as missing files and ignores _redirects); its only inbound link was fixed in bce1e6d3.
- [x] Ontario municipality home-care pages: 309 → 607 city planning pages (+298 census municipalities), sitemap 14,042 → 14,340, no removals; preview checked; published.
- [x] Expanded reviewed Ontario catalog planning pages: 10,191 → 14,042 URLs (+3,851, no removals); existing duplicate/language/privacy/booking gates preserved; sitemap, automatic compilation and rendered desktop/mobile checks passed; no tests/publication. Details: docs/ontario-catalog-customer-seo-2026-11-23.md.
- [x] Ontario customer local/task expansion: 8,735 → 10,191 sitemap URLs; 64 strict-inventory localities, 1,472 additions/16 stale exclusions; generated sitemap and desktop/mobile preview checked; no tests/publication. Details: docs/ontario-customer-seo-expansion-2026-11-23.md.
- [x] Repaired silent SEO evidence-generation failure; complete inventory, 8,650 matching manifest/sitemap URLs, 147 targeted tests and desktop/mobile metadata checks passed; no deployment. Details: docs/seo-noindex-generation-repair.md.
- [x] Ontario customer SEO: improved 69 city pages, four existing hubs, 1,216 standard local and 2,296 task-language pages; 8,651 sitemap URLs (+ existing respite hub only), 131 targeted checks and preview validation passed; publication reserved for owner. Details: docs/ontario-home-care-seo-validation.md.
- [x] Unpublished Ontario family cluster: strengthened home-care entry and two existing service hubs; recovery/memory city eligibility roster-restricted; 69 localities unchanged; preview/metadata/sitemap checked (8,650 URLs), no tests/deployment. Details: docs/ontario-family-care-cluster.md.
- [x] Customer home-care SEO: improved main entry and homepage claims/links; consolidated two duplicate entries; excluded unverified Beaverton; 8,588 sitemap URLs, 183 tests passed, mobile/desktop phone and booking-entry checks passed; no publication. Area expansion stopped: Ontario has no approved city/zone list, and nearby home listings do not establish served areas.
- [x] Further SEO source audit: 656 task-bounded local care pages and 2,260 language-specific task pages added; 8,591 sitemap URLs; 178 SEO tests passed and mobile metadata/discovery checked; no export or publication.
- [x] Bulk PSW Direct SEO eligibility: 820 evidence-backed local care pages added; launch/service gates, sitemap/metadata/discovery synchronized; focused tests and browser checks passed; unpublished.
- [ ] Ping-and-watch live test: CDT-000447 pinged to 52 Hamilton-area caregivers (all push deliveries HTTP 200); awaiting a PSW to claim, arrive, check in, complete care sheet, and sign out

## Done
- Phase 3 shift/attendance/care-sheet hardening: voided attendance blocks completion, weak-GPS sign-out routes to office review, safety/incident + follow-up fields, one-time client report delivery, earnings routed to pending office review (28 new tests)
- Firebase Android config (`google-services.json`) added for ca.pswdirect.worker; copied into the generated Android project via `npm run cap:firebase:worker:android`, verified in CI. Server-side FCM service account still to be connected.
- Caregiver dashboard review — reported (upcoming orders, history + care sheets exist; coverage map component is dead code, improvement not authorized)
- City field added to client booking flow (pickup + destination city in new-client and returning-client flows); typecheck clean
- Fixed broken push deep link (/psw/jobs/undefined) — notify-psws now resolves booking_code from booking_id; deployed
- Islamabad SEO hub + 4 service pages: routes, internal links, sitemap, typecheck, tests (unpublished)

## Phase 6 — Notifications & alerts (complete, awaiting approval)
- [x] Office address-problem alert sender corrected to PSW Direct and deduplicated
- [x] Device registration lifecycle: protected register/deactivate actions, one owner per device, invalid-device cleanup
- [x] Delivery status taxonomy recorded honestly (service_accepted != delivered)
- [x] Server-side rate limits: test alerts (5/hr), device registration (20/hr)
- [x] Admin notification delivery dashboard with masked recipients and channel gaps
- [x] Phase 6 contract tests (22) — full suite 579 passing
- [ ] Real-device Android beta verification (needs a physical handset; no device registered yet)
- [ ] iOS: APNs key + provisioning not yet supplied

- [blocked] Fix www.pswdirect.ca HTTPS TLS failure — needs DNS edit at Bluehost (delete conflicting CNAME for www, keep A 185.158.133.1); same fix for www.psadirect.ca. Blocker: external registrar access

## Alberta launch readiness (Oct 16) — Alberta stays OFF
- [x] Checklist reopened (14 stale ticks), evidence-gated ticks, go-live guard
- [x] Alberta tax fail-closed (client, server, create-booking); Ontario unchanged
- [x] Alberta HCA/LPN/RN verification requires recorded registration evidence
- [ ] Admin form to record registration evidence (RPC exists; no screen yet)
- [ ] create-booking edge function change not deployed (user said no deploy)
- [blocked] Owner/accountant/lawyer/ops values — see report

## SEO query pages (Dec 29 2026, unpublished)
- [x] One page per search theme; new pages: care after a fall, parent living alone, palliative-at-home information
- [x] Duplicate city and Ontario addresses redirect to the matching page; sitemap regenerated (20,493 URLs, 50 km language rule unchanged)
- [x] Owner chose conservative wording (Jan 1 2027): palliative information only, no awake/overnight guarantee, non-medical post-surgery help, no direct-billing claim

## Booking coverage in every form (Dec 30 2026, unpublished)
- [x] Guest, returning-client, signed-in and one-click rebook use one shared check; pick-up address for transport; checked in preview with saves and charges blocked
- [blocked] Owner: "Doctor Escort" and "Hospital Discharge Assistance" are switched off in the office service list, so signed-in clients cannot select them
- [x] Orders, caregiver matching, alerts and address retries start from the pick-up for transport; guest doctor escorts save the clinic as drop-off; edits after reaching payment create a fresh unpaid order (server parts not deployed)
- [blocked] Owner: sign-out distance is measured from the pick-up, so hospital discharges ending at home go to office review; needs a live database rule change
- [blocked] Real tests after publishing: request reaching the office log, a hospital order alerting caregivers near the hospital, a paid order

## SEO search-intent pages, second pass (Dec 31 2026, unpublished)
- [x] Useful sections from draft commit f26ce34c ported onto the live pages; no live address choice changed
- [x] Four Search Console duplicates redirect to their open page; sitemap rebuilt (20,532 URLs, +39 language pages from new caregiver evidence within 50 km)
- [x] Unconfirmed driving, errand and prescription-pickup claims removed from escort, transport and discharge pages
- [blocked] Owner: redirect the remaining addresses of the same four duplicate families (psw-{city}, psw-{city}-near-me, caregiver-{city}-near-me, transportation-assistance-{city})?
- [blocked] Owner: retire or align the separate backend sitemap, which still lists hidden and redirected addresses

## Conservative service wording (Jan 1 2027, unpublished)
- [x] Doctor escort and hospital discharge pages, homepage form and estimator send families to the office while the services are switched off
- [x] Post-surgery, overnight and insurance wording corrected on search pages and older hidden pages; sitemap unchanged at 20,532 pages
- [x] Old backend sitemap address redirects to the site's sitemap (takes effect once accepted and released)
- [blocked] Owner: the booking task is still named "Wound Care/Post Surgical" in the office task list
