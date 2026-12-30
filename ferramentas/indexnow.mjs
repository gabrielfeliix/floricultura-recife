// Avisa Bing, Copilot e os outros buscadores do IndexNow sobre páginas novas ou alteradas.
// Rodar DEPOIS de publicar:  node ferramentas/indexnow.mjs            (alteradas desde o último envio)
//                            node ferramentas/indexnow.mjs --todas    (o sitemap inteiro)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const { loja } = await import(pathToFileURL(path.resolve('dados/site.mjs')).href);
const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Recife' });
// Guarda a data do último envio; na primeira vez manda o site inteiro.
const marca = 'dados/indexnow-ultimo.txt';
const desde = !process.argv.includes('--todas') && fs.existsSync(marca) ? fs.readFileSync(marca, 'utf8').trim() : '';
const xml = fs.readFileSync('sitemap.xml', 'utf8');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)</g)]
  .filter((m) => m[2] >= desde).map((m) => m[1]);
if (!urls.length) { console.log('Nada alterado desde o último envio.'); process.exit(0); }
const keyLocation = `${loja.site}/${loja.indexnow}.txt`;
const chave = await fetch(keyLocation);
if (!chave.ok) { console.error(`Publique o site antes: ${keyLocation} respondeu ${chave.status}`); process.exit(1); }
const r = await fetch('https://api.indexnow.org/IndexNow', {
  method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(loja.site).host, key: loja.indexnow, keyLocation, urlList: urls }),
});
if (r.ok) fs.writeFileSync(marca, `${hoje}\n`);
console.log(`${urls.length} URLs enviadas, resposta ${r.status} (200 ou 202 = aceito)`);
