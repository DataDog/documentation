---
aliases:
- /es/service_management/app_builder/embedded_apps
description: Incruste aplicaciones publicadas en paneles y sincronícelas con variables
  de plantilla e intervalos de tiempo para obtener acciones dinámicas y contextuales.
disable_toc: false
further_reading:
- link: https://app.datadoghq.com/actions/action-catalog/
  tag: Aplicación
  text: Action Catalog
title: Incrustar aplicaciones de App Builder
---
Cuando tiene aplicaciones de Datadog App Builder incrustadas en sus paneles, puede realizar acciones directas en sus recursos, y todos los datos y el contexto relevantes están disponibles de inmediato. Vincule su aplicación con el intervalo de tiempo y las variables de plantilla del panel para definir dinámicamente el contexto de las acciones de la aplicación, lo que le permite realizar acciones en su entorno en el contexto que necesite.

<div class="alert alert-info">Esta página describe cómo incrustar aplicaciones de App Builder, que usted crea en Datadog con un editor de arrastrar y soltar de bajo código. Para incrustar una aplicación creada con <a href="/actions/datadog_apps/">Datadog Apps</a>, que usted escribe localmente como código en React y TypeScript, consulte <a href="/actions/datadog_apps/embed_apps/">Embed Apps</a>.</div>

## Añada aplicaciones a su panel {#add-apps-to-your-dashboard}

Para añadir una aplicación publicada previamente a su panel:

1. Abra el Dashboard donde desea agregar la aplicación.
1. Haga clic en {{< ui >}}Add Widgets{{< /ui >}} para abrir la bandeja de widgets.
1. Seleccione la pestaña {{< ui >}}Apps{{< /ui >}} y, luego, arrastre el widget {{< ui >}}App{{< /ui >}} al panel.
1. En la ventana modal App Editor, seleccione una aplicación y asígnele un título.

La pestaña {{< ui >}}Apps{{< /ui >}} también incluye una sección **Created by Datadog** con aplicaciones listas para usar para tareas comunes, como la gestión de recursos de AWS o Azure y configuraciones de PagerDuty o LaunchDarkly. Arrastre una de estas aplicaciones a su panel para añadir una aplicación funcional sin tener que crearla usted mismo.

## Sincronice su aplicación con las variables de plantilla y el intervalo de tiempo del panel {#sync-your-app-with-dashboard-template-and-time-frame-variables}

Puede vincular su aplicación a variables de plantilla en cualquier lugar que admita expresiones de plantilla en sus consultas o elementos de aplicación. También puede vincular su aplicación al intervalo de tiempo seleccionado en su panel.

Cuando cambia el valor de una variable de plantilla o el intervalo de tiempo en el panel, los elementos vinculados de la aplicación se actualizan automáticamente. Por ejemplo, cuando selecciona un valor `instance_id` mediante el menú desplegable de variables de plantilla o directamente desde un gráfico, el valor `instance_id` se añade al filtro de la aplicación. Esto le permite realizar acciones en esa instancia específica:

{{< img src="actions/app_builder/embedded_apps/template_variables.mp4" alt="Selección de un valor de variable de plantilla desde un gráfico" video="true">}}


### Ejemplos de variables de plantilla {#template-variable-examples}

Para completar un componente de selección con una lista de todas las variables de plantilla disponibles, agregue la siguiente expresión de plantilla al campo {{< ui >}}Options{{< /ui >}} de su componente de selección:

{{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.templateVariables?.map(tvar => tvar.name )}
{{< /code-block >}}

Para enumerar todos los valores disponibles de una variable de plantilla específica, utilice la siguiente expresión de plantilla:

{{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.templateVariables?.find(v => v.name === '<TEMPLATE_VARIABLE_NAME>')?.availableValues}
{{< /code-block >}}

Para enumerar todos los valores disponibles al usar un componente de selección, utilice la siguiente expresión de plantilla:

{{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.templateVariables?.find(v => v.name === '<TEMPLATE_VARIABLE_NAME>')?.availableValues.map(availableValue => {return {label: availableValue, value:availableValue}})}
{{< /code-block >}}

Para obtener el valor seleccionado de una variable de plantilla, utilice las siguientes expresiones de plantilla:

- Para una variable de plantilla de selección única:
   {{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.templateVariables?.find(v => v.name === '<TEMPLATE_VARIABLE_NAME>')?.value}
{{< /code-block >}}
- Para una variable de plantilla de selección múltiple:
   {{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.templateVariables?.find(v => v.name === '<TEMPLATE_VARIABLE_NAME>')?.values}
{{< /code-block >}}

### Ejemplos de intervalos de tiempo {#time-frame-examples}

Para obtener el valor inicial del intervalo de tiempo, utilice las siguientes expresiones de plantilla:

- Para la marca de tiempo numérica:
   {{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.timeframe?.start}
{{< /code-block >}}
- Para una fecha y hora con formato:
   {{< code-block lang="json" disable_copy="false">}}
${new Date(global?.dashboard?.timeframe?.start).toLocaleString()}
{{< /code-block >}}

Para obtener el valor final del intervalo de tiempo, utilice las siguientes expresiones de plantilla:

- Para la marca de tiempo numérica:
   {{< code-block lang="json" disable_copy="false">}}
${global?.dashboard?.timeframe?.end}
{{< /code-block >}}
- Para una fecha y hora con formato:
   {{< code-block lang="json" disable_copy="false">}}
${new Date(global?.dashboard?.timeframe?.end).toLocaleString()}
{{< /code-block >}}

Para agregar un botón que establezca el valor de un componente selector de rango de fechas en el intervalo de tiempo del panel, realice los siguientes pasos:

1. Agregue un componente selector de rango de fechas a su aplicación y asígnele el nombre "dateRangePicker0".
1. Agregue un botón a su aplicación.
1. En {{< ui >}}Events{{< /ui >}}, complete los siguientes valores:
    - {{< ui >}}Event{{< /ui >}}: {{< ui >}}click{{< /ui >}}
    - {{< ui >}}Reaction{{< /ui >}}: {{< ui >}}Set Component State{{< /ui >}}
    - {{< ui >}}Component{{< /ui >}}: {{< ui >}}dateRangePicker0{{< /ui >}}
    - {{< ui >}}State Function{{< /ui >}}: {{< ui >}}setValue{{< /ui >}}
    - {{< ui >}}Value{{< /ui >}}: `${global?.dashboard?.timeframe}`
1. Guarde y publique su aplicación.

## Agregar aplicaciones a Catalog {#add-apps-to-catalog}

Agregue una aplicación publicada al panel de [Self-Service Actions][2] en [Catalog][3] para proporcionar a los desarrolladores un lugar central para aprovisionar infraestructura, crear servicios, solucionar problemas y más.

Para agregar a Self-Service Actions, primero asegúrese de que su aplicación esté publicada y que los permisos estén definidos. A continuación, puede hacer clic en {{< ui >}}Add to Self-Service Actions{{< /ui >}}.

{{< img src="tracing/software_catalog/self-service-ui.png" alt="Self-Service Actions" style="width:100%;" >}}

Una vez agregada, puede ver y usar su aplicación en Catalog.

{{< img src="tracing/software_catalog/self-service-publish.png" alt="Publicar en Self-Service Actions" style="width:100%;" >}}


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>¿Tiene preguntas o comentarios? Únase al canal **#app-builder** en el [Datadog Community Slack][1].

[1]: https://chat.datadoghq.com/
[2]: https://app.datadoghq.com/software/self-service
[3]: https://app.datadoghq.com/software