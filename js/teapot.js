function renderizarTeaPot() {
  const contenido = document.getElementById("contenido");
  if (!contenido) return;

  contenido.innerHTML = `
    <h2>ERROR 418&excl;</h2>
    <h3>Oops&excl; I'm just a Teapot</>
    <h5>El protocolo HTCPCP/1.0 dice que esto no es una cafetera</h5>

    <div class="teapot-wrap">
      <button type="button" class="teapot" id="teapot" aria-label="Tetera">
        <span class="teapot-emoji">🫖</span>
        <span class="teapot-vapor">~</span>
        <span class="teapot-vapor t2">~</span>
        <span class="teapot-vapor t3">~</span>
      </button>
      <p class="teapot-msg" id="teapot-msg">
        <b>I'm a teapot.</b> No puedo preparar café. Lo siento.
      </p>
      <p class="teapot-nota">RFC 2324 · Hyper Text Coffee Pot Control Protocol</p>
    </div>
  `;

  const teapot = document.getElementById("teapot");
  const msg = document.getElementById("teapot-msg");
  const frases = [
    "<b>I'm a teapot.</b> No puedo preparar café. Lo siento.",
    "Te dije: soy una <b>tetera</b>, no una cafetera.",
    "404 no encontrado. 418 sí encontrado: <b>una tetera</b>.",
    "Intento preparar café... <b>no</b>. Sigo siendo tetera.",
    "Esto no es un error, es un <b>chiste de la IETF</b>.",
    "La única bebida aquí es té. <b>Solo té.</b>",
  ];
  let i = 0;

  if (teapot) {
    teapot.addEventListener("click", () => {
      i = (i + 1) % frases.length;
      if (msg) msg.innerHTML = frases[i];
      teapot.classList.remove("pours");
      void teapot.offsetWidth; // reinicia animación
      teapot.classList.add("pours");
    });
  }
}