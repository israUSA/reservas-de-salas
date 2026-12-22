// Reservas en memoria: se pierden al reiniciar el servidor (no hay base de datos).
// Las reglas y los mensajes están en docs/specs/001-crear-reserva.md.
const { buscarSala } = require('./salas');

const reservas = [];
let ultimoId = 0;

const DATOS = ['salaId', 'fecha', 'inicio', 'fin', 'nombre', 'correo', 'asistentes'];
const FORMATO_CORREO = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const FORMATO_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const APERTURA = 8 * 60;
const CIERRE = 18 * 60;
const BLOQUE = 30;
const DURACION_MAXIMA = 4 * 60;
const DIAS_DE_ANTICIPACION = 30;

// Las pruebas llaman a esto para empezar cada caso sin reservas.
function limpiarReservas() {
  reservas.length = 0;
}

function falta(valor) {
  return valor === undefined || valor === null || (typeof valor === 'string' && valor.trim() === '');
}

// Convierte 'AAAA-MM-DD' en un Date a las 00:00, hora local. Si la fecha no existe, devuelve null.
function leerFecha(texto) {
  const partes = typeof texto === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  if (!partes) return null;
  const [anio, mes, dia] = partes.slice(1).map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  // Date convierte el 30 de febrero en 2 de marzo: si algo cambió, la fecha no existe.
  const existe = fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
  return existe ? fecha : null;
}

function esHora(texto) {
  return typeof texto === 'string' && FORMATO_HORA.test(texto);
}

// Convierte 'HH:MM' en minutos desde las 00:00.
function aMinutos(hora) {
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos;
}

function rechazar(estado, error) {
  return { estado, error };
}

// Crea la reserva si cumple todas las reglas. Devuelve { estado: 201, reserva }
// o { estado, error } con el primer problema, en el orden de la especificación.
function crearReserva(datos, ahora) {
  if (typeof datos !== 'object' || datos === null || Array.isArray(datos)) {
    return rechazar(400, 'El cuerpo de la petición no es un JSON válido');
  }

  const datoQueFalta = DATOS.find((dato) => falta(datos[dato]));
  if (datoQueFalta) return rechazar(400, `Falta el dato: ${datoQueFalta}`);

  const { salaId, fecha, inicio, fin, nombre, correo, asistentes } = datos;

  if (typeof nombre !== 'string') return rechazar(400, 'El nombre debe ser un texto');
  if (typeof correo !== 'string' || !FORMATO_CORREO.test(correo)) {
    return rechazar(400, 'El correo no es válido');
  }
  if (!Number.isInteger(asistentes) || asistentes < 1) {
    return rechazar(400, 'El número de asistentes debe ser un entero de 1 o más');
  }
  const dia = leerFecha(fecha);
  if (!dia) return rechazar(400, 'La fecha debe existir y tener el formato AAAA-MM-DD');
  if (!esHora(inicio) || !esHora(fin)) return rechazar(400, 'Las horas deben tener el formato HH:MM');

  const sala = Number.isInteger(salaId) ? buscarSala(salaId) : null;
  if (!sala) return rechazar(404, 'La sala no existe');
  if (asistentes > sala.capacidad) {
    return rechazar(400, `La sala tiene capacidad para ${sala.capacidad} personas`);
  }

  const desde = aMinutos(inicio);
  const hasta = aMinutos(fin);
  if (desde % BLOQUE !== 0 || hasta % BLOQUE !== 0) {
    return rechazar(400, 'Las horas deben ser en punto o y media');
  }
  if (hasta <= desde) return rechazar(400, 'La hora de fin debe ser posterior a la de inicio');
  if (hasta - desde > DURACION_MAXIMA) return rechazar(400, 'La reserva puede durar 4 horas como máximo');
  if (dia.getDay() === 0 || dia.getDay() === 6) {
    return rechazar(400, 'Solo se puede reservar de lunes a viernes');
  }
  if (desde < APERTURA || hasta > CIERRE) return rechazar(400, 'Solo se puede reservar de 08:00 a 18:00');

  const momentoDeInicio = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 0, desde);
  if (momentoDeInicio <= ahora) return rechazar(400, 'No se puede reservar en el pasado');
  const ultimoDia = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + DIAS_DE_ANTICIPACION);
  if (dia > ultimoDia) {
    return rechazar(400, 'Solo se puede reservar con 30 días de anticipación como máximo');
  }

  // Las horas 'HH:MM' se pueden comparar como texto. La hora de fin no cuenta como ocupada.
  const [cruce] = reservas
    .filter((r) => r.salaId === salaId && r.fecha === fecha && r.inicio < fin && inicio < r.fin)
    .sort((a, b) => (a.inicio < b.inicio ? -1 : 1));
  if (cruce) return rechazar(409, `La sala ya está reservada de ${cruce.inicio} a ${cruce.fin}`);

  const reserva = { id: ++ultimoId, salaId, fecha, inicio, fin, nombre, correo, asistentes };
  reservas.push(reserva);
  return { estado: 201, reserva };
}

module.exports = { reservas, limpiarReservas, crearReserva };
