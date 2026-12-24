# Electrical contractor site

Static HTML. The pages are `et/`, `ru/` and `en/index.html`; `/` redirects to `/et/`.

## Run locally
    npm install
    npm run dev        (http://127.0.0.1:4321/et/)


## Domain and search (do once the domain is connected in Vercel)
    npm run domain -- example.ee
Replaces `[DOMAIN]` in the pages, `sitemap.xml`, `robots.txt` and `llms.txt`. Commit and push after.
Then: Google Search Console and Bing Webmaster Tools -> add the domain -> submit `https://example.ee/sitemap.xml`.
Bing also feeds ChatGPT search and Copilot. Create or claim the Google Business Profile with the same name, phone and area.

## Editing (Sanity Studio)
Prices, hours, MTR number, certificate, 24/7 label, three FAQ answers and the work photos are edited at
https://xander-teenus.sanity.studio (`/admin` on the site redirects there). Guide for the owner: https://xander-juhend.vercel.app (source `JUHEND.html`, separate Vercel project).
Sanity project `coyisrz1`, dataset `production` (public, read by `api/content.js`; no keys, no env variables).
A change shows on the site in about a minute. After changing the fields in `studio/sanity.config.js`:

    cd studio && npm install && npm run deploy

## Still open
`[PRICE]` `[HOURS]` `[MTR NR]` `[CERTIFICATE]` `[RESPONSE TIME]` `[CALL-OUT FEE]` `[WARRANTY]` `[PRIVACY POLICY]`
`[FORM ENDPOINT]` `[DOMAIN]` (see "Domain and search"). Find and replace across the project.

Facts filled in on 30.11.2026 from e-Äriregister (17254839) and the company's Hange.ee profile.
The Hange.ee rating (4.9, 24 ratings) in the reviews is dated 01.12.2026: update it from time to time.
Three questions (response time, call-out fee, warranty) stay hidden until they are answered in the Studio.

Reviews: 3 short excerpts of 24 from Hange.ee, read on 01.12.2026. ET is the original wording ((…) = cut), RU and EN are translations.
The quotes on the old site ish.free.nf were not used: their authors are not on Hange.ee and could not be verified.

## Colours
Palette no. 100 "aluminium and steel", picked by the client on 02.12.2026: light by default, dark theme on the switch.
All colours are CSS variables at the top of `assets/css/src.css`.

## Logo
`logo.svg`, `logo-black.svg` and the inline header/footer/hero marks are traced from the client's `xander.jpg`.
Replace them if the client sends the original vector. `og.png` is the 1200x630 share image.

## Photos
`assets/img/work-*.webp` are DRAFTS taken from Hange.ee. The four grid photos carry the Hange.ee mark.
Get the owner's originals and permission, then overwrite the files under the same names before launch.

## CSS
`assets/css/site.css` is compiled and ready. Only after editing `src.css` or adding new Tailwind classes:

    npm i --no-save tailwindcss@4 @tailwindcss/cli@4
    npx @tailwindcss/cli -i assets/css/src.css -o assets/css/site.css --minify
