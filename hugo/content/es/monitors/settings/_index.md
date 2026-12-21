---
description: Configure los ajustes de la organización, las políticas de etiquetas
  y las reglas de notificación, y administre los monitores eliminados desde la página
  Monitor Settings.
further_reading:
- link: /monitors/
  tag: Documentación
  text: Cree seguimientos.
- link: /monitors/notify/
  tag: Documentación
  text: Notifications de monitores
- link: /monitors/notify/notification_rules/
  tag: Documentación
  text: Reglas de notificación de monitores
- link: https://www.datadoghq.com/blog/how-to-audit-and-clean-up-monitors/
  tag: Blog
  text: Cómo auditar y limpiar monitores de manera eficaz
- link: https://www.datadoghq.com/blog/tagging-best-practices-monitors/
  tag: Blog
  text: Prácticas recomendadas para etiquetar sus monitores
- link: https://www.datadoghq.com/blog/monitor-notification-rules/
  tag: Blog
  text: Dirija sus alertas de seguimiento con las reglas de notificación de seguimiento
    de Datadog.
title: Configuración de seguimiento
---
## Descripción general {#overview}

En la [página Monitor Settings][1], puede acceder a los siguientes temas y administrarlos:

* [Configuración de la organización](#organization-settings)
* [Políticas de etiquetas](#tag-policies)
* [Reglas de notificación](#notification-rules)
* [Monitores eliminados](#deleted-monitors)
* [Automatización y agentes](#automation--agents)


## Configuración de la organización {#organization-settings}

### Preferencia de zona horaria de los monitores {#monitors-time-zone-preference}

Los usuarios con el permiso `Org Management` pueden personalizar la zona horaria utilizada en las instantáneas de gráficos de alerta dentro de las notificaciones de alerta del monitor.

{{< img src="monitors/settings/monitors-time-zone-preference.png" alt="Preferencias de zona horaria de los monitores" style="width:70%;" >}}

La configuración se aplica a **todas** las notificaciones de alerta del monitor, ya que es una configuración de toda la organización.

## Políticas de etiquetas {#tag-policies}

Las políticas de etiquetas de los monitores le permiten aplicar la validación de datos a las etiquetas y sus valores en sus Datadog monitors. Esto garantiza que las alertas se envíen a los sistemas y flujos de trabajo posteriores adecuados para su clasificación y procesamiento.

<div class="alert alert-danger">Después de la configuración, las políticas de etiquetas se aplican a <strong>todos</strong> los Datadog monitors</div>

- Para crear un nuevo monitor, este debe cumplir con las políticas de etiquetas de su organización.
- Los monitores existentes que infringen las políticas de etiquetas de su organización siguen proporcionando alertas y notificaciones, pero deben actualizarse para cumplir con las políticas de etiquetas antes de que pueda modificar otras configuraciones.

### Configure las políticas de etiquetas de monitor {#configure-monitor-tag-policies}

1. Vaya a la página [{{< ui >}}Monitors Settings{{< /ui >}}][1].
2. Abra la pestaña {{< ui >}}Tag policies{{< /ui >}}. Existen tres reglas de validación de datos que se aplican a través de las políticas de etiquetas:
    - Requerir etiquetas con valores obligatorios
    - Requerir solo etiquetas
    - Etiquetas opcionales con valores obligatorios
3. Haga clic en la marca de verificación verde para guardar la política.

{{< img src="/monitors/settings/tag_policies.png" alt="Página de políticas de etiquetas de la configuración de monitores" style="width:100%;" >}}

### Requerir etiquetas con valores obligatorios {#require-tags-with-mandatory-values}

Para aplicar etiquetas obligatorias, seleccione la casilla de verificación {{< ui >}}Required{{< /ui >}} y especifique tanto la clave de etiqueta como los valores. En este ejemplo, se requiere que los monitores tengan la etiqueta `cost_center`. El valor debe establecerse en `cc1`, `cc2` o `cc3`.

{{< img src="monitors/settings/monitor_tag_enforcement_key_and_value.png" alt="La página de Configuración de monitores que muestra una política de etiquetas para una etiqueta requerida con valores obligatorios" >}}

### Requerir solo etiquetas {#require-tags-only}

Puede requerir una etiqueta pero permitir que los usuarios especifiquen sus propios valores. En este ejemplo, se requiere que los monitores tengan la etiqueta `product_id`. El valor puede ser cualquiera que especifique el usuario.

{{< img src="monitors/settings/monitor_tag_enforcement_key_only.png" alt="La página de Configuración de monitores que muestra una política de etiquetas en la que solo se requiere la etiqueta" >}}

### Etiqueta opcional con valores obligatorios {#optional-tag-with-mandatory-values}

Para hacer que una etiqueta sea opcional pero requerir que los monitores con la etiqueta utilicen valores específicos, ingrese los valores para la etiqueta en el campo {{< ui >}}Values{{< /ui >}}. En este ejemplo, la etiqueta `env` es opcional. Sin embargo, si un monitor utiliza esta etiqueta, el valor debe establecerse en `dev`, `staging` o `prod`.

{{< img src="monitors/settings/monitor_tag_enforcement_optional_key_with_values.png" alt="La página de Configuración de monitores que muestra una política de etiquetas para una etiqueta opcional con valores obligatorios" >}}

### Permisos {#permissions}

Para configurar políticas de etiquetas de monitor, debe tener asignado un rol con el permiso `MONITOR_CONFIG_POLICY_WRITE_PERMISSION`.

Para obtener más información, consulte [Role Based Access Control][2] y [Permisos de roles][3].

## Reglas de notificación {#notification-rules}

Las reglas de notificación proporcionan un método para enrutar las notificaciones de los monitores de manera más efectiva. Con las reglas de notificación de monitores, puede crear reglas para enrutar alertas según las etiquetas asociadas con el monitor para reducir las tareas repetitivas en la gestión de las comunicaciones de alertas.

Para crear y gestionar reglas de notificación de monitores, consulte [Reglas de notificación de monitores][4].


## Monitores eliminados {#deleted-monitors}

<div class="alert alert-warning">Los monitores Synthetic eliminados no se pueden recuperar ni restaurar.</div>

Los monitores se conservan durante 7 días antes de ser eliminados permanentemente. Para restaurar Datadog monitors eliminados recientemente:
1. Navegue a la página [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][1].
1. Abra la pestaña {{< ui >}}Deleted Monitors{{< /ui >}}.
1. Seleccione el o los monitores que desea restaurar.
1. Haga clic en el botón {{< ui >}}Restore{{< /ui >}} en la parte superior de la tabla.

{{< img src="monitors/settings/recently_deleted.png" alt="Restaurar monitor eliminado" style="width:100%;">}}

## Automatización y agentes {#automation-agents}

En la pestaña {{< ui >}}Automation & Agents{{< /ui >}}, puede habilitar Baseline Monitors (Preview) para que Datadog cree y ajuste monitores de tasa de error, latencia y tráfico para sus servicios de APM. Para configurar Baseline Monitors, consulte [Baseline Monitors][5].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/settings
[2]: /es/account_management/rbac/
[3]: /es/account_management/rbac/permissions/
[4]: /es/monitors/notify/notification_rules/
[5]: /es/monitors/baseline_monitors/