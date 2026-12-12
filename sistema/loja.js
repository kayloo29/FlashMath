const ESTADO_LOJA = {
    abaAtual: "fases",
    subAbaUpgrade: "passivo",
    passeAtivo: localStorage.getItem("flashmath_pub_passe_ativo") === "true",
    recompensasResgatadas: JSON.parse(localStorage.getItem("flashmath_pub_passe_resg") || "[]"),
    fasesCompradas: JSON.parse(localStorage.getItem("flashmath_pub_fases_comp") || "[]"),
    fase8LiberadaNoPasse: localStorage.getItem("flashmath_pub_f8_liberada") === "true",
    fase9LiberadaNoPasse: localStorage.getItem("flashmath_pub_f9_liberada") === "true",
    upTempoBoss: parseInt(localStorage.getItem("flashmath_pub_up_tempo_boss") || "0", 10),
    upAcertoDuplo: parseInt(localStorage.getItem("flashmath_pub_up_duplo") || "0", 10),
    upDanoDobrado: localStorage.getItem("flashmath_pub_up_dano2x") === "true",
    temasComprados: JSON.parse(localStorage.getItem("flashmath_pub_temas_comp") || "[]"),
    temaEquipado: localStorage.getItem("flashmath_pub_tema_eq") || ""
};

function salvarLojaLocal() {
    localStorage.setItem("flashmath_pub_passe_ativo", ESTADO_LOJA.passeAtivo);
    localStorage.setItem("flashmath_pub_passe_resg", JSON.stringify(ESTADO_LOJA.recompensasResgatadas));
    localStorage.setItem("flashmath_pub_fases_comp", JSON.stringify(ESTADO_LOJA.fasesCompradas));
    localStorage.setItem("flashmath_pub_f8_liberada", ESTADO_LOJA.fase8LiberadaNoPasse);
    localStorage.setItem("flashmath_pub_f9_liberada", ESTADO_LOJA.fase9LiberadaNoPasse);
    localStorage.setItem("flashmath_pub_up_tempo_boss", ESTADO_LOJA.upTempoBoss);
    localStorage.setItem("flashmath_pub_up_duplo", ESTADO_LOJA.upAcertoDuplo);
    localStorage.setItem("flashmath_pub_up_dano2x", ESTADO_LOJA.upDanoDobrado);
    localStorage.setItem("flashmath_pub_temas_comp", JSON.stringify(ESTADO_LOJA.temasComprados));
    localStorage.setItem("flashmath_pub_tema_eq", ESTADO_LOJA.temaEquipado);
}

function obterBonusTempoBoss() {
    if (ESTADO_LOJA.upTempoBoss === 1) return 5;
    if (ESTADO_LOJA.upTempoBoss === 2) return 8;
    if (ESTADO_LOJA.upTempoBoss >= 3) return 13;
    return 0;
}

function obterChanceAcertoDuplo() {
    if (ESTADO_LOJA.upAcertoDuplo === 1) return 0.05;
    if (ESTADO_LOJA.upAcertoDuplo === 2) return 0.085;
    if (ESTADO_LOJA.upAcertoDuplo >= 3) return 0.125;
    return 0;
}

function sortearAcertoDuplo() {
    const chance = obterChanceAcertoDuplo();
    return chance > 0 && Math.random() < chance;
}

function obterMultiplicadorDanoBoss() {
    return ESTADO_LOJA.upDanoDobrado ? 2 : 1;
}

function abrirTelaLoja() {
    if (typeof pararTimers === "function") pararTimers();
    if (typeof esconderLousaTotalmente === "function") esconderLousaTotalmente();
    if (typeof estado !== "undefined") estado.jogoAtivo = false;
    document.getElementById("modal-fim").classList.add("oculto");
    document.getElementById("barra-superior").classList.remove("oculto");
    document.getElementById("btn-pausar").classList.add("oculto");
    document.getElementById("btn-voltar-topo").classList.remove("oculto");

    mostrarTela("tela-loja");
    trocarAbaLoja(ESTADO_LOJA.abaAtual || "fases");
}

