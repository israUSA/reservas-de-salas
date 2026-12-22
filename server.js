// Arranca la aplicación solo en esta máquina (127.0.0.1): no queda abierta a la red.
const { crearApp } = require('./src/app');

const HOST = '127.0.0.1';
const PUERTO = Number(process.env.PORT) || 3000;

crearApp().listen(PUERTO, HOST, () => {
  console.log(`Reservas de salas en http://localhost:${PUERTO}`);
});
