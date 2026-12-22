# Especificación: crear una reserva

- **Función:** 1 · Crear una reserva (`docs/requerimiento.md`)
- **Estado:** aprobada

## Qué problema resuelve

Hoy dos equipos llegan a la misma sala a la misma hora porque la planilla compartida no impide los cruces. Con esta función, la reserva se registra en el sistema y se rechaza si la sala ya está ocupada en ese horario.

## La petición

`POST /api/reservas` con un cuerpo JSON:

```json
{
  "salaId": 1,
  "fecha": "2027-01-15",
  "inicio": "09:00",
  "fin": "10:00",
  "nombre": "Ana Pérez",
  "correo": "ana@ejemplo.com",
  "asistentes": 4
}
```

## Decisiones (preguntas abiertas resueltas)

| Pregunta | Decisión | Quién decidió |
|---|---|---|
| Si una reserva termina a las 10:00, ¿otra puede empezar a las 10:00 en la misma sala? | Sí. La hora de fin no cuenta como ocupada. | Usuario |
| ¿Hay horario laboral? | Sí: de lunes a viernes, de 08:00 a 18:00. La reserva completa debe caber en ese horario. | Usuario |
| ¿Cuánto puede durar una reserva? | De 30 minutos a 4 horas, en bloques de 30 minutos (las horas son en punto o y media). | Usuario |
| ¿Qué pasa si los asistentes son más que la capacidad? | Se rechaza y el mensaje indica la capacidad de la sala. | Usuario |
| ¿Se puede reservar en el pasado? ¿Con cuánta anticipación? | No se puede en el pasado: el inicio debe ser posterior al momento actual. Como máximo, 30 días después de hoy (el día 30 se acepta). | Usuario |
| ¿En qué zona horaria están las horas? | En la hora local del servidor, sin conversiones. | Usuario |
| ¿Cómo se escriben la fecha y la hora? | Fecha `AAAA-MM-DD`; horas `HH:MM` en 24 horas. | Usuario |
| ¿Qué mensaje ve la persona si la sala está ocupada? | El horario ocupado, sin decir quién reservó. | Usuario |
| Si la petición se cruza con varias reservas, ¿cuál se menciona? | La que empieza antes. | Usuario |
| ¿Qué datos son obligatorios? | Los siete. Un texto vacío o solo con espacios cuenta como dato que falta. | Usuario |
| ¿Qué pasa si el nombre no es un texto? | Se rechaza con 400. | Usuario |
| ¿Qué códigos HTTP se usan? | 201 creada, 400 datos o reglas que no se cumplen (incluida la capacidad), 404 sala que no existe, 409 cruce. | Usuario |
| Si hay varios errores, ¿cuál se informa? | Solo el primero, en este orden: JSON, datos que faltan, formatos, sala, capacidad, horario y duración, pasado y anticipación, cruce. | Usuario |

## Criterios de aceptación

En todos los criterios, «ahora» es el lunes 2027-01-11 a las 10:00. Salvo que se diga otra cosa, los datos son los del ejemplo de arriba. Los errores responden `{ "error": "<mensaje>" }` y no guardan ninguna reserva.

- **CA-01** · Dado que no hay reservas, cuando se envían los datos del ejemplo, entonces responde 201 con los siete datos enviados más un `id` entero y único, y la reserva queda guardada en memoria.

- **CA-02** · Dada una reserva de la sala 1 el 2027-01-15 de 09:00 a 10:00:
  - cuando se pide la misma sala y fecha de 09:30 a 10:30, de 08:30 a 09:30, de 08:30 a 10:30 o de 09:00 a 10:00, entonces responde 409 con `La sala ya está reservada de 09:00 a 10:00`;
  - cuando se pide la misma sala y fecha de 10:00 a 11:00 o de 08:00 a 09:00, entonces responde 201;
  - cuando se pide de 09:00 a 10:00 en la sala 2, o en la sala 1 el 2027-01-14, entonces responde 201.

- **CA-03** · Dado que no hay reservas, cuando un dato falta o está mal escrito, entonces responde 400 con el mensaje exacto:

  | Caso | Mensaje |
  |---|---|
  | El cuerpo no es un objeto JSON válido | `El cuerpo de la petición no es un JSON válido` |
  | Falta uno de los siete datos (por ejemplo, `nombre`) | `Falta el dato: nombre` |
  | `nombre` es `123` (un número, no un texto) | `El nombre debe ser un texto` |
  | `correo` es `ana.ejemplo.com` | `El correo no es válido` |
  | `asistentes` es `0`, `2.5` o `"4"` | `El número de asistentes debe ser un entero de 1 o más` |
  | `fecha` es `15/01/2027` o `2027-02-30` | `La fecha debe existir y tener el formato AAAA-MM-DD` |
  | `inicio` es `9:00` o `fin` es `25:00` | `Las horas deben tener el formato HH:MM` |

- **CA-04** · Dado que no hay reservas y que la sala 1 tiene capacidad para 6 personas:
  - cuando `salaId` es `99`, entonces responde 404 con `La sala no existe`;
  - cuando `asistentes` es `7`, entonces responde 400 con `La sala tiene capacidad para 6 personas`;
  - cuando `asistentes` es `6`, entonces responde 201.

- **CA-05** · Dado que no hay reservas, cuando el horario no cumple las reglas, entonces responde 400 con el mensaje exacto; en los límites (de 08:00 a 12:00, de 14:00 a 18:00 y de 09:00 a 09:30) responde 201:

  | Caso | Mensaje |
  |---|---|
  | De 09:15 a 10:00 | `Las horas deben ser en punto o y media` |
  | De 10:00 a 10:00, o de 10:00 a 09:00 | `La hora de fin debe ser posterior a la de inicio` |
  | De 08:00 a 12:30 | `La reserva puede durar 4 horas como máximo` |
  | Sábado 2027-01-16 | `Solo se puede reservar de lunes a viernes` |
  | De 07:30 a 08:30, o de 17:30 a 18:30 | `Solo se puede reservar de 08:00 a 18:00` |

- **CA-06** · Dado que no hay reservas:
  - cuando se pide el 2027-01-08 de 09:00 a 10:00, o el 2027-01-11 de 10:00 a 11:00, entonces responde 400 con `No se puede reservar en el pasado`;
  - cuando se pide el 2027-01-11 de 10:30 a 11:30, entonces responde 201;
  - cuando se pide el 2027-02-11, entonces responde 400 con `Solo se puede reservar con 30 días de anticipación como máximo`;
  - cuando se pide el 2027-02-10, entonces responde 201.

## Fuera de alcance

- Ver las reservas de una sala, cancelarlas y la página para reservar (funciones 2, 3 y 4).
- Modificar una reserva y crear reservas que se repiten.
- Feriados: se tratan como cualquier otro día.
- Comprobar que el correo existe, enviar avisos o iniciar sesión.
- Guardar las reservas en disco: se pierden al reiniciar el servidor.

## Cómo se comprueba

- Pruebas: `tests/crear-reserva.test.js`, con al menos una prueba por criterio y el criterio en el nombre (`CA-01`…`CA-06`).
- Las pruebas fijan «ahora» con un reloj que se le pasa a la app, para que el resultado no dependa del día en que se corren.
- Comando: `npm test` termina con `fail 0`.
