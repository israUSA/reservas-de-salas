// Hook PreToolUse: bloquea que Claude edite o cree el archivo .env.
let entrada = '';
process.stdin.on('data', (parte) => (entrada += parte));
process.stdin.on('end', () => {
  const datos = JSON.parse(entrada || '{}');
  const ruta = (datos.tool_input && datos.tool_input.file_path) || '';
  const nombre = ruta.split(/[\\/]/).pop();
  if (nombre === '.env') {
    console.error('Bloqueado por el hook del equipo: el archivo .env no se edita con Claude. Pide a una persona que lo cambie.');
    process.exit(2); // 2 = bloquear y mostrarle el motivo a Claude
  }
  process.exit(0);   // 0 = sin objeciones
});
