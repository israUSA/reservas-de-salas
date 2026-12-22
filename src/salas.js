// Catálogo de salas: se lee de data/salas.json (no cambia mientras corre la app).
const salas = require('../data/salas.json');

function listarSalas() {
  return salas;
}

function buscarSala(id) {
  return salas.find((sala) => sala.id === Number(id)) || null;
}

module.exports = { listarSalas, buscarSala };
