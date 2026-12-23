---
description: Aprenda en qué se diferencian los Baseline Monitors y Bits Detection,
  y cómo usarlos juntos.
further_reading:
- link: /monitors/baseline_monitors/
  tag: Documentación
  text: Baseline Monitors
- link: /bits_ai/bits_detection/
  tag: Documentación
  text: Bits Detection
title: Compare Baseline Monitors y Bits Detection
---
## Descripción general {#overview}

[Baseline Monitors][1] y [Bits Detection][2] crean monitores para usted automáticamente:

- **Baseline Monitors**: Datadog aplica las mismas reglas deterministas a cada servicio de APM dentro del contexto, por lo que cada servicio recibe una cobertura mínima uniforme.
- **Bits Detection**: Bits utiliza razonamiento de IA para decidir qué monitorear. Identifica puntos de conexión críticos, establece la lógica de detección a partir del comportamiento en producción y mantiene esa cobertura actualizada a medida que sus servicios cambian. También monitorea recursos más allá de APM, como hosts y funciones serverless.

Puede usar ambas funciones al mismo tiempo. Con ambas funciones, cada servicio dentro del contexto obtiene una cobertura base, y Bits Detection añade cobertura para los puntos de conexión que identifica como críticos.

## Comparación de funciones {#feature-comparison}

| | Baseline Monitors | Bits Detection |
|---|---|---|
| Tipos de recursos | Servicios de APM | Servicios de APM, hosts y funciones serverless |
| Qué monitorea | Cada punto de entrada de cada servicio dentro del contexto | Los puntos de conexión que Bits identifica como críticos para sus usuarios y su negocio |
| Monitores por punto de conexión | Tasa de errores, latencia y tráfico bajo | Tasa de errores, latencia y tráfico bajo, además de monitores de anomalías a nivel de servicio y Watchdog |
| Cómo habilitarlo | [Monitor Settings][3] | Un contexto de Autonomous Ops |
| Notifications | Se crean como borradores de forma predeterminada. Un monitor envía notificaciones después de que usted lo publica. | Se crean como monitores publicados. Las Alerts pueden iniciar investigaciones de Bits automáticamente. |
| Sus ediciones | Datadog conserva sus cambios. | Datadog reemplaza sus cambios con su propia configuración. |
| Monitores eliminados | No puede eliminarlos. Reduzca el contexto para que Datadog los elimine. | Se crean de nuevo en la siguiente actualización si el punto de conexión sigue siendo crítico. |
| Costo | Incluido sin costo adicional. | Consume [AI Credits][4]. |

**Nota**: Cada función crea sus propios monitores. Un punto de conexión que cubren ambas funciones puede tener dos conjuntos de monitores.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/monitors/baseline_monitors/
[2]: /es/bits_ai/bits_detection/
[3]: /es/monitors/baseline_monitors/#enable-baseline-monitors
[4]: /es/account_management/billing/ai_credits/