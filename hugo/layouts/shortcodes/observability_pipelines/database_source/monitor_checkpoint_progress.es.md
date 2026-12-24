Para recibir alertas cuando una consulta incremental deje de extraer datos nuevos, cree un [monitor de métricas][101] con el tipo de alerta **Change** en `pipelines.database_checkpoint_value`, agrupado por `query_name`. Configure el monitor para que alerte cuando el cambio durante la ventana de evaluación sea menor o igual a `0`.

Elija una ventana de evaluación más larga que el intervalo entre ejecuciones programadas de su consulta y que el intervalo típico entre filas nuevas en la tabla. Para tablas que reciben datos con poca frecuencia o consultas con un horario de ejecución poco frecuente, utilice una ventana más larga para evitar alertas falsas.

También puede recibir alertas cuando el valor del punto de control disminuya. Una disminución significa que la consulta se reinició desde su valor de punto de control inicial, lo que puede resultar en datos duplicados. Consulte [Valores de punto de control](#checkpoint-values) para saber cuándo sucede esto.

**Nota**: `pipelines.database_checkpoint_value` solo se emite para columnas incrementales numéricas y de marca de tiempo. Para otros tipos de columna, supervise `pipelines.database_checkpoint_last_updated_timestamp_seconds` en su lugar.

[101]: /es/monitors/types/metric/?tab=change
