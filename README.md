# Gabrielly Balão — Professional Portfolio

English-language portfolio for Gabrielly de Oliveira Balão, CRM & Marketing Operations: Salesforce Marketing Cloud, lifecycle email and journeys, automation and AI-assisted development. Built to show work that hiring teams can open and try.

Live site: https://gygaty.github.io/

Source repository: https://github.com/gygaty/gygaty.github.io

## Preview

Open `index.html` directly, or serve this folder with a static server:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit http://127.0.0.1:8000. No build, package installation or third-party services are required.

## GitHub Pages

Publish this folder at the root of a GitHub repository. In **Settings → Pages**, select **Deploy from a branch**, **main**, and **/(root)**. The `.nojekyll` file keeps the HTML/CSS/JavaScript site buildless. Relative asset links support both a personal domain and a repository subpath.

GitHub's official instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Visual direction

Permanent dark theme (no switch), entirely sans-serif, and strictly black, white and grey; inverted white blocks mark what matters. The page leads with proof: large figures from the CV, then interactive demos with live miniatures, an approach section, experience with numbers, AI workflow and toolbox. The design uses restrained navigation, generous spacing and clear typography, with Zara, Chanel and Apple as references rather than copied branding.

## Editing

- `index.html`: English copy, case studies, contact information and page metadata.
- `assets/style.css`: Responsive design, reduced-motion support and print layout.
- `assets/Gabrielly_Balao_CV.pdf`: Downloadable CV linked from the header, hero and contact.
- `assets/site.js`: Copy-email feedback and expansion of case details for printing.
- `assets/favicon.svg`: Original typographic favicon.
- `projects/dynamic-email-proof/`: Interactive recreation of a personalised SFMC flash-sale email (fictional brand, passengers and offers).
- `office/`: "Day One", an interactive 3D version of the portfolio: her corner office at sunset, on her first day on the visitor's team, where the binder, projector, flip chart, awards shelf, bar cart, typewriter and phone open each section. Built with three.js (vendored in `assets/vendor/three/`, MIT) and vendored fonts in `assets/fonts/` (Anton, Special Elite, Permanent Marker; licences included). Falls back to a message and the classic site without WebGL.
- `projects/matrix-updater/`: Interactive recreation of the Office Scripts workflow (four standard scripts plus an on-demand one for new categories) that prepares and validates weekly campaign data (fictional data, simplified logic).

No analytics, cookies, forms, tracking pixels, embedded services, external fonts or confidential project assets are included. Public email and phone details were supplied and approved by the portfolio owner.

## Evidence boundaries

Case content comes from the owner's CV and supplied project descriptions. Rebag figures (900K+ monthly sends, +39% BFCM orders and +10% revenue year over year, ~97% deliverability) are as reported in the CV. The Matrix timing (3–4 hours to approximately 10 minutes) is approximate. The 29,325 / 29,325 row figure reflects one reported test. Approximately 52 annual campaigns is an estimate. There is no derived revenue, conversion, annual-hours-saved or guaranteed accuracy claim. The dynamic email proof and the Matrix Updater are recreations with fictional brands and sample data; they reproduce no company template, assets, code or customer data.

## Ownership

Portfolio content and design are prepared for Gabrielly de Oliveira Balão. Company names identify professional experience; no company affiliation, endorsement or ownership of internal company materials is implied.
