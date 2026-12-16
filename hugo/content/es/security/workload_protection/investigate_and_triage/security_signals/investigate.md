---
description: Utilice el panel lateral de señales para reconstruir la historia del
  ataque, evaluar el impacto y leer los datos sin procesar de la señal.
disable_toc: false
title: Investigue las señales de seguridad
---
Cuando selecciona una señal de Workload Protection en el [Signals Explorer][1], el panel lateral proporciona herramientas de investigación para reconstruir la historia del ataque, comprender el impacto y acceder a los datos sin procesar de la señal.

## Qué sucedió {#what-happened}

La sección {{< ui >}}What Happened{{< /ui >}} le ofrece un resumen de la señal actual:

- {{< ui >}}Attack chain{{< /ui >}}: Una descripción legible por humanos de la actividad detectada y cómo encaja en la historia de amenazas más amplia.
- {{< ui >}}Where{{< /ui >}}: El contexto de la infraestructura donde ocurrió la señal, incluyendo el proveedor de nube, la cuenta, la región, el servidor, el clúster de Kubernetes, el espacio de nombres, el pod, el contenedor y la imagen.
- {{< ui >}}Detection rule{{< /ui >}}: La regla de detección de backend que generó la señal, incluyendo su nombre, gravedad y expresión de regla.
- {{< ui >}}Agent rule{{< /ui >}}: La regla del Agent que coincidió con la actividad de tiempo de ejecución subyacente, incluyendo el nombre de la regla, el nombre del evento y las políticas de implementación.

## Gráfico de investigación {#investigation-graph}

La pestaña {{< ui >}}Investigation{{< /ui >}} muestra un gráfico interactivo que mapea los procesos, recursos y eventos de tiempo de ejecución involucrados en la señal. El gráfico de investigación le ayuda a ver cómo se desarrolló un ataque paso a paso.

{{< img src="security/workload_protection/investigate_and_triage/security_signals/signal_investigation_graph.png" alt="Gráfico de investigación que muestra una cadena de ataque desde el atacante hasta el contenedor comprometido, con procesos correlacionados y acciones sospechosas" width="100%">}}

Desde el gráfico, puede consultar otras fuentes de telemetría, como Code Security o Infrastructure Monitoring, para validar vulnerabilidades de código u obtener más información sobre el recurso específico.

### Eventos correlacionados {#correlated-events}

Utilice {{< ui >}}Correlated events{{< /ui >}} en el gráfico de investigación para expandir la vista más allá de la señal inicial. Utiliza [variables][2] para agrupar la actividad de tiempo de ejecución que pertenece al mismo linaje de procesos o cadena de explotación.

Cada evento detectado por Workload Protection está etiquetado con una clave de correlación que lo asocia con otros eventos en la misma cadena de ejecución. Esta agrupación le ayuda a centrarse en el intento de compromiso más amplio en lugar de responder a alertas aisladas.

Workload Protection admite capas integradas de Execution Context para escenarios comunes de tiempo de ejecución, que incluyen:

- **Contexto de cgroup genérico**: Contexto de respaldo para eventos no relacionados.
- **Contexto de auid genérico**: Agrupa eventos por sesión de usuario.
- **Contexto de servicio**: Aísla la actividad de tiempo de ejecución dentro de los límites del servicio.
- **Contexto de shell interactivo**: Correlaciona comandos de la misma sesión de shell.
- **Contexto de sesión de usuario de Kubernetes**: Rastrea las acciones del usuario de Kubernetes con una correlación detallada.
- **IOC de malware**: Agrupa eventos que coinciden con el mismo indicador de malware de [inteligencia de amenazas][5], como un hash de archivo o un dominio.

### Radio de impacto {#blast-radius}

Use {{< ui >}}Blast radius{{< /ui >}} en el gráfico de investigación para evaluar el impacto potencial de la amenaza detectada. La vista de radio de impacto resalta los recursos, servicios y dependencias que podrían verse afectados si el ataque se extiende más allá del punto de detección inicial.

