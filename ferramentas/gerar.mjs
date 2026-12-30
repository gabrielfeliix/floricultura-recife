// Gera as páginas do site a partir de dados/. Rodar na raiz do repositório:
//   node ferramentas/gerar.mjs
// Não depende de nenhum pacote. O resultado é HTML pronto, sem JavaScript para
// montar conteúdo, porque a maioria dos robôs de IA não executa JavaScript.
// Este arquivo é igual nos dois sites (Floricultura Recife e Lírios).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

const raiz = process.cwd();
const ler = (f) => fs.readFileSync(path.join(raiz, f), 'utf8').replace(/\r\n/g, '\n');
const gravar = (f, t) => {
  const p = path.join(raiz, f);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, t.replace(/[ \t]+$/gm, '').trimEnd() + '\n');
};
const { loja, categorias, paginas, home, cuidados, avaliacoes } =
  await import(pathToFileURL(path.join(raiz, 'dados/site.mjs')).href);
const produtos = JSON.parse(ler('dados/produtos.json'));

/* ---------- utilidades ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rota = (slug) => (slug ? `/${slug}${loja.barraFinal ? '/' : ''}` : '/');
const abs = (slug) => loja.site + rota(slug);
const img = (f) => `${loja.site}/images/${encodeURIComponent(f)}`;
const ogDe = (p) => `${loja.site}/images/og/${p.imagem.replace(/\.\w+$/, '.jpg')}`;
const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Recife' });
const reais = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const porSlug = new Map(produtos.map((p) => [p.slug, p]));
const juntar = (a) => (a.length > 1 && a.some((x) => / e /.test(x)) ? a.join('; ') : a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a.at(-1)}`);
const lista = (a) => juntar(a.map((x, i) => (i ? minus(x) : x)));
const minus = (s) => (/^(Dia d|Ferrero|Phalaenopsis)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const catsDe = (p) => categorias.filter((c) => c.produtos.includes(p.slug));
const zap = (texto) => `https://wa.me/${loja.whatsapp}?text=${encodeURIComponent(texto)}`;
const cuidadosDe = (p) => {
  const lirio = p.cuidados.includes('lirio');
  const k = [...(lirio ? ['gato'] : []), ...p.cuidados];
  const toxicas = lirio ? [] : [['eucalipto', 'eucalyptus'], ['crisântemo', 'chrysanthemum'], ['margarida', 'daisy']].filter(([n]) => p.flores.join(' ').toLowerCase().includes(n));
  const aviso = toxicas.length ? cuidados.gatoLeve.map((t) => t.replace('NOMES, que pode', `${juntar(toxicas.map(([n]) => n))}, que ${toxicas.length > 1 ? 'podem' : 'pode'}`).replace('LINK', toxicas[0][1])) : [];
  if (!p.cuidados.includes('orquidea')) k.push(/vime|caixa|box/i.test(p.embalagem) ? 'espuma' : 'corte');
  return [...new Set([...aviso, ...k.flatMap((c) => cuidados[c])])];
};
const semTags = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const erros = [];
if (porSlug.size !== produtos.length) erros.push('slug repetido em produtos.json');
for (const p of produtos) {
  if (!/^[a-z0-9-]+$/.test(p.slug)) erros.push(`slug com acento ou espaço: ${p.slug}`);
  for (const f of [`images/${p.imagem}`, `images/og/${p.imagem.replace(/\.\w+$/, '.jpg')}`])
    if (!fs.existsSync(path.join(raiz, f))) erros.push(`imagem não encontrada: ${f}`);
  if (!catsDe(p).length) erros.push(`produto sem categoria: ${p.slug}`);
  if (p.resumo.length > 165) erros.push(`resumo longo demais: ${p.slug}`);
  if (p.preco != null && !(p.preco > 0)) erros.push(`preço inválido: ${p.slug}`);
}
for (const c of categorias) for (const s of c.produtos) if (!porSlug.has(s)) erros.push(`categoria ${c.slug}: produto ${s} não existe`);
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }

/* ---------- dados estruturados ---------- */
const idLoja = `${loja.site}/${loja.idLoja}`;
const florist = (completo) => ({
  '@type': 'Florist', '@id': idLoja, name: loja.nome, url: `${loja.site}/`, telephone: loja.telefoneE164,
  image: `${loja.site}/images/${loja.imagemPrincipal}`, logo: `${loja.site}/images/logo.png`,
  address: {
    '@type': 'PostalAddress',
    ...(loja.endereco ? { streetAddress: loja.endereco.rua, postalCode: loja.endereco.cep } : {}),
    addressLocality: 'Recife', addressRegion: 'PE', addressCountry: 'BR',
  },
  ...(completo ? {
    description: loja.descricao,
    areaServed: { '@type': 'City', name: 'Recife' },
    ...(loja.desde ? { foundingDate: loja.desde } : {}),
    ...(loja.horarios ? { openingHoursSpecification: loja.horarios.map((h) => ({ '@type': 'OpeningHoursSpecification', ...h })) } : {}),
    ...(loja.mapa ? { hasMap: loja.mapa } : {}),
    ...(loja.geo ? { geo: { '@type': 'GeoCoordinates', latitude: loja.geo[0], longitude: loja.geo[1] } } : {}),
    ...(loja.redes.length ? { sameAs: loja.redes } : {}),
    knowsAbout: loja.assuntos,
    hasOfferCatalog: {
      '@type': 'OfferCatalog', name: `Catálogo ${loja.nome}`, url: abs('catalogo'),
      itemListElement: categorias.map((c) => ({ '@type': 'OfferCatalog', name: c.nome, url: abs(c.slug) })),
    },
  } : {}),
});
const trilhaLd = (url, itens) => ({
  '@type': 'BreadcrumbList', '@id': `${url}#trilha`,
  itemListElement: itens.map(([name, slug], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(slug) })),
});
const ld = (graph) => `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/</g, '\\u003c')}\n</script>`;

