// Hook PostToolUse: después de cada edición corre las pruebas.
// Si fallan, sale con 2 y Claude ve qué pruebas fallaron.
const { spawnSync } = require('node:child_process');
const carpeta = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const r = spawnSync(process.execPath, ['--test'], { cwd: carpeta, encoding: 'utf8' });
if (r.status !== 0) {
  const salida = (r.stdout || '') + (r.stderr || '');
  const fallas = salida.split('\n').filter((l) => /^not ok|^# (pass|fail)/.test(l)).join('\n');
  console.error(
    'Las pruebas fallan después de este cambio:\n' + fallas +
    '\nSi acabas de escribir pruebas para algo que todavía no existe (pruebas primero, a partir de una especificación), ' +
    'que fallen es lo esperado: no implementes nada hasta que te lo pidan.'
  );
  process.exit(2); // Claude ve este mensaje
}
process.exit(0);
