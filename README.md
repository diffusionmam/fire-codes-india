# Fire Codes of India

A website that holds the fire law of India's 28 States and 8 Union Territories in one place: for each, the law in force, the application of the certificate requirement, the period of validity, the issuing authority, the maximum penalty and the standard referred to, read against statute text. It also covers the national instruments, the enforcement record, a proposed unified fire code and the recommendations. The wording is formal and plain; a Definitions page fixes the meaning of each term.

The site is static. Astro builds plain HTML, CSS and a little JavaScript into `dist/`, and Cloudflare serves those files. It needs no server, no database and no Cloudflare adapter.

- [What the site holds](#what-the-site-holds)
- [Requirements](#requirements)
- [Run it on your computer](#run-it-on-your-computer)
- [Deploy to Cloudflare](#deploy-to-cloudflare)
- [Project layout](#project-layout)
- [Change the content](#change-the-content)
- [Design and accessibility](#design-and-accessibility)
- [Checks run on this build](#checks-run-on-this-build)
- [Status of the material](#status-of-the-material)

## What the site holds

| Address | Page | What it does |
| --- | --- | --- |
| `/` | Front page | A tile map of the 36 jurisdictions that can be classified five ways, one of them a height test with a slider; a panel that shows the particulars of the jurisdiction selected; figures that mark their group on the map; a finder by name; a comparison list of up to three; the statement of findings |
| `/register/` | Register of fire laws | All 36 entries. Search, six filter groups, six sort orders. The address bar keeps the view, so a filtered view can be shared |
| `/register/<name>/` | One entry per jurisdiction (36 pages) | Every particular of the audit row, its sources, the corrections that concern it and its adoption track |
| `/national/` | National law and standards | Whether a national fire code exists, the five national instruments and a timeline |
| `/compare/` | Comparison of State laws | Up to three jurisdictions side by side; charts of height thresholds, periods of validity and maximum fines; the divergence table |
| `/enforcement/` | Enforcement record | Coverage chart, capacity table, deaths chart, action after major fires |
| `/ontology/` | Ontology of fire regulation | Diagram of the binding chain, classes, relations, generations of fire legislation |
| `/unified-code/` | Proposed unified code | IFC 2021 against the Indian instruments; the proposed code, Part by Part; the State adoption template |
| `/recommendations/` | Recommendations | Five routes, ten recommendations in sequence, the adoption track of each jurisdiction |
| `/audit/` | Audit, method and data | Method, verification counts, the 24 corrections, limits of the evidence, data files |
| `/definitions/` | Definitions | The meaning of each term, set out as in the definitions section of an Act |
| `/data/jurisdictions.csv`, `/data/jurisdictions.json`, `/data/corrections.csv` | Data files | Built from the same data as the pages |
| `/downloads/fire-law-statute-audit.xlsx` | Workbook | The statute audit workbook |
| `/sitemap.xml`, `/robots.txt` | For search engines | Built from the site address you set |

Every page carries a reading bar: three text sizes, an easy-read typeface and a dark page. The browser remembers the choice.

## Requirements

- Node.js 22.23.4 or later. Astro 7 does not run on older versions. `.nvmrc` pins Node 22.
- npm, which comes with Node.
- A Cloudflare account, for deployment only. The free plan is enough.

## Run it on your computer

```bash
npm install
npm run dev
```

Open the address the command prints, usually `http://localhost:4321`. The page reloads when you save a file.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves `dist/` locally, as built |
| `npm run preview:cloudflare` | Builds, then serves `dist/` through Cloudflare's local runtime, with the same headers, redirects and 404 page as production |
| `npm run deploy` | Builds, then deploys to Cloudflare Workers |
| `npm run deploy:pages` | Builds, then uploads to a Cloudflare Pages project |
| `npm run data` | Regenerates the data and page text from `source/` (see [Change the content](#change-the-content)) |

## Deploy to Cloudflare

### Before the first deploy

1. Open `src/site.config.mjs` and set `url` to the public address of the site, with no slash at the end. Canonical links, `sitemap.xml` and `robots.txt` use it. The build prints a reminder while the placeholder is still there.
   - On Workers the first address is `https://fire-codes-india.<your-subdomain>.workers.dev`.
   - On Pages it is `https://fire-codes-india.pages.dev`, or the project name you choose.
   - If you plan to use your own domain, set that instead.
2. To use another project name, change `name` in `wrangler.jsonc`. The name becomes part of the `workers.dev` address.

### Option 1: Cloudflare Workers from your computer

This is the route the project is set up for and the one that was tested locally.

```bash
npm install
npx wrangler login     # opens the browser once to connect your Cloudflare account
npm run deploy
```

Wrangler reads `wrangler.jsonc`, uploads `dist/` as static assets and prints the address of the site. Run `npm run deploy` again after every change.

`wrangler.jsonc` has no `main` entry, so no Worker code runs: Cloudflare only serves files. Wrangler may print a notice that recommends Cloudflare's newer `cf` command line tool. The commands in this file use Wrangler, which `npm install` puts in the project.

### Option 2: Cloudflare Workers from a Git repository

Cloudflare builds and deploys on every push.

1. Push this folder to a GitHub or GitLab repository.
2. In the Cloudflare dashboard open **Workers & Pages**, select **Create**, then **Import a repository**, and choose the repository.
3. Set the build settings:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
4. Select **Save and Deploy**.

Cloudflare uses the Wrangler version in `package.json` and the Node version in `.nvmrc`.

### Option 3: Cloudflare Pages

Use this if you prefer Pages to Workers.

From a Git repository: in **Workers & Pages**, create a Pages project from the repository with these settings.

| Setting | Value |
| --- | --- |
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | 22, read from `.nvmrc`; or set the variable `NODE_VERSION` to `22` |

From your computer, without Git:

```bash
npx wrangler login
npx wrangler pages project create fire-codes-india --production-branch main
npm run deploy:pages
```

`wrangler.jsonc` is written for Workers. Pages reports that the file has no `pages_build_output_dir` and carries on without it. Pages reads `public/_headers` and serves `404.html` for missing pages by itself.

### Your own domain

- Workers: open the Worker in the dashboard, then **Settings**, **Domains & Routes**, **Add**, **Custom domain**.
- Pages: open the project, then **Custom domains**, **Set up a custom domain**.

The domain must be on Cloudflare, or you add the DNS record Cloudflare shows you. Then set `url` in `src/site.config.mjs` to the new address and deploy again.

### What Cloudflare serves

- `public/_headers` sets security headers on every response (a content security policy that allows only this site's own files, no framing, no MIME sniffing) and a one-year cache on `/_astro/*`, whose file names change whenever their content changes.
- An address that matches no file gets `404.html` with status 404.
- `/register` redirects to `/register/`.

If you add an outside script, font or embed later, add its host to the `Content-Security-Policy` line in `public/_headers`, or the browser will block it.

## Project layout

```text
fire-codes-india/
├── astro.config.mjs          Astro settings (static output, MDX)
├── wrangler.jsonc            Cloudflare Workers settings: serve ./dist, 404 page
├── package.json              Scripts and dependencies
├── .gitignore                Keeps node_modules, build output and local settings out of Git
├── tsconfig.json             Editor support for Astro files
├── .nvmrc                    Node version for Cloudflare and nvm
├── public/
│   ├── _headers              Response headers for Cloudflare
│   ├── favicon.svg
│   └── downloads/            The workbook offered for download
├── source/                   The two source documents
│   ├── fire-law-statute-audit.xlsx
│   └── briefing.md
├── tools/                    Python scripts that turn source/ into src/data and src/content
│   ├── build_data.py
│   └── build_content.py
└── src/
    ├── site.config.mjs       Site name, tagline, public address, navigation
    ├── data/                 The data behind every page
    │   ├── jurisdictions.json      36 rows: the register
    │   ├── corrections.json        The corrections made by the audit
    │   ├── findings.json           The nine findings on the front page, each with its marginal note
    │   ├── documents.json          Further texts per jurisdiction, and national texts
    │   ├── coverage.json           Rows of the coverage chart
    │   ├── deaths.json             Series of the deaths chart
    │   ├── national-timeline.json  Events on the national page
    │   └── code-structure.json     Parts and chapters of the proposed code
    ├── content/              Page text in MDX (Markdown with components)
    │   └── codes/            Full code texts, one .mdx file each (empty at the start)
    ├── lib/data.mjs          Reads the data, holds the name of each field (LABELS) and the map classifications
    ├── layouts/Layout.astro  Masthead, navigation, reading bar, footer, tooltip
    ├── components/           Explorer (map, panel, finder), charts, diagram, contents rail and so on
    ├── styles/global.css     Colours, type, layout
    └── pages/                One file per address
        ├── index.astro
        ├── register/index.astro
        ├── register/[slug].astro   Builds the 36 entry pages
        ├── national.astro  compare.astro  enforcement.astro  ontology.astro
        ├── unified-code.astro  recommendations.astro  audit.astro  definitions.astro  404.astro
        ├── codes/[slug].astro      Builds a page for each file in src/content/codes/
        └── data/             The CSV and JSON files, sitemap.xml, robots.txt
```

## Change the content

After any change, run `npm run build` to check it, then deploy.

### Site name and address

Edit `src/site.config.mjs`. The name appears in the masthead, the page titles and the footer.

### One row of the register

Edit the row in `src/data/jurisdictions.json`. The map, the height test, the register, the entry page, the charts, the figures on the front page and the audit page, and the CSV and JSON files all read from it.

| Field | Meaning |
| --- | --- |
| `name`, `type`, `slug`, `code`, `short` | Name, `State` or `Union Territory`, the address of the entry page, the two-letter code on the map, the short name used in charts |
| `law`, `trigger`, `validity`, `issuer`, `penalty`, `standard`, `notes` | The text of the audit row |
| `dutySits` | `Act`, `Rules or orders` or `No building certificate` |
| `standardClass` | `Building Code`, `State rules or bye-laws`, `2026 Standards`, `No standard` or `Other or not confirmed` |
| `verification` | `Statute read`, `Partly read` or `Secondary only` |
| `againstBriefing` | `No change`, `Addition` or `Correction` |
| `year`, `generation` | Year the law was made; `1` (1950–1999), `2` (2006–2018), `3` (2021–2026) or `0` (no fire Act). The generation sets the adoption track |
| `heightM`, `heightBasis` | Height threshold in metres and its section, or `null` |
| `validityYears` | `{ "min", "max", "noExpiry", "basis" }`, or `null` where the text states no term |
| `maxFine`, `fineBasis`, `fineVerified` | Maximum fine in rupees, its basis, and whether it was verified against the statute |
| `tile` | `[column, row]` of the square on the map, counted from 0 |
| `source`, `extraSources` | Link to the text read, and further links as `{ "label", "url" }` |

Keep the spelling of the fixed values exactly as above: the filters and the colours match on them.

### Add a text to an entry, or a national text

`src/data/documents.json` lists further texts: an Act, rules, a Bill, a notification. The key is the `slug` of the jurisdiction, or `national` for the national page.

```json
{
  "national": [
    { "title": "Model Fire and Emergency Service Bill, 2019", "kind": "Model Bill", "url": "https://..." }
  ],
  "kerala": [
    { "title": "Kerala Fire Force Act, 1962", "kind": "Act", "url": "/codes/kerala/fire-force-act-1962.pdf" }
  ]
}
```

To hold a file on the site itself, put it under `public/codes/<slug>/` and use the path that starts with `/codes/`. The texts appear under "Texts and sources" on the entry page, and under "Texts" on the national page.

### Add the full text of a fire code

The site has a ready place for code texts, such as a State fire code drafted on the unified pattern.

1. Write the text as `src/content/codes/<slug>.mdx`. `src/content/codes/README.md` shows the format.
2. Build. The page appears at `/codes/<slug>/` with its own contents rail.

If the file name is the slug of a jurisdiction (`kerala.mdx`), its register entry links to the page by itself. For any other text (`unified-code-draft.mdx`), add a link in `src/data/documents.json`. The folder holds no code text yet.

### Names of fields and terms

- The name the site prints for each field ("Period of validity", "Maximum fine" and so on) is in `LABELS` at the top of `src/lib/data.mjs`. Change it once there.
- The definitions are the `terms` list in `src/pages/definitions.astro`. Keep a definition in step with the label it explains.
- The findings on the front page are in `src/data/findings.json`: `note` is the heading in the margin, `text` the finding, `evidence` the page that supports it.

### Page text

The text of each page is in `src/content/*.mdx`. It is Markdown: headings, tables, links and notes written as `[^1]` with `[^1]: ...` at the end of the file. Tags such as `<CoverageChart />` place a chart. The contents rail on each page builds itself from the `##` headings.

### Chart data

- `src/data/coverage.json`: each row has `lo` and `hi` in per cent. Equal values draw a dot; different values draw a bar; a `label` that starts with "Under" draws a hatched bar.
- `src/data/deaths.json`: one object per year.
- `src/data/national-timeline.json`: `date`, `text`, and `anchor`, the heading on the national page that holds the source.
- `src/data/code-structure.json`: Parts and chapters of the proposed code.

### Regenerate from the workbook and the briefing

The data and the page text were produced from the two files in `source/`. To rebuild them after you edit the workbook or the briefing:

```bash
pip install openpyxl
npm run data
```

This runs `tools/build_data.py` and `tools/build_content.py` and copies the workbook to `public/downloads/`. On Windows, replace `python3` with `python` in the `data` script in `package.json`.

Two things to know before you run it:

- It overwrites `jurisdictions.json`, `corrections.json`, `code-structure.json`, `findings.json` and every `.mdx` file in `src/content/`. Hand edits to those files are lost. `documents.json`, `coverage.json`, `deaths.json` and `national-timeline.json` are not touched.
- The workbook holds the text of each row. The values behind the map and the charts (`tile`, `year`, `generation`, `heightM`, `validityYears`, `maxFine`) are in the `EXTRA` table at the top of `tools/build_data.py`. Change them there when a row changes.

If you edit only the JSON and MDX files by hand, you never need the Python scripts.

## Design and accessibility

- Black ink on white paper, with a dark page that inverts it. Colour appears only in data: three hues for categories, one blue ramp for the three generations of law, grey and hatching for "none" and "not confirmed". The three hues were checked as a set for colour-blind separation on both the white and the black page. Every coloured mark also carries a label, so no value depends on colour alone.
- Typefaces are bundled with the site through Fontsource: Source Serif 4 for reading, IBM Plex Sans for labels and tables, Atkinson Hyperlegible for the easy-read setting. The site calls no outside server.
- The site borrows the layout of an Indian Act where it helps the reader: the entry pages, the findings and the definitions set a short note in the left margin beside each provision, and the definitions follow the form “means”.
- Every chart has a table of the same figures on the page or one link away. Tooltips open on hover and on keyboard focus. Wide tables and charts scroll inside the page and say so.
- All controls are buttons, links or form fields with a visible focus ring. Buttons, filter chips and form fields are at least 40 pixels tall. Motion is limited to smooth scrolling, which is off when the system asks for reduced motion.
- The reading bar, the contents rail, the share button and the data downloads follow the pattern of research sites such as curios-stuff.org. The code and the design here were written for this project.

## Checks run on this build

- `npm run build`: 47 pages, no warnings other than the site address reminder.
- A browser test of every interactive part, run against both the plain build and Cloudflare's local runtime (`wrangler dev`): the five map classifications, the height test, the key, the figures that mark the map, tooltips, the selection panel, the finder, the comparison list, reading bar and its memory across pages, register search, filters, sorting, empty state and shared addresses, the compare picker, the corrections filter, the code-structure panels, the contents rail and the share button. All passed, with no console errors under the content security policy.
- A check of every internal link and anchor in `dist/`: 0 broken.
- Under `wrangler dev`: security headers present, `/_astro/*` cached for a year, `/register` redirects to `/register/`, an unknown address returns the 404 page with status 404, the CSV, JSON and XLSX files download.
- `wrangler deploy --dry-run`: the configuration is accepted and 148 files are read from `dist/`.
- The pages were viewed at desktop and phone width; the dark page, the largest text size and the easy-read typeface were viewed on the front page and the register.

Not tested: a real deployment to a Cloudflare account, the Git-connected routes (options 2 and 3), and browsers other than Chrome.

### A note on `npm audit`

`npm audit` lists six advisories (two high, four moderate) in `svgo`, `css-select`, `css-what` and `domutils`. Astro uses these packages while it builds; none of them is part of the files Cloudflare serves. Do not run `npm audit fix --force`: it replaces Astro 7 with Astro 5 and the build fails. Run `npm update` from time to time to pick up fixed versions.

## Status of the material

- The register is an independent research document. It is not an official publication and it is not legal advice. Check each provision against the gazette text before it enters a Bill or a submission.
- 32 of 36 rows were read in full against statute or gazette text and 4 in part. The audit page lists the evidence limits.
- Claude, an AI model made by Anthropic, searched, read and drafted the material. The audit page carries the disclosure.
- The repository has no licence file. Add one before you make the repository public, and decide separately how the text and the data may be reused.
