/**
 * Floricultura Recife - Luxury Aesthetic
 * Scroll Animations using Intersection Observer
 */

// Cada parte roda separada: se uma falhar, as outras continuam e nada fica escondido (sem a classe
// "js" no <html>, o CSS mostra tudo pronto).
function tentar(parte) {
    try { parte(); } catch (e) { console.error(e); document.documentElement.classList.remove('js'); }
}

document.addEventListener('DOMContentLoaded', () => tentar(() => {
    
    // Select all elements that should be animated
    const animatedElements = document.querySelectorAll('.animate-fade-up, .animate-fade-in');
    
    // Options for the Intersection Observer
    const observerOptions = {
        root: null, // use the viewport as root
        rootMargin: '0px 0px 60px 0px', // comeca um pouco antes de entrar na tela, para ninguem ver o vazio
        threshold: 0
    };
    
    // Create the Intersection Observer
    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add the 'in-view' class to trigger the CSS animation
                entry.target.classList.add('in-view');
                
                // Optional: Stop observing once the animation has been triggered
                // to prevent it from animating again when scrolling back up
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Start observing each animated element
    animatedElements.forEach(element => {
        observer.observe(element);
    });

    // Auto-scroll for the Google reviews slider
    const slider = document.querySelector('.reviews-slider');
    if (slider) {
        let isDown = false;
        let startX;
        let scrollLeft;

        // Drag to scroll functionality
        slider.addEventListener('mousedown', (e) => {
            isDown = true;
            slider.classList.add('active');
            startX = e.pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
        });

        slider.addEventListener('mouseleave', () => {
            isDown = false;
            slider.classList.remove('active');
        });

        slider.addEventListener('mouseup', () => {
            isDown = false;
            slider.classList.remove('active');
        });

        slider.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - slider.offsetLeft;
            const walk = (x - startX) * 1.5; // scroll speed multiplier
            slider.scrollLeft = scrollLeft - walk;
        });

    }

    // Products Slider/Carousel (Page-based, hardware accelerated)
    const prodTrack = document.querySelector('.products-slider-track');
    const prodOuter = document.querySelector('.products-slider-outer');
    const prodWrapper = document.querySelector('.products-slider-wrapper');
    const prodPagination = document.querySelector('.products-pagination');

    if (prodTrack && prodOuter && prodWrapper && prodPagination) {
        const prevBtn = document.querySelector('.slider-controls-wrapper .slider-arrow.prev');
        const nextBtn = document.querySelector('.slider-controls-wrapper .slider-arrow.next');
        const pages = Array.from(prodTrack.querySelectorAll('.slider-page'));

        let currentPage = 0;
        const savedPage = sessionStorage.getItem('productsSliderPage');
        if (savedPage !== null) {
            currentPage = parseInt(savedPage, 10);
        }
        const totalPages = pages.length;

        // Generate pagination dots
        const generateDots = () => {
            prodPagination.innerHTML = '';
            for (let i = 0; i < totalPages; i++) {
                const dot = document.createElement('span');
                dot.classList.add('page-dot');
                if (i === 0) dot.classList.add('active');
                dot.addEventListener('click', () => {
                    scrollToPage(i);
                });
                prodPagination.appendChild(dot);
            }
        };

        const updateUI = () => {
            // Update active dots
            const dots = prodPagination.querySelectorAll('.page-dot');
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentPage);
            });

            // Update arrow state
            if (prevBtn) prevBtn.disabled = currentPage === 0;
            if (nextBtn) nextBtn.disabled = currentPage === totalPages - 1;
        };

        // Com o catalogo chegando na tela, a pagina atual e a proxima ja ficam prontas: a seta nao mostra vazio.
        let perto = false;
        const preparar = () => {
            if (!perto) return;
            pages.slice(currentPage, currentPage + 2).forEach((p) => {
                p.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
                p.querySelectorAll('.animate-fade-up').forEach((c) => { if (p !== pages[currentPage] || currentPage) c.classList.add('in-view'); });
            });
        };
        const chegando = new IntersectionObserver((e) => {
            if (!e.some((x) => x.isIntersecting)) return;
            chegando.disconnect(); perto = true; preparar();
        }, { rootMargin: '500px' });
        chegando.observe(prodOuter);

        const scrollToPage = (pageIndex) => {
            currentPage = Math.max(0, Math.min(pageIndex, totalPages - 1));
            sessionStorage.setItem('productsSliderPage', currentPage);
            prodTrack.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
            prodTrack.style.transform = `translate3d(${-currentPage * 100}%, 0, 0)`;
            updateUI();
            preparar();
        };

        // Arrow click listeners
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentPage > 0) scrollToPage(currentPage - 1);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (currentPage < totalPages - 1) scrollToPage(currentPage + 1);
            });
        }

        // Touch & Mouse Drag Swipe functionality disabled (navigation only via buttons/dots)

        // Initialize UI
        generateDots();
        scrollToPage(currentPage);

        // Resize behavior
        window.addEventListener('resize', () => {
            // Re-align slider to current page index instantly
            prodTrack.style.transition = 'none';
            prodTrack.style.transform = `translate3d(${-currentPage * 100}%, 0, 0)`;
        });

        // Guarda o produto clicado (o href do card, ex.: "/buque-romance") para,
        // ao voltar à home, rolar direto até ele.
        prodWrapper.addEventListener('click', (e) => {
            const link = e.target.closest('.product-card a[href]');
            if (link) {
                sessionStorage.setItem('clickedProductId', link.getAttribute('href'));
            }
        });

        // Rola de forma instantânea até o card do produto ao retornar para evitar qualquer animação de rolagem
        const clickedProductId = sessionStorage.getItem('clickedProductId');
        if (clickedProductId) {
            sessionStorage.removeItem('clickedProductId');
            
            // Desativa temporariamente a rolagem suave do documento para garantir um salto instantâneo e sem animações
            const htmlEl = document.documentElement;
            htmlEl.style.scrollBehavior = 'auto';

            setTimeout(() => {
                const targetLink = Array.from(document.querySelectorAll('#produtos .product-card a[href]'))
                    .find((a) => a.getAttribute('href') === clickedProductId);
                if (targetLink) {
                    const card = targetLink.closest('.product-card');
                    if (card) {
                        card.scrollIntoView({ behavior: 'auto', block: 'center' });
                    } else {
                        const prodSection = document.getElementById('produtos');
                        if (prodSection) {
                            prodSection.scrollIntoView({ behavior: 'auto' });
                        }
                    }
                } else {
                    const prodSection = document.getElementById('produtos');
                    if (prodSection) {
                        prodSection.scrollIntoView({ behavior: 'auto' });
                    }
                }
                
                // Restaura o comportamento de rolagem suave padrão para as navegações internas da página
                setTimeout(() => {
                    htmlEl.style.scrollBehavior = '';
                }, 50);
            }, 50);
        }
    }

    // Mobile Nav Toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
        
        // Close menu when clicking a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    // --- Optimized Image Loading (Anti-Jank / Shimmer parent toggle) ---
    const handleImageLoad = (img) => {
        img.classList.add('loaded');
        img.removeAttribute('loading'); // Evita que navegadores modernos descarreguem a imagem da memória ao rolar a página
        const parent = img.closest('.product-image, .hero-image-wrapper, .about-image-wrapper, .product-detail-image-frame');
        if (parent) {
            parent.classList.add('loaded-parent');
        }
    };

    // Global load capture listener to handle static & dynamic images
    document.addEventListener('load', (e) => {
        if (e.target && e.target.tagName === 'IMG') {
            handleImageLoad(e.target);
        }
    }, true);

    // Initial check for already cached/completed images
    document.querySelectorAll('img').forEach(img => {
        if (img.complete) {
            handleImageLoad(img);
        } else {
            // Backup listener if capture doesn't fire for some reason
            img.addEventListener('load', () => handleImageLoad(img));
            img.addEventListener('error', () => handleImageLoad(img)); // Reveal on error too to not break layout
        }
    });

    // --- FIX FOR IOS SAFARI BFCache GLITCHES (White button & floating gray boxes) ---
    // When returning from WhatsApp (or any external link), Safari often restores the page 
    // from memory with broken compositor layers and stuck :hover states.
    window.addEventListener('pagehide', () => {
        // Remove focus to prevent sticky hover states on buttons
        if (document.activeElement) {
            document.activeElement.blur();
        }
    });

    window.addEventListener('pageshow', (event) => {
        if (event.persisted) {
            // Force a complete browser repaint to fix detached layers ("telinha no meio")
            document.body.style.display = 'none';
            document.body.offsetHeight; // trigger reflow
            document.body.style.display = '';
        }
    });
}));

