// Pruebas de docs/specs/001-crear-reserva.md: cada nombre empieza con su criterio.
const test = require('node:test');
const assert = require('node:assert');
const { crearApp } = require('../src/app');
const { reservas, limpiarReservas } = require('../src/reservas');

// «Ahora» es siempre el lunes 2027-01-11 a las 10:00, hora local.
const ahora = () => new Date(2027, 0, 11, 10, 0);

const EJEMPLO = {
  salaId: 1,
  fecha: '2027-01-15',
  inicio: '09:00',
  fin: '10:00',
  nombre: 'Ana Pérez',
  correo: 'ana@ejemplo.com',
  asistentes: 4,
};

let servidor;
let base;
test.before(async () => {
  servidor = crearApp({ ahora }).listen(0, '127.0.0.1');
  await new Promise((listo) => servidor.once('listening', listo));
  base = `http://127.0.0.1:${servidor.address().port}`;
});
test.after(() => servidor.close());
test.beforeEach(() => limpiarReservas());

async function enviar(cuerpo) {
  const res = await fetch(`${base}/api/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: cuerpo,
  });
  return { estado: res.status, datos: await res.json() };
}

// Pide una reserva con los datos del ejemplo y los cambios indicados.
function reservar(cambios = {}) {
  return enviar(JSON.stringify({ ...EJEMPLO, ...cambios }));
}

async function comprobarCreada(cambios) {
  const antes = reservas.length;
  const { estado, datos } = await reservar(cambios);
  const caso = JSON.stringify(cambios);
  assert.strictEqual(estado, 201, `${caso} respondió ${estado}: ${JSON.stringify(datos)}`);
  assert.strictEqual(reservas.length, antes + 1, `${caso} no guardó la reserva`);
}

async function comprobarRechazo(cambios, estadoEsperado, mensaje) {
  const antes = reservas.length;
  const respuesta = await reservar(cambios);
  const caso = JSON.stringify(cambios);
  assert.deepStrictEqual(respuesta, { estado: estadoEsperado, datos: { error: mensaje } }, caso);
  assert.strictEqual(reservas.length, antes, `${caso} guardó una reserva rechazada`);
}

test('CA-01 crear una reserva responde 201 con los datos y un id, y queda guardada', async () => {
  const { estado, datos } = await reservar();
  assert.strictEqual(estado, 201);
  const { id, ...resto } = datos;
  assert.ok(Number.isInteger(id), `el id debe ser entero: ${id}`);
  assert.deepStrictEqual(resto, EJEMPLO);
  assert.deepStrictEqual(reservas, [{ id, ...EJEMPLO }]);
});

test('CA-01 dos reservas tienen id distintos', async () => {
  const primera = await reservar();
  const segunda = await reservar({ inicio: '11:00', fin: '12:00' });
  assert.strictEqual(primera.estado, 201);
  assert.strictEqual(segunda.estado, 201);
  assert.notStrictEqual(primera.datos.id, segunda.datos.id);
});

test('CA-02 una reserva que se cruza en la misma sala y fecha responde 409 con el horario ocupado', async () => {
  await comprobarCreada({});
  const cruces = [['09:30', '10:30'], ['08:30', '09:30'], ['08:30', '10:30'], ['09:00', '10:00']];
  for (const [inicio, fin] of cruces) {
    await comprobarRechazo({ inicio, fin }, 409, 'La sala ya está reservada de 09:00 a 10:00');
  }
});

test('CA-02 si se cruza con varias reservas, el mensaje menciona la que empieza antes', async () => {
  await comprobarCreada({ inicio: '11:00', fin: '12:00' });
  await comprobarCreada({ inicio: '09:00', fin: '10:00' });
  await comprobarRechazo({ inicio: '09:00', fin: '12:00' }, 409, 'La sala ya está reservada de 09:00 a 10:00');
});

test('CA-02 las reservas contiguas en la misma sala se permiten', async () => {
  await comprobarCreada({});
  await comprobarCreada({ inicio: '10:00', fin: '11:00' });
  await comprobarCreada({ inicio: '08:00', fin: '09:00' });
});

test('CA-02 el mismo horario en otra sala o en otra fecha se permite', async () => {
  await comprobarCreada({});
  await comprobarCreada({ salaId: 2 });
  await comprobarCreada({ fecha: '2027-01-14' });
});

test('CA-03 un cuerpo que no es un objeto JSON válido responde 400', async () => {
  for (const cuerpo of ['{"salaId": 1,', 'null', '[]', '"hola"']) {
    const respuesta = await enviar(cuerpo);
    assert.deepStrictEqual(
      respuesta,
      { estado: 400, datos: { error: 'El cuerpo de la petición no es un JSON válido' } },
      cuerpo
    );
    assert.strictEqual(reservas.length, 0);
  }
});

test('CA-03 si falta cualquiera de los siete datos responde 400 y dice cuál', async () => {
  for (const dato of Object.keys(EJEMPLO)) {
    // JSON.stringify omite los datos con valor undefined.
    await comprobarRechazo({ [dato]: undefined }, 400, `Falta el dato: ${dato}`);
  }
});

test('CA-03 un texto vacío o solo con espacios cuenta como dato que falta', async () => {
  await comprobarRechazo({ nombre: '' }, 400, 'Falta el dato: nombre');
  await comprobarRechazo({ nombre: '   ' }, 400, 'Falta el dato: nombre');
});

test('CA-03 un nombre que no es un texto responde 400', async () => {
  for (const nombre of [123, true, ['Ana'], { nombre: 'Ana' }]) {
    await comprobarRechazo({ nombre }, 400, 'El nombre debe ser un texto');
  }
});

test('CA-03 un correo mal escrito responde 400', async () => {
  await comprobarRechazo({ correo: 'ana.ejemplo.com' }, 400, 'El correo no es válido');
});

test('CA-03 un número de asistentes que no es un entero de 1 o más responde 400', async () => {
  for (const asistentes of [0, 2.5, '4']) {
    await comprobarRechazo({ asistentes }, 400, 'El número de asistentes debe ser un entero de 1 o más');
  }
});

test('CA-03 una fecha mal escrita o que no existe responde 400', async () => {
  for (const fecha of ['15/01/2027', '2027-02-30']) {
    await comprobarRechazo({ fecha }, 400, 'La fecha debe existir y tener el formato AAAA-MM-DD');
  }
});

test('CA-03 una hora mal escrita responde 400', async () => {
  await comprobarRechazo({ inicio: '9:00' }, 400, 'Las horas deben tener el formato HH:MM');
  await comprobarRechazo({ fin: '25:00' }, 400, 'Las horas deben tener el formato HH:MM');
});

test('CA-03 si hay varios errores se informa solo el primero, en el orden de la especificación', async () => {
  await comprobarRechazo({ nombre: '', correo: 'ana.ejemplo.com' }, 400, 'Falta el dato: nombre');
  await comprobarRechazo({ correo: 'ana.ejemplo.com', salaId: 99 }, 400, 'El correo no es válido');
  await comprobarRechazo({ salaId: 99, inicio: '09:15' }, 404, 'La sala no existe');
  await comprobarRechazo({ asistentes: 7, inicio: '09:15' }, 400, 'La sala tiene capacidad para 6 personas');
  await comprobarRechazo({ inicio: '09:15', fecha: '2027-01-08' }, 400, 'Las horas deben ser en punto o y media');
});

test('CA-04 una sala que no existe responde 404', async () => {
  await comprobarRechazo({ salaId: 99 }, 404, 'La sala no existe');
});

test('CA-04 más asistentes que la capacidad responde 400; la capacidad exacta se acepta', async () => {
  await comprobarRechazo({ asistentes: 7 }, 400, 'La sala tiene capacidad para 6 personas');
  await comprobarCreada({ asistentes: 6 });
});

test('CA-05 un horario que no cumple las reglas responde 400 con su mensaje', async () => {
  const casos = [
    [{ inicio: '09:15', fin: '10:00' }, 'Las horas deben ser en punto o y media'],
    [{ inicio: '10:00', fin: '10:00' }, 'La hora de fin debe ser posterior a la de inicio'],
    [{ inicio: '10:00', fin: '09:00' }, 'La hora de fin debe ser posterior a la de inicio'],
    [{ inicio: '08:00', fin: '12:30' }, 'La reserva puede durar 4 horas como máximo'],
    [{ fecha: '2027-01-16' }, 'Solo se puede reservar de lunes a viernes'],
    [{ inicio: '07:30', fin: '08:30' }, 'Solo se puede reservar de 08:00 a 18:00'],
    [{ inicio: '17:30', fin: '18:30' }, 'Solo se puede reservar de 08:00 a 18:00'],
  ];
  for (const [cambios, mensaje] of casos) {
    await comprobarRechazo(cambios, 400, mensaje);
  }
});

test('CA-05 los límites de horario y duración se aceptan', async () => {
  for (const [inicio, fin] of [['08:00', '12:00'], ['14:00', '18:00'], ['09:00', '09:30']]) {
    limpiarReservas();
    await comprobarCreada({ inicio, fin });
  }
});

test('CA-06 reservar en el pasado o en este mismo momento responde 400', async () => {
  await comprobarRechazo({ fecha: '2027-01-08' }, 400, 'No se puede reservar en el pasado');
  await comprobarRechazo(
    { fecha: '2027-01-11', inicio: '10:00', fin: '11:00' }, 400, 'No se puede reservar en el pasado'
  );
});

test('CA-06 hoy, media hora después de ahora, se acepta', async () => {
  await comprobarCreada({ fecha: '2027-01-11', inicio: '10:30', fin: '11:30' });
});

test('CA-06 el día 30 se acepta y el día 31 responde 400', async () => {
  await comprobarCreada({ fecha: '2027-02-10' });
  await comprobarRechazo(
    { fecha: '2027-02-11' }, 400, 'Solo se puede reservar con 30 días de anticipación como máximo'
  );
});
