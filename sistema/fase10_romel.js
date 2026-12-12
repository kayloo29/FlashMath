const ESTADO_FASE10 = {
    desbloqueada: localStorage.getItem("flashmath_pub_f10_liberada") === "true",
    modoRomelAtivo: false,
    intervaloCalculosId: null
};

function salvarEstadoFase10() {
    localStorage.setItem("flashmath_pub_f10_liberada", ESTADO_FASE10.desbloqueada);
}

function abrirModalCodigoFase10() {
    if (ESTADO_FASE10.desbloqueada) {
        iniciarFase10();
        return;
    }
    const msg = document.getElementById("msg-codigo-f10");
    const inp = document.getElementById("inp-codigo-f10");
    if (msg) msg.textContent = "";
    if (inp) inp.value = "";
    document.getElementById("modal-codigo-f10").classList.remove("oculto");
}

function validarCodigoFase10() {
    const msg = document.getElementById("msg-codigo-f10");
    const digitado = (document.getElementById("inp-codigo-f10").value || "").trim().toUpperCase();

    if (perfil.nivel < 5) {
        msg.className = "txt-vermelho";
        msg.textContent = `Requer no minimo Nivel 5 no perfil! (Atual: Nivel ${perfil.nivel})`;
        return;
    }
    if (digitado !== "ROMEL") {
        msg.className = "txt-vermelho";
        msg.textContent = "Codigo incorreto! Descubra no Nivel 5 da Progressao Aritmetica.";
        return;
    }

    ESTADO_FASE10.desbloqueada = true;
    salvarEstadoFase10();
    document.getElementById("modal-codigo-f10").classList.add("oculto");
    iniciarFase10();
}

function iniciarFase10() {
    sons.iniciarContexto();
    pararTimers();
    desativarVisualRomel();
    if (typeof desativarVisualCisao === "function") desativarVisualCisao();

    const abrirBatalha = () => {
        const bonusTempo = typeof obterBonusTempoBoss === "function" ? obterBonusTempoBoss() : 0;
        estado.modo = "historia_romel";
        estado.faseAtual = 10;
        estado.nivel = 10;
        estado.pontuacao = 0;
        estado.questoesFase = 0;
        estado.totalQuestoesFase = 25;
        estado.vidaBoss = 250;
        estado.tempoRestante = 60 + bonusTempo;
        estado.jogoAtivo = true;
        estado.pausado = false;
        estado.inicioPartidaMs = Date.now();
        ESTADO_FASE10.modoRomelAtivo = false;

        prepararTelaJogo();
        document.getElementById("placar-normal").classList.add("oculto");
        document.getElementById("hud-boss-esq").classList.remove("oculto");
        document.getElementById("hud-boss-dir").classList.remove("oculto");
        atualizarBossRomelUI();
        proximaPergunta();
    };

    if (typeof exibirIntroBoss === "function") {
        exibirIntroBoss("???", "txt-ciano", abrirBatalha);
    } else {
        abrirBatalha();
    }
}

function atualizarBossRomelUI() {
    const qExibir = Math.min(estado.questoesFase + 1, 25);
    const nomeBoss = ESTADO_FASE10.modoRomelAtivo ? "ROMEL" : "???";
    const tituloBoss = document.getElementById("titulo-boss-nome");
    if (tituloBoss) {
        tituloBoss.textContent = `${nomeBoss} (${estado.vidaBoss}/250)`;
        tituloBoss.className = "txt-ciano";
    }
    document.getElementById("hud-boss-esq").textContent = `QUESTAO ${qExibir} / 25`;
    const pct = Math.max(0, Math.min(100, (estado.vidaBoss / 250) * 100));
    document.getElementById("barra-hp-boss").style.width = `${pct}%`;
}

function ativarVisualRomel() {
    if (ESTADO_FASE10.modoRomelAtivo) return;
    ESTADO_FASE10.modoRomelAtivo = true;
    const fundo = document.getElementById("fundo-romel-efeitos");
    if (fundo) fundo.classList.add("ativo");

    for (let i = 0; i < 8; i++) spawnCalculoFundoRomel();
    if (ESTADO_FASE10.intervaloCalculosId) clearInterval(ESTADO_FASE10.intervaloCalculosId);
    ESTADO_FASE10.intervaloCalculosId = setInterval(spawnCalculoFundoRomel, 450);
}

function desativarVisualRomel() {
    ESTADO_FASE10.modoRomelAtivo = false;
    const fundo = document.getElementById("fundo-romel-efeitos");
    if (fundo) fundo.classList.remove("ativo");
    if (ESTADO_FASE10.intervaloCalculosId) {
        clearInterval(ESTADO_FASE10.intervaloCalculosId);
        ESTADO_FASE10.intervaloCalculosId = null;
    }
    const camada = document.getElementById("romel-calculos-camada");
    if (camada) camada.innerHTML = "";
}

