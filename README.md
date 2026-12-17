# Christopher Saia’s portfolio

The portfolio is a single-page Vite site built with HTML, CSS and browser APIs. It uses a locally hosted Geist Variable font. Node 20.19 or later is suitable for this project.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The previous portfolio is preserved in the local `backup/pre-rebuild` branch at `9fee5d735b14d658595f2ecc1455c5ac0fc69d7f`. The rebuild lives on `rebuild/portfolio-v2`. The original checkout and GitHub branch were left in place.

## Editing the portfolio

Edit [`src/content.js`](src/content.js) to update the hero, profile links, featured projects, statistics, experience and research. Statistic values are strings so formatted values such as `7,043` or `18.3%` retain punctuation and suffixes during animation. A gallery screen can use its illustrated preview or point to an image via `image` and `alt`. An imported image from `src/assets` receives a build-time URL. Set a project's gallery layout to `fan` for three stacked phone frames, `carousel` for three switchable phone frames, `devices` for a switchable desktop and phone composition, or `desktop-tablet` for two separately zoomable screenshots.

The portrait comes from the existing portfolio. The Rocket Money case study embeds the publisher-hosted mark and public promotional phone images from the [Rocket Money homepage](https://www.rocketmoney.com/), [subscription management page](https://www.rocketmoney.com/feature/manage-subscriptions), and [spending insights page](https://www.rocketmoney.com/feature/spending-insights). DirectRec’s desktop image is a cropped frame from the ScreenKite recording at 26.5 seconds. Its tablet image was captured from the local DirectRec build at a portrait viewport of 820 × 1100 CSS pixels. The ThreatVision case study uses the supplied bookstore alert screenshot and a shield mark hosted by [ThreatVision](https://www.threatvision.ai/). The playlist and churn previews use local CSS illustrations. Geist is distributed under the [SIL Open Font License](public/fonts/OFL.txt).

## Visual verification

Start the preview in one terminal, then run the capture command in another.

```sh
npx playwright install chromium
npm run capture
```

Set `CHROME_PATH` to use an installed Chrome executable, `PORTFOLIO_URL` to change the preview address, or `PORTFOLIO_CAPTURE_LOCAL_ONLY=1` for rebuild screenshots only. The script writes viewport screenshots, full-page screenshots and geometry for desktop, tablet and mobile under `artifacts/visual/`. The artifacts stay local because the reference captures display third-party content. See [the reference audit](docs/reference-audit.md) for measured values, comparison findings and reproduction limits.