// Register Service Worker for offline support & offline caching
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(reg => console.log('Service Worker registrado com sucesso!', reg.scope))
            .catch(err => console.warn('Falha ao registrar o Service Worker:', err));
    });
}

// Mantem o ano do rodape sempre atual (o HTML ja traz um valor de partida)
tentar(() => {
    var el = document.getElementById('ano-atual');
    if (el) el.textContent = new Date().getFullYear();
});

// Avaliacoes do Google ao vivo: so consulta quando a secao esta chegando na tela.
// Se a consulta nao estiver configurada ou falhar, ficam as que ja estao no HTML.
tentar(() => {
    const lista = document.getElementById('avaliacoes-google');
    if (!lista || !('IntersectionObserver' in window)) return;
    const el = (tag, classe, texto) => {
        const e = document.createElement(tag);
        if (classe) e.className = classe;
        if (texto) e.textContent = texto;
        return e;
    };
    const link = (url, texto, classe) => {
        const a = el('a', classe, texto);
        if (/^https:\/\//.test(url || '')) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
        return a;
    };
    // Quem vem do Google ao vivo tambem ganha um buque do catalogo, um diferente por cartao.
    const fotos = (lista.dataset.fotos || '').split(' ').filter(Boolean);
    const fotoDe = (i) => {
        if (!fotos.length) return el('div', 'cartao-envelope');
        const caixa = el('div', 'cartao-foto'), img = el('img');
        img.alt = ''; img.width = 600; img.height = 800; img.loading = 'lazy'; img.draggable = false;
        img.src = fotos[i % fotos.length];
        caixa.append(img);
        return caixa;
    };
    const cartao = (a, i) => {
        const f = el('figure', 'google-review-card cartao-cliente cartao-vivo');
        const papel = el('div', 'cartao-papel');
        const foto = el('div', 'user-avatar avatar-pic', (a.nome || 'G')[0]);
        if (/^https:\/\//.test(a.foto || '')) {
            const rosto = el('img');
            rosto.alt = ''; rosto.width = 34; rosto.height = 34; rosto.referrerPolicy = 'no-referrer';
            rosto.onload = () => foto.replaceChildren(rosto);
            rosto.src = a.foto;
        }
        const estrelas = el('div', 'card-stars', '★'.repeat(a.estrelas) + '☆'.repeat(5 - a.estrelas));
        estrelas.setAttribute('role', 'img');
        estrelas.setAttribute('aria-label', a.estrelas + ' de 5 estrelas');
        const quem = el('figcaption');
        quem.append(foto, link(a.perfil, a.nome, 'user-name'), el('span', 'review-date', a.quando));
        papel.append(estrelas, el('blockquote', 'review-text', a.texto), quem, link(a.link, 'Ler no Google Maps', 'review-link'));
        f.append(fotoDe(i), papel);
        return f;
    };
    const obs = new IntersectionObserver((entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        obs.disconnect();
        fetch('/api/avaliacoes').then((r) => (r.status === 200 ? r.json() : null)).then((d) => {
            if (!d || !d.nota || !d.total) return;
            document.getElementById('nota-google').textContent = d.nota.toLocaleString('pt-BR', { minimumFractionDigits: 1 });
            document.getElementById('total-google').textContent = d.total.toLocaleString('pt-BR');
            document.querySelectorAll('[data-nota]').forEach((e) => { e.textContent = document.getElementById('nota-google').textContent; });
            document.querySelectorAll('[data-total]').forEach((e) => { e.textContent = document.getElementById('total-google').textContent; });
            const vivos = d.itens.filter((a) => a.nome);
            lista.querySelectorAll('[data-autor]').forEach((c) => {
                if (vivos.some((a) => a.nome === c.dataset.autor)) c.remove();
            });
            lista.prepend(...vivos.map(cartao));
            lista.scrollLeft = 0;
        }).catch(() => {});
    }, { rootMargin: '300px' });
    obs.observe(lista);
});

// Desenhos em traco (o caminho da loja ate a porta): crescem quando entram na tela.
tentar(() => {
    const itens = document.querySelectorAll('[data-cresce]');
    if (!itens.length) return;
    if (!('IntersectionObserver' in window)) return document.documentElement.classList.remove('js');
    const obs = new IntersectionObserver((e) => e.forEach((x) => {
        if (x.isIntersecting) { obs.unobserve(x.target); x.target.classList.add('cresceu'); }
    }), { threshold: matchMedia('(max-width: 768px)').matches ? 0.08 : 0.3 });
    itens.forEach((e) => obs.observe(e));
});

// Rosa de frases (video feito com o FORM//FLUX, github.com/Sxnjiq/formflux, licenca MIT).
// Um arquivo so: de 0 a 10 s ela nasce; de 10 a 18 s e a volta, que termina no quadro em que
// comecou; o resto repete o inicio da volta. Dois videos se revezam: o de baixo entra em sintonia
// com o de cima durante essa sobra e so entao passa para a frente, com os dois no mesmo quadro.
tentar(() => {
    const rosa = document.querySelector('.rosa-frases');
    if (!rosa) return;
    const INICIO = 10, VOLTA = 8, FIM = INICIO + VOLTA;
    // A foto ja esta no HTML. Voltar para ela e so tirar os videos da frente.
    const foto = () => {
        rosa.classList.remove('viva', 'nasce');
        rosa.querySelectorAll('video').forEach((v) => v.remove());
    };
    const economiza = navigator.connection && navigator.connection.saveData;
    if (economiza || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return foto();

    let frente, tras, juntos = 0, visivel = false, pedido = 0, parado = false;
    const desistir = () => { parado = true; cancelAnimationFrame(pedido); foto(); };
    const tocar = (v) => {
        const p = v.play();
        // Pausar no meio do play() tambem rejeita; so desiste se o aparelho proibe tocar sozinho.
        if (p) p.catch((e) => { if (e.name === 'NotAllowedError') desistir(); });
    };
    const novo = (src) => {
        const v = document.createElement('video');
        v.muted = true; v.playsInline = true; v.preload = 'auto';
        v.width = 640; v.height = 992;
        v.setAttribute('aria-hidden', 'true');
        v.addEventListener('error', desistir);
        v.src = src;
        // Quadro que esta mesmo na tela (o currentTime corre na frente do que aparece).
        v.quadro = () => v.currentTime;
        if (v.requestVideoFrameCallback) {
            let q = -1;
            const ver = (agora, m) => { q = m.mediaTime; v.requestVideoFrameCallback(ver); };
            v.requestVideoFrameCallback(ver);
            v.quadro = () => q;
        }
        return v;
    };
    const trocar = () => {
        juntos = 0;
        frente.style.zIndex = 0; tras.style.zIndex = 1;
        [frente, tras] = [tras, frente];
        frente.playbackRate = 1;
        tras.pause(); tras.currentTime = INICIO;
    };
    const passo = () => {
        if (parado || !visivel) return;
        pedido = requestAnimationFrame(passo);
        if (frente.currentTime < FIM || tras.readyState < 2 || tras.seeking) return;
        if (tras.paused) return tocar(tras);
        // Troca so quando os dois mostram o mesmo quadro, com o de baixo ja embalado.
        const dif = frente.quadro() - VOLTA - tras.quadro();
        juntos = Math.abs(dif) < 0.04 ? juntos + 1 : 0;
        if (juntos > 8 && Math.abs(dif) < 0.01) return trocar();
        if (frente.ended) { // aba travada: alinha de uma vez no quadro que esta na tela
            tras.addEventListener('seeked', trocar, { once: true });
            tras.currentTime = frente.currentTime - VOLTA;
            return;
        }
        // Longe: corre atras. Perto: um empurrao minimo, ate os quadros coincidirem.
        const ritmo = Math.abs(dif) < 0.01 ? 1 : juntos ? 1 + Math.sign(dif) * 0.08 : Math.min(1.6, Math.max(0.6, 1 + dif * 4));
        if (Math.abs(tras.playbackRate - ritmo) > 0.03) tras.playbackRate = ritmo;
    };
    // Se em 1 s o video nao saiu do lugar, a foto volta; ele so reaparece quando estiver andando.
    let vigia = 0;
    const vigiar = () => {
        clearTimeout(vigia);
        const t = frente.currentTime;
        vigia = setTimeout(() => {
            if (parado || !visivel || document.hidden || frente.currentTime !== t) return;
            rosa.classList.remove('viva', 'nasce');
            frente.addEventListener('timeupdate', () => rosa.classList.add('viva'), { once: true });
        }, 1000);
    };
    const andar = () => {
        if (!frente || parado) return;
        cancelAnimationFrame(pedido);
        if (visivel) { if (!frente.ended) tocar(frente); passo(); vigiar(); } else { frente.pause(); tras.pause(); }
    };
    const perto = new IntersectionObserver((e) => {
        if (!e.some((x) => x.isIntersecting)) return;
        perto.disconnect();
        fetch(rosa.dataset.video).then((r) => { if (!r.ok) throw r; return r.blob(); }).then((b) => {
            const src = URL.createObjectURL(b);
            frente = novo(src); tras = novo(src);
            frente.style.zIndex = 1; tras.style.zIndex = 0;
            tras.addEventListener('loadedmetadata', () => { tras.currentTime = INICIO; }, { once: true });
            rosa.append(tras, frente);
            if (visivel) {
                // Chegou tarde: a foto ja esta sendo vista. O video comeca no quadro igual ao dela e entra por cima.
                frente.addEventListener('loadedmetadata', () => { frente.currentTime = INICIO; }, { once: true });
                frente.addEventListener('timeupdate', function entra() {
                    if (frente.paused || frente.currentTime <= INICIO) return;
                    this.removeEventListener('timeupdate', entra);
                    rosa.classList.add('viva');
                });
            } else {
                rosa.classList.add('viva', 'nasce');
            }
            andar();
        }).catch(foto);
    }, { rootMargin: '1600px' });
    perto.observe(rosa);
    new IntersectionObserver((e) => { visivel = e[e.length - 1].isIntersecting; andar(); }, { threshold: 0.2 }).observe(rosa);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) andar(); });
});

