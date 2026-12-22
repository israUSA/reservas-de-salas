# Proyecto final

## Función elegida

Número y título en `docs/requerimiento.md`: **1 · Crear una reserva**

## Especificación

- Enlace a la especificación: [`docs/specs/001-crear-reserva.md`](specs/001-crear-reserva.md)
- Criterios de aceptación medibles (los datos y mensajes exactos están en la especificación):
  - **CA-01** · Con datos válidos, `POST /api/reservas` responde 201 con los datos y un `id` único, y la reserva queda guardada en memoria.
  - **CA-02** · Una reserva que se cruza con otra en la misma sala y fecha responde 409 con el horario ocupado; las contiguas, las de otra sala y las de otra fecha se permiten.
  - **CA-03** · Si un dato falta o está mal escrito, responde 400 con el mensaje de ese dato.
  - **CA-04** · Una sala que no existe responde 404, y más asistentes que la capacidad, 400.
  - **CA-05** · Un horario fuera de las reglas (bloques de 30 minutos, 4 horas como máximo, de lunes a viernes, de 08:00 a 18:00) responde 400.
  - **CA-06** · Reservar en el pasado o con más de 30 días de anticipación responde 400.
- Preguntas abiertas que resolví y cómo:
  - Reservas contiguas: se permiten; la hora de fin no cuenta como ocupada.
  - Horario: de lunes a viernes, de 08:00 a 18:00.
  - Duración: de 30 minutos a 4 horas, en bloques de 30 minutos.
  - Más asistentes que la capacidad: se rechaza y el mensaje indica la capacidad.
  - Pasado y anticipación: no se reserva en el pasado; como máximo, 30 días después de hoy.
  - Zona horaria y formato: hora local del servidor, fecha `AAAA-MM-DD` y horas `HH:MM` en 24 horas.
  - Mensajes: cada error dice qué regla no se cumplió. Si la sala está ocupada, se muestra el horario, pero no quién reservó.
- Qué queda fuera de alcance: ver y cancelar reservas, la página para reservar, modificar o repetir reservas, feriados, avisos por correo, inicio de sesión y guardar en disco.

## Evidencia

- Pruebas nuevas, en [`tests/crear-reserva.test.js`](../tests/crear-reserva.test.js) (22):
  - `CA-01 crear una reserva responde 201 con los datos y un id, y queda guardada`
  - `CA-01 dos reservas tienen id distintos`
  - `CA-02 una reserva que se cruza en la misma sala y fecha responde 409 con el horario ocupado`
  - `CA-02 si se cruza con varias reservas, el mensaje menciona la que empieza antes`
  - `CA-02 las reservas contiguas en la misma sala se permiten`
  - `CA-02 el mismo horario en otra sala o en otra fecha se permite`
  - `CA-03 un cuerpo que no es un objeto JSON válido responde 400`
  - `CA-03 si falta cualquiera de los siete datos responde 400 y dice cuál`
  - `CA-03 un texto vacío o solo con espacios cuenta como dato que falta`
  - `CA-03 un nombre que no es un texto responde 400`
  - `CA-03 un correo mal escrito responde 400`
  - `CA-03 un número de asistentes que no es un entero de 1 o más responde 400`
  - `CA-03 una fecha mal escrita o que no existe responde 400`
  - `CA-03 una hora mal escrita responde 400`
  - `CA-03 si hay varios errores se informa solo el primero, en el orden de la especificación`
  - `CA-04 una sala que no existe responde 404`
  - `CA-04 más asistentes que la capacidad responde 400; la capacidad exacta se acepta`
  - `CA-05 un horario que no cumple las reglas responde 400 con su mensaje`
  - `CA-05 los límites de horario y duración se aceptan`
  - `CA-06 reservar en el pasado o en este mismo momento responde 400`
  - `CA-06 hoy, media hora después de ahora, se acepta`
  - `CA-06 el día 30 se acepta y el día 31 responde 400`
- Las pruebas se escribieron primero y se vieron fallar: `pass 3 · fail 21` antes de implementar. La del nombre se agregó después, también en rojo primero (`pass 24 · fail 1`).
- Salida de `npm test`:

  ```
  ℹ tests 25
  ℹ suites 0
  ℹ pass 25
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ```

- Además, con el servidor corriendo, se enviaron 20 peticiones simultáneas para la misma sala y hora: 1 se creó y 19 se rechazaron.

## Revisión

- Algo que Claude propuso y rechacé o corregí, y por qué: la primera versión del código aceptaba y guardaba un nombre que no era texto (`"nombre": 123`), porque la especificación no lo cubría. Claude lo señaló al probar la función y decidí rechazarlo con 400, para no guardar datos sin sentido. Se agregó a la especificación y a las pruebas antes de cambiar el código.
- Revisión de seguridad:
  - **Datos de personas:** la respuesta 201 devuelve el nombre y el correo solo a quien los envió. El mensaje de sala ocupada muestra el horario, no quién reservó, y ninguna ruta permite listar reservas (`GET /api/reservas` responde 404).
  - **Secretos:** no hay. Se buscaron claves y correos en `src/`, `tests/` y la especificación: el único correo es `ana@ejemplo.com`, inventado.
  - **Riesgo pendiente:** `leerCuerpo` no limita el tamaño de la petición. Hoy el servidor solo escucha en `127.0.0.1`; habría que limitarlo antes de abrirlo a la red.

## Qué aprendí

la entrevista a mi parecer fue uno de los pasos mas importantes para que los agentes entendiera que es lo que en realidad quiero hacer, sin ninguna entrevista el modelo por default hubiera elegido el horarios, a duracion, la capacidad y que cuales son los limites en el agendamiento, lo que pudo haber distorcionado el producto final a algo que no queria, lo que ocacionaba en iteramientos innecesarios para corregir y asi alinear a lo que yo tengo pensando inicialmente
