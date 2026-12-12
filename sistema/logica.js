const sons = new GerenciadorSons();

const estado = {
    modo: "infinito",
    faseAtual: 1,
    nivel: 1,
    pontuacao: 0,
    acertosNoNivel: 0,
    recorde: parseInt(localStorage.getItem("flashmath_pub_recorde") || "0", 10),
    recordeAcumulado: parseInt(localStorage.getItem("flashmath_pub_recorde_acum") || "0", 10),
    nivelDesbloqueado: parseInt(localStorage.getItem("flashmath_pub_nivel_fase") || "1", 10),
    tempoBase: 15,
    tempoRestante: 15,
    resultadoCorreto: 0,
    jogoAtivo: false,
    pausado: false,
    questoesFase: 0,
    totalQuestoesFase: 5,
    vidaBoss: 100,
    inicioPartidaMs: 0,
    inicioCisaoMs: 0,
    timerId: null,
    ocultarId: null,
    pratica: {
        operacoes: new Array("+"),
        sinais: false,
        decimais: false,
        tempo: 15
    }
};

function salvarProgresso() {
    localStorage.setItem("flashmath_pub_recorde", estado.recorde);
    localStorage.setItem("flashmath_pub_recorde_acum", estado.recordeAcumulado);
    localStorage.setItem("flashmath_pub_nivel_fase", estado.nivelDesbloqueado);
}

function encerrarSessaoTempo() {
    if (estado.inicioPartidaMs > 0) {
        const segs = (Date.now() - estado.inicioPartidaMs) / 1000;
        if (typeof registrarTempoJogado === "function") registrarTempoJogado(segs);
        estado.inicioPartidaMs = 0;
    }
}

function mostrarTela(id) {
    const telas = new Array(
        "tela-menu", "tela-selecao-modos", "tela-historia", "tela-pratica",
        "tela-perfil", "tela-inventario", "tela-loja", "tela-config", "tela-jogo"
    );
    telas.forEach(t => {
        const el = document.getElementById(t);
        if (el) el.classList.add("oculto");
    });
    const alvo = document.getElementById(id);
    if (alvo) alvo.classList.remove("oculto");
}

function voltarAoMenu() {
    pararTimers();
    encerrarSessaoTempo();
    if (typeof esconderLousaTotalmente === "function") esconderLousaTotalmente();
    if (typeof desativarVisualCisao === "function") desativarVisualCisao();
    if (typeof desativarVisualRomel === "function") desativarVisualRomel();
    estado.jogoAtivo = false;
    estado.pausado = false;
    const modais = new Array(
        "modal-pausa", "modal-fim", "modal-config-pratica", "modal-cisao-lousa",
        "modal-escolha-infinito", "modal-backup-save", "modal-codigo-f10",
        "modal-novidades", "overlay-intro-boss", "barra-superior", "hud-boss-esq", "hud-boss-dir"
    );
    modais.forEach(m => { const el = document.getElementById(m); if (el) el.classList.add("oculto"); });

    if (estado.modo === "infinito" && estado.pontuacao > estado.recorde) {
        estado.recorde = estado.pontuacao;
        salvarProgresso();
    } else if (estado.modo === "infinito_acumulado" && estado.pontuacao > estado.recordeAcumulado) {
        estado.recordeAcumulado = estado.pontuacao;
        salvarProgresso();
    }
    mostrarTela("tela-menu");
}

function abrirSelecaoModos() {
    pararTimers();
    encerrarSessaoTempo();
    if (typeof esconderLousaTotalmente === "function") esconderLousaTotalmente();
    estado.jogoAtivo = false;
    document.getElementById("modal-fim").classList.add("oculto");
    document.getElementById("modal-escolha-infinito").classList.add("oculto");
    document.getElementById("barra-superior").classList.remove("oculto");
    document.getElementById("btn-pausar").classList.add("oculto");
    document.getElementById("btn-voltar-topo").classList.remove("oculto");
    document.getElementById("hud-boss-esq").classList.add("oculto");
    document.getElementById("hud-boss-dir").classList.add("oculto");
    mostrarTela("tela-selecao-modos");
}

