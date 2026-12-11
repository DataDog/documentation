---
description: Cree formularios para recopilar información, analizar respuestas y activar
  automatizaciones.
further_reading:
- link: https://www.datadoghq.com/blog/datadog-forms
  tag: Blog
  text: Convierta los comentarios en acciones en toda su organización de ingeniería
    con Datadog Forms
- link: https://www.datadoghq.com/blog/datadog-forms-sheets-developer-feedback/
  tag: Blog
  text: Convierta los comentarios de los desarrolladores en información operativa
    con Datadog Forms y Sheets
title: Forms
---
## Descripción general {#overview}

Datadog Forms le permite recopilar información, analizar respuestas y activar automatizaciones en Datadog. Forms y sus respuestas se pueden compartir en toda su organización, lo que le permite recopilar y analizar datos con su equipo.

Algunas formas en las que puede usar los formularios:
- Cree servicios a partir de plantillas predefinidas.
- Encueste la opinión de ingeniería en un portal interno para desarrolladores (IDP).
- Cree solicitudes de servicio y [elementos de trabajo][1] para equipos de seguridad, plataforma o TI directamente desde las respuestas de los formularios de los empleados.

## Cree un formulario {#create-a-form}

En la página [Forms][2], haga clic en {{< ui >}}New Form{{< /ui >}}. Se abre la página **Build a form with Bits Chat** con un campo de solicitud.

1. Describa el formulario que desea crear. Para usar uno de los ejemplos de solicitudes que van cambiando y se muestran en el campo, presione **Tab**. Para usar una de las solicitudes sugeridas que aparecen debajo del campo, haga clic en ella. Luego envíe su solicitud.
1. Su formulario se abre directamente en el editor de formularios con [Bits Chat][3], donde puede seguir describiendo cambios para refinar el formulario.
1. Haga clic en {{< ui >}}Publish{{< /ui >}} o {{< ui >}}Publish Changes{{< /ui >}} para que el formulario esté disponible para los encuestados.

