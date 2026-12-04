/**
 * Kids Study Tracker - PWA Service Worker
 * Handles offline caching, fast launch, and full-screen installation
 */

const CACHE_NAME = 'kst-pwa-v84';

const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './js/firebase-config.js',
  './js/syllabus.js',
  './js/cloud-sync.js',
  './js/store.js',
  './js/store-classroom.js',
  './js/store-tasks.js',
  './js/utils.js',
  './js/ui-kit.js',
  './js/task-social.js',
  './js/components.js',
  './js/auth.js',
  './js/classroom-shared.js',
  './js/parent-classroom.js',
  './js/parent-reports.js',
  './js/parent-modals.js',
  './js/parent-help.js',
  './js/parent-support.js',
  './js/parent-settings.js',
  './js/parent-tasks.js',
  './js/parent-rewards.js',
  './js/parent-dashboard.js',
  './js/child-classroom.js',
  './js/child-tasks.js',
  './js/child-modals.js',
  './js/child-widgets.js',
  './js/child-dashboard.js',
  './js/teacher-modals.js',
  './js/teacher-task-modals.js',
  './js/teacher-report-modals.js',
  './js/teacher-reports.js',
  './js/teacher-help.js',
  './js/teacher-support.js',
  './js/teacher-analytics.js',
  './js/teacher-classrooms.js',
  './js/teacher-tasks.js',
  './js/teacher-institution-admin.js',
  './js/teacher-institution-students.js',
  './js/teacher-institution-reports.js',
  './js/teacher-dashboard.js',
  './js/admin-classrooms.js',
  './js/admin-institutions.js',
  './js/admin-settings.js',
  './js/admin-support.js',
  './js/admin-team.js',
  './js/admin-families.js',
  './js/admin-modals.js',
  './js/admin-dashboard.js',
  './js/app.js'
];

// Install: Cache essential shell assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[SW] Pre-caching static assets for fast launch');
      return cache.addAll(STATIC_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate: Clean up old cache versions
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(name => {
          if (name !== CACHE_NAME) {
            console.log('[SW] Clearing old cache:', name);
            return caches.delete(name);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: Network First with Cache Fallback strategy
// Ensures users always get latest code when online, but app opens instantly offline
self.addEventListener('fetch', event => {
  // Only handle GET requests for our same-origin assets
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Let Firebase Firestore Cloud API & CDN scripts pass directly to network
  if (url.origin.includes('firestore.googleapis.com') || 
      url.origin.includes('firebaseapp.com') ||
      url.origin.includes('gstatic.com')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(networkResponse => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // Fallback to cache when offline
        return caches.match(event.request);
      })
  );
});