/* ---------- pedaços de página ---------- */
const parte = (n) => ler(`dados/partes/${n}.html`).trimEnd().replace(/\?v=[\d.]+/g, `?v=${loja.versao}`);
const itensRodape = (l) => l.map(([n, s]) => `        <li><a href="${rota(s)}">${esc(n)}</a></li>`).join('\n');
const colunaRodape = (titulo, l) => `<nav class="footer-coluna" aria-label="${esc(titulo)}">
    <h3 class="footer-links-title">${esc(titulo)}</h3>
    <ul>
${itensRodape(l)}
    </ul>
</nav>`;
const linksProdutos = [...categorias.map((c) => [c.nome, c.slug]), ['Catálogo completo', 'catalogo']];
const linksLoja = paginas.map((p) => [p.menu, p.slug]);
const rodapeLinks = () => (loja.homeEmColunas ? `${colunaRodape('Para presentear', linksProdutos)}
${colunaRodape('Sobre a loja', linksLoja)}` : `<nav class="footer-mapa" aria-label="Mapa do site">
    <ul>
${itensRodape([...linksProdutos, ...linksLoja])}
    </ul>
    <p>${esc(loja.assinatura)}</p>
</nav>`);
const rodape = () => parte('rodape').replace('{{links}}', rodapeLinks());

const pagina = ({ slug, titulo, descricao, og, ogTipo = 'website', ogDim, graph, corpo, robots }) => `<!DOCTYPE html>
<html lang="pt-BR">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(titulo)}</title>
    <meta name="description" content="${esc(descricao)}">
${slug == null ? '' : `    <link rel="canonical" href="${abs(slug)}">\n`}    <meta name="robots" content="${robots || 'index, follow, max-image-preview:large'}">
    <meta name="geo.region" content="BR-PE">
    <meta name="geo.placename" content="Recife">

    <meta property="og:type" content="${ogTipo}">
    <meta property="og:site_name" content="${esc(loja.nome)}">
    <meta property="og:locale" content="pt_BR">
    <meta property="og:title" content="${esc(titulo)}">
    <meta property="og:description" content="${esc(descricao)}">
${slug == null ? '' : `    <meta property="og:url" content="${abs(slug)}">\n`}    <meta property="og:image" content="${og}">
    <meta property="og:image:width" content="${ogDim[0]}">
    <meta property="og:image:height" content="${ogDim[1]}">
    <meta name="twitter:card" content="summary_large_image">

${parte('estilos')}

${graph ? ld(graph) : ''}
</head>

<body>

${parte('cabecalho')}

${corpo}

${rodape()}

    <script src="/script.js?v=${loja.versao}"></script>
</body>

</html>`;

