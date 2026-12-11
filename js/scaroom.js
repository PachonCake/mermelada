// ============================================================
//  Escape Room — La Caja de los Recuerdos · Código CALMA
//  Versión con ventana emergente (<dialog> nativo)
//  Patrón: renderizarX() → inyecta en #contenido
//  Modal: <dialog> + showModal() → top layer, no pelea z-index
// ============================================================

const ESCAPE_DURACION_SEG = 12 * 60;

let escapeTimerId = null;
let escapeTiempoRestante = ESCAPE_DURACION_SEG;
let escapeEstado = null;

const ESCAPE_RETOS = [
  {
    icono: "📷", nombre: "Marco de fotos", letra: "C",
    contexto: 'La familia dice: "No llores, hay que ser fuerte."',
    pregunta: "¿Cuál de estas respuestas es la más empática?",
    opciones: [
      { t: '"Tienes razón, hay que ser fuerte."' },
      { t: '"No llores, todo pasa por algo."' },
      { t: '"Puedes llorar; estoy aquí para escucharte."', ok: true },
      { t: '"Ya verás que pronto lo superas."' },
    ],
    pista: "Valida la emoción; no la silencies ni la apresures.",
  },
  {
    icono: "📖", nombre: "Libro abierto", letra: "A",
    contexto: "Sobre la mesa hay un libro abierto sobre tanatología.",
    pregunta: "¿Qué es la tanatología?",
    opciones: [
      { t: "El estudio de las etapas del duelo únicamente." },
      { t: "El acompañamiento integral ante la muerte, el morir y el duelo.", ok: true },
      { t: "La ciencia que evita hablar de la muerte." },
      { t: "El tratamiento médico del enfermo terminal." },
    ],
    pista: 'No se limita a "etapas"; incluye acompañamiento, derechos y dignidad.',
  },
  {
    icono: "📱", nombre: "Teléfono", letra: "L",
    contexto: 'Un mensaje de voz dice: "No pude despedirme de él..."',
    pregunta: "¿Qué le respondes?",
    opciones: [
      { t: '"No te preocupes, ya pasará."' },
      { t: '"Deberías haber ido antes."' },
      { t: '"¿Quieres contarme qué te gustaría haberle dicho?"', ok: true },
      { t: '"Piensa en otra cosa."' },
    ],
    pista: "No minimices ni juzgues; invita a narrar la historia.",
  },
  {
    icono: "✉️", nombre: "Carta", letra: "M",
    contexto: 'Una nota dice: "Necesito que alguien me acompañe sin decirme que ya pasará."',
    pregunta: "¿Qué necesidad expresa?",
    opciones: [
      { t: "Necesita información médica." },
      { t: "Necesita presencia y validación.", ok: true },
      { t: "Necesita distracción." },
      { t: "Necesita soledad absoluta." },
    ],
    pista: "No pide solución; pide compañía.",
  },
  {
    icono: "🕯️", nombre: "Vela", letra: "A",
    contexto: "Un compañero comparte una foto del difunto en redes sin permiso.",
    pregunta: "¿Qué haces?",
    opciones: [
      { t: "La comparto también, es un homenaje." },
      { t: "Le pido que la elimine y consulte a la familia.", ok: true },
      { t: "No digo nada, no es mi problema." },
      { t: "La reporto sin avisar a nadie." },
    ],
    pista: "Privacidad, consentimiento y dignidad.",
  },
];

