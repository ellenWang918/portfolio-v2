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
  await expect(page.locator('.work-grid .project-card')).toHaveCount(projects.length);
  await expect(page.locator('.work-grid .project-card').first().getByRole('heading')).toHaveText('appa');
  await expect(page.locator('a[href*="customer-data-analysis-commercial"]')).toHaveCount(0);
  await page.getByRole('link', { name: `Read ${projects[0].title}`, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: projects[0].title, exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Next case study' }).click();
  await expect(page.getByRole('heading', { level: 1, name: projects[1].title, exact: true })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: projects[0].title, exact: true })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1, name: projects[1].title, exact: true })).toBeVisible();
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await breadcrumb.getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page).toHaveURL(/#home$/);
  await expect(page.getByRole('heading', { level: 1, name: /I design products that/ })).toBeVisible();
});

test('Home headline rotates and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('./');

  const heading = page.getByRole('heading', { level: 1, name: /I design products that/ });
  const currentPhrase = heading.locator('.hero-roles > .is-current');
  const fourthPhrase = heading.locator('.hero-roles > span').filter({ hasText: 'put people first' });
  await expect(page.locator('#home').getByRole('button', { name: /pause/i })).toHaveCount(0);
  for (const [index, phrase] of ['🧩untangle chaos', '🌿feel natural', '🚀ship fast', '🤝put people first'].entries()) {
    if (index > 0) await page.clock.runFor(3200);
    await expect(currentPhrase).toHaveText(phrase);
    await expect(currentPhrase).toBeVisible();
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(3200);
  await expect(currentPhrase).toHaveText('🧩untangle chaos');
  await expect(currentPhrase).toBeVisible();
  await expect(fourthPhrase).toBeHidden();
});

test('About shows both sections and keeps the photo viewer keyboard accessible', async ({ page }) => {
  await page.goto('./about/');
  await expect(page.getByText(/product designer who still thinks like an engineer/)).toBeVisible();
  await expect(page.getByRole('main', { name: 'About Ellen' })).toBeVisible();
  await expect(page.getByText(/I love travelling and taking photos/)).toBeVisible();
  await expect(page.getByRole('tab')).toHaveCount(0);
  const gallery = page.getByRole('group', { name: /hanging photos/i });
  await expect(gallery.getByRole('button')).toHaveCount(7);
  const firstPhoto = gallery.getByRole('button').first();
  await firstPhoto.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(firstPhoto).toBeFocused();
});

test('PALMS cards and matching results share the frame and support keyboard navigation', async ({ page }) => {
  await page.goto('./work/design-system-palms');
  const approachResults = projects.find(project => project.id === 'design-system-palms')!.approachResults!;
  const cards = page.locator('.result-card');
  const result = page.locator('.approach-coverflow > .approach-coverflow-body > .approach-result p');
  await expect(cards).toHaveCount(7);
  for (let i = 0; i < 7; i++) {
    const card = cards.nth(i);
    const approach = await card.locator('.result-card-front > span[id]').innerText();
    await expect(result).toHaveText(approachResults[i]);
    await expect(card).toHaveAccessibleDescription(`${approach} ${approachResults[i]}`);
    await card.focus();
    await card.press('ArrowRight');
    await expect(cards.nth((i + 1) % 7)).toBeFocused();
  }
  await page.getByRole('button', { name: 'Previous approach step', exact: true }).click();
  await expect(result).toHaveText(approachResults[6]);
  await page.getByRole('button', { name: 'Next approach step', exact: true }).click();
  await expect(result).toHaveText(approachResults[0]);
});

test('the legacy contact URL opens the About footer', async ({ page }) => {
  await page.goto('./#contact');
  await expect(page).toHaveURL(/\/about\/#contact$/);
  const contact = page.getByRole('navigation', { name: 'Social and contact links' });
  await expect(contact.getByRole('link')).toHaveText(['LinkedIn', 'GitHub', 'Email']);
});

test('About opens its own page and stays selected after reload', async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 1300, height: 1300 });
  await page.goto('./');
  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(navigation.getByRole('link')).toHaveText(['Home', 'Work', 'How I work', 'About']);
  const about = navigation.getByRole('link', { name: 'About', exact: true });
  await expect(page.getByText(/product designer who still thinks like an engineer/)).toHaveCount(0);
  await about.click();
  await expect(page).toHaveURL(/\/about\/?$/);
  await expect(page.getByRole('main', { name: 'About Ellen' })).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.mouse.move(0, 0);
  await expect(about).toHaveAttribute('aria-current', 'page');
  await expect.poll(() => navigation.evaluate(nav => {
    const pill = nav.querySelector('.nav-pill')!.getBoundingClientRect();
    const item = nav.querySelector('a[aria-current="page"]')!.getBoundingClientRect();
    return Math.abs((pill.left + pill.width / 2) - (item.left + item.width / 2));
  })).toBeLessThan(2);
  await page.reload();
  await expect(about).toHaveAttribute('aria-current', 'page');
  const work = navigation.getByRole('link', { name: 'Work', exact: true });
  await work.click();
  await page.mouse.move(0, 0);
  await expect(work).toHaveAttribute('aria-current', 'location');
  await about.click();
  await page.mouse.move(0, 0);
  await expect(about).toHaveAttribute('aria-current', 'page');
});
