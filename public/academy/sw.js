const CACHE = 'lce-academy-v15-hubs';
const APP_FILES = [
  '/academy/',
  '/academy/index.html',
  '/academy/manifest.webmanifest',
  '/activities/vocabulary-highlighter.js?v=20260910-hubs-1',
  '/activities/my-vocabulary-flashcards.html',
  '/activities/phrasal-verb-word-search.html',
  '/activities/essential-grammar-adventure/index.html',
  '/activities/essential-grammar-adventure/question-bank.js',
  '/activities/essential-grammar-adventure/question-bank.js?v=20260905-authored-1',
  '/activities/essential-grammar-adventure/question-cycle.js?v=20260905-1',
  '/activities/non-repeating-pool.js',
  '/activities/future-minds-video-lesson.html',
  '/academy/icons/new-logo/icon-192.png',
  '/academy/icons/new-logo/icon-512.png',
  '/academy/icons/new-logo/icon-180.png',
  '/academy/icons/new-logo/lets-chat-english-app-logo.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const requestUrl = new URL(event.request.url);
  const academyAsset = requestUrl.origin === self.location.origin && (
    requestUrl.pathname.startsWith('/academy/') ||
    requestUrl.pathname === '/activities/vocabulary-highlighter.js' ||
    requestUrl.pathname === '/activities/my-vocabulary-flashcards.html' ||
    requestUrl.pathname === '/activities/phrasal-verb-word-search.html' ||
    requestUrl.pathname === '/activities/essential-grammar-adventure/index.html' ||
    requestUrl.pathname === '/activities/essential-grammar-adventure/question-bank.js' ||
    requestUrl.pathname === '/activities/essential-grammar-adventure/question-cycle.js' ||
    requestUrl.pathname === '/activities/non-repeating-pool.js' ||
    requestUrl.pathname === '/activities/future-minds-video-lesson.html'
  );
  if (event.request.method !== 'GET' || !academyAsset) return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request).then(response => response || caches.match('/academy/')))
  );
});