const trilhaHtml = (itens) => `<nav class="trilha" aria-label="Você está em">
                <ol>
${itens.map(([n, s], i) => (i === itens.length - 1
    ? `                    <li aria-current="page">${esc(n)}</li>`
    : `                    <li><a href="${rota(s)}">${esc(n)}</a></li>`)).join('\n')}
                </ol>
            </nav>`;
const faqHtml = (faq) => `<div class="faq">
${faq.map(([p, r]) => `                    <details class="faq-item">
                        <summary><h3>${esc(p)}</h3></summary>
                        <p>${r}</p>
                    </details>`).join('\n')}
                </div>`;
const faqLd = (url, faq) => ({
  '@type': 'FAQPage', '@id': `${url}#perguntas`,
  mainEntity: faq.map(([p, r]) => ({ '@type': 'Question', name: p, acceptedAnswer: { '@type': 'Answer', text: semTags(r) } })),
});
const cardLista = (p, h = 'h3') => `<li class="vitrine-item">
                        <a href="${rota(p.slug)}">
                            <img src="/images/${encodeURIComponent(p.imagem)}" alt="${esc(p.alt)}" width="600" height="800" loading="lazy" decoding="async">
                            <${h}>${esc(p.nome)}</${h}>
                        </a>
                        <p>${esc(lista(p.flores))}.</p>${p.preco ? `\n                        <p class="vitrine-preco">${reais(p.preco)}</p>` : ''}
                    </li>`;
const vitrine = (ps, h) => `<ul class="vitrine">
                    ${ps.map((p) => cardLista(p, h)).join('\n                    ')}
                </ul>`;

/* ---------- registro das páginas e lastmod real ---------- */
const arqLast = path.join(raiz, 'dados/lastmod.json');
const last = fs.existsSync(arqLast) ? JSON.parse(fs.readFileSync(arqLast, 'utf8')) : {};
const novoLast = {};
const mapa = [];
// O lastmod só muda quando o HTML publicado muda; a versão do CSS e do JS não conta.
const registrar = (slug, imagens = []) => {
  const conteudo = ler(slug ? `${slug}/index.html` : 'index.html').replace(/\?v=[\d.]+/g, '');
  const h = crypto.createHash('sha1').update(conteudo).digest('hex').slice(0, 12);
  const chave = slug || '/';
  novoLast[chave] = last[chave]?.h === h ? last[chave] : { h, d: hoje };
  mapa.push({ loc: abs(slug), lastmod: novoLast[chave].d, imagens });
};