También puede pedirle a Bits Chat que cree un formulario desde cualquier lugar en Datadog. O utilice un asistente de codificación de IA conectado al Datadog MCP Server. Consulte [Create and manage Forms with MCP](#create-and-manage-forms-with-mcp).

Para iniciar un formulario de otra manera, en **Get started in other ways**, seleccione una de las siguientes opciones. Cada una lo lleva directamente al editor de formularios, donde puede nombrar su formulario y agregar o editar componentes.

{{< tabs >}}
{{% tab "Planilla" %}}
Blueprints son formularios iniciales para casos de uso comunes, precargados con preguntas de muestra. Algunos Blueprints incluyen una automatización preconfigurada. Los Blueprints disponibles incluyen Encuesta de experiencia del desarrollador, Comentarios de IDP, Solicitud de servicio de gestión de trabajo, Informar un incidente, Informe de errores, Escalada de On-Call, Revisión posterior al incidente y más.

1. Seleccione {{< ui >}}View Blueprints{{< /ui >}} y explore las plantillas disponibles.
1. Seleccione un blueprint. El editor de formularios se abre con los campos del blueprint y, si se incluye, su automatización.
1. Para personalizar aún más su formulario, consulte [Componentes de formulario][4].
1. Haga clic en {{< ui >}}Publish{{< /ui >}} o {{< ui >}}Publish Changes{{< /ui >}} para que el formulario esté disponible para los encuestados.


[4]: /es/actions/forms/components/
{{% /tab %}}

{{% tab "Import" %}}
Puede importar un formulario existente desde un archivo PDF o JSON.

1. Seleccione {{< ui >}}Import a form{{< /ui >}}. Se abre un cuadro de diálogo de importación.
1. Elija una fuente y siga las instrucciones. El editor de formularios se abre con los campos importados.
1. Para personalizar aún más su formulario, consulte [Componentes de formulario][4].
1. Haga clic en {{< ui >}}Publish{{< /ui >}} o {{< ui >}}Publish Changes{{< /ui >}} para que el formulario esté disponible para los encuestados.


[4]: /es/actions/forms/components/
{{% /tab %}}

{{% tab "Comience desde cero" %}}
1. Seleccione {{< ui >}}Start from scratch{{< /ui >}}. Se abre un formulario vacío en el editor de formularios.
1. Para agregar un componente, haga clic en {{< ui >}}Add Component{{< /ui >}}, o en el panel {{< ui >}}Fields{{< /ui >}}, haga clic en el icono de más **+** Consulte [Componentes de formulario][4] para obtener la lista completa de tipos de componentes y sus opciones.
1. Haga clic en {{< ui >}}Publish{{< /ui >}} o {{< ui >}}Publish Changes{{< /ui >}} para que el formulario esté disponible para los encuestados.

[4]: /es/actions/forms/components/
{{% /tab %}}
{{< /tabs >}}

Para obtener una vista previa o compartir su formulario:
1. Haga clic en {{< ui >}}Preview{{< /ui >}} para visualizar el formulario tal como aparece para los encuestados.
1. Haga clic en {{< ui >}}Share{{< /ui >}} para copiar el enlace del formulario o configurar las opciones para compartir.

## Personalice las páginas de inicio y de fin {#customize-start-and-end-pages}

Los formularios pueden incluir una página de inicio que se muestra antes de la primera pregunta y una página de fin que se muestra después de que un encuestado envía el formulario. Personalice el título y el mensaje en ambas páginas. De forma predeterminada, los formularios no incluyen una página de inicio y la página de fin muestra un mensaje de finalización genérico.

Para agregar o personalizar una página de inicio o de fin:
1. Desde la página [Forms][2], haga clic en un formulario para abrirlo en el editor.
1. En el panel {{< ui >}}Pages{{< /ui >}}, haga clic en {{< ui >}}Start Page{{< /ui >}} o {{< ui >}}End Page{{< /ui >}}. Si no existe una página de inicio, haga clic en el icono de más **+** para agregar una.
1. Edite el título y el mensaje.
1. Haga clic en {{< ui >}}Publish{{< /ui >}} o {{< ui >}}Publish Changes{{< /ui >}} para aplicar sus cambios.

## Form settings {#form-settings}

Desde la página [Forms][2], haga clic en un formulario para abrirlo en el editor. En el encabezado del editor, haga clic en el icono de engranaje <i class="icon-cog-2"></i> para acceder a la siguiente configuración:

| Configuración | Descripción |
|---------|-------------|
| Accepting Responses | Configure el formulario como activo o inactivo. Cuando está inactivo, el formulario no acepta nuevas respuestas. También puede establecer una fecha de finalización para cerrar automáticamente el formulario en una fecha específica. Solo disponible para formularios publicados. |
| Anonymous Responses | Cuando está habilitado, los correos electrónicos de los encuestados no se almacenan. |
| Manage Permissions | Configure quién puede visualizar y editar el formulario, y quién puede ver las respuestas enviadas. Consulte [Manage access](#manage-access). |
| Clone Form | Cree una copia del formulario. |
| Import Form | Importe campos desde un archivo PDF o JSON al formulario actual. |
| Export Form (JSON) | Descargue el formulario como un archivo JSON. |

Para obtener más información sobre cómo administrar las respuestas, consulte [Respuestas de formularios][5].

## Share a form {#share-a-form}

Para configurar el uso compartido de un formulario:
1. Desde la página [Forms][2], haga clic en un formulario.
1. Haga clic en {{< ui >}}Share{{< /ui >}}.

Están disponibles las siguientes opciones para compartir:

{{% collapse-content title="Compartir dentro de Datadog" level="h3" expanded=false %}}
Comparta el formulario con usuarios o Teams de su organización Datadog.

Agregue usuarios individuales o Teams como destinatarios. Habilite {{< ui >}}Notify added teammates{{< /ui >}} para enviar una notificación y, opcionalmente, agregue un mensaje personalizado. Teams reciben notificaciones en su canal de Slack configurado o por correo electrónico; los usuarios individuales reciben notificaciones por correo electrónico.

En {{< ui >}}Add to Dashboard{{< /ui >}}, utilice el menú desplegable para agregar el formulario a un panel existente o crear un panel.

Habilite el interruptor {{< ui >}}Add to IDP Self-Service Actions{{< /ui >}} para mostrar el formulario en el catálogo de [Self-Service Actions][6]. Este es un lugar central donde los equipos de plataforma e infraestructura publican herramientas para que el resto de la organización las descubra y utilice.
{{% /collapse-content %}}

{{% collapse-content title="Compartir con usuarios externos" level="h3" expanded=false %}}
Comparta el formulario con usuarios fuera de su organización de Datadog. Puede configurar una fecha de vencimiento de acceso para cada opción de uso compartido y crear múltiples configuraciones de uso compartido con diferentes ajustes y fechas de vencimiento.

Las siguientes opciones están disponibles:

- **Personas específicas**: Agregue destinatarios por dirección de correo electrónico individual. Por ejemplo, `alice@example.com` y `bob@example.com`.
- **Dominio de la empresa**: Comparta con cualquier persona en un dominio de correo electrónico específico. Por ejemplo, `*@yourcompany.com`.
- **Cualquier persona con un enlace**: genere un enlace que cualquier persona pueda usar para acceder al formulario después de verificar su dirección de correo electrónico.
{{% /collapse-content %}}

{{% collapse-content title="Compartir en Slack" level="h3" expanded=false %}}
Publique un formulario en un canal de Slack para que su equipo pueda responder sin salir de Slack.

Para compartir un formulario en Slack:
1. Invite a la aplicación de Datadog al canal de Slack. Para conocer los pasos de configuración, consulte la [integración con Slack][7].
1. En el canal, ejecute `/dd` y seleccione {{< ui >}}Share a Form{{< /ui >}}.
1. Busque el formulario por nombre y luego selecciónelo.
1. Haga clic en {{< ui >}}Send to Channel{{< /ui >}}.

También puede pegar un enlace de formulario, como `https://app.datadoghq.com/forms/<FORM_ID>`, en un canal que incluya la aplicación de Datadog. Datadog despliega el enlace como una tarjeta de formulario.

Datadog publica una tarjeta con el título y la descripción del formulario. Los encuestados hacen clic en {{< ui >}}Fill Out{{< /ui >}} para completar el formulario en un modal de Slack o en {{< ui >}}Open in Datadog{{< /ui >}} para completarlo en el navegador.

{{< img src="/actions/forms/slack_form_link.png" alt="Un enlace de formulario desplegado en Slack que muestra el título del formulario, el tipo de respuesta y los botones Fill Out y Open in Datadog" style="width:90%;" >}}

**Nota**: No se admite compartir un formulario en mensajes directos.

#### Formularios que deben completarse en Datadog {#forms-that-must-be-completed-in-datadog}

No todos los campos se pueden representar en un modal de Slack. Lo siguiente no está disponible en Slack:

- Componentes de clasificación
- Menús desplegables que utilizan [opciones dinámicas][8]
- [Campos condicionales][9]
- Componentes de casilla de verificación con límites de selección mínimos o máximos

Si solo se ven afectados los campos opcionales, el formulario aún se puede completar en Slack y Datadog advierte que `Some fields aren't available in Slack and won't appear in the fill-out modal.` esos campos no aparecen en el modal.

Si se ve afectado un campo **obligatorio**, o si el formulario es demasiado grande para un modal de Slack, el formulario no se puede completar en Slack. Datadog le pide que confirme con {{< ui >}}Share Anyway{{< /ui >}}, luego publica la tarjeta solo con {{< ui >}}Open in Datadog{{< /ui >}}.

Los formularios que ya no aceptan respuestas no se pueden compartir.
{{% /collapse-content %}}

Para pausar o eliminar el uso compartido externo, haga clic en {{< ui >}}Share{{< /ui >}}, luego haga clic en {{< ui >}}Edit{{< /ui >}} y seleccione {{< ui >}}Pause Sharing{{< /ui >}} o {{< ui >}}Delete Sharing{{< /ui >}}.

Para rellenar previamente campos en un enlace compartido de modo que los encuestados comiencen con algunas respuestas completadas, consulte [Rellenar previamente los campos del formulario][10].

## Agregar un formulario a un tablero {#add-a-form-to-a-dashboard}

Para agregar un formulario a un panel desde el editor de formularios:
1. Desde la página [Forms][2], haga clic en un formulario para abrirlo en el editor.
1. Haga clic en el dropdown {{< ui >}}Share{{< /ui >}} y seleccione {{< ui >}}Share within Datadog{{< /ui >}} .
1. En {{< ui >}}Add to Dashboard{{< /ui >}}, seleccione un panel existente o cree uno, luego haga clic en {{< ui >}}Add{{< /ui >}}.

También puede agregar un formulario a un panel directamente desde el panel:
1. Navegue a un [panel][11].
1. Haga clic en **Add Widgets** para abrir el panel lateral.
1. Haga clic en la pestaña **Apps**.
1. Seleccione **Form Widget**.
1. Seleccione su formulario, luego haga clic en {{< ui >}}Save{{< /ui >}}.

## Agregar automatización {#add-automation}

Después de crear un formulario, puede agregar una [acción][12] o un [blueprint de flujo de trabajo][13] que se active automáticamente cuando se envía un formulario.
1. Desde la página [Forms][2], haga clic en un formulario.
1. En la parte superior del formulario, seleccione {{< ui >}}Automation{{< /ui >}}.
1. Elija una acción o un blueprint.
1. La acción o el blueprint se abre en un lienzo de flujo de trabajo, donde puede [editarlo][14].
1. Haga clic en {{< ui >}}Create{{< /ui >}}.

**Nota**: Las automatizaciones activadas por formularios aparecen en [Workflow Automation][15].

## Crear y administrar formulario con MCP {#create-and-manage-forms-with-mcp}

Conecte un agente de IA externo al [Datadog MCP Server][16] para crear, actualizar, publicar y leer formularios y sus respuestas. Habilite el conjunto de herramientas `forms` (o `all`) cuando se [conecte al servidor MCP][17]. También puede pedirle a [Bits Chat][18] que cree un formulario desde cualquier lugar en Datadog. Para obtener una lista de las herramientas disponibles, consulte [Forms][19] en la referencia de herramientas de Datadog MCP Server.

## Administrar el acceso {#manage-access}

De forma predeterminada, solo el creador de un formulario puede acceder a él. Para cambiar los permisos de un formulario:
1. Desde la página [Forms][2], haga clic en un formulario para abrirlo en el editor.
1. En el encabezado del editor, haga clic en el icono de engranaje <i class="icon-cog-2"></i>.
1. Haga clic en {{< ui >}}Manage Permissions{{< /ui >}}. Se abre un modal con dos secciones:
   - **Acceso al formulario**: controla quién puede visualizar y editar el formulario.
   - **Acceso a las respuestas**: controla quién puede visualizar las respuestas enviadas. Esta sección solo está disponible después de que el formulario reciba su primera respuesta enviada.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/incident_response/work_management/
[2]: https://app.datadoghq.com/forms
[3]: /es/bits_ai/bits_chat/
[4]: /es/actions/forms/components/
[5]: /es/actions/forms/responses/
[6]: /es/internal_developer_portal/self_service_actions/
[7]: /es/integrations/slack/
[8]: /es/actions/forms/components/#dynamic-dropdown-options
[9]: /es/actions/forms/components/#conditional-fields
[10]: /es/actions/forms/guide/prefill/
[11]: /es/dashboards/
[12]: https://app.datadoghq.com/actions/action-catalog/
[13]: https://app.datadoghq.com/workflow/blueprints
[14]: /es/actions/workflows/build/#build-a-workflow-with-the-workflow-builder
[15]: https://app.datadoghq.com/workflow
[16]: /es/mcp_server/
[17]: /es/mcp_server/setup/#toolsets
[18]: /es/bits_ai/bits_chat/
[19]: /es/mcp_server/tools/#forms