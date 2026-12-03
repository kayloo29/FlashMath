const CATALOGO_TITULOS = {
    leite_ninho: { id: "leite_ninho", nome: "Leite ninho", requisito: "Alcancar o Nivel 5 no Modo Infinito" },
    leite_materno: { id: "leite_materno", nome: "Leite materno", requisito: "Alcancar o Nivel 10 no Modo Infinito" },
    calc_30min: { id: "calc_30min", nome: "30 Minuto de Calculo", requisito: "Nivel 1 da Progressao Aritmetica" },
    novato_dedicado: { id: "novato_dedicado", nome: "Novato Dedicado", requisito: "Nivel 2 da Progressao Aritmetica" },
    algoz_nona: { id: "algoz_nona", nome: "Algoz da Nona Potencia", requisito: "Derrotar Cisao 9 vezes" },
    rico_qi: { id: "rico_qi", nome: "Eu sou rico seu pai também a diferença é o Qi que voce tem", requisito: "Comprado na Loja (3.000 moedas)" },
    focado_mat: { id: "focado_mat", nome: "Focado na matemática", requisito: "Comprado na Loja (3.000 moedas)" },
    principe_mat: { id: "principe_mat", nome: "Principe da matematica", requisito: "Comprado na Loja (3.000 moedas + Nv.20 + Infinito Nv.15)" }
};

const perfil = {
    nivel: parseInt(localStorage.getItem("flashmath_pub_nivel") || "1", 10),
    xp: parseInt(localStorage.getItem("flashmath_pub_xp") || "0", 10),
    dinheiro: parseInt(localStorage.getItem("flashmath_pub_dinheiro") || "0", 10),
    tempoJogadoSeg: parseInt(localStorage.getItem("flashmath_pub_tempo") || "0", 10),
    melhorTempoCisao: parseFloat(localStorage.getItem("flashmath_pub_cisao_tempo") || "0"),
    vitoriasCisao: parseInt(localStorage.getItem("flashmath_pub_cisao_vitorias") || "0", 10),
    maiorNivelInfinito: parseInt(localStorage.getItem("flashmath_pub_maior_inf") || "1", 10),
    titulosDesbloqueados: JSON.parse(localStorage.getItem("flashmath_pub_titulos") || "[]"),
    tituloEquipado: localStorage.getItem("flashmath_pub_titulo_eq") || "",
    mostrarTituloNoPerfil: localStorage.getItem("flashmath_pub_mostrar_titulo") !== "false"
};

function salvarPerfilLocal() {
    localStorage.setItem("flashmath_pub_nivel", perfil.nivel);
    localStorage.setItem("flashmath_pub_xp", perfil.xp);
    localStorage.setItem("flashmath_pub_dinheiro", perfil.dinheiro);
    localStorage.setItem("flashmath_pub_tempo", perfil.tempoJogadoSeg);
    localStorage.setItem("flashmath_pub_cisao_tempo", perfil.melhorTempoCisao);
    localStorage.setItem("flashmath_pub_cisao_vitorias", perfil.vitoriasCisao);
    localStorage.setItem("flashmath_pub_maior_inf", perfil.maiorNivelInfinito);
    localStorage.setItem("flashmath_pub_titulos", JSON.stringify(perfil.titulosDesbloqueados));
    localStorage.setItem("flashmath_pub_titulo_eq", perfil.tituloEquipado);
    localStorage.setItem("flashmath_pub_mostrar_titulo", perfil.mostrarTituloNoPerfil);
}

function xpNecessarioParaNivel(nivelAtual) {
    return 30 + (nivelAtual - 1) * 60;
}

function adicionarRecompensas(xpGanho, moedasGanhas) {
    if (xpGanho <= 0 && moedasGanhas <= 0) return;
    perfil.xp += xpGanho;
    perfil.dinheiro += moedasGanhas;
    while (perfil.xp >= xpNecessarioParaNivel(perfil.nivel)) {
        perfil.xp -= xpNecessarioParaNivel(perfil.nivel);
        perfil.nivel += 1;
    }
    salvarPerfilLocal();
}

function verificarDesbloqueioTitulos(nivelInfinitoAtingido) {
    let novo = false;
    if (nivelInfinitoAtingido > perfil.maiorNivelInfinito) {
        perfil.maiorNivelInfinito = nivelInfinitoAtingido;
        novo = true;
    }
    if (nivelInfinitoAtingido >= 5 && !perfil.titulosDesbloqueados.includes("leite_ninho")) {
        perfil.titulosDesbloqueados.push("leite_ninho");
        novo = true;
    }
    if (nivelInfinitoAtingido >= 10 && !perfil.titulosDesbloqueados.includes("leite_materno")) {
        perfil.titulosDesbloqueados.push("leite_materno");
        novo = true;
    }
    if (novo) salvarPerfilLocal();
}

function registrarTempoJogado(segundos) {
    if (segundos > 0) {
        perfil.tempoJogadoSeg += Math.floor(segundos);
        salvarPerfilLocal();
    }
}

function registrarTempoCisao(segundosTotais) {
    perfil.vitoriasCisao = (perfil.vitoriasCisao || 0) + 1;
    if (segundosTotais > 0 && (perfil.melhorTempoCisao === 0 || segundosTotais < perfil.melhorTempoCisao)) {
        perfil.melhorTempoCisao = Number(segundosTotais.toFixed(1));
    }
    salvarPerfilLocal();
}

function formatarDuracao(seg) {
    if (!seg || seg <= 0) return "0m 00s";
    const h = Math.floor(seg / 3600);
    const m = Math.floor((seg % 3600) / 60);
    const s = Math.floor(seg % 60);
    if (h > 0) return `${h}h ${m}m ${s}s`;
    return `${m}m ${s < 10 ? "0" + s : s}s`;
}

