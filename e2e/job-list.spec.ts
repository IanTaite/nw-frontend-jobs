import { closedJobCount, jobsJsonPattern, openJobCount } from './jobs.fixture';
import { type JobListPage } from './job-list.page';
import { expect, test } from './fixtures';

const newest = [
  'Vue Frontend Developer',
  'Full-stack TypeScript Developer',
  'Senior Angular Developer',
  'React Engineer',
  'Freelance UI Developer',
  'Frontend Developer',
  'Accessibility Specialist',
];

async function expectJobs(jobList: JobListPage, titles: string[]): Promise<void> {
  await expect(jobList.showing).toHaveText(`Showing ${titles.length} of ${openJobCount} postings`);
  await expect(jobList.cardHeadings).toContainText(titles);
}

async function resetToAll(jobList: JobListPage): Promise<void> {
  await jobList.reset.click();
  await expectJobs(jobList, newest);
}

test.describe('job list', () => {
  test('shows the heading, title, last updated time, and summary counts', async ({
    page,
    jobList,
  }) => {
    await jobList.goto();

    await expect(page).toHaveTitle('Frontend Developer roles – North West England plus remote UK');
    await expect(jobList.heading).toHaveText(
      'Frontend Developer roles – North West England plus remote UK',
    );
    await expect(page.getByRole('banner')).toContainText(
      'Roles based in North West England, plus fully remote roles open to UK residents.',
    );
    await expect(page.getByRole('banner').getByRole('time')).toHaveText(
      '30 Nov 2026, 12:00 (UK time)',
    );

    await expect(jobList.stat('Postings')).toHaveText(String(openJobCount));
    await expect(jobList.stat('New this refresh')).toHaveText('1');
    await expect(jobList.stat('North West')).toHaveText('5');
    await expect(jobList.stat('Remote UK')).toHaveText('2');
    await expect(jobList.stat('Hybrid')).toHaveText('2');
    await expect(jobList.stat('Remote')).toHaveText('3');
    await expect(jobList.stat('Office-only')).toHaveText('1');
    await expect(jobList.stat('Permanent')).toHaveText('3');
    await expect(jobList.stat('Contract')).toHaveText('1');
    await expect(jobList.stat('Direct employer')).toHaveText('3');
    await expect(jobList.stat('Clearance needed')).toHaveText('4');
    await expectJobs(jobList, newest);

    const footer = page.getByRole('contentinfo');
    await expect(footer).toContainText('Sources searched: Reed, Totaljobs, LinkedIn.');
    await expect(footer).toContainText('Could not be searched: Indeed.');
    await expect(footer).toContainText('Fixture data for end-to-end tests.');
  });

  test('shows stack, location, mode, contract, salary, clearance, and AI on each card', async ({
    jobList,
  }) => {
    await jobList.goto();

    const angular = jobList.card('Senior Angular Developer');
    await expect(angular).toContainText('Harbour Digital · Direct employer');
    await expect(jobList.definition(angular, 'Region')).toHaveText('North West');
    await expect(jobList.definition(angular, 'Location')).toHaveText('Manchester');
    await expect(jobList.definition(angular, 'Work mode')).toHaveText(
      'Hybrid (3 days in the office)',
    );
    await expect(jobList.definition(angular, 'Contract')).toHaveText('Permanent');
    await expect(jobList.definition(angular, 'Clearance')).toContainText('SC');
    await expect(jobList.definition(angular, 'Clearance')).toContainText(
      'Must hold SC before start',
    );
    await expect(jobList.definition(angular, 'Salary')).toHaveText('£75,000');
    await expect(jobList.definition(angular, 'Posted')).toHaveText('20 Nov 2026');
    await expect(jobList.definition(angular, 'Stack')).toHaveText('Angular, TypeScript, RxJS');
    await expect(jobList.definition(angular, 'AI usage')).toContainText('AI-first');
    await expect(jobList.definition(angular, 'AI usage')).toContainText('AI usage level 4 of 5');
    await expect(jobList.definition(angular, 'AI usage')).toContainText(
      'AI-first delivery using coding agents',
    );
    await expect(jobList.definition(angular, 'AI usage')).toContainText(
      'posting mentions Claude: Claude Code is used daily',
    );
    await expect(angular).toContainText('Pensions consultancy product team.');

    const remote = jobList.card('Vue Frontend Developer');
    await expect(remote).toContainText('Peak Remote · Hiring platform');
    await expect(jobList.definition(remote, 'Region')).toHaveText('Remote UK');
    await expect(jobList.definition(remote, 'Location')).toHaveText('Remote, UK');
    await expect(jobList.definition(remote, 'Work mode')).toHaveText('Remote (UK residents only)');
    await expect(jobList.definition(remote, 'Contract')).toHaveText('Permanent');
    await expect(jobList.definition(remote, 'Clearance')).toHaveText('None stated');
    await expect(jobList.definition(remote, 'Salary')).toHaveText('£60,000');
    await expect(jobList.definition(remote, 'Stack')).toHaveText('Vue, TypeScript, Vite');
    await expect(jobList.definition(remote, 'AI usage')).toContainText('Agent-led');
    await expect(jobList.definition(remote, 'AI usage')).toContainText('AI usage level 5 of 5');
    await expect(jobList.definition(remote, 'AI usage')).toContainText(
      'Agents do most of the implementation; humans review',
    );
    await expect(jobList.definition(remote, 'AI usage')).not.toContainText('Claude');

    const unstated = jobList.card('Accessibility Specialist');
    await expect(jobList.definition(unstated, 'Work mode')).toHaveText('Not stated');
    await expect(jobList.definition(unstated, 'Salary')).toHaveText('Not stated');
    await expect(jobList.definition(unstated, 'AI usage')).toContainText('AI: not stated');
    await expect(jobList.definition(unstated, 'AI usage')).toContainText('AI usage level 0 of 5');
    await expect(jobList.definition(unstated, 'AI usage')).not.toContainText('Claude');

    const contract = jobList.card('React Engineer');
    await expect(contract).toContainText('Mersey Apps · Recruiter agency');
    await expect(jobList.definition(contract, 'Location')).toHaveText('Liverpool');
    await expect(jobList.definition(contract, 'Work mode')).toHaveText('Office');
    await expect(jobList.definition(contract, 'Contract')).toHaveText('Contract (6 months)');
    await expect(jobList.definition(contract, 'Clearance')).toHaveText('BPSS');
    await expect(jobList.definition(contract, 'Salary')).toHaveText('£550/day');
    await expect(jobList.definition(contract, 'Stack')).toHaveText('React, TypeScript, Next.js');
    await expect(jobList.definition(contract, 'AI usage')).toContainText('AI-assisted');
    await expect(jobList.definition(contract, 'AI usage')).toContainText(
      'Copilot encouraged for day-to-day coding',
    );
  });

  test('marks only roles that are new since the last refresh', async ({ jobList }) => {
    await jobList.goto();

    const angular = jobList.card('Senior Angular Developer');
    await expect(angular.getByRole('heading', { level: 3 })).toContainText('New');
    await expect(angular).toContainText('first seen 20 Nov 2026, 09:00 UK time');

    await expect(
      jobList.card('Vue Frontend Developer').getByRole('heading', { level: 3 }),
    ).not.toContainText('New');
  });

  test('points posting links at the source and opens them in a new tab', async ({ jobList }) => {
    await jobList.goto();

    const link = jobList
      .card('Senior Angular Developer')
      .getByRole('link', { name: /View on Reed posting for Senior Angular Developer/ });
    await expect(link).toHaveAttribute(
      'href',
      'https://www.reed.co.uk/jobs/senior-angular-developer/100',
    );
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toContainText('opens in new tab');

    const remote = jobList
      .card('Vue Frontend Developer')
      .getByRole('link', { name: /View on LinkedIn posting for Vue Frontend Developer/ });
    await expect(remote).toHaveAttribute(
      'href',
      'https://uk.linkedin.com/jobs/view/vue-frontend-developer-300',
    );
    await expect(remote).toHaveAttribute('target', '_blank');
  });

  test('filters by region, work mode, contract, clearance, role, and who posted', async ({
    jobList,
  }) => {
    await jobList.goto();

    await test.step('region', async () => {
      await jobList.region.selectOption({ label: 'North West' });
      await expectJobs(jobList, [
        'Full-stack TypeScript Developer',
        'Senior Angular Developer',
        'React Engineer',
        'Frontend Developer',
        'Accessibility Specialist',
      ]);
      await jobList.region.selectOption({ label: 'Remote UK' });
      await expectJobs(jobList, ['Vue Frontend Developer', 'Freelance UI Developer']);
      await resetToAll(jobList);
    });

    await test.step('work mode', async () => {
      await jobList.mode.selectOption({ label: 'Office' });
      await expectJobs(jobList, ['React Engineer']);
      await jobList.mode.selectOption({ label: 'Not stated' });
      await expectJobs(jobList, ['Accessibility Specialist']);
      await resetToAll(jobList);
    });

    await test.step('contract', async () => {
      await jobList.contract.selectOption({ label: 'Freelance' });
      await expectJobs(jobList, ['Freelance UI Developer']);
      await resetToAll(jobList);
    });

    await test.step('clearance', async () => {
      await jobList.clearance.selectOption({ label: 'SC' });
      await expectJobs(jobList, ['Senior Angular Developer']);
      await jobList.clearance.selectOption({ label: 'Any clearance needed' });
      await expectJobs(jobList, [
        'Full-stack TypeScript Developer',
        'Senior Angular Developer',
        'React Engineer',
        'Frontend Developer',
      ]);
      await resetToAll(jobList);
    });

    await test.step('role type', async () => {
      await jobList.roleType.selectOption({ label: 'Full-stack / mobile' });
      await expectJobs(jobList, ['Full-stack TypeScript Developer']);
      await resetToAll(jobList);
    });

    await test.step('posted by', async () => {
      await jobList.postedBy.selectOption({ label: 'Direct employer' });
      await expectJobs(jobList, [
        'Senior Angular Developer',
        'Freelance UI Developer',
        'Accessibility Specialist',
      ]);
    });
  });

  test('searches title, company, location, and stack, and shows an empty state', async ({
    jobList,
  }) => {
    await jobList.goto();

    await jobList.search.fill('Liverpool');
    await expectJobs(jobList, ['React Engineer']);

    await jobList.search.fill('Peak');
    await expectJobs(jobList, ['Vue Frontend Developer']);

    await jobList.search.fill('Node.js');
    await expectJobs(jobList, ['Full-stack TypeScript Developer']);

    await jobList.search.fill('zzzz-no-such-role');
    await expect(jobList.empty).toBeVisible();
    await expect(jobList.showing).toHaveText(`Showing 0 of ${openJobCount} postings`);
    await expect(jobList.cardHeadings).toHaveCount(0);

    await jobList.search.fill('');
    await expectJobs(jobList, newest);
  });

  test('sorts by discovered date, salary, company, and AI usage', async ({ jobList }) => {
    await jobList.goto();
    await expectJobs(jobList, newest);

    await jobList.sort.selectOption({ label: 'Newest discovered' });
    await expectJobs(jobList, [
      'Full-stack TypeScript Developer',
      'Senior Angular Developer',
      'React Engineer',
      'Freelance UI Developer',
      'Vue Frontend Developer',
      'Accessibility Specialist',
      'Frontend Developer',
    ]);

    await jobList.sort.selectOption({ label: 'Salary (highest)' });
    await expectJobs(jobList, [
      'React Engineer',
      'Freelance UI Developer',
      'Senior Angular Developer',
      'Vue Frontend Developer',
      'Full-stack TypeScript Developer',
      'Frontend Developer',
      'Accessibility Specialist',
    ]);

    await jobList.sort.selectOption({ label: 'Company (A–Z)' });
    await expectJobs(jobList, [
      'Full-stack TypeScript Developer',
      'Accessibility Specialist',
      'Freelance UI Developer',
      'Senior Angular Developer',
      'React Engineer',
      'Vue Frontend Developer',
      'Frontend Developer',
    ]);

    await jobList.sort.selectOption({ label: 'AI usage (highest)' });
    await expectJobs(jobList, [
      'Vue Frontend Developer',
      'Senior Angular Developer',
      'React Engineer',
      'Full-stack TypeScript Developer',
      'Freelance UI Developer',
      'Frontend Developer',
      'Accessibility Specialist',
    ]);

    await jobList.sort.selectOption({ label: 'Newest posted' });
    await expectJobs(jobList, newest);
  });

  test('shows CV match on each card and sorts best first and worst first', async ({
    page,
    jobList,
  }) => {
    await jobList.goto();

    const angular = jobList.card('Senior Angular Developer');
    const angularMatch = jobList.definition(angular, 'CV match');
    await expect(angularMatch).toContainText('88%');
    await expect(angularMatch).toContainText('Angular, TypeScript, and RxJS match closely');
    await expect(angularMatch.locator('span').first()).toHaveAttribute(
      'title',
      'Angular, TypeScript, and RxJS match closely',
    );

    const remote = jobList.card('Vue Frontend Developer');
    await expect(jobList.definition(remote, 'CV match')).toContainText('96%');
    await expect(jobList.definition(remote, 'CV match')).toContainText(
      'Vue and TypeScript product work is a strong fit',
    );

    const poor = jobList.card('Freelance UI Developer');
    await expect(jobList.definition(poor, 'CV match')).toContainText('0%');
    await expect(jobList.definition(poor, 'CV match')).toContainText(
      'Design-systems work is a poor match',
    );
    await expect(jobList.definition(poor, 'CV match')).not.toContainText('Not scored');

    await expect(
      jobList.definition(jobList.card('Accessibility Specialist'), 'CV match'),
    ).toHaveText('Not scored');
    const preston = jobList.postings.getByRole('listitem').filter({
      has: page.getByRole('heading', { level: 3, name: 'Frontend Developer', exact: true }),
    });
    await expect(jobList.definition(preston, 'CV match')).toHaveText('Not scored');

    const bestFirst = [
      'Vue Frontend Developer',
      'Senior Angular Developer',
      'Full-stack TypeScript Developer',
      'React Engineer',
      'Freelance UI Developer',
      'Frontend Developer',
      'Accessibility Specialist',
    ];
    const worstFirst = [
      'Freelance UI Developer',
      'React Engineer',
      'Full-stack TypeScript Developer',
      'Senior Angular Developer',
      'Vue Frontend Developer',
      'Frontend Developer',
      'Accessibility Specialist',
    ];

    await jobList.sort.selectOption({ label: 'Best CV match' });
    await expect(jobList.sort).toHaveValue('cv');
    await expect(page).toHaveURL(/[?&]sort=cv(?:&|$)/);
    await expectJobs(jobList, bestFirst);

    await jobList.sort.selectOption({ label: 'Worst CV match' });
    await expect(jobList.sort).toHaveValue('cv-asc');
    await expect(page).toHaveURL(/[?&]sort=cv-asc(?:&|$)/);
    await expectJobs(jobList, worstFirst);
  });

  test('restores a CV match sort from a shared link', async ({ jobList }) => {
    await jobList.goto('/?sort=cv-asc');

    await expect(jobList.sort).toHaveValue('cv-asc');
    await expectJobs(jobList, [
      'Freelance UI Developer',
      'React Engineer',
      'Full-stack TypeScript Developer',
      'Senior Angular Developer',
      'Vue Frontend Developer',
      'Frontend Developer',
      'Accessibility Specialist',
    ]);
  });

  test('filters to new roles and to a minimum AI level', async ({ jobList }) => {
    await jobList.goto();

    await jobList.newOnly.check();
    await expectJobs(jobList, ['Senior Angular Developer']);
    await expect(jobList.newOnly).toBeChecked();

    await resetToAll(jobList);
    await jobList.ai.selectOption({ label: 'Agent-led' });
    await expectJobs(jobList, ['Vue Frontend Developer']);

    await jobList.ai.selectOption({ label: 'AI-first or more' });
    await expectJobs(jobList, ['Vue Frontend Developer', 'Senior Angular Developer']);

    await jobList.ai.selectOption({ label: 'Stated (any level)' });
    await expectJobs(jobList, [
      'Vue Frontend Developer',
      'Full-stack TypeScript Developer',
      'Senior Angular Developer',
      'React Engineer',
      'Freelance UI Developer',
    ]);

    await resetToAll(jobList);
    await jobList.region.selectOption({ label: 'Remote UK' });
    await jobList.newOnly.check();
    await expect(jobList.empty).toBeVisible();
    await expect(jobList.showing).toHaveText(`Showing 0 of ${openJobCount} postings`);
  });

  test('mirrors filters in the query string and resets them', async ({ page, jobList }) => {
    await jobList.goto();

    await jobList.region.selectOption({ label: 'Remote UK' });
    await expect(page).toHaveURL(/[?&]region=remote-uk(?:&|$)/);
    await jobList.sort.selectOption({ label: 'Salary (highest)' });
    await expect(page).toHaveURL(/[?&]sort=salary(?:&|$)/);
    await jobList.search.fill('Vue');
    await expect(page).toHaveURL(/[?&]q=Vue(?:&|$)/);
    await expectJobs(jobList, ['Vue Frontend Developer']);

    await jobList.newOnly.check();
    await expect(page).toHaveURL(/[?&]new=1(?:&|$)/);
    await expect(jobList.empty).toBeVisible();
    await expect(jobList.showing).toHaveText(`Showing 0 of ${openJobCount} postings`);

    await jobList.reset.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(jobList.search).toHaveValue('');
    await expect(jobList.region).toHaveValue('All');
    await expect(jobList.sort).toHaveValue('newest');
    await expect(jobList.newOnly).not.toBeChecked();
    await expectJobs(jobList, newest);
  });

  test('restores filters from a shared link', async ({ jobList }) => {
    await jobList.goto('/?region=remote-uk&contract=Permanent&ai=5&sort=salary');

    await expect(jobList.region).toHaveValue('remote-uk');
    await expect(jobList.contract).toHaveValue('Permanent');
    await expect(jobList.ai).toHaveValue('5');
    await expect(jobList.sort).toHaveValue('salary');
    await expectJobs(jobList, ['Vue Frontend Developer']);
  });

  test('lists recently closed roles separately from open postings', async ({ page, jobList }) => {
    await jobList.goto();

    await expect(jobList.postings).not.toContainText('Closed Angular Role');
    await expect(jobList.postings).not.toContainText('Closed React Role');
    await expect(jobList.closedSection).toContainText(`Recently closed (${closedJobCount})`);
    await jobList.openClosed();

    const closedAngular = page.getByRole('listitem').filter({ hasText: 'Closed Angular Role' });
    const closedReact = page.getByRole('listitem').filter({ hasText: 'Closed React Role' });
    await expect(closedAngular).toContainText('Old Harbour');
    await expect(closedAngular).toContainText('Warrington');
    await expect(closedAngular).toContainText('Closed 15 Nov 2026, 16:30');
    await expect(closedAngular).toContainText('(HTTP 404)');
    const closedLink = closedAngular.getByRole('link', {
      name: /Reed posting for Closed Angular Role \(opens in new tab\)/,
    });
    await expect(closedLink).toHaveAttribute(
      'href',
      'https://www.reed.co.uk/jobs/closed-angular-role/900',
    );
    await expect(closedLink).toHaveAttribute('target', '_blank');

    await expect(closedReact).toContainText('Gone Ltd');
    await expect(closedReact).toContainText('page says "No longer accepting applications"');

    const closedItems = jobList.closedSection.getByRole('listitem');
    await expect(closedItems).toContainText(['Closed Angular Role', 'Closed React Role']);
  });

  test('shows a loading status until postings arrive', async ({ page, jobList }) => {
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(jobsJsonPattern, async (route) => {
      await gate;
      await route.fallback();
    });

    try {
      await page.goto('/');
      await expect(page.getByRole('status')).toContainText('Loading postings…');
    } finally {
      release();
    }

    await expectJobs(jobList, newest);
  });

  test('explains the failure and retries when jobs cannot be loaded', async ({ page, jobList }) => {
    let failed = false;
    await page.route(jobsJsonPattern, async (route) => {
      if (!failed) {
        failed = true;
        await route.fulfill({ status: 500, contentType: 'text/plain', body: 'unavailable' });
        return;
      }
      await route.fallback();
    });

    await page.goto('/');
    const alert = page.getByRole('alert');
    await expect(alert).toContainText('Could not load jobs.json.');
    await alert.getByRole('button', { name: 'Try again' }).click();
    await expectJobs(jobList, newest);
  });

  test.describe('colour theme', () => {
    test.use({ colorScheme: 'light' });

    test('follows the system theme and remembers an explicit choice', async ({ page, jobList }) => {
      await jobList.goto();

      const light = page.getByRole('button', { name: 'Light theme' });
      const system = page.getByRole('button', { name: 'Match system theme' });
      const dark = page.getByRole('button', { name: 'Dark theme' });
      const root = page.locator('html');

      await expect(system).toHaveAttribute('aria-pressed', 'true');
      await expect(root).not.toHaveClass(/\bdark\b/);

      await dark.click();
      await expect(dark).toHaveAttribute('aria-pressed', 'true');
      await expect(root).toHaveClass(/\bdark\b/);
      await expect.poll(() => page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');

      await light.click();
      await expect(light).toHaveAttribute('aria-pressed', 'true');
      await expect(root).not.toHaveClass(/\bdark\b/);
      await expect.poll(() => page.evaluate(() => localStorage.getItem('theme'))).toBe('light');

      await system.click();
      await expect(system).toHaveAttribute('aria-pressed', 'true');
      await expect(root).not.toHaveClass(/\bdark\b/);
      await expect.poll(() => page.evaluate(() => localStorage.getItem('theme'))).toBeNull();
    });
  });
});
