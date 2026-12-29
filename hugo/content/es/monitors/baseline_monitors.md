---
description: Aprenda cómo Datadog crea, ajusta y elimina monitores de APM para los
  puntos de entrada de sus servicios.
further_reading:
- link: /monitors/types/apm/
  tag: Documentación
  text: Monitor de APM
- link: /monitors/draft/
  tag: Documentación
  text: Borradores de seguimiento
- link: /monitors/notify/notification_rules/
  tag: Documentación
  text: Reglas de notificación de monitores
- link: /monitors/guide/baseline-monitors-and-bits-detection/
  tag: Guía
  text: Compare Baseline Monitors y Bits Detection
title: Baseline Monitors
---
{{< callout url="https://www.datadoghq.com/product-preview/baseline-monitors/" header="false" >}}
  La función Baseline Monitors está en versión preliminar. Si le interesa esta función, complete el formulario para solicitar acceso.
{{< /callout >}}

## Descripción general {#overview}

Con Baseline Monitors, cada servicio de APM en el contexto obtiene un conjunto estándar de monitores. Datadog crea los monitores, establece sus umbrales a partir del comportamiento de producción de cada servicio y los mantiene actualizados a medida que los servicios cambian.

Para cada punto de entrada de un servicio, Datadog crea tres monitores de APM:

| Monitor | Señal | Emite una alerta cuando |
|---|---|---|
| Tasa de error alta | Errores | La tasa de error del punto de entrada supera el umbral. |
| Latencia alta | Latencia | La latencia del punto de entrada supera el umbral. |
| Tráfico bajo | Solicitudes | La tasa de solicitudes del punto de entrada cae por debajo del umbral. |

Un punto de entrada es una operación de servidor o consumidor (`span.kind:server` o `span.kind:consumer`) donde las solicitudes ingresan al servicio desde fuera de este. Datadog omite las comprobaciones de estado y los puntos de entrada que reciben menos de 700 solicitudes en 7 días.

Datadog no cambia ni elimina los monitores que su equipo crea. Datadog omite una señal cuando uno de sus monitores ya la cubre para el mismo servicio, punto de entrada y entorno.

## Configurar Baseline Monitors {#set-up-baseline-monitors}

Cualquier persona con Monitors Read (`monitors_read`) puede ver la configuración de Baseline Monitors. Para cambiar la configuración, necesita Monitors Write (`monitors_write`) o Monitor Configuration Policy Write (`monitor_config_policy_write`).

### Habilitar Baseline Monitors {#enable-baseline-monitors}

1. Vaya a [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Automation & Agents{{< /ui >}}][1].
1. Haga clic en el interruptor {{< ui >}}Enable Baseline Monitors{{< /ui >}}.
1. En {{< ui >}}Coverage{{< /ui >}}, elija dónde Datadog crea Baseline Monitors:
   - {{< ui >}}Entire organization{{< /ui >}}: Cada servicio de APM, incluidos los nuevos.
   - {{< ui >}}Specific teams and services{{< /ui >}}: Solo los equipos y servicios que usted agregue. Un equipo cubre cada servicio que el equipo posee en su definición de servicio.
