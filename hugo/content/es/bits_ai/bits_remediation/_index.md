---
aliases:
- /es/bits_ai/bits_ai_sre/remediate_issues/
- /es/bits_ai/bits_investigation/remediate_issues/
- /es/bits_ai/bits_ai_sre/take_action/
- /es/bits_ai/bits_investigation/take_action/
description: Aprenda cómo Bits proporciona pasos de remediación accionables para investigaciones
  de causa raíz.
further_reading:
- link: https://www.datadoghq.com/blog/bits-ai-autonomous-ops/
  tag: Blog
  text: Encuentre y solucione problemas de producción de forma autónoma con Bits AI
- link: https://www.datadoghq.com/blog/bits-autonomous-operations-infrastructure/
  tag: Blog
  text: Solucione problemas de infraestructura automáticamente con Bits Autonomous
    Operations
site_support_id: bits_remediation
title: Bits Remediation
---
## Descripción general de Bits Remediation {#overview-of-bits-remediation}

Bits Remediation ayuda a los ingenieros de guardia, SRE y equipos de plataforma a actuar sobre la causa raíz que [Bits Investigation][1] encuentra. A partir de una investigación, Bits puede generar correcciones de código, ejecutar acciones de triaje y tomar medidas en su infraestructura. Los administradores controlan qué acciones puede tomar Bits y quién debe aprobarlas. Después de que usted aprueba y aplica los cambios, Bits verifica que el problema esté resuelto.

Por ejemplo, Bits podría rastrear el aumento en las tasas de error hasta una implementación de Kubernetes defectuosa. Desde la investigación, puede usar Bits para abrir un incidente, revertir la implementación y generar una solicitud de extracción que solucione el error subyacente. Después, Bits puede verificar que las tasas de error hayan vuelto a la normalidad.

Esta imagen muestra un plan de remediación de Bits Investigation con los siguientes pasos sugeridos:

{{< img src="bits_ai/bits_remediation/remediation_plan.png" alt="Un plan de remediación de Bits Investigation con cinco pasos sugeridos: declarar un incidente, actualizar una implementación de Kubernetes, crear un ticket de Jira, corregir el código y verificar la resolución, la cual está marcada como completada. Debajo, el estado del problema muestra Resolved después de que el monitor regresó a OK." style="width:100%;" >}}

## Correcciones de código automáticas {#automatic-code-fixes}

Bits se integra con [Bits Code][2] para generar correcciones de código como parte del plan de remediación para una investigación. Bits Code se conecta a su proveedor de código fuente para crear, actualizar e iterar en solicitudes de extracción listas para producción, basadas en problemas existentes detectados por Datadog. Esto le permite resolver problemas con causas raíz relacionadas con el código directamente desde una investigación.

### Habilitar correcciones de código automáticas {#enable-automatic-code-fixes}

Para habilitar las correcciones de código:

1. [Configure Bits Code][3].
1. (Opcional) Para que Bits abra solicitudes de extracción por usted, habilite [auto-push][4]. De forma predeterminada, usted crea la solicitud de extracción a partir de la corrección sugerida.

   Después de que Bits determina una causa raíz relacionada con el código para un problema, Bits genera automáticamente una corrección de código sugerida.

### Deshabilitar correcciones de código automáticas {#disable-automatic-code-fixes}

De forma predeterminada, cuando Bits Code está configurado, Bits genera automáticamente correcciones de código para investigaciones con causas raíz relacionadas con el código.

Para generar correcciones de código manualmente en su lugar:
* Deshabilite la generación automática de correcciones de código en [{{< ui >}}Settings{{< /ui >}}][5].

### Revisar y aprobar correcciones de código {#review-and-approve-code-fixes}

Para revisar y aprobar correcciones de código de una investigación:

