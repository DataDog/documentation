---
description: Utilice Product Analytics y Session Replay juntos para identificar por
  qué los usuarios abandonan sus embudos de conversión y verificar las correcciones.
further_reading:
- link: https://docs.datadoghq.com/real_user_monitoring/session_replay/
  tag: Documentación
  text: Session Replay
- link: https://docs.datadoghq.com/product_analytics/
  tag: Documentación
  text: Product Analytics
title: Diagnostique los abandonos en el embudo con Session Replay
---
## Descripción general {#overview}

Los embudos de conversión muestran dónde abandonan los usuarios, pero no siempre por qué. La causa raíz puede ser un problema de diseño, una superposición de terceros o un problema de renderizado en ciertos dispositivos. Estos problemas no aparecen en los registros de errores y son difíciles de reproducir sin recrear las condiciones exactas.

Esta guía recorre un flujo de trabajo para diagnosticar los abandonos en el embudo combinando [Product Analytics][1] con [Session Replay][2]. Product Analytics permite acotar qué usuarios abandonan el embudo, mientras que Session Replay le muestra exactamente lo que encontraron.

## Detecte la caída en Product Analytics {#spot-the-drop-in-product-analytics}

En este ejemplo, un embudo en Product Analytics rastrea cada paso de una página de destino de campaña: página de destino, clic en CTA, finalización del flujo y conversión.

{{< img src="real_user_monitoring/session_replay/guides/spot-the-drop.png" alt="Un gráfico de embudo en Product Analytics que muestra cómo la tasa de conversión cae de aproximadamente el 60 % al 35 % durante un período de cinco días en el paso de la página de destino" style="width:100%;" >}}

En los últimos cinco días, la conversión desde la página de destino hasta el paso de CTA cayó de aproximadamente 60 % a 35 %. Los pasos posteriores son estables, lo que aísla el problema: los usuarios están abandonando la página de destino sin hacer clic en el botón.

## Segmente para aislar a la población afectada {#segment-to-isolate-the-affected-population}

Segmente el embudo por tipo de dispositivo y región para identificar un patrón.

{{< img src="real_user_monitoring/session_replay/guides/shopist-dropoffs.png" alt="Un gráfico de embudo segmentado por tipo de dispositivo que muestra una conversión estable en escritorio junto con un abandono significativo para los usuarios de dispositivos móviles y tabletas en el paso de la página de destino" style="width:100%;" >}}

La conversión en escritorio no ha cambiado. La caída se concentra entre los usuarios de dispositivos móviles y tabletas en una sola región de la UE. Esto define una cohorte bien delimitada, pero el embudo por sí solo no puede explicar qué encontraron esos usuarios en la página.

## Vea las sesiones afectadas en Session Replay {#watch-the-affected-sessions-in-session-replay}

Desde el embudo, vaya directamente a Session Replay para ver las sesiones filtradas por la cohorte afectada. Antes de ver las repeticiones, busque sesiones marcadas con señales de dead click y rage click, [señales de frustración][3] que pueden indicar dónde se produce la fricción.

{{< img src="real_user_monitoring/session_replay/guides/affected-sessions.png" alt="Una sesión de Session Replay en un dispositivo móvil que muestra la página de destino de un minorista de muebles, donde un banner de consentimiento de cookies se superpone al botón principal de llamada a la acción" style="width:100%;" >}}

En este ejemplo, la repetición muestra el botón de CTA oculto debajo de un banner de consentimiento de cookies activado por una regulación de privacidad regional. El usuario lee la página, no descarta el banner, no ve un siguiente paso claro y se va. Algunas repeticiones adicionales confirman el patrón, y ninguna muestra errores o problemas de rendimiento. Este es un problema puramente visual: invisible para la telemetría e imposible de reproducir sin igualar las condiciones exactas del dispositivo y la región.

En las sesiones más largas cuya causa raíz no es evidente de inmediato, los resúmenes de repetición generados por IA pueden destacar los principales puntos de fricción sin necesidad de ver la repetición completa.

## Comparta la evidencia y verifique la corrección {#share-the-evidence-and-verify-the-fix}

Comparta un enlace de repetición con marca de tiempo en el momento exacto en que el banner cubre el CTA. Esto le da a ingeniería un informe concreto y reproducible en lugar de un informe vago sobre la caída en la conversión.

Después de implementar la corrección, monitoree el mismo embudo para confirmar que las tasas de clics de la cohorte afectada vuelvan al nivel de referencia.

## Flujo de trabajo repetible para el diagnóstico de embudos {#repeatable-workflow-for-funnel-diagnosis}

Utilice este flujo de trabajo siempre que cambien los resultados de un embudo y la causa no sea clara de inmediato:

1. Detecte la caída en Product Analytics e identifique el paso afectado.
2. Segmente el embudo por dispositivo, región, navegador u otros atributos para aislar quién está afectado.
3. Vea las sesiones de Session Replay de la cohorte afectada.
4. Identifique la causa raíz a partir de lo que observa en las sesiones.
5. Comparta la repetición con el equipo responsable de la corrección, luego verifique la recuperación en el mismo embudo.

Este enfoque se aplica a diferentes tipos de embudos:

- **Onboarding**: Los usuarios abandonan el proceso en "connect your first integration". Las repeticiones muestran que se encuentran con un modal de permisos que no entienden y cierran la pestaña en lugar de otorgar el acceso.
- **Checkout**: La tasa de finalización disminuye en un navegador específico. Las repeticiones revelan que el iframe de un proveedor de pagos no se carga, dejando un formulario en blanco sin mensaje de error.
- **Adopción de funciones**: La adopción de una nueva función se estanca después del lanzamiento. Las repeticiones muestran a los usuarios abriéndola, encontrándose con un estado vacío sin orientación y cerrándola de inmediato.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/product_analytics/
[2]: /es/session_replay/
[3]: /es/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=browser