1. En {{< ui >}}Environments{{< /ui >}}, confirme que al menos un entorno esté seleccionado. Consulte [Elegir entornos](#choose-environments).

Datadog crea los primeros monitores en aproximadamente una hora.

### Elegir entornos {#choose-environments}

Datadog crea Baseline Monitors solo en los entornos que usted seleccione. Cada entorno donde un servicio reporta datos obtiene su propio conjunto de monitores.

<div class="alert alert-warning">Datadog no crea ningún Baseline Monitor hasta que usted seleccione al menos un entorno.</div>

Cuando habilita Baseline Monitors por primera vez, Datadog selecciona `prod`, `production` y `prd`, pero solo los entornos que reportan sus servicios. Si sus servicios no reportan ninguno de ellos, agregue un entorno usted mismo. Puede agregar o eliminar entornos en cualquier momento. Eliminar un entorno elimina sus Baseline Monitors. Consulte [Eliminar Baseline Monitors](#delete-baseline-monitors).

## Cómo gestiona Datadog Baseline Monitors {#how-datadog-manages-baseline-monitors}

Datadog verifica cada organización habilitada cada hora. En cada verificación, Datadog crea los monitores que faltan, ajusta los monitores existentes y elimina los monitores que ya no son necesarios.

### Creación de monitores {#monitor-creation}

Datadog crea un monitor para un punto de entrada solo cuando se cumplen todas estas condiciones:

- El servicio está dentro del contexto.
- El servicio reporta datos en uno de los [entornos que seleccionó](#choose-environments).
- El punto de entrada recibió al menos 700 solicitudes (alrededor de 100 al día) en los últimos 7 días.
- Ninguno de sus monitores cubre ya la misma señal para el punto de entrada.

Cada monitor se limita al contexto del servicio, el punto de entrada y el entorno. Su mensaje describe lo que está sucediendo y enlaza a la telemetría relacionada para el servicio.

### Ajuste de monitores {#monitor-tuning}

Datadog verifica el umbral de cada Baseline Monitor, tanto en borrador como publicado, aproximadamente cada 7 días. Datadog cambia el umbral solo cuando se cumplen todas estas condiciones:

- El nuevo umbral recomendado difiere del umbral actual en un 20% o más.
- Datadog tiene una alta confianza en la nueva recomendación.
- Datadog no cambió el umbral de ese monitor en los últimos 7 días.
- El nuevo umbral pasa la misma [verificación de ruido](#noise-protection) que Datadog realiza antes de crear un monitor.

Si edita el umbral de alerta de un Baseline Monitor, Datadog deja de ajustar ese monitor.

### Políticas de etiquetas {#tag-policies}

Si su organización utiliza [políticas de etiquetas de monitor][2], los Baseline Monitors obtienen las etiquetas requeridas de la [definición de servicio][3] de cada servicio. Establezca cada etiqueta requerida en un valor permitido en la lista `metadata.tags` de la definición. Por ejemplo, si su política de etiquetas requiere la etiqueta `cost-center`, la siguiente definición agrega `cost-center:retail` a cada Baseline Monitor del servicio `shopping-cart`:

{{< code-block lang="yaml" filename="entity.datadog.yaml" >}}
apiVersion: v3
kind: service
metadata:
  name: shopping-cart
  owner: shopping-team
  tags:
    - cost-center:retail
{{< /code-block >}}

Las definiciones de servicio que utilizan el esquema v2.2 o anterior no tienen una sección `metadata`. En esas definiciones, agregue las etiquetas a la lista `tags` de nivel superior. Para ver el esquema completo, consulte [Modelo de entidad][3].

Datadog crea el monitor sin la etiqueta requerida cuando la definición del servicio:

- No establece la etiqueta.
- Establece más de un valor para la etiqueta.
- Establece un valor que la política de etiquetas no permite.

Después de que Datadog crea un monitor, mantiene la etiqueta al día, incluso en los borradores:

- Si el monitor no tiene la etiqueta requerida, Datadog la agrega, incluida una etiqueta que un usuario eliminó.
- Si la definición del servicio cambia el valor, Datadog actualiza la etiqueta en el monitor.
- Si un usuario establece un valor diferente en el monitor, Datadog mantiene el valor del usuario.

### Baseline Monitors deshabilitados {#disabled-baseline-monitors}

Cuando deshabilita los Baseline Monitors, Datadog deja de administrar los monitores, pero no los elimina. Datadog deja de crear, ajustar y eliminar Baseline Monitors, y deja de mover los monitores ruidosos a borrador. Los monitores existentes siguen evaluando y los monitores publicados siguen enviando notificaciones.

Cuando vuelve a habilitar Baseline Monitors, Datadog reanuda la administración de los monitores en su siguiente ejecución.

Para eliminar los monitores, elimínelos antes de deshabilitar Baseline Monitors. Consulte [Eliminar Baseline Monitors](#delete-baseline-monitors).

## Eliminar Baseline Monitors {#delete-baseline-monitors}

Usted no puede eliminar un Baseline Monitor por su cuenta. Datadog elimina los Baseline Monitors cuando salen del contexto o dejan de coincidir con su servicio. Datadog nunca elimina los monitores que su equipo crea.

### Reducir el contexto {#reduce-the-scope}

Para que Datadog elimine los Baseline Monitors, mantenga Baseline Monitors habilitado y reduzca el contexto. Datadog elimina los monitores que salen del contexto en su siguiente ejecución, en aproximadamente una hora.

| Para eliminar los monitores de | Haga esto |
|---|---|
| Un entorno específico | Elimine el entorno. |
| Todos los entornos | Elimine todos los entornos. Después de que Datadog elimine los monitores, puede deshabilitar Baseline Monitors. |
| Un equipo o servicio | Con {{< ui >}}Specific teams and services{{< /ui >}} seleccionado, elimine el equipo o servicio. Los servicios que otro equipo o servicio en la lista todavía cubre mantienen sus monitores. |
| Todos los equipos y servicios que no incluya | Cambie de {{< ui >}}Entire organization{{< /ui >}} a {{< ui >}}Specific teams and services{{< /ui >}}. |

### Eliminación automática {#automatic-deletion}

Datadog también elimina un Baseline Monitor cuando:

- El punto de entrada deja de recibir tráfico.
- El monitor permanece en el estado **No Data** durante más de 7 días.
- El monitor ya no coincide con su servicio, punto de entrada o entorno. Por ejemplo, un usuario elimina la etiqueta `service` o `env` del contexto de la consulta.

## Notifications {#notifications}

### Monitores en borrador y publicados {#draft-and-published-monitors}

Un Baseline Monitor está **en borrador** o **publicado**. Tanto los monitores en borrador como los publicados evalúan sus consultas y muestran su estado, pero solo los monitores publicados envían notificaciones.

De forma predeterminada, Datadog crea cada Baseline Monitor como borrador. Revise los monitores y publíquelos cuando desee que envíen notificaciones.

### Protección contra ruido {#noise-protection}

Antes de crear un monitor, Datadog lo reproduce con los datos de los últimos 7 días. Datadog crea el monitor como borrador si, en ese período, el monitor hubiera:

- Cambiado al estado de alerta más de 3 veces.
- Estado en alerta durante más del 10% del tiempo.
- Estado en alerta al final del período.

Datadog también verifica los Baseline Monitors publicados a lo largo del tiempo. Si un monitor publicado se vuelve demasiado ruidoso, Datadog primero intenta con un nuevo umbral. Si el nuevo umbral no soluciona el ruido, Datadog mueve el monitor a borrador, por lo que deja de enviar notificaciones. El monitor y su historial permanecen disponibles para su revisión. Datadog nunca mueve un monitor a borrador si usted lo publicó, editó o silenció.

### Enrutamiento de alertas {#alert-routing}

Cada Baseline Monitor tiene la etiqueta `managed_monitor:true`. Cuando habilita los Baseline Monitors, Datadog crea una [regla de notificación de monitor][5] que coincide con esta etiqueta. La regla envía cada alerta a los canales de notificación del equipo del monitor.

Para recibir alertas de Baseline Monitor:

1. Asigne un equipo propietario a cada servicio en su [definición de servicio][3].
1. Configure los canales de notificación para cada equipo en [Teams][6].

Si el equipo de un monitor no tiene canales de notificación, la alerta no se envía a nadie.

Para detener todas las notificaciones de Baseline Monitor para su organización, deshabilite la regla de notificación de Baseline. Si elimina la regla, Datadog la crea de nuevo.

## Buscar Baseline Monitors {#find-baseline-monitors}

- En la pestaña [{{< ui >}}Automation & Agents{{< /ui >}}][1], cada equipo, servicio y entorno muestra el número de monitores de tasa de error, latencia y tráfico. Haga clic en un conteo para abrir esos monitores.
- En la página [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}List{{< /ui >}}][7], busque `tag:"managed_monitor:true"`.

**Nota**: El valor {{< ui >}}Auto-managed{{< /ui >}} de la faceta {{< ui >}}Automatically managed{{< /ui >}} incluye Baseline Monitors, monitores de Bits Detection y otros monitores que Datadog administra. Para ver solo los Baseline Monitors, utilice la búsqueda por etiqueta.

## Editar Baseline Monitors {#edit-baseline-monitors}

Datadog gestiona la configuración de consulta y evaluación de Baseline Monitors, por lo que el formulario de edición bloquea esos campos. Puede cambiar estos campos:

- Nombre, mensaje, etiquetas y prioridad
- Estado de borrador o publicado
- Umbrales de alerta y advertencia
- Contexto de la consulta (etiquetas de filtro) y etiquetas de agrupación de la consulta

Si intenta cambiar un campo bloqueado, Datadog rechaza la actualización.

Algunas ediciones cambian la forma en que Datadog gestiona el monitor:

- **Cualquier edición**: Datadog ya no cambia el monitor a borrador. Publicar un borrador o cambiar un monitor a borrador no cuenta como una edición.
- **Umbral de alerta**: Datadog deja de ajustar el monitor.
- **Contexto de la consulta**: Puede agregar etiquetas. Si elimina la etiqueta `service` o `env`, Datadog elimina el monitor y crea uno nuevo.

Para silenciar un Baseline Monitor, utilice un [tiempo de inactividad][8].

## Baseline Monitors y Bits Detection {#baseline-monitors-and-bits-detection}

Bits Detection también crea monitores automáticamente, y cada función crea los suyos propios. Un punto de conexión que cubren ambas funciones puede tener dos conjuntos de monitores. Para saber en qué se diferencian las dos funciones, consulte [Comparar Baseline Monitors y Bits Detection][9].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/settings/automation
[2]: /es/monitors/settings/#tag-policies
[3]: /es/internal_developer_portal/catalog/entity_model/
[4]: /es/monitors/draft/
[5]: /es/monitors/notify/notification_rules/
[6]: /es/account_management/teams/manage/
[7]: https://app.datadoghq.com/monitors/manage
[8]: /es/monitors/downtimes/
[9]: /es/monitors/guide/baseline-monitors-and-bits-detection/