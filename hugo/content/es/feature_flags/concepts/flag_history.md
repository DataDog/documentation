---
aliases:
- /es/feature_flags/history
description: Rastree y administre el historial de sus marcadores
further_reading:
- link: /getting_started/feature_flags/
  tag: Documentación
  text: Primeros pasos con Feature Flags
- link: /feature_flags/
  tag: Documentación
  text: Obtenga más información sobre los Feature Flags
- link: /change_tracking/change_types/feature_flags/
  tag: Documentación
  text: Hacer un seguimiento de los cambios en Feature Flag
title: Historial de Feature Flag
---
## Descripción general {#overview}

El historial de marcadores le permite rastrear cambios y mantener un registro de auditoría de sus marcadores de Datadog a lo largo del tiempo. Saber quién cambió qué puede ser útil para la gobernanza y para solucionar problemas relacionados con comportamientos inesperados en su aplicación. Puede ver el historial de marcadores individuales o acceder a una vista global de todos los cambios en los marcadores de su organización.

## Historial de marcadores individuales {#individual-flag-history}

Cuando ve un marcador individual, la sección de la barra lateral {{< ui >}}Version history{{< /ui >}} muestra todos los cambios realizados en ese marcador específico. 

- Seleccione una pestaña de entorno para ver los cambios en un entorno en particular.
- Seleccione {{< ui >}}View diff{{< /ui >}} para mostrar una vista de diferencias de un cambio específico.

{{< img src="/feature_flags/flag_history-2.png" alt="Panel de historial de un marcador individual" style="width:100%;" >}}

## Historial global de marcadores {#global-flag-history}

Navegue a {{< ui >}}Feature Flags{{< /ui >}} > [{{< ui >}}Global Flag History{{< /ui >}}][1] para mostrar todos los cambios en los marcadores de su organización en una sola vista.

- Utilice el filtro {{< ui >}}Environment{{< /ui >}} para ver los cambios en un entorno en particular o en todos los entornos.
- Utilice el filtro {{< ui >}}Feature Flag{{< /ui >}} para ver los cambios de un marcador específico.
- Utilice el filtro de rango de fechas para limitar los resultados a un período específico.
- Seleccione {{< ui >}}See Changes{{< /ui >}} para mostrar una vista de diferencias de un cambio específico.

{{< img src="/feature_flags/flag_history_global-2.png" alt="Vista del historial global de marcadores" style="width:100%;" >}}

## Vea los cambios en los marcadores junto con el rendimiento del servicio {#view-flag-changes-alongside-service-performance}

Cuando la segmentación, el despliegue o el estado de un marcador cambian en un entorno, Datadog envía un evento a [Change Tracking][2]. Estos eventos aparecen en las líneas de tiempo de Change Tracking de los servicios afectados. Úselos para verificar si un cambio en un marcador coincide con un aumento de los errores o la latencia. Consulte [Seguimiento de los cambios en Feature Flag][3].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/feature-flags/global-history
[2]: /es/change_tracking/
[3]: /es/change_tracking/change_types/feature_flags/