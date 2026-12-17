---
description: Cómo usar Governance Console Insights para monitorear la adopción, la
  higiene de la configuración y las oportunidades de optimización en toda su organización
  de Datadog.
further_reading:
- link: /account_management/governance_console/
  tag: Documentación
  text: Governance Console
- link: /account_management/governance_console/controls/
  tag: Documentación
  text: Controles de Governance Console
title: Insights
---
## Descripción general {#overview}

Los datos destacados de Governance Console son métricas sobre cómo su organización usa y configura Datadog. Use los datos destacados para monitorear la adopción, la higiene de la configuración y las oportunidades de optimización en toda su organización.

Los datos destacados aparecen en las páginas [Summary][1] y [Products][2] de Governance Console. Cada dato destacado muestra un valor actual, el cambio respecto al período anterior y un gráfico de tendencia. La mayoría de los datos destacados también incluyen un enlace a la página de Datadog subyacente.

{{< img src="account_management/governance_console/governance-console-notebooks-insight-cards.png" alt="Página Products de Governance Console para Notebooks, que muestra varias tarjetas de datos destacados." style="width:100%;" >}}

### Permisos requeridos {#required-permissions}

El permiso `governance_console_read` controla el acceso a los datos destacados. Los usuarios con `governance_console_read` asignado a su rol pueden ver todos los datos destacados en Governance Console.

## Tarjetas de datos destacados {#insight-cards}

Cada dato destacado se muestra como una tarjeta. Una tarjeta muestra:

