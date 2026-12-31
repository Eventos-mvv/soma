// Deixa o sistema instalável e abre a tela mesmo com internet ruim.
// Guarda SÓ os arquivos do programa, listados abaixo. Lançamentos, login e qualquer outra
// resposta nunca passam por aqui nem ficam no aparelho.
const BASE = new URL('./', self.location).href, PREFIXO = 'pontos ' + BASE + ' ', CAIXA = PREFIXO + 'a56d55dd154f';
const ARQUIVOS = ['', 'config.js', 'sistema.js', 'app.js', 'app.webmanifest', 'icones/icone-192.png', 'bibliotecas/xlsx.full.min.js', 'bibliotecas/exceljs.min.js'];
const chave = u => { const x = new URL(u); if (x.href.split(/[?#]/)[0] === BASE + 'index.html') return BASE; return x.origin + x.pathname };
const MEUS = new Set(ARQUIVOS.map(a => BASE + a));

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CAIXA).then(c => Promise.all(ARQUIVOS.map(async a => { const r = await fetch(BASE + a, { cache: 'reload' }); if (!r.ok) throw Error(a); await c.put(BASE + a, r) }))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith(PREFIXO) && n !== CAIXA).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
// sempre tenta a internet primeiro, para ninguém ficar em versão velha
self.addEventListener('fetch', e => {
  const q = e.request, k = chave(q.url); if (q.method !== 'GET' || !MEUS.has(k)) return;
  e.respondWith((async () => {
    const c = await caches.open(CAIXA);
    try { const r = await fetch(q); if (r.ok) e.waitUntil(c.put(k, r.clone())); return r } catch (x) { const g = await c.match(k); if (g) return g; throw x }
  })());
});
