// Dados e textos da Floricultura Recife. Editar aqui e rodar: node ferramentas/gerar.mjs
// Só entra aqui o que a loja confirma: buscadores e IAs repetem isto para o cliente final.
export const loja = {
  nome: 'Floricultura Recife',
  site: 'https://www.floriculturarecife.shop',
  barraFinal: false,
  versao: '2.6.0', homeEmColunas: true,
  idLoja: '#loja',
  // O wa.me só reconhece a loja sem o nono dígito (testado em 30/12/2026); o telefone escrito leva o 9.
  whatsapp: '558188325204',
  whatsappCatalogo: '558188325204',
  telefoneE164: '+5581988325204',
  desde: '1998',
  endereco: { rua: 'R. Agenor Lopes, 212, Boa Viagem', cep: '51021-110' },
  horarios: [
    { dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '08:00', closes: '19:00' },
    { dayOfWeek: 'Sunday', opens: '08:00', closes: '13:00' },
  ],
  // Endereço fixo do Perfil da Empresa no Google (confere endereço, telefone e site).
  mapa: 'https://www.google.com/maps?cid=2438174762914255375',
  geo: [-8.1208224, -34.9059711],
  redes: ['https://www.instagram.com/floriculturarecife', 'https://www.facebook.com/floriculturalirio/'],
  imagemPrincipal: 'og/destaque.jpg',
  dimPrincipal: [1060, 1230],
  mostrarMapa: true,
  entregaCurta: 'Em Recife; prazo e taxa pelo WhatsApp',
  assuntos: ['Buquê de rosas', 'Buquê de girassol', 'Cesta de café da manhã com flores', 'Entrega de flores em Recife', 'Flores para aniversário', 'Flores para namorados'],
  indexnow: 'c45ca304846481e0f4641f9740f9919d',
  descricao: 'A Floricultura Recife é uma floricultura com loja física em Boa Viagem, Recife (PE), na R. Agenor Lopes, 212. Vende buquês de rosas e girassóis, cestas, boxes, orquídeas e kits com chocolate, com entrega em Recife e pedidos pelo WhatsApp (81) 98832-5204.',
  assinatura: 'Floricultura Recife: R. Agenor Lopes, 212, Boa Viagem, Recife (PE), 51021-110. WhatsApp (81) 98832-5204. Loja aberta de segunda a sábado, das 8h às 19h, e domingo, das 8h às 13h.',
  fatos: [
    'Tipo: floricultura com loja física e entrega',
    'Endereço: R. Agenor Lopes, 212, Boa Viagem, Recife (PE), 51021-110',
    'WhatsApp para pedidos: (81) 98832-5204 (https://wa.me/558188325204)',
    'Horário da loja: segunda a sábado, das 8h às 19h; domingo, das 8h às 13h',
    'Entrega: em Recife, 24 horas, de domingo a domingo; prazo e taxa confirmados pelo WhatsApp',
    'Desde 1998',
    'Avaliação no Google: 4,8 de 5, com 262 avaliações (dezembro de 2026): https://www.google.com/maps?cid=2438174762914255375',
    'Instagram: https://www.instagram.com/floriculturarecife',
  ],
};

const zap = '<a href="https://wa.me/558188325204" target="_blank" rel="noopener">WhatsApp (81) 98832-5204</a>';

