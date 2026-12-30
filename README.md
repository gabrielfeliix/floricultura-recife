# Floricultura Recife

Site estático de https://www.floriculturarecife.shop, publicado na Vercel.

## Como o site é montado

As páginas de produto, categoria e conteúdo são HTML pronto, geradas a partir de dois arquivos:

- `dados/produtos.json`: um bloco por produto (nome, flores, embalagem, ocasiões, texto, foto)
- `dados/site.mjs`: dados da loja, categorias, páginas de conteúdo e perguntas frequentes

Depois de editar qualquer um deles:

```
node ferramentas/gerar.mjs
```

O comando reescreve as pastas das páginas, os trechos `gerado:` da `index.html`, `404.html`, `sitemap.xml`, `robots.txt` e `llms.txt`. **Não edite esses arquivos à mão**, a próxima geração apaga a mudança. Cabeçalho, rodapé e estilos comuns ficam em `dados/partes/`. O restante da `index.html` é editado normalmente.

Não há dependências para instalar, só o Node. As pastas `dados/` e `ferramentas/` não vão para o ar (`.vercelignore`).

## Adicionar um produto

1. Foto `.webp` 600x800 em `images/` e uma cópia `.jpg` com o mesmo nome em `images/og/`.
2. Novo bloco em `dados/produtos.json`, com `slug` sem acento (vira o endereço `/slug`).
3. `node ferramentas/gerar.mjs`

O card na home, a categoria, o catálogo, o sitemap e o llms.txt são atualizados juntos.

Para publicar preço, basta `"preco": 189.9` no produto: ele aparece na página e nos dados estruturados.

## Depois de publicar

```
node ferramentas/indexnow.mjs
```

Avisa Bing e outros buscadores das páginas que mudaram desde o último envio (na primeira vez, ou com `--todas`, envia o site inteiro). O Google não usa IndexNow: nele, o sitemap é enviado pelo Search Console.

## Ao mexer em CSS ou JS

Suba `versao` em `dados/site.mjs`, gere de novo e suba o `CACHE_NAME` do `sw.js`. Sem isso, quem já visitou continua com o arquivo antigo.

Os arquivos são `base.css`, `conteudo.css`, `visual.css` e `site.js`. **Não volte aos nomes `styles.css` e `script.js`:** o `sw.js` do site antigo (v9) continua instalado em celulares que já tinham entrado no site, ignora o `?v=` e entrega as cópias antigas desses dois nomes. Foi o que deixou a página sem animações e com as setas paradas em 30/12/2026.

Nada pode depender do JavaScript para aparecer. Só se esconde algo com a regra começando por `.js`, classe que o `estilos.html` coloca no `<html>` e tira se o `site.js` falhar ou passar de 4 s.

## Endereços antigos

Os produtos eram `/produto?id=...`, todos com o mesmo HTML. O `vercel.json` redireciona cada um para a página nova. Não remova esses redirecionamentos: há links antigos em buscadores e conversas de WhatsApp.

## WhatsApp

O link `wa.me` usa `558188325204`, sem o nono dígito, porque é assim que o WhatsApp reconhece a loja. O número escrito leva o 9.

## Avaliações do Google

As avaliações que estão no HTML ficam em `avaliacoes`, no `dados/site.mjs`, e foram copiadas do Perfil da Empresa. É o que buscadores e IAs leem.

Para nota, total e avaliações recentes aparecerem sozinhos:

1. No Google Cloud, criar um projeto com faturamento, ativar "Places API (New)" e criar uma chave restrita a essa API.
2. Em Cotas, limitar a Places API a 30 consultas por dia. Assim fica dentro das 1.000 grátis por mês.
3. Na Vercel, criar a variável `GOOGLE_PLACES_KEY` (nunca no código) e publicar de novo.

Passou da cota ou deu erro, o site volta a mostrar as avaliações do HTML. O Google devolve no máximo 5 avaliações por consulta e não permite guardá-las.

## Camada visual

Fica toda em `visual.css` (papel, estampa, letra cursiva, hero, seções), carregada depois de `base.css` e `conteudo.css`.

- **Voltar ao visual anterior:** `git checkout antes-do-visual -- .`, apagar `visual.css` e rodar `node ferramentas/gerar.mjs`. A marca `antes-do-visual` é local, e há uma cópia em `../_versoes/recife-antes-do-visual-2026-12-30`.
- **Rosa de frases:** `images/rosa-de-frases.mp4` foi feita com o [FORM//FLUX](https://github.com/Sxnjiq/formflux) (licença MIT, Copyright (c) 2026 Sxnjiq). As letras são frases de cartão. De 0 a 10 s ela nasce; de 10 a 18 s é a volta, que termina no quadro em que começou; o resto repete o início da volta, para o `site.js` trocar um vídeo pelo outro com os dois no mesmo quadro. Para refazer: `python rosa.py PASTA_DO_FORMFLUX trecho vinho saida.mkv 0 540` e juntar os quadros 300 a 341 no fim com o ffmpeg (quadros-chave em 0, 10 e 18 s).
- **Caminho da loja até a porta:** os desenhos ficam em `dados/partes/caminho.html` e os textos em `home.sobre.caminho`, no `dados/site.mjs`.
- **Letra F:** a cursiva é a Alex Brush, mas o F vem da Allura (o da Alex Brush parece um H).

## Mapa do celular

Até 992 px de largura o mapa é um desenho próprio (`images/mapa-loja.svg`), que abre o Google Maps ao toque; no computador é o do Google. Para refazer: `python ferramentas/mapa/mapa.py`. Os dados são do OpenStreetMap e o crédito "© OpenStreetMap" é obrigatório.

## Depoimentos

Em `dados/site.mjs`: `presente` só quando se sabe o que a pessoa levou; `imagem` é uma foto do catálogo, sem legenda no site.
