// Lista las salas que devuelve la API.
async function cargarSalas() {
  const cuerpo = document.getElementById('salas');
  const mensaje = document.getElementById('mensaje');
  try {
    const respuesta = await fetch('/api/salas');
    const salas = await respuesta.json();
    cuerpo.innerHTML = '';
    for (const sala of salas) {
      const fila = document.createElement('tr');
      for (const valor of [sala.nombre, sala.capacidad, sala.piso]) {
        const celda = document.createElement('td');
        celda.textContent = valor;
        fila.appendChild(celda);
      }
      cuerpo.appendChild(fila);
    }
  } catch {
    mensaje.textContent = 'No se pudieron cargar las salas.';
    mensaje.className = 'error';
  }
}

cargarSalas();
