export const URLs = {
  WIKIPEDIA_HOME: 'https://www.wikipedia.org',
  WIKIPEDIA_EN: 'https://en.wikipedia.org',
  RANDOM_ARTICLE: 'https://en.wikipedia.org/wiki/Special:Random',
} as const;

export const Selectors = {
  HOME: {
    ENGLISH_LINK: 'a[href="https://en.wikipedia.org/"]',
    SEARCH_INPUT: '#searchInput',
    SEARCH_BUTTON: 'button.cdx-search-input__end-button',
  },
  ARTICLE: {
    BODY_CONTENT: '#mw-content-text',
    FIRST_PARAGRAPH: '#mw-content-text .mw-parser-output > p',
    TABLE_OF_CONTENTS: '#toc, #vector-toc',
    TOC_NAV: '#mw-panel-toc, #toc',
    TOC_HEADING: '#toc .toctitle, #vector-toc .vector-pinnable-header-label',
    SIDEBAR: '#mw-panel',
    SIDEBAR_OR_TOC: '#mw-panel, #mw-panel-toc',
    SIDEBAR_LINK: (text: string) => `#mw-panel a[title="${text}"]`,
    SIDEBAR_LINK_BY_HREF: (path: string) => `#mw-panel a[href="${path}"]`,
    PAGE_TITLE: '#firstHeading',
  },
  TABLE: {
    INFOBOX_OR_TABLE: '.wikitable, .infobox',
    TABLE_ROWS: 'table.wikitable tbody tr',
    TABLE_SORTABLE_HEADER: 'table.wikitable th.mw-collapsible, table.wikitable th[data-sort-type]',
    SORTABLE_HEADER_LINK: 'table.wikitable th a',
  },
} as const;

export const TestData = {
  SEARCH_TERM: 'Playwright',
  SEARCH_TERM_KEYWORDS: ['Playwright', 'browser', 'automation', 'testing'],
  TABLE_ARTICLE_SEARCH: 'List of countries and dependencies by population',
  SIDEBAR_LINKS: {
    CONTENTS: 'Contents',
    RANDOM_ARTICLE: 'Random article',
  },
} as const;
