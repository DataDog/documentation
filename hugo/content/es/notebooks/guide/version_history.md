---
description: Vea, restaure y clone versiones anteriores de notebooks y widgets individuales,
  con una retención de 30 a 90 días.
disable_toc: false
further_reading:
- link: /notebooks/
  tag: documentación
  text: Descripción general de Notebooks
- link: /account_management/audit_trail/
  tag: documentación
  text: Descripción general de Audit Trail
- link: https://www.datadoghq.com/blog/dashboards-notebooks-version-history/
  tag: blog
  text: Realice un seguimiento de los cambios en los paneles y notebooks de Datadog
    con el historial de versiones
title: Version History para Notebooks
---
## Descripción general {#overview}
Version History rastrea automáticamente los cambios en sus notebooks y guarda las versiones anteriores para que pueda ver qué cambió y quién realizó cada cambio. Previsualice, restaure o clone una versión anterior de un notebook, o use [el historial de versiones de widgets](#widget-version-history) para trabajar con un widget individual.

## Requisitos previos {#prerequisites}
Los notebooks conservan el historial de versiones durante 30 días de forma predeterminada. Para ver versiones anteriores, el notebook debe tener ediciones dentro del período de retención.

Con [Audit Trail][1] habilitado, el historial de versiones se extiende a 90 días, incluyendo las ediciones realizadas antes de que se habilitara Audit Trail.

## Ver versiones {#view-versions}
Desde un notebook, haga clic en el botón {{< ui >}}Version History{{< /ui >}} (<i class="icon-clock-historical-wui"></i>) en el lado derecho del notebook. Alternativamente, abra el menú de tres puntos en la parte superior derecha y seleccione {{< ui >}}Version History{{< /ui >}}.

{{< img src="/notebooks/guide/version_history/open_version_history.png" alt="Menú del notebook con Version History seleccionado." style="width:100%;" >}}

En el panel lateral de Version History, para cada versión puede ver:
- Qué usuario de Datadog realizó el cambio
- La fecha y hora del cambio
- Un resumen del cambio y una descripción detallada de las diferencias entre esta versión y la anterior

## Previsualizar una versión {#preview-a-version}
Seleccione una versión en el panel lateral de Version History para previsualizar el notebook en ese punto. La vista previa resalta los widgets y las celdas modificados.

**Nota**: La vista previa de una versión no guarda los cambios ni afecta a otros usuarios. Los cambios surten efecto solo después de restaurar una versión.

## Restaurar una versión {#restore-a-version}
Para restaurar una versión anterior, necesita acceso de edición al notebook.

1. Abra el historial de versiones y seleccione la versión que desea restaurar.
1. Abra el menú de puntos suspensivos de esa versión y seleccione {{< ui >}}Restore this version{{< /ui >}}.
1. Confirme la restauración en el cuadro de diálogo.

También puede seleccionar una versión y hacer clic en {{< ui >}}Restore this version{{< /ui >}} en la parte superior del notebook.

{{< img src="/notebooks/guide/version_history/notebook_version_history.png" alt="Historial de versiones del notebook que muestra una versión seleccionada y las acciones Restore this version y Clone notebook." style="width:100%;" >}}

Restaurar un notebook reemplaza su contenido para todos los usuarios. Para restaurar un widget, use [el historial de versiones del widget](#widget-version-history).

Una restauración agrega una entrada al historial de versiones y conserva las versiones anteriores dentro del período de retención.

## Clonar una versión {#clone-a-version}
Para crear un notebook independiente a partir de una versión anterior, abra el menú de tres puntos de esa versión y seleccione {{< ui >}}Clone notebook{{< /ui >}}. La clonación no cambia el notebook original.

## Historial de versiones del widget {#widget-version-history}

Vea los cambios en un widget individual sin explorar el historial completo del notebook:

1. Pase el cursor sobre un widget y abra su menú de tres puntos.
1. Seleccione {{< ui >}}Widget history{{< /ui >}}.
1. Revise las versiones guardadas, incluyendo quién realizó cada cambio y cuándo. Haga clic en {{< ui >}}Load older history{{< /ui >}} para ver versiones adicionales cuando estén disponibles. Haga clic en {{< ui >}}Full notebook version history{{< /ui >}} para abrir el historial del notebook.

{{< img src="/notebooks/guide/version_history/widget_history_menu.png" alt="Menú del widget con Widget history seleccionado." style="width:100%;" >}}

Para trabajar con una versión guardada del widget, abra el menú de tres puntos para esa versión:

- {{< ui >}}Restore version{{< /ui >}} reemplaza el widget con la versión seleccionada. El resto del contenido del notebook permanece sin cambios.
- {{< ui >}}Clone widget{{< /ui >}} inserta una copia de la versión seleccionada debajo del widget.

{{< img src="/notebooks/guide/version_history/widget_version_history.png" alt="Historial de versiones del widget que muestra las acciones Restore version y Clone widget." style="width:100%;" >}}

Necesita acceso de edición para restaurar o clonar un widget. No puede restaurar ni clonar un widget mientras previsualiza una versión del notebook. El historial del widget no está disponible para texto enriquecido.

El historial de versiones del widget incluye solo los cambios realizados a partir del 14 de octubre de 2026. Sigue el [período de retención](#version-history-retention) del notebook.

## Retención del historial de versiones {#version-history-retention}

|                          | Período de retención    |
| -----------------------  | ------- |
| Audit Trail **Deshabilitado** | 30 días |
| Audit Trail **Habilitado**  | 90 días |


[1]: /es/account_management/audit_trail/

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}