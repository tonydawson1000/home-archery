import { defineConfig, devices } from '@playwright/test';

// The same tests cover the app at the root and under a path, as on GitHub Pages.
const baseURL = `http://localhost:4173${process.env.BASE_PATH ?? ''}/`;

/** Runs the real production build on both kinds of phone the app has to work on. */
export default defineConfig({
	testDir: 'tests',
	forbidOnly: !!process.env.CI,
	use: { baseURL },
	webServer: { command: 'npm run build && npm run preview', url: baseURL },
	projects: [
		// Uses the Chrome that is already installed.
		{ name: 'android', use: { ...devices['Pixel 7'], channel: 'chrome' } },
		// Safari's engine. Needs a one-off `npx playwright install webkit`; always runs in CI.
		{ name: 'iphone', use: { ...devices['iPhone 15'] } }
	]
});