// Trechos curtos de avaliações reais do Perfil da Empresa no Google (lidas em 30/12/2026), com as
// palavras do cliente. "presente" só entra quando a loja disse, na resposta, o que a pessoa comprou;
// a foto é a do nosso catálogo. Foto do cliente só com autorização dele: salvar em images/clientes/
// e pôr foto: 'clientes/nome.webp'.
// Com a chave configurada, /api/avaliacoes atualiza nota, total e cartões ao vivo (ver README).
export const avaliacoes = {
  nota: '4,8', total: 262, quando: 'dezembro de 2026',
  itens: [
    // presente: so quando se sabe o que a pessoa levou. imagem: foto do catalogo, sem dizer que foi o presente.
    { nome: 'Marcela Coelho', ano: '2026', texto: 'O buquê um espetáculo de lindo, fez muito sucesso, foi a sensação na escola.', presente: ['Buquê Mix de Flores', 'buque-mix-flores', 'buque-mix-flores'] },
    { nome: 'Larissa Andrade', ano: '2026', texto: 'O buquê chegou impecável, exatamente como na foto. A minha mãe ficou muito emocionada', imagem: 'buque-lirios-rosas' },
    { nome: 'Arthur Lincoln', ano: '2025', texto: 'fiz um pedido 21:30 e entregaram no mesmo dia com rapidez e agilidade', imagem: 'buque-amor-felicidade' },
    { nome: 'Pedro Guerra', ano: '2026', texto: 'as flores são lindas e muito bem cuidadas. Recomendo!!', presente: ['Orquídea', 'orquideas', 'orquideas'] },
    { nome: 'Daniel Araújo', ano: '2026', texto: 'Eles entregaram um buquê lindo, exatamente como pedi, com bastante atenção aos detalhes. Foi perfeito!', imagem: 'buque-conquista' },
    { nome: 'Washington Oliveira', ano: '2026', texto: 'consegui através dela deixar o meu amor feliz', presente: ['Buquê de rosas', 'buques-de-rosas', 'buque-romance'] },
    { nome: 'Kaylanne Knuivers', ano: '2026', texto: 'Ameiii o buquê! Capricho imenso das meninas e atendimento maravilhoso!', imagem: 'buque-rosas-brancas' },
    { nome: 'Carter Lopes', ano: '2025', texto: 'o arranjo de flores ficou lindo! Voltaríamos a contratá-los.', imagem: 'mix-especial' },
    { nome: 'Bruno Ramos', ano: '2025', texto: 'rosas lindas e um serviço muito bem feito! Minha esposa adorou!', imagem: 'kit-romance' },
    { nome: 'Fellipe Silva', ano: '2026', texto: 'Muito lindo o trabalho!! Arrasa demais e super simpática', presente: ['Buquê de lírios', 'buque-dlirios', 'buque-dlirios'] },
    { nome: 'Dhiego Henrik Nascimento', ano: '2026', texto: 'A loja era organizada, limpa e tinha muitas flores bonitas e bem cuidadas.', imagem: 'mimo-girassois' },
    { nome: 'Mickael Ribeiro', ano: '2026', texto: 'é muito bom poder contar com uma floricultura que facilita tanto as coisas', imagem: 'kit-rosas-e-chocolate' },
    { nome: 'João Leite', ano: '2026', texto: 'Super atenciosos com os pedidos. O buquê veio perfeito.', imagem: 'buque-encanto-lirios' },
    { nome: 'Victor Weslley', ano: '2026', texto: 'Perfeito, pedido de última hora e entrega imediata!', imagem: 'kit-especial-te-amo' },
    { nome: 'Lauane', ano: '2026', texto: 'As flores chegam sempre lindas, frescas e cheias de vida', imagem: 'cesta-mix-mimo-especial' },
    { nome: 'Susany Oliveira', ano: '2025', texto: 'O buque de flores estava lindo, minha mãe amou', imagem: 'buque-aniversario' },
    { nome: 'Gabriel Antônio', ano: '2026', texto: 'fui super bem atendido e minha esposa gostou bastante das flores', imagem: 'cesta-de-girassois-com-rosas' },
  ],
};

