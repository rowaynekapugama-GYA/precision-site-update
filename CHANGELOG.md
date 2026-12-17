# Changelog

## 2026-12-17 - v3.11.1: price list emails arrive, and the page only promises what was sent

Built on v3.11.0 (`main` 4f33386). Patients who asked for the price list were told "Our price list is on its way to your inbox", but nothing arrived. Site Settings had "Who emails the price list" on SmileOx, so the website never sent it, and the SmileOx automation that was meant to was not sending.

- **The website now emails the patient the price list**, through SMTP2GO, straight away.
  - "The website" is the new default. A one-time content update changes the live setting from "SmileOx" to "The website", once per database. A value set after that is kept.
  - From the site's sender, Reply-To the practice (admin@precisiondentistry.com.au), subject "Your Precision Dental price list".
  - HTML with a plain-text version: a button and a plain link to the PDF (no attachment), the practice phone and address, and the New Patient Offer exactly as the Prices page shows it, with its terms line.
- **A real success check** (`src/lib/smtp2go.ts`): a send only counts when SMTP2GO answers 200, `data.succeeded` is at least 1 and `data.failed` is 0. A failure logs one line to Vercel (`price-list: ... failed: <reason>`, never the key).
- **Enquiries** keep the practice email status as before, plus a new "Price list email to visitor" status: emailed, failed, not emailed (SmileOx sends it), or email not set up. It shows in the list and in the CSV.
- **Honest thank-you:** the "on its way to your inbox" message only shows when SMTP2GO accepted the patient's email. Otherwise: "Thank you. You can open the price list now using the button below. If you'd like a copy by email, please give us a call on (07) 3852 1160." The "Open the price list (PDF)" button shows either way.
- **A request still counts when email is down:** with no SMTP2GO key, or a failed send, the lead is saved in Enquiries and the visitor gets the PDF button and the call message (it used to show an error).
- **Unchanged:** the practice and SmileOx lead email, the SmileOx webhook, the PDF and its address and noindex, the conversion events (`price_list_download`, `generate_lead`, Ads and Meta `Lead`), the attribution fields and the enquiry form.
- **Database:** migration `20261217_094538_price_list_patient_email` (new Enquiries column, Site Settings default "website"). Content update `2026-12-17-price-list-website-delivery`.
- Files:
  - **New:** `src/lib/smtp2go.ts`, `src/lib/price-list-email.ts`, `migrations/20261217_094538_price_list_patient_email.ts` and `.json`
  - **Changed:** `src/app/api/price-list/route.ts`, `src/lib/enquiries.ts`, `src/cms/collections/Enquiries.ts`, `src/cms/globals/SiteSettings.ts`, `src/cms/sync.ts`, `src/content/updates.ts`, `src/render/leads.ts`, `scripts/render-site.ts`, `src/dashboard/editors/SettingsForm.tsx`, `src/dashboard/editors/Enquiries.tsx`, `src/app/(dashboard)/admin/(app)/enquiries/page.tsx`, `src/app/api/dashboard/enquiries-csv/route.ts`, `public/assets/js/leads.js`, `migrations/index.ts`, `src/generated/lead-config.json`, `content/site-settings.json`, `package.json`, `package-lock.json`, `CHANGELOG.md`, `README-CMS.md`

## 2026-11-27 - v3.11.0: 3D tour on the Contact page loads when pressed, link in Site Settings

Built on v3.10.0 (`main` 59820ec). The Contact page already had this Matterport tour (`https://my.matterport.com/show/?m=hwCcZceUKup`, added in the 9 October build) as an iframe that loaded as soon as it scrolled near. This release replaces that iframe; there is still one tour on the page.

- **The tour loads only when a visitor presses "Start the 3D tour".** Until then the box shows a photo of the practice's waiting room (`waiting.webp`, already on the site; an 800 pixel copy `waiting-800.webp` for phones) with the button over it. Matterport's scripts and cookies only load for someone who asks for the tour. The box keeps a fixed shape (16:9, 4:3 on phones), so nothing moves when it loads.
- **The iframe:**
  - title "Virtual tour of Precision Dental", `allowfullscreen`, `allow="xr-spatial-tracking"`;
  - focus moves into the tour once it loads;
  - no tracking attached.
- **Plain link "Open the 3D tour in a new tab"** under the box, for anyone the embed does not suit.
- **Site Settings, Practice details: new box "Virtual tour link (Matterport)".**
  - Paste the Matterport share link there.
  - Blank hides the whole section.
  - Only a Matterport link is accepted, both by the dashboard and by the server. The page never prints the pasted text: it reads the tour's ID from the link and builds the address itself.
  - The heading and paragraph above the tour stay editable on the Contact page as before.
- **Database:** migration `20261127_013708_virtual_tour_url` adds one column (`site_settings.virtual_tour_url`). Content update `2026-11-27-virtual-tour-click-to-load` moves the tour that the page already shows into the new setting and switches the section to the new layout, once per database. The section's hidden or shown state and wording are kept.
- **Unchanged:** the address, map, contact details, forms and call tracking on the Contact page. Every other page is byte for byte the same.
- Files:
  - **New:**
    - `src/render/tour.ts`
    - `migrations/20261127_013708_virtual_tour_url.ts` and `.json`
    - `public/assets/img/waiting-800.webp`
  - **Changed:**
    - `src/render/page.ts`, `src/render/types.ts`, `src/cms/globals/SiteSettings.ts`, `src/cms/sync.ts`, `src/dashboard/editors/SettingsForm.tsx`, `src/content/updates.ts`
    - `migrations/index.ts`, `src/generated/site-images.json`
    - `public/assets/css/styles.css`, `public/assets/js/main.js`
    - `content/pages/contact.json`, `content/site-settings.json`
    - `package.json`, `package-lock.json`, `CHANGELOG.md`, `README-CMS.md`, `docs/HOW-TO-UPDATE.md`

## 2026-11-12 - v3.10.0: Google Ads landing page

Built on v3.9.0 (which was not pushed yet, so one push carries both). The rest of the website is unchanged apart from the 5.0 Google rating now shown beside the review count.

- **New page `/lp/dentist-brisbane/`** for the Dentist Near Me, suburb (Herston, Spring Hill, Hamilton, Newstead, Teneriffe, New Farm, Bowen Hills) and Emergency Dentist ad groups. It is in the site's design and built for phones first, in this order:
  1. **Header:** New Patient Offer pill and card ($229, inclusions and terms, from Site Settings), photo, H1 "Dentist in Fortitude Valley, Brisbane", 5.0 stars and "Over 500 Google reviews", Book Now and Call, HICAPS, free parking, late Tuesdays, address.
  2. **Health funds straight under it:** HICAPS claim on the spot; preferred provider funds (Bupa, HCF and CBHS, from Site Settings) large and badged; every other fund's logo below.
  3. **Over 500 Google reviews band**, rated 5.0.
  4. **Payment options:** DentiCare interest-free payment plans, access your super with SuperCare, HICAPS and cards.
  5. **Location:** map, address, phone, opening hours, parking, directions, photo of the practice.
  6. **Team** (from the Team screen), **services** (6 cards linking to the service pages, with the risk statement), **suburbs** (linking to each suburb page), **why us**, **emergency dentist**, **FAQ** (with FAQ schema) and the Book Your Visit band.
- **Built for Quality Score:**
  - the ad group keywords in the title, H1, headings and copy;
  - fast: one small extra stylesheet (16 KB, about 3 KB compressed), lazy images;
  - clear contact details, privacy and terms links;
  - mobile call and book bar;
  - no offer pop-up on this page, since the header already shows the offer.
  It is kept out of Google's organic results (noindex, not in the sitemap), so it does not compete with the homepage. Google Ads still crawls it.
- **Call tracking, Google Ads number 07 4079 0713:**
  - Visitors to the landing page, and anyone arriving from an ad (a click id in the address), see and dial it on every page for the rest of their visit.
  - Everyone else gets the website number 07 5236 0707.
  - The HTML, schema and crawlers (Googlebot, AdsBot) only ever have (07) 3852 1160. Same mechanism as v3.9.0.
  - New setting in Site Settings, Tracking: "Google Ads call tracking number".
- **Editable in the dashboard:** Pages, then "Google Ads landing pages". Every heading, paragraph, photo, link and button can be changed with the page editor. The offer, reviews, funds, hours, team and contact details come from Site Settings and the Team screen.
- Files:
  - **New:**
    - `content/pages/lp__dentist-brisbane.json`
    - `public/assets/css/landing.css`
    - `src/render/landing.ts`: offer pill and card, review score, preferred and other fund logos
    - `migrations/20261112_113737_call_tracking_ads_number.ts` (+ `.json`)
  - **Edited:**
    - `src/render/settings.ts`: new tokens, and the Google Ads number in `call-tracking.js`
    - `src/render/types.ts`, `src/render/leads.ts`, `src/cms/sync.ts`, `src/cms/globals/SiteSettings.ts`, `src/dashboard/editors/SettingsForm.tsx`
    - `src/content/updates.ts`: update `2026-11-12-google-ads-landing-page` adds the page, the number and the 5.0 rating; the 23 October "interest-free" clean-up skips the landing pages
    - `public/assets/js/leads.js`: no pop-up on /lp/ pages
    - `content/site-settings.json`, `migrations/index.ts`, `.gitignore`
- Tested:
  - Full Vercel-style build on a fresh copy of the database: the page, number and rating go in, and the page comes back out byte for byte.
  - In a browser, 13 of 13 checks:
    - the landing page shows and dials 07 4079 0713, and the visit keeps it on other pages;
    - other visitors get 07 5236 0707, and an ad click to the homepage gets the Ads number;
    - Googlebot and AdsBot see (07) 3852 1160;
    - no pop-up; sticky bar on phones;
    - the page in the editor, with an in-place edit.
  - No sideways scroll at 1440 and 390.
  - Accessibility scan clean on the page's own content.
  - `qa:editor` (61 pages), `qa:banned`, `qa:secrets` and `tsc` clean.
- Version 3.10.0.

## 2026-11-12 - v3.9.0: website call tracking number

Built on v3.8.0 (GitHub `main` ed12767). No change to design, layout, wording or styling.

- **Visitors see and call 07 5236 0707**, the tracking number bought for website calls and diverted to the practice. In their browser, the practice number is swapped wherever it appears on screen, and every call button and phone link dials +61 7 5236 0707. That includes messages that appear later, such as a form's "please call" message.
- **Google keeps (07) 3852 1160.** The page HTML, the schema, page titles, descriptions and the sitemap are unchanged: with the new script tag taken out, all 129 pages are byte for byte the same as v3.8.0. The swap lives in `/call-tracking.js`, which is:
  - blocked in robots.txt, so Google never fetches it when it renders a page;
  - served with `X-Robots-Tag: noindex`;
  - skipped for crawlers and page speed tools.
  The tracking number never appears in the HTML. The script is loaded with a fingerprint, not the number.
- **Site Settings, Tracking** (GYA only) has two new settings:
  - **Call tracking number**: blank switches it off.
  - **Show the tracking number on screen**: on by default. Off keeps (07) 3852 1160 on screen, and only taps on a call button or phone link dial the tracking number.
  Publish website after changing either. The page editor and dashboard previews never load the swap.
