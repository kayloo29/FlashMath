function abrirModoHistoria() {
    pararTimers();
    encerrarSessaoTempo();
    if (typeof esconderLousaTotalmente === "function") esconderLousaTotalmente();
    estado.jogoAtivo = false;
    document.getElementById("modal-fim").classList.add("oculto");
    document.getElementById("barra-superior").classList.remove("oculto");
    document.getElementById("btn-pausar").classList.add("oculto");
    document.getElementById("btn-voltar-topo").classList.remove("oculto");

    const grade = document.getElementById("grade-fases");
    grade.innerHTML = "";
    const compradas = typeof ESTADO_LOJA !== "undefined" ? ESTADO_LOJA.fasesCompradas : [];

    for (let n = 1; n <= 10; n++) {
        const card = document.createElement("div");
        card.className = "card-fase";

        if (n === 10) {
            card.classList.add("bloqueado");
            card.innerHTML = `<div class="titulo-card">NIVEL 10</div><div class="status-card txt-amarelo">EM BREVE</div>`;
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
    sons.iniciarContexto();
    pararTimers();
    estado.faseAtual = fase;
    estado.nivel = fase;
    estado.pontuacao = 0;
    estado.questoesFase = 0;
    estado.jogoAtivo = true;
    estado.pausado = false;
    estado.inicioPartidaMs = Date.now();

    prepararTelaJogo();

    if (fase === 5) {
        estado.modo = "historia_boss";
        estado.vidaBoss = 100;
        estado.totalQuestoesFase = 10;
        estado.tempoRestante = 30;
        estado.inicioCisaoMs = Date.now();
        document.getElementById("placar-normal").classList.add("oculto");
        document.getElementById("painel-boss").classList.remove("oculto");
        atualizarBossUI();
    } else {
        estado.modo = "historia_normal";
        estado.totalQuestoesFase = (fase === 6 || fase === 7) ? 3 : (fase === 8) ? 4 : (fase === 9) ? 5 : 5;
        document.getElementById("painel-boss").classList.add("oculto");
        document.getElementById("placar-normal").classList.remove("oculto");
        document.getElementById("lbl-esq").textContent = `MODO HISTORIA - NIVEL ${fase}`;
        document.getElementById("lbl-dir").textContent = `PROGRESSO: 0 / ${estado.totalQuestoesFase}`;
    }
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

function atualizarBossUI() {
    const qExibir = Math.min(estado.questoesFase + 1, 10);
    document.getElementById("lbl-hp-boss").textContent = `HP DE CISAO: ${estado.vidaBoss} / 100  |  QUESTAO ${qExibir} / 10`;
    document.getElementById("barra-hp-boss").style.width = `${estado.vidaBoss}%`;
}

function obterMensagemBoss() {
    const a = estado.questoesFase;
    if (a <= 2) return "ESTUDE MAIS.";
    if (a <= 4) return "VOCE ESTA COM SONO?";
    if (a <= 6) return "O NERVOSISMO E UM GRANDE PROBLEMA.";
    if (a <= 8) return "A ADRENALINA ESTA GRANDE... MAS NAO FOI O SUFICIENTE.";
    return "QUASE LA! A ADRENALINA ESTA GRANDE, FALTOU APENAS UM GOLPE!";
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

function derrotarBoss() {
    estado.jogoAtivo = false;
    encerrarSessaoTempo();
    if (typeof esconderLousaTotalmente === "function") esconderLousaTotalmente();
    sons.tocar("vitoria_boss");
    const tempoCisao = (Date.now() - estado.inicioCisaoMs) / 1000;
    if (typeof registrarTempoCisao === "function") registrarTempoCisao(tempoCisao);
    if (typeof adicionarRecompensas === "function") adicionarRecompensas(150, 120);
    if (estado.nivelDesbloqueado < 6) { estado.nivelDesbloqueado = 6; salvarProgresso(); }
    exibirModalFim("CISAO DERROTADO!", `Tempo: ${tempoCisao.toFixed(1)}s! Voce ganhou +150 XP e +120 moedas!`, false, () => abrirModoHistoria(), "VOLTAR AS FASES");
}
