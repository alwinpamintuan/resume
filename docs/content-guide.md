# Résumé content and maintenance guide

Start with the [README](../README.md) to install dependencies and run the site. This guide covers the résumé YAML, generated documents, and checks that matter when you change them.

## Contents

- [Editing content](#editing-content)
- [Adding projects](#adding-projects)
- [Résumé exports](#résumé-exports)
- [Validation and verification](#validation-and-verification)
- [Schema reference](#schema-reference)
- [Appearance](#appearance)
- [GitHub Pages deployment](#github-pages-deployment)
- [Troubleshooting](#troubleshooting)

## Editing content

Edit [`src/content/resume.yml`](../src/content/resume.yml) and run `npm run check` to catch invalid fields and missing screenshot files. The dev server reflects YAML and template changes at `/resume/`. Run `npm run build` after editing to bring the site and downloads up to date together. [Quick start and build commands](../README.md#quick-start)

Use spaces for indentation. Quote dates and numeric-only display strings, such as `year: "2026"`. Use `>-` for longer paragraphs. Text fields are rendered as text, so keep HTML out of them.

Keep the public résumé factual and use only contact details you want to publish. Use the [sample fixture](../tests/fixtures/resume.yml) for fictional examples. `sample: true` shows sample notices and prevents search indexing.

### Profile and links

```yaml
profile:
  name: Your Name
  title: Data Engineer
  summary: A specific introduction to your work.
  email: you@example.com
  location: Your location or working preference
  documentName: your-name-resume
  links:
    - label: GitHub
      url: https://github.com/your-account
```

Start `documentName` with a letter or digit. Use letters, digits, underscores, and hyphens for the rest. Supply the filename stem only. Profile links must use HTTP or HTTPS.

### Section order and visibility

Change labels or reorder the entries in `sections` to update the homepage. Keep the IDs stable. The conventional résumé has its own heading order.

```yaml
sections:
  - { id: experience, label: Experience }
  - { id: selected, label: Selected Work }
  - { id: other, label: More Projects, visible: false }
  - { id: expertise, label: Expertise }
  - { id: education, label: Education }
```

Omitting a section or setting `visible: false` hides it from the homepage. This also hides `experience`, `selected`, `expertise`, `certifications`, and `education` from the documents. An empty section is omitted automatically. For project routes, see [Hide a project](#hide-a-project).

### Employment and promotions

List roles within an employer, newest first. Each role needs a title and start and end dates. Use `YYYY-MM` and write `Present` for an ongoing role. Scope, highlights, and skills are optional.

```yaml
experience:
  - id: employer-one
    company: Example Employer
    location: Remote
    roles:
      - title: Senior Data Engineer
        start: "2026-09"
        end: Present
        scope: Own ingestion reliability and delivery standards.
        highlights:
          - id: ingestion-ownership
            text: An accurate, specific achievement and its outcome.
            skills: [Python, Airflow]
      - title: Data Engineer
        start: "2023-06"
        end: "2026-08"
        scope: Built production ingestion and transformation workflows.
```

IDs must be unique across employers, achievements, work entries, and legacy impact highlights. Keep them stable because section links and export profiles reference them. Update every affected profile when renaming or removing an achievement.

### Certifications

List the most relevant credentials first. For Certifications to follow Technical Skills on the homepage, put its section entry after `expertise`. The print view, PDF, and Word documents use that order automatically.

```yaml
certifications:
  - name: Certification name
    issuer: Issuing organization
    issued: "2026-04"
    expires: "2028-04"
    credentialUrl: https://example.com/credentials/your-credential
```

Only `name` and `issuer` are required. Use `YYYY-MM` for dates. Expiry must be on or after the issue month. Leave out unknown dates, expiry for credentials without an end date, and links you cannot verify. Expired credentials stay visible until you remove them or hide the section.

The site gives credentials their own verification links. In the documents, the name itself links to the credential and the detail line shows any supplied dates. The issuer is omitted from that line when the name already starts with it. Use `includeInDocuments: false` to keep a credential on the site while omitting it from the print view and downloads.

### Education

```yaml
education:
  - institution: Example University
    qualification: BS in Computer Science
    year: "2021"
    honors: Magna cum laude
    highlights:
      - Led the student programming club.
```

Use `honors` for distinctions and `highlights` for verified research, leadership, competitions, or memberships. The site shows honors after the institution and details beneath the degree. The documents put honors alongside the institution and year, with highlights as bullets.

### Link skills to evidence

The Technical Skills section reads `expertise[].tools`. Add `skills` to an experience achievement or list `technologies` on a project to connect that work to a skill. Use the same name in each place. Matching ignores case and surrounding spaces, so aliases such as `Postgres` and `PostgreSQL` need a consistent spelling. Keep evidence visible in its homepage section and tag only tools you used.

A skill with evidence opens a “Used in” panel. Choose another skill to switch panels. Select the active skill again, use Close, or press Escape to dismiss it. Close and Escape return focus to the skill. Achievement links close the panel and focus the matching bullet. Project links open the showcase or external site, or focus the project entry when it has no destination.

Skills without evidence appear as plain text. Without JavaScript, the page offers expandable evidence lists. The PDF and Word files use conventional skill lists. IDs beginning with `skill-proof-` are reserved for evidence panels.

## Adding projects

Add projects to `work` in the [résumé YAML](../src/content/resume.yml). Entries within each category appear in YAML order. Use `placement: selected` for Selected Work or `placement: other` for More Projects.

| Goal | Field |
| --- | --- |
| Publish a showcase under the résumé site | Set `slug` and supply `details`. |
| Link directly to an existing app | Set `destination`. |
| List work without publishing a link | Leave both `slug` and `destination` out. |

### Publish a showcase

This entry creates `/resume/pipeline-inspector/` on the deployed site.

```yaml
- id: pipeline-inspector
  title: Pipeline Inspector
  summary: A concise description of the problem the tool solves.
  placement: other
  type: Independent tool
  year: "2026"
  slug: pipeline-inspector
  technologies: [TypeScript, SQL]
  source: https://github.com/your-account/pipeline-inspector
  demo: https://your-account.github.io/pipeline-inspector-app/
  details:
    problem: Describe the problem.
    contribution: Describe your specific contribution.
    tradeoff: Explain one consequential choice.
    outcome: Describe the result and how you measured it.
    screenshot:
      src: /images/pipeline-inspector.webp
      alt: Describe the important content of this screenshot.
```

A local showcase needs all four detail paragraphs. Choose a unique slug that starts with a lowercase letter and contains only lowercase letters, digits, and hyphens. The schema reserves existing routes and asset names. Use `demo` to link to an app from the showcase and give the app its own path. [Project schema](../src/lib/content.ts)

Place screenshots in [`public/images/`](../public/images/) and reference them as `/images/filename`. Supply meaningful alt text. Images keep their proportions, and a landscape image works well in the layout.

You can add a diagram under the entry's `details`. The component takes exactly three stages, so keep the labels short. For a larger diagram, use an accessible image or update the schema and component together. [Pipeline component](../src/components/Pipeline.astro)

```yaml
pipeline:
  label: From source to trusted data
  nodes: [Source systems, Validated ingestion, Trusted warehouse]
  caption: Explain how the stages relate and what you contributed.
```

Selected Work shows the screenshot on the homepage if supplied and uses the pipeline when a screenshot is absent. The showcase displays both when supplied. More Projects remains a compact list.

### Link to an independent app

Use `destination` for an app owned by a separate repository or service. Use at most one of `slug` and `destination` on each entry.

```yaml
- id: quality-tool
  title: Quality Tool
  summary: Check a dataset against explicit quality expectations.
  placement: other
  type: Browser tool
  year: "2026"
  technologies: [TypeScript]
  destination: https://alwinpamintuan.github.io/quality-tool/
```

### Hide a project

| Goal | What to change |
| --- | --- |
| Hide a category from the homepage | Set `visible: false` for that category in `sections`. Individual showcase URLs remain available. |
| Hide one project and remove its showcase URL | Remove its ID from any export profiles that reference it, then set `visible: false` on its `work` entry. |
| Remove a project permanently | Remove its export references and delete its `work` entry. Check other references before removing an image. |

Run `npm run build` after any of these changes to regenerate the site and downloads.

## Résumé exports

The conventional document view is at `/resume/resume/` on the deployed site. The homepage and document view both support printing. The print view, PDF, and Word exporter use the same document model.

### Choose what goes in the documents

Use `profile.document.title` and `profile.document.summary` to override the document title and summary. Set `summary: false` inside `profile.document` to omit it. Set `includeInDocuments: false` on a profile link or credential to keep it on the site while excluding it from the print view and downloads.

```yaml
exports:
  default: general
  profiles:
    - id: general
      label: Data Engineering
      highlightIds: [ingestion-ownership]
      workIds: []
    - id: platform
      label: Data Platform Engineering
      highlightIds: []
      workIds: []
```

- `highlightIds` selects and orders achievement bullets within each role. Role titles, dates, and scopes remain.
- `workIds` selects and orders document projects. Use IDs of visible entries with `placement: selected`. More Projects and working principles stay on the website.
- The site links to the default profile. It generates `dist/downloads/<documentName>.pdf` and `.docx` for that profile.
- Extra profiles use `<documentName>-<profileId>.pdf` and `.docx`. **Extra downloads are public when deployed**, even when the site does not link to them.

### Generate and review downloads

Use `npm run build` for a fresh site and all export profiles. Install Playwright Chromium first. The exporter runs a temporary local server, reads the built document view, and generates A4 PDFs and DOCX files. The stylesheet controls PDF margins and the export script controls Word page dimensions and margins. [Print styles](../src/styles/global.css) · [Exporter](../scripts/export.ts)

| Command | When to use it |
| --- | --- |
| `npm run build:site` | Build HTML and assets when downloads are unnecessary. |
| `npm run export` | Regenerate all downloads from an existing, matching site build. |
| `npm run export -- --profile=platform` | Regenerate one profile already present in the built site. Replace `platform` with its ID. |
| `npm run export -- --dist-dir=work/fixture-site` | Export from an isolated build. Set `PORTFOLIO_CONTENT_FILE` to the YAML used for that build in the same shell. |

After changing YAML, use a complete build so the HTML and documents use the same content. Open both formats and check page breaks, contact details, text selection, and copy and paste order. Use the file format the employer requests and verify any fields filled by an application form.

## Validation and verification

```sh
npm run build
npm test
npm run audit
```

Use `npm run check` for Astro, TypeScript, YAML, and screenshot validation alone. The complete build runs those checks before generating the site and exports. [Install Chromium and run the site](../README.md#build-and-test)

| Check | What it verifies |
| --- | --- |
| `npm test` or `npm run test:e2e` | CLI validation, generated routes and assets, downloads, PDF and Word contents, PDF print behavior, keyboard access, themes, reflow, and accessibility. |
| `npm run audit` | Lighthouse reports for the homepage and visible showcases, plus a 30 KiB gzip limit on client JavaScript. |
| `npm run test:integration` | Navigation, downloads, and theme persistence across both production builds. |

The test server needs port `4322`. Failure screenshots and traces go to `test-results/`. The suite builds sample and hidden-content variants in `work/fixture-site` and `work/visibility-site`, with their own PDF and Word exports. `PORTFOLIO_CONTENT_FILE` selects the fixture in child processes. The production build uses `src/content/resume.yml` by default.

Lighthouse writes reports to `work/audits/` and checks for scores of at least 95. In sample mode, it allows the expected indexing failure in SEO. These local results describe the tested pages and conditions.

The automated DOCX checks inspect text and credential links. Open Word or LibreOffice to check pagination after an export change. PDF checks cover rendering and text separately. [Document tests](../tests/browser/documents.spec.ts)

To run the integration suite, build both checkouts and follow the [cross-site instructions](../README.md#review-both-sites-locally). Both CI workflows build the triggering revision with the other repository's `main` and log both commit IDs.

### Test policy

Each test should name a concrete production failure it prevents. Use real YAML, builds, CLI subprocesses, browser interactions, and generated documents with independent expected results. The suite excludes unit tests, mocks, fabricated DOM content, cosmetic style assertions, and copy snapshots.

Check theme changes and persistence through behavior, and keep accessibility, keyboard use, readable anchor targets, and reflow as gates. Third-party links are checked for their intended destinations. Their availability is outside CI. Screenshots are captured on failure.

### Before publishing

1. Replace any fictional facts, sample contact details, illustrations, and captions with verified content.
2. Review the project pages, credentials, and both résumé formats.
3. Set `sample: false` for publication, rebuild, and check that the sitemap lists the public pages.
4. Run the relevant checks again, including the cross-site journey when changing shared behavior.

## Schema reference

| Field | Contents |
| --- | --- |
| `sample` | Required boolean for sample notices and indexing. |
| `profile` | Required identity, summary, email, and document filename. Location, links, and document overrides are optional. |
| `sections` | Required ordered list of section IDs and labels, with optional visibility. Valid IDs are `experience`, `selected`, `other`, `expertise`, `certifications`, `principles`, and `education`. |
| `impact` | Legacy list of `id`, `value`, `label`, and `context`. Accepted for compatibility and omitted from the site. Put measurable results in experience highlights. |
| `experience` | Employers, roles, dates, optional scope, and achievement bullets. |
| `work` | Projects, placement, optional links, and showcase details. |
| `expertise` | Skill groups with an `area` and a nonempty `tools` list. |
| `certifications` | Credential names and issuers, with optional dates, a verification URL, and document visibility. |
| `principles` | Working principles with a `title` and `description`. |
| `education` | Institution, qualification, year, and optional honors and highlights. |
| `exports` | Required default profile ID and nonempty profile list. |

Optional collections default to empty lists. [Zod schema and document model](../src/lib/content.ts)

### Add a content field

1. Add the field to the Zod schema. Make it optional if older content should still work.
2. Add a YAML example and update this reference.
3. Update the relevant component. For a document field, update `resumeBlocks` so the print view and Word exporter receive it together.
4. Add a functional regression check if the change can break a concrete production behavior. Run `npm run build` and `npm test`.

`Resume`, `Work`, and `ExportProfile` are inferred with `z.infer`. Use Astro `Props` for component inputs and TypeScript modules for shared logic. Strict checking includes `noUncheckedIndexedAccess`, so handle missing array elements. The package and lockfile record the TypeScript line supported by the Astro checker. [Package configuration](../package.json)

## Appearance

The résumé and Projects hub share self-hosted Inter and IBM Plex Mono, solid paper and charcoal surfaces, and cobalt links and focus rings. Keep common files synchronized and keep page-specific screen styles and conventional document styles in their own place. [Shared files](../README.md#shared-personal-site) · [Résumé styles](../src/styles/global.css)

- **Navigation.** The sticky header links the owner's name to the hub. The résumé adds links to populated sections and uses a native disclosure menu on compact screens. Anchor offsets and active-section tracking account for the header and short sections near the end. The shared footer contains contact links and Back to top.
- **Theme.** The control works with a pointer, Space, or Enter. The `personal-site:theme` choice persists across both sites, including migration from `project-index:theme`. The page follows system changes until a choice is saved. Blocked storage keeps the current page's choice. Without JavaScript, the control is hidden, CSS follows the system theme, and native navigation remains available.
- **Layout.** Screen titles use 36px, or 32px on mobile. Body text is 16px and metadata is at least 13px. Major sections have 24px top and 28px bottom padding. The desktop section label column is 160px wide with a 32px gap. Credential links align within each row.
- **Motion and print.** Reduced motion removes physical feedback and page transitions. Screenshots keep their colors. The document view and both exports use a conventional white layout and their own typography.

## GitHub Pages deployment

Use the Pages source and workflow documented in the [README](../README.md#deployment). Internal paths use `sitePath` and the shared `/resume/` base. Generated files, reports, and caches in `dist/`, `work/`, `test-results/`, `node_modules/`, and `.astro/` stay out of version control. Use `npm ci` for repeatable installs and commit the lockfile with dependency updates. [URL helper](../src/lib/urls.ts)

### Independent app repositories

A separate repository such as `quality-tool` can publish at `https://alwinpamintuan.github.io/quality-tool/`. Give it its own Pages setup and workflow. [Astro deployment guide](https://docs.astro.build/en/guides/deploy/github/)

```ts
import type { AstroUserConfig } from 'astro';

export default {
  site: 'https://alwinpamintuan.github.io',
  base: '/quality-tool',
  output: 'static',
  trailingSlash: 'always',
} satisfies AstroUserConfig;
```

Make links, assets, and routing respect the app's base path. Use `import.meta.env.BASE_URL` where the app constructs internal URLs. If reusing the résumé's `sitePath` helper, update it and the Astro configuration together. Link the app from the résumé with `destination`. To have both a showcase and the app, use different paths, such as `/resume/quality-tool-overview/` and `/quality-tool/`.

Pages serves static assets. Use a separate service for APIs, databases, and server-side authentication. Keep private API keys out of source and static output.

### Custom domains

1. Configure the domain in **Settings → Pages** and follow GitHub's DNS instructions. Project sites may inherit the user site's domain. [GitHub Pages domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)
2. Set the Astro `site` value to the final HTTPS origin and update affected app destinations. If the deployment moves to a different path, update the shared base as well.
3. Rebuild and verify canonical links, the sitemap, downloads, and app URLs. Enable HTTPS when available.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Astro opens the wrong page | Open the printed server URL at `/resume/`. |
| Content validation fails | Start at the YAML path in the error. Check required fields, IDs, dates, and export references. |
| Chromium is missing | Run `npx playwright install chromium` as the account that runs the build. On Linux, add `--with-deps` if system libraries are missing. |
| Downloads are missing in development | Run `npm run build` and then `npm run preview`. |
| The exporter cannot find the document view | Run `npm run build`, or run `npm run build:site` before `npm run export`. Check that the build and YAML match. |
| Screenshot validation fails | Check the file under `public/images/` and the `/images/` path in YAML. |
| Work is missing | Check the entry's visibility and placement, and whether its homepage section is enabled. |
| The browser or combined test server cannot start | Free port `4322` for the résumé suite or `4323` for cross-site testing. Check that the required builds exist. |
| GitHub Pages returns 404 | Check the repository name, Pages source, workflow logs, and deployment status. |
| An independent app's assets return 404 | Check the base path and asset URLs in the app's repository. |
| The site is excluded from indexing | Check `sample`, rebuild if needed, and inspect `robots.txt` and page metadata. |
| A TypeScript upgrade fails | Check the Astro checker's supported TypeScript version and restore a compatible lockfile. |

If Astro cannot write telemetry settings in a restricted local environment, set `$env:ASTRO_TELEMETRY_DISABLED = '1'` in PowerShell or `export ASTRO_TELEMETRY_DISABLED=1` in Bash or Zsh.