// ── Entrada principal ───────────────────────────────────────
function renderizarEscapeDuelo() {
  limpiarEscape();

  escapeTiempoRestante = ESCAPE_DURACION_SEG;
  escapeEstado = {
    resueltos: [false, false, false, false, false],
    iniciado: false,
    finalizado: false,
  };

  const contenido = document.getElementById("contenido");
  if (!contenido) return;

  contenido.innerHTML = `
    <h2>Escape Room · La Caja de los Recuerdos</h2>
    <div class="sm-banner" role="note">
      <p><b>Misión:</b> la familia Ramírez acaba de perder a don Julián y la caja
      de sus recuerdos no se abre sin el <b>Código CALMA</b>. Explora los 5 objetos,
      resuelve cada reto y abre la caja antes de que llegue la familia.
      Tiempo máximo: <b>12 minutos</b>.</p>
    </div>

    <div id="esc-portada" class="esc-portada">
      <div class="esc-portada-card">
        <p class="esc-kicker">Escape Room digital · Duelo y tanatología</p>
        <h3 class="esc-portada-titulo">La Caja de los Recuerdos</h3>
        <p class="esc-portada-texto">Cinco objetos guardan la historia de una familia.
        Cada uno esconde una pista sobre el duelo, la ética y el acompañamiento.
        Solo cuando reúnas las 5 letras podrás abrir la caja.</p>
        <div class="esc-portada-meta">
          <span>🎯 Identificar conceptos del duelo y la tanatología</span>
          <span>⏱️ 12 minutos</span>
          <span>🧩 5 retos + desafío final</span>
        </div>
        <button type="button" class="era-chip esc-btn-entrar" onclick="iniciarEscape()">
          Entrar a la habitación →
        </button>
      </div>
    </div>

    <div id="esc-juego" hidden>
      <div class="esc-hud">
        <div class="esc-timer" id="esc-timer" aria-label="Tiempo restante">12:00</div>
        <div class="esc-letras" id="esc-letras" aria-label="Letras conseguidas">
          <span class="esc-letra" data-i="0">_</span>
          <span class="esc-letra" data-i="1">_</span>
          <span class="esc-letra" data-i="2">_</span>
          <span class="esc-letra" data-i="3">_</span>
          <span class="esc-letra" data-i="4">_</span>
        </div>
      </div>
      <div class="esc-objetos" id="esc-objetos"></div>
    </div>
  `;
}

function iniciarEscape() {
  if (!escapeEstado) return;
  escapeEstado.iniciado = true;

  const portada = document.getElementById("esc-portada");
  const juego   = document.getElementById("esc-juego");
  if (portada) portada.hidden = true;
  if (juego)   juego.hidden = false;

  renderizarObjetosEscape();
  actualizarLetrasEscape();
  actualizarTimerEscape();
  iniciarTimerEscape();
}

// ── Habitación ──────────────────────────────────────────────
function renderizarObjetosEscape() {
  const el = document.getElementById("esc-objetos");
  if (!el || !escapeEstado) return;
  const todos = escapeEstado.resueltos.every(Boolean);

  el.innerHTML = ESCAPE_RETOS.map((r, i) => `
    <button type="button"
      class="esc-objeto${escapeEstado.resueltos[i] ? " solved" : ""}"
      onclick="abrirRetoEscape(${i})"
      aria-label="Reto ${i + 1}: ${r.nombre}">
      <span class="esc-objeto-icono">${r.icono}</span>
      <span class="esc-objeto-nombre">${r.nombre}</span>
      <span class="esc-objeto-estado">${escapeEstado.resueltos[i] ? "✔ Resuelto" : "Pendiente"}</span>
    </button>
  `).join("") + `
    <button type="button"
      class="esc-objeto box${todos ? " ready" : ""}"
      onclick="abrirCajaEscape()"
      aria-label="Abrir la caja">
      <span class="esc-objeto-icono">🎁</span>
      <span class="esc-objeto-nombre">La Caja de los Recuerdos</span>
      <span class="esc-objeto-estado">${todos ? "Lista para abrir" : "Bloqueada · faltan letras"}</span>
    </button>
  `;
}

function actualizarLetrasEscape() {
  if (!escapeEstado) return;
  document.querySelectorAll(".esc-letra").forEach((el, i) => {
    if (escapeEstado.resueltos[i]) {
      el.textContent = ESCAPE_RETOS[i].letra;
      el.classList.add("filled");
    } else {
      el.textContent = "_";
      el.classList.remove("filled");
    }
  });
}

// ── Timer ───────────────────────────────────────────────────
function actualizarTimerEscape() {
  const el = document.getElementById("esc-timer");
  if (!el) return;
  const m = Math.floor(escapeTiempoRestante / 60);
  const s = escapeTiempoRestante % 60;
  el.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  el.classList.toggle("timeup", escapeTiempoRestante <= 0);
}

