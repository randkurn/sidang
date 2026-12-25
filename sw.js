const ISI = {"assets/anton-latin-400-normal-Byf51wtH.woff2":"d0fa07ff63dd60cb","assets/backgrounds/bg_courtroom.webp":"841e081ec712096a","assets/backgrounds/bg_lab.webp":"452dca9a92f63353","assets/backgrounds/bg_persiapan.webp":"eb3ac615954de78a","assets/backgrounds/bg_pos.webp":"fa1b4d76caaaa1ba","assets/characters/arfan/normal.webp":"e248efd1f37aee5a","assets/characters/arfan/pointing.webp":"fdd2047c2f7338d9","assets/characters/arfan/wajah_angry.webp":"2c17e431ffbf8639","assets/characters/arfan/wajah_shocked.webp":"18d216d30c18b9a8","assets/characters/arfan/wajah_smile.webp":"60d84be825dc6b3b","assets/characters/arfan/wajah_talk.webp":"8bb790fed4b7dc79","assets/characters/bima/normal.webp":"f9c7ff85f264d30a","assets/characters/bima/wajah_awkward.webp":"84c89038a7d4b046","assets/characters/bima/wajah_shocked.webp":"6d203925bcad9583","assets/characters/bima/wajah_talk.webp":"ba0f0a86ea5f0355","assets/characters/bima/wajah_unsure.webp":"197fc4ea5416bbdf","assets/characters/dimas/normal.webp":"0212057122848923","assets/characters/dimas/wajah_guilty.webp":"c07817db26847071","assets/characters/dimas/wajah_panic.webp":"f5eb815f1fe068e5","assets/characters/dimas/wajah_relieved.webp":"5f665861a85d61fe","assets/characters/dimas/wajah_talk.webp":"88226b96447b2430","assets/characters/dinka/normal.webp":"18007a3fa7e7e108","assets/characters/dinka/objection.webp":"b7ae6e999e7fe7fe","assets/characters/dinka/thinking.webp":"d70db60e108c8b98","assets/characters/dinka/wajah_confident.webp":"de6c89109e22ad92","assets/characters/dinka/wajah_nervous.webp":"815a77bd63a08377","assets/characters/dinka/wajah_shocked.webp":"c0ffcdf179c85761","assets/characters/dinka/wajah_talk.webp":"2cc6554a14e16895","assets/characters/ratna/normal.webp":"3cf708a775dd452f","assets/characters/sari/normal.webp":"99b27fee2d64850c","assets/characters/sari/wajah_doubt.webp":"82eae25e31709c80","assets/characters/sari/wajah_shocked.webp":"8baca4466ea6afda","assets/characters/sari/wajah_stern.webp":"31bb0a15d09b2525","assets/characters/sari/wajah_talk.webp":"e8dd09c18469743d","assets/clues/berkas.webp":"385995922eb4a08e","assets/clues/komputer.webp":"45085f8f90411dae","assets/clues/monitor.webp":"d7487046e5584614","assets/clues/piring.webp":"c4fcadfcaf477ede","assets/index-CFhMrPbN.js":"8d92f0741269ea0f","assets/index-DR7UZTi0.css":"969a60c2fd4aee98","assets/nunito-sans-latin-600-normal-BtVRvDNj.woff2":"e03e312b8b7abd8b","assets/nunito-sans-latin-800-normal-MgCk9Q3Y.woff2":"4c839e56cbef1bbd","google8e59893932fac171.html":"c7d1b7e3a50d7090","ikon.svg":"e2d9604bb938ca58","index.html":"aa50f11af58efa65","robots.txt":"90d99095c928cd5f","sidang.webmanifest":"1eedbbc9944591f3","sitemap.xml":"e4286345c732666a"}
const NAMA = 'sidang-58281005826fbf7b'
const alamat = (f) => new URL(f + '?h=' + ISI[f], registration.scope).href

// Berkas yang tidak berubah disalin dari simpanan lama, jadi pembaruan hanya mengunduh yang baru.
async function simpan(f, baru) {
  const lama = await caches.match(alamat(f))
  if (lama) return baru.put(alamat(f), lama)
  const r = await fetch(f, { cache: 'no-cache' })
  if (!r.ok) throw new Error(f + ' ' + r.status)
  const isi = await r.arrayBuffer()
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', isi))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16)
  // Server kadang masih mengirim versi lama sesaat setelah terbit: batal, dicoba lagi di kunjungan berikutnya.
  if (h !== ISI[f]) throw new Error('Versi belum sama: ' + f)
  return baru.put(alamat(f), new Response(isi, { headers: { 'Content-Type': r.headers.get('Content-Type') ?? '' } }))
}
addEventListener('install', (e) => {
  e.waitUntil(caches.open(NAMA).then((baru) => Promise.all(Object.keys(ISI).map((f) => simpan(f, baru)))).then(() => skipWaiting()))
})
addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((n) => Promise.all(n.filter((x) => x.startsWith('sidang-') && x !== NAMA).map((x) => caches.delete(x)))).then(() => clients.claim()))
})
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  const dasar = new URL(registration.scope)
  if (e.request.method !== 'GET' || u.origin !== dasar.origin || !u.pathname.startsWith(dasar.pathname)) return
  const f = u.pathname.slice(dasar.pathname.length) || 'index.html'
  if (ISI[f]) e.respondWith(caches.match(alamat(f)).then((r) => r ?? fetch(e.request)))
})
