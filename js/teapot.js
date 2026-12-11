function renderizarTeaPot() {
  const contenido = document.getElementById("contenido");
  if (!contenido) return;

  contenido.innerHTML = `
    <h2>ERROR 418&excl;</h2>
    <h5>Oops&excl; I'm a teapot</h5>
  `;
}