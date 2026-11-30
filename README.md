# Electrical contractor site

Static HTML. The pages are `et/`, `ru/` and `en/index.html`; `/` redirects to `/et/`.

## Run locally
    npx serve .        (paths start with /assets, so open it through a server, not as a file)

## Still open
`[PRICE]` `[HOURS]` `[MTR NR]` `[CERTIFICATE]` `[RESPONSE TIME]` `[CALL-OUT FEE]` `[WARRANTY]` `[PRIVACY POLICY]`
`[FORM ENDPOINT]` `[DOMAIN]` `[OG IMAGE]` `[LOGO]` and the hero `[PHOTO: …]` label. Find and replace across the project.

Facts filled in on 30.11.2026 from e-Äriregister (17254839) and the company's Hange.ee profile.
The Hange.ee rating (4.9, 24 ratings) is dated on the page: update it or remove the row.

## Switches
- Prices: `<html data-prices="show">` -> `hide` removes every price.
- 24/7: each page has two commented "24/7 = YES" labels in the header. Delete the two comment lines around each to show it.
- Warranty row: commented out in the rating plate. Uncomment when there is a real warranty.

## Photos
`assets/img/work-*.webp` are DRAFTS taken from Hange.ee. The four grid photos carry the Hange.ee mark.
Get the owner's originals and permission, then overwrite the files under the same names before launch.

## CSS
`assets/css/site.css` is compiled and ready. Only after editing `src.css` or adding new Tailwind classes:

    npm i --no-save tailwindcss@4 @tailwindcss/cli@4
    npx @tailwindcss/cli -i assets/css/src.css -o assets/css/site.css --minify
