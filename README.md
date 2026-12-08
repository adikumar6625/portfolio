# Aditya Kumar — Engineering Portfolio

A static portfolio for backend engineering, full-stack work, and applied machine learning. It uses locally bundled Three.js exhibits and GSAP motion alongside the editorial pages. The homepage links to engineering case studies for Nexus, Report Card, and Nearest Reel.

## Preview and build

- Open `index.html` directly in a browser. The main content and project pages work without JavaScript.
- For an HTTP preview, run `python -m http.server 8000` from this directory and open `http://localhost:8000`.
- After editing `src/projects.js`, `src/config.js`, or the template, run `node scripts/build.cjs`. The generated HTML is included in the repository. Node is only needed for authoring and validation. To edit the visuals, run `npm ci` and then `npm run visuals` to regenerate the checked-in browser bundles. Use `npm run build` for the full deployable build.
- Run `node scripts/check.cjs` to verify generated page links, asset paths, metadata, and expected case-study links.

## Layout

| File or directory                               | Purpose                                                                                   |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `src/projects.js`                                   | Project copy, metrics, technologies, screenshot metadata, and case-study sections         |
| `src/config.js`                                     | Public profile links, optional email and résumé, and the eventual deployment URL          |
| `scripts/build.cjs`                             | Generates the homepage, case studies, and domain-dependent SEO files                      |
| `index.html`, `projects/*/index.html`           | Generated semantic pages                                                                  |
| `src/app.js`, `scripts/theme-init.js`               | Navigation, theme preference, command palette, Nexus request flows, and screenshot viewer |
| `src/style.css`                                     | Responsive layout, design tokens, and light and dark themes                               |
| `images/` | Project imagery and branding                                                              |

## Update content

Copy a project in `src/projects.js`, assign a unique URL-safe ID, and supply its summary, technologies, links, and case-study sections. Add real screenshots under `images/` and give each a descriptive caption. Use the project's documented metrics and clearly label conceptual illustrations. The build links the new case study from the homepage. Adjust the featured grid as the project collection grows.

Edit the homepage biography, experience, and education in `scripts/build.cjs`. Set GitHub, LinkedIn, or other approved public links in `src/config.js`. To replace the résumé, set the local path in `resume` and the reviewed public version in `publicResume` in `src/config.js`, then rebuild. Keep private contact details out of the public copy. Leave unavailable contact options blank. Theme colors, type, spacing, and animation tokens are in `src/style.css`.

## Accessibility and interaction

The core content uses semantic HTML and remains available without JavaScript. The site includes keyboard focus indicators, a skip link, reduced-motion support, and native dialogs with focus restoration. Open the command palette with Ctrl+K or Command+K. Use arrow keys in the palette and screenshot viewer, and Escape to close. Desktop loads 3D near the viewport. Phones start with static illustrations and offer an Enable 3D button on the homepage and Nearest Reel case study. The preference carries across pages. Reduced motion and data-saving settings use static illustrations. The Nexus controls, project details, and skills list remain accessible independently of WebGL.

## Deploy

Build the deployment artifact with `node scripts/build.cjs --stage`, then run `node scripts/check.cjs --stage`. Serve `dist/` locally with `python -m http.server 8000 --directory dist`. The build only includes generated pages, referenced public assets, and the email-only PDF. Publish `dist/` rather than exposing the working directory. The exact local PDF is ignored by Git and excluded from the artifact. If the exact PDF is unavailable in a fresh checkout, the local build uses the public PDF.

- **Production URL:** Set `PORTFOLIO_SITE_URL` in the build environment or set `siteUrl` in `src/config.js` to the final HTTPS base URL. Include the repository path if there is one. The build generates canonical URLs, social image metadata, and a sitemap. If the URL is unavailable, preview builds omit domain-dependent metadata.
- **GitHub Pages:** Upload the contents of `dist/` to a dedicated publishing branch, then select that branch and the root folder in Pages settings. The staged `.nojekyll` file bypasses Jekyll. Branch and plan requirements are described in the [GitHub Pages publishing docs](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
- **Vercel:** Import the repository after authorization. The included `vercel.json` installs locked dependencies, bundles the visual modules, stages and checks the build, and serves `dist/` as the output. Configure `PORTFOLIO_SITE_URL` for the Production environment. See [Vercel project configuration](https://vercel.com/docs/project-configuration).

The portfolio has email links and no contact form or server-side credentials. Review the public résumé and deployment artifact before enabling public access.

## Quality checks

Lighthouse 13.7.0 ran in headless Chrome against a local staging server on 7 December 2026.

| Page and profile     | Performance | Accessibility | Best practices | SEO |    LCP |   CLS |
| -------------------- | ----------: | ------------: | -------------: | --: | -----: | ----: |
| Homepage, mobile     |          99 |           100 |            100 | 100 | 1.28 s | 0.000 |
| Homepage, desktop    |         100 |           100 |            100 | 100 | 0.53 s | 0.011 |
| Nexus, mobile        |          99 |           100 |            100 | 100 | 1.96 s | 0.000 |
| Report Card, mobile  |         100 |           100 |            100 | 100 | 0.91 s | 0.029 |
| Nearest Reel, mobile |         100 |           100 |            100 | 100 | 0.91 s | 0.000 |

Nu HTML Checker passed all four staged pages, and CSS Tree parsed the stylesheet without errors. Chrome passed 40 page/theme/viewport combinations from 320 to 1440 px on a local repository subpath. It also verified keyboard navigation and focus, theme persistence, case-study routing, the architecture explorer, gallery recovery, reduced motion, the email links, the public résumé, and core content with JavaScript disabled. GitHub success, offline, and 403/429 rate-limit cases were simulated. The lowest contrast among checked text and button colors was 6.16:1 in light mode and 7.66:1 in dark mode.

Canonical URLs, social metadata, sitemap, and robots discovery were checked against a test HTTPS base URL. The test URL is omitted from the regular build. Common credential patterns were absent from staged text. In a separate lab run with a 390 px viewport and 4x CPU throttling, the slowest of nine sampled interactions was 72 ms. The report does not establish WCAG conformance or production Core Web Vitals.

## Current limitations

- Nexus’s hosted preview is frontend-only. Run the source project locally for checkout and support.
- Report Card includes a dashboard capture from a local guest session and an evaluation illustration. The hosted frontend and backend health endpoint responded. Hosted predictions were not tested.
- Developer activity starts with a static list. The update button optionally fetches public repository dates, with static links available if GitHub is unreachable.
- LinkedIn and LeetCode block automated requests. Their URLs come from the supplied résumé. The email links open the visitor’s mail application.
