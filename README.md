# دعوة فرح — Wedding Invitation Link Maker

Arabic RTL wedding invitation maker, professional PWA. Domain: https://dawatfarah.eu.org (pending EU.org approval; GitHub Pages redirects to it, so the public site does not open yet). Launch steps: `LAUNCH-CHECKLIST.md`.

## Features
- Landing + builder + guest view, 10 themes (gold/rose/emerald/lavender/sand/burgundy/navy/olive/plum/ivory), live preview, countdown, maps, add-to-calendar (.ics), WhatsApp RSVP (attend/decline), copy link, print/PDF
- **Tabs layout:** main tab = invitation builder only (basic data, templates, live preview, create link); tab 2 «دعواتي والضيوف» (saved invitations + guest list); tab 3 «مخطط الفرح» (budget/checklist/timeline/thank-you). Deep link with `?tab=guests` or `?tab=planner` (hash stays reserved for invitation data). Local photo preview lives collapsed inside the planner tab, premium-soon is a small collapsed section at the bottom, and Telegram share is a small icon in the share row — restored without clutter.
- Occasions: wedding / engagement / katb ketab / henna; guest personalization signed into the payload (unsigned `?to=Name` is ignored; only the signed guest name is shown), link expiry (1 day to 1 year after the event)
- Draft autosave on-device, native share sheet, Google Calendar + .ics with day-before reminder, guest-count in WhatsApp RSVP, custom 404 page
- Photo by https URL or upload (compressed in-browser, embedded in link with length guard)
- Optional extras (shown to guests only when filled, all signed into the seal): hosts/parents names, "our story" text + start year, photo gallery (up to 6 https URLs or up to 4 heavily compressed uploads), day program timeline, dress-code note
- Optional extras2 (signed): tap-to-open cover, visual month calendar with heart on the day, attendance guidelines (doors/end times, kids welcome/adults-only, parking), Qur'an verse from a fixed verified list only (no free text; guests are told to pause music before reading), falling petals, and explicit-opt-in background music generated in-browser with WebAudio (no audio files, off by default, guest can stop anytime)
- One-click design presets (7: classic gold / romantic rose / royal burgundy / simple / navy night / olive garden / plum luxury): theme + cover/calendar/petals/verse/message/program/dress defaults, never touching names/date/venue
- **My invitations + guest list (on-device only, no server):** generated invitations saved locally (max 20, copy/WhatsApp reminder/delete); guest list (max 1500, ~241KB in localStorage at full size in tests) with per-guest signed personalized links, send-by-WhatsApp with sent tracking, reminder message, manual RSVP status per guest (confirmed/declined/waiting) with live stats, guest search + filtering, CSV export/import (UTF-8 BOM for Excel, round-trip keeps RSVP), and full local backup/restore as JSON (saved invitations + guests + draft). Personalized links are derived from the main generated invitation, so the ad/confirmation flow is unchanged
- **Invitation QR (fully local):** QR code for the invitation link generated on-device with the bundled MIT `qr.js` (qrcode-generator by Kazuhiko Arase, lazy-loaded, no external QR service ever sees the link) with PNG download
- **Wishes book + wall:** guests write a congratulation on the invitation page and send it to the couple via WhatsApp (validated: no links/phones/spam words; saved on the guest's device); the groom adds wishes from the WhatsApp messages sent to him into a printable on-device wishes wall (manual/paste/CSV import-export, included in backup)
- **Simplification round (2026-12-29, owner's decision):** removed gift list, per-guest door code/QR and door check-in, meal/allergy choice, seating tables and table cards, vendor contacts, share-card image and short video export. Kept: 1500-guest list with personalized links and ready WhatsApp send list, RSVP tracking by pasting WhatsApp replies, wishes wall added by the groom from WhatsApp messages, watermark preview, sparkle/depth effects, link expiry 1 day–1 year. Legacy links/CSV/backups carrying removed data still verify/import safely and the removed data is ignored. Still needs a server: live RSVP dashboard, per-couple custom domain, identity proof
- Optional extras3 (signed, competitor-inspired): YouTube video embed (youtube-nocookie, ID whitelist), embedded Google map, guest FAQ (up to 5 Q|A), day-of contact person with call/WhatsApp buttons, invitation language Arabic/English, font choice (classic/modern), custom accent color; .ics now carries week-before + day-before reminder alarms
- **Wedding planner (on-device only, no server):** budget tracker (planned/paid/remaining in EGP), preparation checklist with progress, day-of timeline builder (sorted, duration-aware overlap warnings, ready template, copy as text for WhatsApp), and thank-you message generator (warm/formal/short tones, copy or send via WhatsApp)
- Installable PWA: `manifest.webmanifest`, `sw.js`, `icon.svg` (PNG icons `icon-*.png` + `og.png` kept locally for store submission; the GitHub connector cannot upload binaries, so the live site references SVG)

## Security & anti-fake (honest limits)
- Strict validation: real-looking names, future date (≤3 years), required venue/address, required valid WhatsApp number, https-only photo URLs and maps links restricted to Google/Apple/OpenStreetMap hosts (javascript:/data: blocked), length limits, spam/impersonation wordlist, no links/phones in message
- XSS-safe rendering everywhere, CSP meta (script-src by SHA-256 hash, no `'unsafe-inline'` for scripts; tests fail if a script changes without updating its hash — re-check CSP when activating AdSense, whose loader may need extra sources), honeypot + time-trap, local rate limit (5/hour, 20/day), confirmation summary + responsibility checkbox before generating
- Review round (2026-12-29): in-page anchors/PWA shortcut no longer open "invalid invitation", corrupt localStorage types cannot crash boot, local photo preview allowed by CSP (`blob:`), invite-link import restricted to dawatfarah.eu.org + legacy github.io hosts, pasted "مش جاي" read as decline, duplicate guests keep row identity, button contrast raised to WCAG AA, meta/privacy copy matched to current features
- **Tamper-evident seal:** each link carries a salted checksum of its payload; edited links refuse to open with a clear warning, and valid links show a "data unmodified" badge
- **Limit:** this is fully client-side. The seal does **not** verify the creator's identity; anyone can create an invitation with any names. Real anti-fake needs a backend with phone-OTP accounts, server-stored revocable invitations, per-account limits and abuse handling — plan in `STORE.md`
- Abuse reports go to GitHub Issues; add an official email before store/commercial launch
- QR codes are generated locally (`qr.js`); the invitation link is never sent to an external QR service

## How the link works
Invitation data + checksum are encoded in the URL hash. Nothing is stored on a server; anyone with the link can view it, so do not put private details in it.

## Tests
Run `node tests/core.test.js` — 180/180 passing (tamper detection incl. guest name, expiry, XSS, dangerous/maps URLs, phone, spam, occasions, old-link compatibility incl. legacy gift/meal data verified-then-ignored, Arabic round-trip, no ads on guest view, presets, personalized guest links, guest CSV export/import incl. legacy columns ignored, saved invitations, QR matrix, wishes wall paste/CSV, RSVP stats/search and pasted-WhatsApp-reply updates, backup JSON, extras3 video/faq/contact/lang/font/accent, planner budget/checklist/timeline/thank-you, accessibility checks, tabs layout, removed-feature absence checks, watermark preview, expiry options, sparkle/depth effects, WhatsApp send list, 1500-guest performance).

## Deploy / stores
Static hosting as-is (GitHub Pages / Vercel / Netlify). Google Play via TWA/Bubblewrap and App Store via Capacitor: see `STORE.md` (developer accounts/fees are the owner's).

---

## بالعربي
موقع عربي احترافي لعمل دعوة فرح برابط واحد: 10 تصميمات و7 قوالب، قائمة ضيوف حتى 1500 على الجهاز بروابط شخصية ومتابعة تأكيدات بلصق ردود الواتساب وحائط تهاني يضيفه العريس من رسائل الواتساب، عد تنازلي، خريطة، تأكيد حضور واتساب، بصمة سلامة تكشف أي تعديل في الرابط، وصلاحية للرابط. البيانات جوه الرابط من غير سيرفر. البصمة لا تثبت هوية منشئ الدعوة؛ المنع الحقيقي للدعوات الوهمية محتاج حسابات وتأكيد رقم موبايل على سيرفر.

## الإعلانات والربح
بانر أسفل المنشئ + إعلان قصير قبل إنشاء الرابط. الإعدادات `ADS_CONFIG` أعلى كود index.html: طول ما `publisherId` فاضي بتظهر إعلانات داخلية لمشاريع معاذ ومفيش دخل. بعد موافقة Google AdSense على حساب معاذ، يتحط `ca-pub-...` وأرقام الوحدات وتشتغل الإعلانات الحقيقية. صفحة الضيوف من غير إعلانات. التفاصيل والخطوات في STORE.md، وملف ads.txt جاهز للسطر الرسمي.