/* ---------- páginas de produto ---------- */
for (const p of produtos) {
  const url = abs(p.slug);
  const cat = catsDe(p)[0];
  const trilha = [['Início', ''], [cat.nome, cat.slug], [p.nome, p.slug]];
  const titulo = p.titulo || `${p.nome} em Recife | ${loja.nome}`;
  const msg = `Olá, ${loja.nome}! \u{1F338}\n\nGostaria de encomendar o produto *${p.nome}*.` +
    (p.wa ? `\n\nSegue o link do catálogo para referência:\nhttps://wa.me/p/${p.wa}/${loja.whatsappCatalogo}` : '');
  const ficha = [
    ['Flores', lista(p.flores)],
    ['Embalagem', p.embalagem],
    ...(p.acompanha.length ? [['Acompanha', lista(p.acompanha)]] : []),
    ...(p.medida ? [['Tamanho', p.medida]] : []),
    ['Ocasiões', lista(p.ocasioes)],
    ['Entrega', loja.entregaCurta],
    ['Preço', p.preco ? reais(p.preco) : 'Consulte pelo WhatsApp'],
  ];
  const parecidos = produtos.filter((o) => o !== p)
    .map((o) => [o, o.cuidados.filter((c) => p.cuidados.includes(c)).length + o.ocasioes.filter((c) => p.ocasioes.includes(c)).length * 0.5 + (cat.produtos.includes(o.slug) ? 1 : 0)])
    .sort((a, b) => b[1] - a[1]).slice(0, 4).map(([o]) => o);
  const miolo = `    <main class="product-detail-page">
        <div class="container">
            ${trilhaHtml(trilha)}

            <div class="product-detail-grid">
                <div class="product-detail-image-wrapper">
                    <div class="product-detail-image-frame">
                        <img src="/images/${encodeURIComponent(p.imagem)}" alt="${esc(p.alt)}" width="600" height="800" loading="eager" fetchpriority="high"
                            class="product-detail-img" decoding="async">
                    </div>
                </div>

                <div class="product-detail-info">
                    <span class="product-category">${esc(p.tipo)}${loja.homeEmColunas ? ' da' : ' &bull;'} ${esc(loja.nome)}</span>
                    <h1 class="product-detail-title">${esc(p.nome)}</h1>
                    <div class="product-divider"></div>
                    ${p.descricao.map((d) => `<p class="product-detail-description">${esc(d)}</p>`).join('\n                    ')}
                    <dl class="ficha">
${ficha.map(([t, v]) => `                        <div><dt>${t}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
                    </dl>
                    <div class="product-actions">
                        <a href="${zap(msg)}" target="_blank" rel="noopener" class="btn-primary product-buy-btn">Compre Aqui</a>
                    </div>
                </div>
            </div>

            <section class="bloco">
                <h2>Como cuidar</h2>
                <ul class="lista-cuidados">
${cuidadosDe(p).map((t) => `                    <li>${t}</li>`).join('\n')}
                </ul>
            </section>

            <section class="bloco">
                <h2>Veja também</h2>
                ${vitrine(parecidos)}
            </section>
        </div>
    </main>`;
  const graph = [
    {
      '@type': 'Product', '@id': `${url}#produto`, name: p.nome, url, sku: p.slug, description: p.descricao.join(' '),
      image: [img(p.imagem), ogDe(p)], category: `Flores e presentes > ${p.tipo}`, brand: { '@type': 'Brand', name: loja.nome },
      additionalProperty: ficha.filter(([t]) => ['Flores', 'Embalagem', 'Acompanha', 'Tamanho', 'Ocasiões'].includes(t))
        .map(([name, value]) => ({ '@type': 'PropertyValue', name, value })),
      // Sem preço não existe Offer: o Google exige price, e preço inventado viola a política.
      ...(p.preco ? { offers: { '@type': 'Offer', url, price: p.preco.toFixed(2), priceCurrency: 'BRL', availability: 'https://schema.org/InStock', seller: { '@id': idLoja } } } : {}),
    },
    { '@type': 'WebPage', '@id': url, url, name: titulo, inLanguage: 'pt-BR', mainEntity: { '@id': `${url}#produto` }, publisher: { '@id': idLoja }, primaryImageOfPage: img(p.imagem), breadcrumb: { '@id': `${url}#trilha` } },
    trilhaLd(url, trilha), florist(false),
  ];
  gravar(`${p.slug}/index.html`, pagina({ slug: p.slug, titulo, descricao: p.resumo, og: ogDe(p), ogTipo: 'product', ogDim: [600, 800], graph, corpo: miolo + (loja.mostrarMapa ? `\n\n${parte('mapa')}` : '') }));
  registrar(p.slug, [img(p.imagem)]);
}