function prepararTelaJogo() {
    document.getElementById("modal-fim").classList.add("oculto");
    document.getElementById("barra-superior").classList.remove("oculto");
    document.getElementById("btn-pausar").classList.remove("oculto");
    document.getElementById("btn-voltar-topo").classList.add("oculto");
    document.getElementById("hud-boss-esq").classList.add("oculto");
    document.getElementById("hud-boss-dir").classList.add("oculto");
    if (typeof resetarLousaParaPartida === "function") resetarLousaParaPartida();
    mostrarTela("tela-jogo");
}

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randNaoZero(min, max) { let n = 0; while (n === 0) n = randInt(min, max); return n; }
function fmt(n) { const str = Number.isInteger(n) ? `${n}` : `${Number(n.toFixed(2))}`; return n < 0 ? `(${str})` : str; }

function gerarPorGrau(grau) {
    let ops = new Array("+", "-", "*", "/");
    let minV = -20, maxV = 25, neg = true;
    if (grau === 1) { ops = new Array("+", "-"); minV = 1; maxV = 15; neg = false; }
    else if (grau === 2) { minV = -12; maxV = 15; }
    else if (grau >= 5 && Math.random() < 0.45) {
        const a = randInt(-15, 22), b = randInt(-15, 22), c = randInt(-15, 22);
        const op1 = Math.random() < 0.5 ? "+" : "-", op2 = Math.random() < 0.5 ? "+" : "-";
        let r = op1 === "+" ? a + b : a - b;
        r = op2 === "+" ? r + c : r - c;
        estado.resultadoCorreto = r;
        return `${fmt(a)} ${op1} ${fmt(b)} ${op2} ${fmt(c)}`;
    }
    const op = ops[Math.floor(Math.random() * ops.length)];
    if (op === "/") {
        const divisor = randNaoZero(neg ? -10 : 2, 10), quociente = randNaoZero(neg ? -10 : 1, 10);
        estado.resultadoCorreto = quociente;
        return `${fmt(divisor * quociente)} ÷ ${fmt(divisor)}`;
    } else if (op === "*") {
        const a = randNaoZero(neg ? -12 : 2, 12), b = randNaoZero(neg ? -10 : 2, 10);
        estado.resultadoCorreto = a * b;
        return `${fmt(a)} x ${fmt(b)}`;
    } else {
        const a = randInt(minV, maxV), b = randInt(minV, maxV);
        estado.resultadoCorreto = op === "+" ? a + b : a - b;
        return `${fmt(a)} ${op} ${fmt(b)}`;
    }
}

function gerarExpressao() {
    if (estado.modo === "pratica") return gerarExpressaoPratica();
    if (estado.modo === "historia_romel") return gerarExpressaoFase10();
    if (estado.modo === "historia_boss") {
        const q = estado.questoesFase + 1;
        return gerarPorGrau(q <= 3 ? 2 : q <= 6 ? 3 : q <= 8 ? 4 : 5);
    }
    if (estado.modo === "historia_normal") return gerarExpressaoHistoria(estado.faseAtual);
    return gerarPorGrau(estado.nivel);
}

function tempoMaximoAtual() {
    if (estado.modo === "pratica") return estado.pratica.tempo;
    if (estado.modo === "historia_romel") return Math.max(60, estado.tempoRestante);
    if (estado.modo === "historia_boss" || estado.modo === "infinito_acumulado") return Math.max(30, estado.tempoRestante);
    if (estado.modo === "historia_normal" && (estado.faseAtual === 6 || estado.faseAtual === 7)) return 25;
    if (estado.modo === "historia_normal" && estado.faseAtual >= 8) return 35;
    return Math.max(6, estado.tempoBase - (estado.nivel - 1));
}

function proximaPergunta() {
    if (!estado.jogoAtivo || estado.pausado) return;
    pararTimers();
    if (estado.modo !== "historia_boss" && estado.modo !== "infinito_acumulado" && estado.modo !== "historia_romel") {
        estado.tempoRestante = tempoMaximoAtual();
    }

    const exp = gerarExpressao();
    const lblExp = document.getElementById("lbl-expressao");
    const lblAviso = document.getElementById("lbl-aviso-memoria");

    lblExp.textContent = exp;
    lblExp.style.color = "#ffffff";
    document.getElementById("lbl-nivel").textContent =
        estado.modo === "pratica" ? "TREINO PERSONALIZADO"
        : estado.modo === "infinito_acumulado" ? `TEMPO ACUMULADO - NIVEL ${estado.nivel}`
        : `NIVEL ${estado.nivel}`;

    if (estado.modo === "historia_boss" && (estado.questoesFase + 1) >= 5) {
        lblAviso.textContent = "MEMORIA RAPIDA: A conta vai sumir em 6 segundos!";
        estado.ocultarId = setTimeout(() => { lblExp.textContent = "[ ? ? ? ]"; lblExp.style.color = "#fbbf24"; }, 6000);
    } else {
        lblAviso.textContent = "";
    }

    const input = document.getElementById("txt-resposta");
    input.value = "";
    if (typeof estadoLousa === "undefined" || !estadoLousa.aberta) input.focus();

    const boxBarra = document.getElementById("box-barra-tempo");
    const lblCron = document.getElementById("lbl-cronometro");
    if (estado.modo === "pratica" && estado.pratica.tempo === 0) {
        boxBarra.classList.add("oculto");
        lblCron.textContent = "SEM LIMITE DE TEMPO";
    } else {
        boxBarra.classList.remove("oculto");
        atualizarCronometro();
    }
}

