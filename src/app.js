// La aplicación: recibe cada petición y decide qué responder.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { listarSalas } = require('./salas');
const { crearReserva } = require('./reservas');

const CARPETA_PUBLICA = path.join(__dirname, '..', 'public');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

function responderJson(res, estado, datos) {
  res.writeHead(estado, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(datos));
}

// Lee el cuerpo JSON de un POST o PUT. Si no es JSON válido, devuelve null.
async function leerCuerpo(req) {
  let texto = '';
  for await (const parte of req) texto += parte;
  try {
    return JSON.parse(texto || '{}');
  } catch {
    return null;
  }
}

function servirArchivo(res, ruta) {
  const archivo = path.join(CARPETA_PUBLICA, ruta === '/' ? 'index.html' : ruta);
  if (!archivo.startsWith(CARPETA_PUBLICA) || !fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) {
    return responderJson(res, 404, { error: 'Ruta no encontrada' });
  }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
  fs.createReadStream(archivo).pipe(res);
}

async function manejar(req, res, ahora) {
  const url = new URL(req.url, 'http://localhost');
  const ruta = url.pathname;

  if (req.method === 'GET' && ruta === '/api/salud') {
    return responderJson(res, 200, { estado: 'ok' });
  }
  if (req.method === 'GET' && ruta === '/api/salas') {
    return responderJson(res, 200, listarSalas());
  }
  if (req.method === 'POST' && ruta === '/api/reservas') {
    const { estado, error, reserva } = crearReserva(await leerCuerpo(req), ahora());
    return responderJson(res, estado, error ? { error } : reserva);
  }
  if (ruta.startsWith('/api/')) {
    return responderJson(res, 404, { error: 'Ruta no encontrada' });
  }
  if (req.method === 'GET') {
    return servirArchivo(res, ruta);
  }
  return responderJson(res, 405, { error: 'Método no permitido' });
}

// Las pruebas pasan su propio reloj en «ahora»; sin él se usa la hora real.
function crearApp({ ahora = () => new Date() } = {}) {
  return http.createServer((req, res) => {
    manejar(req, res, ahora).catch(() => responderJson(res, 500, { error: 'Error interno' }));
  });
}

module.exports = { crearApp, leerCuerpo, responderJson };
