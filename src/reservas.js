// Reservas en memoria: se pierden al reiniciar el servidor (no hay base de datos).
// Todavía no hay funciones de reservas: las construyes tú a partir de docs/requerimiento.md.
const reservas = [];

// Las pruebas llaman a esto para empezar cada caso sin reservas.
function limpiarReservas() {
  reservas.length = 0;
}

module.exports = { reservas, limpiarReservas };
