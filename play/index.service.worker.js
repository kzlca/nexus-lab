importScripts('nexus-build.js');

// This service worker is required to expose an exported Godot project as a
// Progressive Web App. It provides an offline fallback page telling the user
// that they need an Internet connection to run the project if desired.
// Incrementing CACHE_VERSION will kick off the install event and force
// previously cached resources to be updated from the network.
/** @type {string} */
const CACHE_VERSION = 'nexus-lab-shell-' + self.NEXUS_LAB_BUILD_ID;
/** @type {string} */
const CACHE_PREFIX = 'NEXUS LAB-sw-cache-';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
const ASSET_CACHE_PREFIX = 'NEXUS LAB-game-assets-';
const ASSET_CACHE_NAME = ASSET_CACHE_PREFIX + self.NEXUS_LAB_BUILD_ID;
/** @type {string} */
const OFFLINE_URL = 'index.offline.html';
/** @type {boolean} */
const ENSURE_CROSSORIGIN_ISOLATION_HEADERS = true;
// Files that will be cached on load.
/** @type {string[]} */
const CACHED_FILES = ["index.html","index.js","nexus-build.js","index.manifest.json","index.offline.html","index.png","index.192x192.png","index.icon.png","index.apple-touch-icon.png","index.audio.worklet.js","index.audio.position.worklet.js"];
// Files that we might not want the user to preload, and will only be cached on first load.
/** @type {string[]} */
const CACHEABLE_FILES = ["index.wasm","index.pck"];
const FULL_CACHE = CACHED_FILES.concat(CACHEABLE_FILES);

// NEXUS_LAB_PWA_CACHE_V2
self.addEventListener('install', (event) => {
	event.waitUntil(
		caches.open(CACHE_NAME)
			.then(async (cache) => {
			const requests = CACHED_FILES.map((file) => new Request(new URL(file, self.registration.scope), { cache: 'reload' }));
			await cache.addAll(requests);
		})
			.then(() => self.skipWaiting())
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil((async () => {
		const keys = await caches.keys();
		await Promise.all(
			keys
				.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
				.map((key) => caches.delete(key))
		);
		if ('navigationPreload' in self.registration) {
			try { await self.registration.navigationPreload.enable(); } catch (error) {
				console.warn('[NEXUS LAB PWA] Navigation preload unavailable:', error);
			}
		}
		await self.clients.claim();
	})());
});

/**
 * Ensures that the response has the correct COEP/COOP headers
 * @param {Response} response
 * @returns {Response}
 */
function ensureCrossOriginIsolationHeaders(response) {
	if (response.headers.get('Cross-Origin-Embedder-Policy') === 'require-corp'
		&& response.headers.get('Cross-Origin-Opener-Policy') === 'same-origin') {
		return response;
	}

	const crossOriginIsolatedHeaders = new Headers(response.headers);
	crossOriginIsolatedHeaders.set('Cross-Origin-Embedder-Policy', 'require-corp');
	crossOriginIsolatedHeaders.set('Cross-Origin-Opener-Policy', 'same-origin');
	const newResponse = new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers: crossOriginIsolatedHeaders,
	});

	return newResponse;
}