/* ---------- categorias, catálogo e páginas de texto ---------- */
const paginaTexto = ({ assunto, slug, nome, titulo, descricao, h1, intro, secoes = [], ps, faq, tipo = 'WebPage', imagem }) => {
  const url = abs(slug);
  const trilha = [['Início', ''], [nome, slug]];
  const corpo = `    <main class="pagina-texto">
        <div class="container">
            ${trilhaHtml(trilha)}
            <header class="pagina-topo">
                <h1>${esc(h1)}</h1>
                ${intro.map((t) => `<p>${t}</p>`).join('\n                ')}
                <a href="${zap(`Olá, ${loja.nome}! Vim pelo site e gostaria de ajuda para escolher flores.`)}" target="_blank" rel="noopener" class="btn-primary">Pedir pelo WhatsApp</a>
            </header>
${ps ? `
            <section class="bloco">
                <h2>${esc(ps.titulo)}</h2>
                ${ps.grupos ? ps.grupos.map(([t, itens]) => `<h3 class="grupo">${esc(t)}</h3>\n                ${vitrine(itens, 'h4')}`).join('\n                ') : vitrine(ps.itens)}
            </section>` : ''}
${secoes.map(([t, h]) => `
            <section class="bloco texto">
                <h2>${esc(t)}</h2>
                ${h}
            </section>`).join('\n')}
${faq ? `
            <section class="bloco texto">
                <h2>Perguntas frequentes</h2>
                ${faqHtml(faq)}
            </section>` : ''}
        </div>
    </main>`;
  const itens = ps ? (ps.itens || ps.grupos.flatMap(([, g]) => g).filter((x, i, a) => a.indexOf(x) === i)) : [];
  const graph = [
    { '@type': tipo, '@id': url, url, name: titulo, description: descricao, inLanguage: 'pt-BR', about: assunto ? { '@type': 'Thing', name: assunto } : { '@id': idLoja }, publisher: { '@id': idLoja }, breadcrumb: { '@id': `${url}#trilha` },
      ...(itens.length ? { mainEntity: { '@type': 'ItemList', numberOfItems: itens.length, itemListElement: itens.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.nome, url: abs(p.slug) })) } } : {}) },
    trilhaLd(url, trilha), florist(false), ...(faq ? [faqLd(url, faq)] : []),
  ];
  const capa = imagem ? { imagem } : itens[0];
  gravar(`${slug}/index.html`, pagina({ slug, titulo, descricao, og: capa ? ogDe(capa) : `${loja.site}/images/${loja.imagemPrincipal}`, ogDim: capa ? [600, 800] : loja.dimPrincipal, graph, corpo: corpo + (loja.mostrarMapa ? `\n\n${parte('mapa')}` : '') }));
  registrar(slug);
};
for (const c of categorias) paginaTexto({ ...c, tipo: 'CollectionPage', ps: { titulo: c.tituloLista, itens: c.produtos.map((s) => porSlug.get(s)) } });
{
  const vistos = new Set();
  const grupos = categorias.map((c) => [c.nome, c.produtos.filter((s) => !vistos.has(s) && vistos.add(s)).map((s) => porSlug.get(s))]).filter(([, g]) => g.length);
  paginaTexto({ ...home.catalogo, slug: 'catalogo', nome: 'Catálogo', tipo: 'CollectionPage', ps: { titulo: `${produtos.length} opções para presentear`, grupos } });
}
for (const p of paginas) paginaTexto(p);

/* ---------- home: troca só o que está entre marcadores ---------- */
const bloco = (html, nome, novo) => {
  const re = new RegExp(`(<!-- gerado:${nome} -->)[\\s\\S]*?(<!-- /gerado:${nome} -->)`);
  if (!re.test(html)) throw new Error(`marcador ${nome} não encontrado em index.html`);
  return html.replace(re, (_, a, b) => `${a}\n${novo}\n${b}`);
};
const paginasCarrossel = [];
for (let i = 0; i < produtos.length; i += 6) paginasCarrossel.push(produtos.slice(i, i + 6));
const carrossel = paginasCarrossel.map((ps, n) => `                            <!-- Page ${n + 1} -->
                            <div class="slider-page" data-count="${ps.length}">
${ps.map((p, i) => `                                <div class="product-card animate-fade-up" style="animation-delay: 0.${i + 1}s;">
                                    <div class="product-image">
                                        <a href="${rota(p.slug)}">
                                            <img src="/images/${encodeURIComponent(p.imagem)}" width="600" height="800" loading="${n ? 'lazy' : 'eager'}" alt="${esc(p.alt)}" decoding="async">
                                        </a>
                                    </div>
                                    <div class="product-info">
                                        <h3>${esc(p.nomeCurto || p.nome)}</h3>
                                        <a href="${rota(p.slug)}" class="btn-secondary" aria-label="Mais informações sobre ${esc(p.nome)}">Mais informações</a>
                                    </div>
                                </div>`).join('\n')}
                            </div>`).join('\n');
