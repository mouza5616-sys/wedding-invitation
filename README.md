# دعوة فرح — Wedding Invitation Link Maker

Arabic RTL wedding invitation maker, professional PWA. Domain: https://dawatfarah.eu.org (pending EU.org approval; GitHub Pages redirects to it, so the public site does not open yet). Launch steps: `LAUNCH-CHECKLIST.md`.

## Features
- Landing + builder + guest view, 10 themes (gold/rose/emerald/lavender/sand/burgundy/navy/olive/plum/ivory), live preview, countdown, maps, add-to-calendar (.ics), WhatsApp RSVP (attend/decline), copy link, print/PDF
- **Tabs layout:** main tab = invitation builder only (basic data, templates, live preview, create link); tab 2 «دعواتي والضيوف» (saved invitations + guest list); tab 3 «مخطط الفرح» (seating/budget/checklist/vendors/timeline/thank-you/table cards). Deep link with `?tab=guests` or `?tab=planner` (hash stays reserved for invitation data). Local photo preview lives collapsed inside the planner tab, premium-soon is a small collapsed section at the bottom, and Telegram share is a small icon in the share row — restored without clutter.
- Occasions: wedding / engagement / katb ketab / henna; guest personalization signed into the payload (legacy `?to=Name` links still work), link expiry (1 day to 1 year after the event)
- Draft autosave on-device, native share sheet, Google Calendar + .ics with day-before reminder, guest-count in WhatsApp RSVP, custom 404 page
- Photo by https URL or upload (compressed in-browser, embedded in link with length guard)
- Optional extras (shown to guests only when filled, all signed into the seal): hosts/parents names, "our story" text + start year, photo gallery (up to 6 https URLs or up to 4 heavily compressed uploads), day program timeline, dress-code note
- Optional extras2 (signed): tap-to-open cover, visual month calendar with heart on the day, attendance guidelines (doors/end times, kids welcome/adults-only, parking), Qur'an verse from a fixed verified list only (no free text; guests are told to pause music before reading), falling petals, and explicit-opt-in background music generated in-browser with WebAudio (no audio files, off by default, guest can stop anytime)
- One-click design presets (7: classic gold / romantic rose / royal burgundy / simple / navy night / olive garden / plum luxury): theme + cover/calendar/petals/verse/message/program/dress defaults, never touching names/date/venue
- **My invitations + guest list (on-device only, no server):** generated invitations saved locally (max 20, copy/WhatsApp reminder/delete); guest list (max 1500, ~241KB in localStorage at full size in tests) with per-guest signed personalized links, send-by-WhatsApp with sent tracking, reminder message, manual RSVP status per guest (confirmed/declined/waiting) with live stats, guest search + filtering, CSV export/import (UTF-8 BOM for Excel, round-trip keeps RSVP), and full local backup/restore as JSON (saved invitations + guests + draft). Personalized links are derived from the main generated invitation, so the ad/confirmation flow is unchanged
- **QR + share card (fully local):** QR code generated on-device with the bundled MIT `qr.js` (qrcode-generator by Kazuhiko Arase, lazy-loaded, no external QR service ever sees the link) with PNG download; shareable invitation card image (1080×1350 canvas PNG, theme-colored, names/date/venue + QR)
- **Wishes book + wall:** guests write a congratulation on the invitation page and send it to the couple via WhatsApp (validated: no links/phones/spam words; saved on the guest's device); the couple collects wishes on-device in a printable wishes wall (manual/paste/CSV import-export, included in backup)
- **Competitor-features round (2026-12-29, all on-device, no server):** per-guest door code (DF-XXXXXX) + QR download and a door check-in mode (camera BarcodeDetector scan where supported, manual code fallback, arrived counters, duplicate-scan guard, attendance CSV — explicitly not server verification or central revocation); meal choices + allergy note in WhatsApp RSVP with per-meal people counts; local dashboard updates by pasting structured WhatsApp replies; optional watermark preview; sparkle/depth effects; ready WhatsApp send list per guest; short invitation video export (canvas + MediaRecorder WebM where supported, honest fallback message otherwise). Still needs a server: live RSVP dashboard, central QR revocation, per-couple custom domain, identity proof
- Optional extras3 (signed, competitor-inspired): YouTube video embed (youtube-nocookie, ID whitelist), embedded Google map, gift list text + https registry link, guest FAQ (up to 5 Q|A), day-of contact person with call/WhatsApp buttons, invitation language Arabic/English, font choice (classic/modern), custom accent color; .ics now carries week-before + day-before reminder alarms
- **Wedding planner (on-device only, no server):** seating tables with capacity/duplicate guards and printable place cards (print only the cards), budget tracker (planned/paid/remaining in EGP), preparation checklist with progress, vendor contacts manager (role/name/WhatsApp/call/note, duplicate-phone guard), day-of timeline builder (sorted, duration-aware overlap warnings, ready template, copy as text for WhatsApp), and thank-you message generator (warm/formal/short tones, copy or send via WhatsApp)
- Installable PWA: `manifest.webmanifest`, `sw.js`, `icon.svg` (PNG icons `icon-*.png` + `og.png` kept locally for store submission; the GitHub connector cannot upload binaries, so the live site references SVG)

## Security & anti-fake (honest limits)
- Strict validation: real-looking names, future date (≤3 years), required venue/address, required valid WhatsApp number, https-only photo URLs and maps links restricted to Google/Apple/OpenStreetMap hosts (javascript:/data: blocked), length limits, spam/impersonation wordlist, no links/phones in message
- XSS-safe rendering everywhere, CSP meta, honeypot + time-trap, local rate limit (5/hour, 20/day), confirmation summary + responsibility checkbox before generating
- **Tamper-evident seal:** each link carries a salted checksum of its payload; edited links refuse to open with a clear warning, and valid links show a "data unmodified" badge
- **Limit:** this is fully client-side. The seal does **not** verify the creator's identity; anyone can create an invitation with any names. Real anti-fake needs a backend with phone-OTP accounts, server-stored revocable invitations, per-account limits and abuse handling — plan in `STORE.md`
- Abuse reports go to GitHub Issues; add an official email before store/commercial launch
- QR codes are generated locally (`qr.js`); the invitation link is never sent to an external QR service

## How the link works
Invitation data + checksum are encoded in the URL hash. Nothing is stored on a server; anyone with the link can view it, so do not put private details in it.

## Tests
Run `node tests/core.test.js` — 175/175 passing (tamper detection incl. guest name, expiry, XSS, dangerous/maps URLs, phone, spam, occasions, old-link compatibility, Arabic round-trip, no ads on guest view, presets, personalized guest links, guest CSV export, saved invitations, QR matrix, wishes, RSVP stats/search, CSV import round-trip, backup JSON, extras3 video/gifts/faq/contact/lang/font/accent, planner seating/budget/checklist, vendors, day-of timeline conflicts, thank-you messages, printable table cards, accessibility checks, tabs layout + clutter removal, competitor-features round: 1500-guest performance, per-guest door code/QR + local door check-in with duplicate guard, meal/allergy RSVP + meal stats, pasted-WhatsApp-reply dashboard updates, wishes wall CSV/paste/print, watermark preview, expiry options, sparkle/depth effects, WhatsApp send list, short WebM video export with honest unsupported fallback).

## Deploy / stores
Static hosting as-is (GitHub Pages / Vercel / Netlify). Google Play via TWA/Bubblewrap and App Store via Capacitor: see `STORE.md` (developer accounts/fees are the owner's).

---

## بالعربي
موقع عربي احترافي لعمل دعوة فرح برابط واحد: 10 تصميمات و7 قوالب، قائمة ضيوف حتى 1500 على الجهاز مع كود دخول واستقبال على الباب واختيار وجبات وحائط تهاني، عد تنازلي، خريطة، تأكيد حضور واتساب، بصمة سلامة تكشف أي تعديل في الرابط، وصلاحية للرابط. البيانات جوه الرابط من غير سيرفر. البصمة لا تثبت هوية منشئ الدعوة؛ المنع الحقيقي للدعوات الوهمية محتاج حسابات وتأكيد رقم موبايل على سيرفر.

## الإعلانات والربح
بانر أسفل المنشئ + إعلان قصير قبل إنشاء الرابط. الإعدادات `ADS_CONFIG` أعلى كود index.html: طول ما `publisherId` فاضي بتظهر إعلانات داخلية لمشاريع معاذ ومفيش دخل. بعد موافقة Google AdSense على حساب معاذ، يتحط `ca-pub-...` وأرقام الوحدات وتشتغل الإعلانات الحقيقية. صفحة الضيوف من غير إعلانات. التفاصيل والخطوات في STORE.md، وملف ads.txt جاهز للسطر الرسمي.
