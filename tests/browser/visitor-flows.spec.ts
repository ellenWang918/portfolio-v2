import { expect, test, type Locator } from '@playwright/test';
import projects from '../../src/data/projects.json' with { type: 'json' };

async function expectCoverLoaded(cover: Locator) {
  await expect(cover).toBeVisible();
  await expect.poll(() => cover.evaluate(element => {
    const images = element instanceof HTMLImageElement
      ? [element]
      : Array.from(element.querySelectorAll('img'));
    return images.length > 0 && images.every(image => image.complete && image.naturalWidth > 0);
  }), { message: 'Every image in the case-study cover must load' }).toBe(true);
}

test('every published case study supports fresh visits and reloads', async ({ page, request }) => {
  for (const project of projects) {
    const response = await page.goto(`./work/${project.id}`);
    expect(response?.status()).toBe(200);
    const heading = page.getByRole('heading', { level: 1, name: project.title, exact: true });
    await expect(heading).toBeVisible();
    const hero = page.locator('.case-editorial');
    await expectCoverLoaded(hero);
    await page.reload();
    await expect(heading).toBeVisible();
    await expectCoverLoaded(hero);
  }
  expect((await request.get('./work/customer-data-analysis-commercial')).status()).toBe(404);
});

test('Work, next project, Home and browser history remain connected', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('.work-grid .project-card')).toHaveCount(4);
  await expect(page.locator('a[href*="customer-data-analysis-commercial"]')).toHaveCount(0);
  await page.getByRole('link', { name: `Read ${projects[0].title}`, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: projects[0].title, exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Next case study' }).click();
  await expect(page.getByRole('heading', { level: 1, name: projects[1].title, exact: true })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: projects[0].title, exact: true })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1, name: projects[1].title, exact: true })).toBeVisible();
  await page.locator('.case-back').click();
  await expect(page.getByRole('heading', { level: 1, name: /I design products that/ })).toBeVisible();
});

test('Home headline rotates and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('./');

  const heading = page.getByRole('heading', { level: 1, name: /I design products that/ });
  const firstPhrase = heading.getByText('untangle chaos', { exact: true });
  const secondPhrase = heading.getByText('feel natural', { exact: true });
  const thirdPhrase = heading.getByText('ship fast', { exact: true });
  const fourthPhrase = heading.getByText('put people first', { exact: true });
  await expect(page.locator('#home').getByRole('button', { name: /pause/i })).toHaveCount(0);
  await expect(firstPhrase).toBeVisible();
  await page.clock.runFor(3200);
  await expect(secondPhrase).toBeVisible();
  await page.clock.runFor(3200);
  await expect(thirdPhrase).toBeVisible();
  await page.clock.runFor(3200);
  await expect(fourthPhrase).toBeVisible();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(3200);
  await expect(firstPhrase).toBeVisible();
  await expect(fourthPhrase).toBeHidden();
});

test('About tabs support keyboard selection', async ({ page }) => {
  await page.goto('./#about');
  const professional = page.getByRole('tab', { name: 'Professional', exact: true });
  const leisure = page.getByRole('tab', { name: 'Leisure', exact: true });
  await expect(page.getByRole('tab')).toHaveCount(2);
  await expect(professional).toHaveAttribute('aria-selected', 'true');
  await professional.focus();
  await professional.press('ArrowRight');
  await expect(leisure).toBeFocused();
  await expect(leisure).toHaveAttribute('aria-selected', 'true');
  await expect(professional).toHaveAttribute('aria-selected', 'false');
  await expect(page.getByRole('tabpanel')).toContainText('Love nature.');
  await leisure.press('ArrowRight');
  await expect(professional).toBeFocused();
  await expect(professional).toHaveAttribute('aria-selected', 'true');
  await professional.press('End');
  await expect(leisure).toBeFocused();
  await expect(leisure).toHaveAttribute('aria-selected', 'true');
  await leisure.press('Home');
  await expect(professional).toBeFocused();
  await expect(professional).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText('Curious by nature.');
});

test('PALMS cards and matching results share the frame and support keyboard navigation', async ({ page }) => {
  await page.goto('./work/design-system-palms');
  const cards = page.locator('.result-card');
  const result = page.locator('.approach-coverflow > .approach-coverflow-body > .approach-result p');
  await expect(cards).toHaveCount(7);
  for (let i = 0; i < 7; i++) {
    const card = cards.nth(i);
    const approach = await card.locator('.result-card-front > span[id]').innerText();
    await expect(result).toHaveText(projects[0].approachResults![i]);
    await expect(card).toHaveAccessibleDescription(`${approach} ${projects[0].approachResults![i]}`);
    await card.focus();
    await card.press('ArrowRight');
    await expect(cards.nth((i + 1) % 7)).toBeFocused();
  }
  await page.getByRole('button', { name: 'Previous approach step', exact: true }).click();
  await expect(result).toHaveText(projects[0].approachResults![6]);
  await page.getByRole('button', { name: 'Next approach step', exact: true }).click();
  await expect(result).toHaveText(projects[0].approachResults![0]);
});

test('the contact anchor leads to the email link beside GitHub in About', async ({ page }) => {
  await page.goto('./#contact');
  const links = page.getByRole('tabpanel').locator('#contact');
  await expect(links.getByRole('link')).toHaveText(['LinkedIn', 'GitHub', 'Email']);
  await expect(links.getByRole('link', { name: 'Email', exact: true })).toHaveAttribute('href', 'mailto:ellenwang918@gmail.com');
});

test('About keeps the navigation pill at the page end after pointer exit and reload', async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 1300, height: 1300 });
  await page.goto('./');
  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(navigation.getByRole('link')).toHaveText(['Home', 'Work', 'About']);
  const about = navigation.getByRole('link', { name: 'About', exact: true });
  await about.click();
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.mouse.move(0, 0);
  await expect(about).toHaveAttribute('aria-current', 'location');
  await expect.poll(() => navigation.evaluate(nav => {
    const pill = nav.querySelector('.nav-pill')!.getBoundingClientRect();
    const item = nav.querySelector('a[href="#about"]')!.getBoundingClientRect();
    return Math.abs((pill.left + pill.width / 2) - (item.left + item.width / 2));
  })).toBeLessThan(2);
  await page.reload();
  await expect(about).toHaveAttribute('aria-current', 'location');
  const work = navigation.getByRole('link', { name: 'Work', exact: true });
  await work.click();
  await page.mouse.move(0, 0);
  await expect(work).toHaveAttribute('aria-current', 'location');
  await about.click();
  await page.mouse.move(0, 0);
  await expect(about).toHaveAttribute('aria-current', 'location');
});