const urlHome = `${loja.site}/`;
const ldHome = ld([
  florist(true),
  { '@type': 'WebSite', '@id': `${urlHome}#site`, url: urlHome, name: loja.nome, inLanguage: 'pt-BR', publisher: { '@id': idLoja } },
  { '@type': 'WebPage', '@id': urlHome, url: urlHome, name: home.titulo, description: home.descricao, inLanguage: 'pt-BR', isPartOf: { '@id': `${urlHome}#site` }, about: { '@id': idLoja } },
  faqLd(urlHome, home.faq),
]);
// Loja com `homeEmColunas`: o caminho da loja até a porta, desenhado, e perguntas ao lado do título.
const desenho = (n) => ler('dados/partes/caminho.html').split(`<!-- ${n} -->\n`)[1].split('\n')[0];
const secaoColunas = () => `        <section id="perguntas" class="section home-info">
            <div class="container">
                <div class="section-header text-center animate-fade-in">
                    <p class="section-subtitle">${esc(home.sobre.chamada)}</p>
                    <h2 class="section-title">${esc(home.sobre.titulo)}</h2>
                </div>
                <div class="home-texto">
                    ${home.sobre.texto.map((t) => `<p>${t}</p>`).join('\n                    ')}
                </div>
                <ol class="caminho">
${home.sobre.caminho.map(([d, nome, texto], i) => `                    <li class="parada" data-cresce>${i ? desenho('ramo') : ''}<div class="parada-desenho">${desenho(d)}</div><h3>${esc(nome)}</h3><p>${texto}</p></li>`).join('\n')}
                </ol>
                <div class="duvidas">
                    <div class="duvidas-titulo">
                        <h2 class="section-title">Perguntas frequentes</h2>
                        <div class="rosa-frases" data-video="/images/rosa-de-frases.mp4?v=${loja.versao}" data-foto="/images/rosa-de-frases.webp?v=${loja.versao}" role="img" aria-label="Rosa vermelha formada por frases de cartão, como te amo, parabéns e com carinho"><noscript><img src="/images/rosa-de-frases.webp?v=${loja.versao}" alt="" width="640" height="992" loading="lazy"></noscript></div>
                    </div>
                    ${faqHtml(home.faq)}
                </div>
            </div>
        </section>`;
const secaoHome = loja.homeEmColunas ? secaoColunas() : `        <section id="perguntas" class="section home-info">
            <div class="container">
                <div class="section-header text-center">
                    <p class="section-subtitle">${esc(home.sobre.chamada)}</p>
                    <h2 class="section-title">${esc(home.sobre.titulo)}</h2>
                </div>
                <div class="home-texto">
                    ${home.sobre.texto.map((t) => `<p>${t}</p>`).join('\n                    ')}
                </div>
                <ul class="atalhos">
${categorias.map((c) => `                    <li><a href="${rota(c.slug)}"><strong>${esc(c.nome)}</strong><span>${esc(c.chamada)}</span></a></li>`).join('\n')}
                </ul>
                <h2 class="section-title home-faq-titulo">Perguntas frequentes</h2>
                ${faqHtml(home.faq)}
            </div>
        </section>`;