// Acoes sociais no celular: os cartoes passam sozinhos e dao a volta sem pular. Ha uma copia de
// cada cartao antes e depois dos originais; ao parar numa copia, a lista volta ao original igual.
tentar(() => {
    const lista = document.querySelector('.social-projects-grid');
    const pontos = document.querySelector('.acoes-pontos');
    if (!lista || !pontos) return;
    const itens = [...lista.children], n = itens.length;
    const celular = matchMedia('(max-width: 768px)'), calmo = matchMedia('(prefers-reduced-motion: reduce)');
    const copia = (e) => { const c = e.cloneNode(true); c.classList.add('copia'); c.setAttribute('aria-hidden', 'true'); return c; };
    lista.prepend(...itens.map(copia));
    lista.append(...itens.map(copia));
    const todos = [...lista.children];
    const botoes = itens.map((e, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Ver ' + e.querySelector('h3').textContent);
        b.addEventListener('click', () => { ir(n + i); esperar(9000); });
        return b;
    });
    pontos.replaceChildren(...botoes);

    let atual = n, tempo = 0, parou = 0, visivel = false, tocando = false;
    const alvo = (i) => todos[i].offsetLeft - lista.offsetLeft - (lista.clientWidth - todos[i].offsetWidth) / 2;
    const marcar = () => botoes.forEach((b, i) => (i === atual % n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    const ir = (i, suave = true) => {
        atual = Math.max(0, Math.min(i, todos.length - 1));
        lista.scrollTo({ left: alvo(atual), behavior: suave && !calmo.matches ? 'smooth' : 'instant' });
        marcar();
    };
    const esperar = (ms) => {
        clearTimeout(tempo);
        if (!visivel || tocando || calmo.matches || !celular.matches || document.hidden) return;
        tempo = setTimeout(() => { ir(atual + 1); esperar(4500); }, ms);
    };
    const assentar = () => {
        if (tocando || !celular.matches) return;
        const meio = lista.scrollLeft;
        atual = todos.reduce((m, _, i) => (Math.abs(alvo(i) - meio) < Math.abs(alvo(m) - meio) ? i : m), 0);
        if (atual < n || atual >= 2 * n) ir(n + (atual % n), false); else marcar();
    };
    lista.addEventListener('scroll', () => { clearTimeout(parou); parou = setTimeout(assentar, 140); }, { passive: true });
    lista.addEventListener('touchstart', () => { tocando = true; clearTimeout(tempo); }, { passive: true });
    ['touchend', 'touchcancel'].forEach((e) => lista.addEventListener(e, () => {
        tocando = false;
        clearTimeout(parou); parou = setTimeout(assentar, 140);
        esperar(9000);
    }, { passive: true }));
    const [antes, depois] = document.querySelectorAll('.acoes-controles .slider-arrow');
    antes.addEventListener('click', () => { ir(atual - 1); esperar(9000); });
    depois.addEventListener('click', () => { ir(atual + 1); esperar(9000); });
    document.addEventListener('visibilitychange', () => esperar(4500));
    let largura = 0;
    new ResizeObserver(() => {
        if (lista.clientWidth === largura) return;
        largura = lista.clientWidth;
        if (celular.matches) ir(n + (atual % n), false);
        esperar(4500);
    }).observe(lista);
    new IntersectionObserver((e) => { visivel = e[e.length - 1].isIntersecting; esperar(4500); }, { threshold: 0.5 }).observe(lista);
});

// Depoimentos: setas, e um cartao a cada 4 s com a secao na tela. No fim, volta cartao por cartao.
// O destino fica guardado: varios toques seguidos na seta somam, em vez de se perder no meio do caminho.
tentar(() => {
    const lista = document.getElementById('avaliacoes-google');
    const [antes, depois] = document.querySelectorAll('.depoimentos-setas .slider-arrow');
    if (!lista || !depois) return;
    const calmo = matchMedia('(prefers-reduced-motion: reduce)');
    let destino = null, lado = 1, espera = 0, parou = 0, naTela = false;
    const passo = () => lista.firstElementChild.offsetWidth + (parseFloat(getComputedStyle(lista).columnGap) || 0);
    const fim = () => lista.scrollWidth - lista.clientWidth;
    const ver = () => {
        const x = destino ?? lista.scrollLeft;
        antes.disabled = x < 4;
        depois.disabled = x > fim() - 4;
    };
    const ir = (para, quantos) => {
        const p = passo(), agora = destino ?? lista.scrollLeft;
        destino = Math.max(0, Math.min((Math.round(agora / p) + para * quantos) * p, fim()));
        lista.scrollTo({ left: destino, behavior: calmo.matches ? 'instant' : 'smooth' });
        ver();
    };
    const parar = () => clearTimeout(espera);
    const passar = (ms = 4000) => {
        parar();
        if (!naTela || calmo.matches) return;
        espera = setTimeout(() => {
            if (lista.scrollLeft >= fim() - 5) lado = -1;
            if (lista.scrollLeft <= 5) lado = 1;
            ir(lado, 1);
            passar();
        }, ms);
    };
    [antes, depois].forEach((b, i) => b.addEventListener('click', () => {
        lado = i ? 1 : -1;
        ir(lado, Math.max(1, Math.floor(lista.clientWidth / passo())));
        passar(9000);
    }));
    lista.addEventListener('scroll', () => {
        clearTimeout(parou);
        parou = setTimeout(() => { destino = null; ver(); }, 160);
    }, { passive: true });
    ['touchstart', 'mousedown', 'wheel'].forEach((e) => lista.addEventListener(e, () => { destino = null; }, { passive: true }));
    ['touchstart', 'mousedown', 'mouseenter', 'focusin'].forEach((e) => lista.addEventListener(e, parar, { passive: true }));
    ['touchend', 'touchcancel', 'mouseup', 'mouseleave', 'focusout'].forEach((e) => lista.addEventListener(e, () => passar(6000), { passive: true }));
    addEventListener('resize', () => { destino = null; ver(); });
    ver();
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((e) => { naTela = e[e.length - 1].isIntersecting; naTela ? passar() : parar(); }, { threshold: 0.3 }).observe(lista);
    }
});

// A etiqueta da foto ja nasce no lugar; so depois de tudo carregado ela balanca uma vez.
tentar(() => {
    const etiqueta = document.querySelector('.etiqueta');
    if (!etiqueta) return;
    const balancar = () => setTimeout(() => etiqueta.classList.add('balanca'), 600);
    document.readyState === 'complete' ? balancar() : addEventListener('load', balancar);
});

window.sitePronto = true;
