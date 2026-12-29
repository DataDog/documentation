---
aliases:
- /es/monitors/faq/what-are-recovery-thresholds
description: Configure los umbrales de recuperación para añadir condiciones a la recuperación
  de un monitor desde estados de alerta y reducir el ruido causado por las alertas
  intermitentes.
further_reading:
- link: /monitors/types/metric/
  tag: Documentación
  text: Monitor de métricas
- link: /monitors/types/log/
  tag: Documentación
  text: Monitor de registros
title: Umbrales de recuperación
---
## Definición {#definition}

Los umbrales de recuperación son opcionales y se añaden a un monitor para establecer una condición adicional para su recuperación de estados de alerta o advertencia.

Los umbrales de recuperación están disponibles para monitores de métricas basados en umbrales y para monitores creados en la plataforma de eventos de Datadog, como los monitores de [Log][2], [APM Trace Analytics][3], [Audit Trail][4], [CI][5], [Error Tracking][6], [Event][7] y [RUM][8].

## Comportamiento {#behavior}

El umbral de recuperación añade una condición a la recuperación del monitor, de modo que este solo entra en estado recuperado una vez que ha **cruzado** el umbral de recuperación. Si no se establece ningún umbral de recuperación, el monitor se recupera siempre que las condiciones de alerta ya no se cumplan.

El umbral de recuperación se satisface cuando se cumple la condición de recuperación. La condición de recuperación varía según la condición de alerta:

| Condición de alerta    | Condición de recuperación          |
|--------------------|-----------------------------|
| > umbral de alerta  | <= umbral de recuperación de alerta |
| >= umbral de alerta | < umbral de recuperación de alerta  |
| < umbral de alerta  | >= umbral de recuperación de alerta |
| <= umbral de alerta | > umbral de recuperación de alerta  |

## Caso de uso {#use-case}

Los umbrales de recuperación reducen el ruido provocado por un monitor que cambia constantemente de estado. Esto puede aumentar la confianza en que, tras la recuperación, la métrica que activa la alerta se ha recuperado y el problema está resuelto.

## Cómo configurar los umbrales de recuperación {#how-to-set-up-recovery-thresholds}

### Interfaz de usuario del sitio web {#website-ui}

Establezca el umbral de recuperación de alerta o advertencia al crear un monitor en {{< ui >}}Set alert conditions{{< /ui >}} > {{< ui >}}Advanced Options{{< /ui >}}.

### API {#api}

Cuando [cree/edite un monitor a través de la API][1], utilice los atributos `critical_recovery` y `warning_recovery` en el atributo `options.thresholds` de su monitor JSON:

```text
"thresholds": {
                "critical": 80,
                "warning": 60,
                "critical_recovery": 70,
                "warning_recovery": 50
              }
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/api/v1/monitors/
[2]: /es/monitors/types/log/
[3]: /es/monitors/types/apm/?tab=traceanalytics
[4]: /es/monitors/types/audit_trail/
[5]: /es/monitors/types/ci/
[6]: /es/monitors/types/error_tracking/
[7]: /es/monitors/types/event/
[8]: /es/monitors/types/real_user_monitoring/