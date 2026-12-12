const CATALOGO_TITULOS = {
    leite_ninho: { id: "leite_ninho", nome: "Leite ninho", requisito: "Alcancar o Nivel 5 no Modo Infinito" },
    leite_materno: { id: "leite_materno", nome: "Leite materno", requisito: "Alcancar o Nivel 10 no Modo Infinito" },
    calc_30min: { id: "calc_30min", nome: "30 Minuto de Calculo", requisito: "Nivel 1 da Progressao Aritmetica" },
    novato_dedicado: { id: "novato_dedicado", nome: "Novato Dedicado", requisito: "Nivel 2 da Progressao Aritmetica" },
    algoz_nona: { id: "algoz_nona", nome: "Algoz da Nona Potencia", requisito: "Derrotar Cisao 9 vezes" },
    rico_qi: { id: "rico_qi", nome: "Eu sou rico seu pai também a diferença é o Qi que voce tem", requisito: "Comprado na Loja (3.000 moedas)" },
    focado_mat: { id: "focado_mat", nome: "Focado na matemática", requisito: "Comprado na Loja (3.000 moedas)" },
    principe_mat: { id: "principe_mat", nome: "Principe da matematica", requisito: "Comprado na Loja (3.000 moedas + Nv.20 + Infinito Nv.15)" },
    aprendiz_romel: { id: "aprendiz_romel", nome: "Aprendiz de Romel", requisito: "Resgatado pelo codigo ROMEL (Nivel 5+)" },
    aprendiz_cisao: { id: "aprendiz_cisao", nome: "Aprendiz de cisão", requisito: "Resgatado pelo codigo CISAO (Nivel 5+)" },
    atualizacao_6: { id: "atualizacao_6", nome: "Atualização 6", requisito: "Resgatado pelo codigo UPDATE6 (Nivel 5+)" },
    titulo_flashmath: { id: "titulo_flashmath", nome: "FlashMath", requisito: "Resgatado pelo codigo MATEMATICA (Nivel 5+)" },
    craque_calculo: { id: "craque_calculo", nome: "Craque de Calculo", requisito: "Resgatado pelo codigo CRAQUE DE CALCULO (Nivel 5+)" }
};

const perfil = {
    nivel: parseInt(localStorage.getItem("flashmath_pub_nivel") || "1", 10),
    xp: parseInt(localStorage.getItem("flashmath_pub_xp") || "0", 10),
    dinheiro: parseInt(localStorage.getItem("flashmath_pub_dinheiro") || "0", 10),
    tempoJogadoSeg: parseFloat(localStorage.getItem("flashmath_pub_tempo_seg") || "0"),
    melhorTempoCisao: localStorage.getItem("flashmath_pub_cisao_sec") ? parseFloat(localStorage.getItem("flashmath_pub_cisao_sec")) : null,
    vitoriasCisao: parseInt(localStorage.getItem("flashmath_pub_cisao_wins") || "0", 10),
    maiorNivelInfinito: parseInt(localStorage.getItem("flashmath_pub_max_inf") || "1", 10),
    titulosDesbloqueados: JSON.parse(localStorage.getItem("flashmath_pub_titulos") || "[]"),
    tituloEquipado: localStorage.getItem("flashmath_pub_titulo_eq") || "",
    mostrarTituloPerfil: localStorage.getItem("flashmath_pub_mostrar_tit") !== "false"
};

function salvarPerfilLocal() {
    localStorage.setItem("flashmath_pub_nivel", perfil.nivel);
    localStorage.setItem("flashmath_pub_xp", perfil.xp);
    localStorage.setItem("flashmath_pub_dinheiro", perfil.dinheiro);
    localStorage.setItem("flashmath_pub_tempo_seg", perfil.tempoJogadoSeg.toFixed(1));
    if (perfil.melhorTempoCisao !== null) {
        localStorage.setItem("flashmath_pub_cisao_sec", perfil.melhorTempoCisao.toFixed(1));
    }
    localStorage.setItem("flashmath_pub_cisao_wins", perfil.vitoriasCisao);
    localStorage.setItem("flashmath_pub_max_inf", perfil.maiorNivelInfinito);
    localStorage.setItem("flashmath_pub_titulos", JSON.stringify(perfil.titulosDesbloqueados));
    localStorage.setItem("flashmath_pub_titulo_eq", perfil.tituloEquipado);
    localStorage.setItem("flashmath_pub_mostrar_tit", perfil.mostrarTituloPerfil);
}

function xpNecessarioParaNivel(nv) {
    return 30 + (nv - 1) * 15;
}

