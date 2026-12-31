---
aliases:
- /es/real_user_monitoring/guide/track-rum-usage-with-attribution-tags/
beta: true
description: Aprenda a realizar un seguimiento del uso de RUM con etiquetas de atribución
  personalizadas
further_reading:
- link: /account_management/billing/usage_attribution/
  tag: Documentación
  text: Configuración de plan y uso
title: Realice un seguimiento del uso de RUM con etiquetas de atribución de uso
---
## Descripción general {#overview}

La página de [Usage Attribution][1] proporciona información y funcionalidad relacionadas con el uso de datos y los tipos de uso. De forma predeterminada, el uso de datos se puede ver y filtrar por categorías más amplias, como producto, organización o claves de etiqueta. Puede definir hasta tres etiquetas de atribución de uso por organización y gestionarlas directamente desde la interfaz de usuario para cada aplicación de RUM.

Esta guía describe cómo hacer lo siguiente:

- Configure la atribución de uso de RUM para que pueda verse por categorías personalizadas en la página Usage Attribution (con una precisión de +/- 20 % del valor real). Esto puede ayudarle a realizar un seguimiento de las sesiones y los costos de RUM para diferentes departamentos, productos u otras categorías, en lugar de ver un único número agregado.
- Exija que las etiquetas se establezcan a nivel de organización (recomendado).

Como ejemplo, esta guía explica cómo realizar un seguimiento del uso de RUM por departamento.

## Configurar la atribución de uso de RUM {#set-up-rum-usage-attribution}

Puede configurar etiquetas de atribución de uso de RUM a nivel de SDK.

### Verifique sus etiquetas {#check-your-tags}

Las categorías de uso se determinan mediante etiquetas. Antes de configurar su atribución de uso de RUM, asegúrese de que las etiquetas que desea utilizar estén configuradas en la página Usage Attribution. Haga clic en {{< ui >}}Edit tags{{< /ui >}}, luego seleccione las etiquetas que desea utilizar para ver el uso y haga clic en {{< ui >}}Save{{< /ui >}}. En este ejemplo, hemos añadido "department" como etiqueta.

{{< img src="real_user_monitoring/guide/rum-usage-attribution-tags/rum-use-attribution-tags-1.jpeg" alt="Verifique sus etiquetas en la página Usage Attribution" style="width:100%;">}}

Para establecer etiquetas para **sesiones de navegador**, configure el contexto global de RUM al inicio de la sesión (justo después de llamar a `datadogRum.init`) utilizando el método [`setGlobalContextProperty`][3]. Por ejemplo, así puede etiquetar las sesiones para hacerles un seguimiento por departamento de marketing: 

```javascript
datadogRum.setGlobalContextProperty('department', 'marketing');
```

Para establecer etiquetas para **sesiones móviles**, utilice el método [`addAttribute`][5]. Aquí tiene un ejemplo:

```
//Android
GlobalRumMonitor.get().addAttribute("department", "marketing")

//iOS
RumMonitor.shared().addAttribute(forKey: "department", value: "marketing")
```

**Nota**: Algunas etiquetas se incluyen de forma predeterminada (`service`, `env`, `version`, `application.id` y `application.name`). Para cualquier otra cosa, establezca el contexto global utilizando el método anterior.

Después de implementar este paso, las nuevas sesiones de RUM se rastrean de acuerdo con las etiquetas que agregó.

## Ver uso de RUM {#view-rum-usage}
Las sesiones recién etiquetadas se muestran en la página [Usage Attribution][1]. Al revisar las columnas RUM with Session Replay Sessions y RUM Sessions, puede ver la cantidad de sesiones por departamento.

{{< img src="real_user_monitoring/guide/rum-usage-attribution-tags/rum-use-attribution-tags-3.png" alt="Ver uso de RUM por departamento" style="width:100%;">}}

La información de uso también está disponible a través del punto de conexión [`GetHourlyUsageAttribution`][5].

## Exigir que las etiquetas se establezcan a nivel de organización {#enforce-tags-to-be-set-at-the-org-level}

Exija que se establezcan etiquetas de atribución de uso en las aplicaciones RUM para realizar un seguimiento de su contribución a su factura de Datadog. Esta configuración se puede aplicar sin tener que instrumentar o volver a instrumentar su aplicación. Cuando esta configuración está activa, las etiquetas deben establecerse al crear o actualizar aplicaciones RUM en Datadog.

**Nota**: Cuando las etiquetas de atribución se establecen tanto a nivel de datos (en los eventos recopilados por el SDK) como a nivel de aplicación, Datadog utiliza la información establecida a nivel de aplicación.

En un entorno de Datadog con organizaciones principales y secundarias donde la configuración se aplica en ambas, debe establecer etiquetas de atribución para cada una. Por ejemplo, si la organización principal requiere tres etiquetas y la secundaria dos, la organización secundaria hereda las etiquetas de la organización principal, lo que suma un total de cinco etiquetas por aplicación en la organización secundaria (una aplicación en la organización principal solo requeriría tres etiquetas en este ejemplo).

**Nota**: Incluso cuando las etiquetas no son obligatorias en la organización principal, la organización secundaria sigue heredando las etiquetas de la organización principal.

1. Verifique que tiene los permisos RUM Settings Write y Usage Edit.
2. Vaya a {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > {{< ui >}}Manage Applications{{< /ui >}} > {{< ui >}}Enforce Usage Attribution{{< /ui >}}.
3. Haga clic en el interruptor para {{< ui >}}Enforce tags for usage attribution on all applications{{< /ui >}}. Con esto habilitado, las aplicaciones solo se pueden crear o actualizar si todas las etiquetas están configuradas.

   {{< img src="real_user_monitoring/guide/rum-usage-attribution-tags/enforce-usage-attribution-toggle-1.png" alt="Cambie el estado del ajuste Enforce Usage Attribution Tags a nivel de aplicación." style="width:100%;">}}

   Una vez que este ajuste esté habilitado, las aplicaciones creadas anteriormente tendrán valores de etiqueta vacíos, por lo que debe completar los valores manualmente.

### Administre las etiquetas de atribución de uso para sus aplicaciones RUM {#manage-usage-attribution-tags-for-your-rum-applications}
Después de que se exija el uso de las etiquetas de atribución de uso y estas estén configuradas, puede etiquetar con ellas sus sesiones RUM. 

Para administrar las etiquetas de atribución de uso en su aplicación en la interfaz de usuario:

1. Vaya a la página [RUM Application Management][2].
2. Al crear una nueva aplicación o actualizar una, puede ver cuántas de las etiquetas requeridas se han agregado.
3. Haga clic en {{< ui >}}Edit tags{{< /ui >}} para asignar las [etiquetas de atribución de uso configuradas][6].
4. Haga clic en {{< ui >}}Save Changes{{< /ui >}}.

{{< img src="real_user_monitoring/guide/rum-usage-attribution-tags/enforce-usage-attribution-tags.png" alt="Aviso para agregar las etiquetas de atribución de uso requeridas después de exigir su configuración." style="width:60%;">}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/billing/usage-attribution
[2]: https://app.datadoghq.com/rum/list
[3]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[4]: /es/api/latest/usage-metering/#get-hourly-usage-attribution-v1
[5]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=android#add-global-attributes
[6]: /es/real_user_monitoring/guide/tracking-rum-usage-with-usage-attribution-tags/#check-your-tags