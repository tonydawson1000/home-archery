import { version } from '$app/env';
import { assets, immutable } from '$app/manifest';
import { self } from '$app/service-worker';

// Where the app lives: '/' in the container, '/home-archery/' on GitHub Pages.
const PAGE = new URL(self.registration.scope).pathname;

/**
 * Keeps a full copy of this version of the app on the phone and always serves that copy, so the
 * app opens at once with no signal or a poor one. A new version downloads in the background and
 * takes over the next time the app is opened.
 */
// Other apps on the same address share the browser's caches, so only ever tidy up our own.
const CACHES = `app${PAGE.slice(0, -1)}-`;
const CACHE = `${CACHES}${version}`;
const FILES: string[] = [PAGE, ...[...immutable, ...assets].map((file) => PAGE + file.path)];

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE)
			.then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(
					keys
						.filter((key) => key.startsWith(CACHES) && key !== CACHE)
						.map((key) => caches.delete(key))
				)
			)
	);
});

self.addEventListener('fetch', (event) => {
	const { request } = event;
	const url = new URL(request.url);
	if (request.method !== 'GET' || url.origin !== self.location.origin) return;

	// Every screen is the same page, which then shows the right one.
	const file = request.mode === 'navigate' ? PAGE : url.pathname;
	if (!FILES.includes(file)) return;

	event.respondWith(
		caches
			.open(CACHE)
			.then((cache) => cache.match(file))
			.then((cached) => cached ?? fetch(request))
	);
});
