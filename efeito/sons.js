class GerenciadorSons {
    constructor() {
        this.ctx = null;
        this.volume = parseFloat(localStorage.getItem("flashmath_pub_volume") || "1");
    }

    iniciarContexto() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume();
        }
    }

    definirVolume(valor) {
        this.volume = Math.max(0, Math.min(1, valor));
        localStorage.setItem("flashmath_pub_volume", this.volume);
    }

    tocar(tipo) {
        if (this.volume <= 0) return;
        this.iniciarContexto();
        if (!this.ctx) return;

        const agora = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const ganho = this.ctx.createGain();
        osc.connect(ganho);
        ganho.connect(this.ctx.destination);

        const volBase = 0.16 * this.volume;

        if (tipo === "clique") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(640, agora);
            osc.frequency.exponentialRampToValueAtTime(920, agora + 0.055);
            ganho.gain.setValueAtTime(volBase * 0.55, agora);
            ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.06);
            osc.start(agora);
            osc.stop(agora + 0.06);
        } else if (tipo === "acerto") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(520, agora);
            osc.frequency.exponentialRampToValueAtTime(880, agora + 0.14);
            ganho.gain.setValueAtTime(volBase, agora);
            ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.16);
            osc.start(agora);
            osc.stop(agora + 0.16);
        } else if (tipo === "erro") {
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(220, agora);
            osc.frequency.linearRampToValueAtTime(110, agora + 0.32);
            ganho.gain.setValueAtTime(volBase * 1.1, agora);
            ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.34);
            osc.start(agora);
            osc.stop(agora + 0.34);
        } else if (tipo === "alerta") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(660, agora);
            ganho.gain.setValueAtTime(volBase * 0.65, agora);
            ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.08);
            osc.start(agora);
            osc.stop(agora + 0.08);
        } else if (tipo === "dano_boss") {
            osc.type = "square";
            osc.frequency.setValueAtTime(300, agora);
            osc.frequency.exponentialRampToValueAtTime(120, agora + 0.22);
            ganho.gain.setValueAtTime(volBase, agora);
            ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.24);
            osc.start(agora);
            osc.stop(agora + 0.24);
        } else if (tipo === "vitoria_boss") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(440, agora);
            osc.frequency.setValueAtTime(554, agora + 0.12);
            osc.frequency.setValueAtTime(659, agora + 0.24);
            osc.frequency.setValueAtTime(880, agora + 0.36);
            ganho.gain.setValueAtTime(volBase * 1.2, agora);
            ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.55);
            osc.start(agora);
            osc.stop(agora + 0.55);
        }
    }
}

document.addEventListener("click", (e) => {
    const alvo = e.target.closest("button, .card-fase, .card-modo");
    if (alvo && typeof sons !== "undefined") {
        sons.tocar("clique");
    }
}, true);
