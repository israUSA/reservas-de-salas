const test = require('node:test');
const assert = require('node:assert');
const { crearApp } = require('../src/app');

// Levanta la app en un puerto libre para cada archivo de pruebas.
let servidor;
let base;
test.before(async () => {
  servidor = crearApp().listen(0, '127.0.0.1');
  await new Promise((listo) => servidor.once('listening', listo));
  base = `http://127.0.0.1:${servidor.address().port}`;
});
test.after(() => servidor.close());

test('GET /api/salud responde 200 con estado ok', async () => {
  const res = await fetch(`${base}/api/salud`);
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { estado: 'ok' });
});

test('GET /api/salas devuelve las 4 salas con id, nombre, capacidad y piso', async () => {
  const res = await fetch(`${base}/api/salas`);
  assert.strictEqual(res.status, 200);
  const salas = await res.json();
  assert.strictEqual(salas.length, 4);
  for (const sala of salas) {
    assert.deepStrictEqual(Object.keys(sala).sort(), ['capacidad', 'id', 'nombre', 'piso']);
  }
});

test('una ruta de la API que no existe responde 404 con el error en español', async () => {
  const res = await fetch(`${base}/api/no-existe`);
  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(await res.json(), { error: 'Ruta no encontrada' });
});
