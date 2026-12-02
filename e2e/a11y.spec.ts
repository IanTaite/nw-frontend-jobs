import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

test.describe('accessibility', () => {
  test('has no automated accessibility violations on the main page', async ({ page, jobList }) => {
    await jobList.goto();
    await jobList.openClosed();

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test('skip link moves keyboard focus to the results', async ({ page, jobList }) => {
    await jobList.goto();

    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to results' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#results$/);
    await expect(jobList.postings).toBeInViewport();
  });
});