function iniciarTimerEscape() {
  if (escapeTimerId) return;
  escapeTimerId = setInterval(() => {
    if (!document.getElementById("esc-timer")) {
      clearInterval(escapeTimerId); escapeTimerId = null; return;
    }
    if (escapeTiempoRestante <= 0) {
      clearInterval(escapeTimerId); escapeTimerId = null; return;
    }
    escapeTiempoRestante--;
    actualizarTimerEscape();
  }, 1000);
}

// ── Modal (dialog) ─────────────────────────────────────────
function abrirModalEscape(html) {
  cerrarModalEscape();

  const dlg = document.createElement("dialog");
  dlg.id = "esc-modal";
  dlg.className = "esc-modal";
  dlg.setAttribute("aria-modal", "true");
  dlg.innerHTML = `
    <div class="esc-modal-card">
      <button type="button" class="esc-modal-close" aria-label="Cerrar">✕</button>
      <div id="esc-modal-body">${html}</div>
    </div>
  `;
  document.body.appendChild(dlg);

  dlg.querySelector(".esc-modal-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => dlg.remove());  // autolimpieza
  dlg.showModal();
}

function cerrarModalEscape() {
  const dlg = document.getElementById("esc-modal");
  if (dlg && dlg.open) dlg.close();   // dispara "close" → remove()
}

function limpiarEscape() {
  if (escapeTimerId) { clearInterval(escapeTimerId); escapeTimerId = null; }
  cerrarModalEscape();
}

// ── Retos ───────────────────────────────────────────────────
function abrirRetoEscape(idx) {
  if (!escapeEstado) return;

  if (escapeEstado.resueltos[idx]) {
    abrirModalEscape(`
      <p class="esc-modal-kicker">Reto ya resuelto</p>
      <h3 class="esc-modal-titulo">✔ ${ESCAPE_RETOS[idx].nombre}</h3>
      <p class="esc-contexto">Ya obtuviste la letra <b>${ESCAPE_RETOS[idx].letra}</b>.
      Continúa con los demás objetos o abre la caja si ya tienes las 5.</p>
      <div class="esc-acciones">
        <button type="button" class="era-chip" onclick="cerrarModalEscape()">← Volver</button>
      </div>
    `);
    return;
  }

  const r = ESCAPE_RETOS[idx];
  abrirModalEscape(`
    <p class="esc-modal-kicker">Reto ${idx + 1} de 5</p>
    <h3 class="esc-modal-titulo">${r.icono} ${r.nombre}</h3>
    <p class="esc-contexto">${r.contexto}</p>
    <p class="esc-pregunta">${r.pregunta}</p>
    <div class="esc-opciones" id="esc-opciones">
      ${r.opciones.map((o, oi) => `
        <button type="button" class="esc-opcion"
          onclick="responderRetoEscape(${idx}, ${oi})">${o.t}</button>
      `).join("")}
    </div>
    <div class="esc-feedback" id="esc-feedback" aria-live="polite"></div>
    <div class="esc-acciones">
      <button type="button" class="era-chip" onclick="mostrarPistaEscape(${idx})">💡 Pista</button>
      <button type="button" class="era-chip" onclick="cerrarModalEscape()">← Cerrar</button>
    </div>
  `);
}

function responderRetoEscape(idx, opIdx) {
  if (!escapeEstado || escapeEstado.resueltos[idx]) return;
  const r = ESCAPE_RETOS[idx];
  const op = r.opciones[opIdx];
  const fb = document.getElementById("esc-feedback");
  const botones = document.querySelectorAll(".esc-opcion");

  if (op.ok) {
    if (fb) {
      fb.className = "esc-feedback success";
      fb.innerHTML = `✅ Correcto. Has obtenido la letra <b>${r.letra}</b>.`;
    }
    botones.forEach(b => b.disabled = true);
    setTimeout(() => {
      escapeEstado.resueltos[idx] = true;
      actualizarLetrasEscape();
      renderizarObjetosEscape();
      cerrarModalEscape();
    }, 1100);
  } else {
    const target = botones[opIdx];
    if (target) {
      target.classList.add("wrong");
      setTimeout(() => target.classList.remove("wrong"), 500);
    }
    if (fb) {
      fb.className = "esc-feedback error";
      fb.innerHTML = "❌ Esa respuesta no valida la emoción o la situación. Intenta otra vez.";
    }
  }
}

function mostrarPistaEscape(idx) {
  const fb = document.getElementById("esc-feedback");
  if (!fb) return;
  fb.className = "esc-feedback hint";
  fb.innerHTML = "💡 " + ESCAPE_RETOS[idx].pista;
}

// ── Desafío final ───────────────────────────────────────────
function abrirCajaEscape() {
  if (!escapeEstado) return;

  if (!escapeEstado.resueltos.every(Boolean)) {
    const faltan = escapeEstado.resueltos.filter(x => !x).length;
    abrirModalEscape(`
      <p class="esc-modal-kicker">Desafío final</p>
      <h3 class="esc-modal-titulo">🔒 La caja está bloqueada</h3>
      <p class="esc-contexto">Aún faltan <b>${faltan}</b> reto(s). Explora los
      objetos pendientes para reunir las 5 letras del código.</p>
      <div class="esc-acciones">
        <button type="button" class="era-chip" onclick="cerrarModalEscape()">← Volver</button>
      </div>
    `);
    return;
  }

  abrirModalEscape(`
    <p class="esc-modal-kicker">Desafío final</p>
    <h3 class="esc-modal-titulo">🎁 Abrir la Caja de los Recuerdos</h3>
    <p class="esc-contexto">El candado tiene 5 letras. Escribe la palabra que
    resume lo que más necesita una familia en duelo.</p>
    <input type="text" id="esc-code-input" class="esc-code-input"
      maxlength="5" placeholder="_____" autocomplete="off"
      autocapitalize="characters" aria-label="Código de 5 letras">
    <div class="esc-feedback" id="esc-feedback" aria-live="polite"></div>
    <div class="esc-acciones">
      <button type="button" class="era-chip" onclick="validarCodigoEscape()">Abrir la caja</button>
      <button type="button" class="era-chip" onclick="cerrarModalEscape()">← Volver</button>
    </div>
  `);

  const input = document.getElementById("esc-code-input");
  if (input) {
    input.focus();
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") validarCodigoEscape();
    });
  }
}