function trocarAbaLoja(aba) {
    ESTADO_LOJA.abaAtual = aba;
    const abas = new Array("fases", "upgrades", "passe", "titulos", "temas");
    abas.forEach(id => {
        const btn = document.getElementById("tab-loja-" + id);
        if (btn) btn.classList.toggle("ativo", id === aba);
    });
    const fb = document.getElementById("loja-feedback");
    if (fb) fb.textContent = "";
    atualizarCabecalhoLoja();
    renderizarConteudoLoja();
}

function trocarSubAbaUpgrade(sub) {
    ESTADO_LOJA.subAbaUpgrade = sub;
    const fb = document.getElementById("loja-feedback");
    if (fb) fb.textContent = "";
    renderizarConteudoLoja();
}

function atualizarCabecalhoLoja() {
    const lblMoedas = document.getElementById("loja-saldo-moedas");
    const lblNivel = document.getElementById("loja-saldo-nivel");
    if (lblMoedas) lblMoedas.textContent = `MOEDAS: ${perfil.dinheiro}`;
    if (lblNivel) lblNivel.textContent = `NIVEL: ${perfil.nivel}`;
}

function notificarLoja(msg, erro = false) {
    const el = document.getElementById("loja-feedback");
    if (!el) return;
    el.className = erro ? "txt-vermelho" : "txt-verde";
    el.textContent = msg;
}
function comprarUpgradePassivo(tipo) {
    if (tipo === "tempo_boss") {
        const precos = new Array(0, 100, 200, 300);
        const prox = ESTADO_LOJA.upTempoBoss + 1;
        if (prox > 3) return;
        const custo = precos[prox];
        if (perfil.dinheiro < custo) { notificarLoja(`Moedas insuficientes! Custa ${custo} moedas.`, true); return; }
        perfil.dinheiro -= custo;
        ESTADO_LOJA.upTempoBoss = prox;
        salvarPerfilLocal(); salvarLojaLocal();
        notificarLoja(`Tempo Extra vs Boss evoluido para o Nivel ${prox}!`);
    } else if (tipo === "acerto_duplo") {
        const precos = new Array(0, 300, 500, 750);
        const prox = ESTADO_LOJA.upAcertoDuplo + 1;
        if (prox > 3) return;
        const custo = precos[prox];
        if (perfil.dinheiro < custo) { notificarLoja(`Moedas insuficientes! Custa ${custo} moedas.`, true); return; }
        perfil.dinheiro -= custo;
        ESTADO_LOJA.upAcertoDuplo = prox;
        salvarPerfilLocal(); salvarLojaLocal();
        notificarLoja(`Acerto Duplo evoluido para o Nivel ${prox}!`);
    } else if (tipo === "dano_2x") {
        if (ESTADO_LOJA.upDanoDobrado) return;
        if (perfil.nivel < 5) { notificarLoja("Requer no minimo Nivel 5 no perfil!", true); return; }
        if (perfil.dinheiro < 1000) { notificarLoja("Moedas insuficientes! Custa 1.000 moedas.", true); return; }
        perfil.dinheiro -= 1000;
        ESTADO_LOJA.upDanoDobrado = true;
        salvarPerfilLocal(); salvarLojaLocal();
        notificarLoja("Dano Dobrado contra Bosses ativado!");
    }
    atualizarCabecalhoLoja();
    renderizarConteudoLoja();
}

