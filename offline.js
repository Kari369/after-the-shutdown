// Keeps a copy of the app on the device, so it still opens without internet.
// It always tries the internet first, so people get the newest version when they are online.
const NAME = 'after-the-shutdown-';
const COPY = `${NAME}1`;
const FILES = ['index.html', 'style.css', 'config.js', 'data.js', 'finder.js', 'core.js', 'community.js', 'casefile.js', 'answers.js', 'assistant.js', 'welcome.js', 'app.js', 'app.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(COPY).then(copy => copy.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  const isOld = name => name.startsWith(NAME) && name !== COPY;
  event.waitUntil(caches.keys().then(names => Promise.all(names.filter(isOld).map(name => caches.delete(name)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return; // never touches shared votes
  event.respondWith(
    fetch(request)
      .then(answer => {
        if (answer.ok) {
          const kept = answer.clone();
          event.waitUntil(caches.open(COPY).then(copy => copy.put(request, kept)));
        }
        return answer;
      })
      .catch(async () => (await caches.match(request, { ignoreSearch: true })) || (request.mode === 'navigate' ? caches.match('index.html') : Response.error()))
  );
});