function abrirTelaPerfil() {
    if (typeof pararTimers === "function") pararTimers();
    if (typeof encerrarSessaoTempo === "function") encerrarSessaoTempo();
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
    document.getElementById("perf-tempo-jogo").textContent = formatarDuracao(perfil.tempoJogadoSeg);
    document.getElementById("perf-recorde-inf").textContent = `${typeof estado !== "undefined" ? estado.recorde : 0} pts`;
    const elAcum = document.getElementById("perf-recorde-acum");
    if (elAcum) elAcum.textContent = `${typeof estado !== "undefined" ? estado.recordeAcumulado : 0} pts`;
    document.getElementById("perf-tempo-cisao").textContent = perfil.melhorTempoCisao > 0 ? `${perfil.melhorTempoCisao}s` : (typeof t === "function" ? t("nao_derrotado") : "Nao derrotado");

    const badge = document.getElementById("perf-titulo-equipado");
    if (perfil.mostrarTituloNoPerfil && perfil.tituloEquipado && CATALOGO_TITULOS[perfil.tituloEquipado]) {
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

function alternarExibirTituloPerfil() {
    perfil.mostrarTituloNoPerfil = !perfil.mostrarTituloNoPerfil;
    salvarPerfilLocal();
    renderizarInventario();
}

function equiparTitulo(id) {
    perfil.tituloEquipado = perfil.tituloEquipado === id ? "" : id;
    salvarPerfilLocal();
    renderizarInventario();
}

function renderizarInventario() {
    const btnMostrar = document.getElementById("chk-mostrar-titulo");
    btnMostrar.textContent = `EXIBINDO NO PERFIL: ${perfil.mostrarTituloNoPerfil ? "SIM" : "NAO"}`;
    btnMostrar.classList.toggle("ativo", perfil.mostrarTituloNoPerfil);

    const lista = document.getElementById("lista-inventario");
    lista.innerHTML = "";
    Object.values(CATALOGO_TITULOS).forEach(tit => {
        const desbloqueado = perfil.titulosDesbloqueados.includes(tit.id);
        const equipado = perfil.tituloEquipado === tit.id;
        const card = document.createElement("div");
        card.className = "card-inv";
        card.innerHTML = `
            <div style="text-align: left; max-width: 66%;">
                <div style="font-size: 15px; font-weight: bold; color: ${desbloqueado ? "#fbbf24" : "#64748b"};">${tit.nome}</div>
                <div style="font-size: 11px; color: #94a3b8; margin-top: 3px;">${tit.requisito}</div>
            </div>
            <div>
                ${desbloqueado
                    ? `<button class="${equipado ? "btn-verde" : "btn-ciano"}" style="padding: 8px 12px; font-size: 12px;" onclick="equiparTitulo('${tit.id}')">${equipado ? "EQUIPADO" : "EQUIPAR"}</button>`
                    : `<span class="txt-vermelho" style="font-size: 12px; font-weight: bold;">BLOQUEADO</span>`
                }
            </div>
        `;
        lista.appendChild(card);
    });
}

function abrirModalBackupSave() {
    const dados = {
        v: 2,
        n: perfil.nivel, x: perfil.xp, d: perfil.dinheiro, t: perfil.tempoJogadoSeg,
        c: perfil.melhorTempoCisao, vc: perfil.vitoriasCisao, mi: perfil.maiorNivelInfinito,
        ti: perfil.titulosDesbloqueados, te: perfil.tituloEquipado,
        r: typeof estado !== "undefined" ? estado.recorde : 0,
        ra: typeof estado !== "undefined" ? estado.recordeAcumulado : 0,
        f: typeof estado !== "undefined" ? estado.nivelDesbloqueado : 1
    };
    document.getElementById("txt-codigo-save").value = btoa(JSON.stringify(dados));
    document.getElementById("msg-backup-save").textContent = "";
    document.getElementById("modal-backup-save").classList.remove("oculto");
}

function copiarCodigoSave() {
    const campo = document.getElementById("txt-codigo-save");
    campo.select();
    if (navigator.clipboard) navigator.clipboard.writeText(campo.value).catch(() => {});
    document.getElementById("msg-backup-save").textContent = "Codigo copiado! Guarde em um lugar seguro.";
}

function restaurarCodigoSave() {
    const lbl = document.getElementById("msg-backup-save");
    try {
        const raw = document.getElementById("txt-codigo-save").value.trim();
        const d = JSON.parse(atob(raw));
        if (!d || typeof d.n !== "number") throw new Error();
        perfil.nivel = d.n;
        perfil.xp = d.x || 0;
        perfil.dinheiro = d.d || 0;
        perfil.tempoJogadoSeg = d.t || 0;
        perfil.melhorTempoCisao = d.c || 0;
        perfil.vitoriasCisao = d.vc || 0;
        perfil.maiorNivelInfinito = d.mi || 1;
        perfil.titulosDesbloqueados = Array.isArray(d.ti) ? d.ti : [];
        perfil.tituloEquipado = d.te || "";
        salvarPerfilLocal();
        if (typeof estado !== "undefined") {
            estado.recorde = d.r || 0;
            estado.recordeAcumulado = d.ra || 0;
            estado.nivelDesbloqueado = d.f || 1;
            salvarProgresso();
        }
        atualizarUIPerfil();
        lbl.textContent = "Progresso restaurado com sucesso!";
    } catch (erro) {
        lbl.textContent = "Codigo invalido! Verifique se copiou tudo.";
    }
}