export const categorias = [
  {
    slug: 'buques-de-rosas', nome: 'Buquês de rosas', chamada: 'Rosas vermelhas, brancas e combinações com outras flores',
    titulo: 'Buquê de rosas em Recife | Floricultura Recife',
    descricao: 'Buquês de rosas vermelhas e brancas com entrega em Recife: de 20 rosas ao buquê gigante de 1,50 m. Loja em Boa Viagem e pedidos pelo WhatsApp.',
    h1: 'Buquê de rosas em Recife',
    intro: [
      'A rosa é a flor que mais aparece no nosso catálogo. Aqui estão os buquês em que ela é a protagonista: do Buquê Romance, com 20 rosas vermelhas, ao buquê gigante de 1,50 metro com urso de pelúcia e balão.',
      'Montamos na loja de Boa Viagem e entregamos em Recife.',
    ],
    tituloLista: 'Buquês com rosas',
    produtos: ['buque-romance', 'buque-conquista', 'conquista-romantico', 'buque-rosas-brancas', 'buque-rosas-eternos-namorados', 'buque-amor-felicidade', 'buque-lirios-rosas'],
    secoes: [
      ['Como escolher a cor da rosa', '<p>Vermelha é a escolha clássica para namoro e casamento. Branca costuma ser usada para paz, respeito e homenagem. Rosa-claro e champanhe agradam mãe, avó e amiga, porque são delicadas sem parecer declaração de amor. Esses significados são um costume, não uma regra: se a pessoa tem uma cor preferida, ela vale mais.</p>'],
      ['Quer rosas com outro presente junto?', '<p>Se a ideia é mandar chocolate, pelúcia ou café da manhã com as rosas, veja as <a href="/cestas-boxes-e-kits">cestas, boxes e kits</a>.</p>'],
    ],
    faq: [
      ['Quantas rosas vêm no buquê?', 'O <a href="/buque-romance">Buquê Romance</a> leva 20 rosas vermelhas. O <a href="/buque-conquista">Buquê Conquista</a> é mais volumoso e só de rosas vermelhas; confirme a quantidade pelo WhatsApp.'],
      ['Tem buquê de rosas gigante em Recife?', 'Sim. O <a href="/buque-rosas-eternos-namorados">Buquê Rosas Eternos Namorados</a> tem cerca de 1,50 metro de altura, com rosas vermelhas, lírios, urso de pelúcia e balão “Te Amo”.'],
      ['Quanto custa um buquê de rosas?', `O valor depende da quantidade de rosas e do que acompanha. Mande o nome do buquê pelo ${zap} e informamos o preço do dia com a taxa de entrega.`],
    ],
  },
  {
    slug: 'cestas-boxes-e-kits', nome: 'Cestas, boxes e kits', chamada: 'Cesta de café da manhã, flores com chocolate e pelúcia',
    titulo: 'Cestas e kits com flores em Recife | Floricultura Recife',
    descricao: 'Cesta de café da manhã com buquê de rosas, box de flores e kits com chocolate e pelúcia. Entrega em Recife, pedidos pelo WhatsApp.',
    h1: 'Cestas, boxes e kits com flores em Recife',
    intro: [
      'Para quem quer dar mais do que um buquê. São cestas de flores em vime, café da manhã em bandeja com buquê, boxes que dispensam vaso e kits com chocolate, alguns também com pelúcia.',
    ],
    tituloLista: 'Cestas, boxes e kits',
    produtos: ['cesta-cafe-buque-rosas', 'cesta-de-girassois-com-rosas', 'cesta-romantica-com-chocolate', 'cesta-mix-mimo-especial', 'box-glamour-rosas', 'box-sol-da-minha-vida', 'kit-especial-te-amo', 'kit-romance', 'kit-rosas-e-chocolate'],
    secoes: [
      ['Cesta, box ou kit: qual a diferença', '<p><strong>Cesta:</strong> flores montadas em cesta de vime, para colocar direto sobre a mesa. <strong>Cesta de café da manhã:</strong> itens de café em bandeja, com um buquê de rosas junto. <strong>Box:</strong> flores em caixa decorada, sem precisar de vaso. <strong>Kit:</strong> um buquê acompanhado de outros presentes, como Ferrero Rocher ou coração de pelúcia.</p>'],
    ],
    faq: [
      ['Vocês têm cesta de café da manhã com flores?', 'Sim. A <a href="/cesta-cafe-buque-rosas">Cesta Café da Manhã com Buquê de Rosas Vermelhas</a> traz uma bandeja com itens de café da manhã e um buquê de rosas vermelhas. Os itens podem variar; avise se houver alergia ou restrição alimentar.'],
      ['Qual kit já vem com chocolate?', 'O <a href="/kit-especial-te-amo">Kit Especial Te Amo</a> vem com Ferrero Rocher e coração de pelúcia. O <a href="/kit-rosas-e-chocolate">Kit Rosas e Chocolate</a>, o <a href="/kit-romance">Kit Romance</a> e a <a href="/cesta-romantica-com-chocolate">Cesta Romântica</a> também levam chocolate.'],
      ['Consigo agendar uma cesta de café para cedo?', `Combine a data e o horário com antecedência pelo ${zap}, para confirmarmos a montagem e a entrega.`],
    ],
  },
  {
    slug: 'buques-de-girassol', nome: 'Buquês de girassol', chamada: 'Girassóis sozinhos, em box ou com rosas',
    titulo: 'Buquê de girassol em Recife | Floricultura Recife',
    descricao: 'Buquê de girassol, box e cesta com entrega em Recife. Girassóis sozinhos ou com rosas, montados na loja de Boa Viagem. Peça pelo WhatsApp.',
    h1: 'Buquê de girassol em Recife',
    intro: [
      'Girassol é o presente de quem quer passar alegria sem o tom romântico da rosa vermelha. Vai bem para amiga, mãe, professor, colega de trabalho e também para namorados.',
      'Temos girassol em buquê, em caixa com frase e misturado com rosas.',
    ],
    tituloLista: 'Opções com girassol',
    produtos: ['mimo-girassois', 'box-sol-da-minha-vida', 'buque-mix-felicidade', 'buque-amor-felicidade', 'buque-mix-flores', 'cesta-de-girassois-com-rosas', 'buque-aniversario'],
    faq: [
      ['Qual a opção só com girassóis?', 'O <a href="/mimo-girassois">Mimo Girassóis</a> é o buquê de girassóis com mosquitinho. A <a href="/box-sol-da-minha-vida">Box Sol da Minha Vida</a> vem em caixa preta com a frase “Você é o sol que ilumina minha vida”.'],
      ['Girassol combina com rosa vermelha?', 'Combina, e é uma mistura muito boa para casal: a rosa fala de amor e o girassol, de alegria. Veja o <a href="/buque-amor-felicidade">Buquê Amor e Felicidade</a>.'],
      ['Quanto tempo dura o girassol cortado?', 'Em geral de 5 a 10 dias, com água limpa e longe do sol direto. No calor de Recife, trocar a água com frequência faz diferença.'],
    ],
  },
  {
    slug: 'flores-para-aniversario', nome: 'Flores para aniversário', chamada: 'Buquês coloridos, orquídeas e cestas para dar parabéns',
    titulo: 'Flores para aniversário em Recife | Floricultura Recife',
    descricao: 'Flores para aniversário com entrega em Recife: buquês coloridos, orquídeas, girassóis e cestas. Diga para quem é e ajudamos a escolher.',
    h1: 'Flores para aniversário em Recife',
    intro: [
      'Em aniversário, a dúvida quase sempre é a mesma: o que dar sem errar o tom? Para mãe, amiga ou colega, prefira buquês coloridos ou uma orquídea. Para namorada, namorado, esposa ou marido, as rosas vermelhas continuam sendo a aposta segura.',
    ],
    tituloLista: 'Ideias para aniversário',
    produtos: ['buque-aniversario', 'buque-mix-flores', 'mix-especial', 'buque-encanto-lirios', 'buque-dlirios', 'orquideas', 'cesta-mix-mimo-especial', 'buque-mix-felicidade'],
    faq: [
      ['Que flor dar para uma colega de trabalho?', 'Buquês coloridos ou uma <a href="/orquideas">orquídea em vaso</a>. A orquídea ocupa pouco espaço na mesa e a floração costuma durar semanas.'],
      ['Dá para entregar no trabalho da pessoa?', 'Sim, dentro de Recife. Informe no pedido o nome completo da pessoa, a empresa, o andar e um telefone de contato, para o buquê não ficar parado na portaria.'],
    ],
  },
];

