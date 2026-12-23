import { expect, test, type Page } from '@playwright/test';

/** Taps the target. (0, 0) is the centre and 1 is the outer edge of the face. */
async function tapTarget(page: Page, x: number, y = 0) {
	const box = (await page.getByTestId('target').boundingBox())!;
	const radius = box.width / 2 / 1.06;
	await page.touchscreen.tap(
		box.x + box.width / 2 + x * radius,
		box.y + box.height / 2 + y * radius
	);
}

async function signIn(page: Page, name: string) {
	await page.goto('/');
	await page.getByRole('button', { name }).click();
}

test('scores an end, moves on to the next and finishes', async ({ page }) => {
	await signIn(page, 'Tony');
	await page.getByRole('link', { name: 'Start a session' }).click();

	for (const x of [0, 0.3, 0.5, 0.7, 0.9]) await tapTarget(page, x);
	await page.getByRole('button', { name: 'Miss' }).click();
	await expect(page.getByTestId('arrows')).toHaveText(/9\s*7\s*5\s*3\s*1\s*M/);
	await expect(page.getByTestId('end-total')).toHaveText('25');

	// A stray tap on a full end does nothing.
	await tapTarget(page, 0);
	await expect(page.getByTestId('session-total')).toHaveText('25');

	await page.getByRole('button', { name: 'Next end' }).click();
	await tapTarget(page, 0);
	await tapTarget(page, 0);
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(page.getByRole('heading', { name: 'End 2' })).toBeVisible();
	await expect(page.getByTestId('end-total')).toHaveText('9');
	await expect(page.getByTestId('session-total')).toHaveText('34');

	await page.getByRole('button', { name: 'Finish session' }).click();
	await page.getByRole('button', { name: 'Finish', exact: true }).click();
	await expect(page.getByTestId('total')).toHaveText('34');
	await page.getByRole('link', { name: 'Home' }).click();
	await expect(page.getByRole('link', { name: /7 arrows\s*34/ })).toBeVisible();
});

test('works in flight mode, including closing and reopening the app', async ({ page, context }) => {
	await signIn(page, 'Becky');
	await page.evaluate(async () => {
		await navigator.serviceWorker.ready;
	});
	await context.setOffline(true);

	const offline = await context.newPage();
	await page.close();
	await offline.goto('/score');
	await tapTarget(offline, 0);
	await tapTarget(offline, 0.3);
	await offline.close();

	const reopened = await context.newPage();
	await reopened.goto('/score');
	await expect(reopened.getByTestId('session-total')).toHaveText('16');
});

test('each archer sees only their own arrows on a shared phone', async ({ page }) => {
	await signIn(page, 'Tony');
	await page.getByRole('link', { name: 'Start a session' }).click();
	await tapTarget(page, 0);
	await page.getByRole('link', { name: 'Home' }).click();
	await page.getByRole('button', { name: 'Switch archer' }).click();

	await page.getByRole('button', { name: 'Becky' }).click();
	await page.getByRole('link', { name: 'Start a session' }).click();
	await expect(page.getByTestId('session-total')).toHaveText('0');
});