self.addEventListener('fetch', (event) => {
	const request = event.request;
	if (request.method !== 'GET') return;

	const requestUrl = new URL(request.url);
	const scopeUrl = new URL(self.registration.scope);
	const inScope = requestUrl.origin === scopeUrl.origin && requestUrl.pathname.startsWith(scopeUrl.pathname);
	const relativePath = inScope ? requestUrl.pathname.slice(scopeUrl.pathname.length) : '';
	const isNavigate = request.mode === 'navigate';
	const isLargeAsset = inScope && CACHEABLE_FILES.includes(relativePath);
	const isBuildConfig = inScope && relativePath === 'nexus-build.js';
	const isPrecachedAsset = inScope && CACHED_FILES.includes(relativePath);
	const hasRange = request.headers.has('range');

	if (isNavigate) {
		event.respondWith((async () => {
			try {
				const response = await fetch(request, { cache: 'no-cache' });
				return ENSURE_CROSSORIGIN_ISOLATION_HEADERS
					? ensureCrossOriginIsolationHeaders(response) : response;
			} catch (error) {
				console.error('[NEXUS LAB PWA] Navigation failed; showing offline page:', error);
				const cache = await caches.open(CACHE_NAME);
				const cachedApp = await cache.match(new URL('index.html', scopeUrl).href);
				if (cachedApp) {
					return ENSURE_CROSSORIGIN_ISOLATION_HEADERS
						? ensureCrossOriginIsolationHeaders(cachedApp) : cachedApp;
				}
				return (await cache.match(OFFLINE_URL)) || new Response(
					'NEXUS LAB is offline. Reconnect to the Internet and reload this page.',
					{ status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
				);
			}
		})());
		return;
	}

	// NEXUS_LAB_OFFLINE_VERSION_SYNC_V1_1
	// Fetch build metadata network-first so an existing shell cache cannot give the
	// page an old build ID while the imported Service Worker is updating.
	if (isBuildConfig) {
		event.respondWith((async () => {
			const shellCache = await caches.open(CACHE_NAME);
			try {
				const response = await fetch(request, { cache: 'no-cache' });
				if (response.status === 200 && response.type !== 'opaque') {
					try { await shellCache.put(request, response.clone()); }
					catch (error) { console.warn('[NEXUS LAB PWA] Could not refresh cached build metadata:', error); }
					return ENSURE_CROSSORIGIN_ISOLATION_HEADERS
						? ensureCrossOriginIsolationHeaders(response) : response;
				}
				console.warn('[NEXUS LAB PWA] Build metadata request returned HTTP', response.status);
			} catch (error) {
				console.warn('[NEXUS LAB PWA] Network unavailable for build metadata; using the installed shell version:', error);
			}
			const cached = await shellCache.match(request);
			if (cached) {
				return ENSURE_CROSSORIGIN_ISOLATION_HEADERS
					? ensureCrossOriginIsolationHeaders(cached) : cached;
			}
			return new Response('NEXUS LAB build metadata is unavailable. Reconnect and reload.', {
				status: 503,
				headers: { 'Content-Type': 'text/plain; charset=utf-8' },
			});
		})());
		return;
	}

	// NEXUS_LAB_VERSIONED_OFFLINE_ASSETS_V1
	// Large assets are fetched under a build-specific URL. They are only copied into
	// Cache Storage by the page after the user explicitly chooses Install for offline play.
	if (isLargeAsset) {
		event.respondWith((async () => {
			const versionedUrl = new URL(request.url);
			versionedUrl.searchParams.set('nexus-version', self.NEXUS_LAB_BUILD_ID);
			const versionedRequest = new Request(versionedUrl.href, request);
			if (!hasRange) {
				try {
					const assetCache = await caches.open(ASSET_CACHE_NAME);
					const savedAsset = await assetCache.match(versionedRequest);
					if (savedAsset) {
						console.info('[NEXUS LAB PWA] Serving saved offline game asset:', relativePath);
						return ENSURE_CROSSORIGIN_ISOLATION_HEADERS
							? ensureCrossOriginIsolationHeaders(savedAsset) : savedAsset;
					}
				} catch (error) {
					console.warn('[NEXUS LAB PWA] Offline asset lookup failed; trying the versioned network URL:', relativePath, error);
				}
			}
			try {
				const response = await fetch(versionedRequest);
				return ENSURE_CROSSORIGIN_ISOLATION_HEADERS
					? ensureCrossOriginIsolationHeaders(response) : response;
			} catch (error) {
				console.error('[NEXUS LAB PWA] Game asset is not saved for this version and the network is unavailable:', relativePath, error);
				return new Response(
					`NEXUS LAB offline copy is not installed for version ${self.NEXUS_LAB_BUILD_ID}. Reconnect and use Install for offline play.`,
					{ status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
				);
			}
		})());
		return;
	}

	if (isPrecachedAsset) {
		// Attach a lifetime promise synchronously, before any asynchronous fetch.
		// The browser may deliver the response to Godot while this promise keeps
		// the worker alive until Cache Storage has finished writing the full file.
		let finishCacheWrite = () => {};
		let cacheWriteFinished = Promise.resolve();
		if (isLargeAsset) {
			cacheWriteFinished = new Promise((resolve) => { finishCacheWrite = resolve; });
			event.waitUntil(cacheWriteFinished);
		}

		event.respondWith((async () => {
			let cache = null;
			try {
				cache = await caches.open(CACHE_NAME);
			} catch (error) {
				console.warn('[NEXUS LAB PWA] Cache Storage is unavailable; serving this asset directly:', relativePath, error);
				if (isLargeAsset) finishCacheWrite();
				let networkResponse = await fetch(request);
				return ENSURE_CROSSORIGIN_ISOLATION_HEADERS
					? ensureCrossOriginIsolationHeaders(networkResponse) : networkResponse;
			}

			if (!hasRange) {
				try {
					const cached = await cache.match(request);
					if (cached) {
						if (isLargeAsset) finishCacheWrite();
						return ENSURE_CROSSORIGIN_ISOLATION_HEADERS
							? ensureCrossOriginIsolationHeaders(cached) : cached;
					}
				} catch (error) {
					console.warn('[NEXUS LAB PWA] Cache lookup failed; falling back to network:', relativePath, error);
				}
			}

			let response = await fetch(request);
			if (ENSURE_CROSSORIGIN_ISOLATION_HEADERS) {
				response = ensureCrossOriginIsolationHeaders(response);
			}

			// Only complete HTTP 200 GET responses can become full-file cache
			// entries. Never store 206/partial Range responses as index.wasm/pck.
			if (response.status === 200 && response.type !== 'opaque' && !hasRange) {
				try {
					const write = cache.put(request, response.clone());
					if (isLargeAsset) {
						write.then(() => {
							console.info('[NEXUS LAB PWA] Cached complete game asset:', relativePath);
						}).catch((error) => {
							console.error('[NEXUS LAB PWA] Failed to cache game asset:', relativePath, error);
						}).finally(finishCacheWrite);
					} else {
						write.catch((error) => console.warn('[NEXUS LAB PWA] Could not refresh cached file:', relativePath, error));
					}
				} catch (error) {
					console.error('[NEXUS LAB PWA] Cache write could not be started; continuing with the network response:', relativePath, error);
					if (isLargeAsset) finishCacheWrite();
				}
			} else if (isLargeAsset) {
				if (hasRange || response.status === 206) {
					console.warn('[NEXUS LAB PWA] Range/partial response was not cached as a complete asset:', relativePath);
				} else {
					console.warn('[NEXUS LAB PWA] Non-200 response was not cached:', relativePath, response.status);
				}
				finishCacheWrite();
			}
			return response;
		})().catch((error) => {
			if (isLargeAsset) finishCacheWrite();
			throw error;
		}));
		return;
	}

	if (ENSURE_CROSSORIGIN_ISOLATION_HEADERS) {
		event.respondWith(fetch(request).then(ensureCrossOriginIsolationHeaders));
	}
});

self.addEventListener('message', (event) => {
	// No cross origin
	if (event.origin !== self.origin) {
		return;
	}
	const id = event.source.id || '';
	const msg = event.data || '';
	if (msg && msg.type === 'nexus-lab-get-build-id') {
		const replyPort = event.ports && event.ports[0];
		if (replyPort) {
			replyPort.postMessage({ type: 'nexus-lab-build-id', buildId: self.NEXUS_LAB_BUILD_ID });
			replyPort.close();
		}
		return;
	}
	// Ensure it's one of our clients.
	self.clients.get(id).then(function (client) {
		if (!client) {
			return; // Not a valid client.
		}
		if (msg === 'claim') {
			self.skipWaiting().then(() => self.clients.claim());
		} else if (msg === 'clear') {
			caches.delete(CACHE_NAME);
		} else if (msg === 'update') {
			self.skipWaiting().then(() => self.clients.claim()).then(() => self.clients.matchAll()).then((all) => all.forEach((c) => c.navigate(c.url)));
		}
	});
});