function validarCodigoEscape() {
  const input = document.getElementById("esc-code-input");
  const fb = document.getElementById("esc-feedback");
  if (!input || !fb || !escapeEstado) return;

  const val = (input.value || "").trim().toUpperCase();

  if (val === "CALMA") {
    escapeEstado.finalizado = true;
    if (escapeTimerId) { clearInterval(escapeTimerId); escapeTimerId = null; }
    fb.className = "esc-feedback success";
    fb.innerHTML = "✅ ¡Código correcto! La caja se abre...";
    setTimeout(() => mostrarFinalEscape(), 900);
  } else {
    fb.className = "esc-feedback error";
    fb.innerHTML = "❌ Ese no es el código. Revisa las letras que obtuviste en cada reto.";
    input.classList.add("wrong");
    setTimeout(() => input.classList.remove("wrong"), 500);
  }
}

function mostrarFinalEscape() {
  abrirModalEscape(`
    <div class="esc-final">
      <div class="esc-final-icono">🎁</div>
      <h3 class="esc-modal-titulo esc-final-titulo">¡Misión cumplida!</h3>
      <p>Has abierto la Caja de los Recuerdos.</p>
      <p>La familia no necesita soluciones perfectas: necesita
      <b>presencia, escucha, respeto y dignidad</b>.</p>
      <p><b>Reto de cierre:</b> escribe en una frase cómo acompañarías a esta familia.</p>
      <textarea class="esc-reflect" placeholder="Tu respuesta..."></textarea>
      <div class="esc-acciones" style="justify-content:center">
        <button type="button" class="era-chip" onclick="renderizarEscapeDuelo()">Volver a jugar</button>
        <button type="button" class="era-chip" onclick="cerrarModalEscape()">Cerrar</button>
      </div>
    </div>
  `);
}