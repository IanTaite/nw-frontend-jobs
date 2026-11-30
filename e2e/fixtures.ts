import { test as base } from '@playwright/test';
import { JobListPage } from './job-list.page';
import { jobsFixture } from './jobs.fixture';

type AppFixtures = {
  jobList: JobListPage;
};

export const test = base.extend<AppFixtures>({
  jobList: async ({ page }, use) => {
    const jobList = new JobListPage(page);
    await jobList.mockJobs(jobsFixture);
    await use(jobList);
  },
});

export { expect } from '@playwright/test';
