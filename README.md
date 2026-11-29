# John Alwin Pamintuan — Résumé

[![Validate and deploy](https://github.com/alwinpamintuan/resume/actions/workflows/deploy.yml/badge.svg)](https://github.com/alwinpamintuan/resume/actions/workflows/deploy.yml)

A personal résumé covering experience, technical skills, certifications, and education. The Astro site, print view, PDF, and Word downloads use the same validated YAML content. Optional project pages can show work and link it to specific skills.

[Live résumé](https://alwinpamintuan.github.io/resume/) · [Download PDF](https://alwinpamintuan.github.io/resume/downloads/Resume_JohnAlwinPamintuan_DataEngineer.pdf) · [Download Word](https://alwinpamintuan.github.io/resume/downloads/Resume_JohnAlwinPamintuan_DataEngineer.docx) · [Projects hub](https://alwinpamintuan.github.io/)

## Quick start

Use Node.js 24 and npm. The Node version is recorded in [`.nvmrc`](.nvmrc). Run these commands from the résumé checkout.

```sh
npm ci
npm run dev
```

Open the `/resume/` path on the Astro server. The default URL is `http://localhost:4321/resume/`. Use a complete build to preview downloads.

## Edit the résumé

Update [`src/content/resume.yml`](src/content/resume.yml) for career details, credentials, education, projects, section order, and export profiles. Keep claims verifiable and use the separate `honors` field for education honors. Store fictional examples in the [test fixture](tests/fixtures/resume.yml).

After editing content, build the site and review both downloads. The [content and maintenance guide](docs/content-guide.md) has field examples, visibility rules, and export instructions.

## Build and test

Install Playwright Chromium before generating downloads or running browser checks. On Linux, use `npx playwright install --with-deps chromium` if browser system dependencies are missing. [Playwright browser setup](https://playwright.dev/docs/browsers)

```sh
npx playwright install chromium
npm run build
npm test
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Astro development server. |
| `npm run check` | Check Astro and TypeScript, validate YAML, and check screenshot paths. |
| `npm run build` | Run those checks and generate the site, PDF, and Word files in `dist/`. |
| `npm run preview` | Serve the built site, including downloads from a complete build. |
| `npm test` | Run the same functional suite as `npm run test:e2e` against a complete build. |
| `npm run audit` | Run Lighthouse and check the compressed JavaScript budget after a build. |
| `npm run test:integration` | Run the Projects hub's cross-site suite after building both repositories. |

The browser suite checks links, keyboard access, accessibility, responsive layout, themes, the no-JavaScript experience, and PDF and Word content. It generates separate sample and visibility builds. Free port `4322` before testing. Find failure screenshots and traces in `test-results/` and Lighthouse reports in `work/audits/`. See the [verification guide](docs/content-guide.md#validation-and-verification) for the test policy and manual document checks.

## Review both sites locally

The companion [Projects hub repository](https://github.com/alwinpamintuan/alwinpamintuan.github.io) is expected at `../alwinpamintuan.github.io`. Follow its [combined preview instructions](https://github.com/alwinpamintuan/alwinpamintuan.github.io#review-both-sites-locally) to browse both builds on port `4323`. Use separate development servers on different ports for live editing.

After a complete build in each checkout, stop any combined preview and run `npm run test:integration` from this checkout. Set `HUB_DIR` if the hub is elsewhere. `COMPANION_DIST` defaults to this checkout's `dist/` and can point to a different complete résumé build. The suite checks cross-site navigation, downloads, and theme persistence. A missing checkout or build fails the run.

## Project structure

| Path | What to edit there |
| --- | --- |
| [`src/content/resume.yml`](src/content/resume.yml) | Career content and export profiles |
| [`src/lib/`](src/lib/) | YAML schema, document model, and URL helpers |
| [`src/components/`](src/components/) | Site controls, skill evidence, and document markup |
| [`src/pages/`](src/pages/) | Homepage, résumé document, optional project pages, and metadata |
| [`src/styles/global.css`](src/styles/global.css) | Page-specific screen and print styles |
| [`scripts/`](scripts/) | Validation, exports, static servers, and audits |
| [`tests/`](tests/) | CLI, browser, and generated document checks |

## Shared personal site

See the [appearance guide](docs/content-guide.md#appearance) for the navigation, theme, and typography rules shared with the Projects hub. Mirror the following files across both repositories.

- [Design tokens](src/styles/site-tokens.css), [site chrome](src/styles/site-chrome.css), and [page transitions](src/styles/site-transitions.css)
- [Site navigation](src/scripts/site-navigation.ts) and [contact footer](src/components/SiteFooter.astro)

Inter and IBM Plex Mono are self-hosted. The site has no analytics, tracking, or external runtime services. [Font licenses](public/fonts/)

## Deployment

Set **Settings → Pages → Source** to **GitHub Actions**. On pull requests to `main`, pushes to `main`, and manual dispatches, the [deployment workflow](.github/workflows/deploy.yml) builds the triggering résumé revision and the hub's `main`, logs both commit IDs, and runs the résumé suite and shared integration journey.

A successful push to `main` or manual run on `main` deploys only this repository's `dist/`, including the PDF and Word files. The workflow pins actions to commit hashes and grants Pages write access to the deploy job in the `github-pages` environment. Dependabot checks npm and GitHub Actions monthly. [Dependabot configuration](.github/dependabot.yml) · [GitHub Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

The site base is `/resume/`. The document view is `/resume/resume/` and public files are under `/resume/downloads/`. If the site moves, update the Astro origin and the shared base, then verify internal links and metadata. [Astro configuration](astro.config.ts) · [Shared URL helper](src/lib/urls.ts)

## Contributions and reuse

For a bug report, include the affected URL, browser, and steps to reproduce. Use the pull request template to describe the change and record the checks you ran. [Open an issue](https://github.com/alwinpamintuan/resume/issues) · [Pull request template](.github/pull_request_template.md)

No open-source license has been granted for this repository. Replace personal details and credential links before adapting the résumé.
