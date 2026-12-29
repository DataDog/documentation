---
aliases:
- /es/real_user_monitoring/guide/sampling-browser-and-browser-premium/
description: Aprenda a personalizar su configuración de muestreo de Browser RUM y
  Browser RUM & Session Replay.
further_reading:
- link: /real_user_monitoring/application_monitoring/browser/
  tag: Documentación
  text: Obtenga información sobre RUM Browser Monitoring
title: Configure los ajustes de muestreo de Browser RUM y Browser RUM & Session Replay
---
## Descripción general {#overview}

Al instrumentar una [aplicación de Browser RUM][1], establezca la tasa de muestreo para la cantidad total de sesiones de usuario que desea recopilar y el porcentaje de sesiones de usuario recopiladas que incluyen capacidades de [Browser RUM & Session Replay][2].

Esta guía proporciona un ejemplo de cómo personalizar la cantidad de sesiones de Browser RUM & Session Replay que desea recopilar del total de sesiones de usuario en Datadog.

## Configuración {#setup}

El parámetro `sessionReplaySampleRate` es un porcentaje de `sessionSampleRate`.

Esta función requiere el SDK de Datadog Browser v3.0.0+.

<div class="alert alert-info">
El SDK de Datadog Browser v4.20.0 introduce el <code>sessionReplaySampleRate</code> parámetro de inicialización, que deja obsoleto al <code>premiumSampleRate</code> y <code>replaySampleRate</code> parámetro de inicialización.
</div>
<div class="alert alert-info">
El SDK de Datadog Browser v5.0.0 introduce dos cambios importantes en el comportamiento:

<ul>
<li>Solo las sesiones que tienen una grabación de Session Replay se consideran Browser RUM & Session Replay</li>
<li>El <code>sessionReplaySampleRate</code> valor predeterminado del parámetro de inicialización es <code>0</code>. Las versiones anteriores del SDK utilizan <code>100</code>.</li>
</ul>
</div>
Cuando se crea una sesión, RUM la rastrea como una de estas dos opciones:

- [**Browser RUM**][2]: se recopilan sesiones, vistas, acciones, recursos, tareas largas y errores.
- [**Browser RUM & Session Replay**][2]: Se recopila todo lo de Browser RUM, incluidas las grabaciones de Session Replay.

Hay dos parámetros de inicialización disponibles para controlar cómo se realiza el seguimiento de la sesión:

- `sessionSampleRate` controla el porcentaje del total de sesiones de las que se realiza el seguimiento. Su valor predeterminado es `100%`, por lo que se realiza el seguimiento de cada sesión de forma predeterminada.
- `sessionReplaySampleRate` se aplica **después** de la tasa de muestreo general y controla el porcentaje de sesiones de las que se realiza el seguimiento como Browser RUM & Session Replay. A partir de la versión v5.0.0 del SDK de Datadog Browser, su valor predeterminado es `0`, por lo que no se realiza el seguimiento de ninguna sesión como Browser RUM & Session Replay de forma predeterminada.

Para realizar el seguimiento del 100 % de sus sesiones como Browser RUM:

{{% collapse-content title="Versión más reciente" level="h3" expanded=true %}}

```
datadogRum.init({
    ....
    sessionSampleRate: 100,
    sessionReplaySampleRate: 0
});
```

{{% /collapse-content %}}

{{% collapse-content title="Antes de la v4.30.0" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    sessionReplaySampleRate: 0
});
```

{{% /collapse-content %}}

{{% collapse-content title="Antes de la v4.20.0" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    premiumSampleRate: 0
});
```

{{% /collapse-content %}}

{{% collapse-content title="Antes de la v4.10.2" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    replaySampleRate: 0
});
```

{{% /collapse-content %}}

Para realizar el seguimiento del 100 % de sus sesiones como Browser RUM & Session Replay:

{{% collapse-content title="Versión más reciente" level="h3" expanded=true %}}

```
datadogRum.init({
    ....
    sessionSampleRate: 100,
    sessionReplaySampleRate: 100
});
```

{{% /collapse-content %}}

{{% collapse-content title="Antes de la v4.30.0" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    sessionReplaySampleRate: 100
});
```

{{% /collapse-content %}}

{{% collapse-content title="Antes de la v4.20.0" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    premiumSampleRate: 100
});
```

{{% /collapse-content %}}

{{% collapse-content title="Antes de la v4.10.2" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    replaySampleRate: 100
});
```

{{% /collapse-content %}}

Utilice el control deslizante para establecer el porcentaje de sesiones de Browser RUM & Session Replay recopiladas a partir del porcentaje de sesiones totales de usuario recopiladas para su aplicación.

{{< img src="real_user_monitoring/browser/example-initialization-snippet.mp4" alt="Ejemplo de fragmento de inicialización para una aplicación de navegador con porcentajes personalizados" video="true" width="100%" >}}

Si establece `sessionSampleRate` en 60 y `sessionReplaySampleRate` en 50, se descarta el 40 % de las sesiones, el 30 % de las sesiones se recopilan como Browser RUM y el 30 % de las sesiones se recopilan como Browser RUM & Session Replay.

{{% collapse-content title="Versión más reciente" level="h3" expanded=true %}}

```
datadogRum.init({
    ....
    sessionSampleRate: 60,
    sessionReplaySampleRate: 50
});
```

{{% /collapse-content %}}

{{% collapse-content title="Antes de la v4.30.0" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 60,
    sessionReplaySampleRate: 50
});
```

{{% /collapse-content %}}

{{% collapse-content title="Antes de la v4.20.0" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 60,
    premiumSampleRate: 50
});
```

{{% /collapse-content %}}

{{% collapse-content title="Antes de la v4.10.2" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 60,
    replaySampleRate: 50
});
```

{{% /collapse-content %}}

A partir de la v5.0.0, para realizar el seguimiento del 100 % de las sesiones que alcanzan un estado personalizado como Browser RUM & Session Replay:

```
datadogRum.init({
    ....
    sessionSampleRate: 100,
    sessionReplaySampleRate: 100,
    startSessionReplayRecordingManually: true,
});

// when the custom state is reached
datadogRum.startSessionReplayRecording()
```

Con el uso de `startSessionReplayRecordingManually: true`, las sesiones que no llaman a `startSessionReplayRecording()` se consideran como Browser RUM.

Para obtener más información sobre el etiquetado y la exploración de atributos, consulte [Browser Monitoring][3].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/application_monitoring/browser#setup
[2]: https://www.datadoghq.com/pricing/?product=real-user-monitoring--session-replay#real-user-monitoring--session-replay
[3]: /es/real_user_monitoring/application_monitoring/browser#tagging