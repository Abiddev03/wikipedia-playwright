import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { Selectors, URLs } from '../utils/constants';
import { waitForArticleContent } from '../utils/waitHelpers';


export class WikipediaArticlePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }


  async waitForContent(): Promise<void> {
    await waitForArticleContent(this.page);
  }

  get contentArea(): Locator {
    return this.page.locator(Selectors.ARTICLE.BODY_CONTENT).first();
  }

  async expectArticleLoaded(): Promise<void> {
    await this.waitForContent();
    await this.contentArea.waitFor({ state: 'visible', timeout: 10000 });
  }


  get tableOfContents(): Locator {
    return this.page.locator(Selectors.ARTICLE.TABLE_OF_CONTENTS).first();
  }


  async expectTableOfContentsPresent(): Promise<void> {
    await this.waitForContent();
    await this.tableOfContents.waitFor({ state: 'visible', timeout: 5000 });
  }


  async getFirstParagraphText(): Promise<string> {
    await this.waitForContent();
    const firstP = this.page.locator(Selectors.ARTICLE.FIRST_PARAGRAPH).first();
    await firstP.waitFor({ state: 'visible', timeout: 5000 });
    return firstP.innerText();
  }

  async expectFirstParagraphContainsKeywords(keywords: readonly string[]): Promise<void> {
    const text = await this.getFirstParagraphText();
    const lower = text.toLowerCase();
    const found = keywords.some((k) => lower.includes(k.toLowerCase()));
    if (!found) {
      throw new Error(
        `Expected first paragraph to contain one of [${keywords.join(', ')}]. Got (excerpt): ${text.slice(0, 200)}...`
      );
    }
  }

  async getArticleTitle(): Promise<string> {
    await this.waitForContent();
    const heading = this.page.locator(Selectors.ARTICLE.PAGE_TITLE).first();
    await heading.waitFor({ state: 'attached', timeout: 10000 });
    return heading.innerText();
  }


  async clickSidebarLink(linkText: string): Promise<void> {
    if (linkText === 'Random article') {
      const randomLink = this.page
        .getByRole('link', { name: linkText })
        .first()
        .or(this.page.locator(Selectors.ARTICLE.SIDEBAR_LINK(linkText)).first());
      try {
        await randomLink.waitFor({ state: 'visible', timeout: 3000 });
        await randomLink.click();
        await this.page.waitForLoadState('domcontentloaded');
        return;
      } catch {
        await this.page.goto(URLs.RANDOM_ARTICLE, { waitUntil: 'domcontentloaded' });
        return;
      }
    }

    const roleLink = this.page.getByRole('link', { name: linkText }).first();
    const sidebarTitleLink = this.page.locator(Selectors.ARTICLE.SIDEBAR_LINK(linkText)).first();
    const tocNavFirstLink = this.page
      .locator(Selectors.ARTICLE.TOC_NAV)
      .locator('a')
      .first();

    const link =
      linkText === 'Contents'
        ? roleLink.or(sidebarTitleLink).or(tocNavFirstLink)
        : roleLink.or(sidebarTitleLink);

    await link.waitFor({ state: 'visible', timeout: 10000 });
    await link.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async expectPageTitleNotEmpty(): Promise<void> {
    const title = await this.getArticleTitle();
    if (!title || title.trim() === '') {
      throw new Error('Expected page title (firstHeading) to be non-empty.');
    }
  }
}
