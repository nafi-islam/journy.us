import { defineConfig } from '@playwright/test';

// browser tests for journy. they run against a production build (vite preview)
// in three browsers: your installed google chrome, webkit (safari's engine) and firefox
// webkit and firefox need a one-time download: npx playwright install webkit firefox
// run one browser with: npm run test:e2e -- --project=chrome
export default defineConfig({
	testDir: 'tests/e2e',
	timeout: 30_000,
	expect: { timeout: 10_000 },
	reporter: 'list',
	use: {
		baseURL: 'http://localhost:4173'
	},
	projects: [
		{
			name: 'chrome',
			use: { channel: 'chrome', permissions: ['clipboard-read', 'clipboard-write'] }
		},
		{ name: 'webkit', use: { browserName: 'webkit' } },
		{ name: 'firefox', use: { browserName: 'firefox' } }
	],
	webServer: {
		command: 'npm run build && npm run preview -- --port 4173 --strictPort',
		port: 4173,
		reuseExistingServer: true,
		timeout: 180_000
	}
});
