Las consultas de una {{ .Get "source" }} fuente se ejecutan en paralelo, cada una según su propio horario, y comparten un grupo de conexiones a la base de datos:

- De forma predeterminada, el grupo tiene una conexión por consulta, hasta un máximo de 50 conexiones.
- Para limitar la carga en su base de datos, establezca el campo <span class="ui">Max connections</span> en un valor de 1 a 50. Consulte la sección [Setup](#setup) para obtener más información.
- Si se ejecutan más consultas al mismo tiempo que conexiones disponibles, una consulta espera hasta 5 minutos (el tiempo de espera de la consulta) para obtener una conexión libre.
- Una {{ .Get "source" }} fuente puede ejecutar hasta 1,000 consultas.
