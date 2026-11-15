/**
 * Service Worker pour Albert RAG PWA
 * Gère le cache des assets pour le fonctionnement hors ligne
 */

const CACHE_NAME = 'albert-rag-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon.svg',
  '/icons/icon-72x72.png',
  '/icons/icon-96x96.png',
  '/icons/icon-128x128.png',
  '/icons/icon-144x144.png',
  '/icons/icon-152x152.png',
  '/icons/icon-192x192.png',
  '/icons/icon-384x384.png',
  '/icons/icon-512x512.png',
  '/assets/index-CzH6Y-oj.css',
];

// Installation du Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Cache ouvert, ajout des assets...');
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => {
        console.log('Assets mis en cache avec succès');
        // Forcer l'activation immédiate du nouveau SW
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Erreur lors de la mise en cache:', error);
      })
  );
});

// Activation du Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // Supprimer les anciens caches
          if (cacheName !== CACHE_NAME) {
            console.log('Suppression de l\'ancien cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
    .then(() => {
      console.log('Service Worker activé');
      // Prendre le contrôle des clients existants
      return self.clients.claim();
    })
  );
});

// Interception des requêtes
self.addEventListener('fetch', (event) => {
  // Ignorer les requêtes POST et les requêtes vers l'API
  if (event.request.method !== 'GET') {
    return;
  }
  
  // Ne pas mettre en cache les appels API (webhook)
  if (event.request.url.includes('/albert-') || event.request.url.includes('webhook')) {
    return;
  }
  
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Retourner la réponse du cache si disponible
        if (response) {
          console.log('Réponse servie depuis le cache:', event.request.url);
          return response;
        }
        
        // Sinon, faire la requête réseau et mettre en cache
        return fetch(event.request)
          .then((response) => {
            // Cloner la réponse pour la mettre en cache
            const responseClone = response.clone();
            
            // Mettre en cache uniquement les requêtes réussies
            if (response.status === 200) {
              caches.open(CACHE_NAME)
                .then((cache) => {
                  cache.put(event.request, responseClone);
                  console.log('Nouvel asset mis en cache:', event.request.url);
                });
            }
            
            return response;
          })
          .catch((error) => {
            console.error('Erreur lors de la requête:', error);
            // Retourner une réponse par défaut si hors ligne
            if (event.request.destination === 'document') {
              return caches.match('/');
            }
          });
      })
  );
});

// Gestion des messages (pour la synchronisation)
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
});