function adicionarRecompensas(xpGanho, moedasGanhas) {
    perfil.xp += Math.max(0, Math.round(xpGanho));
    perfil.dinheiro += Math.max(0, Math.round(moedasGanhas));
    while (perfil.xp >= xpNecessarioParaNivel(perfil.nivel)) {
        perfil.xp -= xpNecessarioParaNivel(perfil.nivel);
        perfil.nivel += 1;
    }
    salvarPerfilLocal();
}

function registrarTempoJogado(segundos) {
    if (segundos > 0) {
        perfil.tempoJogadoSeg += segundos;
        salvarPerfilLocal();
    }
}

function registrarTempoCisao(segundos) {
    if (segundos > 0 && (perfil.melhorTempoCisao === null || segundos < perfil.melhorTempoCisao)) {
        perfil.melhorTempoCisao = segundos;
    }
    perfil.vitoriasCisao += 1;
    salvarPerfilLocal();
}

function verificarDesbloqueioTituloInfinito(nivelInfinitoAtual) {
    if (nivelInfinitoAtual > perfil.maiorNivelInfinito) {
        perfil.maiorNivelInfinito = nivelInfinitoAtual;
    }
    if (nivelInfinitoAtual >= 5 && !perfil.titulosDesbloqueados.includes("leite_ninho")) {
        perfil.titulosDesbloqueados.push("leite_ninho");
    }
    if (nivelInfinitoAtual >= 10 && !perfil.titulosDesbloqueados.includes("leite_materno")) {
        perfil.titulosDesbloqueados.push("leite_materno");
    }
    salvarPerfilLocal();
}
function formatarTempoJogado(totalSeg) {
    const segs = Math.floor(totalSeg);
    const horas = Math.floor(segs / 3600);
    const mins = Math.floor((segs % 3600) / 60);
    const resto = segs % 60;
    if (horas > 0) return `${horas}h ${String(mins).padStart(2, "0")}m`;
    return `${mins}m ${String(resto).padStart(2, "0")}s`;
}

function abrirTelaPerfil() {
    if (typeof pararTimers === "function") pararTimers();
    if (typeof esconderLousaTotalmente === "function") esconderLousaTotalmente();
    if (typeof estado !== "undefined") estado.jogoAtivo = false;
    document.getElementById("modal-fim").classList.add("oculto");
    document.getElementById("barra-superior").classList.remove("oculto");
    document.getElementById("btn-pausar").classList.add("oculto");
    document.getElementById("btn-voltar-topo").classList.remove("oculto");

    atualizarUIPerfil();
    mostrarTela("tela-perfil");
}

function atualizarUIPerfil() {
    const req = xpNecessarioParaNivel(perfil.nivel);
    const pct = Math.min(100, Math.round((perfil.xp / req) * 100));

    document.getElementById("perf-nivel").textContent = `NIVEL ${perfil.nivel}`;
    document.getElementById("perf-xp-texto").textContent = `${perfil.xp} / ${req} XP`;
    document.getElementById("perf-xp-barra").style.width = `${pct}%`;
    document.getElementById("perf-dinheiro").textContent = `${perfil.dinheiro}`;
    document.getElementById("perf-tempo-jogo").textContent = formatarTempoJogado(perfil.tempoJogadoSeg);
    document.getElementById("perf-recorde-inf").textContent = `${estado.recorde} pts`;
    document.getElementById("perf-recorde-acum").textContent = `${estado.recordeAcumulado} pts`;
    document.getElementById("perf-tempo-cisao").textContent =
        perfil.melhorTempoCisao !== null ? `${perfil.melhorTempoCisao.toFixed(1)}s` : t("nao_derrotado");

    const badge = document.getElementById("perf-titulo-equipado");
    if (perfil.mostrarTituloPerfil && perfil.tituloEquipado && CATALOGO_TITULOS[perfil.tituloEquipado]) {
        badge.textContent = CATALOGO_TITULOS[perfil.tituloEquipado].nome.toUpperCase();
        badge.classList.remove("oculto");
    } else {
        badge.classList.add("oculto");
    }
}

function abrirTelaInventario() {
    renderizarInventario();
    mostrarTela("tela-inventario");
}

