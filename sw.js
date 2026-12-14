const namespace="matthew-edu-mixtures-{scope}-", suffix="", files=[["app.js","2cc4b56c7ace409728b5a51080a9433c18d422cef25cc2b0be28342f6c447a77",["application/javascript","text/javascript"]],["assets/apple-touch-icon.png","0ced9fed46969e5ccb19312a023fa5692fda1a1a185a5a6ffff3fe18fc566b33",["image/png"]],["assets/favicon.ico","e3bb7c34ca17a4b5102c79af9f5d23b86320d068d190063b795a0f1505b43939",["image/vnd.microsoft.icon","image/x-icon","image/ico"]],["assets/favicon.svg","2b2023be8e48b2cb19a92cb1b456126e015f7466aee86bb32b5e9a018c12a262",["image/svg+xml"]],["assets/icon-192.png","5d50d0d58598b5e3ccad0e5bd567f187e4cf109e12a4c0f6ca0dfc32a23591ed",["image/png"]],["assets/icon-512.png","5614f571c0244eb878df1f145bc888ceda0ffd9f57a7c3c0da73e5387caf8e88",["image/png"]],["assets/icon-maskable.svg","2b2023be8e48b2cb19a92cb1b456126e015f7466aee86bb32b5e9a018c12a262",["image/svg+xml"]],["assets/icon-rounded.svg","55d38fc11d1ebd2042ff748d5ed0789ae3758e3c5c9f2255c4f59e87df2e38d3",["image/svg+xml"]],["assets/icon.svg","2b2023be8e48b2cb19a92cb1b456126e015f7466aee86bb32b5e9a018c12a262",["image/svg+xml"]],["assets/logo-wordmark.png","deeed4cdb647f66e7045e6252c98df85d50304c532305b73546172806dadb9eb",["image/png"]],["assets/logo-wordmark.svg","2850b7b8ba597f563f5b52eb55697bb660e02d983a8b56dfeb35ef399d4cd24a",["image/svg+xml"]],["assets/maskable-192.png","5d50d0d58598b5e3ccad0e5bd567f187e4cf109e12a4c0f6ca0dfc32a23591ed",["image/png"]],["assets/maskable-512.png","5614f571c0244eb878df1f145bc888ceda0ffd9f57a7c3c0da73e5387caf8e88",["image/png"]],["data.js","6c86a07ed612ee5757663f2669acaefe34297f5d3b3672cf4c689dfaf0295ac3",["application/javascript","text/javascript"]],["figures.js","e2cb9c5fa63b5b373a3998ec5efb65a3536281fb60a60dfccef2ee67714c7de9",["application/javascript","text/javascript"]],["index.html","720a6e2fa78bf2981f16c251beaf37c48398a50d265c6c0cae4ada5e5e0176aa",["text/html"]],["manifest.webmanifest","0e6d0198bad2e102fc761af7222eaa84d2a993d0b49987880d7a5f9d5d10d137",["application/manifest+json","application/json"]],["styles.css","84e616457b9a6c934aff474d4caba07b098b91cae6b026898837cb83f967e1d2",["text/css"]],["vendor/LICENSE-QR.txt","5656f144e8ccdfe6261205b57e9f3d793a5a7d7b373b359f2bec42d3d20137c7",["text/plain"]],["vendor/LICENSE-React.txt","e9acd5086b6a0080b8a64b9919fd5c4e5c911b24ac2012c3ecee8fd812261077",["text/plain"]],["vendor/qr.js","189f50266fa626e9f1e0b30515a60a3fe290cce86296aaa0228e3f66da6d8b2e",["application/javascript","text/javascript"]],["vendor/react-runtime.js","a136154d1c481a2deafdb2e396ed0c8c79093a10191e560e96735bea4a891131",["application/javascript","text/javascript"]]];
const revision="5528e8317e1475f4e177618efafb3cde03b18d05662652373d2a13fad5db243c";
// Generated from the common template. Release URLs are resolved within this app only.
const scope = self.registration.scope;
const prefix = namespace.replace('{scope}', scope);
const key = prefix + 'verified-' + revision + suffix;
const entries = new Map(files.map(([path, hash, types]) => [
  new URL(path,scope).href, {hash,types}
]));
const shell = new URL('index.html',scope).href;
const downloads = new Map();

async function download(url) {
  const expected = entries.get(url);
  for (let attempt=0; attempt<2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(), 20000);
    try {
      const response = await fetch(url,{cache:'no-store',redirect:'error',
        credentials:'same-origin',signal:controller.signal});
      const mime = (response.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
      if(response.status!==200 || response.redirected || response.url!==url ||
         !expected.types.includes(mime)) throw Error('Unexpected response for '+url);
      const bytes = await response.clone().arrayBuffer();
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
      const hex = Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');
      if(hex!==expected.hash) throw Error('Release mismatch at '+url);
      return response;
    } catch(e) {
      if(attempt || !(e instanceof TypeError || e.name==='AbortError')) throw e;
    } finally { clearTimeout(timer); }
  }
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  // A unique key per asset set AND template. Never delete the active cache here.
  const cache=await caches.open(key);
  try {
    for(const url of entries.keys()) await cache.put(url,await download(url));
  } catch(e) {
    await caches.delete(key);
    throw e;
  }
})()));
// Activation waits for all old clients, including any open profile editors.
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()) {
    if(name.startsWith(prefix) && name!==key) await caches.delete(name);
  }
  await self.clients.claim();
})()));
async function serve(url) {
  try {
    const cache=await caches.open(key);
    const hit=await cache.match(url);
    if(hit) return hit;
    if(!downloads.has(url)) {
      const repair=download(url).then(async response=>{
        await cache.put(url,response.clone());
        return response;
      }).finally(()=>downloads.delete(url));
      downloads.set(url,repair);
    }
    return (await downloads.get(url)).clone();
  } catch(e) {
    return new Response('Не удалось загрузить файл. Проверь соединение и открой приложение ещё раз.',
      {status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
  }
}
self.addEventListener('fetch',event=>{
  const r=event.request;
  if(r.method!=='GET'||!r.url.startsWith(scope)) return;
  const url=new URL(r.url);
  if(r.mode==='navigate') {
    url.search='';
    if(url.href===scope || url.href===shell) return event.respondWith(serve(shell));
  }
  if(entries.has(r.url)) event.respondWith(serve(r.url));
});
