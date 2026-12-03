function iniciarModoTempoAcumulado() {
    sons.iniciarContexto();
    pararTimers();
    document.getElementById("modal-escolha-infinito").classList.add("oculto");

    estado.modo = "infinito_acumulado";
    estado.nivel = 1;
    estado.pontuacao = 0;
    estado.acertosNoNivel = 0;
    estado.tempoRestante = 30;
    estado.jogoAtivo = true;
    estado.pausado = false;
    estado.inicioPartidaMs = Date.now();

    prepararTelaJogo();
    document.getElementById("painel-boss").classList.add("oculto");
    document.getElementById("placar-normal").classList.remove("oculto");
    document.getElementById("lbl-esq").textContent = `RECORDE: ${estado.recordeAcumulado}`;
    document.getElementById("lbl-dir").textContent = "PONTOS: 0";
    proximaPergunta();
}

function processarAcertoTempoAcumulado() {
    sons.tocar("acerto");
    estado.tempoRestante += 2;
    estado.acertosNoNivel += 1;
    if (estado.acertosNoNivel === 3) {
        estado.nivel += 1;
        estado.acertosNoNivel = 0;
        const moedasGanhas = (estado.nivel - 1) * 5;
        const xpGanho = (estado.nivel - 1) * 10;
        if (typeof adicionarRecompensas === "function") adicionarRecompensas(xpGanho, moedasGanhas);
        if (typeof verificarDesbloqueioTitulos === "function") verificarDesbloqueioTitulos(estado.nivel);
    }
    document.getElementById("lbl-dir").textContent = `PONTOS: ${estado.pontuacao}`;
    proximaPergunta();
}
