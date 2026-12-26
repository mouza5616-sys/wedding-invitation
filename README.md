# دعوة فرح — Wedding Invitation Link Maker

Arabic RTL wedding invitation maker, professional PWA. Live: https://mouza5616-sys.github.io/wedding-invitation/

## Features
- Landing + builder + guest view, 5 themes, live preview, countdown, maps, add-to-calendar (.ics), WhatsApp RSVP (attend/decline), Telegram share, copy link, print/PDF
- Guest personalization (`?to=Name`), link expiry (1 week / 1 month / 3 months after the wedding)
- Photo by https URL or upload (compressed in-browser, embedded in link with length guard)
- Installable PWA: `manifest.webmanifest`, `sw.js`, `icon.svg`; privacy.html + terms.html

## Security & anti-fake (honest limits)
- Strict validation: real-looking names, future date (≤3 years), required venue/address, required valid WhatsApp number, https-only maps/photo URLs (javascript:/data: blocked), length limits, spam/impersonation wordlist, no links/phones in message
- XSS-safe rendering everywhere, CSP meta, honeypot + time-trap, local rate limit (5/hour, 20/day), confirmation summary + responsibility checkbox before generating
- **Tamper-evident seal:** each link carries a salted checksum of its payload; edited links refuse to open with a clear warning, and valid links show a "data unmodified" badge
- **Limit:** this is fully client-side. The seal does **not** verify the creator's identity; anyone can create an invitation with any names. Real anti-fake needs a backend with phone-OTP accounts, server-stored revocable invitations, per-account limits and abuse handling — plan in `STORE.md`
- Report link is a placeholder (`abuse@example.com`) — replace with a real address before commercial launch
- No QR code yet (avoided external QR services that would leak links)

## How the link works
Invitation data + checksum are encoded in the URL hash. Nothing is stored on a server; anyone with the link can view it, so do not put private details in it.

## Tests
Core validation/checksum/encoding tested with Node: 17/17 passing (tamper detection, expiry, XSS escaping, dangerous URLs, phone, spam, Arabic round-trip).

## Deploy / stores
Static hosting as-is (GitHub Pages / Vercel / Netlify). Google Play via TWA/Bubblewrap and App Store via Capacitor: see `STORE.md` (developer accounts/fees are the owner's).

---

## بالعربي
موقع عربي احترافي لعمل دعوة فرح برابط واحد: 5 تصميمات، عد تنازلي، خريطة، تأكيد حضور واتساب، بصمة سلامة تكشف أي تعديل في الرابط، وصلاحية للرابط. البيانات جوه الرابط من غير سيرفر. البصمة لا تثبت هوية منشئ الدعوة؛ المنع الحقيقي للدعوات الوهمية محتاج حسابات وتأكيد رقم موبايل على سيرفر.

## الإعلانات والربح
بانر أسفل المنشئ + إعلان قصير قبل إنشاء الرابط. الإعدادات `ADS_CONFIG` أعلى كود index.html: طول ما `publisherId` فاضي بتظهر إعلانات داخلية لمشاريع معاذ ومفيش دخل. بعد موافقة Google AdSense على حساب معاذ، يتحط `ca-pub-...` وأرقام الوحدات وتشتغل الإعلانات الحقيقية. صفحة الضيوف من غير إعلانات. التفاصيل والخطوات في STORE.md، وملف ads.txt جاهز للسطر الرسمي.
