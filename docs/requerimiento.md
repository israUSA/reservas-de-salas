# Requerimiento: reservas de salas de reunión

> Pedido del área de Servicios Generales, tal como llegó.

«Hoy las salas se reservan en una planilla compartida y todos los días hay cruces: dos equipos llegan a la misma sala a la misma hora. Queremos que la gente reserve salas desde una página, vea qué está libre y cancele si ya no la necesita. Lo más importante: que no se crucen las reservas.»

## Lo que se pidió

1. **Crear una reserva.** Se indica la sala, la fecha, la hora de inicio y la hora de fin, el nombre y el correo de quien reserva y el número de asistentes.
2. **Ver las reservas de una sala en un día**, para saber qué horas están libres.
3. **Cancelar una reserva.**
4. **Una página para reservar**, que use lo anterior.

Las salas ya están cargadas (`GET /api/salas`, datos en `data/salas.json`).

## Preguntas que nadie respondió todavía

Si nadie las responde, las decide Claude (o quien programe) sin avisar. Resuélvelas en tu especificación (`docs/specs/`), en la tabla de decisiones.

- Si una reserva termina a las 10:00, ¿otra puede empezar a las 10:00 en la misma sala?
- ¿Hay horario laboral? ¿Se puede reservar a las 6:00 o a las 22:00, o en fin de semana?
- ¿Cuánto puede durar una reserva como mínimo y como máximo? ¿En bloques de 15 o 30 minutos, o libre?
- ¿Qué pasa si los asistentes son más que la capacidad de la sala?
- ¿Se puede reservar en el pasado? ¿Con cuánta anticipación como máximo?
- ¿Quién puede cancelar una reserva? ¿Cualquiera, o solo quien la hizo?
- Al ver las reservas de una sala, ¿qué se muestra de las otras personas? ¿El correo completo, parte o nada?
- ¿En qué zona horaria están las horas? ¿Cómo se escriben la fecha y la hora?
- ¿Qué mensaje ve la persona cuando algo no se puede hacer?