function atualizarCronometro() {
    if (estado.timerId) clearTimeout(estado.timerId);
    if (!estado.jogoAtivo || estado.pausado) return;
    if (estado.tempoRestante >= 0) {
        const pct = Math.min(100, Math.max(0, (estado.tempoRestante / tempoMaximoAtual()) * 100));
        document.getElementById("barra-tempo").style.width = `${pct}%`;
        document.getElementById("lbl-cronometro").textContent = `${Math.ceil(estado.tempoRestante)}s`;
        if (estado.tempoRestante > 0 && estado.tempoRestante <= 10) sons.tocar("alerta");
        estado.tempoRestante -= 1;
        estado.timerId = setTimeout(atualizarCronometro, 1000);
    } else {
        processarDerrota("O tempo acabou!");
    }
}

function interpretarNumeroOuFracao(texto) {
    const limpo = texto.trim().replace(",", ".");
    if (limpo.includes("/")) {
        const partes = limpo.split("/");
        if (partes.length === 2) {
            const num = parseFloat(partes.at(0));
            const den = parseFloat(partes.at(1));
            if (!isNaN(num) && !isNaN(den) && den !== 0) return num / den;
        }
        return NaN;
    }
    return parseFloat(limpo);
}

function verificarResposta() {
    if (!estado.jogoAtivo || estado.pausado) return;
    pararTimers();
    const texto = document.getElementById("txt-resposta").value;
    const valor = interpretarNumeroOuFracao(texto);
    if (texto.trim() === "" || isNaN(valor)) { processarDerrota("Entrada invalida! Digite apenas numeros."); return; }

    if (Math.abs(valor - estado.resultadoCorreto) < 0.02) {
        const ganhoPts = (typeof sortearAcertoDuplo === "function" && sortearAcertoDuplo()) ? 2 : 1;
        estado.pontuacao += ganhoPts;
        if (estado.modo === "pratica") {
            sons.tocar("acerto");
            document.getElementById("lbl-dir").textContent = `ACERTOS: ${estado.pontuacao}`;
            proximaPergunta();
        } else if (estado.modo === "infinito") {
            processarAcertoInfinito();
        } else if (estado.modo === "infinito_acumulado") {
            processarAcertoTempoAcumulado();
        } else if (estado.modo === "historia_normal") {
            sons.tocar("acerto");
            estado.questoesFase = Math.min(estado.totalQuestoesFase, estado.questoesFase + ganhoPts);
            document.getElementById("lbl-dir").textContent = `PROGRESSO: ${estado.questoesFase} / ${estado.totalQuestoesFase}`;
            if (estado.questoesFase >= estado.totalQuestoesFase) concluirFaseHistoria();
            else proximaPergunta();
        } else if (estado.modo === "historia_boss") {
            processarAcertoCisao();
        } else if (estado.modo === "historia_romel") {
            processarAcertoFase10();
        }
    } else {
        processarDerrota(`Errado! O resultado era ${estado.resultadoCorreto}.`);
    }
}

function pausarJogo() {
    if (!estado.jogoAtivo || estado.pausado) return;
    estado.pausado = true;
    pararTimers();
    document.getElementById("aviso-pausa").textContent = (estado.modo === "historia_boss" || estado.modo === "historia_romel")
        ? "Contra o Boss, pausar anula a questao atual sem causar dano nele."
        : "Voce perdeu os pontos desta questao. Ao continuar, uma nova conta sera gerada.";
    document.getElementById("modal-pausa").classList.remove("oculto");
}

function continuarPausa() {
    if (!estado.pausado) return;
    estado.pausado = false;
    document.getElementById("modal-pausa").classList.add("oculto");
    proximaPergunta();
}

