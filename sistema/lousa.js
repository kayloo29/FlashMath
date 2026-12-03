const estadoLousa = {
    aberta: false,
    historico: [""],
    indiceHistorico: 0,
    eventoCisao70Disparado: false,
    bonusTempoCisao: 2,
    arrastando: false,
    moveu: false,
    offsetX: 0,
    offsetY: 0
};

function resetarLousaParaPartida() {
    estadoLousa.aberta = false;
    estadoLousa.historico = [""];
    estadoLousa.indiceHistorico = 0;
    estadoLousa.eventoCisao70Disparado = false;
    estadoLousa.bonusTempoCisao = 2;

    const widget = document.getElementById("lousa-flutuante");
    const quadro = document.getElementById("lousa-quadro");
    const seta = document.getElementById("lousa-seta");
    const texto = document.getElementById("lousa-texto");

    if (texto) texto.value = "";
    if (quadro) quadro.classList.add("oculto");
    if (seta) seta.textContent = "▼";
    if (widget) widget.classList.remove("oculto");
}

function esconderLousaTotalmente() {
    const widget = document.getElementById("lousa-flutuante");
    const quadro = document.getElementById("lousa-quadro");
    if (quadro) quadro.classList.add("oculto");
    if (widget) widget.classList.add("oculto");
    estadoLousa.aberta = false;
}

function alternarLousa() {
    if (estadoLousa.moveu) {
        estadoLousa.moveu = false;
        return;
    }

    if (
        !estadoLousa.aberta &&
        estado.modo === "historia_boss" &&
        estado.vidaBoss <= 70 &&
        estado.vidaBoss >= 10 &&
        !estadoLousa.eventoCisao70Disparado
    ) {
        estadoLousa.eventoCisao70Disparado = true;
        estado.pausado = true;
        pararTimers();
        document.getElementById("modal-cisao-lousa").classList.remove("oculto");
        return;
    }

    aplicarAberturaLousa(!estadoLousa.aberta);
}

function aplicarAberturaLousa(abrir) {
    estadoLousa.aberta = abrir;
    const quadro = document.getElementById("lousa-quadro");
    const seta = document.getElementById("lousa-seta");
    const texto = document.getElementById("lousa-texto");

    if (abrir) {
        quadro.classList.remove("oculto");
        seta.textContent = "▲";
        texto.focus();
    } else {
        quadro.classList.add("oculto");
        seta.textContent = "▼";
        const resp = document.getElementById("txt-resposta");
        if (resp) resp.focus();
    }
}
function responderCisaoLousa(aceitou) {
    document.getElementById("modal-cisao-lousa").classList.add("oculto");

    if (aceitou) {
        estado.pausado = false;
        estado.tempoRestante = Math.max(1, estado.tempoRestante - 4);
        estadoLousa.bonusTempoCisao = 2.5;
        aplicarAberturaLousa(true);
        atualizarCronometro();
    } else {
        estado.jogoAtivo = false;
        estado.pausado = false;
        esconderLousaTotalmente();
        sons.tocar("erro");
        exibirModalFim(
            "ELE PEDIU CALCULO?",
            `Voce recusou a lousa contra Cisao no Nivel 5. Acertos: ${estado.questoesFase} / 10.`,
            true,
            () => iniciarFaseHistoria(5),
            "TENTAR NOVAMENTE"
        );
    }
}

function registrarDigitacaoLousa() {
    const val = document.getElementById("lousa-texto").value;
    if (estadoLousa.historico[estadoLousa.indiceHistorico] !== val) {
        estadoLousa.historico = estadoLousa.historico.slice(0, estadoLousa.indiceHistorico + 1);
        estadoLousa.historico.push(val);
        estadoLousa.indiceHistorico = estadoLousa.historico.length - 1;
    }
}

function limparLousa() {
    const texto = document.getElementById("lousa-texto");
    if (texto.value !== "") {
        registrarDigitacaoLousa();
        texto.value = "";
        estadoLousa.historico.push("");
        estadoLousa.indiceHistorico = estadoLousa.historico.length - 1;
    }
    texto.focus();
}

function desfazerLousa() {
    const texto = document.getElementById("lousa-texto");
    if (estadoLousa.indiceHistorico > 0) {
        estadoLousa.indiceHistorico -= 1;
        texto.value = estadoLousa.historico[estadoLousa.indiceHistorico];
    }
    texto.focus();
}

(function iniciarArrasteLousa() {
    window.addEventListener("DOMContentLoaded", () => {
        const widget = document.getElementById("lousa-flutuante");
        const alca = document.getElementById("lousa-alca");
        if (!widget || !alca) return;

        function comecar(clientX, clientY) {
            const rect = widget.getBoundingClientRect();
            estadoLousa.arrastando = true;
            estadoLousa.moveu = false;
            estadoLousa.offsetX = clientX - rect.left;
            estadoLousa.offsetY = clientY - rect.top;
            widget.style.right = "auto";
            widget.style.bottom = "auto";
            widget.style.left = rect.left + "px";
            widget.style.top = rect.top + "px";
        }

        function mover(clientX, clientY) {
            if (!estadoLousa.arrastando) return;
            estadoLousa.moveu = true;
            const maxX = window.innerWidth - widget.offsetWidth;
            const maxY = window.innerHeight - widget.offsetHeight;
            const novoX = Math.max(0, Math.min(maxX, clientX - estadoLousa.offsetX));
            const novoY = Math.max(0, Math.min(maxY, clientY - estadoLousa.offsetY));
            widget.style.left = novoX + "px";
            widget.style.top = novoY + "px";
        }

        function parar() {
            estadoLousa.arrastando = false;
        }

        alca.addEventListener("mousedown", (e) => comecar(e.clientX, e.clientY));
        window.addEventListener("mousemove", (e) => mover(e.clientX, e.clientY));
        window.addEventListener("mouseup", parar);

        alca.addEventListener("touchstart", (e) => {
            const t = e.touches[0];
            comecar(t.clientX, t.clientY);
        }, { passive: true });
        window.addEventListener("touchmove", (e) => {
            if (!estadoLousa.arrastando) return;
            const t = e.touches[0];
            mover(t.clientX, t.clientY);
        }, { passive: true });
        window.addEventListener("touchend", parar);
    });
})();