function comprarOuEquiparTemaLoja(idTema, nomeTema) {
    if (!ESTADO_LOJA.temasComprados.includes(idTema)) {
        if (perfil.dinheiro < 50) {
            notificarLoja("Moedas insuficientes! Cada tema custa 50 moedas.", true);
            return;
        }
        perfil.dinheiro -= 50;
        ESTADO_LOJA.temasComprados.push(idTema);
        ESTADO_LOJA.temaEquipado = idTema;
        salvarPerfilLocal();
        salvarLojaLocal();
        if (typeof aplicarVisualCompleto === "function") aplicarVisualCompleto();
        notificarLoja(`Tema ${nomeTema} comprado e equipado!`);
    } else {
        ESTADO_LOJA.temaEquipado = (ESTADO_LOJA.temaEquipado === idTema) ? "" : idTema;
        salvarLojaLocal();
        if (typeof aplicarVisualCompleto === "function") aplicarVisualCompleto();
        notificarLoja(ESTADO_LOJA.temaEquipado ? `Tema ${nomeTema} equipado!` : `Tema ${nomeTema} desequipado!`);
    }
    atualizarCabecalhoLoja();
    renderizarConteudoLoja();
}

function comprarPasseAritmetica() {
    if (ESTADO_LOJA.passeAtivo) return;
    if (perfil.nivel < 15) { notificarLoja("Voce precisa estar no minimo no Nivel 15!", true); return; }
    if (perfil.dinheiro < 1000) { notificarLoja("Moedas insuficientes! Custa 1.000 moedas.", true); return; }
    perfil.dinheiro -= 1000;
    salvarPerfilLocal();
    ESTADO_LOJA.passeAtivo = true;
    salvarLojaLocal();
    notificarLoja("Progressao Aritmetica ativada com sucesso!");
    atualizarCabecalhoLoja();
    renderizarConteudoLoja();
}

function resgatarNivelPasse(num) {
    if (!ESTADO_LOJA.passeAtivo) { notificarLoja("Ative a Progressao Aritmetica primeiro!", true); return; }
    if (ESTADO_LOJA.recompensasResgatadas.includes(num)) return;

    if (num === 1) {
        if (perfil.tempoJogadoSeg < 1800) { notificarLoja("Missao incompleta: jogue pelo menos 30 minutos!", true); return; }
        if (!perfil.titulosDesbloqueados.includes("calc_30min")) perfil.titulosDesbloqueados.push("calc_30min");
        adicionarRecompensas(185, 100);
        ESTADO_LOJA.recompensasResgatadas.push(1);
        salvarLojaLocal();
        notificarLoja("Nivel 1 resgatado! Titulo + 100 moedas + 185 XP!");
    } else if (num === 2) {
        if (estado.nivelDesbloqueado < 8) { notificarLoja("Complete os Niveis 6 e 7 do Modo Historia primeiro!", true); return; }
        if (!perfil.titulosDesbloqueados.includes("novato_dedicado")) perfil.titulosDesbloqueados.push("novato_dedicado");
        adicionarRecompensas(400, 200);
        ESTADO_LOJA.recompensasResgatadas.push(2);
        salvarLojaLocal();
        notificarLoja("Nivel 2 resgatado! Titulo + 200 moedas + 400 XP!");
    } else if (num === 3) {
        if (perfil.dinheiro < 2000) { notificarLoja("Voce precisa de 2.000 moedas para liberar o Nivel 8!", true); return; }
        perfil.dinheiro -= 2000;
        salvarPerfilLocal();
        ESTADO_LOJA.fase8LiberadaNoPasse = true;
        ESTADO_LOJA.recompensasResgatadas.push(3);
        salvarLojaLocal();
        notificarLoja("Fase 8 liberada para compra na aba Fases!");
    } else if (num === 4) {
        if ((perfil.vitoriasCisao || 0) < 9) { notificarLoja(`Derrote o Cisao 9 vezes! Atual: ${perfil.vitoriasCisao || 0}/9`, true); return; }
        if (!perfil.titulosDesbloqueados.includes("algoz_nona")) perfil.titulosDesbloqueados.push("algoz_nona");
        salvarPerfilLocal();
        ESTADO_LOJA.fase9LiberadaNoPasse = true;
        ESTADO_LOJA.recompensasResgatadas.push(4);
        salvarLojaLocal();
        notificarLoja("Titulo 'Algoz da Nona Potencia' ganho e Fase 9 liberada!");
    } else if (num === 5) {
        if ((perfil.vitoriasCisao || 0) < 20) { notificarLoja(`Derrote o Cisao 20 vezes! Atual: ${perfil.vitoriasCisao || 0}/20`, true); return; }
        ESTADO_LOJA.recompensasResgatadas.push(5);
        salvarLojaLocal();
        notificarLoja("CODIGO SECRETO DA FASE 10 (???) REVELADO: ROMEL");
    }
    atualizarCabecalhoLoja();
    renderizarConteudoLoja();
}

