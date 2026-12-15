# CRM and automation portfolio

An interactive portfolio covering Salesforce Marketing Cloud, lifecycle email, AI-assisted automation and independent product development.

## Search visibility

Every HTML page includes a robots meta tag requesting exclusion from search results. Keep HTML crawlable so search engines can read the tag when revisiting existing URLs. The site publishes no sitemap. The robots file restricts crawling of PDFs and images. Direct links remain public and crawlers may ignore these requests.

## Preview

Open `index.html` directly, or serve this folder with a static server:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit http://127.0.0.1:8000. No build, package installation or third-party services are required.

## Launch night

Visit `/launch/` for the interactive 3D résumé. Visitors can browse the portfolio, download the CV or contact the portfolio owner without playing. The optional mission asks them to choose an eligible audience, personalize an email and fix three QA issues. Each completed decision reveals related career evidence; browsing alone never advances the mission.

`/launch/?view=2d` runs the same content and mission without rendering the room. WebGL failures also fall back to 2D. Reduced-motion preferences shorten transitions and skip the launch animation. Progress lasts for the current page session and resets on refresh.

- `launch/index.html`: introduction, résumé panels and contact content.
- `launch/launch.js`: room, navigation, accessibility and launch celebration.
- `launch/mission.js` and `launch/mission.css`: mission interface and responsive layout.
- `launch/mission-model.mjs`: eligibility, personalization and completion rules.

Run the mission rule tests with `node --test launch/mission-model.test.mjs` (Node.js required only for testing). All mission guests, offers and campaign outcomes are fictional; real career figures are labeled separately.

## GitHub Pages

Publish this folder at the root of a GitHub repository. In **Settings → Pages**, select **Deploy from a branch**, **main**, and **/(root)**. The `.nojekyll` file keeps the HTML/CSS/JavaScript site buildless. Relative asset links support both a personal domain and a repository subpath.

GitHub's official instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Visual direction

Permanent dark theme (no switch), entirely sans-serif, and strictly black, white and grey; inverted white blocks mark what matters. The page leads with proof: large figures from the CV, then interactive demos with live miniatures, an approach section, experience with numbers, AI workflow and toolbox. The design uses restrained navigation, generous spacing and clear typography, with Zara, Chanel and Apple as references rather than copied branding.

## Editing

- `index.html`: English copy, case studies, contact information and page metadata.
- `assets/style.css`: Responsive design, reduced-motion support and print layout.
- `assets/*.pdf` contains both CVs. Keep the existing filenames to preserve shared download links.
- `projects/qa-to-launch/`: Interactive QA and release walkthrough.
- `projects/stylen-club/`: Independent product case, public storefront capture and local catalogue exercise. The simplified rules operate only on three fictional records. The demo has no connection to Stylen Club’s Cloudflare D1 catalogue database.
- `assets/site.js`: Copy-email feedback and expansion of case details for printing.
- `assets/favicon.svg`: Original typographic favicon.
- `projects/dynamic-email-proof/`: Interactive recreation of a personalised SFMC flash-sale email (fictional brand, passengers and offers).
- `office/`: "The Pitch", an interactive 3D version of the portfolio: a 1960s Madison Avenue corner office at sunset where the binder, projector, flip chart, awards shelf, bar cart, typewriter and phone open each section. Built with three.js (vendored in `assets/vendor/three/`, MIT) and vendored fonts in `assets/fonts/` (Anton, Special Elite, Permanent Marker; licences included). Falls back to a message and the classic site without WebGL.
- `projects/creative-automation/` contains the fictional Wayline editor. Manual settings and simulated AI prefill use the same local code generator. The preview models the output in JavaScript. No Salesforce, design service, AI or messaging account is connected. Run `node --test projects/creative-automation/model.test.mjs` to check the example rules.
- `projects/matrix-updater/`: Interactive recreation of the Office Scripts workflow (four standard scripts plus an on-demand one for new categories) that prepares and validates weekly campaign data (fictional data, simplified logic).

No analytics, cookies, form submissions, tracking pixels, embedded services, external fonts or confidential project assets are included. Public email and phone details were supplied and approved by the portfolio owner.

## Evidence boundaries

The portfolio owner estimates that the creative updater saves about three hours per campaign, including corrections. She used it on live campaigns and completed final testing during Black Friday and Cyber Monday 2026 after about two months of development. Team rollout is planned for January 2027. The public demo was built independently with fictional artwork and campaign data.

Case content comes from the owner's CV and supplied project descriptions. Rebag figures (900K+ monthly sends, +39% BFCM orders and +10% revenue year over year, ~97% deliverability) are as reported in the CV. Four TypeScript Office Scripts developed with AI assistance reduced weekly Matrix preparation from 3–4 hours to about 10 minutes. In one reported comparison with manually prepared matrices, 29,325 of 29,325 rows matched. The browser timer measures only the fictional demo run. There is no derived revenue, conversion, annual-hours-saved or guaranteed accuracy claim. The dynamic email proof and the Matrix Updater are recreations with fictional brands and sample data; they reproduce no company template, assets, code or customer data.

## Ownership

Portfolio content and design were prepared for the repository owner. Company names identify professional experience; no company affiliation, endorsement or ownership of internal company materials is implied.