function renderizarInventario() {
    const chk = document.getElementById("chk-mostrar-titulo");
    chk.classList.toggle("ativo", perfil.mostrarTituloPerfil);
    chk.textContent = perfil.mostrarTituloPerfil ? "EXIBINDO NO PERFIL: SIM" : "EXIBINDO NO PERFIL: NAO";

    const lista = document.getElementById("lista-inventario");
    lista.innerHTML = "";

    Object.values(CATALOGO_TITULOS).forEach(item => {
        const desbloqueado = perfil.titulosDesbloqueados.includes(item.id);
        const equipado = perfil.tituloEquipado === item.id;

        const card = document.createElement("div");
        card.className = `card-titulo ${desbloqueado ? "" : "bloqueado"}`;

        let acaoHtml = "";
        if (!desbloqueado) {
            acaoHtml = `<span class="txt-vermelho" style="font-size:12px;font-weight:bold;">BLOQUEADO</span>`;
        } else if (equipado) {
            acaoHtml = `<button class="btn-vermelho" style="padding:8px 14px;font-size:12px;" onclick="equiparTitulo('')">DESEQUIPAR</button>`;
        } else {
            acaoHtml = `<button class="btn-verde" style="padding:8px 14px;font-size:12px;" onclick="equiparTitulo('${item.id}')">EQUIPAR</button>`;
        }

        card.innerHTML = `
            <div style="text-align:left;max-width:65%;">
                <div style="font-weight:bold;font-size:15px;color:${desbloqueado ? "#38bdf8" : "#94a3b8"};">${item.nome}</div>
                <div style="font-size:11px;color:#94a3b8;margin-top:4px;">${item.requisito}</div>
            </div>
            <div>${acaoHtml}</div>
        `;
        lista.appendChild(card);
    });
}

function equiparTitulo(id) {
    perfil.tituloEquipado = id;
    salvarPerfilLocal();
    renderizarInventario();
}

function alternarExibirTituloPerfil() {
    perfil.mostrarTituloPerfil = !perfil.mostrarTituloPerfil;
    salvarPerfilLocal();
    renderizarInventario();
}

function abrirModalBackupSave() {
    document.getElementById("txt-codigo-save").value = gerarCodigoSave();
    document.getElementById("msg-backup-save").textContent = "";
    document.getElementById("modal-backup-save").classList.remove("oculto");
}

function gerarCodigoSave() {
    const pacote = {
        v: 2,
        n: perfil.nivel,
        x: perfil.xp,
        d: perfil.dinheiro,
        t: Number(perfil.tempoJogadoSeg.toFixed(1)),
        c: perfil.melhorTempoCisao,
        vc: perfil.vitoriasCisao,
        mi: perfil.maiorNivelInfinito,
        ti: perfil.titulosDesbloqueados,
        te: perfil.tituloEquipado,
        r: estado.recorde,
        ra: estado.recordeAcumulado,
        f: estado.nivelDesbloqueado
    };
    return btoa(unescape(encodeURIComponent(JSON.stringify(pacote))));
}

function copiarCodigoSave() {
    const campo = document.getElementById("txt-codigo-save");
    campo.value = gerarCodigoSave();
    campo.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(campo.value).catch(() => {});
    }
    const msg = document.getElementById("msg-backup-save");
    msg.className = "txt-verde";
    msg.textContent = "Codigo copiado! Guarde em um local seguro.";
}

function restaurarCodigoSave() {
    const msg = document.getElementById("msg-backup-save");
    const raw = document.getElementById("txt-codigo-save").value.trim();
    if (!raw) {
        msg.className = "txt-vermelho";
        msg.textContent = "Cole um codigo valido antes de restaurar.";
        return;
    }
    try {
        const dados = JSON.parse(decodeURIComponent(escape(atob(raw))));
        if (typeof dados.n !== "number" || typeof dados.d !== "number") throw new Error("Invalido");
        perfil.nivel = Math.max(1, Math.floor(dados.n));
        perfil.xp = Math.max(0, Math.floor(dados.x || 0));
        perfil.dinheiro = Math.max(0, Math.floor(dados.d));
        perfil.tempoJogadoSeg = Math.max(0, Number(dados.t || 0));
        perfil.melhorTempoCisao = typeof dados.c === "number" ? dados.c : null;
        perfil.vitoriasCisao = Math.max(0, Math.floor(dados.vc || 0));
        perfil.maiorNivelInfinito = Math.max(1, Math.floor(dados.mi || 1));
        perfil.titulosDesbloqueados = Array.isArray(dados.ti) ? dados.ti : [];
        perfil.tituloEquipado = typeof dados.te === "string" ? dados.te : "";
        salvarPerfilLocal();

        estado.recorde = Math.max(0, Math.floor(dados.r || 0));
        estado.recordeAcumulado = Math.max(0, Math.floor(dados.ra || 0));
        estado.nivelDesbloqueado = Math.max(1, Math.floor(dados.f || 1));
        salvarProgresso();

        atualizarUIPerfil();
        msg.className = "txt-verde";
        msg.textContent = "Progresso restaurado com sucesso!";
    } catch (e) {
        msg.className = "txt-vermelho";
        msg.textContent = "Codigo corrompido ou invalido!";
    }
}
