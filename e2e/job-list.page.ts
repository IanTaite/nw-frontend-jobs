import { expect, type Locator, type Page } from '@playwright/test';
import type { JobsFile } from '../src/app/jobs';
import { jobsJsonPattern } from './jobs.fixture';

/** Actions and locators for the job list. Assertions stay in the specs. */
export class JobListPage {
  constructor(private readonly page: Page) {}

  get heading(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }

  get summary(): Locator {
    return this.page.getByRole('region', { name: 'Summary' });
  }

  get postings(): Locator {
    return this.page.getByRole('region', { name: 'Postings' });
  }

  get cardHeadings(): Locator {
    return this.postings.getByRole('heading', { level: 3 });
  }

  get showing(): Locator {
    return this.page.getByText(/^Showing \d+ of \d+ postings$/);
  }

  get empty(): Locator {
    return this.page.getByText('No postings match these filters.');
  }

  get search(): Locator {
    return this.page.getByRole('searchbox', { name: 'Search' });
  }

  get region(): Locator {
    return this.page.getByLabel('Region');
  }

  get mode(): Locator {
    return this.page.getByLabel('Work mode');
  }

  get contract(): Locator {
    return this.page.getByLabel('Contract');
  }

  get clearance(): Locator {
    return this.page.getByLabel('Security clearance');
  }

  get roleType(): Locator {
    return this.page.getByLabel('Role type');
  }

  get postedBy(): Locator {
    return this.page.getByLabel('Posted by');
  }

  get sort(): Locator {
    return this.page.getByLabel('Sort by');
  }

  get ai(): Locator {
    // The sort options include "AI usage (highest)", so the sort label also contains that text.
    return this.page.getByRole('combobox', { name: 'AI usage', exact: true });
  }

  get newOnly(): Locator {
    return this.page.getByRole('checkbox', { name: /^New only/ });
  }

  get reset(): Locator {
    return this.page.getByRole('button', { name: 'Reset filters' });
  }

  get closedSection(): Locator {
    // The closed list is a disclosure. Its accessible name is empty; the summary text is the content.
    return this.page.getByRole('group').filter({ hasText: /Recently closed \(\d+\)/ });
  }

  async openClosed(): Promise<void> {
    await this.closedSection.locator('summary').click();
  }

  card(title: string): Locator {
    return this.postings.getByRole('listitem').filter({
      has: this.page.getByRole('heading', { level: 3, name: title }),
    });
  }

  /** The description paired with a term in the summary or on a card. */
  definition(scope: Locator, term: string): Locator {
    return scope.locator(`dt:text-is("${term}") + dd`);
  }

  stat(label: string): Locator {
    return this.definition(this.summary, label);
  }

  /** Stub `jobs.json` before navigation. Later routes in a test take priority. */
  async mockJobs(jobs: JobsFile): Promise<void> {
    await this.page.route(jobsJsonPattern, async (route) => {
      if (route.request().method() !== 'GET') {
        await route.fallback();
        return;
      }
      await route.fulfill({ json: jobs });
    });
  }

  /** Opens the app and waits until the stubbed postings have rendered. */
  async goto(path = '/'): Promise<void> {
    await this.page.goto(path);
    await expect(this.showing).toBeVisible();
  }
}
