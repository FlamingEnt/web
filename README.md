# Flaming Entertainment website

The site at [flamingent.com](https://flamingent.com): our games, support and privacy policy. It's plain HTML and CSS, hosted on Azure Static Web Apps.

BitGolf's App Store listing links to `/support` and `/privacy`, so don't change those addresses.

## Preview and test

You need [Node.js](https://nodejs.org) 22 or later.

```bash
npx @azure/static-web-apps-cli start site
```

This serves the site at http://localhost:4280 with Azure's 404 page and security headers. Restart it after changing `staticwebapp.config.json`.

```bash
node --test tests/*.test.mjs
```

## Find your way around

| Path | What it is |
|---|---|
| `site/` | Everything that gets published |
| `site/index.html` | Home page |
| `site/support/`, `site/privacy/` | Support page and privacy policy |
| `site/404.html` | Page shown for unknown addresses |
| `site/css/site.css` | All styles. Colors and sizes are at the top |
| `site/staticwebapp.config.json` | 404 page and security headers |
| `tests/` | Checks for links, page structure and privacy |

Every page has its own copy of the header and footer. Change them on all four pages, or the tests fail.

## Add a game

1. Put its icon and screenshots in `site/images/<game>/`. To shrink pixel art without losing quality, use `cwebp -lossless -z 9 in.png -o out.webp`.
2. In `site/index.html`, copy BitGolf's `<article class="game">` and edit it. A `.game + .game` style will be needed to space the two apart.
3. In `site/support/index.html`, add a section with the game's common questions.
4. In `site/privacy/index.html`, add a section saying what the game does with people's information. Check it against the game's code, and check that "All our games" is still true.
5. Change the policy's effective date.

## When BitGolf is on the App Store

In `site/index.html`, replace "Coming soon to iPhone and iPad" with a link to its App Store page.

## Publish

Pushing to `main` runs the tests, then publishes `site/` if they pass. See [deploy.yml](.github/workflows/deploy.yml).

It needs a GitHub Actions secret named `AZURE_STATIC_WEB_APPS_API_TOKEN`, which is the deployment token from the Static Web App in the Azure portal. If you reset the token there, update the secret too. Never commit it, because this repo is public.

## Keep it private

The privacy policy says this site has no cookies, analytics or ads. The security headers block scripts and content from other sites. Before loosening them or adding a service, update the policy.

## Credits

[Figtree](https://github.com/erikdkennedy/figtree) by Erik Kennedy, under the [SIL Open Font License](site/fonts/figtree-license.txt).
