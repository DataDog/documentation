---
description: Aprenda a diagnosticar y resolver problemas de Sin datos en las evaluaciones
  de monitores
further_reading:
- link: /monitors/configuration/
  tag: Documentación
  text: Configure seguimientos.
- link: /monitors/guide/adjusting-no-data-alerts-for-metric-monitors/
  tag: Documentación
  text: Ajuste de alertas de Sin datos para monitores de métricas
- link: /monitors/notify/
  tag: Documentación
  text: Notificaciones de seguimiento
title: Solución de problemas de Sin datos en monitores
---
## Descripción general {#overview}

Cuando un monitor muestra `No Data` o no se evalúa como se espera, hay varios ajustes de configuración y características de datos que se deben verificar. Esta guía le ayuda a diagnosticar y resolver problemas de `No Data` en las evaluaciones de monitores, específicamente:
- [Solución de problemas que hacen que los monitores muestren Sin datos de forma inesperada](#troubleshooting-unexpected-no-data-monitors).
- [Solución de problemas de monitores que *no* alertan ante el estado Sin datos](#troubleshooting-missing-no-data-alerts).

Comience con [Ajustes clave de configuración](#key-configuration-settings) para verificar los tres problemas más comunes.

## Ajustes clave de configuración {#key-configuration-settings}

Cuando un monitor muestra `No Data` pero usted espera que tenga datos, verifique primero estos tres ajustes:

Ventana de evaluación (intervalo de alerta)
: Este ajuste, ubicado en {{< ui >}}Evaluation Details{{< /ui >}}, define el periodo que el monitor utiliza para evaluar su consulta. Una ventana demasiado pequeña podría no capturar suficientes puntos de datos.

Retraso de evaluación / Retraso de grupo nuevo
: Este ajuste, ubicado en {{< ui >}}Advanced Options{{< /ui >}}, añade un retraso antes de que el monitor evalúe los datos. Esto es crucial para las métricas que se reportan con retraso, como las métricas de proveedores de nube.
  - **Métricas de AWS y basadas en rastreadores**: Se recomienda un retraso mínimo de 15 minutos (900 segundos).
  - Consulte [New Group Delay][1] para obtener más detalles sobre cómo manejar datos dispersos.

Requerir una ventana completa de datos
: Este ajuste, ubicado en {{< ui >}}Advanced Options{{< /ui >}}, determina si el monitor requiere una ventana de evaluación completa de datos antes de alertar.
  - {{< ui >}}Do not require{{< /ui >}}: El monitor evalúa datos parciales (opción recomendada para métricas dispersas).
  - {{< ui >}}Require{{< /ui >}}: El monitor espera una ventana completa antes de evaluar.

{{< img src="/monitors/guide/troubleshooting_no_data/key_configuration_ui.png" alt="Ajustes clave de configuración en la interfaz de configuración del monitor" style="width:80%;" >}}

## Solución de problemas de monitores que muestran Sin datos de forma inesperada {#troubleshooting-unexpected-no-data-monitors}

Utilice las siguientes secciones para identificar por qué su monitor muestra `No Data` cuando espera que tenga datos.

{{% collapse-content title="No aparecen datos al graficar métricas" level="h3" %}}

#### Causa raíz {#root-cause}
El monitor muestra `No Data` cuando grafica la métrica. No aparecen datos porque no hay datos.

#### Verifique si existen datos {#verify-whether-data-exists}
1. Identifique la métrica (como una métrica de AWS o una métrica personalizada).
2. Grafíquela en un notebook o panel.
3. Ajuste el contexto del gráfico al mismo período que el monitor.
4. Compruebe si aparecen puntos de datos.

#### Diferencia entre (no groups found) y Sin datos {#understanding-no-groups-found-vs-no-data}
Aunque parecen similares, `(no groups found)` es específico de los monitores de alertas múltiples (agrupados por una etiqueta). Indica que el monitor no tiene entidades activas para evaluar, mientras que `No Data` indica que la métrica está vacía; este estado se controla mediante los ajustes **Si faltan datos** del monitor.

`(no groups found)` generalmente ocurre en los siguientes casos:

- Nueva configuración: El monitor no ha recibido datos para ningún grupo desde su creación.
- Grupos caducados: Los grupos que estaban activos anteriormente dejaron de informar datos y se eliminaron de la memoria del monitor. El período de retención depende del tipo de monitor. Para monitores de alertas múltiples que admiten retención personalizada, puede cambiarla con la opción {{< ui >}}Remove the non-reporting group after{{< /ui >}}. Para obtener detalles, consulte [Tiempo de retención del grupo][3].

{{% /collapse-content %}}

{{% collapse-content title="Los datos son dispersos o están retrasados" level="h3" %}}

#### Causa raíz {#root-cause-1}
Los datos existen pero no aparecen de manera consistente o llegan tarde.

#### Verifique la frecuencia de los datos {#verify-data-frequency}
1. Grafique la métrica durante un periodo de 2-3 veces la ventana de evaluación.
   - Ejemplo: Para una ventana de evaluación de 5 minutos, grafique los últimos 15 minutos.
2. Busque brechas entre los puntos de datos o intervalos irregulares de envío de datos, que indican métricas dispersas o retrasadas.

#### Posibles soluciones {#possible-solutions}
- En [Opciones avanzadas del monitor de métricas][6], habilite la configuración {{< ui >}}Do not require a full window of data for evaluation{{< /ui >}}.
- Aumente la ventana de evaluación para capturar más puntos de datos.
- Agregue un retraso de evaluación para tener en cuenta los retrasos en la ingesta de datos.
- Para agregaciones como `avg`, `min` y `max`, considere un periodo más amplio.

Para aprender cómo aplicar estos cambios, consulte [Ajuste de alertas de Sin datos para monitores de métricas][2].

{{% /collapse-content %}}

{{% collapse-content title="La consulta con un rollup muestra Sin datos" level="h3" %}}

#### Causa raíz {#root-cause-2}
El monitor muestra `No Data` aunque existen datos. Si su consulta contiene una función [`rollup`][7], esto podría estar causando `No Data`.

#### Por qué sucede esto {#why-this-happens}
Los rollups agregan datos de métricas en buckets. Si el monitor no tiene al menos un bucket completo, informa `No Data`. Además, los intervalos de rollup están alineados con el tiempo UNIX, no con el inicio y el fin de las consultas de los monitores. Un monitor puede evaluar un intervalo de rollup incompleto que contenga solo una pequeña muestra de datos, lo que puede resultar en `No Data`.

Por ejemplo, si un monitor tiene un rollup de 4 minutos y una ventana de evaluación de 20 minutos, produce un punto de datos cada 4 minutos, lo que lleva a un máximo de 5 puntos de datos dentro de la ventana. Si la opción {{< ui >}}Require Full Window{{< /ui >}} está habilitada, la evaluación puede dar como resultado "Sin datos" porque la ventana no contiene datos de todo el periodo.

#### Solución {#solution}
<div class="alert alert-tip">A menos que monitoree un valor agregado durante un periodo prolongado o métricas dispersas (por lo general, durante más de 24 horas), Datadog recomienda evitar los rollups en las consultas de monitor. Para obtener más información sobre los rollups, consulte <a href="/dashboards/functions/rollup/#rollups-in-monitors">Rollups en monitores</a>.</div>

Si utiliza rollups en su consulta de monitor, añada un retraso de evaluación al menos igual al periodo de rollup. Esto garantiza que el monitor tenga al menos un bucket de datos para evaluar. Por ejemplo, un rollup de 1 hora requiere un retraso de evaluación de 3600 segundos.

{{% /collapse-content %}}

{{% collapse-content title="Las etiquetas contienen valores N/A" level="h3" %}}

#### Causa raíz {#root-cause-3}
El monitor muestra `No Data`, pero existen datos en los paneles. A la métrica le falta una o más etiquetas por las que el monitor agrupa.

#### Por qué sucede esto {#why-this-happens-1}
Cuando a una métrica le falta una o más de las etiquetas por las que agrupa su consulta de monitor, Datadog asigna N/A a esas etiquetas. En los paneles, los valores N/A se muestran automáticamente, pero los monitores utilizan lógica AND: todas las etiquetas especificadas deben estar presentes en la métrica. Si alguna etiqueta requerida es N/A, el monitor informa `No Data`. Por ejemplo, una consulta cuyo contexto se define mediante `env:production` no coincidirá con métricas cuya etiqueta `env` tenga el valor N/A.

#### Identifique las etiquetas con valor N/A {#identify-na-tag-values}
Confirme que los valores N/A de las etiquetas estén causando el estado Sin datos en su monitor:
1. Cree un notebook o panel con su consulta de monitor.
2. Busque grupos con valores de etiqueta N/A.

#### Solución {#solution-1}
Asegúrese de que todas las etiquetas especificadas en su consulta de monitor estén presentes en los datos de su métrica. Si falta alguna etiqueta (se muestra como N/A), actualice el envío de su métrica para incluir todas las etiquetas requeridas, o ajuste su consulta de monitor para agrupar o definir el contexto solo por etiquetas que siempre estén disponibles.

{{% /collapse-content %}}

{{% collapse-content title="Datos históricos insuficientes (monitores de anomalías y pronósticos)" level="h3" %}}

#### Causa raíz {#root-cause-4}
A diferencia de los monitores estándar, los monitores de anomalías y pronósticos dependen de datos históricos para realizar sus evaluaciones. Sin suficiente historial, no pueden producir un resultado e informan `No Data`.

#### Por qué sucede esto {#why-this-happens-2}
- Los monitores de anomalías requieren al menos 3 temporadas (ciclos repetitivos, como diarios o semanales) de datos históricos para establecer una línea base.
- Los monitores de pronóstico necesitan cantidades variables de datos históricos según la duración del período de pronóstico.

Si su consulta contiene un rollup, consulte [La consulta con un rollup muestra No Data](#query-with-a-rollup-shows-no-data).

#### Solución {#solution-2}
Deje que la métrica acumule más datos.

{{% /collapse-content %}}

{{% collapse-content title="Aritmética con valores NaN" level="h3" %}}

#### Causa raíz {#root-cause-5}
Un monitor informa `No Data` cuando cualquier consulta en su expresión aritmética devuelve NaN.

#### Por qué sucede esto {#why-this-happens-3}
Si alguna parte de una expresión aritmética es NaN (no es un número, lo que puede ocurrir, por ejemplo, al intentar dividir entre cero), toda la expresión se convierte en NaN y no se evaluará. Por ejemplo:
- Expresión: `a + b`.
- Si `a` es NaN, entonces `a + b` es NaN.
- El monitor no se evaluará.

<div class="alert alert-info">La excepción es que las consultas que utilizan <code>as_count()</code> devuelven 0 para los valores faltantes en lugar de NaN. Para obtener más información, consulte la <a href="/monitors/guide/as-count-in-monitor-evaluations/">documentación de as_count()</a>.</div>

#### Identifique la consulta que devuelve NaN {#identify-the-nan-query}
Grafique cada parte de la expresión aritmética por separado para confirmar qué consulta devuelve NaN:
1. Cree un notebook o panel.
2. Grafique cada parte de la expresión aritmética por separado.
3. Identifique qué consulta devuelve NaN.
4. Si al menos una consulta cumple con los criterios de `No Data`, el monitor se comportó como se esperaba.

{{% /collapse-content %}}

## Solución de problemas por falta de alertas de No Data {#troubleshooting-missing-no-data-alerts}

Si espera una alerta de `No Data` pero no recibe ninguna, asegúrese de tener la configuración requerida:
1. {{< ui >}}If data is missing{{< /ui >}} debe establecerse en {{< ui >}}Show NO DATA and notify{{< /ui >}}.
    {{< img src="/monitors/guide/troubleshooting_no_data/enabling_no_data_notifications.png" alt="Habilitación de notificaciones de No Data en la configuración del monitor" style="width:90%;" >}}
2. {{< ui >}}Notification message{{< /ui >}} debe:
   - Aplicarse a todos los cambios de estado (sin bloques condicionales), o
   - Incluir la `{{#is_no_data}}` variable de plantilla.
   ```
   {{#is_no_data}}
   Sin datos: {{monitor.name}} ha dejado de informar.
   Revise su canalización de datos para confirmar que las métricas envían datos según lo esperado.
   {{/is_no_data}}
   ```

### Additional settings to check 
If your monitor still isn't alerting as expected, verify the following:
  - Set the `No Data` timeframe to at least 2x the evaluation window.
  - Remove conditional blocks that exclude `No Data` from the notification message, or add the `{{#is_no_data}}` variable de plantilla.
  - Confirme que {{< ui >}}No Data notification{{< /ui >}} esté habilitado en la configuración de su monitor.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/monitors/configuration/#new-group-delay
[2]: /es/monitors/guide/adjusting-no-data-alerts-for-metric-monitors/
[3]: /es/monitors/configuration/?tab=thresholdalert#group-retention-time
[6]: /es/monitors/types/metric/?tab=threshold#advanced-alert-conditions
[7]: /es/dashboards/functions/rollup/