- **Valor**: La medición actual del dato destacado, en la unidad que se muestra en la tarjeta.
- **Cambio**: El cambio porcentual respecto al período anterior. Consulte [Dirección de la tendencia](#trend-direction).
- **Rango de tiempo**: El período que cubre el valor, que se muestra como una etiqueta junto al nombre del dato destacado, como `1w` o `1mo`. Consulte [Rango de tiempo](#time-range).
- **Tendencia**: Un gráfico del valor durante el rango de tiempo.

Pase el cursor sobre una tarjeta para mostrar sus iconos de acción:

- **Expandir** (<i class="icon-resize-expand-wui"></i>): Abre una vista más amplia del dato destacado con su descripción, valor actual y un gráfico del valor a lo largo del tiempo. Cuando está disponible, un botón abre los datos subyacentes en Metrics Explorer, Audit Trail o Event Explorer.
- **Más información** (<i class="icon-info-fill"></i>): Muestra una descripción del dato destacado.
- **Abrir en una pestaña nueva** (<i class="icon-external-link"></i>): Abre la página de Datadog subyacente. No todos los datos destacados tienen un enlace.
- **Exportar** (<i class="icon-export"></i>): Copia el gráfico, lo guarda en un panel, lo agrega a un incidente o crea un monitor a partir de él, según el dato destacado.

{{< img src="account_management/governance_console/governance-console-individual-insight-card.png" alt="Tarjeta del dato destacado sobre autores activos de notebooks, que incluye íconos que aparecen al pasar el cursor." style="width:50%;" >}}

### Rango de tiempo {#time-range}

Para cambiar el rango de tiempo en la página Products, seleccione {{< ui >}}1 Week{{< /ui >}}, {{< ui >}}1 Month{{< /ui >}}, {{< ui >}}3 Months{{< /ui >}} o {{< ui >}}6 Months{{< /ui >}}. El valor predeterminado es {{< ui >}}1 Month{{< /ui >}}.

Los datos destacados basados en datos de uso o auditoría siempre abarcan los últimos 7 días, y el selector no los modifica. Estos son los datos destacados:

- APM: {{< ui >}}Hosts{{< /ui >}}, {{< ui >}}Indexed spans{{< /ui >}} y {{< ui >}}Ingested spans{{< /ui >}}
- Logs: {{< ui >}}Ingested logs{{< /ui >}} y {{< ui >}}Users using logs{{< /ui >}}
- Métricas: {{< ui >}}Custom metrics{{< /ui >}} y {{< ui >}}Users using metrics{{< /ui >}}
- Monitors: {{< ui >}}Monitors created{{< /ui >}}
- Security: {{< ui >}}Analyzed log events{{< /ui >}}, {{< ui >}}Security log volume{{< /ui >}} y {{< ui >}}Users using security{{< /ui >}}

## Dirección de la tendencia {#trend-direction}

Cada dato destacado tiene una dirección objetivo. Algunos datos destacados son mejores cuando el valor aumenta, como {{< ui >}}Active dashboards{{< /ui >}}. Otros son mejores cuando el valor disminuye, como {{< ui >}}Unqueried metrics{{< /ui >}} o {{< ui >}}Monitors with broken @-handles{{< /ui >}}.

El cambio porcentual en cada tarjeta está coloreado en relación con ese objetivo:

- **Verde**: El valor se movió en la dirección más favorable.
- **Rojo**: El valor se movió en la dirección menos favorable.
- **Gris**: El valor no cambió o el dato destacado no tiene una dirección preferida.

Por ejemplo, una caída en {{< ui >}}Unqueried metrics{{< /ui >}} se muestra en verde.

## Datos destacados y controles {#insights-and-controls}

Los datos destacados muestran una métrica. Los [Controls][3] automatizan la detección y la corrección de las condiciones que esas métricas ayudan a identificar. Por ejemplo, el dato destacado {{< ui >}}Unqueried metrics{{< /ui >}} cuenta las métricas personalizadas que no se han consultado en los últimos 30 días. Estas métricas tampoco se utilizan en ningún panel, monitor, SLO o notebook. Habilite el control {{< ui >}}Unqueried Metrics{{< /ui >}} para detectar estas métricas y eliminar automáticamente las etiquetas no utilizadas con Metrics without Limits™.

## Datos destacados disponibles {#available-insights}

Los datos destacados se agrupan por área de producto en la página [Products][2].

### Controles de acceso {#access-controls}

| Dato destacado | Descripción |
| :---- | :---- |
| Roles personalizados | Roles que su organización ha definido además de los roles integrados Admin, Standard y Read-Only. Los roles personalizados permiten delimitar los permisos de forma precisa. |
| Claves de API inactivas | Claves de API que no se han utilizado en los últimos 90 días. |
| Usuarios inactivos | Usuarios en su organización que no han iniciado sesión ni interactuado con Datadog en los últimos 30 días. |
| Cuentas de servicio | Cuentas de servicio utilizadas para el acceso programático no humano a Datadog. |
| Usuarios sin MFA | Usuarios en su organización que no tienen habilitada la autenticación multifactor (MFA). |

### APM {#apm}

| Dato destacado | Descripción |
| :---- | :---- |
| Hosts | Hosts que ejecutan un Datadog Agent con el rastreo de APM habilitado y que envían trazas de aplicación a Datadog. |
| Spans indexados | Spans indexados y retenidos más allá de la ventana de búsqueda en vivo de 15 minutos, según sus filtros de retención de trazas. |
| Spans ingeridos | Total de spans ingeridos por Datadog APM desde todos los servicios instrumentados antes de que se aplique cualquier filtro de retención. |
| Servicios instrumentados | Servicios que están instrumentados activamente con APM y que envían trazas a Datadog. |

### Dashboards {#dashboards}

| Dato destacado | Descripción |
| :---- | :---- |
| Autores activos de paneles | Usuarios que crearon o editaron paneles. |
| Dashboards activos | Dashboards que se vieron en los últimos 30 días. |
| Dashboards personalizados | Dashboards personalizados creados por usuarios, excluyendo los paneles de integración. |
| Reportes de panel enviados | Reportes de panel programados enviados por correo electrónico o Slack. |
| Vistas de panel | Dashboards vistos en toda su organización. |
| Dashboards vinculados desde monitores | Dashboards vinculados desde uno o más monitores, lo que proporciona contexto visual para las condiciones de alerta. |
| Dashboards con 3 o más widgets | Porcentaje de dashboards que contienen tres o más widgets. |
| Dashboards creados recientemente | Nuevos dashboards creados en su organización. |
| Total de dashboards | Dashboards que existen en su organización en todos los equipos y usuarios. |
| Dashboards sin uso | Dashboards marcados por el [control Unused Dashboards][3] porque no se han visto dentro del umbral de inactividad del control. |

### Infrastructure {#infrastructure}

| Hallazgo | Descripción |
| :---- | :---- |
| Containers | Contenedores detectados en toda su infraestructura, según los datos recopilados por el Datadog Agent que se ejecuta en entornos de contenedores como Kubernetes, ECS o Docker. |
| Servidores | Servidores que envían datos a Datadog, incluidas máquinas físicas, máquinas virtuales, instancias en la nube y servidores locales. Un servidor envía datos a través del Datadog Agent o mediante el envío de datos de telemetría a nivel de servidor. |
| Servidores con Agent | Servidores que tienen instalado el Datadog Agent y envían activamente datos de telemetría, como métricas, registros, trazas o eventos. |
| Servidores sin Agent | Servidores que envían datos a Datadog sin tener instalado el Datadog Agent, normalmente detectados mediante integraciones en la nube como AWS, Google Cloud o Azure. |
| Porcentaje de servidores con Agent | Porcentaje de todos los servidores detectados que tienen instalado el Datadog Agent. |
| Porcentaje de servidores con etiqueta "team" | Porcentaje de todos los servidores detectados con una etiqueta `team`. |
| Porcentaje de servidores sin etiqueta "env" | Porcentaje de todos los servidores detectados a los que les falta una etiqueta `env`. |

### Log Management {#log-management}

| Hallazgo | Descripción |
| :---- | :---- |
| Archivos | Ubicaciones de almacenamiento de bajo costo y a largo plazo que exportan registros después de la ingesta y le permiten rehidratarlos más tarde para investigaciones o auditorías. |
| Destinos personalizados | Destinos que transmiten registros desde Datadog a cualquier sistema externo en tiempo real. |
| Canalizaciones de registros deshabilitadas | Canalizaciones de procesamiento de registros que existen en su cuenta pero que ya no procesan ni transforman los registros entrantes. |
| Registros indexados | Registros que se almacenan, se hacen totalmente consultables y se conservan durante su período de retención de indexación. |
| Índices con cuota diaria | Índices de registros que tienen límites de volumen diarios aplicados para ayudar a controlar los costos y producir un uso predecible. |
| Índices con filtros de exclusión | Índices de registros que utilizan filtros de exclusión para evitar que ciertos registros ingeridos sean indexados. |
| Índices con retención de Flex Tier | Índices de registros que utilizan Flex Tier de Datadog, una opción de retención de menor costo que mantiene los registros consultables durante períodos más largos que la indexación estándar. |
| Índices con retención de Standard Tier | Índices de registros que utilizan Standard Tier de Datadog, donde los registros indexados se almacenan con rendimiento de búsqueda completo durante el período de retención predeterminado. |
| Índices sin cuota diaria | Índices de registros a los que no se les aplica un límite de volumen de indexación diario. |
| Índices sin filtros de exclusión | Índices de registros que no utilizan filtros de exclusión. Todos los registros que coinciden con la consulta de cada índice se indexan por completo. |
| Registros ingeridos | Registros recibidos por Datadog antes de que se aplique cualquier regla de indexación, filtro de exclusión, muestreo o archivado. |
| Canalizaciones de registros | Conjuntos de procesadores y reglas de enrutamiento que analizan, enriquecen, transforman o enrutan registros a medida que fluyen a través de la canalización de procesamiento de registros. |
| Monitores | Monitores que utilizan datos de registros como su fuente de datos. |
| Atributos estándar | Campos de registro estandarizados que Datadog reconoce y utiliza para normalizar registros y permitir búsquedas, filtrados y análisis consistentes. |
| Registros sin analizar | Registros que Datadog ha ingerido, pero no ha logrado analizar para convertirlos en atributos estructurados como estado, servicio, servidor o campos personalizados. |
| Usuarios que utilizan registros | Usuarios que interactuaron con funciones relacionadas con registros, como Log Explorer, Pipelines de registros o Monitores de registros. |

### Métricas {#metrics}

| Hallazgo | Descripción |
| :---- | :---- |
| Métricas personalizadas | Series temporales de métricas personalizadas distintas que su organización ingiere de todas las fuentes. Las métricas personalizadas son métricas que no están incluidas en una integración de Datadog. |
| Monitores de métricas | Monitores que utilizan datos de métricas como su fuente de datos. |
| Métricas no consultadas | Métricas personalizadas que no se han consultado en los últimos 30 días y que no se utilizan en ningún panel, monitor, SLO o cuaderno. |
| Usuarios que utilizan métricas | Usuarios que consultan activamente métricas en paneles, monitores, cuadernos o Metrics Explorer. |

### Monitores {#monitors}

| Hallazgo | Descripción |
| :---- | :---- |
| Periodos de inactividad activos | Periodos de inactividad que silencian temporalmente los monitores durante una ventana de mantenimiento programada o una pausa manual. |
| Monitores composite con componentes eliminados | Monitores composite cuyos monitores componentes subyacentes han sido eliminados. |
| Periodos de inactividad | Periodos de inactividad creados en su organización de Datadog, incluyendo tanto los periodos activos como los programados durante los cuales se silencian temporalmente los monitores seleccionados. |
| Monitores de alerta a largo plazo | Monitores que han estado en estado de alerta durante más de 7 días. |
| Monitores silenciados a largo plazo | Monitores que han estado silenciados durante más de 60 días. |
| Alertas de monitores | Alertas activadas por todos los monitores. |
| Monitores | Monitores que existen en su organización de Datadog, en todos los tipos de monitores, independientemente del estado, la configuración o el uso. |
| Monitores creados | Nuevos monitores creados en su organización de Datadog. |
| Monitores sin retraso de evaluación | Monitores que no tienen configurado un retraso de evaluación, lo cual puede producir alertas ruidosas debido a datos fuera de orden o que llegan tarde. |
| Monitores sin destinatarios | Monitores que no tienen configurado ningún destinatario de notificaciones. |
| Monitores con @-handles rotos | Monitores que contienen `@`-menciones que ya no se resuelven, porque el usuario, equipo o integración referenciado ya no existe. |
| Monitores silenciados | Monitores en estado silenciado. |
| Monitores ruidosos | Monitores que generan un volumen inusualmente alto de alertas, a menudo debido a umbrales demasiado sensibles, fluctuaciones de datos o configuraciones incorrectas. |
| Periodos de inactividad recurrentes | Periodos de inactividad programados para repetirse automáticamente de forma regular. |
| Monitores activados | Monitores que han entrado en un estado activado (alerta o advertencia) dentro del periodo de medición. |

### Notebooks {#notebooks}

| Información | Descripción |
| :---- | :---- |
| Autores activos de notebooks | Usuarios que crearon o editaron notebooks. |
| Notebooks de documentación | Notebooks creados con fines de documentación, como análisis escritos, pasos de solución de problemas o contenido explicativo. |
| Notebooks de investigación | Notebooks creados para flujos de trabajo de investigación, como el análisis de incidentes, la exploración de datos, la depuración de problemas o la realización de análisis de causa raíz. |
| Notebooks | Notebooks que existen en su organización en todos los casos de uso. |
| Notebooks creados | Nuevos notebooks creados en su organización. |
| Notebooks de postmortem | Notebooks creados para postmortems de incidentes, donde los equipos documentan lo sucedido, analizan las causas raíz y registran las acciones de seguimiento. |
| Notebooks de informes | Notebooks creados para elaborar informes, como resúmenes, análisis o actualizaciones compartidas periódicamente. |
| Notebooks de runbook | Notebooks creados para servir como runbooks, con guías paso a paso o procedimientos operativos. |

### Security {#security}

| Información | Descripción |
| :---- | :---- |
| Eventos de registro analizados | Eventos de registro analizados por las reglas de detección de Cloud SIEM. |
| Contactos de seguridad | Usuarios de su organización que reciben notificaciones de Datadog relacionadas con la seguridad. |
| Volumen de registros de seguridad | Total de bytes de datos de registro analizados por las reglas de detección de Cloud SIEM. |
| Usuarios que utilizan funciones de seguridad | Usuarios que interactúan con las funciones de Cloud Security Platform, como reglas de seguridad, señales o supresiones. |

### Resumen de uso de la organización {#org-usage-summary}

Estos indicadores solo se pueden consultar en la página [Summary][1].

| Información | Descripción |
| :---- | :---- |
| Usuarios activos | Usuarios que han iniciado sesión o interactuado con Datadog. |
| Teams | Teams creados en Datadog para organizar usuarios, asignar responsables y administrar recursos como paneles, monitores y servicios. |
| Tiempo invertido | Tiempo total que los usuarios dedicaron cada semana a interactuar con Datadog. |
| Usuarios creados | Nuevas cuentas de usuario agregadas a su organización de Datadog. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/governance/summary
[2]: https://app.datadoghq.com/governance/products
[3]: /es/account_management/governance_console/controls/