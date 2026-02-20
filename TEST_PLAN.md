# Test Plan: Wikipedia Web UI Automation

## 1. Scope

| Item | Description |
|------|-------------|
| **Application** | Wikipedia (https://www.wikipedia.org) |
| **Type** | UI automation (E2E) |
| **Tool** | Playwright (TypeScript) |
| **Scope** | Search, navigation, and table validation on public pages (no auth) |

## 2. Test Objectives

- Confirm search from the portal (language selection + search) leads to the correct article and content.
- Confirm sidebar navigation (e.g. Contents, Random article) loads a valid Wikipedia page with a non-empty title.
- Confirm table presence, row count, and that sortable columns change row order on a chosen list article.

## 3. Test Cases

### 3.1 Search Workflow

| ID | Scenario | Steps | Expected Result |
|----|----------|--------|------------------|
| SW-1 | Search and article load | 1) Go to wikipedia.org 2) Select English 3) Search "Playwright" | Article page loads; content visible |
| SW-2 | Table of contents | After SW-1 | Table of contents (TOC) is present |
| SW-3 | First paragraph content | After SW-1 | First paragraph contains at least one of: Playwright, browser, automation, testing |
| SW-4 | Article title | After SW-1 | Article title is non-empty and contains "Playwright" |

### 3.2 Navigation Workflow

| ID | Scenario | Steps | Expected Result |
|----|----------|--------|------------------|
| NW-1 | Sidebar: Contents | From Playwright article, use sidebar "Contents" (or first TOC link on Vector) | New page loads; URL is /wiki/...; page title not empty |
| NW-2 | Sidebar: Random article | From Playwright article, use "Random article" (or navigate to Special:Random if link absent) | New page loads; URL is /wiki/...; page title not empty |

### 3.3 Table Validation

| ID | Scenario | Steps | Expected Result |
|----|----------|--------|------------------|
| TV-1 | Table presence | Search "List of countries and dependencies by population", open article | At least one .wikitable exists and is visible |
| TV-2 | Row count | After TV-1 | Table has more than zero data rows (tbody tr) |
| TV-3 | Sorting | After TV-1, click sort on second column (index 1) | Row order changes (before/after order differs) |

## 4. Environment and Data

- **Base URL**: https://www.wikipedia.org (portal), https://en.wikipedia.org (English).
- **Search terms**: "Playwright", "List of countries and dependencies by population".
- **Browsers**: Chromium only by default (see `playwright.config.ts`). Firefox and WebKit can be added as extra projects.
- **Skin**: Tests target the default Vector skin; sidebar behaviour uses fallbacks when "Contents" or "Random article" are not present as links (e.g. first TOC link for Contents, or direct navigation to Special:Random for Random article).

## 5. Pass / Fail Criteria

- **Pass**: All automated tests pass for the configured project(s).
- **Fail**: Any test fails (assertion, timeout, or missing element). Failures produce traces, screenshots, and optional video for debugging.

## 6. Out of Scope

- Non-English wikis (only English flow is automated).
- Login/edit workflows.
- Mobile view or device-specific layouts (desktop only unless extended later).
