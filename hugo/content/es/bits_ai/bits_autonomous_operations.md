---
description: Asigne el trabajo operativo continuo a Bits para que pueda detectar,
  investigar y solucionar problemas en un único ciclo operativo.
further_reading:
- link: /bits_ai/
  tag: Documentación
  text: Descripción general de Bits AI
- link: /bits_ai/bits_detection/
  tag: Documentación
  text: Bits Detection
- link: /bits_ai/bits_investigation/
  tag: Documentación
  text: Bits Investigation
- link: /bits_ai/bits_remediation/
  tag: Documentación
  text: Bits Remediation
title: Bits Autonomous Operations
---
## Descripción general {#overview}

Con Autonomous Operations, Bits se incorpora a su equipo para responder primero a las alertas de producción: clasifica las alertas, investiga los problemas que requieren atención y propone los siguientes pasos. Cuando se aprueba una acción de remediación, Bits la ejecuta y verifica si el problema se resolvió, lo que reduce el tiempo entre la alerta y la resolución y mantiene sus sistemas en buen estado.

Autonomous Ops conecta [Bits Detection][1], [Bits Investigation][2] y [Bits Remediation][3]. Puede manejar problemas de aplicaciones, como tasas de error crecientes o latencia en un punto de conexión, y problemas de infraestructura en hosts, contenedores y funciones Serverless.

Puede trabajar con Autonomous Ops en Datadog, en Slack o a través del [Datadog MCP Server][4]. 

## Requisitos previos {#prerequisites}

- [Cree monitores][7] que alerten cuando sus sistemas puedan no estar saludables.
- (Opcional) [Habilite correcciones de código automáticas][16] para permitir que Bits cree solicitudes de extracción para correcciones de código.
- (Opcional) Para permitir que Bits realice acciones de infraestructura después de que usted las apruebe:
  1. Configure el tipo de acción que desea que realice Bits:
     - Para Kubernetes, consulte [Acciones de Kubernetes][20].
     - Para Amazon EC2, Amazon ECS y AWS Lambda, consulte [Acciones de AWS][21].
  1. [Cree uno o más guardrails][18] para autorizar a Bits a tomar medidas.
- (Recomendado) Instale la [integración de Slack][19] y agregue a Bits al canal de operaciones de su equipo.

## Contextos {#scopes}

{{< callout url="#" btn_hidden="true" header="false" >}}
Algunas opciones de contexto están en versión preliminar y podrían no estar disponibles en su organización. Comuníquese con su administrador de cuenta para obtener acceso.
{{< /callout >}}

Autonomous Ops habilita a Bits al crear uno o más _contextos_. Cada contexto define dónde Bits detecta, clasifica e investiga problemas de salud y rendimiento.

### Requisitos {#requirements}

La creación y gestión de contextos requiere los siguientes permisos:

- Bits Investigations Read
- Bits Investigations Write
- Monitors Write

Para obtener información sobre los permisos disponibles en Datadog, consulte [Permisos de roles de Datadog][9].

### Crear un contexto {#create-a-scope}

Estos pasos describen cómo crear un contexto en Datadog. También puede pedirle a Bits que cree un contexto desde [Bits Chat][6], Slack o el [Datadog MCP Server][4].

Para crear un contexto:

1. Vaya a [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}}][24] y haga clic en {{< ui >}}Create scope{{< /ui >}}.
1. Seleccione el tipo de contexto y complete sus campos:

   | Tipo de contexto | Cómo configurar |
   |---|---|
   | {{< ui >}}Watch&nbsp;parts&nbsp;of&nbsp;my&nbsp;system{{< /ui >}} | <ol><li>Ingrese etiquetas para los recursos que desea que Bits supervise.</li><li>Desmarque los tipos de recursos que desea que Bits omita.<div class="alert alert-info">Los tipos de recursos Hosts y Serverless están en versión preliminar.</div></li><li>(Opcional) Para desactivar las investigaciones automáticas, desmarque {{< ui >}}Investigate{{< /ui >}}.</li><li>(Opcional) (Versión preliminar) Para permitir que Bits cree y gestione monitores para sus servicios, active {{< ui >}}Enable Bits Managed Monitors for services{{< /ui >}}.</li></ol> |
   | {{< ui >}}Watch&nbsp;monitor&nbsp;alerts{{< /ui >}} | Ingrese una etiqueta o consulta para los monitores que desea que Bits supervise. |
   | {{< ui >}}Watch&nbsp;a&nbsp;Slack&nbsp;channel{{< /ui >}} | Seleccione el canal de Slack al que se unirá Bits. Opcionalmente, excluya monitores por etiqueta. |

