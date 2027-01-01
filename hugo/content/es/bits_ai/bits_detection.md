---
description: Aprenda cómo Bits Detection identifica de forma autónoma los servicios
  críticos y gestiona la cobertura de seguimiento a medida que su sistema evoluciona.
further_reading:
- link: https://www.datadoghq.com/blog/bits-detection/
  tag: Blog
  text: Haga un seguimiento de forma autónoma de las degradaciones impactantes con
    Bits Detection
- link: https://www.datadoghq.com/blog/bits-ai-autonomous-ops/
  tag: Blog
  text: Encuentre y solucione problemas de producción de forma autónoma con Bits AI
title: Bits Detection
---
{{< callout url="#" btn_hidden="true" header="false">}}
  Bits Detection está en versión preliminar. Comuníquese con su representante de Datadog para solicitar acceso.
{{< /callout >}}

## Descripción general {#overview}

Monitoree las desviaciones de cobertura a medida que los ingenieros agregan puntos de conexión, mueven dependencias y cambian los flujos de usuario. Un servicio puede parecer saludable en el nivel superior mientras una ruta crítica está fallando. Bits Detection identifica qué puntos de conexión necesitan cobertura, establece la lógica de detección a partir del comportamiento de producción observado y mantiene esa cobertura actualizada. Sus monitores existentes permanecen en su lugar y Bits Detection trabaja junto a ellos.

Bits Detection administra el seguimiento en tres etapas:

- **Identificar recursos críticos**: Bits Detection evalúa los servicios y recursos compatibles para determinar qué puntos de conexión, dependencias o flujos son probablemente importantes para sus usuarios y su negocio.
- **Detectar degradaciones significativas**: Bits Detection crea y ajusta seguimientos administrados para recursos críticos.
- **Adaptarse a medida que los servicios cambian**: Bits Detection mantiene el seguimiento alineado con la producción al reevaluar la criticidad de los recursos, la cobertura de seguimiento y el comportamiento de las alertas a medida que sus servicios evolucionan.

Bits Detection es la etapa de detección de [Bits Autonomous Operations][6] (Autonomous Ops). Cuando Bits Detection marca un problema, Bits lo clasifica y, si requiere acción, lo investiga con [Bits Investigation][4] y lo aborda con [Bits Remediation][9].

## Habilitar Bits Detection {#enable-bits-detection}

Usted habilita Bits Detection creando un contexto de Autonomous Ops. Cuando usted crea un contexto, Bits Detection aprovisiona el monitoreo para los recursos de infraestructura en el contexto. Para los servicios, Bits aprovisiona el monitoreo cuando usted activa la opción Bits Managed Monitors en el contexto.

Para obtener información sobre cómo crear contextos, consulte [Crear un contexto][7].

## Permisos {#permissions}

Bits Detection utiliza los permisos existentes de control de acceso basado en roles (RBAC) de Datadog. No existen permisos específicos para Bits Detection.

| Acción | Permisos requeridos |
|:------------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------- |
| Ver contextos de Autonomous Ops y detalles del contexto | Bits Investigations Read (`bits_investigations_read`) |
| Ver puntos de conexión críticos | APM Read (`apm_read`) |
| Ver monitores de Bits Detection | Monitors Read (`monitors_read`) |
| Habilitar, editar, renombrar o eliminar la cobertura de detección para un contexto, incluido auto-investigate | Bits Investigations Write (`bits_investigations_write`) y Monitors Write (`monitors_write`) |
| Marcar un punto de conexión como crítico o no crítico | APM Read (`apm_read`) y Monitors Write (`monitors_write`) |
| Configurar o cambiar las notificaciones de alerta para un contexto | Monitor Configuration Policy Write (`monitor_config_policy_write`) |

Para configurar notificaciones mientras habilita o edita un contexto, necesita Monitor Configuration Policy Write además de Bits Investigations Write y Monitors Write.

Para obtener detalles sobre la asignación de permisos a roles, consulte [Access Control][12].

