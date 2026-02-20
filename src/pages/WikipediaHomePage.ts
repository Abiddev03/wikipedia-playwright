import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { URLs, Selectors, TestData } from '../utils/constants';
import { waitForPageReady } from '../utils/waitHelpers';

export class WikipediaHomePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await super.goto(URLs.WIKIPEDIA_HOME);
    await waitForPageReady(this.page);
  }

  async selectEnglish(): Promise<void> {
    const englishLink = this.page
      .getByRole('link', { name: 'English' })
      .or(this.page.locator(Selectors.HOME.ENGLISH_LINK))
      .first();
    await englishLink.waitFor({ state: 'visible', timeout: 10000 });
    await englishLink.click();
    await this.page.waitForURL(/en\.wikipedia\.org/, { timeout: 15000 });
    await waitForPageReady(this.page);
  }

  async search(term: string): Promise<void> {
    const searchInput = this.page.getByPlaceholder('Search Wikipedia').or(
      this.page.locator(Selectors.HOME.SEARCH_INPUT)
    ).first();
    await searchInput.waitFor({ state: 'visible', timeout: 10000 });
    await searchInput.fill(term);
    const searchButton = this.page
      .getByRole('button', { name: 'Search' })
      .or(this.page.locator(Selectors.HOME.SEARCH_BUTTON))
      .first();
    await searchButton.click();
    await this.page.waitForURL(/\/wiki\//, { timeout: 15000 });
  }

  async goToEnglishAndSearch(term: string = TestData.SEARCH_TERM): Promise<void> {
    await this.goto();
    await this.selectEnglish();
    await this.search(term);
  }
}