Esto le ayuda a priorizar los esfuerzos de respuesta y a comprender qué cargas de trabajo, servidores o contenedores adyacentes requieren monitoreo o fortalecimiento adicional.

### Línea de tiempo de Eventos {#events-timeline}

La {{< ui >}}Events timeline{{< /ui >}} presenta una narrativa cronológica de cada evento dentro de una historia de amenaza correlacionada. Combina eventos correlacionados, estados de triaje, respuestas y acciones recomendadas en una sola vista. Úsela para volver a rastrear los movimientos de un atacante desde la explotación inicial hasta las acciones posteriores sin cambiar entre vistas.

Cada evento en la línea de tiempo incluye detalles contextuales y enlaces a métricas, registros y trazas correlacionados.

## Contexto {#context}

La pestaña {{< ui >}}Context{{< /ui >}} resume los atributos clave del servidor donde se activó la señal y enlaza a métricas, procesos y otra información relacionada para ayudarle a evaluar el recurso afectado.

## Signal JSON {#signal-json}

La pestaña {{< ui >}}Signal JSON{{< /ui >}} muestra el contenido sin procesar de la señal. Signal JSON es la estructura de datos subyacente que alimenta Signals Explorer, los paneles y las consultas programáticas.

Use Signal JSON cuando necesite:

- Escriba consultas complejas para agrupar, contar o correlacionar señales en el [Signals Explorer][1] o en los [paneles][3].
- Cree automatizaciones o integraciones que consuman datos de señales a través de la [Datadog API][4].
- Comparta la carga útil completa de la señal con colegas o herramientas externas durante una investigación.

<div class="alert alert-info">Signal JSON es más útil para usuarios avanzados que desean consultar señales mediante programación. Para la mayoría de las investigaciones, el gráfico de investigación, la línea de tiempo y las pestañas de contexto proporcionan la información que necesita.</div>

## Aumento de gravedad a partir de señales correlacionadas {#severity-escalation-from-correlated-signals}

Datadog correlaciona automáticamente las señales de Workload Protection con señales de otros productos de Datadog Security, como App and API Protection y Cloud SIEM. No se requiere configuración. Esto difiere de los [eventos correlacionados](#correlated-events), que agrupan eventos de tiempo de ejecución de la misma cadena de ejecución dentro de una sola señal. Las señales se pueden correlacionar mediante:

- **Causalidad**: La actividad en una señal causa directamente la actividad en otra. Por ejemplo, una solicitud HTTP detectada por App and API Protection genera un nuevo proceso en la carga de trabajo.
- **Identidad**: Las señales involucran la misma identidad. Por ejemplo, una carga de trabajo accede a una identidad en la nube que luego se utiliza en la actividad detectada por Cloud SIEM.
- **Contexto de ejecución compartido en tiempo de ejecución**: Las señales provienen del mismo [contexto de ejecución](#correlated-events) en tiempo de ejecución, como la misma `kubectl` sesión.

Cuando una señal correlacionada es evidencia del mismo ataque, Datadog aumenta la gravedad de la señal de Workload Protection. Las señales correlacionadas que no son evidencia del mismo ataque permanecen visibles para la investigación, pero no cambian la gravedad de la señal de Workload Protection.

Para verificar si se ajustó la gravedad de una señal, busque una flecha junto a su gravedad en el [Signals Explorer][1]. Pase el cursor sobre la flecha para ver el motivo del ajuste, como una señal correlacionada o una regla de [Dynamic Severity][6]. En el panel lateral de la señal, el aumento de gravedad aparece como una entrada separada en la [línea de tiempo de eventos](#events-timeline).

Para ajustar la gravedad de la señal según la criticidad del activo afectado, consulte [Dynamic Severity][6].

[1]: https://app.datadoghq.com/security/workload-protection/signals
[2]: /es/security/workload_protection/detect_and_monitor/agent_rules/variables_and_actions
[3]: /es/dashboards/
[4]: /es/api/latest/security-monitoring/
[5]: /es/security/workload_protection/detect_and_monitor/threat_intelligence
[6]: /es/security/cloud_siem/detect_and_monitor/dynamic_severity/