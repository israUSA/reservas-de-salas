# Proyecto integrador · Reservas de salas

Proyecto final del curso **«Desarrollo con agentes de código (Claude Code)»**. Vas a construir con Claude una función de un sistema de reservas de salas de reunión: especificarla, escribir sus pruebas, construirla, revisarla y entregarla.

- El pedido está en [`docs/requerimiento.md`](docs/requerimiento.md). Está **incompleto a propósito**: tiene preguntas abiertas que tú decides en tu especificación.
- Tu entrega es [`docs/proyecto-final.md`](docs/proyecto-final.md).
- Node.js **sin dependencias**: no hace falta `npm install`.

> **⚠️ Nada real en este repositorio.** Tu repositorio va a GitHub. No pongas datos reales de personas (nombres, correos, teléfonos de compañeros o clientes), ni código, documentos o secretos (claves, contraseñas, tokens) de la empresa. Usa datos inventados como `ana@ejemplo.com`. Si alguna vez una clave llega a subirse, hay que cambiarla: borrarla en un commit nuevo no basta, sigue en el historial.

## 1 · Crea tu repositorio desde la plantilla

1. En la página de esta plantilla, **Use this template › Create a new repository**.
2. Dueño: tu cuenta. Nombre: por ejemplo `reservas-de-salas`. Visibilidad: **Public** (el instructor lo puede ver sin que lo invites). **Create repository**.
3. En tu repositorio nuevo, **Code › HTTPS** y copia la dirección.

## 2 · Clónalo y comprueba que funciona

```
git clone https://github.com/TU-USUARIO/reservas-de-salas.git
cd reservas-de-salas
npm test
npm start
```

`npm test` termina con `# fail 0`. `npm start` deja la página en http://localhost:3000 (detenlo con `Ctrl+C`).

## 3 · Trabaja con Claude

```
claude --permission-mode manual
```

1. Elige una función de `docs/requerimiento.md` (si no sabes cuál, la 1: crear una reserva).
2. Especificación primero: que Claude te entreviste con las preguntas abiertas y escriba `docs/specs/001-<nombre>.md` con la plantilla (como máximo 6 criterios).
3. Pruebas primero: que fallen (rojo). Después, la implementación hasta verde.
4. Revisa lo que hizo y completa `docs/proyecto-final.md`.

Trabajas en `main`, sin ramas. Si Claude te propone crear una rama, respóndele que no.

## 4 · Guarda y sube

```
git add -A
git commit -m "Proyecto final: función 1"
git push
```

Recarga tu repositorio en GitHub: deben estar tus archivos. En la pestaña **Actions**, el workflow «Pruebas» corre `npm test` en cada push.

## 5 · Entrega

1. `docs/proyecto-final.md` completo y subido.
2. Pega el enlace de tu repositorio donde indique el instructor (chat de Meet u hoja de entregas).
3. Si tu repositorio es **privado**, invita al instructor: **Settings › Collaborators › Add people**.

## Si algo falla

- **`git push` pide usuario y contraseña.** La contraseña de GitHub no sirve para git. En Windows, Git for Windows trae Git Credential Manager: se abre una ventana para iniciar sesión con el navegador. En macOS o Linux, si la terminal pide contraseña, pega un *personal access token* (GitHub › Settings › Developer settings › Personal access tokens), o instala GitHub CLI y corre `gh auth login`.
- **`Author identity unknown`.** Git no sabe tu nombre: `git config --global user.name "Tu Nombre"` y `git config --global user.email "tu-correo"`, y repite el commit.
- **No tienes git o no logras autenticarte.** Hazlo desde la web de GitHub: abre `docs/proyecto-final.md`, el lápiz (**Edit**) y **Commit changes**; para subir archivos, **Add file › Upload files** (hasta 100 archivos por vez).
- **`npm test` falla al empezar.** Revisa la versión de Node: `node --version` (20 o más nueva).

## Qué hay aquí

| Archivo | Para qué |
|---|---|
| `docs/requerimiento.md` | El pedido, con sus preguntas abiertas |
| `docs/specs/plantilla.md` | Plantilla de especificación (criterios CA-01…) |
| `docs/proyecto-final.md` | Tu entrega |
| `CLAUDE.md` | Lo que Claude tiene que saber del proyecto |
| `.claude/settings.json` | Regla que impide a Claude leer `.env` y hooks del equipo |
| `.claude/hooks/` | `correr-pruebas.js` (corre `npm test` después de cada edición) y `proteger-env.js` |
| `.github/workflows/pruebas.yml` | Corre `npm test` en GitHub en cada push |
| `server.js`, `src/`, `public/`, `data/` | La aplicación |
| `tests/` | Las pruebas |