- Files edited:
  - `src/render/settings.ts`: `callTracking()` and `callTrackingScript()`, plus the script tag at the end of the head.
  - `src/render/site.ts`: writes `call-tracking.js`; robots.txt `Disallow: /call-tracking.js`.
  - `next.config.mjs`: noindex header for the file.
  - `src/render/types.ts`, `src/render/leads.ts`, `src/cms/sync.ts`, `src/cms/globals/SiteSettings.ts`: the two settings.
  - `src/dashboard/editors/SettingsForm.tsx`: the two settings in the dashboard.
  - `migrations/20261112_110639_call_tracking_number.ts` (+ `.json`, `index.ts`): two columns, IF NOT EXISTS.
  - `src/content/updates.ts`: update `2026-11-12-call-tracking-number` sets 07 5236 0707 once.
  - `content/site-settings.json`, `.gitignore`.
- Tested:
  - Full Vercel-style build on a copy of the database: the migration and the update ran.
  - In a browser as a visitor (desktop and phone): every visible number and all tel links switched on Home, Contact and Dental Implants, with no script errors.
  - As Googlebot: everything stays (07) 3852 1160.
  - Tick box off: links switch, the words stay.
  - `qa:editor`, `qa:banned`, `qa:secrets` and `tsc` clean.
- Version 3.9.0.

## 2026-11-05 - v3.8.0: Google Analytics 4, Google Tag Manager and Search Console verification

Built on v3.7.1 (GitHub `main` 28be449). No change to design, layout, wording or styling: with the three codes taken out, all 129 pages are byte for byte the same as v3.7.1.

Added to every page (all 60 pages, the 69 blog posts and the 404 page), in the server-rendered HTML:
- in the head, straight after the viewport tag: the Search Console tag `<meta name="google-site-verification" content="xK3Re-XFObu5QcxES59bbUeIXT1f5RER9pDlcj0aDE8">`, one shared `window.dataLayer` and `gtag()` (defined once), Google's official Tag Manager snippet for `GTM-MPN8W8JL`, then gtag.js with `gtag('config','G-SZ5Z524SBD')`;
- straight after `<body>`: Google's Tag Manager noscript iframe for `GTM-MPN8W8JL` (the "Skip to main content" link now follows it).

The client's GTM snippet loaded gtm.js directly and repeated the gtag setup; Google's standard container snippet is used instead. The codes live in Site Settings, Tracking (GYA only), so they can be changed in the dashboard without a release.

Files edited:
- `content/chrome.json`: a `{{site:headTop}}` slot after the viewport meta tag in the shared head.
- `content/site-settings.json`: tracking `ga4Id` G-SZ5Z524SBD, `gtmId` GTM-MPN8W8JL, new `searchConsole` code.
- `src/render/settings.ts`: new `headTop()` (verification, shared dataLayer and gtag, Tag Manager, gtag.js, in that order) and `searchConsoleCode()` (accepts the code or the whole meta tag); `headExtra()` keeps only brand colours and the Meta Pixel; the Tag Manager noscript has Google's comments.
- `src/render/page.ts`: `withTrackingSlots()`, so pages with a hand-built head or body (the 404 page) get the codes too.
- `src/render/site.ts`: blog posts use the same slots; the skip link goes after the Tag Manager noscript.
- `src/render/types.ts`, `src/render/leads.ts`, `src/cms/sync.ts`, `src/cms/globals/SiteSettings.ts`: the new `searchConsole` setting.
- `migrations/20261105_014246_search_console.ts` (+ `.json`, `index.ts`): adds the `tracking_search_console` column (IF NOT EXISTS); the Vercel build runs it.
- `src/content/updates.ts`: update `2026-11-05-tracking-codes` writes the three codes into the dashboard database once, on the next build.
- `src/dashboard/editors/SettingsForm.tsx`: "Google Search Console verification" box in Site Settings, Tracking.
- `src/app/(dashboard)/admin/preview/edit/route.ts`, `src/app/(dashboard)/admin/preview/[kind]/[id]/route.ts`, `scripts/qa/editable-parity.ts`: previews and the page editor carry no tracking, so editing never counts as a visit.

Content Security Policy: the site only sends `frame-ancestors 'self'`, which does not restrict scripts, so nothing needed allowing for googletagmanager.com or google-analytics.com.

Tested: full Vercel-style build on a copy of the database (migration, content update, pull, render, Next.js build) with no new errors or warnings; every page has each code exactly once and in order; in a browser gtm.js and gtag.js load and the dataLayer reads gtm.js, js, config with no script errors; Site Settings shows the three values; `qa:editor`, `qa:banned`, `qa:secrets` and `tsc` clean.

Version 3.8.0.

## 2026-11-03 - v3.7.1: form emails to reception, GYA copied in

Built on v3.7.0 (GitHub `main` 669202a). The website looks the same.

- **Enquiry form and price list form** now email **To:** admin@precisiondentistry.com.au with **CC:** rowayne@gyaclients.com. Before, both addresses were in To. Replying goes to the patient, as before. `SMILEOX_INTAKE_EMAIL`, `ENQUIRY_RECIPIENTS` and `PRICE_LIST_RECIPIENTS`, when set, are added to To.
- Tested against a stand-in SMTP2GO: both forms send exactly To admin@precisiondentistry.com.au, CC rowayne@gyaclients.com, Reply-To the visitor.
- The forms only send once `SMTP2GO_API_KEY` is set in Vercel (Production and Preview) and the site is redeployed. The sender, `ENQUIRY_FROM` (default website@precisiondentistry.com.au), must be on a domain verified in that SMTP2GO account.
- Version 3.7.1.

## 2026-10-29 - v3.7.0: page editor laid out like Coastal Dental's

Built on v3.6.2 (GitHub `main` 2e82461). The website itself does not change; only the dashboard's page editor.

