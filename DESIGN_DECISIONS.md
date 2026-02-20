# Design Decisions

This document explains the architecture, selector strategy, wait handling, and key trade-offs for the Wikipedia Playwright automation suite.

---

## 1. Architecture

### 1.1 Page Object Model (POM)

- **Decision**: Use the Page Object Model for all page interactions.
- **Rationale**: Keeps tests readable and maintainable; selectors and behavior live in one place. When Wikipedia’s DOM or copy changes, updates are made in page classes and shared utilities, not scattered across specs.
- **Structure**:
  - `BasePage`: Shared navigation and URL/title helpers; all page objects extend it.
  - `WikipediaHomePage`: Portal (wikipedia.org) — language selection and search.
  - `WikipediaArticlePage`: Generic article — content, TOC, first paragraph, sidebar links.
  - `WikipediaTableArticlePage`: Extends article page with table presence, row count, and sort assertions.

### 1.2 Test vs. Page Responsibility

- **Decision**: Specs orchestrate flows and assertions; page objects expose actions and high-level assertions (e.g. “expect table has rows”).
- **Rationale**: Tests stay short and intent-focused; complex DOM logic and waits stay inside page objects and utils, improving reuse and debugging.

### 1.3 Centralized Constants

- **Decision**: URLs, selectors, and test data live in `src/utils/constants.ts` (e.g. `URLs`, `Selectors`, `TestData`).
- **Rationale**: Single place to update when Wikipedia changes links, IDs, or copy. Reduces duplication and keeps page classes focused on behavior.

---

## 2. Selectors

### 2.1 Prefer Role-Based, Fallback to CSS

- **Decision**: Prefer `getByRole('link', { name: '...' })`, `getByPlaceholder('...')`, and `getByRole('button', { name: 'Search' })` where they match user-visible text; use CSS selectors from `constants.ts` as fallbacks (e.g. `#searchInput`, `button.cdx-search-input__end-button`, `#mw-content-text`).
- **Rationale**: Role-based locators align with accessibility and are more resilient to class/ID churn. The CDX search button class is used as fallback for the English Wikipedia search submit.

### 2.2 First Match for Duplicates

- **Decision**: Use `.first()` when multiple elements can match (e.g. portal vs. English wiki search).
- **Rationale**: Wikipedia reuses components (e.g. search box on portal and on en.wikipedia.org); `.first()` gives deterministic behavior without over-specifying.

### 2.3 Article and Table Selectors

- **Decision**: Article content uses `#mw-content-text`, `#firstHeading`; TOC uses `#toc, #vector-toc` and `#mw-panel-toc, #toc` (TOC_NAV) for Vector and legacy skins. Tables use `table.wikitable` and `tbody tr`.
- **Rationale**: Vector skin uses `#vector-toc` and `#mw-panel-toc` for the table of contents; legacy uses `#toc`. Supporting both keeps tests passing across skins. `#firstHeading` is waited on with `state: 'attached'` so Main Page (where it can be hidden) still passes.

### 2.4 Vector Skin and Sidebar

- **Decision**: On Vector, "Contents" is an h2 in the TOC, not a link; we click the first link inside the TOC nav (`#mw-panel-toc`). "Random article" may be absent from the empty `#mw-panel`; we fall back to navigating to `Special:Random` when the link is not visible.
- **Rationale**: Wikipedia’s Vector layout often has an empty main menu and the TOC in a separate nav; these fallbacks keep navigation tests passing without relying on DOM that varies by skin or feature flags.

---

## 3. Waits and Stability

### 3.1 Navigation and Readiness

- **Decision**: Use `domcontentloaded` as the default for `goto`; use `waitForPageReady` (domcontentloaded + load) after language selection and when stability is important.
- **Rationale**: Faster than waiting for full load/networkidle when DOM is enough; explicit “ready” steps avoid flakiness on slow or script-heavy loads.

### 3.2 Reusable Wait Helpers

- **Decision**: `waitHelpers.ts` provides `waitForPageReady`, `waitForArticleContent`, and `waitForNetworkIdle`.
- **Rationale**: Shared wait logic in one place; page objects and tests use the same strategy. `waitForArticleContent` targets `#mw-content-text` so article tests don’t proceed until main content is visible.

### 3.3 Explicit Waits in Page Objects

- **Decision**: Page methods wait for relevant elements (e.g. `waitFor({ state: 'visible', timeout: 10000 })`) before acting or asserting.
- **Rationale**: Playwright’s auto-waiting is used, but critical steps (e.g. after navigation or after click) add explicit visibility waits to reduce flakiness on variable network and JS.

### 3.4 Config Timeouts

- **Decision**: Global test timeout 60s; action timeout 15s; navigation 30s; expect 10s.
- **Rationale**: Enough headroom for slow Wikipedia responses and CI; avoids indefinite hangs.

---

## 4. Test and Run Configuration

### 4.1 Parallel Execution

- **Decision**: `fullyParallel: true`; workers default to Playwright’s default locally, 2 in CI.
- **Rationale**: Faster feedback; tests are independent and don’t share mutable server state.

### 4.2 Retries and CI

- **Decision**: No retries locally; 2 retries in CI. `forbidOnly` in CI to avoid committing `.only`.
- **Rationale**: Retries in CI absorb transient failures (network, load); no retries locally so failures are visible immediately.

### 4.3 Reporters and Artifacts

- **Decision**: HTML reporter to `playwright-report/`; list reporter for console; trace on first retry; screenshot only on failure; video retained on failure.
- **Rationale**: Easy local and CI debugging with reports and traces; screenshots and videos only when needed to limit storage.

### 4.4 Projects (Browsers)

- **Decision**: One project — Chromium (Desktop Chrome). Firefox and WebKit are not in the config by default.
- **Rationale**: Single browser keeps runs fast and CI simple; Firefox and WebKit can be re-enabled in `playwright.config.ts` if cross-browser coverage is needed.

---

## 5. Trade-offs and Scope

| Area | Decision | Rationale |
|------|----------|-----------|
| **Language** | English Wikipedia only | Matches current test data and assertions; other languages would need separate flows and data. |
| **Auth** | No login/edit flows | Keeps suite simple and fast; no credentials or session handling. |
| **Viewport** | Desktop only | No device emulation; mobile could be added as extra projects later. |
| **Table article** | “List of countries and dependencies by population” | Stable list article with a sortable table; used as a single representative for table tests. |
| **Sidebar navigation** | Contents, Random article | Representative sidebar actions; Vector fallbacks (first TOC link, Special:Random) when sidebar links are absent. |
| **Base URL** | wikipedia.org (portal) | Tests start at the main portal and select English to reflect real user flow. |

---

## 6. File and Folder Layout

- **`src/pages/`**: Page objects only; no test code.
- **`src/utils/`**: Constants and wait helpers shared across pages and tests.
- **`tests/`**: Spec files only; they import page objects and constants.
- **Config**: Single `playwright.config.ts` at repo root for test dir, timeouts, projects, and reporters.

This keeps a clear boundary between “how we interact with the app” (pages + utils) and “what we verify” (tests).
