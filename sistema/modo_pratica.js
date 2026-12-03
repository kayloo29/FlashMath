function abrirModoPratica() {
    pararTimers();
    encerrarSessaoTempo();
    if (typeof esconderLousaTotalmente === "function") esconderLousaTotalmente();
    estado.jogoAtivo = false;
    document.getElementById("modal-fim").classList.add("oculto");
    document.getElementById("modal-config-pratica").classList.add("oculto");
    document.getElementById("barra-superior").classList.remove("oculto");
    document.getElementById("btn-pausar").classList.add("oculto");
    document.getElementById("btn-voltar-topo").classList.remove("oculto");
    mostrarTela("tela-pratica");
}

function abrirConfigPratica(opInicial) {
    estado.pratica.operacoes = [opInicial];
    estado.pratica.sinais = false;
    estado.pratica.decimais = false;
    document.getElementById("inp-tempo-pratica").value = 15;
    atualizarUIConfigPratica();
    document.getElementById("modal-config-pratica").classList.remove("oculto");
}

function fecharConfigPratica() {
    document.getElementById("modal-config-pratica").classList.add("oculto");
}

function alternarOpPratica(op) {
    const idx = estado.pratica.operacoes.indexOf(op);
    if (idx > -1) {
        if (estado.pratica.operacoes.length > 1) estado.pratica.operacoes.splice(idx, 1);
    } else {
        estado.pratica.operacoes.push(op);
    }
    atualizarUIConfigPratica();
}

function alternarFlagPratica(campo) {
    estado.pratica[campo] = !estado.pratica[campo];
    atualizarUIConfigPratica();
}

function atualizarUIConfigPratica() {
    const mapa = { "+": "tog-soma", "-": "tog-sub", "/": "tog-div", "*": "tog-mult" };
    Object.keys(mapa).forEach(op => {
        document.getElementById(mapa[op]).classList.toggle("ativo", estado.pratica.operacoes.includes(op));
    });
    const btnSinais = document.getElementById("btn-tog-sinais");
    btnSinais.textContent = estado.pratica.sinais ? "SIM" : "NAO";
    btnSinais.classList.toggle("ativo", estado.pratica.sinais);

    const btnDec = document.getElementById("btn-tog-decimais");
    btnDec.textContent = estado.pratica.decimais ? "SIM" : "NAO";
    btnDec.classList.toggle("ativo", estado.pratica.decimais);
}

function iniciarModoPratica() {
    sons.iniciarContexto();
    pararTimers();
    const tempoDigitado = parseInt(document.getElementById("inp-tempo-pratica").value, 10);
    estado.pratica.tempo = isNaN(tempoDigitado) || tempoDigitado < 0 ? 15 : tempoDigitado;
    estado.modo = "pratica";
    estado.pontuacao = 0;
    estado.jogoAtivo = true;
    estado.pausado = false;
    estado.inicioPartidaMs = Date.now();

    document.getElementById("modal-config-pratica").classList.add("oculto");
    prepararTelaJogo();
    document.getElementById("painel-boss").classList.add("oculto");
    document.getElementById("placar-normal").classList.remove("oculto");
    document.getElementById("lbl-esq").textContent = "MODO PRATICA";
    document.getElementById("lbl-dir").textContent = "ACERTOS: 0";
    proximaPergunta();
}

function gerarExpressaoPratica() {
    const ops = estado.pratica.operacoes;
    const op = ops[Math.floor(Math.random() * ops.length)];
    const neg = estado.pratica.sinais;
    const dec = estado.pratica.decimais;

    if (op === "/") {
        const divisor = randNaoZero(neg ? -10 : 2, 10);
        let quociente = randNaoZero(neg ? -10 : 1, 10);
        if (dec) {
            const decPart = [0.5, 0.2, 0.4, 0.5, 0.8][randInt(0, 4)];
            quociente = Number((quociente + (quociente < 0 ? -decPart : decPart)).toFixed(1));
        }
        estado.resultadoCorreto = quociente;
        return `${fmt(Number((divisor * quociente).toFixed(2)))} ÷ ${fmt(divisor)}`;
    }
    if (op === "*") {
        let a = randNaoZero(neg ? -12 : 2, 12);
        let b = randNaoZero(neg ? -10 : 2, 10);
        if (dec) a = Number((a + (a < 0 ? -0.5 : 0.5)).toFixed(1));
        estado.resultadoCorreto = Number((a * b).toFixed(2));
        return `${fmt(a)} x ${fmt(b)}`;
    }
    let a = randInt(neg ? -20 : 1, 25);
    let b = randInt(neg ? -20 : 1, 25);
    if (dec) {
        a = Number((a + randInt(1, 9) / 10).toFixed(1));
        b = Number((b + randInt(1, 9) / 10).toFixed(1));
    }
    estado.resultadoCorreto = Number((op === "+" ? a + b : a - b).toFixed(2));
    return `${fmt(a)} ${op} ${fmt(b)}`;
}
