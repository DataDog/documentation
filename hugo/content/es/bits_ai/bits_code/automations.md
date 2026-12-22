---
aliases:
- /es/bits_ai/bits_ai_dev_agent/automations/
description: Cree automatizaciones de Bits Code que ejecuten sesiones según un horario
  o en respuesta a señales de Datadog.
disable_toc: false
further_reading:
- link: /bits_ai/bits_code/
  tag: Documentación
  text: Bits Code
title: Automatizaciones
---
## Descripción general {#overview}
Cree una automatización que haga que Bits Code inicie una [sesión][1] cuando se active un activador, como un nuevo hallazgo de Code Security o un horario recurrente. Bits Code entrega los resultados como una solicitud de extracción o fusión, o una notificación de Slack. Estas sesiones consumen [créditos de IA][8], ya sea que cree la automatización a partir de un prompt personalizado o de una plantilla proporcionada por Datadog. Las interacciones de seguimiento en esas sesiones también consumen créditos de IA.

{{< img src="bits_ai/dev_agent/automations/list.png" alt="Bajo el título \"Automate with Bits\", una tabla con columnas como Name, Author y Last Run tiene cuatro filas." style="width:100%;" >}}

Con las automatizaciones de Bits Code, puede:

- Generar correcciones de código según un horario, sin iniciar cada sesión manualmente
- Hacer que Bits Code responda a señales de otros productos de Datadog, como una nueva APM Recommendation, una prueba inestable o un hallazgo de Code Security
- Dirigir los cambios de código resultantes directamente a una solicitud de extracción o fusión, o notificar a un equipo en Slack