## Revise la actividad de Bits {#review-bits-activity}

Para revisar los contextos donde Bits está activo, vaya a [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Scopes{{< /ui >}}][5]. Abra un contexto para revisar su actividad reciente de Bits y su configuración. Para obtener más información, consulte [Ver y administrar contextos][8].

## Administre las notificaciones de Bits Detection {#manage-bits-detection-notifications}

Los seguimientos de Bits Detection están ajustados al comportamiento de producción, no a umbrales estáticos. Utilice reglas de notificación de alertas para dirigir las alertas a los equipos correctos.

La creación o edición de una regla de notificación requiere el permiso Monitor Configuration Policy Write. Para obtener más detalles, consulte la sección [Permisos](#permissions).

Para configurar una regla, vaya a la [descripción general de monitoreo de servicios][2] y haga clic en {{< ui >}}Set Up Alert Notification Rules{{< /ui >}}.

1. En {{< ui >}}Match notifications with specific tags{{< /ui >}}, revise la consulta. Datadog completa previamente la regla con etiquetas para el servicio seleccionado y los seguimientos administrados por Bits Detection. Puede filtrar aún más.
1. En {{< ui >}}Choose routing conditions and recipients{{< /ui >}}, seleccione {{< ui >}}Manual Routing{{< /ui >}} o {{< ui >}}Dynamic Routing{{< /ui >}}.
1. Agregue los destinatarios que deben recibir las notificaciones de seguimientos coincidentes.
1. Asigne un nombre a la regla.
1. Defina los permisos para la regla.
1. Haga clic en {{< ui >}}Create Rule{{< /ui >}}.

La regla de notificación se aplica a los seguimientos que coinciden con la consulta de etiquetas. El panel lateral muestra cuántos seguimientos coinciden con la regla y enumera ejemplos de seguimientos coincidentes.

## Ayude a Bits a aprender {#help-bits-learn}

Utilice los comentarios y la orientación para ajustar cómo Bits detecta y maneja los problemas en su entorno. Puede marcar alertas como útiles o ruidosas, actualizar qué puntos de conexión se consideran críticos, dar orientación a Bits para un contexto y proporcionar comentarios sobre las investigaciones que siguen.

### Proporcione comentarios sobre una alerta {#provide-feedback-on-an-alert}

1. Abra la alerta de Bits Detection.
1. En el aviso de comentarios, haga clic en {{< ui >}}Yes{{< /ui >}} si Bits debería haberle alertado, o haga clic en {{< ui >}}No, Because…{{< /ui >}} si no debería haberlo hecho.
1. Si hizo clic en {{< ui >}}No, Because…{{< /ui >}}, seleccione un motivo.
1. Haga clic en {{< ui >}}Send Feedback{{< /ui >}}.

### Proporcione comentarios sobre la criticidad del recurso {#provide-feedback-on-resource-criticality}

Bits Detection utiliza la criticidad para determinar qué recursos deben tener cobertura de seguimiento administrado. Desde la [descripción general del servicio monitoring][2], haga clic en {{< ui >}}Mark as Not Critical{{< /ui >}} junto a un punto de conexión que no debería tener cobertura crítica, o en {{< ui >}}Add a New Endpoint{{< /ui >}} para marcar uno como crítico.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: https://app.datadoghq.com/apm/services
[4]: /es/bits_ai/bits_investigation/
[5]: https://app.datadoghq.com/bits/autonomous-ops/scopes
[6]: /es/bits_ai/bits_autonomous_operations/
[7]: /es/bits_ai/bits_autonomous_operations/#create-a-scope
[8]: /es/bits_ai/bits_autonomous_operations/#view-and-manage-scopes
[9]: /es/bits_ai/bits_remediation/
[10]: https://app.datadoghq.com/bits/settings/memories
[11]: /es/bits_ai/bits_investigation/knowledge_sources/#feedback-and-memories
[12]: /es/account_management/rbac