1. Describa en lenguaje natural qué alertas son más importantes para su equipo. También puede agregar pasos de runbook específicos para que Bits los siga.
1. Configure Bits para publicar en uno o más canales de Slack cuando haya actividad en este contexto.
1. Haga clic en {{< ui >}}Create Scope{{< /ui >}}.

   Después de crear un contexto, Bits supervisa los monitores o el canal de Slack del contexto en busca de problemas. Bits realiza el triaje e investiga los problemas, luego crea un plan de remediación. Bits puede aplicar el plan de remediación dentro de los [guardrails][18] que usted establezca.

Para obtener información sobre cómo agregar una cuota para el uso de créditos de IA a sus contextos, consulte la sección [Administrar el uso de créditos](#manage-credit-usage).

### Ver y administrar contextos {#view-and-manage-scopes}

Para ver sus contextos, vaya a [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Scopes{{< /ui >}}][24]. Para cada contexto, la lista muestra su estado, lo que cubre, su actividad más reciente de Bits y cuántas ejecuciones tiene Bits para él. Desde la lista, puede buscar, filtrar y fijar contextos, y abrir un contexto para revisar su actividad reciente de Bits.

La página de cada contexto enumera la actividad reciente de Bits en el contexto, con el veredicto de triaje o los pasos de remediación para cada elemento. También muestra la configuración del contexto. Para cambiar la configuración de un contexto, haga clic en {{< ui >}}Edit scope{{< /ui >}}.

<div class="alert alert-info">Después de crear un contexto, no puede cambiar su tipo. Por ejemplo, si crea un contexto que supervisa alertas de monitores, no puede editarlo para que supervise partes de su sistema en su lugar. Para cubrir otros servicios, monitores o canales de Slack, cree contextos adicionales.</div>

## Administrar el uso de créditos {#manage-credit-usage}

La actividad de Autonomous Ops consume [Créditos de IA][22].

Para controlar cuántos Créditos de IA pueden usar sus contextos, establezca cuotas en [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Credit Usage{{< /ui >}}][23].

Puede establecer:

- Una cuota predeterminada que se aplica a cada contexto
- Una cuota para un contexto individual
- Una cuota total para toda la actividad de Autonomous Ops

## Revisar la actividad de Bits {#review-bits-activity}

La vista {{< ui >}}Issues{{< /ui >}} de Autonomous Ops muestra la actividad de Bits en sus contextos.

Para revisar la actividad de Bits:

1. Vaya a [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Issues{{< /ui >}}][25]. También puede hacer clic en {{< ui >}}Review issues{{< /ui >}} en un contexto en la vista {{< ui >}}Scopes{{< /ui >}}.
1. Busque el problema que desea revisar. Para restringir la lista, edite la consulta de búsqueda, haga clic en {{< ui >}}Filters{{< /ui >}} o cambie el intervalo de tiempo.
1. Haga clic en el problema para abrir la investigación. Revise la decisión de triaje, las hipótesis que probó Bits y la conclusión, que incluye la causa raíz y el impacto.
1. En {{< ui >}}Remediation{{< /ui >}}, revise los siguientes pasos de Bits. Para cada paso, apruebe la acción o siga los pasos proporcionados para resolver el problema usted mismo.
1. Después de aplicar las correcciones, haga clic en el siguiente paso {{< ui >}}Verify resolution{{< /ui >}}. Bits comprueba si el problema está resuelto. Para obtener más información, consulte [Validar que los problemas se hayan resuelto][12].
1. (Recomendado) Use los botones de pulgar hacia arriba o hacia abajo en la conclusión y los siguientes pasos para dar retroalimentación a Bits sobre la investigación.

## Prácticas recomendadas de adopción {#adoption-best-practices}

- **Comience con un contexto bien definido.** Elija los servicios de un equipo, un conjunto de monitores de producción o un canal de operaciones con un responsable claramente definido. Evite mezclar servicios no relacionados y procedimientos de respuesta durante el despliegue inicial.
- **Proporcione contexto operativo.** Describa los flujos de trabajo importantes del cliente, las comprobaciones que se deben realizar cuando se dispara una alerta y los runbooks que se deben seguir. Actualice las indicaciones del contexto cuando las investigaciones carezcan de contexto o se centren en los problemas equivocados.
- **Revise los resultados antes de ampliar la cobertura.** Compruebe si Bits prioriza los problemas significativos, respalda sus conclusiones con evidencia y propone las correcciones adecuadas. Utilice los comentarios para perfeccionar la guía y revise el uso de créditos antes de añadir contextos.

Por ejemplo, añada indicaciones para el contexto como:

> Priorice los errores de producción que afecten al proceso de pago. Revise los despliegues recientes y las dependencias ascendentes. Siga el runbook del incidente del proceso de pago e incluya los servicios afectados y el impacto en el cliente en la conclusión de la investigación.

## Preguntas frecuentes {#frequently-asked-questions}

### ¿Continúan las notificaciones de alerta existentes? {#do-existing-alert-notifications-continue}

Sí Bits clasifica las alertas junto con sus notificaciones existentes. Mantenga los procedimientos de notificación y respuesta de su equipo mientras evalúa Autonomous Ops. Si su equipo trabaja en Slack, consulte [Configurar Bits en Slack][26].

### ¿Pueden ejecutarse las investigaciones sin acciones de remediación? {#can-investigations-run-without-remediation-actions}

Sí Puede utilizar investigaciones y recomendaciones sin habilitar las acciones de infraestructura con un solo clic. Configure esas acciones cuando su equipo esté listo. Consulte [Infrastructure Actions][27] para conocer los requisitos.

### ¿Qué determina las acciones que Bits puede ejecutar? {#what-controls-which-actions-bits-can-run}

[Guardrails][18] define qué acciones de infraestructura puede ejecutar Bits, a qué recursos se aplican y quién puede aprobarlas. Una barrera de protección debe cubrir tanto la acción como su recurso de destino. Una {{< ui >}}Ask{{< /ui >}}barrera de protección  requiere la aprobación de una persona designada antes de que Bits ejecute una acción. Las indicaciones del contexto no otorgan esa autorización.

### ¿En qué se diferencia esto de las investigaciones automáticas en monitores individuales? {#how-does-this-differ-from-automatic-investigations-on-individual-monitors}

[Los contextos](#scopes) le permiten gestionar el trabajo automatizado en recursos, consultas de monitores o canales de Slack, con indicaciones compartidas para el contexto. Defina la cobertura en torno a las responsabilidades operativas de su equipo en lugar de configurar el trabajo automatizado monitor por monitor.

### ¿Qué sucede cuando un contexto alcanza su límite de créditos? {#what-happens-when-a-scope-reaches-its-credit-limit}

El contexto completa el trabajo que ya está en curso y pausa las nuevas ejecuciones hasta que aumente el límite aplicable o comience el siguiente ciclo de facturación. Para obtener instrucciones sobre cómo gestionar las cuotas, consulte [Gestionar el uso de crédito](#manage-credit-usage).

### ¿Qué sucede si Bits descarta una alerta importante o recomienda una acción inapropiada? {#what-if-bits-dismisses-an-important-alert-or-recommends-an-inappropriate-action}

Revise la alerta y la telemetría relevante según los procedimientos de respuesta de su equipo y actualice las indicaciones del contexto con la información faltante. Para las investigaciones, proporcione comentarios utilizando el [flujo de trabajo de revisión](#review-bits-activity). Si una acción propuesta es inapropiada, no la apruebe; siga los procedimientos de su equipo para resolver el problema.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_detection/
[2]: /es/bits_ai/bits_investigation/
[3]: /es/bits_ai/bits_remediation/
[4]: /es/mcp_server/
[6]: /es/bits_ai/bits_chat/
[7]: /es/monitors/configuration/
[9]: /es/account_management/rbac/permissions/
[12]: /es/bits_ai/bits_remediation/#validate-that-issues-are-resolved
[16]: /es/bits_ai/bits_remediation/#enable-automatic-code-fixes
[18]: /es/bits_ai/bits_remediation/guardrails/
[19]: /es/integrations/slack/
[20]: /es/bits_ai/bits_remediation/infrastructure_actions/#kubernetes-actions
[21]: /es/bits_ai/bits_remediation/infrastructure_actions/#aws-actions
[22]: /es/account_management/billing/ai_credits/
[23]: https://app.datadoghq.com/bits/settings/usage
[24]: https://app.datadoghq.com/bits/autonomous-ops/scopes
[25]: https://app.datadoghq.com/bits/autonomous-ops/activity
[26]: /es/bits_ai/bits_chat/usage/#slack
[27]: /es/bits_ai/bits_remediation/infrastructure_actions/