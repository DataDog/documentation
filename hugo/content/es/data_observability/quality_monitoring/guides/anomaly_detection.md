---
description: Comprenda cómo funciona el modelo de detección de anomalías para los
  monitores de Data Observability, incluyendo el entrenamiento, los estados del modelo,
  la estacionalidad, los comportamientos específicos de las métricas y la revisión
  por IA de los puntos marcados.
further_reading:
- link: /data_observability/quality_monitoring/
  tag: Documentación
  text: Quality Monitoring
- link: /monitors/types/data_observability/
  tag: Documentación
  text: Seguimiento de Data Observability
title: Detección de anomalías para monitores de Data Observability
---
**Nota**: Esta página se aplica únicamente a los monitores de Data Observability basados en anomalías. Si su monitor utiliza el método de detección {{< ui >}}Thresholds{{< /ui >}}, este contenido no es aplicable.

## Descripción general {#overview}

De forma predeterminada, los [monitores de Data Observability][1] utilizan un modelo de detección de anomalías adaptado a patrones comunes en métricas de calidad de datos, como la frescura de la tabla y el recuento de filas.

El modelo aprende del historial de la métrica para establecer los límites esperados. Cuando un valor observado se mueve fuera de esos límites, un revisor de IA verifica el punto. El monitor envía alertas a menos que el revisor determine que el valor coincide con el comportamiento normal de la métrica. Para obtener detalles, consulte la sección [Revisión por IA de los puntos marcados](#ai-review-of-flagged-points).

## Período de entrenamiento {#training-period}

Cuando crea un monitor de detección de anomalías, este entra en un período de entrenamiento. Durante el entrenamiento, el monitor recopila valores históricos para aprender el comportamiento de referencia de la métrica. No activa alertas durante este período y el gráfico del monitor aparece en azul.

El entrenamiento suele tardar de 3 a 7 días para un monitor que se ejecuta más de una vez al día. Un monitor que se ejecuta una vez al día suele entrenarse durante 9 días. Debido a que muchas canalizaciones de datos se comportan de manera diferente los fines de semana, el modelo necesita observar el comportamiento tanto de los días de semana como de los fines de semana. Un monitor sale del entrenamiento cuando cumple ambas condiciones:

- Al menos nueve evaluaciones durante al menos 3 días
- Un fin de semana completo y un día de semana completo de evaluaciones, o más de 7 días de historial

Algunos monitores siguen reglas diferentes:

- **Freshness**: El monitor permanece en entrenamiento hasta que observa al menos una actualización de la tabla. Si solo ha observado una actualización, continúa el entrenamiento hasta que el tiempo transcurrido desde la última actualización alcance tres veces el tiempo máximo sin actualización observado antes de esa actualización.
- **Row Count**: Si el monitor saldría del entrenamiento el lunes, pero el recuento de filas se mantiene constante, el monitor permanece en entrenamiento hasta que el recuento cambie o termine el lunes (UTC). Esto evita alertas falsas para tablas que no se actualizan durante el fin de semana.
- **Custom SQL (tipo de modelo predeterminado)**: El monitor permanece en entrenamiento hasta que tiene al menos 7 días de historial.
- **Job duration**: Cada trabajo permanece en entrenamiento hasta que tiene al menos cinco ejecuciones completadas durante al menos 1 día. También necesita un día completo de ejecuciones en cualquier día de semana (de lunes a viernes), o más de 7 días de historial. No espera a un fin de semana.

Una vez completado el entrenamiento, el monitor puede alertar. El gráfico muestra los valores observados a lo largo del tiempo, con límites por encima y por debajo de la línea como un área sombreada que muestra los valores esperados. El color muestra el estado actual:

| Color | Estado | Descripción |
|-------|-------|-------------|
| Azul | Entrenamiento | El monitor está aprendiendo el comportamiento de referencia. No se activan alertas. |
| Verde | Normal | El valor observado está dentro de los límites esperados. |
| Rojo | Alerting | El valor observado cayó fuera de los límites esperados. |

{{< img src="data_observability/anomaly_detection/training_normal_alerting_states.png" alt="Gráfico de monitor con el entrenamiento en azul, los valores dentro de los límites sombreados en verde y una caída por debajo de los límites en rojo." style="width:80%;" >}}

## Estado de alerta {#alert-state}

Cuando se encuentra una anomalía, el modelo permanece en estado de alerta hasta que el valor observado regrese a los límites esperados originales o la anomalía haya persistido lo suficiente como para que el modelo la considere un nuevo estado normal. Para resolver el monitor manualmente y devolverlo al estado normal, utilice [annotations][2].

## Comportamiento específico de la métrica {#metric-specific-behavior}

El modelo funciona de manera diferente para diferentes métricas:

### Frescura {#freshness}

Los monitores de frescura alertan cuando el tiempo transcurrido desde la última actualización es mayor de lo esperado según los patrones de actualización históricos. El modelo añade un pequeño margen al límite superior para evitar activar alertas por retrasos menores.

### Recuento de filas {#row-count}

Los monitores de recuento de filas alertan no solo cuando hay un cambio inusual, sino también cuando el recuento de filas se estanca, lo que significa que no ha cambiado durante más tiempo de lo normal. Un recuento de filas estancado puede indicar una canalización rota.

### Porcentaje (como nulidad y unicidad) {#percentage-such-as-nullness-and-uniqueness}

Las métricas de porcentaje se escalan de 0 a 100. Si la métrica nunca ha sido 0 o 100, un cambio a estos valores activa una alerta.

<!-- vale Datadog.headings = NO -->

### SQL personalizado {#custom-sql}

<!-- vale Datadog.headings = YES -->

Para los monitores de Custom SQL, seleccione un tipo de modelo para su métrica: {{< ui >}}Freshness{{< /ui >}}, {{< ui >}}Percentage{{< /ui >}} o {{< ui >}}Default{{< /ui >}}. El modelo {{< ui >}}Default{{< /ui >}} infiere el rango a partir del historial de la métrica. Por ejemplo, si una métrica personalizada nunca ha devuelto un valor negativo, el modelo limita el límite inferior a 0.

## Estacionalidad {#seasonality}

El modelo se ajusta a los patrones estacionales, las tendencias y las anotaciones pasadas. Por ejemplo, si una métrica cae constantemente los domingos, el modelo trata los valores más bajos de los domingos como normales en lugar de anómalos.

El modelo detecta los siguientes patrones estacionales. La cantidad de historial que utiliza depende del patrón:

| Patrón | Descripción | Historial utilizado |
|---------|-------------|--------------|
| Hora del día | Métricas que siguen patrones intradía, como un mayor número de filas durante el horario laboral. | Aproximadamente el último mes |
| Hora de la semana | Métricas con patrones consistentes a lo largo de una semana completa con granularidad horaria. | Aproximadamente los últimos 3 meses |
| Día de la semana | Métricas que difieren según el día de la semana, como una menor actividad los domingos. | Aproximadamente los últimos 3 meses |
| Día del mes | Métricas con patrones recurrentes vinculados al mes calendario, como picos a fin de mes. | Hasta 400 días |

No todos los patrones estacionales están disponibles para todos los tipos de métricas. El modelo requiere al menos dos ciclos completos de historial normal para detectar un patrón y normalmente lo detecta después de tres o más ciclos. Por ejemplo, un patrón semanal necesita al menos dos semanas de historial y el modelo generalmente lo detecta después de tres semanas.

## Tendencias {#trends}

El modelo tiene en cuenta si una métrica aumenta o disminuye con el tiempo. Para una métrica que agrega filas constantemente cada semana, el modelo ajusta las expectativas según la dirección y la tasa de cambio en lugar de tratar el crecimiento como anómalo.

## Anotaciones {#annotations}

Las anotaciones le permiten volver a entrenar el modelo inmediatamente cuando clasifica erróneamente un punto, ya sea omitiendo una alerta o generando una alerta falsa. Debido a que las expectativas de calidad de los datos a menudo son específicas de la métrica, las anotaciones son la forma principal de ajustar el modelo a las necesidades de su equipo.

Las anotaciones tienen dos efectos:
- **Corregir el estado actual**: Marcar un punto señalado como esperado mueve el monitor fuera del estado de Alerting y lo lleva al estado normal en la siguiente observación, para que pueda alertar sobre nuevas anomalías.
- **Dar forma a las predicciones futuras**: El modelo utiliza puntos anotados para ajustar los límites futuros, por lo que la retroalimentación mejora la precisión de inmediato.

Consulte [Annotate bounds][2] en la página Data Observability Monitor para conocer los tipos de anotación disponibles y cómo aplicarlos.

## Configuración del modelo {#model-configuration}

La [configuración del modelo][3] cambia la forma en que el modelo establece los límites:

- {{< ui >}}Sensitivity{{< /ui >}} ajusta el ancho de los límites que calcula el modelo. El valor predeterminado es `3` y el rango es de `0.1` a `6`. Mueva el control deslizante hacia {{< ui >}}More alerts{{< /ui >}} para estrechar los límites o hacia {{< ui >}}Fewer alerts{{< /ui >}} para ampliarlos.
- {{< ui >}}Minimum upper bound size{{< /ui >}} y {{< ui >}}Minimum lower bound size{{< /ui >}} establecen la distancia mínima entre el valor predicho y cada límite. El modelo aún puede establecer límites más amplios. Ingrese los valores en las unidades propias de la métrica, como filas para Row Count, puntos porcentuales para Nullness o nanosegundos para Job duration. Para métricas de números enteros como Row Count, el modelo redondea el valor hacia arriba al siguiente número entero. Para los monitores de Freshness, el tamaño mínimo del límite inferior no controla el límite inferior.
- {{< ui >}}Model Instructions{{< /ui >}} informan al revisor de IA, que los lee cuando un valor cae fuera de los límites. Consulte la sección [Instrucciones del modelo](#model-instructions).
- {{< ui >}}Alert after N consecutive anomalies{{< /ui >}} establece cuántos puntos marcados seguidos necesita el monitor antes de enviar una alerta.

## Revisión por IA de los puntos marcados {#ai-review-of-flagged-points}

Los monitores que utilizan el método de detección {{< ui >}}Anomalies{{< /ui >}} envían cada punto recién marcado a un revisor de IA antes de enviar una alerta.

El revisor vuelve a analizar el historial de la métrica. Compara el valor marcado con el comportamiento anterior en el mismo contexto, como la misma hora o el mismo día de la semana. La revisión tiene uno de los siguientes resultados:

- Si el revisor encuentra períodos anteriores que coinciden con el patrón y el momento del valor marcado, descarta el punto y el monitor no envía una alerta. El monitor amplía los límites en ese punto para incluir el valor observado.
- Si el revisor no descarta el punto, el monitor envía una alerta como de costumbre. El revisor no revisa puntos posteriores en la misma anomalía.

El revisor solo puede descartar puntos marcados. No reduce los límites ni crea alertas. Para recibir alertas sobre valores que caen dentro de los límites, ajuste {{< ui >}}Sensitivity{{< /ui >}} o anote los límites con {{< ui >}}Missed alert{{< /ui >}}.


### Instrucciones del modelo {#model-instructions}

{{< ui >}}Model Instructions{{< /ui >}}, una de las [configuraciones del modelo][3], le brindan al revisor contexto en lenguaje sencillo sobre el comportamiento que espera, como `Don't alert on large increases during US holidays`. El revisor los lee solo para los puntos marcados:

- Si las instrucciones describen el punto marcado como algo esperado, el revisor lo descarta, incluso cuando el historial de la métrica por sí solo no respalda un descarte.
- Las instrucciones que nombran tablas, columnas o valores de grupo específicos se aplican solo a las series que coinciden con ellos.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/monitors/types/data_observability/
[2]: /es/monitors/types/data_observability/#annotate-bounds
[3]: /es/monitors/types/data_observability/#model-configuration