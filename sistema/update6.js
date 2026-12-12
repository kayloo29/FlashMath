const INFO_UPDATE_ATUAL = {
    numero: 6,
    titulo: "6ª UPDATE — NOVIDADES!",
    itens: new Array(
        "<b>Novo Boss Secreto:</b> Fase 10 (??? -> Modo ROMEL) com 250 HP e codigo secreto!",
        "<b>Boss Cisao Renovado:</b> Entrada cinematografica, visual exclusivo e HUD limpa no topo!",
        "<b>Sistema de Codigos:</b> Novo botao CODIGOS no topo (Nivel 5+) com 5 codigos e titulos exclusivos!",
        "<b>Loja Expandida:</b> 5 Temas compraveis (50 moedas) sem moldura e Upgrades Passivos contra Bosses!",
        "<b>Regras Completas:</b> Guias de Fracoes e Decimais adicionados no Modo Pratica!"
    )
};

const CODIGOS_PROMO_INFO = new Array(
    { chave: "ROMEL", tituloId: "aprendiz_romel", moedas: 200, xp: 200, desc: "ROMEL — +200 moedas, +200 XP e Titulo 'Aprendiz de Romel'" },
    { chave: "CISAO", tituloId: "aprendiz_cisao", moedas: 200, xp: 200, desc: "CISÃO — +200 moedas, +200 XP e Titulo 'Aprendiz de cisão'" },
    { chave: "UPDATE6", tituloId: "atualizacao_6", moedas: 0, xp: 0, desc: "UPDATE6 — Titulo exclusivo 'Atualização 6'" },
    { chave: "MATEMATICA", tituloId: "titulo_flashmath", moedas: 200, xp: 200, desc: "MATEMÁTICA — +200 moedas, +200 XP e Titulo 'FlashMath'" },
    { chave: "CRAQUE DE CALCULO", tituloId: "craque_calculo", moedas: 200, xp: 200, desc: "CRAQUE DE CALCULO — +200 moedas, +200 XP e Titulo 'Craque de Calculo'" }
);

function normalizarCodigoPromo(txt) {
    return txt.trim().toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function abrirModalNovidades() {
    const tituloEl = document.getElementById("titulo-modal-novidades");
    const listaEl = document.getElementById("lista-itens-novidades");
    if (tituloEl) tituloEl.textContent = INFO_UPDATE_ATUAL.titulo;
    if (listaEl) {
        listaEl.innerHTML = INFO_UPDATE_ATUAL.itens.map(item => `<div>• ${item}</div>`).join("");
    }
    const notaSalva = localStorage.getItem(`flashmath_pub_avaliacao_v${INFO_UPDATE_ATUAL.numero}`) || "";
    const lbl = document.getElementById("msg-avaliacao-update");
    if (lbl) lbl.textContent = notaSalva ? `Sua avaliacao registrada: ${notaSalva}` : "";
    document.getElementById("modal-novidades").classList.remove("oculto");
}

function avaliarUpdate(nota) {
    localStorage.setItem(`flashmath_pub_avaliacao_v${INFO_UPDATE_ATUAL.numero}`, nota);
    const lbl = document.getElementById("msg-avaliacao-update");
    if (lbl) lbl.textContent = `Obrigado pelo feedback! Avaliacao salva: ${nota}`;
}

function abrirModalCodigosPromo() {
    const usados = JSON.parse(localStorage.getItem("flashmath_pub_codigos_usados") || "[]");
    const boxLista = document.getElementById("lista-codigos-disponiveis");
    const msg = document.getElementById("msg-codigo-promo");
    const inp = document.getElementById("inp-codigo-promo");
    if (msg) msg.textContent = "";
    if (inp) inp.value = "";

    if (boxLista) {
        if (perfil.nivel < 5) {
            boxLista.innerHTML = `<div class="txt-amarelo" style="font-size:12px;font-weight:bold;padding:10px;">Alcance o Nivel 5 no perfil para visualizar e resgatar os codigos! (Atual: Nivel ${perfil.nivel})</div>`;
        } else {
            boxLista.innerHTML = CODIGOS_PROMO_INFO.map(c => {
                const jaUsou = usados.includes(c.chave);
                return `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.08);font-size:12px;">
                    <span style="text-align:left;color:#cbd5e1;">${c.desc}</span>
                    <span class="${jaUsou ? "txt-verde" : "txt-ciano"}" style="font-weight:bold;margin-left:8px;">${jaUsou ? "USADO" : "DISPONIVEL"}</span>
                </div>`;
            }).join("");
        }
    }
    document.getElementById("modal-codigos-promo").classList.remove("oculto");
}

function resgatarCodigoPromo() {
    const msg = document.getElementById("msg-codigo-promo");
    if (perfil.nivel < 5) {
        msg.className = "txt-vermelho";
        msg.textContent = `Requer no minimo Nivel 5 no perfil! (Atual: Nivel ${perfil.nivel})`;
        return;
    }
    const raw = document.getElementById("inp-codigo-promo").value || "";
    const norm = normalizarCodigoPromo(raw);
    const encontrado = CODIGOS_PROMO_INFO.find(c => c.chave === norm);

    if (!encontrado) {
        msg.className = "txt-vermelho";
        msg.textContent = "Codigo invalido! Confira a lista acima.";
        return;
    }

    const usados = JSON.parse(localStorage.getItem("flashmath_pub_codigos_usados") || "[]");
    if (usados.includes(encontrado.chave)) {
        msg.className = "txt-amarelo";
        msg.textContent = "Voce ja resgatou este codigo nesta conta!";
        return;
    }

    usados.push(encontrado.chave);
    localStorage.setItem("flashmath_pub_codigos_usados", JSON.stringify(usados));

    if (encontrado.tituloId && !perfil.titulosDesbloqueados.includes(encontrado.tituloId)) {
        perfil.titulosDesbloqueados.push(encontrado.tituloId);
    }
    if (encontrado.moedas > 0 || encontrado.xp > 0) {
        adicionarRecompensas(encontrado.xp, encontrado.moedas);
    } else {
        salvarPerfilLocal();
    }

    abrirModalCodigosPromo();
    msg.className = "txt-verde";
    msg.textContent = `Codigo ${encontrado.chave} resgatado com sucesso! Confira seu Inventario.`;
}
