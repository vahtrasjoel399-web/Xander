# Electrical contractor site

Static HTML. The pages are `et/`, `ru/` and `en/index.html`; `/` redirects to `/et/`.

## Run locally
    npm install
    npm run dev        (http://127.0.0.1:4321/et/, admin at /admin/)

Put `ADMIN_PASSWORD=...` (14+ characters) into `.env.local`. Local data goes to `.data/content.json`.

## Admin page (/admin/)
Prices, opening hours, MTR number, certificate, 24/7 label and three FAQ answers. Empty fields are not shown on the site.
Vercel setup, once:
1. Storage -> Create -> Blob -> access **Private**, connect it to this project (all environments).
2. Settings -> Environment Variables: `ADMIN_PASSWORD`, 14+ characters, type Secret.
3. Redeploy. Recommended: Firewall -> rate limit for `/api/session` (for example 10 requests per 10 minutes per IP).
Changing the password signs everyone out. Nothing secret is stored in the repo.

## Still open
`[PRICE]` `[HOURS]` `[MTR NR]` `[CERTIFICATE]` `[RESPONSE TIME]` `[CALL-OUT FEE]` `[WARRANTY]` `[PRIVACY POLICY]`
`[FORM ENDPOINT]` `[DOMAIN]`. Find and replace across the project.

Facts filled in on 30.11.2026 from e-Äriregister (17254839) and the company's Hange.ee profile.
The Hange.ee rating (4.9, 24 ratings) in the reviews is dated 01.12.2026: update it from time to time.
Three questions (response time, call-out fee, warranty) stay hidden until they are answered in /admin/.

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
