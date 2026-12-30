---
description: Utilice reglas de telemetría para controlar las etiquetas, la indexación
  y otras características de sus métricas, registros, spans, eventos y datos de RUM.
further_reading:
- link: /api/latest/tag-rules/
  tag: Documentación
  text: Tag Visibility and Enforcement Rules API
- link: /account_management/governance_console/
  tag: Documentación
  text: Governance Console
- link: /account_management/governance_console/controls
  tag: Documentación
  text: Controles de Governance Console
- link: /metrics/guide/tag-indexing-rules/
  tag: Documentación
  text: Tag Indexing Rules
title: Reglas de telemetría
---
{{< site-region region="gov" >}}
<div class="alert alert-warning">Las reglas de telemetría no son compatibles con su <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Descripción general {#overview}

Utilice reglas de telemetría en Governance Console para controlar las etiquetas, la indexación y el volumen de métricas, registros, spans, eventos y datos de RUM. Las reglas de telemetría ayudan a estandarizar el etiquetado, gestionar el volumen ingerido e indexado y reducir los costos de la telemetría no utilizada o redundante.

## Requisitos previos {#prerequisites}

Necesita el permiso `telemetry_rules_read` para ver las reglas de telemetría. Para crear, editar o eliminar reglas, necesita el permiso `telemetry_rules_create`. Para habilitar el filtrado en una regla, o para editar o eliminar una regla con el filtrado habilitado, también necesita el permiso `telemetry_rules_activate`.

## Tipos de reglas de telemetría {#telemetry-rule-types}

| Tipo de regla | Tipo(s) de telemetría | Aplicado en | Descripción |
|---|---|---|---|
| [Tag Visibility](#tag-visibility-rules) | Métricas, registros, spans, eventos, RUM | Ingest | Determina si las etiquetas y los valores de telemetría cumplen con las normas. |
| [Tag Enforcement](#tag-enforcement-rules) | Métricas, registros, spans, eventos | Ingest | Una opción de una regla de visibilidad de etiquetas que descarta durante la ingesta la telemetría que no cumple con las normas. |
| [Tag Indexing][1] | Métricas | Ingest | Determina qué etiquetas de métricas personalizadas deben indexarse para una métrica determinada. |

## Reglas de visibilidad de etiquetas {#tag-visibility-rules}

Etiquetas como `team`, `service` y `env` conectan la telemetría con las personas y los sistemas que la poseen. Datadog utiliza estas etiquetas para atribuir el uso y los costos, enrutar notificaciones y delimitar consultas y accesos. La telemetría sin etiquetas coherentes es difícil de atribuir a un propietario o de imputar su costo a un equipo.

Las reglas de visibilidad de etiquetas miden qué proporción de su telemetría cumple con su estándar de etiquetado y muestran qué servicios no lo hacen. Las reglas de visibilidad no cambian ni descartan telemetría, por lo que puede utilizarlas para encontrar y corregir brechas de etiquetado antes de aplicar un estándar.

### Crear una regla de visibilidad de etiquetas {#create-a-tag-visibility-rule}

1. Vaya a [Governance Console > Telemetry][2] y haga clic en **+ Create New Rule**.
2. Seleccione el tipo de señal (**Metrics**, **APM**, **Logs**, **Events** o **RUM**) y el tipo de regla **Tag Visibility and Enforcement**.
3. Seleccione el contexto. Elija **All [Spans/Metrics/Logs/Events/RUM]** para aplicar la regla a toda la telemetría del tipo seleccionado. Elija **Selected [Spans/Metrics/Logs/Events/RUM]** para limitar la regla a un subconjunto y luego ingrese una consulta de etiqueta, por ejemplo, `service:web-store` o `env:prod AND team:payments`. La misma sintaxis de consulta utilizada en los monitores y dashboards se aplica aquí.
4. Defina la clave de etiqueta. Ingrese la clave de etiqueta que desea requerir, por ejemplo, `env` o `team`. Seleccione **La clave de etiqueta debe estar presente** para marcar la telemetría a la que le falta la clave como no conforme.

   <div class="alert alert-info">Si no se selecciona <strong>La clave de etiqueta debe estar presente</strong>, una regla solo evalúa la telemetría que ya tiene la clave de etiqueta especificada. La telemetría sin la clave no se evalúa y cuenta como conforme.</div>
5. Especifique los valores de etiqueta. Seleccione **Valores de etiqueta permitidos** para definir una lista de permitidos, o **Valores de etiqueta no permitidos** para definir una lista de bloqueados. Ingrese los valores como una lista separada por comas. Puede usar comodines, por ejemplo, `us*` coincide con `us-east-1` y `us-west-2`. Para requerir la clave de etiqueta con cualquier valor, seleccione **Tag key must be present**, seleccione **Allowed tag values** e ingrese `*`.
6. Nombre su regla. Ingrese un nombre que describa lo que requiere la regla, por ejemplo, *Require team tag on all resources*.

   <div class="alert alert-info">No puede activar <strong>Filtrar datos en la ingesta</strong> hasta después de crear la regla.</div>
7. Haga clic en **Crear regla**.

{{< img src="account_management/governance_console/telemetry_rules/creating_telemetry_rule.mp4" alt="Creación de una regla de visibilidad de etiquetas en Governance Console" video="true" style="width:100%;" >}}

### Revise el cumplimiento de la regla de visibilidad de etiquetas {#review-tag-visibility-rule-compliance}

Después de crear una regla de visibilidad de etiquetas, Datadog comienza a realizar un seguimiento del cumplimiento en toda la telemetría coincidente. Abra una regla para ver:

- **Compliance score**: El porcentaje de registros, spans, eventos, eventos de RUM o puntos de métricas comprendidos en el contexto que cumplen con la regla durante el periodo de tiempo seleccionado. Un puntaje del 100% significa que toda la telemetría coincidente es conforme. Un gráfico muestra cómo ha evolucionado el puntaje. El gráfico no está disponible para métricas, y el historial de métricas está limitado a las últimas 8 horas.
- **Non-compliant telemetry**: Una tabla de telemetría que infringe la regla, con detalles como el servicio y el recurso. Haga clic en una fila para obtener más detalles. Cuando dispone de esos datos, Datadog también muestra los principales servicios y valores de etiqueta no conformes.

### Corregir telemetría no conforme {#fix-non-compliant-telemetry}

Después de identificar la telemetría no conforme, puede agregar las etiquetas faltantes en Datadog o pedir a los equipos responsables que corrijan el etiquetado en la fuente.

- **Agregue etiquetas con enriquecimiento de etiquetas**: utilice [reglas de enriquecimiento de etiquetas][3] para agregar etiquetas como `team` sin cambios de código ni volver a implementar la aplicación. El enriquecimiento puede tomar valores de los metadatos del servicio en Catalog, otra etiqueta o un valor fijo. Las etiquetas agregadas mediante enriquecimiento cuentan para el cumplimiento.
- **Notificar a los propietarios**: Para notificar a los equipos que envían métricas, registros o spans no conformes, abra la regla y haga clic en **Add Notifications**. Luego, active **Notify Service Owners**. Datadog notifica al primer propietario que encuentra, en este orden:
  1. El equipo en la etiqueta `team`.
  2. El propietario del servicio en Catalog.
  3. El creador de la clave de API que envió la telemetría.

  Para configurar los destinos de notificación, haga clic en **Manage notification settings**, lo cual abre el control **Tag Rule Violations** en [Governance Console Controls][4]. Para obtener más información, consulte [Using controls][5].

## Reglas de aplicación de etiquetas {#tag-enforcement-rules}

La aplicación de etiquetas es una función opcional de las reglas de visibilidad de etiquetas. Cuando la aplicación de la regla está activada, Datadog descarta durante la ingesta la telemetría que no cumple con ella. Solo la telemetría con las etiquetas requeridas está disponible en Datadog, lo que mantiene la telemetría atribuida a un propietario desde el principio. Datadog factura la telemetría filtrada como ingerida pero no la indexa, lo que reduce los costos de indexación.

El filtrado se ejecuta después del enriquecimiento de etiquetas y las canalizaciones de procesamiento, y antes de Live Tail, la generación de métricas, la indexación y el archivado.

### Habilitar el filtrado {#enable-filtering}

<div class="alert alert-warning">Un filtrado mal configurado puede causar la pérdida permanente de datos. No puede recuperar la telemetría filtrada. Después de crear una regla de visibilidad de etiquetas, debe esperar 5 minutos antes de poder habilitar el filtrado.</div>

Para habilitar el filtrado:

1. Abra la regla de visibilidad de etiquetas.
2. Revise la descripción de la regla, la puntuación de cumplimiento y la telemetría no conforme.
3. En **Rule action**, active **Filter data at ingest**.
4. Ingrese el texto de confirmación y envíelo.

La regla comienza inmediatamente a filtrar la telemetría no conforme durante la ingesta. Para ver el volumen de telemetría filtrada a lo largo del tiempo, abra la regla y vea el gráfico.

{{< img src="account_management/governance_console/telemetry_rules/enforcing_telemetry_rule.mp4" alt="Aplicación de una regla de visibilidad de etiquetas y visualización de telemetría filtrada" video="true" style="width:100%;" >}}

### Mostrar a los equipos lo que se filtró {#show-teams-what-was-filtered}

Datadog conserva muestras y métricas de la telemetría filtrada para que los equipos puedan ver qué se filtró, qué regla lo filtró y quién lo envió.

**Muestras**: Datadog registra muestras de telemetría filtrada en [Audit Trail][6]. Para verlas, abra la regla y desplácese por la tabla **Non-compliant telemetry**, o haga clic en **View in Audit Trail**.

**Métricas**: Datadog expone las siguientes métricas, que puede utilizar en paneles y monitors para mantener informados a los equipos. Todas las métricas están etiquetadas con `policy_id`, el ID de la regla que filtró la telemetría.

{{< tabs >}}
{{% tab "Registros, spans y eventos" %}}

Reemplace `<TYPE>` por `logs`, `spans` o `feed` (eventos).

- `datadog.tag_policy.<TYPE>.blocked.count`: Número de registros, spans o eventos filtrados.
- `datadog.tag_policy.<TYPE>.blocked.owners`: Propietarios de los registros, spans o eventos filtrados. Envía un punto por propietario cuando se detecta al propietario por primera vez, etiquetado con `owner_type` (`team`, `service`, `api_key` o `unattributed`) y `owner`.

{{% /tab %}}
{{% tab "Métricas" %}}

- `datadog.tag_policy.metrics.blocked.volume.by_metric.points`: Número de puntos de métricas filtrados, etiquetados con `metric_name` y con el `team` o `service` del propietario.
- `datadog.tag_policy.metrics.blocked.volume.by_metric.distributions`: Número de puntos de métricas de distribución filtrados, con las mismas etiquetas.

Para obtener el total filtrado por una regla, sume los valores de `metric_name`. Sumar los valores de `team` puede contar los mismos puntos más de una vez, porque una serie puede pertenecer a más de un equipo.

{{% /tab %}}
{{< /tabs >}}

## Limitaciones {#limitations}

- Puede crear hasta 100 reglas de visibilidad de etiquetas para cada tipo de telemetría.
- Una regla de visibilidad de etiquetas puede especificar hasta 30 valores de etiqueta.

Si su estrategia de etiquetado requiere más reglas o valores de etiqueta, comuníquese con su equipo de cuenta de Datadog para solicitar un límite mayor.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/metrics/guide/tag-indexing-rules/
[2]: https://app.datadoghq.com/governance/telemetry
[3]: /es/tracing/services/tag_enrichment/
[4]: https://app.datadoghq.com/governance/controls
[5]: /es/account_management/governance_console/controls/#using-controls
[6]: /es/account_management/audit_trail/