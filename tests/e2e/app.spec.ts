import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Has the introduction been answered before the page loads? */
const skipIntroduction = (page: Page) =>
  page.addInitScript(() => {
    localStorage.setItem('frd.v1.told', '{"introduction":true}');
  });

test.beforeEach(async ({ page }, { title }) => {
  if (!title.startsWith('introduction')) await skipIntroduction(page);
});

/** Starts a known round: Passe Passe 1♠ Passe 2♠ Passe 3♠ Passe 4♠ and three passes. */
async function startRound(page: Page, id = 'D-N-101'): Promise<void> {
  await page.goto('./');
  await page.getByRole('button', { name: 'Menü öffnen' }).click();
  await page.getByLabel('Runde mit Kennung neu beginnen').fill(id);
  await page.getByRole('button', { name: 'Beginnen' }).click();
  await expect(page.getByRole('heading', { name: 'Bewerte dein Blatt' })).toBeVisible();
}

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true });
const box = (page: Page) => page.getByRole('region', { name: 'Bietbox' });

async function toFirstCall(page: Page): Promise<void> {
  await button(page, 'Lösung anzeigen').click();
  await button(page, 'Weiter').click();
  await expect(box(page)).toBeVisible();
}

async function toEnd(page: Page): Promise<void> {
  const show = page.locator(
    'frd-bidding-box:not([hidden]) [data-action="show"], .panel [data-action="show"]',
  );
  const next = page.locator('.panel [data-action="continue"]');
  const end = page.locator('.panel').getByRole('button', { name: 'Neues Spiel' });
  for (let step = 0; step < 60; step++) {
    await expect(show.or(next).or(end).first()).toBeVisible();
    if (await end.isVisible()) return;
    await ((await next.isVisible()) ? next : show).click();
  }
  throw new Error('The round does not end');
}

const expectAccessible = async (page: Page) =>
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

test('plays a whole round with right and wrong answers', async ({ page }) => {
  await startRound(page);
  await expectAccessible(page);

  // ♠AKD1086 ♥K3 ♦B63 ♣63: 13 F, 15 FL
  const set = async (name: string, action: 'mehr' | 'weniger', times: number) => {
    const field = page.getByRole('group', { name, exact: true });
    for (let i = 0; i < times; i++) await field.getByRole('button', { name: action }).click();
  };
  await set('Figurenpunkte', 'mehr', 3);
  await set('Punkte mit Längenpunkten', 'mehr', 5);
  await set('Anzahl Piks', 'mehr', 3);
  await set('Anzahl Cœurs', 'weniger', 1);
  await expect(button(page, 'Prüfen')).toBeDisabled();
  await expect(page.getByText('Die vier Farben müssen zusammen 13 Karten ergeben.')).toBeVisible();
  await set('Anzahl Treffs', 'weniger', 1);
  await expect(button(page, 'Prüfen')).toBeDisabled();
  await expect(page.getByText('Wähle noch aus, wie diese Verteilung heißt.')).toBeVisible();
  await page.getByRole('radio', { name: 'Einfärber' }).check();
  await expectAccessible(page);
  await button(page, 'Prüfen').click();
  await expect(page.getByRole('heading', { name: 'Richtig' })).toBeVisible();
  await expect(page.locator('.panel .given.right')).toContainText('Einfärber');
  await button(page, 'Weiter').click();

  // Own call, wrong: the right one is taken over.
  await expect(page.getByText('Du bist dran', { exact: true })).toBeVisible();
  await expect(button(page, 'Kontra')).toBeDisabled();
  await expectAccessible(page);
  await button(page, '1').click();
  await button(page, 'Cœur').click();
  await expect(page.getByRole('heading', { name: 'Nicht ganz' })).toBeVisible();
  await expect(page.locator('.panel')).toContainText('Dein Gebot: 1♥');
  await expect(page.locator('.panel')).toContainText('Richtig: 1♠');
  await expectAccessible(page);
  await button(page, 'Weiter mit 1♠').click();

  // Quiz about the partner's raise.
  await expect(page.getByRole('heading', { name: 'Was zeigt Nord mit 2♠?' })).toBeVisible();
  await expect(page.getByRole('checkbox')).toHaveCount(5);
  await page.getByRole('checkbox', { name: 'Hat mindestens 3 Piks' }).check();
  await expectAccessible(page);
  await button(page, 'OK').click();
  await expect(page.locator('.outcome')).toHaveCount(5);
  await expect(page.locator('.outcome').filter({ hasText: 'Hat mindestens 3 Piks' })).toContainText(
    'Richtig · trifft zu',
  );
  await expectAccessible(page);
  await button(page, 'Weiter').click();

  // Own call, right: lower levels are gone.
  await expect(button(page, '1')).toBeDisabled();
  await button(page, '3').click();
  await button(page, 'Pik').click();
  await expect(page.getByRole('heading', { name: 'Richtig' })).toBeVisible();
  await button(page, 'Weiter').click();

  await toEnd(page);
  await expect(page.getByRole('heading', { name: 'Endkontrakt 4♠' })).toBeVisible();
  await expect(page.locator('.panel')).toContainText('Alleinspieler: Süd (Nord/Süd)');
  await expect(page.locator('.open-hand .card')).toHaveCount(52);
  await expectAccessible(page);

  await button(page, 'Süd: Gebote erklären').click();
  await expect(page.getByRole('heading', { name: 'Süd (du)' })).toBeVisible();
  await expect(page.locator('.explanations li')).toHaveCount(3);
  await expect(page.locator('.explanations')).toContainText('Dein Gebot war 1♥.');
  await expectAccessible(page);
  await button(page, 'Zurück zum Ergebnis').click();
  await page.locator('.panel').getByRole('button', { name: 'Neues Spiel' }).click();
  await expect(page.getByRole('heading', { name: 'Runde 3' })).toBeVisible();
  await expect(page.locator('.seat').filter({ hasText: 'Ost' })).toContainText('Geber');

  await button(page, 'Menü öffnen').click();
  await expect(page.getByRole('row', { name: 'Blatt bewerten 1 1' })).toBeVisible();
  await expectAccessible(page);
});

