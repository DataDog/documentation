---
description: Configuración específica de la integración, controles de acceso y comportamiento
  para las acciones que funcionan con servicios de terceros.
disable_toc: false
further_reading:
- link: /actions/connections/
  tag: Documentación
  text: Conexiones
- link: /actions/actions_catalog/
  tag: Documentación
  text: Action Catalog
- link: /actions/private_actions/
  tag: Documentación
  text: Private Actions
title: Acciones de integración
---
## Descripción general {#overview}

Muchas acciones en Workflow Automation y App Builder interactúan con servicios de terceros, como publicar un mensaje en Slack. Cada integración maneja la autenticación y el acceso de manera diferente.

## Autenticación y autorización {#authentication-and-authorization}

Cada acción de integración depende de dos cosas:

Autenticación
: Las credenciales que utiliza una acción para iniciar sesión en el servicio. Las credenciales provienen del mosaico de integración, una [conexión][1] o una [conexión de integración][2], que vincula las credenciales del mosaico de integración con los controles de acceso de una conexión.

Autorización
: Qué usuarios de Datadog pueden ejecutar qué acciones y sobre qué objetivos. Cuando una acción utiliza credenciales de un mosaico de integración, cualquier persona que pueda usar las acciones de esa integración en Workflows o App Builder puede ejecutarla. Algunas integraciones también admiten [Execution Policies][3] para un control más preciso, como limitar las acciones a canales privados específicos de Slack.

## Integraciones disponibles {#available-integrations}

| Integración | Autenticación | Controles de acceso |
|---|---|---|
| [Slack][4] | Mosaico de integración de Slack | Políticas de ejecución de Slack para canales privados |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/actions/connections/
[2]: /es/actions/connections/integration/
[3]: /es/actions/execution_policies/
[4]: /es/actions/integrations/slack/