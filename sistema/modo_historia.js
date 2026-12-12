function abrirModoHistoria() {
    pararTimers();
    encerrarSessaoTempo();
    if (typeof esconderLousaTotalmente === "function") esconderLousaTotalmente();
    if (typeof desativarVisualCisao === "function") desativarVisualCisao();
    if (typeof desativarVisualRomel === "function") desativarVisualRomel();
    estado.jogoAtivo = false;
    document.getElementById("modal-fim").classList.add("oculto");
    document.getElementById("barra-superior").classList.remove("oculto");
    document.getElementById("btn-pausar").classList.add("oculto");
    document.getElementById("btn-voltar-topo").classList.remove("oculto");
    document.getElementById("hud-boss-esq").classList.add("oculto");
    document.getElementById("hud-boss-dir").classList.add("oculto");

    const grade = document.getElementById("grade-fases");
    grade.innerHTML = "";
    const compradas = typeof ESTADO_LOJA !== "undefined" ? ESTADO_LOJA.fasesCompradas : new Array();

    for (let n = 1; n <= 10; n++) {
        const card = document.createElement("div");
        card.className = "card-fase";

        if (n === 10) {
            const lib10 = typeof ESTADO_FASE10 !== "undefined" && ESTADO_FASE10.desbloqueada;
            card.classList.add(lib10 ? "boss" : "bloqueado");
            card.style.cursor = "pointer";
            card.innerHTML = `<div class="titulo-card">${lib10 ? "BOSS: ???" : "???"}</div>
                              <div class="status-card ${lib10 ? "txt-ciano" : "txt-amarelo"}">${lib10 ? "DISPONIVEL" : "INSERIR CODIGO"}</div>`;
            card.onclick = () => abrirModalCodigoFase10();
        } else if (n >= 6 && n <= 9) {
            if (compradas.includes(n)) {
                card.classList.add("disponivel");
                card.innerHTML = `<div class="titulo-card">NIVEL ${n}</div><div class="status-card txt-verde">DISPONIVEL</div>`;
                card.onclick = () => iniciarFaseHistoria(n);
            } else {
                card.classList.add("bloqueado");
                card.innerHTML = `<div class="titulo-card">NIVEL ${n}</div><div class="status-card txt-amarelo">COMPRAR NA LOJA</div>`;
            }
        } else if (n <= estado.nivelDesbloqueado) {
            const ehBoss = (n === 5);
            card.classList.add(ehBoss ? "boss" : "disponivel");
            card.innerHTML = `<div class="titulo-card">${ehBoss ? "BOSS: CISAO" : "NIVEL " + n}</div>
                              <div class="status-card">${ehBoss ? "NIVEL 5" : "DISPONIVEL"}</div>`;
            card.onclick = () => iniciarFaseHistoria(n);
        } else {
            card.classList.add("bloqueado");
            card.innerHTML = `<div class="titulo-card">${n === 5 ? "BOSS: CISAO" : "NIVEL " + n}</div>
                              <div class="status-card txt-vermelho">BLOQUEADO</div>`;
        }
        grade.appendChild(card);
    }
    mostrarTela("tela-historia");
}

function iniciarFaseHistoria(fase) {
    if (fase === 5 && typeof iniciarFase5Cisao === "function") {
        iniciarFase5Cisao();
        return;
    }
    if (fase === 10 && typeof abrirModalCodigoFase10 === "function") {
        abrirModalCodigoFase10();
        return;
    }

    sons.iniciarContexto();
    pararTimers();
    if (typeof desativarVisualCisao === "function") desativarVisualCisao();
    if (typeof desativarVisualRomel === "function") desativarVisualRomel();
    estado.faseAtual = fase;
    estado.nivel = fase;
    estado.pontuacao = 0;
    estado.questoesFase = 0;
    estado.jogoAtivo = true;
    estado.pausado = false;
    estado.inicioPartidaMs = Date.now();

    prepararTelaJogo();
    estado.modo = "historia_normal";
    estado.totalQuestoesFase = (fase === 6 || fase === 7) ? 3 : (fase === 8) ? 4 : (fase === 9) ? 5 : 5;
    document.getElementById("hud-boss-esq").classList.add("oculto");
    document.getElementById("hud-boss-dir").classList.add("oculto");
    document.getElementById("placar-normal").classList.remove("oculto");
    document.getElementById("lbl-esq").textContent = `MODO HISTORIA - NIVEL ${fase}`;
    document.getElementById("lbl-dir").textContent = `PROGRESSO: 0 / ${estado.totalQuestoesFase}`;
    proximaPergunta();
}