// Depoimentos do Google (só na loja que tiver `avaliacoes`). Sem nota nos dados estruturados:
// o Google não aceita a loja marcar avaliações sobre si mesma.
const urlFoto = (f) => `/images/${f.split('/').map(encodeURIComponent).join('/')}`;
const secaoDepoimentos = avaliacoes && `    <section id="depoimentos" class="section testimonials-section">
        <div class="container">
            <div class="section-header text-center animate-fade-up">
                <p class="section-subtitle">Avaliações no Google</p>
                <h2 class="section-title">O que nossos clientes dizem</h2>
            </div>
            <div class="google-reviews-container">
                <div class="google-rating-card animate-fade-up">
                    <p class="nota-google"><span id="nota-google">${avaliacoes.nota}</span> de 5</p>
                    <div class="rating-stars" aria-hidden="true"><span>★</span><span>★</span><span>★</span><span>★</span><span>★</span></div>
                    <p class="rating-info"><strong><span id="total-google">${avaliacoes.total}</span> avaliações</strong> no Google</p>
                    <a href="${loja.mapa}" target="_blank" rel="noopener" class="btn-secondary">Ver todas no Google</a>
                </div>
                <div class="reviews-slider-wrapper animate-fade-up" style="animation-delay: 0.1s;">
                    <div class="reviews-slider" id="avaliacoes-google" data-fotos="${avaliacoes.itens.filter((a) => a.imagem).map((a) => urlFoto(porSlug.get(a.imagem).imagem)).join(' ')}">
${avaliacoes.itens.map((a) => {
    const p = porSlug.get(a.imagem || (a.presente && a.presente[2]));
    const foto = a.foto || (p && p.imagem);
    return `                        <figure class="google-review-card cartao-cliente" data-autor="${esc(a.nome)}">
                            ${foto ? `<div class="cartao-foto"><img src="${urlFoto(foto)}" alt="${esc(a.foto ? `Foto enviada por ${a.nome}` : p.alt)}" width="600" height="800" loading="lazy" decoding="async" draggable="false"></div>` : '<div class="cartao-envelope" aria-hidden="true"></div>'}
                            <div class="cartao-papel">
                                <div class="card-stars" role="img" aria-label="5 de 5 estrelas">★★★★★</div>
                                <blockquote class="review-text">“${esc(a.texto)}”</blockquote>
                                <figcaption><span class="user-name">${esc(a.nome)}</span> <span class="review-date">no Google, ${a.ano}</span></figcaption>
                            </div>
                        </figure>`;
  }).join('\n')}
                    </div>
                    <div class="depoimentos-setas"><button type="button" class="slider-arrow prev" aria-label="Avaliações anteriores"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg></button><button type="button" class="slider-arrow next" aria-label="Próximas avaliações"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg></button></div>
                </div>
            </div>
        </div>
    </section>`;
let idx = ler('index.html');
const cabeca = `    <title>${esc(home.titulo)}</title>
    <meta name="description" content="${esc(home.descricao)}">
    <link rel="canonical" href="${urlHome}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <meta name="geo.region" content="BR-PE">
    <meta name="geo.placename" content="Recife">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${esc(loja.nome)}">
    <meta property="og:locale" content="pt_BR">
    <meta property="og:url" content="${urlHome}">
    <meta property="og:title" content="${esc(home.titulo)}">
    <meta property="og:description" content="${esc(home.descricao)}">
    <meta property="og:image" content="${loja.site}/images/${loja.imagemPrincipal}">
    <meta property="og:image:width" content="${loja.dimPrincipal[0]}">
    <meta property="og:image:height" content="${loja.dimPrincipal[1]}">
    <meta name="twitter:card" content="summary_large_image">
${ldHome}`;
idx = bloco(idx, 'cabeca', cabeca);
idx = bloco(idx, 'carrossel', carrossel);
idx = bloco(idx, 'perguntas', secaoHome);
if (avaliacoes) idx = bloco(idx, 'depoimentos', secaoDepoimentos);
if (idx.includes('<!-- gerado:etiqueta -->')) idx = bloco(idx, 'etiqueta', `                <a class="etiqueta" href="#depoimentos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.200l2.900 6.300 6.900.8-5.100 4.700 1.400 6.800L12 17.400l-6.100 3.400 1.400-6.800L2.200 9.300l6.900-.8z"/></svg><span><strong><span data-total>${avaliacoes.total}</span> avaliações</strong> no Google</span></a>`);
idx = bloco(idx, 'rodape', rodape());
idx = idx.replace(/((?:styles|conteudo|visual)\.css|script\.js)\?v=[\d.]+/g, `$1?v=${loja.versao}`);
gravar('index.html', idx);
registrar('', [`${loja.site}/images/${loja.imagemPrincipal}`]);