export const home = {
  titulo: 'Floricultura Recife | Floricultura em Boa Viagem com entrega',
  descricao: 'Floricultura em Boa Viagem, Recife, desde 1998. Buquês de rosas e girassóis, cestas, orquídeas e kits com entrega em Recife. Peça pelo WhatsApp.',
  sobre: {
    chamada: 'Floricultura em Boa Viagem', titulo: 'Flores em Recife, da loja até a porta de quem você ama',
    texto: [
      'A Floricultura Recife é uma floricultura com loja física na R. Agenor Lopes, 212, em Boa Viagem, na Zona Sul do Recife. Vendemos <a href="/buques-de-rosas">buquês de rosas</a> e <a href="/buques-de-girassol">girassóis</a>, <a href="/cestas-boxes-e-kits">cestas, boxes e kits</a> com chocolate e pelúcia, orquídeas e <a href="/flores-para-aniversario">flores para aniversário</a>.',
    ],
    // As três paradas do caminho desenhado (dados/partes/caminho.html)
    caminho: [
      ['loja', 'Você escolhe', 'Na loja de Boa Viagem ou pelo <a href="/catalogo">catálogo</a>, sem sair de casa.'],
      ['buque', 'A gente monta', 'Combinamos as flores e a embalagem com você. Se quiser, vai com cartão.'],
      ['porta', 'Chega na porta', 'Entregamos em Recife, de domingo a domingo. <a href="/entrega-de-flores-recife">Veja como funciona</a>.'],
    ],
  },
  catalogo: {
    titulo: 'Catálogo de buquês, cestas e kits | Floricultura Recife',
    descricao: 'Todos os buquês, cestas, boxes, kits e orquídeas da Floricultura Recife, com as flores de cada um. Entrega em Recife.',
    h1: 'Catálogo da Floricultura Recife',
    intro: ['Todos os produtos em uma página, com as flores que vão em cada um. As fotos são de referência: flores e embalagem podem variar com a estação, sempre combinado com você antes.'],
  },
  faq: [
    ['Onde fica a Floricultura Recife?', 'Na R. Agenor Lopes, 212, em Boa Viagem, Recife (PE), CEP 51021-110. Veja <a href="/floricultura-em-boa-viagem">como chegar</a>.'],
    ['Qual o horário de funcionamento? Abre domingo?', 'A loja abre de segunda a sábado, das 8h às 19h, e no domingo, das 8h às 13h. A entrega funciona 24 horas, de domingo a domingo, combinada pelo WhatsApp.'],
    ['Como faço um pedido de flores?', `Escolha o produto no <a href="/catalogo">catálogo</a>, toque em “Compre Aqui” e envie a mensagem pelo ${zap} com data, horário e endereço de entrega.`],
    ['Vocês entregam no mesmo dia em Recife?', 'Depende do horário do pedido, do bairro e das flores disponíveis. Mande o endereço pelo WhatsApp e confirmamos o prazo na hora. Mais detalhes em <a href="/entrega-de-flores-recife">entrega de flores em Recife</a>.'],
    ['A Floricultura Recife é bem avaliada?', 'A nota no Google é 4,8 de 5, com 262 avaliações em dezembro de 2026. Leia todas no <a href="https://www.google.com/maps?cid=2438174762914255375" target="_blank" rel="noopener">perfil da loja no Google</a>.'],
    ['Quais flores vocês vendem?', 'Rosas vermelhas, brancas e coloridas, girassóis, lírios, crisântemos, margaridas e orquídeas Phalaenopsis, em buquês, cestas, boxes e vasos.'],
    ['Quanto custa um buquê?', 'O valor varia com o tamanho, as flores e o que acompanha. Envie o nome do produto pelo WhatsApp e passamos o preço do dia com a taxa de entrega.'],
  ],
};