1. Vaya a {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Investigations{{< /ui >}} y abra la investigación de destino.
1. En la investigación, bajo {{< ui >}}Next Steps{{< /ui >}}, revise la corrección de código sugerida:
   {{< img src="bits_ai/bits_remediation/code_fix.png" alt="Una corrección de código sugerida en Next Steps con un resumen de los cambios, un diff de login_controller.rb y botones para crear una solicitud de extracción o ver la sesión en Bits Code" style="width:100%;" >}}
1. (Opcional) Chatee con Bits dentro de la sesión de código para actualizar la corrección de código sugerida.
1. Si [auto-push][4] está deshabilitado, cree la solicitud de extracción a partir de la corrección sugerida.
1. Revise y fusione la solicitud de extracción cuando esté listo.

## Acciones de triaje {#triage-actions}

Durante una investigación, Bits extrae contexto relevante de la investigación y de sus integraciones conectadas para rellenar previamente mensajes de Slack, descripciones de incidentes y metadatos de tickets. Esto reduce el esfuerzo manual, ayuda a garantizar la coherencia y acelera el tiempo de respuesta.

### Acciones de triaje admitidas {#supported-triage-actions}

Las acciones de triaje admitidas incluyen:

- Envío de mensajes de Slack
- Crear incidentes en Datadog y PagerDuty
- Enviar avisos a ingenieros mediante Datadog On-Call
- Crear elementos de trabajo en Datadog Work Management
- Abrir tickets de Jira

### Ejecutar acciones de triaje {#run-triage-actions}

Para ejecutar acciones de triaje desde una investigación:
1. Vaya a {{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Investigations{{< /ui >}} y abra la investigación de destino.
1. En la investigación, en {{< ui >}}Next Steps{{< /ui >}}, revise y ejecute la acción de triaje.

## Acciones de infraestructura {#infrastructure-actions}

{{< callout url="https://www.datadoghq.com/product-preview/bits-autonomous-operations-preview-capabilities/" >}}
  La remediación autónoma y las acciones de AWS están en vista previa. Haga clic en <strong>Request Access</strong> para unirse al programa de vista previa.
{{< /callout >}}

Durante una investigación, Bits puede recomendar acciones de remediación para realizar en su infraestructura, como revertir una implementación de Kubernetes, reiniciar una instancia de EC2 o invocar una función de AWS Lambda. Una acción de infraestructura puede resolver una causa raíz relacionada con la infraestructura o reducir el impacto de un problema mientras trabaja en una solución a más largo plazo. Para obtener más información sobre las acciones disponibles, consulte el [Action Catalog][6].

### Modos de remediación {#remediation-modes}

Bits admite los siguientes modos para las acciones de infraestructura:

- **Recomendaciones manuales**: desde la sección {{< ui >}}Next Steps{{< /ui >}} de una investigación, copie el comando sugerido (por ejemplo, un comando `kubectl patch`) y ejecútelo en su propia CLI.
- **Acciones de un solo clic**: desde la sección {{< ui >}}Next Steps{{< /ui >}} de una investigación, haga clic en {{< ui >}}Approve{{< /ui >}} para permitir que Bits ejecute la acción de remediación sugerida directamente desde el contexto de la investigación. También puede configurar notificaciones de Slack para aprobar la acción de remediación desde Slack. Las acciones de un solo clic están disponibles para la infraestructura de Kubernetes y AWS (vista previa). Bits puede ejecutar una acción de infraestructura solo cuando un [guardrail][9] cubre la acción y el recurso al que se dirige. Para obtener información sobre cómo habilitar las acciones de infraestructura de un solo clic, consulte [Infrastructure Actions][7].

  {{< img src="bits_ai/bits_remediation/kubernetes_action_approve.png" alt="Un paso de remediación de Kubernetes sugerido que aplica parches a la misma implementación en cuatro clústeres de producción, con un botón Approve para cada parche" style="width:100%;" >}}

- **Remediación autónoma (vista previa)**: cuando un {{< ui >}}Allow{{< /ui >}} [guardrail][9] cubre una acción y el recurso al que se dirige, Bits realiza la acción por sí mismo, sin esperar la aprobación humana. Si el guardrail tiene un canal de Slack configurado, Bits publica una notificación allí cada vez que realiza una acción sin aprobación. Cada acción autónoma también se registra en [Action History][8].

## Validar que los problemas se hayan resuelto {#validate-that-issues-are-resolved}

Bits puede verificar si una acción de remediación se aplicó correctamente y si el problema original se resolvió:

{{< img src="bits_ai/bits_remediation/verify_resolution.png" alt="Un paso completado de Verify resolution con el estado del problema Resolved, que explica que el monitor volvió a OK y muestra un gráfico de la tasa de error que regresó a los niveles de referencia" style="width:100%;" >}}

Para verificar que los problemas se hayan resuelto:
* En la investigación objetivo, haga clic en {{< ui >}}Verify Resolution{{< /ui >}}.

Si verifica justo después de que se ejecute una acción, el estado podría mostrar **Not resolved yet** mientras los errores previos a la corrección sigan en esa ventana. Espere a que el monitor relacionado se recupere, luego haga clic en {{< ui >}}Check Again{{< /ui >}}.

## Revisar historial de acciones {#review-action-history}

[{{< ui >}}Action History{{< /ui >}}][8] en Bits Settings es un registro auditable de cada acción que Bits ha tomado, incluidas las acciones de triaje y las acciones de infraestructura. Filtre la lista por acción, integración o investigación, y haga clic en una acción para ver:

- **Detalles de ejecución**: el estado, la hora de inicio y finalización, la duración y la conexión utilizada.
- **Contexto y política**: el guardrail que cubrió la acción y quién la inició.
- **Investigación original**: la causa raíz y el impacto que llevaron a la acción, con un enlace a la investigación.

[1]: /es/bits_ai/bits_investigation/
[2]: /es/bits_ai/bits_code/
[3]: /es/bits_ai/bits_code/setup/
[4]: /es/bits_ai/bits_code/setup/#enable-auto-push
[5]: https://app.datadoghq.com/bits/settings/integrations
[6]: /es/actions/actions_catalog/
[7]: /es/bits_ai/bits_remediation/infrastructure_actions/
[8]: https://app.datadoghq.com/bits/settings/action-history
[9]: /es/bits_ai/bits_remediation/guardrails/

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}