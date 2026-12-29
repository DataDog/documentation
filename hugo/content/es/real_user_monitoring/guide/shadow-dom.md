---
description: Guía sobre la compatibilidad de Shadow DOM con Session Replay.
further_reading:
- link: /session_replay/
  tag: Documentación
  text: Más información sobre Session Replay
title: Enriquezca sus sesiones de Session Replay con componentes de Shadow DOM
---
<div class="alert alert-danger">
Datadog solo admite Shadow DOM abierto.
</div>

## Descripción general {#overview}

Shadow DOM ayuda a los desarrolladores a crear sitios web más modernos al permitirles incorporar componentes aislados y reutilizables en su código. Shadow DOM se usa a menudo para mantener una estructura de código limpia y evitar conflictos de estilo, y su uso se ha vuelto más frecuente en las prácticas modernas de desarrollo web. 

## Configuración {#setup}

A partir de la versión `v4.31.0` del [RUM Browser SDK][1], Datadog admite Shadow DOM abierto sin necesidad de configuración adicional. Session Replay captura automáticamente los componentes que se encuentran dentro de un shadow root. Esta función no es compatible con lo siguiente:
* Shadow DOM cerrado
* Shadow DOM dinámico
* Cambio en el estilo CSS dinámico

**Nota**: La compatibilidad con Shadow DOM abierto se ha probado en frameworks populares.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/application_monitoring/browser/