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
| `site/games/` | A page for each game |
| `site/support/`, `site/privacy/` | Support page and privacy policy |
| `site/404.html` | Page shown for unknown addresses |
| `site/css/site.css` | All styles. Colors and sizes are at the top |
| `site/staticwebapp.config.json` | 404 page and security headers |
| `tests/` | Checks for links, page structure and privacy |

Every page has its own copy of the header and footer. Change them on every page, or the tests fail.

## Add a game

1. Put its icon and screenshots in `site/images/<game>/`. To shrink pixel art without losing quality, use `cwebp -lossless -z 9 in.png -o out.webp`.
2. Copy `site/games/bitgolf/` and edit it. Then add the game's icon to `site/index.html`, its link to the Games menu on every page, and its name to `games` in the tests.
3. In `site/support/index.html`, add a section with the game's common questions.
4. In `site/privacy/index.html`, add a section saying what the game does with people's information. Check it against the game's code, and check that "All our games" is still true.
5. Change the policy's effective date.

## When a game is on the App Store

1. On its page in `site/games/`, copy the "Free on the App Store" line and the badge from `site/games/bitgolf/`, with the new game's name and link. Leave the country out of the link, so that Apple opens each visitor's own store.
2. Remove "in development" from that page, including its `description`, and from the game's section in `site/support/index.html`.
3. Leave Apple's badge as it is. Its [guidelines](https://developer.apple.com/app-store/marketing/guidelines/) don't allow changing it.
4. Recheck its support and privacy sections against the released version.

## Publish

Pushing to `main` runs the tests, then publishes `site/` if they pass. See [deploy.yml](.github/workflows/deploy.yml).

It needs a GitHub Actions secret named `AZURE_STATIC_WEB_APPS_API_TOKEN`, which is the deployment token from the Static Web App in the Azure portal. If you reset the token there, update the secret too. Never commit it, because this repo is public.

## Keep it private

Every page loads Google Analytics through Tag Manager container `GTM-5VBWR4TC`, started by `site/js/analytics.js`, which turns its cookies off in the EU, UK, Iceland, Liechtenstein, Norway and Switzerland. The security headers allow only our own scripts and Google's analytics addresses. The privacy policy describes this, so update it before loosening the headers, adding a service, or adding tags to the container.

## Credits

[Figtree](https://github.com/erikdkennedy/figtree) by Erik Kennedy, under the [SIL Open Font License](site/fonts/figtree-license.txt).