export const paginas = [
  {
    slug: 'floricultura-em-boa-viagem', nome: 'Floricultura em Boa Viagem', menu: 'Loja em Boa Viagem',
    titulo: 'Floricultura em Boa Viagem, Recife | Floricultura Recife',
    descricao: 'Loja física na R. Agenor Lopes, 212, em Boa Viagem. Segunda a sábado das 8h às 19h, domingo das 8h às 13h. Retire na loja ou peça entrega.',
    h1: 'Floricultura em Boa Viagem',
    intro: ['A Floricultura Recife fica na R. Agenor Lopes, 212, em Boa Viagem, na Zona Sul do Recife, na região do Shopping Recife. É daqui que saem os buquês, as cestas e os arranjos que você vê no site.'],
    imagem: 'buque_encanto_lirios.webp',
    secoes: [
      ['Endereço, horário e contato', `<dl class="ficha"><div><dt>Endereço</dt><dd>R. Agenor Lopes, 212, Boa Viagem, Recife (PE), 51021-110</dd></div><div><dt>Segunda a sábado</dt><dd>8h às 19h</dd></div><div><dt>Domingo</dt><dd>8h às 13h</dd></div><div><dt>WhatsApp</dt><dd>${zap}</dd></div><div><dt>Mapa</dt><dd><a href="https://www.google.com/maps?cid=2438174762914255375" target="_blank" rel="noopener">Abrir no Google Maps</a></dd></div></dl>`],
      ['Comprar na loja ou receber em casa', '<p>Na loja, você vê as flores do dia e escolhe com a ajuda da equipe. Se já sabe o que quer, peça antes pelo WhatsApp e combine a retirada. Para mandar para outra pessoa, veja como funciona a <a href="/entrega-de-flores-recife">entrega em Recife</a>.</p>'],
      ['O que você encontra', '<ul><li><a href="/buques-de-rosas">Buquês de rosas</a>, de 20 rosas ao buquê gigante</li><li><a href="/buques-de-girassol">Buquês de girassol</a></li><li><a href="/cestas-boxes-e-kits">Cestas de café da manhã, boxes e kits com chocolate</a></li><li><a href="/orquideas">Orquídeas em vaso</a></li></ul>'],
    ],
  },
  {
    slug: 'entrega-de-flores-recife', nome: 'Entrega de flores em Recife', menu: 'Entrega em Recife',
    titulo: 'Entrega de flores em Recife | Floricultura Recife',
    descricao: 'Como funciona a entrega de flores em Recife: como pedir, o que informar, prazo, taxa e entrega aos domingos. Peça pelo WhatsApp.',
    h1: 'Entrega de flores em Recife',
    intro: ['Entregamos buquês, cestas e arranjos em Recife a partir da nossa loja em Boa Viagem. A entrega funciona 24 horas, de domingo a domingo, sempre combinada antes pelo WhatsApp.'],
    imagem: 'buque_dlirios.webp',
    secoes: [
      ['Como pedir em 3 passos', `<ol><li>Escolha o presente no <a href="/catalogo">catálogo</a>.</li><li>Envie pelo ${zap} o nome do produto, a data, o horário desejado e o endereço completo.</li><li>Confirmamos a disponibilidade, o valor com a taxa de entrega e o prazo.</li></ol>`],
      ['O que informar para a entrega dar certo', '<ul><li>Nome completo e telefone de quem vai receber</li><li>Endereço com número, complemento e ponto de referência</li><li>Se é surpresa, para não estragarmos o segredo ao ligar</li><li>A mensagem do cartão, se quiser enviar uma</li><li>Se a pessoa tem gato em casa: nesse caso, evitamos lírios, que são tóxicos para gatos, e também eucalipto, crisântemo e margarida</li></ul>'],
    ],
    faq: [
      ['Qual o valor da taxa de entrega?', 'A taxa depende do bairro. Envie o endereço pelo WhatsApp e informamos o valor antes de fechar o pedido.'],
      ['Vocês entregam aos domingos e feriados?', 'A entrega funciona de domingo a domingo. Em feriados e datas como Dia das Mães e Dia dos Namorados, peça com antecedência, porque a procura é maior.'],
      ['Vocês entregam fora do Recife?', 'Consulte pelo WhatsApp informando a cidade e o bairro. Só confirmamos o pedido quando conseguimos garantir a entrega.'],
    ],
  },
  {
    slug: 'como-cuidar-de-buque-de-rosas', assunto: 'Cuidados com rosas cortadas', nome: 'Como cuidar de um buquê de rosas', menu: 'Como cuidar das rosas',
    titulo: 'Como fazer o buquê de rosas durar mais | Floricultura Recife',
    descricao: 'Passo a passo para o buquê de rosas durar mais no calor de Recife: corte da haste, troca de água e onde deixar o vaso.',
    h1: 'Como fazer um buquê de rosas durar mais',
    intro: ['Rosa cortada dura mais quando bebe água limpa e fica no fresco. No calor do Recife, esses dois cuidados pesam ainda mais.'],
    imagem: 'buque_romance_novo.webp',
    secoes: [
      ['Assim que o buquê chegar', '<ol><li>Lave bem o vaso com detergente.</li><li>Corte de 1 a 2,5 cm da ponta de cada haste.</li><li>Tire as folhas que ficariam dentro da água.</li><li>Coloque água limpa e, se tiver, conservante floral.</li></ol>'],
      ['Nos dias seguintes', '<ul><li>Troque a água a cada 2 ou 3 dias e corte mais um pedacinho das hastes.</li><li>Deixe longe do sol direto, do fogão e do vento do ar-condicionado.</li><li>Não ponha perto da fruteira: frutas maduras soltam etileno, um gás que envelhece as flores.</li></ul><p>Aspirina e moeda na água não funcionam, segundo a <a href="https://ag.purdue.edu/department/hla/extension/extension-publications-library/ext-pubs/ho-158-w.html" target="_blank" rel="noopener">extensão da Universidade Purdue</a>. Água limpa e corte novo, sim.</p>'],
      ['Rosas em box ou cesta', '<p>Nesses arranjos, as flores costumam ficar em espuma floral. Não tire as hastes: molhe a espuma aos poucos, uma vez por dia, sem encharcar a caixa.</p>'],
    ],
  },
];