function comprarFaseLoja(numFase, preco) {
    if (ESTADO_LOJA.fasesCompradas.includes(numFase)) return;
    if (perfil.dinheiro < preco) { notificarLoja(`Moedas insuficientes! Custa ${preco} moedas.`, true); return; }
    perfil.dinheiro -= preco;
    salvarPerfilLocal();
    ESTADO_LOJA.fasesCompradas.push(numFase);
    salvarLojaLocal();
    notificarLoja(`Fase ${numFase} comprada e desbloqueada no Modo Historia!`);
    atualizarCabecalhoLoja();
    renderizarConteudoLoja();
}

function comprarTituloLoja(idTitulo, preco, reqNivel = 1, reqInf = 1) {
    if (perfil.titulosDesbloqueados.includes(idTitulo)) return;
    if (perfil.nivel < reqNivel) { notificarLoja(`Requer Nivel ${reqNivel} no perfil!`, true); return; }
    if ((perfil.maiorNivelInfinito || 1) < reqInf) { notificarLoja(`Alcance o Nivel ${reqInf} no Modo Infinito primeiro!`, true); return; }
    if (perfil.dinheiro < preco) { notificarLoja(`Moedas insuficientes! Custa ${preco} moedas.`, true); return; }
    perfil.dinheiro -= preco;
    perfil.titulosDesbloqueados.push(idTitulo);
    salvarPerfilLocal();
    notificarLoja("Titulo comprado! Equipe ele no seu Inventario.");
    atualizarCabecalhoLoja();
    renderizarConteudoLoja();
}
function renderizarConteudoLoja() {
    const box = document.getElementById("loja-conteudo");
    if (!box) return;
    const aba = ESTADO_LOJA.abaAtual;

    if (aba === "upgrades") {
        const sub = ESTADO_LOJA.subAbaUpgrade || "passivo";
        const navSub = `
            <div style="display:flex;justify-content:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                <button class="btn-aba-loja ${sub === "passivo" ? "ativo" : ""}" style="padding:8px 12px;font-size:12px;" onclick="trocarSubAbaUpgrade('passivo')">UPGRADE PASSIVO</button>
                <button class="btn-aba-loja ${sub === "permanente" ? "ativo" : ""}" style="padding:8px 12px;font-size:12px;" onclick="trocarSubAbaUpgrade('permanente')">PERMANENTE</button>
                <button class="btn-aba-loja ${sub === "itens" ? "ativo" : ""}" style="padding:8px 12px;font-size:12px;" onclick="trocarSubAbaUpgrade('itens')">COMPRAR ITENS</button>
            </div>
        `;

        if (sub !== "passivo") {
            box.innerHTML = navSub + `<div class="loja-vazio">Esta aba de upgrade chegara na proxima atualizacao!</div>`;
            return;
        }

        const nvT = ESTADO_LOJA.upTempoBoss;
        const infoT = new Array(
            { preco: 100, desc: "Nivel 1: +5s de tempo inicial contra qualquer Boss" },
            { preco: 200, desc: "Nivel 2: +8s de tempo inicial contra qualquer Boss" },
            { preco: 300, desc: "Nivel 3: +13s de tempo inicial contra qualquer Boss" }
        );

        const nvD = ESTADO_LOJA.upAcertoDuplo;
        const infoD = new Array(
            { preco: 300, desc: "Nivel 1: 5% de chance de 1 acerto contar como 2 questoes/pontos" },
            { preco: 500, desc: "Nivel 2: 8.5% de chance de 1 acerto contar como 2 questoes/pontos" },
            { preco: 750, desc: "Nivel 3: 12.5% de chance de 1 acerto contar como 2 questoes/pontos" }
        );

        box.innerHTML = navSub + `
            <div class="card-loja-item">
                <div style="text-align:left;max-width:68%;">
                    <div class="card-loja-titulo">TEMPO EXTRA CONTRA BOSSES (NV. ${nvT}/3)</div>
                    <div class="card-loja-desc">${nvT < 3 ? infoT[nvT].desc : "Nivel Maximo (+13s contra Bosses)"}</div>
                </div>
                <div>
                    ${nvT >= 3
                        ? `<span class="txt-verde" style="font-size:12px;font-weight:bold;">MAXIMO</span>`
                        : `<button class="btn-verde" style="padding:10px 14px;font-size:12px;" onclick="comprarUpgradePassivo('tempo_boss')">UPAR (${infoT[nvT].preco})</button>`
                    }
                </div>
            </div>
            <div class="card-loja-item">
                <div style="text-align:left;max-width:68%;">
                    <div class="card-loja-titulo">ACERTO DUPLO (2X QUESTAO/PONTO) (NV. ${nvD}/3)</div>
                    <div class="card-loja-desc">${nvD < 3 ? infoD[nvD].desc : "Nivel Maximo (12.5% de chance de acerto duplo)"}</div>
                </div>
                <div>
                    ${nvD >= 3
                        ? `<span class="txt-verde" style="font-size:12px;font-weight:bold;">MAXIMO</span>`
                        : `<button class="btn-verde" style="padding:10px 14px;font-size:12px;" onclick="comprarUpgradePassivo('acerto_duplo')">UPAR (${infoD[nvD].preco})</button>`
                    }
                </div>
            </div>
            <div class="card-loja-item">
                <div style="text-align:left;max-width:68%;">
                    <div class="card-loja-titulo">DANO DOBRADO CONTRA BOSSES (2X DANO)</div>
                    <div class="card-loja-desc">Causa o dobro de dano por acerto nos Bosses (Requer Nivel 5)</div>
                </div>
                <div>
                    ${ESTADO_LOJA.upDanoDobrado
                        ? `<span class="txt-verde" style="font-size:12px;font-weight:bold;">ATIVADO</span>`
                        : `<button class="btn-ciano" style="padding:10px 14px;font-size:12px;" onclick="comprarUpgradePassivo('dano_2x')">COMPRAR (1000)</button>`
                    }
                </div>
            </div>
        `;
        return;
    }

    if (aba === "temas") {
        const listaTemas = new Array(
            { id: "vermelho", nome: "TEMA VERMELHO", cor: "#ef4444" },
            { id: "rosa", nome: "TEMA ROSA", cor: "#ec4899" },
            { id: "amarelo", nome: "TEMA AMARELO", cor: "#eab308" },
            { id: "verde", nome: "TEMA VERDE", cor: "#22c55e" },
            { id: "marrom", nome: "TEMA MARROM", cor: "#b45309" }
        );
        box.innerHTML = listaTemas.map(tm => {
            const comprado = ESTADO_LOJA.temasComprados.includes(tm.id);
            const equipado = ESTADO_LOJA.temaEquipado === tm.id;
            return `
                <div class="card-loja-item">
                    <div style="display:flex;align-items:center;gap:12px;text-align:left;">
                        <span style="width:22px;height:22px;border-radius:50%;background:${tm.cor};display:inline-block;border:2px solid #ffffff;"></span>
                        <div>
                            <div class="card-loja-titulo">${tm.nome}</div>
                            <div class="card-loja-desc">${comprado ? "Desbloqueado — clique para equipar ou desequipar" : "Custo: 50 moedas"}</div>
                        </div>
                    </div>
                    <div>
                        ${!comprado
                            ? `<button class="btn-verde" style="padding:10px 14px;font-size:12px;" onclick="comprarOuEquiparTemaLoja('${tm.id}', '${tm.nome}')">COMPRAR (50)</button>`
                            : `<button class="${equipado ? "btn-vermelho" : "btn-ciano"}" style="padding:10px 14px;font-size:12px;" onclick="comprarOuEquiparTemaLoja('${tm.id}', '${tm.nome}')">${equipado ? "DESEQUIPAR" : "EQUIPAR"}</button>`
                        }
                    </div>
                </div>
            `;
        }).join("");
        return;
    }

    if (aba === "fases") {
        const fases = new Array(
            { n: 6, preco: 500, desc: "3 perguntas (25s) - Decimais, multiplicacao e sinais", liberada: estado.nivelDesbloqueado >= 6 },
            { n: 7, preco: 500, desc: "3 perguntas (25s) - Expressao mista avancada", liberada: estado.nivelDesbloqueado >= 7 },
            { n: 8, preco: 500, desc: "4 perguntas - Expressao numerica elaborada (Libera no Nivel 3 da Progressao Aritmetica)", liberada: ESTADO_LOJA.fase8LiberadaNoPasse },
            { n: 9, preco: 500, desc: "5 perguntas - Soma e multiplicacao de fracoes + expressao completa (Libera no Nivel 4 da Progressao Aritmetica)", liberada: ESTADO_LOJA.fase9LiberadaNoPasse },
            { n: 10, preco: 0, desc: "FASE SECRETA (???) - Desbloqueie inserindo o codigo no Modo Historia (Nivel 5+)", liberada: false, bloqueadoGeral: true }
        );

        box.innerHTML = fases.map(f => {
            const comprada = ESTADO_LOJA.fasesCompradas.includes(f.n);
            let acaoHtml = "";
            if (f.bloqueadoGeral) acaoHtml = `<span class="txt-ciano" style="font-size:12px;font-weight:bold;">CODIGO SECRETO</span>`;
            else if (comprada) acaoHtml = `<span class="txt-verde" style="font-size:12px;font-weight:bold;">COMPRADA</span>`;
            else if (!f.liberada) acaoHtml = `<span class="txt-amarelo" style="font-size:12px;font-weight:bold;">REQUISITO PENDENTE</span>`;
            else acaoHtml = `<button class="btn-verde" style="padding:10px 14px;font-size:12px;" onclick="comprarFaseLoja(${f.n}, ${f.preco})">COMPRAR (${f.preco})</button>`;
            return `
                <div class="card-loja-item">
                    <div style="text-align:left;max-width:68%;">
                        <div class="card-loja-titulo">FASE ${f.n}</div>
                        <div class="card-loja-desc">${f.desc}</div>
                    </div>
                    <div>${acaoHtml}</div>
                </div>
            `;
        }).join("");
        return;
    }

    if (aba === "titulos") {
        const lista = new Array(
            { id: "rico_qi", nome: "Eu sou rico seu pai também a diferença é o Qi que voce tem", preco: 3000, req: "3.000 moedas", n: 1, inf: 1 },
            { id: "focado_mat", nome: "Focado na matemática", preco: 3000, req: "3.000 moedas", n: 1, inf: 1 },
            { id: "principe_mat", nome: "Principe da matematica", preco: 3000, req: "3.000 moedas + Nivel 20 + Nivel 15 no Infinito", n: 20, inf: 15 }
        );
        box.innerHTML = lista.map(t => {
            const possui = perfil.titulosDesbloqueados.includes(t.id);
            return `
                <div class="card-loja-item">
                    <div style="text-align:left;max-width:68%;">
                        <div class="card-loja-titulo">${t.nome}</div>
                        <div class="card-loja-desc">Requisito: ${t.req}</div>
                    </div>
                    <div>
                        ${possui
                            ? `<span class="txt-verde" style="font-size:12px;font-weight:bold;">ADQUIRIDO</span>`
                            : `<button class="btn-ciano" style="padding:10px 14px;font-size:12px;" onclick="comprarTituloLoja('${t.id}', ${t.preco}, ${t.n}, ${t.inf})">COMPRAR (${t.preco})</button>`
                        }
                    </div>
                </div>
            `;
        }).join("");
        return;
    }

    if (aba === "passe") {
        let headerPasse = !ESTADO_LOJA.passeAtivo
            ? `<div class="card-loja-item destaque-passe"><div style="text-align:left;max-width:65%;"><div class="card-loja-titulo txt-ciano">ATIVAR PROGRESSAO ARITMETICA (20 NIVEIS)</div><div class="card-loja-desc">Requer Nivel 15 no perfil + 1.000 moedas</div></div><button class="btn-verde" style="padding:10px 14px;font-size:12px;" onclick="comprarPasseAritmetica()">DESBLOQUEAR (1000)</button></div>`
            : `<div class="txt-verde" style="font-size:13px;font-weight:bold;margin-bottom:6px;">PROGRESSAO ARITMETICA ATIVA (5 de 20 niveis disponiveis)</div>`;

        const minJogados = Math.floor(perfil.tempoJogadoSeg / 60);
        const niveis = new Array(
            { num: 1, titulo: "NIVEL 1 - Missao: 30 Minutos de Jogo", desc: `Progresso: ${minJogados}/30 min | Recompensa: Titulo '30 Minuto de Calculo' + 100 moedas + 185 XP`, btn: "RESGATAR" },
            { num: 2, titulo: "NIVEL 2 - Missao: Completar Niveis 6 e 7 (Historia)", desc: "Recompensa: Titulo 'Novato Dedicado' + 200 moedas + 400 XP", btn: "RESGATAR" },
            { num: 3, titulo: "NIVEL 3 - Liberar Fase 8 na Loja", desc: "Custo: 2.000 moedas | Libera a Fase 8 para compra na aba Fases", btn: "PAGAR 2000" },
            { num: 4, titulo: "NIVEL 4 - Derrotar Cisao 9 Vezes", desc: `Progresso: ${perfil.vitoriasCisao || 0}/9 vitorias | Recompensa: Titulo 'Algoz da Nona Potencia' + libera Fase 9`, btn: "RESGATAR" },
            { num: 5, titulo: "NIVEL 5 - Derrotar Cisao 20 Vezes", desc: `Progresso: ${perfil.vitoriasCisao || 0}/20 vitorias | Recompensa: Revela o codigo secreto da Fase 10 (???)`, btn: "REVELAR CODIGO" }
        );

        const cardsAtivos = niveis.map(nv => {
            const resg = ESTADO_LOJA.recompensasResgatadas.includes(nv.num);
            return `
                <div class="card-loja-item">
                    <div style="text-align:left;max-width:70%;">
                        <div class="card-loja-titulo">${nv.titulo}</div>
                        <div class="card-loja-desc">${nv.desc}</div>
                    </div>
                    <div>
                        ${resg
                            ? `<span class="txt-verde" style="font-size:12px;font-weight:bold;">${nv.num === 5 ? "CODIGO: ROMEL" : "CONCLUIDO"}</span>`
                            : `<button class="btn-ciano" style="padding:9px 12px;font-size:12px;" onclick="resgatarNivelPasse(${nv.num})">${nv.btn}</button>`
                        }
                    </div>
                </div>
            `;
        }).join("");

        let cardsFuturos = "";
        for (let i = 6; i <= 20; i++) {
            cardsFuturos += `<div class="card-loja-item" style="opacity:0.5;"><div class="card-loja-titulo" style="font-size:14px;">NIVEL ${i}</div><span class="txt-amarelo" style="font-size:11px;font-weight:bold;">EM BREVE</span></div>`;
        }

        box.innerHTML = headerPasse + cardsAtivos + cardsFuturos;
    }
}
