# Wikipedia Web UI Automation (Playwright)

A maintainable end-to-end automation suite for [Wikipedia](https://www.wikipedia.org) using [Playwright](https://playwright.dev), following Page Object Model and best practices.

## Features

- **Search workflow**: Navigate to Wikipedia → Select English → Search → Validate article, TOC, and first paragraph.
- **Navigation workflow**: From an article, use sidebar links (e.g. Contents, Random article) and validate the new page.
- **Table validation**: Open an article with a data table, assert table presence, row count, and that sorting changes row order.

## Prerequisites

- **Node.js** 18+
- **npm** or **yarn**

## Setup

```bash
cd wikipedia-playwright
npm install
npx playwright install
```

`npx playwright install` installs browser binaries. The project runs tests on **Chromium** by default (see `playwright.config.ts`).

## Running Tests

| Command | Description |
|--------|-------------|
| `npm test` | Run all tests (headless, Chromium, parallel) |
| `npm run test:headed` | Run with browser window visible |
| `npm run test:headed:search` | Run navigation workflow tests in headed mode |
| `npm run test:ui` | Open Playwright UI mode |
| `npm run test:debug` | Run in debug mode |
| `npm run report` | Open last HTML report |

### Examples

```bash
# All tests (Chromium)
npm test

# Single spec file
npx playwright test tests/search-workflow.spec.ts
npx playwright test tests/navigation-workflow.spec.ts
npx playwright test tests/table-validation.spec.ts

# With HTML report
npx playwright test --reporter=html
npm run report
```

## Project Structure

```
wikipedia-playwright/
├── playwright.config.ts   # Config: parallel, timeouts, reporters, projects
├── package.json
├── README.md
├── TEST_PLAN.md           # Test plan (1–2 pages)
├── DESIGN_DECISIONS.md    # Design and trade-offs
├── src/
│   ├── pages/             # Page Object Model
│   │   ├── BasePage.ts
│   │   ├── WikipediaHomePage.ts
│   │   ├── WikipediaArticlePage.ts
│   │   └── WikipediaTableArticlePage.ts
│   └── utils/
│       ├── constants.ts   # URLs, selectors, test data
│       └── waitHelpers.ts
└── tests/
    ├── search-workflow.spec.ts
    ├── navigation-workflow.spec.ts
    └── table-validation.spec.ts
```

## Test Plan

See [TEST_PLAN.md](./TEST_PLAN.md) for scope, cases, and coverage.

## Design Decisions

See [DESIGN_DECISIONS.md](./DESIGN_DECISIONS.md) for architecture, selectors, waits, and trade-offs.

## Optional: CI and Artifacts

- **HTML report**: Generated under `playwright-report/` when using `--reporter=html` (default in this project).
- **Screenshots**: Taken on failure via `screenshot: 'only-on-failure'` in config.
- **Videos**: Kept on failure via `video: 'retain-on-failure'`.
- **Browsers**: Only Chromium is configured by default; add Firefox or WebKit in `playwright.config.ts` if needed.
- **CI**: Example for GitHub Actions:

```yaml
- uses: actions/checkout@v4
- uses: actions/setup-node@v4
  with:
    node-version: '20'
    cache: 'npm'
- run: npm ci
- run: npx playwright install --with-deps
- run: npm test
- uses: actions/upload-artifact@v4
  if: failure()
  with:
    name: playwright-report
    path: playwright-report/
```

## License

MIT
