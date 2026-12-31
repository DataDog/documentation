---
description: Comprenda los gráficos de las páginas de lista y detalles de marcadores
  y cómo usarlos para monitorear su despliegue.
further_reading:
- link: /feature_flags/server/
  tag: Documentación
  text: Feature Flags del lado del servidor
- link: /feature_flags/client/
  tag: Documentación
  text: Feature Flags del lado del cliente
- link: /dashboards/
  tag: Documentación
  text: Dashboards
title: Gráficos de Feature Flag
---
## Descripción general {#overview}

Datadog Feature Flags proporciona gráficos en dos niveles: la página de lista de marcadores ofrece una instantánea de todos sus marcadores de un vistazo, y la página de detalles del marcador muestra gráficos detallados para un solo marcador.

## Página de lista de marcadores {#flags-list-page}

Cada fila de resumen muestra un recuento total de evaluaciones y un minigráfico, para que pueda evaluar la actividad en todo su inventario de marcadores sin abrir cada uno.

{{< img src="feature_flags/flag_graphs/flag_list-2.png" alt="Página de lista de marcadores que muestra los recuentos de evaluaciones y minigráficos por marcador" style="width:100%;" >}}

Cada fila muestra:

- **Recuento de evaluaciones**: número total de evaluaciones de cliente y servidor en la última hora
- **Minigráfico**: evaluaciones individuales de cliente y servidor en la última hora, agrupadas por variante
- **Variantes**: los colores de las variantes sirven de leyenda para el minigráfico

## Página de detalles del marcador {#flag-details-page}

La página de detalles del marcador incluye información de observabilidad para ayudarle a identificar cómo está funcionando un marcador individual.

### Recuentos de evaluación de reglas de segmentación {#targeting-rule-evaluation-counts}

Esto muestra el total de evaluaciones combinadas de cliente y servidor que correspondieron a cada regla de segmentación durante el intervalo de tiempo seleccionado en la parte superior de la página (el valor predeterminado es 1 hora).

{{< img src="feature_flags/flag_graphs/targeting_rule_distribution-2.png" alt="Recuento de evaluación de reglas de segmentación" style="width:100%;" >}}

Utilice este recuento para confirmar que las reglas de segmentación funcionan como se espera y para ver cómo se distribuye el tráfico entre las reglas de segmentación en un entorno determinado, incluido el porcentaje del tráfico total en el intervalo de tiempo.

### Evaluations {#evaluations}

El gráfico de **Evaluations** muestra juntas las evaluaciones de marcadores de cliente y servidor, agrupadas por variante y SDK.

{{< img src="feature_flags/flag_graphs/evaluations-2.png" alt="Gráfico unificado de evaluaciones de cliente y servidor con vistas Unique y Total, un control Color by y una leyenda agrupada por variante y SDK" style="width:100%;" >}}

Seleccione una vista para las evaluaciones de cliente y servidor:

- **Unique**: recuento de claves de segmentación distintas dentro de cada variante, SDK y segmento de tiempo
- **Total**: recuento de todas las evaluaciones, incluidas las evaluaciones repetidas de la misma clave de segmentación

Utilice **Color by** para colorear las series por **Variant** o **SDK**.

**Nota**: **Unknown SDK** se aplica solo a las evaluaciones del lado del servidor y significa que las evaluaciones llegaron sin identificación del SDK. Actualice el SDK del servidor que envía estas evaluaciones a una versión que informe su nombre de SDK. Las evaluaciones del lado del cliente siempre informan la identificación del SDK.

Las siguientes versiones mínimas del SDK del servidor informan la identificación del SDK:

| SDK del servidor | Versión mínima |
| ---------- | --------------- |
| .NET | 3.57.0 |
| Go | 2.11.0 |
| Java | 1.68.0 |
| Node.js | 5.131.0 en la línea de versiones 5.x o 6.20.0 en la línea de versiones 6.x |
| PHP | 1.27.0 |
| Python | 4.16.0 |
| Ruby | 2.43.0 |

Para Java, utilice la misma versión de `dd-java-agent` y `dd-openfeature`. Si las evaluaciones pasan a través de un Datadog Agent, utilice la versión 7.84.0 o posterior del Agent para que conserve la identificación del SDK.

Estas versiones se aplican a la identificación del SDK en el gráfico de **Evaluations**. Consulte las páginas de configuración de [lado del cliente][2] y [lado del servidor][3] para conocer otros requisitos del SDK.

Si utiliza métricas de evaluación de OpenTelemetry (OTLP), puede graficarlas en un panel. Consulte [Configurar las métricas de evaluación de marcadores del lado del servidor][1].

### Errores y latencia {#errors-and-latency}

{{< img src="feature_flags/flag_graphs/errors_latency.png" alt="Gráficos de error y latencia" style="width:100%;" >}}

Los gráficos de tasa de error y latencia utilizan datos muestreados de Real User Monitoring (RUM) y solo están disponibles para evaluaciones de cliente. Los cambios en las tasas de muestreo o retención pueden causar variaciones en estos gráficos que no están relacionadas con el marcador.

## Exportar a un panel {#export-to-a-dashboard}

{{< img src="feature_flags/flag_graphs/dashboard_export.png" alt="Guarde un gráfico de latencia en un panel desde su menú de uso compartido" style="width:100%;" >}}

En un gráfico de **Errors** o **Latency**, abra el menú de uso compartido y seleccione **Save to dashboard**. Desde el panel, puede filtrar y agrupar los datos para obtener más información.

El gráfico de **Evaluations** no admite la exportación a un panel. Para graficar métricas de evaluación OTLP en un panel, siga [Configurar las métricas de evaluación de marcadores del lado del servidor][1].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/guide/server_flag_evaluation_metrics/
[2]: /es/feature_flags/client/
[3]: /es/feature_flags/server/