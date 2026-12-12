const ESTADO_CISAO = {
    ativo: false,
    intervaloFormulasId: null,
    introTimeoutId: null
};

function exibirIntroBoss(nome, corClasse, aoTerminar) {
    const overlay = document.getElementById("overlay-intro-boss");
    const lblNome = document.getElementById("intro-boss-nome");
    if (!overlay || !lblNome) {
        aoTerminar();
        return;
    }
    if (ESTADO_CISAO.introTimeoutId) clearTimeout(ESTADO_CISAO.introTimeoutId);
    lblNome.textContent = nome;
    lblNome.className = `intro-boss-titulo ${corClasse}`;
    overlay.classList.remove("oculto");

    ESTADO_CISAO.introTimeoutId = setTimeout(() => {
        overlay.classList.add("oculto");
        ESTADO_CISAO.introTimeoutId = null;
        aoTerminar();
    }, 2200);
}

function iniciarFase5Cisao() {
    sons.iniciarContexto();
    pararTimers();
    desativarVisualCisao();
    if (typeof desativarVisualRomel === "function") desativarVisualRomel();

    exibirIntroBoss("CISAO", "txt-roxo", () => {
        const bonusTempo = typeof obterBonusTempoBoss === "function" ? obterBonusTempoBoss() : 0;
        estado.modo = "historia_boss";
        estado.faseAtual = 5;
        estado.nivel = 5;
        estado.pontuacao = 0;
        estado.questoesFase = 0;
        estado.totalQuestoesFase = 10;
        estado.vidaBoss = 100;
        estado.tempoRestante = 30 + bonusTempo;
        estado.jogoAtivo = true;
        estado.pausado = false;
        estado.inicioPartidaMs = Date.now();
        estado.inicioCisaoMs = Date.now();

        prepararTelaJogo();
        document.getElementById("placar-normal").classList.add("oculto");
        document.getElementById("hud-boss-esq").classList.remove("oculto");
        document.getElementById("hud-boss-dir").classList.remove("oculto");

        ativarVisualCisao();
        atualizarBossCisaoUI();
        proximaPergunta();
    });
}

function atualizarBossCisaoUI() {
    const qExibir = Math.min(estado.questoesFase + 1, 10);
    const tituloBoss = document.getElementById("titulo-boss-nome");
    if (tituloBoss) {
        tituloBoss.textContent = `CISAO (${estado.vidaBoss}/100)`;
        tituloBoss.className = "txt-roxo";
    }
    document.getElementById("hud-boss-esq").textContent = `QUESTAO ${qExibir} / 10`;
    const pct = Math.max(0, Math.min(100, estado.vidaBoss));
    document.getElementById("barra-hp-boss").style.width = `${pct}%`;
}

function ativarVisualCisao() {
    ESTADO_CISAO.ativo = true;
    const fundo = document.getElementById("fundo-cisao-efeitos");
    if (fundo) fundo.classList.add("ativo");

    for (let i = 0; i < 7; i++) spawnFormulaGeometricaCisao();
    if (ESTADO_CISAO.intervaloFormulasId) clearInterval(ESTADO_CISAO.intervaloFormulasId);
    ESTADO_CISAO.intervaloFormulasId = setInterval(spawnFormulaGeometricaCisao, 550);
}

function desativarVisualCisao() {
    ESTADO_CISAO.ativo = false;
    const fundo = document.getElementById("fundo-cisao-efeitos");
    if (fundo) fundo.classList.remove("ativo");
    if (ESTADO_CISAO.intervaloFormulasId) {
        clearInterval(ESTADO_CISAO.intervaloFormulasId);
        ESTADO_CISAO.intervaloFormulasId = null;
    }
    const camada = document.getElementById("cisao-formulas-camada");
    if (camada) camada.innerHTML = "";
}

function spawnFormulaGeometricaCisao() {
    const camada = document.getElementById("cisao-formulas-camada");
    if (!camada || !ESTADO_CISAO.ativo) return;
    const formulas = new Array(
        "V_prisma = Ab x h",
        "V_piramide = (Ab x h) / 3",
        "A_triangulo = (b x h) / 2",
        "a² + b² = c²",
        "A_circulo = π x r²",
        "V_cilindro = π x r² x h",
        "V_cone = (π x r² x h) / 3",
        "V_esfera = (4/3) x π x r³",
        "A_trapezio = ((B + b) x h) / 2",
        "At_prisma = 2 x Ab + Al"
    );
    const el = document.createElement("div");
    el.className = "cisao-formula-item";
    el.textContent = formulas[randInt(0, formulas.length - 1)];
    el.style.left = `${randInt(5, 80)}%`;
    el.style.top = `${randInt(15, 86)}%`;
    el.style.animationDuration = `${randInt(3, 5)}s`;
    camada.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 5000);
}

function processarAcertoCisao() {
    const passos = (typeof sortearAcertoDuplo === "function" && sortearAcertoDuplo()) ? 2 : 1;
    const multDano = typeof obterMultiplicadorDanoBoss === "function" ? obterMultiplicadorDanoBoss() : 1;

    estado.questoesFase = Math.min(10, estado.questoesFase + passos);
    estado.vidaBoss = Math.max(0, estado.vidaBoss - (10 * multDano * passos));
    const bonus = typeof estadoLousa !== "undefined" ? estadoLousa.bonusTempoCisao : 2;
    estado.tempoRestante = Number((estado.tempoRestante + (bonus * passos)).toFixed(1));
    atualizarBossCisaoUI();

    if (estado.vidaBoss <= 0 || estado.questoesFase >= 10) {
        derrotarBoss();
    } else {
        sons.tocar("dano_boss");
        proximaPergunta();
    }
}

function obterMensagemBoss() {
    const a = estado.questoesFase;
    if (a <= 2) return "ESTUDE MAIS.";
    if (a <= 4) return "VOCE ESTA COM SONO?";
    if (a <= 6) return "O NERVOSISMO E UM GRANDE PROBLEMA.";
    if (a <= 8) return "A ADRENALINA ESTA GRANDE... MAS NAO FOI O SUFICIENTE.";
    return "QUASE LA! A ADRENALINA ESTA GRANDE, FALTOU APENAS UM GOLPE!";
}

function derrotarBoss() {
    estado.jogoAtivo = false;
    encerrarSessaoTempo();
    desativarVisualCisao();
    if (typeof esconderLousaTotalmente === "function") esconderLousaTotalmente();
    sons.tocar("vitoria_boss");
    const tempoCisao = (Date.now() - estado.inicioCisaoMs) / 1000;
    if (typeof registrarTempoCisao === "function") registrarTempoCisao(tempoCisao);
    if (typeof adicionarRecompensas === "function") adicionarRecompensas(150, 120);
    if (estado.nivelDesbloqueado < 6) { estado.nivelDesbloqueado = 6; salvarProgresso(); }
    exibirModalFim("CISAO DERROTADO!", `Tempo: ${tempoCisao.toFixed(1)}s! Voce ganhou +150 XP e +120 moedas!`, false, () => abrirModoHistoria(), "VOLTAR AS FASES");
}