- **Edit on the page.** Opening a page in Pages now shows the page exactly as it looks on the website. Click any words to change them in place (headings, paragraphs, lists, questions and answers, button wording). Click any photo to replace it. Practice details such as the phone number are shaded and fill in from Site Settings, so they cannot be typed over by mistake.
- **Panel on the right**, as on Coastal Dental:
  - **Content:** what is selected (Bold, Italic, Link and Unlink for paragraphs that allow formatting; where a button goes; a photo's description, Choose from library, Upload, Put back the original photo), then every photo on the page with its description and Replace.
  - **SEO:** unchanged.
  - **Sections:** drag to reorder, hide or show, click to jump to a section, open a section as a form (the previous editor, for anything hard to click on the page).
- **Top bar:** Pages, Desktop and Mobile preview, save status, View, Save changes (or Ctrl+S / Cmd+S), Publish website.
- Clicking the menu, footer, team cards, blog list, offer, reviews band or price list form explains where that is changed. Links in the preview do not navigate away; forms in it do not send.
- New: `src/render/editable.ts` (the page with every editable spot marked), `/admin/preview/edit` (signed-in only; section templates always come from the database, only words, photos, links, order and hidden state from the editor), `npm run qa:editor`.
- Tested: all 60 pages show exactly as they go live (`qa:editor`: 3,424 editable words, 151 photos, 317 links); all 60 editors open in under a second; 29 of 29 browser checks (typing, saving, Ctrl+S, shaded practice details kept, photo replace and put back, descriptions, hide and show, section forms, mobile, FAQ questions with spaces, bold, shared Book Your Visit band, button links, menu clicks); no sideways scroll at 1366, 1024 and 768.
- `docs/HOW-TO-UPDATE.md` updated for practice staff.
- Version 3.7.0.

## 2026-10-28 - v3.6.2: dashboard page editor on staging

Built on v3.6.1. No change to the website itself.

- **Page editor crash fixed.** With Vercel Blob connected, every page in the dashboard (Pages) and Site Settings showed "Application error: a server-side exception has occurred". Blog posts still opened. The Blob storage add-on needs one extra database column on Media and Documents (`_objectkey`) that the earlier database migrations did not create, so every query that read media failed. New migration `20261028_004622_blob_object_key` adds it. The build runs it automatically; it is safe to run more than once and on a database that already has the column.
- **Build reads the dashboard again.** The same missing column made the build's "content updates" and "pull" steps fail on staging, so the build fell back to the content saved in the repo. Both now read the database, so edits made in the dashboard reach the website on the next build.
- No content reset is needed. Nothing in the database is changed apart from the two new empty columns.
- Version 3.6.2.

## 2026-10-27 - v3.6.1: pre-launch audit fixes

Built on v3.6.0 (GitHub `main` 28fe0ce). Nothing in the approved design changed. The audit report lists what was checked and what still needs a decision. Content update `2026-10-27-prelaunch-audit` makes the dashboard changes in the database once, on the next build.

- **Old website addresses (301).** 52 pages and articles from the current precisiondentistry.com.au, its WordPress category pages, the testimonial pages and the old gallery plugin pages returned "page not found". They now redirect permanently to the closest page (`data/legacy-redirects.json`, read by `next.config.mjs`):
  - retired articles go to the newer article on the same topic, or to the blog;
  - patient makeover and clinical case posts go to the Smile Gallery;
  - categories go to the blog, Dental Videos or the Smile Gallery;
  - testimonial pages go to About Us.

  All 1,041 old addresses tested (with and without the trailing slash) now load in one step. Redirects are 301, including the dashboard's own Redirects (were 308 and 307).
- **Social media links.** The footer icons linked to "#". They now go to the practice's profiles as listed on the current website (Facebook, Instagram, YouTube, LinkedIn), set in Site Settings. An icon with no address set is now left out instead of linking to "#".
- **Links.** Links to other websites open in a new tab with `rel="noopener noreferrer"` (the footer Google icon opened in the same tab). Phone links use the international format (`tel:+61738521160`) so they dial from any phone.
- **Enquiry form.** It now has spam protection: a hidden box that only bots fill in, and a minimum time to fill in the form. Phone numbers need at least 8 digits, checked in the browser and on the server.
- **Phones and tablets.** Form fields use 16px text up to 1024px wide, so iOS no longer zooms in when a field is tapped (was 15.2px).
- **Accessibility.**
  - A "Skip to main content" link appears when you press Tab.
  - The phone menu moves focus into the menu, keeps the keyboard inside it, closes with Esc and returns focus to the menu button.
  - Video play buttons and the Google reviews link have accessible names that include their visible text.
  - Footer column headings read as level 2.
  - The phone and booking bar at the bottom of the screen is a labelled region.
- **Security headers.** HSTS (`max-age=63072000`, no subdomains) and `frame-ancestors 'self'` added to every response.
- **SEO.** The Dentist schema now has an `image` and a `logo`. The copyright year is in the page HTML, not only added by the script. `/favicon.ico` added (browsers and crawlers ask for it; it returned 404).
- **Dashboard.** Section labels no longer mention `data/videos.json` or show a `{{site:...}}` code.
- **Contact page.** The virtual tour no longer sets both `allowfullscreen` and `allow="fullscreen"` (browser warning).
- Version 3.6.1.

## 2026-10-26 - v3.6.0: Dental Videos page

Built on v3.5.0 (GitHub `main` 5551099). Content update `2026-10-26-dental-videos` makes the same changes in the dashboard database on the next build, without touching anything else the practice has edited.

- **Dental Videos page (`/dental-videos/`).** All 12 videos from the old site's Dental Videos category (`/category/dental-videos/`, both pages), in a 3, 2 and 1 column grid (desktop, tablet, phone). Each card has the poster, a play button, the length, the title and a short summary in our own words. The Vimeo IDs were taken from each post's own source on the old site, not guessed:

  | # | Title | Topic | Vimeo ID | Old address (redirects to the card) |
  |---|---|---|---|---|
  | 1 | Mark's Smile Makeover with Invisalign | Invisalign | `924872713` | `/mark-of-newsteads-invisalign-makeover/` |
  | 2 | 3 Causes of Toothache | General | `759417476` | `/3-causes-of-toothache/` |
  | 3 | How We Look After Anxious Patients | About Us | `759417314` | `/how-do-you-look-after-anxious-patients/` |
  | 4 | Three Concerns Porcelain Veneers Can Address | Cosmetic | `759442441` | `/3-problems-dental-veneers-can-fix/` |
  | 5 | The Porcelain Veneer Process, Step by Step | Cosmetic | `759417638` | `/what-is-the-process-of-dental-veneers/` |
  | 6 | Do Wisdom Teeth Always Need to Come Out? | General | `759443595` | `/do-i-need-to-remove-my-wisdom-teeth/` |
  | 7 | The Dental Implant Process | Implants | `759442887` | `/what-is-the-process-of-dental-implants/` |
  | 8 | Early Signs of Tooth Decay | General | `759442715` | `/early-signs-of-tooth-decay/` |
  | 9 | What Can Invisalign Help With? | Invisalign | `759443075` | `/what-problems-can-invisalign-fix/` |
  | 10 | Why Dental Fees Differ Between Practices | About Us | `759436603` | `/why-are-there-price-differences-between-different-dental-practices/` |
  | 11 | 3 Things That Make Precision Dental Different | About Us | `759454675` | `/3-things-that-make-precision-dental-different/` |
  | 12 | What Happens at Your First Consultation | About Us | `759443230` | `/what-happens-at-your-initial-consultation/` |

  - **Pop-up player.** Pressing play opens the video in a pop-up (Vimeo, with Do Not Track on). It closes with the X button, the Esc key or a click outside, and closing removes the player, so the video stops. The keyboard stays inside the pop-up while it is open and returns to the card afterwards. Nothing loads from Vimeo until someone presses play. The same player is used for the videos on the homepage, Blog, Invisalign, Porcelain Veneers and Smile Gallery.
  - **Topic filters:** All, Cosmetic, Invisalign, Implants, General and About Us, with a count on each.
  - **SEO:** title "Dental Videos | Precision Dental Fortitude Valley", meta description, H1 "Dental Videos", and a `VideoObject` (name, description, thumbnail, upload date, length, embed address) for each of the 12 videos in the page schema.
  - **Bottom of the page:** the Smile Makeover Videos link and the shared Book Your Visit band (Book Online and (07) 3852 1160).
  - "3 Things That Make Precision Dental Different" is included. It still needs Dr Choi's OK (see README-CMS.md, "Where the site and the brief disagree").
- **Menus.** Blog is now a menu with **Dental Articles** (`/blog/`) and **Dental Videos**, on desktop and in the phone menu. Dental Videos is also in the footer's Our Practice links, the HTML sitemap and `sitemap.xml`. The homepage and Blog video sections link to it ("Watch All Our Videos").
- **Blog posts.** 14 posts on the same topic as a video now end with a short "Prefer to watch?" link to it: the anxiety post, two tooth decay posts, the dental emergencies post, five implant posts, two veneer posts, the overbite post and two first visit posts.
- **Redirects (permanent).** Each old video post address goes to its card on the new page. `/dental-videos/page/2/`, `/category/dental-videos/` and `/category/dental-videos/page/2/` go to the page.
- **Fix.** The Book Online and Call buttons at the end of blog posts showed underlined blue text (the article link style). They now keep their normal button colours.
- Version 3.6.0.

## 2026-10-23 - v3.5.0: client revisions (Dr Billy Choi, emails of 20 and 23 October)

### 20 October items (most were already live in v3.3.0 and v3.4.x; finished here)
- **A1 Prices page.** The "everyday fees" box is gone. Beside the download form there is now only the $229 New Patient Offer card, with its inclusions and the ongoing terms line, and one line saying every other fee is in the full price list. The form button now reads "Get Our Full Price List" (Site Settings > Price list, changed only where it still said "Email Me the Price List"). The form, SmileOx lead, instant PDF and tracking are unchanged.
  - The rest of the site was searched for prices: none are left outside the $229 offer. The DentiCare range ($3,000 to $12,000) stays, since it is a plan condition, not a fee. There are no prices in the schema or meta tags. The Invisalign page never showed a price, so none was added.
- **A2 Invisalign "From $6,000".** Already in the data and the PDF since v3.3.0. The PDF has been regenerated (see A5).
- **A3 American Express.** Already listed everywhere payment methods appear since v3.3.0, including the schema. Checked again.
- **A4 Payment plans.** The Flexible Payment Plans section was removed in v3.3.0. "Interest-free" now appears only in the DentiCare section of Prices and Payment Options and in the DentiCare box of the PDF.
  - Everywhere else, "interest-free payment plans" now reads "payment plans through DentiCare": the line on 29 treatment pages, the homepage card and paragraph, About Us, New Patients, both Invisalign pages, Bowen Hills, Hamilton and three blog posts.
  - The PDF footnote now reads "Payment plan available through DentiCare (see Payment Options)."
  - No "no deposit" wording anywhere.
- **A5 Address (NAP).** The address is now exactly as on the Google Business Profile: **S13/520 Wickham St, Fortitude Valley QLD 4006**, (07) 3852 1160. It appears that way in:
  - the footer, the contact section and the Contact page;
  - New Patients and every page that mentions the address;
  - the Contact page description;
  - the Dentist schema (`streetAddress` "S13/520 Wickham St");
  - the map title;
  - every page of the PDF.

  How it works:
  - Site Settings > Unit is now "S13". A short unit code is joined to the street with a slash (`streetLine()` in `src/render/util.ts`).
  - "HQ South Tower" and the corner of Wickham and Brookes Streets stay in the Contact page directions ("Getting Here") and on the PDF back cover, never in the address line.
  - The suburbs line is unchanged.
- **A6 $229 offer ongoing.** Done in v3.3.0. No dates, countdowns or "limited time" wording; the existing terms are kept.

### 23 October items
- **B1 Bigger logo.** The header logo is 68px on desktop (was 42px), 56px on tablet and 44px on phones. It is 52px once the header shrinks on scroll (50px tablet, 44px phone). The header is taller to keep the menu centred (96px desktop), and the breadcrumbs moved down to suit. The footer logo is 58px. The 348 x 160 PNG stays sharp at these sizes, including on retina screens.
- **B2 Map.** The map now embeds the Precision Dental Google listing itself, using its Google feature ID, so it shows the red Precision Dental pin and the place card with name, address, star rating, review count and Open in Maps. It no longer shows the building's other tenants.
  - **View on Google Maps** goes to the listing (`maps.google.com/?cid=17715398836985474154`, now saved as Site Settings > Google Business Profile). **Get directions** goes to Google Maps directions to "Precision Dental, S13/520 Wickham St...".
  - The footer Google icon and the reviews band now link to the listing too.
  - The map is still lazy-loaded and responsive. No review count is hard-coded; the "Over 500 Google Reviews" band is unchanged.
- **B3 Media from the current website.** The practice's own Vimeo videos (vimeo.com/precisiondental) are now on the site as click-to-play cards: a poster, a play button and the length. The Vimeo player only loads when someone presses play.

  | Where | Videos |
  |---|---|
  | Homepage and Blog: "Videos from Our Practice" | Mark's Invisalign makeover; the porcelain veneers explainer |
  | Invisalign page | Mark's and Bridget's Invisalign makeovers |
  | Porcelain Veneers page | the veneers explainer |
  | Smile Gallery: "Smile Makeover Videos" | Bridget, Brandon, Emma, Mia, Ana, Jessa, Peter, Casey, Carmi and Catherine (10 cards) |

  - Grids that show patients carry the AHPRA line: "Individual results may vary. Any surgical or invasive procedure carries risks. Before proceeding, you should seek a second opinion from an appropriately qualified health practitioner."
  - Captions and intros are our own words. The video list lives in `data/videos.json`.
  - Not found: "3 Causes of Toothache" and "How Do You Look After Anxious Patients?". The old site's pages hide their video addresses, and those videos are not on the first page of the practice's Vimeo channel. Add their Vimeo IDs to `data/videos.json` when the practice sends them.
  - The old site's practice and team photos were already on the new site; Ivan and Mobina still need photos from the practice.
- **B4 HICAPS fund logos.**
  - **Health Funds:** a new section, "Convenient On-the-Spot Claims with HICAPS", has one intro line and a grid of 16 fund logos, in equal-size cards with alt text, lazy-loaded. It is 4 columns on desktop, 3 on tablet and 2 on phones.
  - **Preferred Provider badge:** Bupa, HCF and CBHS carry it, taken from Site Settings > Preferred funds.
  - **Prices and Payment Options:** a compact version of the grid sits under HICAPS.
  - **Logo files:** cut from the practice's own screenshot of the old site (`public/assets/img/funds/*.webp`, transparent, about 4 KB each). Replace them with official artwork under the same names when available.
  - **DVA and Medicare logos:** not added, as no files were available. Those schemes keep their own sections.

### Files changed (against GitHub `main` be251e3)
| File | Items |
|---|---|
| `src/render/util.ts` (`streetLine`), `src/render/settings.ts` | A5 address tokens and schema; B2/B3/B4 new tokens (`mapLinks`, `fundLogos`, `fundLogosCompact`, `videosFeatured`, `videosInvisalign`, `videosVeneers`, `videosMakeovers`) |
| `src/render/media.ts` (new) | B2 map links, B3 video cards |
| `src/render/priceList.ts` | A1 offer-only box; B4 fund logo grid |
| `data/price-list.json` | A1 offer-only box; A4 footnote; B4 fund logo list |
| `data/videos.json` (new) | B3 |
| `src/content/updates.ts` | content update `2026-10-23-client-round-4` (A1 button, A4, A5, B2, B3, B4) |
| `content/**` (14 pages, 29 treatment pages, 3 posts, the contact block, site settings) | the same update, applied to the repo JSON |
| `public/assets/css/styles.css` | B1 header and logo; B2 map links; B3 video cards; B4 fund grid; A1 offer card |
| `public/assets/js/main.js` | B3 click-to-play |
| `public/assets/img/funds/*.webp` (16, new) | B4 |
| `public/downloads/precision-dental-price-list-2026-118de1bb6ba774f7.pdf` | A2/A4/A5 regenerated from the canvas, same private address |
| `scripts/price-list-pdf.ts` | A5 address in the fallback PDF |
| `src/dashboard/editors/SettingsForm.tsx` | A5 Unit help; B2 map and Google listing help |
| `src/generated/site-images.json` | written by the render (new images) |
| `package.json`, `package-lock.json` | 3.5.0 |
| `CHANGELOG.md`, `README-CMS.md`, `docs/HOW-TO-UPDATE.md` | documentation |

### QA (23 October 2026)
- **Builds:** `npm run build` passes with the database (an upgrade from a copy at v3.4.1) and without it, and both produce identical public files. `tsc`, `qa:banned` and `qa:secrets` are clean.
- **Browser run: 91 of 91 checks passed.**
  - Price list form end to end: the SmileOx intake email and webhook are received, the PDF is revealed only after sending and is served with noindex, and the PDF shows Invisalign From $6,000, the Google address and the DentiCare footnote.
  - Prices page: only $229.
  - Address: exact in the footer on three pages and in the schema on every page; JSON-LD parses on all 130 files.
  - Map: embed and links.
  - Fund grid: 16 logos, three Preferred Provider badges, all files load, and 4/3/2 columns at 1440/768/375 px.
  - Videos: card counts on five pages, and no player loads until play is pressed.
  - Logo sizes, including scrolled, at each width.
  - No sideways scroll on 10 changed pages at 375, 768 and 1440 px, and no console errors.
- **Searches of the built site:** 0 hits for "Flexible payment", "no deposit", "limited time", "offer ends", "To be confirmed", "Corner of Brookes", "S13, HQ", "HQ South Tower, 520", "5,800", fee-table and "ADA item no". "Interest-free" appears only on `price-list.html` (the DentiCare section).
- **Lighthouse (mobile, static pages, old to new):**

  | Page | Score | LCP |
  |---|---|---|
  | Home | 90 to 88 | 3.1 to 3.2 s |
  | Smile Gallery | 92 to 91 | |
  | Invisalign | 95 to 94 | |
  | Health Funds | 93 to 91 | +79 KB for the logos |

  TBT is 0 ms and CLS is 0 throughout.
- **Not verified here:** Google Maps and the Vimeo posters, because this sandbox cannot reach either. Check both on staging.

## 2026-10-21 - v3.4.1: shorter price list section

- **Download Our Price List** is now two columns. On the left, under the heading, is "A Few of Our Everyday Fees", which stays in view while scrolling on desktop. On the right are the intro and the form. Before, the fees and the form were stacked in one long column. On phones the order is heading, intro, fees, form.
- **The fees box is more compact:**
  - the New Patient Offer shows its title and price on one line, with the inclusions and terms link in smaller text underneath;
  - the labels are shorter ("Comprehensive examination", "Hygienist visit: Airflow clean and fluoride");
  - the note no longer repeats "enter your details", because the form is right beside it.
- Content update `2026-10-21-price-list-layout` swaps the section's layout on sites already in the dashboard. The wording in the dashboard is not touched.
- Files: `src/content/updates.ts`, `src/render/priceList.ts`, `data/price-list.json`, `content/pages/price-list.json`, `public/assets/css/styles.css`, `package.json`, `package-lock.json`, `CHANGELOG.md`.
- **QA:**
  - The build passes both with and without the database, and both produce identical output.
  - The browser run passed 51 of 51 checks.
  - There is no sideways scroll at 375 px or 1440 px.

## 2026-10-21 - v3.4.0: a few everyday fees above the price list form

From the practice's feedback: do not list every fee on Prices and Payment Options, prompt people to download the price list with their details instead.

- **"A Few of Our Everyday Fees"** sits in the Download Our Price List section, just above the form. It shows:
  - the $229 New Patient Offer, with its inclusions and the ongoing terms line linked to the terms page;
  - comprehensive examination or consultation, $55 to $75;
  - dental hygienist visit (Airflow clean, includes fluoride treatment), from $170;
  - take-home teeth whitening kit, from $350.

  A note under the fees says they are a guide only, lists what else the full price list covers (X-rays, fillings, crowns, root canal treatment, implants, veneers, dentures and Invisalign), and points to the form. Every other fee stays in the PDF, which is still only handed out after the form is sent.
- **Prices come from `data/price-list.json`** (new `teaser` block). Each row looks up its fee in the categories, so a fee is changed in one place. The offer row uses Site Settings. The build stops with a clear error if a row no longer matches a fee. There are no prices in the schema or meta tags.
- **The price list PDF** at the same private address is replaced with the export supplied on 21 October. Its fees and wording are identical to v3.3.0 (checked page by page).
- **Note:** Billy's 20 October email asked for no prices on the site apart from the $229 offer and Invisalign. These everyday fees go further than that and were added at GYA's request after his feedback. Confirm with him.
- Existing sites get the section on the next build through content update `2026-10-21-price-teaser`, which adds `{{site:priceTeaser}}` to the Download Our Price List section.

| File | Change |
|---|---|
| `data/price-list.json` | `teaser`: heading, the four rows, note |
| `src/render/priceList.ts` | `priceTeaser()` |
| `src/render/settings.ts` | `{{site:priceTeaser}}` token |
| `src/content/updates.ts` | content update `2026-10-21-price-teaser` |
| `content/pages/price-list.json` | token added above the form |
| `public/assets/css/styles.css` | `.price-teaser` styles (phone and desktop) |
| `public/downloads/precision-dental-price-list-2026-118de1bb6ba774f7.pdf` | the supplied export |
| `package.json`, `package-lock.json` | version 3.4.0 |
| `CHANGELOG.md`, `README-CMS.md`, `docs/HOW-TO-UPDATE.md` | documentation |

**QA:**
- The build passes both with the database (v3.3.0 upgrade) and without it, and both produce identical public files.
- `tsc`, `qa:banned` and `qa:secrets` are clean.
- The browser run passed 51 of 51 checks:
  - exactly the four fees, directly above the form, with the offer terms link;
  - no other prices on the page;
  - the form still hands out the PDF only after sending, and SmileOx still receives the lead;
  - JSON-LD is valid and there are no console errors;
  - no sideways scroll at 375 px or 1440 px.

## 2026-10-20 - v3.3.0: client revisions round 3 (Dr Billy Choi, email of 20 October)

### What changed

- **1. The price list is only available through the form.**
  - Prices and Payment Options:
    - The "Our Fees" table (with the ADA item numbers) is gone.
    - The page now leads with the "Download Our Price List" section and the existing SmileOx form. Its intro reads: "Get our full 2026 price list, with the fees for our most common treatments, from check-ups and cleans to restorative and cosmetic care. Enter your details and we'll send it straight to you."
    - The Payment Options, HICAPS, health fund, DentiCare, My SuperCare, CDBS and DVA sections are kept.
  - No "from $X" prices remain on any page. The only prices left are the $229 offer and the DentiCare range ($3,000 to $12,000), which is a plan condition rather than a fee. The Invisalign page did not show a price.
  - No prices appear in the schema (the fee table never fed it) or in any meta tag.
  - The PDF is now `public/downloads/precision-dental-price-list-2026-118de1bb6ba774f7.pdf`, a filename that cannot be guessed. The old `Precision-Dental-Price-List-October-2026.pdf` is deleted, so its address returns 404.
  - Nothing on the site links to the PDF. The "Open the price list (PDF)" button after the form has no address until the request is accepted; `/api/price-list` then returns it (`pdf` in the response). A bot-trap or invalid request never gets it.
  - The PDF is kept out of search:
    - it is not in `sitemap.xml`;
    - `robots.txt` has `Disallow: /downloads/`;
    - `/downloads/*` is served with `X-Robots-Tag: noindex, nofollow, noarchive` and `Cache-Control: private`.
  - SmileOx still receives every request, unchanged ("Price List Download" tag, lead source, UTM and click IDs), and so do reception, GYA and the Enquiries list.
- **2. Invisalign is "From $6,000"** in `data/price-list.json` and in the price list PDF, with the qualifier kept. The PDF was re-rendered from the same Claude Design canvas in the same layout. It is now a vector PDF (7 pages, about 1.4 MB) instead of the earlier raster export.
- **3. American Express** has been added wherever payment methods are listed:
  - Prices and Payment Options;
  - the PDF;
  - the blog post "Dental care at Precision Dental: what can you expect";
  - Site Settings;
  - the schema's `paymentAccepted`, which is now "EFTPOS, Visa, Mastercard, American Express, Cash".

  HICAPS (for health fund claims) and DentiCare are listed alongside them.
- **4. Flexible payment plans removed.**
  - The "Flexible Payment Plans" section on Prices and Payment Options and its paragraph in the PDF are gone. Payment plans now mean DentiCare (and My SuperCare, the superannuation release service, which stays as before).
  - About Us: the heading is now "Transparent Fees and Payment Options".
  - Every generic "interest-free payment plans" line now names DentiCare: About Us, the homepage "Why Choose" paragraph, Invisalign SmileView, the Invisalign page and the implant cost blog post FAQ.
  - No anchors pointed at the removed section, and no links needed fixing.
- **5. NAP.** The address is now "S13, HQ South Tower, 520 Wickham St, Fortitude Valley QLD 4006" and the phone is (07) 3852 1160. Both are identical in:
  - the header, footer and contact block;
  - the local pages;
  - the Dentist schema;
  - the PDF.

  The cross street is cleared in Site Settings. The Contact page's Getting Here section now says "You'll find us on the corner of Wickham and Brookes Streets." The service area line stays on its own line under the address.
- **6. The $229 offer is ongoing.**
  - The terms line is now "Ongoing offer for new patients. Additional X-rays or treatment are charged separately if required." It is used in the homepage strip, the pop-up and the New Patients page.
  - The terms page shows "Offer period: Ongoing" and the full terms:
    - the offer is ongoing for new patients;
    - it includes a comprehensive examination, 2 intraoral X-rays, intraoral photos, a scale and polish (professional clean) and a fluoride treatment;
    - additional X-rays or treatment are charged separately.
  - No dates, countdown, placeholder or "To be confirmed" text remains. The dashboard no longer warns about an empty period, because empty now means ongoing.
- **Not changed:** the Ivan and Mobina team cards, the before and after galleries (still hidden), CDBS, DVA and health funds content, whitening wording, the Google reviews band, AHPRA numbers and tracking scripts.
- **Existing sites get the changes on the next build** through content update `2026-10-20-client-round-3`. It also edits blog posts now (`scripts/content-updates.ts`). There is no database migration.

### Files changed (against GitHub `main` e57c70f)

| File | Items |
|---|---|
| `data/price-list.json` | 1 (new PDF filename), 2 (Invisalign $6,000), 3 (Amex), 4 (no flexible plans note) |
| `public/downloads/precision-dental-price-list-2026-118de1bb6ba774f7.pdf` (new) | 1, 2, 3, 4, 5, 6 |
| `public/downloads/Precision-Dental-Price-List-October-2026.pdf` (deleted) | 1 |
| `src/app/api/price-list/route.ts` | 1 (returns the PDF address only after a valid request) |
| `src/render/leads.ts` | 1 (PDF button without an address), 6 (period "Ongoing", no placeholder note) |
| `public/assets/js/leads.js` | 1 (shows the PDF button with the address from the API) |
| `scripts/render-site.ts`, `src/generated/lead-config.json` | 1 (PDF address only in server config) |
| `src/render/site.ts` | 1 (robots.txt disallows /downloads/) |
| `next.config.mjs` | 1 (X-Robots-Tag noindex on /downloads/) |
| `scripts/price-list-pdf.ts` | 4 (fallback PDF without the flexible plans note) |
| `src/dashboard/editors/SettingsForm.tsx` | 1 (PDF help text), 5 (cross street help: leave empty), 6 (offer period help, empty means ongoing) |
| `src/content/updates.ts` | 1, 3, 4, 5, 6 (content update `2026-10-20-client-round-3`) |
| `scripts/content-updates.ts` | 3, 4 (content updates can edit blog posts) |
| `content/site-settings.json` | 3, 5, 6 |
| `content/pages/price-list.json` | 1, 3, 4 |
| `content/pages/contact.json` | 5 |
| `content/pages/about-us.json`, `content/pages/index.json`, `content/pages/invisalign-smileview-fortitude-valley.json`, `content/pages/service__invisalign.json` | 4 |
| `content/posts/dental-care-at-precision-dental-what-can-you-expect.json` | 3 |
| `content/posts/who-performs-a-dental-implant-surgery-and-how-much-do-they-cost.json` | 4 |
| `package.json`, `package-lock.json` | version 3.3.0 |
| `CHANGELOG.md`, `README-CMS.md`, `docs/HOW-TO-UPDATE.md` | documentation |

Generated on every build and not in git: all 128 HTML pages (address, Amex and offer line), `sitemap.xml` and `robots.txt`.

### QA (20 October 2026)

- **Build and checks:**
  - `npm run build` passes both with the database (upgrade from v3.2.0) and without it, and both produce identical public files.
  - `tsc` passes clean.
  - `qa:banned` and `qa:secrets` are clean.
- **Greps of the built site** (all HTML, XML, TXT and JSON in `public/`):

| Search | Hits |
|---|---|
| `5,800` / `5800` (old Invisalign price) | 0 |
| `Flexible payment` / `Flexible Payment` / `flexible payment` | 0 |
| `Corner of Brookes` | 0 (the Contact page says "corner of Wickham and Brookes Streets" in Getting Here only) |
| `limited time` / `offer ends` / `To be confirmed` / `Placeholder` | 0 |
| `fee-table` / `priceTable` / `ADA item` / `Item no` | 0 |
| any link ending `.pdf"` | 0 |
| old PDF name | 0 |
| `interest-free` | 37 pages, every one naming DentiCare (or under the homepage card "Interest-Free Payment Plans", whose points say "Spread the cost of treatment with DentiCare") |

- **Remaining source hits, all expected:**
  - `src/content/updates.ts` holds the old strings it replaces.
  - `scripts/qa/banned.mjs` holds the banned word list.
  - The dashboard settings and HOW-TO-UPDATE mention the corner and "limited time" as guidance.
  - `src/render/priceList.ts` and `scripts/price-list-pdf.ts` still contain the unused fee table and fallback PDF generator.
- **Browser run (49 of 49 checks passed):**
  - The form on Prices, New Patients and the homepage hands out the PDF only after sending. The SmileOx email and webhook are unchanged.
  - The old PDF address returns 404. The new one returns 200 with noindex. robots.txt and the sitemap are correct.
  - Amex appears on the page, in the schema and in the blog post.
  - The flexible plans section is gone.
  - The footer address and schema address are exact on five pages, with the suburbs line kept separate.
  - The Contact page has the directions note.
  - The offer is shown as ongoing in the strip, the pop-up, New Patients and the terms page.
  - JSON-LD parses on all 127 pages, and there are no console errors.
  - The Prices page at 375 px has no sideways scroll.

## 2026-10-19 - v3.2.0: client changes round 2 (email thread 14 to 17 October)

- **October 2026 price list.** Fees now live in one file, `data/price-list.json`, which builds the fee table on Prices and Payment Options (new "Our Fees" section, `#fees`: 13 categories, 25 fees, ADA item numbers, asterisks for the payment plan note, the practice's disclaimer). The downloadable PDF, `public/downloads/Precision-Dental-Price-List-October-2026.pdf`, is the designed 7-page price list made on the Claude Design canvas in the new website's style (cover, three fee pages, Payment options, Preferred providers, back cover), exported on 20 October; `"pdfDesigned": true` in the data file tells the build to keep it. Set it to false and the build writes a plain PDF from the same data instead (`scripts/price-list-pdf.ts`, which also stays as the fallback when the designed file is missing). After a fee change, update the canvas and export it again. On phones the table stacks into cards. The New Patient Offer row takes its price and inclusions from Site Settings, so it reads the same everywhere.
- **Every price list form hands out that PDF.** The SmileOx flow is unchanged (lead emailed to the intake address, reception and GYA, tagged "Price List Download" with lead source and UTM; the webhook when set; Enquiries). After submitting, the thank-you now also offers "Open the price list (PDF)" straight away (`price_list_pdf_open` event). The dashboard's PDF upload remains for sending something different; an earlier upload is replaced by the October 2026 edition on this build. No March 2026 references anywhere.
- **Payment options** (Prices and Payment Options, and the PDF): HICAPS confirmed by the practice, so the on-the-spot claiming line is on everywhere ("We accept most private health insurance benefits using HICAPS, so you can claim on the spot and pay only the gap. No manual lodgement needed."); payment methods are EFTPOS, Visa, Mastercard and cash (American Express removed, also from the schema); DentiCare: interest-free, 20% deposit before treatment starts, 12 to 18 months, weekly, fortnightly or monthly, for treatment between $3,000 and $12,000; My SuperCare: eases financial pressure, works with the ATO under strict guidelines, simple application. The practice's sentence "No credit-check, no-deposit or interest-free payment plans are available" was **not** published (it reads as no plans at all and contradicts the 20% deposit); the site says "Flexible payment plan options are available, including interest-free plans. Contact us to find the right option for you." in a new "Flexible Payment Plans" section.
- **Health Funds and Government Schemes.** Preferred provider paragraph with "Ask us about yours!", and the full list of 18 accepted funds and schemes as a plain grid (no logos). CDBS section rewritten against the Guide to the CDBS (Version 14, effective 1 January 2026) and Services Australia: what it is, eligibility (0 to 17, Medicare, Family Tax Benefit Part A or another relevant payment), $1,158 cap for periods starting in 2026 and $1,132 for 2025 starts with "The cap is indexed each year and depends on eligibility.", what is and is not covered, how to check through myGov or with our team, bring the Medicare card, and a link to the Services Australia CDBS page. No "bulk billed" or "no gap" wording: "Ask our team how CDBS billing works at our practice." (also added to the Prices page). DVA reduced to the agreed line: welcome eligible DVA patients, bring your Veteran Card and our team will explain what is covered. The Gold and White Card detail is gone until the practice confirms its billing.
- **Contact details and service area.** The street now reads "520 Wickham St (Corner of Brookes St)" wherever the address appears (header, footer, contact section, About Us, the local pages); the schema keeps the plain street address. A service area line, "Located in Fortitude Valley, serving patients from Newstead, New Farm, Teneriffe, Bowen Hills and all Brisbane metro areas.", sits under the address in the footer and in the contact section, and those suburbs are in the Dentist schema's `areaServed`. Phone (07) 3852 1160 and admin@precisiondentistry.com.au confirmed consistent. New Site Settings fields: cross street, service area line, areas served.
- **$229 offer.** "Scale and polish" is now "Scale and polish (professional clean)" in the banner, pop-up, New Patients page and fee table. The terms line and dates stay as one Site Settings value (still "New patients only. Terms and conditions apply." and no period, pending the practice).
- **Dental hygienists** (v3.1.3) confirmed present: footer, Meet the Team cards with initials, Dr Choi's format. Treatment page copy and the hidden before and after galleries are untouched.
- Sites already in the dashboard get all of this on the next build: content update `2026-10-19-client-round-2` (also patches the shared contact block). Database migration `20261019_074239_client_round_2_20261019` adds the three settings columns. New dependency `pdfkit` 0.17.2; fonts for the PDF vendored under `scripts/pdf/fonts` (SIL OFL).

## 2026-10-16 - v3.1.3: dental hygienists and their AHPRA registration

- **Ivan Yang and Mobina Rezayee, Dental Hygienists**, added to Meet the Team (after Lizzy) with their AHPRA registration numbers from the practice: DEN0004030046 and DEN0004029897. Both numbers now also appear in the footer on every page, under Dr Choi's.
- Until their photos and short bios are added (Team screen in the dashboard), their cards show their initials in the site's blue rather than a photo, and no bio.
- Sites already in the dashboard get both people on the next build (content update `2026-10-16-hygienist-registrations`); if either has already been added in the dashboard, only a missing registration number is filled in.

## 2026-10-15 - v3.1.2: "Over 500 Google Reviews" on the homepage

- **Google reviews band on the homepage**, under the offer strip, as on the old website and at the practice's request: "Over 500" with Google and Reviews, linking to the practice's Google listing. The star rating shows next to Reviews once it is entered in Site Settings, and Google's own logo once it is uploaded there (until then the word Google in the site's font). Only the number and the rating, never review wording. It replaces the small badge under the hero buttons from v3.1.0, which was never switched on.
- Sites already in the dashboard get the band (and the setting switched on with 500 reviews) on the next build: content update `2026-10-15-reviews-band`.

## 2026-10-15 - v3.1.1: the new patient offer pop-up opens in the middle of the screen

- **The $229 pop-up is now a centred window** that opens two seconds after the first page of a visit loads, in the site's own styling: the Precision Dental logo, "New Patient *Offer*" in the site's heading and serif accent, the five inclusions with tick icons, Book Now and Call (07) 3852 1160, the terms line, the team photo already used on About Us in a blue ring, a "$229 New patients" badge, and a navy and blue wave along the bottom.
- Still once per visit, and never on the New Patients or terms pages. Closes with the X, the Esc key or a click outside it; the keyboard stays inside it while it is open and focus returns to the page afterwards. On phones it stacks into one column with the buttons in reach.
- Sites already on v3.1.0 move from the 20 second delay to 2 seconds on the next build (content update `2026-10-15-centred-popup`), unless the delay was changed in the dashboard.

## 2026-10-14 - v3.1.0: new patient offer, price list, Health Funds page, registration, before and after

From Dr Choi's revision notes of 14 October 2026.

- **$229 new patient offer.** A strip directly under the homepage hero, the main call to action on a new **New Patients** page (`/new-patients/`), and a small pop-up (after 20 seconds, or when a computer visitor heads for the address bar; once per visit; closes with X or Esc; never covers the menu or the Call and Book bar). Each shows the price, the five inclusions (comprehensive examination, 2 intraoral X-rays, intraoral photos, scale and polish, fluoride treatment), Book Now and Call buttons, and "New patients only. Terms and conditions apply." linked to a new terms page (`/new-patient-offer-terms/`, not indexed) that holds a placeholder until the practice confirms the terms. No urgency wording; the dashboard refuses it. Price, inclusions, dates and terms are edited once in Site Settings.
- **Download Our Price List form** on the homepage, the New Patients page and Prices and Payment Options (where the page already promised a form), plus a footer button. First name, last name, email, mobile and a consent box. Each request goes to SmileOx tagged "Price List Download" with its lead source, UTM tags and ad click IDs (by email to the SmileOx intake address, and to a SmileOx webhook when one is set), to reception and GYA, and to the dashboard's Enquiries list. An on-page thank-you replaces the form, and the GA4 `generate_lead`, Google Ads conversion, Meta `Lead` and dataLayer `price_list_download` events fire. SmileOx's automation emails the PDF; the website can send it instead (Site Settings).
- **Health Funds and Government Schemes page** (`/health-funds/`): private health funds, the Child Dental Benefits Schedule (eligibility, the $1,158 cap for two-year periods starting in 2026, what is and is not covered, how to access it, the government disclaimer) and DVA Gold and White Cards, with the "Not sure if you're eligible?" call line. SEO title "CDBS & DVA Dentist Fortitude Valley | Precision Dental". Linked from the Patients menu (desktop and phone), the footer, the HTML sitemap, the homepage CDBS and health fund cards, and the CDBS and DVA sections of Prices and Payment Options. HICAPS, CDBS bulk billing and DVA direct billing lines are built but stay off until the practice confirms them (switches in Site Settings).
- **AHPRA registration.** "Dr Billy Choi, General Dentist, AHPRA Registration: DEN0000958417" in the footer of every page, on his profile (replacing "to be confirmed") and on his Meet the Team card. Registration type and number are new Team fields, so other practitioners are added the same way.
- **Google reviews badge** under the homepage hero buttons (stars, rating, "500+ Google Reviews", linked to the Google Business Profile, no review text). Built and **switched off** until the practice signs it off and confirms the rating.
- **Before and after galleries** on 11 treatment pages (cosmetic, veneers, composite veneers, whitening, Invisalign, implants, crowns and bridges, CEREC, dentures, white fillings, restorative), collapsed by default with the AHPRA risk statement. They stay completely out of the pages until a case is added in the new **Before & After** dashboard screen with consent documented, unedited photos and consistent lighting all ticked. No placeholders or stock photos.
- **Dashboard:** new Before & After screen; Site Settings panels for the offer, the reviews badge, the price list (PDF upload, who sends it, consent and thank-you wording) and the health fund lines; Google Ads ID and conversion label (GYA only); registration fields on Team; price list requests in Enquiries with their lead source, and in the CSV.
- **Fix:** photos uploaded in the dashboard can now be seen by visitors. Before, the Media Library was readable only when signed in, so an uploaded photo showed to staff but not to the public.
- **Content updates for sites already in the dashboard.** A new build step applies this release's page changes to the database once (`scripts/content-updates.ts`), so a site imported from v3.0.0 gets the new pages and sections without a re-import, and later dashboard edits are never undone. The enquiry form also copies the SmileOx intake address when `SMILEOX_INTAKE_EMAIL` is set.
- Treatment page wording is unchanged and stays pending Dr Choi's review. Every other page is unchanged apart from the menu and footer additions above.

## 2026-10-09 - v3.0.0: the client dashboard at /admin

- **New: a dashboard at `/admin`** where the practice signs in to edit the website themselves, laid out like WordPress: Dashboard, Pages, Blog Posts, Media Library, Team, Enquiries, SEO, Site Settings, plus Redirects and Users for GYA. Payload's own admin stays at `/cms` for GYA only.
- **Every page is editable** as a list of named sections (headings, paragraphs, buttons, links and photos), with drag-to-reorder, hide and show, a Preview link and an SEO tab with character counters and a Google-style preview.
- **Blog posts** can be written, published, unpublished and deleted, with headings, lists, links, quotes, inline photos, the Book Online and Call buttons, categories, an FAQ, the risk statement and per-post SEO. A published post goes on Dental Articles, the sitemap, the HTML sitemap and gets BlogPosting schema.
- **Site Settings in one place:** phone, email, address, opening hours, booking link, preferred health funds, parking, socials, logo, colours, SEO defaults, feature switches, and GTM, GA4 and Meta Pixel IDs (GYA only). Each change updates every page and the Dentist schema.
- **Enquiries** from the website form are saved in the dashboard as well as emailed, with a follow-up tick and a CSV download. The SMTP2GO relay, its recipients and its replies to visitors are unchanged.
- **Publish website** rebuilds the site from what is saved. The public site stays fully static and never reads the database; if the database is unavailable the build uses the JSON in the repo.
- First administrator `rowayne@gyaclients.com` is created from environment variables and must choose a new password at first sign in. Nobody can register.
- **No visible change to the website.** All 125 pages, `sitemap.xml` and `robots.txt` are byte for byte the 9 October release (verified file by file, and in Chromium at 1280 and 390).
- The old `api/enquiry.js` serverless function moved to `src/app/api/enquiry/route.ts` with the same behaviour. Deploys now go through `scripts/push-to-github.sh` (stage on `cms`, then promote). See `README-CMS.md`.

## 2026-10-09 - Booking change reverted: Book Online goes straight to the booking system again

- **Reverted the "Online booking moves to the Contact page" release below.** Every Book Online button (header, mobile menu, sticky mobile bar, Book Your Visit band, page heroes, homepage hero and article CTAs) links directly to the Henry Schein One booking page again and opens it in a new tab, as it did in the earlier 9 October release.
- The Book Online section at the top of the Contact page is removed. The Contact page is back to the earlier 9 October layout, with the virtual tour after Getting Here and Parking.
- Dr Billy Choi's 9 October changes (laser membership, DentiCare, SuperCare, virtual tour) are kept.
- Every page, the stylesheet, the script and `sitemap.xml` are byte for byte the same as the earlier 9 October release. Only this changelog differs.

## 2026-10-09 - Online booking moves to the Contact page

- **New Book Online section at the top of the Contact page** (`id="book-online"`), straight after the page header: "Book Your Appointment Online", "Choose a time that suits you. New and existing patients welcome.", and a Book Online button that opens the booking system in a new tab.
- **The booking system is linked, not embedded.** Henry Schein One's help centre says its online booking cannot be hosted in an iframe on a practice website (in force since 14 March 2022) and should be opened from a link in a new tab. The embedded version is built and tested behind one switch, `BOOKING_EMBED` in `build.py`, if that ever changes.
- **Every Book Online button on the site now goes to `/contact/#book-online`**: 615 links across all 124 pages (header, mobile menu, sticky mobile bar, the Book Your Visit band, page heroes, article CTAs). They open in the same tab and carry `data-cta="book-online"`. The button in the Contact section that actually opens the booking system carries `data-cta="book-online-start"`, so the two are never counted as one.
- The booking system's address now appears in one place on the site, the Contact page section.
- Tapping a link to the page you are already on from the mobile menu now closes the menu first.
- The rest of the Contact page, including the virtual tour, the enquiry form and the map, is unchanged. No Call button or tap-to-call link changed.

Verified: 615 of 615 Book Online links land on the booking section from desktop and mobile, with the heading clear of the fixed header; 69 of 69 articles pass; no console errors, failed requests or horizontal scrolling at 390, 768 or 1440 across all 124 pages.

## 2026-10-09 - Dr Billy Choi's feedback, and a virtual tour on the Contact page

- **Laser Dentistry membership removed.** Dr Choi is no longer a member of The Australian Association of Laser Dentistry. Removed from his credentials panel and from the Professional Memberships list on his page, which now lists the Australian Dental Association and the Australian Society of Implant Dentistry. It appeared nowhere else on the site, including structured data and meta descriptions.
- **DentiCare: "no deposit" removed.** DentiCare has a deposit policy and a small set-up fee; the advantage is no interest. Corrected on the homepage Patient Benefits card, Prices and Payment Options, the Bowen Hills and Hamilton suburb pages, and the article on extras cover. No deposit or fee amounts are stated.
- **SuperCare: restorative treatment added** to the list on Prices and Payment Options, with links to the white fillings and crowns pages, and a line that treatment helping restore everyday function may be considered. The existing wording that approval is not assured is kept.
- **Virtual tour** added to the Contact page as its own section after Getting Here and Parking: Dr Choi's Matterport walkthrough in a responsive 16:9 frame, with fullscreen and VR left enabled. Every other section on the page keeps its background and size.
- `sitemap.xml` lastmod moves only on the six pages that changed.
- Meet the Team is unchanged, pending new staff photos and introductions from the practice.

Verified: no outdated wording left in the site or the build sources; 69 of 69 articles still pass; no console errors, failed requests or horizontal scrolling at 390, 768 or 1440 across all 124 pages.

## 2026-10-03 - Blog added to the main navigation

- **Blog is now a top-level item in the main navigation**, between Patients and Contact, linking to the Dental Articles index at `/blog/`. Added to both the desktop bar and the mobile menu, on every page.
- The existing "Dental Articles and Videos" entry in the Patients menu and the footer link are unchanged.
- No CSS change. The desktop bar still fits on one line at every width above the 1120px burger breakpoint, with the header height unchanged at 78px and 44px of clearance either side at the narrowest width.
- Two lines added per page across 124 pages (404 has no site header), and nothing else touched. `index.html` is the source the build lifts the header from, so future rebuilds carry it too; regenerating the 70 blog pages from it reproduces the deployed files byte for byte.

Verified: 69 of 69 articles still pass the verbatim copy, schema and link checks; no console errors, no failed requests and no horizontal scrolling at 390, 768 or 1440 across all 124 pages.

## 2026-10-02 - Client photography replaces the blog placeholders

- **All 69 article placeholders replaced** with the client's supplied photographs. Each image was matched to its article on the filename against the article title; all 69 matched exactly, nothing was ambiguous, no image went unused and no article was left on a placeholder.
- **One image per article now serves the card, the article header and the social share.** The card is 1200x630 and the header is the same 1.905 shape, so the separate `-wide` header files were removed rather than upscaling a 1000px source to 1600px for a header that displays at about 1240px. The 69 `-wide.webp` files are deleted.
- **Cropped to 1200x630 with face-aware focal points.** Most sources are 3:2, so about a fifth of the height has to go. A centred crop was the default, but faces were detected first and the window moved to keep them whole with headroom above. 52 images had their focal point moved for faces; 17 were centred.
- **Compressed to WebP** at the highest quality that stays under the client's 150 KB ceiling. Average 44 KB, largest 91 KB, 2.95 MB for all 69.
- **Alt text written per article** for the header image, describing what each photograph actually shows rather than restating the headline. Card images stay decorative with `alt=""`, since the card link is `aria-hidden` and the title sits beside it in text.
- **The "Placeholder image" figcaption is gone** from all 69 article headers.
- `width`, `height` and `loading="lazy"` are unchanged on the cards. The header `img` moves from 1200x630 in place of 1600x840; the CSS `aspect-ratio` of `1600/840` is the identical ratio, so there is no layout shift and no stylesheet change.

Unchanged, as requested: layout, card design, filters, paging, typography, colours, copy, the Revision 1 mobile hero work, the mega menu thumbnails and every non-blog image.

Verified after the swap: 69 of 69 posts still pass the verbatim copy, schema, link and disclaimer checks; no console errors, no failed requests and no horizontal scrolling at 390, 768 or 1440 across all 124 pages.

## 2026-10-02 - Dental articles: 69 posts, index and QA pass

### Blog
- **69 rewritten articles published at their existing root level URLs**, each at the exact slug from its DEV document and with a trailing slash. No `/blog/` prefix and no redirects, so the current ranking history and backlinks carry across unchanged.
- **Copy published verbatim** from the supplied documents. One H1 per post, headings at the levels given, FAQ section retained, Australian English intact. Nothing rewritten, shortened or padded.
- **Three global components**, so the wording can be changed once for all 69 posts: the CTA button pair, the general information disclaimer, and the surgical risk statement.
- **CTA is two buttons, not text.** The bold "Book Online | Call (07) 3852 1160" line renders as Book Online (booking system, new tab) and Call (07) 3852 1160 (`tel:0738521160`).
- **Risk statement on the 20 posts** whose DEV document requires one: 01, 03, 06, 07, 08, 09, 16, 17, 29, 33, 34, 35, 36, 37, 38, 42, 45, 52, 53, 54. The general disclaimer is on all 69.
- **Internal links** from each post's own anchor table, on the first occurrence only, same tab, followed. Never inside a heading or the button line, and no copy was altered to make a link fit. All 39 distinct targets resolve to pages that exist.
- **Schema**: BlogPosting with headline, description, datePublished, dateModified, author, publisher and image, plus BreadcrumbList (Home > Dental Articles > post) and FAQPage. No review or rating markup anywhere on a post.
- **Publish dates and categories taken from the live site**, post by post, and cross checked against the published sitemap. No date was invented.
- **New featured images.** Nothing from the old site or the former agency is reused. Each post has a branded placeholder, named from its slug, with alt text from its new title, and a visible marker so it is not mistaken for supplied photography.

### Dental Articles index
- `/blog/` rebuilt as the Dental Articles index: 69 cards with image, category, title, excerpt, date and read time.
- Category filters and pagination at 12 per page. All 69 cards are in the HTML, so the page is complete for crawlers and with scripting off; the filter and pager only hide and show them.
- Related Articles module at the foot of every post, matched on shared internal link targets and category rather than at random.
- `sitemap.xml` rebuilt from the pages actually on disk: 124 URLs, with each article carrying its real publish date as lastmod. The HTML sitemap gains a Dental Articles column.

### QA pass on the existing build
- **Fixed:** `index.html` was the only page using relative asset paths while the other 55 used root relative ones. Normalised to root relative. This is what made the homepage render and every inner page break when the folder was opened from Finder.
- **Fixed:** `.art-card[hidden]` rule added, because `display:flex` was overriding the browser's `[hidden]` rule and the pager could not hide a card.
- **Checked clean:** no broken links or missing assets; header and footer identical on all pages; one phone number and one `tel:` href throughout; a single booking URL; one H1 per page; titles, meta descriptions and canonicals present; no em dashes; no console errors; no failed requests; no horizontal scrolling at 390, 768 or 1440.
- **Needs client input:** the five footer social links are still `href="#"`; the disclaimer, privacy policy and treatment risks pages are still marked placeholders.

## 2026-09-30 - Caching headers fixed

`vercel.json` was telling browsers to cache everything under `/assets/` for a year
with `immutable`, which means "never check again". That is only safe when file names
change on every build, and ours do not: `styles.css` keeps its name forever. So a
visitor who loaded the site once could be served an old stylesheet for a year, with
no way to get the new one short of a hard reload.

Now: CSS and JS revalidate on every request, images cache for a day and revalidate.
Slightly more requests, but the site can never go stale on someone.

Also `ul{list-style:none}` did not cover `ol`, so the breadcrumb relied on its flex
layout to suppress the numbers. It is `ul,ol` now, and `.prose ol li` still restores
decimals where the copy uses a numbered list.

## 2026-09-30 - Meet the Team restyled

Rebuilt in the shape of the reference the client sent, using the site's own tokens
rather than the template's. No new colour, radius or font.

- **Six cards, two rows of three.** Dr Choi is now the first card in the same grid
  rather than a wide feature card above it, so every card is the same shape.
- Square photograph on a soft tint, then role, name and bio beneath it.
- Role sits above the name in small uppercase blue. It is below the name in the
  markup and lifted by CSS order, so a screen reader still reads the heading first.
- Circular arrow link, pinned to the bottom of the card so cards with a link stay
  level with those without.
- **Only Dr Choi has a link**, because his is the only profile page. Five "learn
  more" links to nowhere would be worse than none. If the practice wants one on
  every card, each person needs a page or an expandable bio.
- **Everything is centred except the bio.** The reference has bios of about 25
  words; these run to 60, and centred text that long is measurably harder to read.
  Role and name centred, bio left aligned.
- Portraits recut to 1:1 from the top of the frame, trimmed slightly at the sides so
  the subject is not lost in the room.

## 2026-09-30 - Team portraits

All five staff now have a photograph on Meet the Team, alongside Dr Choi's feature
card. They were shot in reception against the same wall, so the grid reads as a set.

- Lizzy, Oral Health Therapist
- Lidia, Patient Coordinator
- Chrizza, Clinical Coordinator
- Haruna, Dental Assistant
- Sheila, Dental Assistant

Each is cut to 4:5 from the top of the frame, because these are standing three
quarter shots and a centre crop takes the head off. Alt text carries the name and
role. This closes the open item about photographs of non-dentist staff: the client
supplying them is the approval the developer instructions require.

**Who is who was confirmed with the client, not guessed.** The file names did not
survive the upload and only Sheila could be read off a photograph, from her name
badge. The obvious inference from the uniforms, that the two in plain scrubs were
the two dental assistants, turned out to be wrong on both counts.

## 2026-09-30 - Menu thumbnails rebuilt, plus 16 more service photographs

### The repeating icons are gone
The mega menu thumbnails were Phase 1 stock, and 28 distinct images were stretched
across 35 menu items, so seven groups repeated. One photo of a woman in a chair ran
under Preventive Care for Young Adults, Anxious Patients, Teeth Whitening and the
Smile Gallery at the same time. Another, a screen showing a pink scan, ran under Gum
Treatment, White Tooth Fillings, CEREC, Dental Abscess and Articles. Crowns matched
Mouthguards, Tooth Extraction matched Soft Tissue Injuries, Invisalign matched
SmileView, Grinding matched Knocked-Out Tooth, Root Canal matched Lost Crown, and
Children's Dentistry matched Children's Dental Emergencies.

Every thumbnail is now a different photograph, and all but two are the practice's own
rather than stock. Each is matched to what the page is actually about: the whitening
lamp on Teeth Whitening, the intra-oral scanner on CEREC, the OPG machine on Dental
Abscess, the clinical photography setup on Composite Resin Veneers, sedation on Tooth
Extraction, the before and after screen on Smile Gallery.

**Two are unchanged and still need a real photograph.** Children's Dentistry and
Dentures. Nothing supplied shows a child, and the denture model is the only denture
image there is. Children's Dental Emergencies now carries a different photo so it no
longer matches Children's Dentistry, but it is a general practice shot rather than a
children's emergency one.

### 16 more photographs placed
- **Contact**, "Getting Here and Parking": the building exterior with the Precision
  Dental signage above Cafe Etto, which is what someone reading that section needs.
- **About Us**, "Visit Us": the front desk.
- **Accreditation**: a treatment room.
- **Tooth Extraction**: treatment in progress.
- The rest go into the menu thumbnails above.

### Counts
37 distinct photographs across the pages, 35 across the menu. The heaviest-used page
image is down to 6 pages. 52 MB of JPEG became 1.1 MB of WebP.

## 2026-09-30 - Service photography, 16 images

The practice supplied 16 photographs from a shoot covering the treatment rooms,
equipment and treatment in progress. Every one is placed, each on a single page.

### Page heroes
- **Category pages**: General Dentistry gets the intra-oral camera examination,
  Cosmetic Dentistry a patient looking at her smile in the mirror, Restorative
  Dentistry treatment in progress. Emergency Dentistry keeps its existing photograph.
- **Treatment pages the shoot covers directly**: Invisalign gets the study models
  comparing fixed braces with clear aligners, Dental Implants the implant fixture in
  a model, Porcelain Veneers the front-teeth work, Check-Up and Clean the x-ray review
  on screen, Wisdom Teeth the x-ray being taken, Anxious Patients the consultation
  shot with no instruments in frame, Preventive Care for Adults the treatment room.
- **Invisalign SmileView** now carries the aligners on a study model.
- Two of the sixteen are not service pages but are clearly where they belong:
  **Dental Technology** gets the OPG and panoramic x-ray room, and **Infection
  Prevention and Control** the prepared treatment room with the lead-lined door.

### The three upright photographs
A tall frame in a 4:3 page hero loses its top and bottom, which on these would have
cut off either the screen or the clinician. They sit beside body copy instead, in the
portrait media-split, against the "Is this right for you?" section where a patient is
deciding: the scale and clean on Check-Up and Clean, the x-ray discussion on Gum and
Periodontal Treatment, and Dr Choi working with loupes on Root Canal Therapy.

### Repetition
Thirteen more pages now carry their own photograph instead of a rotated one. The
heaviest-used image is down to 7 pages from 8, and 16 photographs are used exactly
once each. 56 MB of JPEG became 774 KB of WebP.

### Fixed while in there
- **Trade mark symbols were printing as raw entity text.** The mega menu writes
  `Invisalign<sup>&reg;</sup>`. Stripping the tags left the literal string `&reg;`,
  which then had its ampersand escaped, so the Invisalign breadcrumb read
  "Invisalign&reg;" and four related-service cards and the sitemap read the same. The
  menu label is now unescaped after the tags come off, so it prints Invisalign(R) and
  Invisalign SmileView(TM) properly. A new `plain()` helper does this in one place.
- **Smile gallery tiles are now square.** The supplied before and after photographs
  are all 1:1, before stacked over after. The tile was 3:2, so each one sat letterboxed
  with pale bars either side, and the enlarged view did the same. Tiles are 1:1 and the
  enlarged panel now sizes itself to the photograph.

## 2026-09-30 - Smile gallery built from the current site

The gallery was a consent placeholder. It now carries all 87 before and after cases
published on precisiondentistry.com.au, with the practice's own labels and disclaimer.

### What was carried across
- 87 cases, each with the patient first name, suburb and treatment exactly as the
  practice labels them today. Nothing was renamed or reworded.
- The time between the two photographs, printed on each card. Only where the current
  page states one: Invisalign 3 to 8 months, crowns and bridges 1 day to 2 weeks,
  veneers 3 weeks, implants 4 months. Whitening, bonding and full mouth rehabilitation
  show no timeframe on the current site, so those cards carry none rather than a guess.
  Confirm those three with the practice and they can be added.
- The practice's own disclaimer, below the CTA.

### What was not carried across
The current intro says the gallery shows "the drastic transformations we have achieved".
That is an outcome claim of the kind the advertising guidelines treat as creating
unrealistic expectations, so it was left behind. The approved copy from the content team
is used instead, with a short note above the grid saying the photographs are published
with permission, are shown as taken, and that results vary between individuals.

### How it works
- Filter chips for Implant, Invisalign, Composite Veneers, Porcelain Veneers, Whitening,
  Bonding, Crowns and Bridges and Full Mouth Rehabilitation, each with a count. The count
  line under them updates as you filter and is announced to screen readers.
- Clicking a photograph opens it larger. Arrow keys move through the cases, Escape closes,
  focus is trapped in the dialog while it is open and returns to the tile afterwards. The
  arrows stay inside whichever filter is active.
- Photographs are fitted inside their tile, never cropped, because a before and after image
  has to be published as it was taken and cropping one could remove half the comparison.
  Mixed aspect ratios were tested and all sit correctly.
- Thumbnails in the grid at 700px, full size at 1400px, all lazy loaded.

### The images are NOT in this zip
They are pulled from the current website, which the build machine cannot reach. Run the
puller in the site folder once before uploading: `bash pull-gallery-images.sh` on a Mac,
or `powershell -ExecutionPolicy Bypass -File .\pull-gallery-images.ps1` on Windows. Both
write the same file names. See `assets/img/gallery/README.txt`. If that folder is still
empty at go-live the page will show 87 broken images.

## 2026-09-30 - Dr Choi portrait and photos on the Patients and Contact pages

Five further photographs supplied by the practice.

### Dr Billy Choi
- His portrait is now the standing photograph taken in reception, replacing the crop we
  had lifted out of the team photo. It is cut twice from the original: 4:5 for the panel
  beside his introduction, 1:1 for the feature card on the Meet the Team page. Both crops
  are anchored to the top of the frame so the narrower mobile shapes do not clip his face.
- His profile page hero is now the photograph of him with a patient and assistant, so the
  page carries two different pictures of him rather than the same one twice.

### Patients pages
- **Invisalign SmileView**: the treatment-room photograph showing a digital scan and clear
  aligners on screen.
- **Smile Gallery**: a patient in the chair. The gallery grid itself is still the consent
  placeholder, unchanged.
- **Dental Articles and Videos**: the waiting area.

### Contact
- Hero is now the reception desk photograph.
- "Getting Here and Parking" carries the reception wall photograph.

### Also
- `accreditation.webp` was byte for byte identical to `cosmetic.webp`, so the About Us
  "Accreditation and Safety" section was showing the same picture as the Cosmetic Dentistry
  category hero. It now carries the new photograph of a prepared treatment room, which
  suits a section about sterilisation better, and the duplicate file is deleted.
- Removed a stray line reading "GENERAL DENTISTRY" from the Contact page copy. It is a
  section marker from the copy document, not a sentence, and it rendered as a loose line
  of shouting under the enquiry form heading. Flagged to GYA rather than rewritten.
- The shared page shell now finds the header, footer, CTA and contact block in index.html
  by marker instead of by line number, so editing the homepage can no longer silently
  carve the wrong markup into the generated pages.

## 2026-09-30 - Client photography

The practice supplied 14 photographs. They are now placed across the site, and the
repeated stock-style imagery is gone.

### Hero
- The hero is now the reception photograph instead of the video. It shows the practice
  signage and the entrance, so visitors see the real place straight away.
- A slow drift (30 second Ken Burns, scale and a small pan) keeps some life in the still.
  It switches off under prefers-reduced-motion.
- The overlay was retuned for the new picture: lighter at the top so the signage and
  pendant read clearly, deeper behind the copy. Measured contrast improved to 7.5:1 on the
  headline, 9.7:1 on the subheading and 5.8:1 on the intro, all clearing WCAG AA.
- The video and its poster frame have been removed, as nothing referenced them any more.

### Placed to match the section each photo was named for
- **Homepage**: About, Why Choose Us, Patient Benefits and the four service rows.
- **About page**: hero, Our Philosophy, Our Team, Accreditation and Safety, Technology and
  Visit Us, alternating image left and right down the page.
- **Prices**: the fees consultation photograph.
- **Meet the Team** and **Dr Choi's introduction**: the two new image slots requested.
  Dr Choi's portrait sits beside his introduction rather than in the hero, so it does not
  appear twice on one page.

### Repetition
Every page in a category used to carry the same category photograph: 12 general dentistry
pages shared one image. The wider set is now rotated across the service pages, so the
heaviest-used photo appears on 8 pages instead of 12, spread over 7 images instead of 4.

### Weight
49 MB of JPEG became 1.1 MB of WebP. The hero ships at 2400px with a 1200px version for
phones. The whole site is now 4.0 MB including every page and photograph.

### Also
- New `media-split` component for a photograph beside body copy, on the existing tokens.
- Fixed an explore-link icon that rendered at full size on the team feature card.
- **Dr Billy Choi's name is confirmed.** The embroidery on his scrubs in the team photograph
  reads "Dr. Billy Choi", which settles the Phase 1 query. The earlier "Chun" reading came
  from a low resolution thumbnail. The copy document, meta titles and 301 map were right.

### Verified
- 56 pages, zero broken links, zero missing assets.
- No horizontal scrolling at 320, 390, 768, 1024, 1440 and 1920.
- Every new photograph carries meaningful alt text; the decorative band image is correctly
  marked aria-hidden.

### Note
The same photograph was supplied twice, named both "Cosmetic Dentistry" and "Accreditation
and safety". It is used in both places, which are on different pages and at different sizes.
A distinct sterilisation or accreditation photograph would be better if one exists.

## 2026-09-30 - Remaining pages built

The site was a homepage only. Every other page in the copy document is now built in
the same design system, so the menu no longer points at pages that do not exist.

### Built
- **54 new pages**: 28 service pages, 4 category pages, 7 suburb landing pages, 6 practice
  pages (About, Dental Technology, Accreditation, Infection Prevention and Control,
  Invisalign SmileView, Prices and Payment Options), Contact, Meet Our Team, Dr Billy Choi,
  Smile Gallery, Articles, an HTML sitemap and 3 legal placeholders.
- Copy is used **verbatim** from the client document. The only editorial acts were
  structural: grouping the flat copy into sections and moving the disclaimer and risk
  statement below the call to action, where the developer instructions put them.

### Page templates, per the developer instructions
- **Service pages**: intro, body sections, numbered steps for "What Happens at Your
  Appointment", fees module, FAQ accordion with the first question open and every answer
  present in the HTML on load, related services, global CTA, then the disclaimer and, on
  the 10 named pages, the surgical risk statement.
- **Emergency pages**: the Call button sits directly under the introduction, "When to Seek
  Care" is a highlighted alert box with the 000 guidance visible, and "What to Do Before
  Your Appointment" is a highlighted first aid box.
- **Category and suburb pages**: service cards linking through to each treatment.
- **Team**: Dr Choi as a feature card, then the team from the copy. No staff photographs,
  since photos of non-dentist staff need approval and none has been given.

### Design
- Inner page components added to the stylesheet on the existing tokens: page hero,
  numbered steps, alert and first aid boxes, service cards, team cards, credentials block,
  tables, gallery and sitemap columns. No new colour, radius or font was introduced.
- Where the copy opens with a heading rather than a paragraph, that heading becomes the
  serif italic subheading in the page hero, the same shape as the approved homepage hero.
- The sticky Call and Book bar now also holds back behind inner page heroes, so the
  booking button is never offered twice on one screen.

### Verified
- 56 pages, 61 internal URLs, **zero broken links, zero missing assets, zero orphan pages**.
- **No horizontal scrolling** at 320, 390, 768, 1024, 1440 and 1920 across all 14 page types.
- Every page: one H1, a title, a meta description, a canonical, Australian spelling, no em dashes.
- **Schema**: Dentist on all 55 indexable pages, BreadcrumbList on all 54 inner pages,
  FAQPage on the 37 pages with an FAQ. All parse. **No rating or review markup anywhere.**
- **AHPRA scan**: no superlative or expert claims, no guarantees, no pain-free claims, no <!-- qa:allow: describes the AHPRA check -->
  testimonials, star ratings or review counts, no urgency wording.
- Risk statement present on exactly the 10 pages the instructions name. Disclaimer on all
  32 service pages.
- sitemap.xml regenerated with all 55 URLs.

### Open, needs the practice
- **Privacy Policy, Disclaimer and Treatment Risks** are placeholders. These are legal and
  compliance pages and their wording has to come from the practice or the old site. The
  enquiry form links to the privacy policy, so it is needed before go-live.
- **Dr Choi's Dental Board registration number** is a placeholder on his profile. It must
  come from the public register.
- **Smile Gallery** ships with no images. Each needs documented written patient consent for
  advertising use, plus a caption naming the treatment and stating that results vary.
- **Articles** has no posts. Existing ones need reviewing for superlatives, testimonials and
  outcome claims first.
- **Team photographs** are not shown pending approval.
- Page hero imagery reuses the four category photographs. Per-treatment images can be
  dropped in as the client supplies them.

## 2026-09-29 - Client revision round 1: brighter homepage, lighter type

In response to the client's feedback: brighter and clearer landing page, a lighter font, no dark blue sections, and less on the first mobile screen.

- **Hero overlay lightened.** It was up to 95% navy at the bottom, dimming the whole video. The bottom is now 58% and the wash across the middle and right is about half what it was. The copy still sits straight on the video, as before. A soft text shadow on the headline, subheading and intro carries the contrast the removed overlay used to, so the text holds on the bright frames as well as the dark ones. Measured on the poster frame: headline 5.1:1, subheading 7.8:1, intro 4.6:1, all clearing WCAG AA at the worst pixel.
- **Header now white glass** with navy text and `logo.png` in place of `logo-white.png`. The mega menu is unchanged.
- **No navy section fills.** Navy is a text and accent colour only now. Converted: the services band to `--sky-50` with white rows, the Why Choose Us card to white with a blue left edge, the featured offer card to `--sky-50` with a blue border, the footer to `--sky-50`, and the offers photo band overlay from 82% to 46% so it reads as a photo rather than a blue block. `.btn-dark` is redefined as the blue gradient, so no markup changed.
- **Lighter type.** Heading weight 700 to 600 and tracking -0.025em to -0.015em, both now tokens (`--w-head`, `--track-head`). `h1` from `clamp(2.8rem, 6.4vw, 5rem)` to `clamp(2.45rem, 5.4vw, 4.1rem)`.
- **Manrope** replaces Onest and Inter, carrying both headings and body. Instrument Serif italic stays on the hero subheading. Two font families load instead of three.
- **Mobile first view, 320 to 560.** Now the headline, the subheading and one Book button. Previously it stacked the header Book button, headline, subheading, a four line intro, two hero buttons, three chips and the sticky bar, with "Book Online" appearing three times. The intro and chips are hidden below 561px and unchanged above it. Hero height 92svh to 74svh so the About section peeks in. The header Book button drops at 420px and under. The sticky Call and Book bar now stays hidden while the hero is on screen and slides in once it scrolls away, so Book is never offered twice at once.
- **The 404 page is deliberately unchanged**, apart from its font link. It is a full page dark treatment rather than a section on the landing page, so it keeps the white logo.

Files changed: `index.html`, `404.html`, `assets/css/styles.css`, `assets/js/main.js`.

Verified: page height 7909px before, 7776px after. No horizontal scrolling at 320, 390, 768, 1024, 1440 or 1920.

## 2026-09-23 - Homepage prototype v2
- Homepage built from the client copy document, implemented verbatim.
- Full-bleed hero with the practice video (H.264, muted, looping, poster frame, pauses off screen, holds on the poster under reduced motion).
- Full-width dark sticky header with a four column Services mega menu, photo thumbnails on every row.
- Sections: hero, About, service rows, Why Choose Us, Special Offers, CTA, FAQ accordion, enquiry form and map, footer.
- Dentist and FAQPage JSON-LD. No rating or review markup.
- Enquiry form wired to a Vercel serverless function relaying through SMTP2GO.
- Responsive pass across 320px to 1920px.