function processarDerrota(motivo) {
    estado.jogoAtivo = false;
    estado.pausado = false;
    encerrarSessaoTempo();
    if (typeof esconderLousaTotalmente === "function") esconderLousaTotalmente();
    if (typeof desativarVisualCisao === "function") desativarVisualCisao();
    if (typeof desativarVisualRomel === "function") desativarVisualRomel();
    sons.tocar("erro");

    if (estado.modo === "pratica") {
        exibirModalFim("FIM DO TREINO", `${motivo} Voce acertou ${estado.pontuacao} questoes neste treino.`, false, () => iniciarModoPratica(), "TREINAR NOVAMENTE");
        return;
    }
    if (estado.modo === "historia_romel") {
        const nomeDerrota = (typeof ESTADO_FASE10 !== "undefined" && ESTADO_FASE10.modoRomelAtivo) ? "ROMEL" : "???";
        exibirModalFim(`${nomeDerrota} VENCEU!`, `${motivo} Voce acertou ${estado.questoesFase} de 25 questoes.`, true, () => iniciarFase10(), "TENTAR NOVAMENTE");
        return;
    }
    if (estado.modo === "historia_boss") {
        exibirModalFim(obterMensagemBoss(), `${motivo} Voce acertou ${estado.questoesFase} de 10 perguntas contra Cisao.`, true, () => iniciarFase5Cisao(), "TENTAR NOVAMENTE");
        return;
    }
    if (estado.modo === "historia_normal") {
        exibirModalFim("FIM DE JOGO", `${motivo} Voce falhou no Nivel ${estado.faseAtual}.`, false, () => iniciarFaseHistoria(estado.faseAtual), "TENTAR NOVAMENTE");
        return;
    }

    const ehAcumulado = (estado.modo === "infinito_acumulado");
    if (ehAcumulado) {
        if (estado.pontuacao > estado.recordeAcumulado) { estado.recordeAcumulado = estado.pontuacao; salvarProgresso(); }
        exibirModalFim("FIM DE JOGO", `${motivo} Sua pontuacao no Tempo Acumulado: ${estado.pontuacao} pontos.`, false, () => iniciarModoTempoAcumulado(), "JOGAR NOVAMENTE");
    } else {
        if (estado.pontuacao > estado.recorde) { estado.recorde = estado.pontuacao; salvarProgresso(); }
        exibirModalFim("FIM DE JOGO", `${motivo} Sua pontuacao no Speed Blitz: ${estado.pontuacao} pontos.`, false, () => iniciarModoInfinito("blitz"), "JOGAR NOVAMENTE");
    }
}

function exibirModalFim(titulo, detalhe, telaPretaBoss, acaoPrimaria, textoPrimario) {
    const modal = document.getElementById("modal-fim");
    const caixa = document.getElementById("caixa-fim");
    const lblTitulo = document.getElementById("titulo-fim");
    const btnPrimario = document.getElementById("btn-fim-primario");
    modal.classList.toggle("overlay-preto", telaPretaBoss);
    caixa.style.borderColor = telaPretaBoss ? "#f87171" : "#38bdf8";
    lblTitulo.style.color = telaPretaBoss ? "#f87171" : "#38bdf8";
    lblTitulo.textContent = titulo;
    document.getElementById("detalhe-fim").textContent = detalhe;
    btnPrimario.textContent = textoPrimario;
    btnPrimario.onclick = acaoPrimaria;
    modal.classList.remove("oculto");
}

function pararTimers() {
    if (estado.timerId) clearTimeout(estado.timerId);
    if (estado.ocultarId) clearTimeout(estado.ocultarId);
    estado.timerId = null;
    estado.ocultarId = null;
}

function alternarSinalResposta() {
    if (!estado.jogoAtivo || estado.pausado) return;
    const input = document.getElementById("txt-resposta");
    let val = input.value.trim();
    if (val === "") input.value = "-";
    else if (val.startsWith("-")) input.value = val.slice(1);
    else if (val.startsWith("+")) input.value = "-" + val.slice(1);
    else input.value = "-" + val;
    input.focus();
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && document.activeElement && document.activeElement.id === "lousa-texto") return;
    if (e.key === "Enter" && estado.jogoAtivo && !estado.pausado) verificarResposta();
    else if (e.key === "Escape" && estado.jogoAtivo && !estado.pausado) pausarJogo();
});