/* ---------- 404 ---------- */
gravar('404.html', pagina({
  slug: null, titulo: `Página não encontrada | ${loja.nome}`, descricao: 'Esta página não existe mais. Veja o catálogo completo.', robots: 'noindex, follow',
  og: `${loja.site}/images/${loja.imagemPrincipal}`, ogDim: loja.dimPrincipal, graph: null,
  corpo: `    <main class="pagina-texto">
        <div class="container">
            <header class="pagina-topo">
                <h1>Página não encontrada</h1>
                <p>Este endereço não existe ou mudou. Todos os buquês, cestas e arranjos estão no <a href="${rota('catalogo')}">catálogo completo</a>.</p>
                <a href="/" class="btn-primary">Ir para o início</a>
            </header>
        </div>
    </main>`,
}));

/* ---------- sitemap, robots e llms.txt ---------- */
mapa.sort((a, b) => a.loc.length === urlHome.length ? -1 : b.loc.length === urlHome.length ? 1 : 0);
gravar('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${mapa.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
${u.imagens.map((i) => `    <image:image><image:loc>${i}</image:loc></image:image>\n`).join('')}  </url>`).join('\n')}
</urlset>`);
gravar('dados/lastmod.json', JSON.stringify(novoLast, null, 1));

gravar('robots.txt', `# Todos os buscadores e assistentes de IA podem ler este site.
User-agent: *
Allow: /

# Declarados um a um para que ninguém seja bloqueado por engano no futuro.
# OpenAI (ChatGPT)
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: GPTBot
# Anthropic (Claude)
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: ClaudeBot
# Google (Busca, Gemini)
User-agent: Googlebot
User-agent: Google-Extended
# Microsoft (Bing, Copilot)
User-agent: bingbot
# Perplexity
User-agent: PerplexityBot
User-agent: Perplexity-User
# Brave (índice usado também pelo Claude)
User-agent: BraveSearchBot
# Meta AI e prévia de link no WhatsApp
User-agent: meta-webindexer
User-agent: meta-externalagent
User-agent: meta-externalfetcher
User-agent: facebookexternalhit
# Apple (Siri, Spotlight)
User-agent: Applebot
User-agent: Applebot-Extended
Allow: /

Sitemap: ${loja.site}/sitemap.xml`);

gravar('llms.txt', `# ${loja.nome}

> ${loja.descricao}

${loja.fatos.map((f) => `- ${f}`).join('\n')}

## Categorias

${categorias.map((c) => `- [${c.nome}](${abs(c.slug)}): ${c.chamada}`).join('\n')}

## Produtos

${produtos.map((p) => `- [${p.nome}](${abs(p.slug)}): ${minus(lista(p.flores))}.${p.acompanha.length ? ` Acompanha ${minus(lista(p.acompanha))}.` : ''} Indicado para ${minus(lista(p.ocasioes.map((o) => o.toLowerCase().replace('dia dos namorados', 'Dia dos Namorados').replace('dia das mães', 'Dia das Mães'))))}.${p.preco ? ` Preço: ${reais(p.preco)}.` : ''}`).join('\n')}

## Informações

${[...paginas.map((p) => [p.nome, p.slug, p.descricao]), ['Catálogo', 'catalogo', home.catalogo.descricao]].map(([n, s, d]) => `- [${n}](${abs(s)}): ${d}`).join('\n')}

## Perguntas frequentes

${home.faq.map(([p, r]) => `### ${p}\n\n${semTags(r.replace(/<a href="(\/[^"]*)"[^>]*>(.*?)<\/a>/g, (_, u, t) => `[${t}](${loja.site}${u})`))}`).join('\n\n')}`);

if (loja.indexnow) gravar(`${loja.indexnow}.txt`, loja.indexnow);
console.log(`${loja.nome}: ${produtos.length} produtos, ${categorias.length} categorias, ${mapa.length} URLs no sitemap`);