function gerarExpressaoHistoria(fase) {
    if (fase === 6 || fase === 7) {
        const neg = Math.random() < 0.55;
        const d1 = Number((randInt(neg ? -9 : 1, 9) + randInt(1, 9) / 10).toFixed(1));
        const m1 = randNaoZero(neg ? -6 : 2, 8);
        const m2 = randNaoZero(2, 7);
        const op = Math.random() < 0.5 ? "+" : "-";
        const prod = m1 * m2;
        estado.resultadoCorreto = Number((op === "+" ? d1 + prod : d1 - prod).toFixed(2));
        return `${fmt(d1)} ${op} ${fmt(m1)} x ${fmt(m2)}`;
    }
    if (fase === 8) {
        const a = randInt(-12, 18), b = randNaoZero(-8, 10), c = randNaoZero(2, 6), d = randInt(-10, 15);
        const op1 = Math.random() < 0.5 ? "+" : "-";
        const op2 = Math.random() < 0.5 ? "+" : "-";
        const meio = b * c;
        const res = (op1 === "+" ? a + meio : a - meio) + (op2 === "+" ? d : -d);
        estado.resultadoCorreto = res;
        return `${fmt(a)} ${op1} (${fmt(b)} x ${fmt(c)}) ${op2} ${fmt(d)}`;
    }
    if (fase === 9) {
        const denominadores = new Array(2, 4, 5);
        const den = denominadores[randInt(0, 2)];
        const n1 = randInt(1, den * 2);
        const n2 = randInt(1, den * 2);
        const mult = randInt(2, 5);
        const extra = randInt(-6, 10);
        const ehMultFracao = Math.random() < 0.5;
        if (ehMultFracao) {
            estado.resultadoCorreto = Number(((n1 / den) * mult + extra).toFixed(2));
            return `(${n1}/${den} x ${mult}) ${extra >= 0 ? "+ " + extra : "- " + Math.abs(extra)}`;
        } else {
            estado.resultadoCorreto = Number(((n1 + n2) / den + extra).toFixed(2));
            return `(${n1}/${den} + ${n2}/${den}) ${extra >= 0 ? "+ " + extra : "- " + Math.abs(extra)}`;
        }
    }
    return gerarPorGrau(fase);
}

function concluirFaseHistoria() {
    estado.jogoAtivo = false;
    encerrarSessaoTempo();
    if (typeof esconderLousaTotalmente === "function") esconderLousaTotalmente();
    sons.tocar("vitoria_boss");

    let xpFase = estado.faseAtual * 20;
    let moedasFase = estado.faseAtual * 15;
    if (estado.faseAtual === 6) { xpFase = 260; moedasFase = 140; }
    else if (estado.faseAtual === 7) { xpFase = 420; moedasFase = 220; }
    else if (estado.faseAtual === 8) { xpFase = 900; moedasFase = 400; }
    else if (estado.faseAtual === 9) { xpFase = 2500; moedasFase = 750; }

    if (typeof adicionarRecompensas === "function") adicionarRecompensas(xpFase, moedasFase);
    const prox = estado.faseAtual + 1;
    if (prox > estado.nivelDesbloqueado && prox <= 9) { estado.nivelDesbloqueado = prox; salvarProgresso(); }
    exibirModalFim("NIVEL CONCLUIDO!", `Parabens! Nivel ${estado.faseAtual} completo (+${xpFase} XP e +${moedasFase} moedas)!`, false, () => abrirModoHistoria(), "CONTINUAR");
}
