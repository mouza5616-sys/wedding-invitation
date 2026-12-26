# دعوة فرح برابط واحد — Wedding Invitation Link

Arabic RTL wedding invitation maker in a single self-contained `index.html`. No server, no accounts, no API keys.

## Features
- Builder form: groom, bride, date/time, venue, address, maps link, welcome message, theme (gold/navy, rose/cream, emerald), optional photo URL, optional WhatsApp RSVP number
- Live preview while typing, with countdown timer
- Shareable link: all invitation data is encoded in the URL hash, so it works on any static hosting (GitHub Pages, Vercel, Netlify)
- Copy link + WhatsApp share buttons
- Guest view when opening a shared link: elegant invitation, countdown, venue + map button, add-to-calendar (.ics download), RSVP via WhatsApp
- Prefilled demo example, clearly labelled

## How the link works
The form data is JSON-encoded into the part of the URL after `#`. Nothing is stored anywhere; anyone with the link can see the invitation, so do not put private details in it. The photo must be a direct public image URL.

## Run locally
Open `index.html` in a browser, or serve the folder with any static server.

## Deploy
Upload `index.html` to GitHub Pages / Vercel / Netlify as-is.

---

## بالعربي
موقع عربي لعمل دعوة فرح برابط واحد يتبعت واتساب: معاينة مباشرة، عد تنازلي، خريطة، تأكيد حضور، وإضافة للتقويم. البيانات كلها جوه الرابط، من غير حساب ومن غير سيرفر. الصورة برابط مباشر لصورة منشورة.