test('level 2 shows only the latest call, and only for a moment', async ({ page }) => {
  await startRound(page);
  await button(page, 'Stufe 2').click();
  await toFirstCall(page);
  const north = page.locator('.seat').filter({ hasText: 'Nord' });
  const east = page.locator('.seat').filter({ hasText: 'Ost' });
  await expect(east.locator('.call')).toHaveText('Passe');
  await expect(north.locator('.call')).toHaveText('…');
  await expect(east.locator('.call')).toHaveText('…', { timeout: 4000 });
  await button(page, 'Stufe 1').click();
  await expect(north.locator('.call')).toHaveText('Passe');
  await expect(east.locator('.call')).toHaveText('Passe');
});

test('continues the round after a reload', async ({ page }) => {
  await startRound(page);
  await toFirstCall(page);
  await page.reload();
  await expect(box(page)).toBeVisible();
  await expect(page.getByText('13 F · 15 FL · Verteilung 6-3-2-2 (Einfärber)')).toBeVisible();
  await expect(page.locator('.seat').filter({ hasText: 'Nord' })).toContainText('Passe');
});

test('asks again if a stored evaluation lacks the kind of distribution', async ({ page }) => {
  await startRound(page);
  await page.evaluate(() => {
    const round = JSON.parse(localStorage.getItem('frd.v1.round') ?? '') as {
      progress: { phase: object };
    };
    const lengths = { spades: 6, hearts: 2, diamonds: 3, clubs: 2 };
    round.progress.phase = {
      name: 'assess',
      answer: { highCardPoints: 13, lengthPoints: 15, lengths },
    };
    localStorage.setItem('frd.v1.round', JSON.stringify(round));
  });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bewerte dein Blatt' })).toBeVisible();
});

test('starts anew if the stored data cannot be read', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => {
    localStorage.setItem('frd.v1.round', '{broken');
    localStorage.setItem('frd.v1.settings', '7');
  });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bewerte dein Blatt' })).toBeVisible();
});

test('another rule set counts from the next round on', async ({ page }) => {
  await startRound(page);
  await button(page, 'D plus').click();
  await expect(page.getByText('D plus gilt ab der nächsten Runde.')).toBeVisible();
  await toEnd(page);
  await expect(page.locator('.panel')).toContainText('Kennung: D-N-101');
  await page.locator('.panel').getByRole('button', { name: 'Neues Spiel' }).click();
  await expect(page.getByText('D plus gilt ab der nächsten Runde.')).toBeHidden();
});

test('can be played with the keyboard', async ({ page }) => {
  await startRound(page);
  await page.keyboard.press('l');
  await page.keyboard.press('Enter');
  await expect(box(page)).toBeVisible();
  await page.keyboard.press('1');
  await page.keyboard.press('p');
  await expect(page.getByRole('heading', { name: 'Richtig' })).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Was zeigt Nord mit 2♠?' })).toBeVisible();
  await page.keyboard.press('1');
  await expect(page.getByRole('checkbox').first()).toBeChecked();
});