## Requisitos previos {#prerequisites}
Para configurar una automatización de Bits Code, deben cumplirse todas las condiciones siguientes:
- Tiene el [permiso `Bits Code Write` (`bits_dev_write`)][6] en Datadog.
- Ha completado la [configuración][2] de Bits Code.
- Si planea que sus automatizaciones [envíen notificaciones de Slack](#slack-message-output), ha configurado la [integración de Slack][4].

## Crear una automatización {#create-an-automation}
Puede [crear una automatización personalizada](#create-a-custom-automation) o [usar una plantilla de automatización proporcionada por Datadog](#create-an-automation-from-a-template).

{{< img src="bits_ai/dev_agent/automations/custom_prompt_creation_form.png" alt="Bajo el título \"Automate with Bits\", se muestra un formulario con campos como \"Custom Prompt\" y \"Every week on\"." style="width:100%;" >}}

De forma predeterminada, las automatizaciones recién creadas tienen un estado {{< ui >}}Active{{< /ui >}} y aparecen en la lista {{< ui >}}My Automations{{< /ui >}}.

### Crear una automatización personalizada {#create-a-custom-automation}
Para crear una automatización personalizada de Bits Code:
1. En Datadog, navegue a {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Bits Code{{< /ui >}} > [{{< ui >}}Automations{{< /ui >}}][3].
1. Haga clic en {{< ui >}}New Automation{{< /ui >}}.
1. En el campo {{< ui >}}Automation name{{< /ui >}}, ingrese un nombre descriptivo para la automatización.
1. En la sección {{< ui >}}Trigger{{< /ui >}}, configure un [activador](#triggers).
1. En la sección {{< ui >}}Output{{< /ui >}}, configure una o más [salidas](#outputs).
1. Haga clic en {{< ui >}}Create Automation{{< /ui >}} o {{< ui >}}Create & run now{{< /ui >}}.

### Crear una automatización a partir de una plantilla {#create-an-automation-from-a-template}
Encuentre las plantillas de automatización proporcionadas por Datadog en la sección {{< ui >}}Automation Templates{{< /ui >}}. Estas pueden incluir:

- {{< ui >}}Create PRs based on APM Recommendations{{< /ui >}}: genera solicitudes de extracción o de fusión basadas en APM Recommendations para un servicio específico.
- {{< ui >}}Fix frequent errors for a repo{{< /ui >}}: utiliza el activador [{{< ui >}}Custom Prompt{{< /ui >}}](#custom-prompt-trigger) para indicar a Bits Code que analice las últimas 24 horas de registros, encuentre el error más frecuente y abra una solicitud de extracción o de fusión con una corrección.

Haga clic en un mosaico de plantilla para acceder al formulario de la nueva automatización. Debe configurar una [salida](#outputs) antes de crear la automatización.

## Activadores {#triggers}
Un activador define cuándo se ejecuta una automatización y sobre qué actúa Bits Code. Un activador se compone de hasta tres elementos: 

- [Hallazgo de producto](#product-finding-trigger): una señal de Datadog, como un problema de Error Tracking
- [Prompt personalizado](#custom-prompt-trigger): una instrucción de formato libre que le indica a Bits Code qué hacer en un repositorio elegido
- [Horario](#schedule-trigger): un intervalo de tiempo recurrente, como diario o en días específicos de la semana

Haga clic en {{< ui >}}Add Trigger{{< /ui >}} para agregar un componente. Puede combinar un hallazgo de producto con un horario, un prompt personalizado con un horario o usar un hallazgo de producto por sí solo.

Para limitar cuántas sesiones de Bits Code puede crear la automatización en un período determinado (por ejemplo, `5 runs per Week`), haga clic en {{< ui >}}Add Trigger{{< /ui >}} > {{< ui >}}Set max runs{{< /ui >}}. Una ejecución de automatización puede producir más de una sesión. Use esta configuración para controlar el volumen de solicitudes de extracción o fusión o de notificaciones de Slack que produce una automatización.

### Activador de hallazgo de producto {#product-finding-trigger}
Un activador de hallazgo de producto ejecuta la automatización en respuesta a nuevos problemas en otro producto de Datadog (por ejemplo, Error Tracking o Code Security). Puede usar un activador de hallazgo de producto por sí solo, que ejecuta la automatización cada vez que hay un nuevo hallazgo, o con un [horario](#schedule-trigger) y un período retrospectivo que usted defina (en el campo {{< ui >}}New findings within{{< /ui >}}).

<div class="alert alert-info">Si bien es común usar un activador de hallazgo de producto por sí solo (para corregir de inmediato los nuevos hallazgos), combinarlo con un horario y un período retrospectivo le permite monitorear nuevos hallazgos solo en determinados momentos. Por ejemplo, si realiza implementaciones semanales los miércoles, es posible que desee configurar un activador de APM Recommendations para que se ejecute todos los jueves y examine las 24 horas anteriores.</div>

Al configurar un activador de hallazgo de producto, puede configurar filtros adicionales, que varían según el producto. Por ejemplo:
  - {{< ui >}}Flaky Tests{{< /ui >}} admite el filtrado por {{< ui >}}Repository{{< /ui >}}, {{< ui >}}Branch{{< /ui >}} (de forma predeterminada, se usa la rama predeterminada del repositorio) y {{< ui >}}Status{{< /ui >}}.
  - {{< ui >}}Code Security (SAST){{< /ui >}} admite el filtrado por {{< ui >}}Repository{{< /ui >}}, {{< ui >}}Severity{{< /ui >}}, {{< ui >}}Rule to remediate{{< /ui >}} y un interruptor para {{< ui >}}Filter out findings identified as false positives by Bits AI{{< /ui >}}.

<div class="alert alert-warning">Cada hallazgo que activa una automatización debe tener su propia sesión y su solicitud de extracción o fusión relacionada. No se pueden corregir múltiples hallazgos en una sola sesión.</div>

### Activador de prompt personalizado {#custom-prompt-trigger}
Un prompt personalizado le indica a Bits Code qué hacer cada vez que se ejecuta la automatización, mediante texto libre y en un repositorio seleccionado. Use un prompt personalizado para tareas de mantenimiento recurrentes que no estén vinculadas a una señal específica de Datadog, como actualizar dependencias o actualizar la documentación.

### Activador de horario {#schedule-trigger}
Un activador de horario controla cuándo se ejecuta una automatización. Se puede usar en combinación con un [hallazgo de producto](#product-finding-trigger) o un [prompt personalizado](#custom-prompt-trigger). Al establecer un horario, puede elegir entre:
  - {{< ui >}}Every…{{< /ui >}}: Elija un intervalo preestablecido (por ejemplo, `Every day at 09:00 am`).
  - {{< ui >}}Custom Schedule{{< /ui >}}: Elija días específicos de la semana y una hora del día (por ejemplo, `Mo, We, Fr at 03:00 pm`).

## Resultados {#outputs}
Una salida define lo que hace Bits Code después de que se completa una [sesión][1]. Una automatización puede tener una o más salidas, entre ellas [abrir una solicitud de extracción o fusión](#pull-or-merge-request-output) y [generar una notificación de Slack](#slack-message-output).

### Salida de solicitud de extracción o fusión {#pull-or-merge-request-output}
Puede configurar su automatización para:
- {{< ui >}}Create a PR or MR{{< /ui >}}: Abrir una solicitud de extracción o fusión con los cambios propuestos
- {{< ui >}}Draft a PR or MR{{< /ui >}}: Abrir una solicitud de extracción o fusión en borrador con los cambios propuestos

Los administradores de Datadog pueden configurar la autoría de las solicitudes de extracción o fusión a través de la configuración {{< ui >}}Create pull and merge requests as Bits Code{{< /ui >}} en [Bits Code settings][7]. Cuando esta configuración está habilitada, la identidad de la integración de Bits Code para el proveedor de control de código fuente (por ejemplo, la cuenta de GitHub App `datadog[bot]`) es la autora. Cuando está deshabilitada, la cuenta de control de código fuente conectada del creador de la sesión es la autora.

### Salida de mensaje de Slack {#slack-message-output}
Puede configurar su automatización para enviar un mensaje de Slack que resuma la [sesión][1] y los cambios de código. Si utiliza una salida de solicitud de extracción o fusión además de una salida de Slack, Bits Code incluye un enlace a la solicitud de extracción o fusión en el mensaje de Slack.

Cuando agrega una salida de mensaje de Slack, de forma predeterminada, Bits Code envía el mensaje al canal configurado para el servicio afectado en [Catalog][5]. Puede establecer un canal de Slack de respaldo, que se utiliza cuando no hay ningún canal configurado en Catalog.

## Acceso a Confluence {#confluence-access}
Puede otorgar a una automatización una herramienta de Confluence para que Bits Code pueda trabajar con páginas de Confluence durante sus sesiones. Agregue la herramienta de Confluence a la automatización y luego abra su configuración. La configuración incluye una opción {{< ui >}}Read/Search all Confluence pages{{< /ui >}} y una sección {{< ui >}}Edit{{< /ui >}} que controla el acceso de escritura.

Antes de que Bits Code pueda escribir en Confluence, un administrador de Datadog debe seleccionar una cuenta de Confluence en la sección {{< ui >}}Integrations{{< /ui >}} de [configuración de Bits Code][7]. Esta cuenta también debe estar conectada y habilitada para Bits AI en la [integración de Confluence][9]. Hasta que se seleccione una cuenta, no puede activar los interruptores de escritura. Las automatizaciones escriben en Confluence con los permisos de esta cuenta, no con su propia identidad de Confluence.

En la sección {{< ui >}}Edit{{< /ui >}}, use el campo {{< ui >}}Space{{< /ui >}} para seleccionar uno o más espacios de Confluence o {{< ui >}}Any space{{< /ui >}}. Seleccionar un espacio por sí solo no otorga acceso de escritura. Active el interruptor para cada operación que desee permitir. Ambos interruptores están desactivados de forma predeterminada, incluso cuando selecciona {{< ui >}}Any space{{< /ui >}}.
- {{< ui >}}Create pages{{< /ui >}}: Publicar una página nueva en un espacio autorizado, debajo de una página existente en el mismo espacio o, si no se especifica una página principal, en la raíz del espacio.
- {{< ui >}}Update pages{{< /ui >}}: Reemplazar el título y el cuerpo de una página existente en un espacio autorizado. Para hacer esto, Bits Code lee el contenido completo de la página, por lo que activar este interruptor permite que Bits Code lea el contenido completo de las páginas en los espacios autorizados.

Al actualizar una página, Bits Code también puede moverla debajo de una página diferente en el mismo espacio. Si no se especifica una nueva página principal, la página mantiene su página principal actual. Bits Code no puede mover una página a un espacio diferente ni debajo de sí misma. Debido a que Bits Code no edita las restricciones explícitas de una página, mover una página puede cambiar los permisos que hereda. Bits Code no puede eliminar páginas ni cambiar los permisos de las páginas.

Los títulos de las páginas están limitados a 255 bytes y los cuerpos de las páginas están limitados a 256 KiB. Las operaciones de creación y actualización comparten, de forma predeterminada, un límite de 30 operaciones por hora por organización. Si alguien más cambia una página después de que Bits Code la lee, la actualización de Bits Code falla en lugar de sobrescribir sus cambios.

## Administrar automatizaciones {#manage-automations}
En [{{< ui >}}Automations{{< /ui >}}][3], vea las automatizaciones que creó en la pestaña {{< ui >}}My Automations{{< /ui >}}. Cambie a {{< ui >}}All{{< /ui >}} para ver las automatizaciones creadas por cualquier persona de su organización.

Puede pausar o reanudar cualquier automatización, pero solo puede editar o eliminar las automatizaciones que usted creó.

## Lecturas adicionales {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_code/#sessions
[2]: /es/bits_ai/bits_code/setup/
[3]: https://app.datadoghq.com/code/automations
[4]: /es/integrations/slack/
[5]: /es/internal_developer_portal/catalog/
[6]: /es/account_management/rbac/permissions/#bits-ai
[7]: https://app.datadoghq.com/code/settings
[8]: /es/account_management/billing/ai_credits/
[9]: /es/integrations/confluence/