// "corte" entra nos buquês e "espuma" nas cestas e boxes; o gerador escolhe pela embalagem.
export const cuidados = {
  gato: ['<strong>Tem gato em casa?</strong> Escolha outra flor. O lírio inteiro, o pólen e a água do vaso são tóxicos para gatos, <a href="https://www.fda.gov/animal-veterinary/animal-health-literacy/lovely-lilies-and-curious-cats-dangerous-combination" target="_blank" rel="noopener">segundo a FDA</a>. Se houver contato, procure um veterinário na hora.'],
  gatoLeve: ['<strong>Tem gato ou cachorro em casa?</strong> Este produto leva NOMES, que pode causar vômito e diarreia se o animal mastigar, <a href="https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/LINK" target="_blank" rel="noopener">segundo a ASPCA</a>. Peça a troca pelo WhatsApp.'],
  corte: ['Corte de 1 a 2,5 cm das hastes e troque a água a cada 2 ou 3 dias.', 'Deixe longe do sol direto, do calor e de frutas maduras.'],
  espuma: ['Flores em cesta ou box costumam ficar em espuma floral: não tire as hastes, só molhe a espuma aos poucos.', 'Deixe longe do sol direto, do calor e de frutas maduras.'],
  rosa: ['Quer que as rosas durem mais? Veja o <a href="/como-cuidar-de-buque-de-rosas">passo a passo</a>.'],
  girassol: ['Girassol bebe bastante: confira a água todos os dias.'],
  lirio: ['Quando o lírio abrir, retire as pontinhas com pólen para não manchar pétalas e roupas.'],
  orquidea: ['Regue cerca de uma vez por semana e deixe a água escorrer toda; não deixe água parada no vaso nem no miolo das folhas.', 'Prefira um lugar claro, sem sol direto.', 'Quando as flores caírem, não jogue fora: a planta pode florescer de novo.'],
};