test('a new game can be started at any time', async ({ page }) => {
  await startRound(page);
  await toFirstCall(page);
  await page.getByRole('banner').getByRole('button', { name: 'Neues Spiel' }).click();
  await expect(page.getByRole('heading', { name: 'Bewerte dein Blatt' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Runde 3' })).toBeVisible();
  await expect(page.locator('.call:not(.none)')).toHaveCount(0);
});

test('explains the distribution and the technical terms', async ({ page }) => {
  await startRound(page);
  await button(page, 'Lösung anzeigen').click();
  await expect(page.locator('.panel')).toContainText('6 Piks, 3 Karos, 2 Cœurs, 2 Treffs');
  await button(page, 'Weiter').click();
  await button(page, 'Antwort anzeigen').click();
  await expect(page.locator('.evidence')).toHaveText(
    'Dein Blatt: 15 FL (13 F und 2 Längenpunkte), 6 Piks.',
  );
  const terms = page.locator('.terms');
  await expect(terms.locator('dd').first()).toBeHidden();
  // Enter opens the explanation and must not leave the panel.
  await terms.locator('summary').press('Enter');
  await expect(terms.locator('dd').first()).toBeVisible();
  await expectAccessible(page);
});

test('refuses an unreadable round id', async ({ page }) => {
  await page.goto('./');
  await button(page, 'Menü öffnen').click();
  await page.getByLabel('Runde mit Kennung neu beginnen').fill('quatsch');
  await button(page, 'Beginnen').click();
  await expect(page.getByRole('alert')).toHaveText('Die Kennung hat die Form D-N-12345.');
});

for (const [name, width, height] of [
  ['small phone', 360, 640],
  ['phone on its side', 740, 360],
  ['tablet', 820, 1180],
  ['desktop', 1366, 768],
] as const) {
  test(`fits on a ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await startRound(page);
    const fits = async (locator = page.locator('.panel .buttons')) => {
      // Not 1: rows end between two pixels on some screens.
      await expect(locator).toBeInViewport({ ratio: 0.98 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    };
    await fits();
    await toFirstCall(page);
    await fits(button(page, 'Antwort anzeigen'));
    await expect(page.locator('.fan')).toBeInViewport({ ratio: 1 });
    await toEnd(page);
    await fits();
    await button(page, 'West: Gebote erklären').click();
    await fits();
    await expect(page.locator('.explanations li').first()).toBeInViewport({ ratio: 1 });
  });
}

test('starts offline after the first visit', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Offline mode for service workers is only reliable here');
  await page.goto('./');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bewerte dein Blatt' })).toBeVisible();
  await page.goto('./handbuch.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Benutzerhandbuch');
});

test('introduction: greets once and opens the manual in a new window', async ({ page }) => {
  await page.goto('./');
  const intro = page.getByRole('dialog');
  await expect(intro).toContainText('Benutzerhandbuch in neuem Fenster öffnen?');
  await expectAccessible(page);
  const opened = page.waitForEvent('popup');
  await intro.getByRole('link', { name: 'Ja', exact: true }).click();
  const manual = await opened;
  await expect(manual.getByRole('heading', { level: 1 })).toHaveText('Benutzerhandbuch');
  await expect(intro).toBeHidden();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bewerte dein Blatt' })).toBeVisible();
  await expect(intro).toBeHidden();

  await button(page, 'Menü öffnen').click();
  await button(page, 'Einführung').click();
  await expect(intro).toContainText('Benutzerhandbuch in neuem Fenster öffnen?');
  await button(page, 'Nein').click();
  await expect(intro).toBeHidden();
  expect(page.context().pages()).toHaveLength(2);
});

test('introduction: fits on a small phone; Escape closes it for good', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Reizen üben nach Forum D' })).toBeInViewport();
  await button(page, 'Nein').scrollIntoViewIfNeeded();
  await expect(button(page, 'Nein')).toBeInViewport({ ratio: 0.98 });
  await page.keyboard.press('Escape');
  const stored = () => page.evaluate(() => localStorage.getItem('frd.v1.told'));
  await expect.poll(stored).toContain('true');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bewerte dein Blatt' })).toBeVisible();
  await expect(page.getByRole('dialog')).toBeHidden();
});

for (const width of [360, 1366]) {
  test(`manual is readable at a width of ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 768 });
    await page.goto('./handbuch.html');
    for (const name of ['Einführung in Forum D', 'Wie funktioniert der Reiztrainer']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
    const contentWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
    expect(await contentWidth()).toBe(width);
    // As in a browser that cannot hyphenate German by itself.
    await page.addStyleTag({ content: 'table { hyphens: manual !important; }' });
    expect(await contentWidth()).toBe(width);
    await expectAccessible(page);
  });
}
