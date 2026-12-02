
const CACHE_NAME = "skr-ai-bot-v2";

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./style.css",
  "./manifest.json",
  "./api-config.js",
  "./app.js",
  "./watchlist.js",
  "./market.js",
  "./market-scanner.js",
  "./futures.js",
  "./futures-scanner.js",
  "./candles.js",
  "./indicators.js",
  "./ai-analysis.js",
  "./news.js",
  "./news-sentiment.js",
  "./volume-analysis.js",
  "./open-interest.js",
  "./market-sentiment.js",
  "./signals.js",
  "./trade-signals.js",
  "./risk-management.js",
  "./risk-calculator.js",
  "./alerts.js",
  "./settings.js",
  "./portfolio.js",
  "./backtesting.js",
  "./performance.js",
  "./dashboard.js",
  "./notifications.js",
  "./connection.js",
  "./auto-refresh.js",
  "./trade-journal.js",
  "./app-controller.js"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(FILES_TO_CACHE)
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(event.request)
    )
  );
});
