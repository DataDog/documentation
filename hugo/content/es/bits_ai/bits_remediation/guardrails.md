---
description: Defina qué acciones de corrección puede tomar Bits, dónde se aplican
  y quién debe aprobarlas.
further_reading:
- link: https://www.datadoghq.com/blog/bits-autonomous-operations-infrastructure/
  tag: Blog
  text: Solucione problemas de infraestructura automáticamente con Bits Autonomous
    Operations
site_support_id: bits_remediation
title: Bits Guardrails
---
Las barreras de protección permiten a los administradores definir qué acciones de corrección puede tomar Bits, dónde se aplican esas acciones y quién debe aprobarlas. Por ejemplo, una barrera de protección {{< ui >}}Ask{{< /ui >}} para `rollbackDeployment` con alcance a `service:checkout` notifica a los aprobadores predefinidos antes de que Bits revierta una implementación para el servicio de pago.

Bits puede tomar una acción de corrección solo cuando una barrera de protección cubre tanto la acción como el recurso al que apunta. Si ninguna barrera de protección cubre una acción, Bits puede recomendar la acción, pero no puede ejecutarla. Para obtener más información sobre cómo habilitar a Bits para que tome medidas en su infraestructura, consulte [Infrastructure Actions][5].

Las barreras de protección autorizan acciones a través de [Execution Policies][2]. Cuando crea una barrera de protección {{< ui >}}Ask{{< /ui >}}, Datadog crea automáticamente una política de ejecución `[Bits Guardrail]` correspondiente.

## Requisitos {#requirements}

- La creación de barreras de protección requiere los permisos `guardrails_read` y `guardrails_write`. Habilítelas en [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Roles{{< /ui >}}][3].
- Para aprobar las acciones cubiertas por las barreras de protección, los aprobadores necesitan los permisos `bits_investigations_write` y `guardrails_read` en su rol. Los aprobadores también deben estar nombrados en la barrera de protección {{< ui >}}Ask{{< /ui >}}, ya sea como usuario o a través de un equipo o rol.

## Crear una barrera de protección {#create-a-guardrail}

Para crear una barrera de protección:

1. Vaya a [{{< ui >}}Bits Guardrails{{< /ui >}}][1] y haga clic en {{< ui >}}Create Guardrail{{< /ui >}}.
1. Seleccione el tipo de infraestructura sobre el que desea actuar.
1. Seleccione una o más acciones disponibles para que la barrera de protección las cubra. Por ejemplo, para una integración de Kubernetes, puede seleccionar acciones como revertir implementaciones y aplicar parches o eliminar objetos de Kubernetes.
1. Agregue etiquetas que identifiquen los recursos a los que se aplica la barrera de protección, como `service:checkout`. Para obtener información sobre cómo funcionan juntas varias etiquetas, consulte la sección [Acerca de la selección de recursos con etiquetas](#about-targeting-resources-with-tags).
1. Para las acciones y el contexto seleccionados, decida cuándo puede actuar Bits:
   - {{< ui >}}Allow{{< /ui >}}: Bits puede realizar la acción sin aprobación.
   - {{< ui >}}Ask{{< /ui >}}: Requiere la aprobación del usuario antes de que Bits ejecute acciones. Elija al menos un equipo, rol o persona que pueda aprobar.
   - {{< ui >}}Deny{{< /ui >}}: Bits puede recomendar una acción, pero no puede ejecutarla.
1. (Opcional) Seleccione el espacio de trabajo y el canal de Slack donde Bits publica mensajes. Esto requiere la [integración de Slack][4]. Para un canal privado, invite primero a la aplicación de Datadog al canal.

   La forma en que Bits utiliza el canal depende del tipo de barrera de protección:
   - Para una barrera de protección {{< ui >}}Ask{{< /ui >}}, active {{< ui >}}Notify when approval is needed{{< /ui >}}. Bits publica solicitudes de aprobación en el canal. Para aprobar desde Slack, cada aprobador debe vincular su cuenta de Slack a Datadog.
   - Para una barrera de protección {{< ui >}}Allow{{< /ui >}}, Bits publica una notificación en el canal cuando realiza una acción sin aprobación.
1. En el paso de revisión, ingrese un nombre para la barrera de protección y luego guárdela.

## Acerca de la selección de recursos con etiquetas {#about-targeting-resources-with-tags}

Las etiquetas que agrega a una barrera de protección definen su contexto.

Las etiquetas para las barreras de protección tienen los siguientes requisitos:

- Las etiquetas deben coincidir exactamente con las etiquetas del recurso en Datadog. Si las etiquetas no coinciden exactamente, el recurso de destino no estará cubierto por la barrera de protección.
- No se admiten comodines.

Cuando agrega dos o más etiquetas, Bits utiliza la siguiente lógica para seleccionar los recursos:

- Si las etiquetas tienen la misma clave pero valores diferentes, la barrera de protección se aplica a los recursos que tienen _cualquiera_ de los valores. Por ejemplo, si incluye las etiquetas `env:staging` y `env:prod`, la barrera de protección se aplica a los recursos en `staging` o `prod`.
- Si las etiquetas tienen claves diferentes, la barrera de protección se aplica solo a los recursos que tienen _todas_ las etiquetas. Por ejemplo, si incluye las etiquetas `service:checkout` y `kube_deployment:checkout`, la barrera de protección se aplica solo a los recursos que tienen ambas etiquetas.

## Acerca de las barreras de protección superpuestas {#about-overlapping-guardrails}

Si más de una barrera de protección cubre la misma acción y el mismo recurso, se aplica la barrera de protección más restrictiva. {{< ui >}}Deny{{< /ui >}} tiene prioridad sobre {{< ui >}}Ask{{< /ui >}} y {{< ui >}}Ask{{< /ui >}} tiene prioridad sobre {{< ui >}}Allow{{< /ui >}}. Si más de una barrera de protección {{< ui >}}Ask{{< /ui >}} cubre la misma acción y el mismo recurso, cualquier aprobador nombrado en cualquiera de esas barreras de protección puede aprobar la acción.

Por ejemplo, suponga que una barrera de protección {{< ui >}}Deny{{< /ui >}} se aplica al contexto `env:prod` y otra barrera de protección {{< ui >}}Ask{{< /ui >}} se aplica al contexto `service:checkout` y `env:prod`. Para los recursos `checkout` en `prod`, se aplica la barrera de protección {{< ui >}}Deny{{< /ui >}}.

[1]: https://app.datadoghq.com/bits/settings/guardrails
[2]: /es/actions/execution_policies/
[3]: https://app.datadoghq.com/organization-settings/roles
[4]: /es/integrations/slack/
[5]: /es/bits_ai/bits_remediation/infrastructure_actions/

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}