function spawnCalculoFundoRomel() {
    const camada = document.getElementById("romel-calculos-camada");
    if (!camada || !ESTADO_FASE10.modoRomelAtivo) return;
    const amostras = new Array(
        "1/5 x 25 - 14", "(-8) x 3 + 1/2", "(12 - 20) ÷ (-4)", "3/4 x 16 - 9",
        "(-15 + 7) x (-2)", "1/5 - 25", "(45 ÷ 9) x (-3)", "2/5 x 30 + (-7)",
        "0.5 x 0.4 + 1/5", "(-3/4) ÷ (1/2)", "(18 - 42) ÷ 6", "7/10 + 3/5"
    );
    const el = document.createElement("div");
    el.className = "romel-calc-item";
    el.textContent = amostras[randInt(0, amostras.length - 1)];
    el.style.left = `${randInt(4, 86)}%`;
    el.style.top = `${randInt(14, 88)}%`;
    el.style.animationDuration = `${randInt(3, 5)}s`;
    camada.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 5000);
}

function gerarExpressaoFase10() {
    const q = estado.questoesFase + 1;

    if (q <= 5) {
        if (Math.random() < 0.5) {
            const a = randInt(15, 45);
            const b = randInt(8, 25);
            estado.resultadoCorreto = a - b;
            return `${a} - ${b}`;
        } else {
            const a = randInt(8, 22);
            const b = randInt(2, 6);
            const c = randInt(5, 18);
            estado.resultadoCorreto = a * b - c;
            return `${a} x ${b} - ${c}`;
        }
    }

    if (q <= 12) {
        const dens = new Array(2, 4, 5);
        const den = dens[randInt(0, 2)];
        const num = randInt(1, den - 1);
        if (Math.random() < 0.5) {
            const mult = den * randInt(2, 7);
            const extra = randInt(-15, 15);
            estado.resultadoCorreto = Number(((num / den) * mult + extra).toFixed(2));
            return `(${num}/${den} x ${mult}) ${extra >= 0 ? "+ " + extra : "- " + Math.abs(extra)}`;
        } else {
            const sub = randInt(5, 25);
            estado.resultadoCorreto = Number(((num / den) - sub).toFixed(2));
            return `${num}/${den} - ${sub}`;
        }
    }

    if (q <= 19) {
        const dens = new Array(2, 4, 5, 10);
        const den = dens[randInt(0, 3)];
        const num = randInt(1, den * 2);
        const mult = den * randNaoZero(-5, 6);
        const div = randNaoZero(-5, 5);
        const base = randInt(-20, 20);
        const parte1 = (num / den) * mult;
        const parte2 = div * randNaoZero(-4, 4);
        estado.resultadoCorreto = Number((parte1 + (parte2 / div) + base).toFixed(2));
        return `(${num}/${den} x ${fmt(mult)}) + (${fmt(parte2)} ÷ ${fmt(div)}) ${base >= 0 ? "+ " + base : "- " + Math.abs(base)}`;
    }

    const dens = new Array(2, 4, 5);
    const den = dens[randInt(0, 2)];
    const n1 = randInt(1, den * 2);
    const n2 = randInt(1, den * 2);
    const mult = randNaoZero(-5, 6);
    const divisor = randNaoZero(-6, 6);
    const dividendo = divisor * randNaoZero(-7, 7);
    const somaFrac = (n1 + n2) / den;
    estado.resultadoCorreto = Number((somaFrac * mult - (dividendo / divisor)).toFixed(2));
    return `((${n1}/${den} + ${n2}/${den}) x ${fmt(mult)}) - (${fmt(dividendo)} ÷ ${fmt(divisor)})`;
}

function processarAcertoFase10() {
    const passos = (typeof sortearAcertoDuplo === "function" && sortearAcertoDuplo()) ? 2 : 1;
    const multDano = typeof obterMultiplicadorDanoBoss === "function" ? obterMultiplicadorDanoBoss() : 1;

    estado.questoesFase = Math.min(25, estado.questoesFase + passos);
    estado.vidaBoss = Math.max(0, estado.vidaBoss - (10 * multDano * passos));
    estado.tempoRestante = Number((estado.tempoRestante + (5 * passos)).toFixed(1));

    const danoCausado = 250 - estado.vidaBoss;
    if (danoCausado >= 50 && !ESTADO_FASE10.modoRomelAtivo) {
        ativarVisualRomel();
    }

    atualizarBossRomelUI();

    if (estado.vidaBoss <= 0 || estado.questoesFase >= 25) {
        derrotarRomel();
    } else {
        sons.tocar("dano_boss");
        proximaPergunta();
    }
}

function derrotarRomel() {
    estado.jogoAtivo = false;
    encerrarSessaoTempo();
    desativarVisualRomel();
    if (typeof esconderLousaTotalmente === "function") esconderLousaTotalmente();
    sons.tocar("vitoria_boss");
    if (typeof adicionarRecompensas === "function") adicionarRecompensas(10000, 3000);
    exibirModalFim(
        "ROMEL DERROTADO!",
        "Incrivel! Voce superou todas as 25 questoes e ganhou +10.000 XP e +3.000 moedas!",
        false,
        () => abrirModoHistoria(),
        "VOLTAR AS FASES"
    );
}
