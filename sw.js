// Service worker: deixa o app funcionar sem internet.
// Quando mudar o app, troque o número da versão abaixo para o celular pegar a atualização.
const VERSAO = 'treino-v5';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)));
  // Não ativa sozinho: o app mostra "Nova versão disponível" e só atualiza quando a pessoa tocar em Atualizar.
});

self.addEventListener('message', e => { if (e.data === 'ATUALIZAR') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(nomes.filter(n => n !== VERSAO).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Tenta a internet primeiro (para pegar versões novas) e cai no cache se estiver offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(resp => {
        const copia = resp.clone();
        caches.open(VERSAO).then(c => c.put(e.request, copia));
        return resp;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
