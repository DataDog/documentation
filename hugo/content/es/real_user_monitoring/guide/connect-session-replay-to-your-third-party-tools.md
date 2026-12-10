---
description: Integre Session Replay con herramientas de análisis y experiencia del
  cliente de terceros accediendo a las URL de reproducción desde el navegador.
further_reading:
- link: /session_replay/
  tag: Documentación
  text: Más información sobre Session Replay
title: Conecte Session Replay a sus herramientas de terceros
---
## Descripción general {#overview}

Session Replay proporciona información visual para complementar los datos de análisis de usuario. Si utiliza herramientas de terceros para la experiencia del cliente, análisis de sitios web y más, puede conectarlas a Session Replay. Esta guía le muestra cómo acceder en tiempo real, desde el navegador donde se lleva a cabo la sesión, a la URL de Session Replay para usarla en integraciones. 

## Casos de uso {#use-cases}

Es posible que desee conectar una herramienta de terceros con Session Replay para obtener una vista más completa de los indicadores de experiencia del usuario, tales como los siguientes:

- Resultados de encuestas de formularios
- Herramientas de experiencia del cliente
- Análisis de datos

## Obtenga el enlace de Session Replay {#get-the-session-replay-link}

Para obtener la URL de la grabación de la sesión de usuario actual, utilice el siguiente fragmento, dependiendo del método de instalación que utilizó para configurar RUM:

**Nota**: Proporcionar un valor para `subdomain` al obtener la URL de grabación de la sesión de usuario es opcional, pero debe proporcionarse si accede a Datadog a través de un subdominio personalizado y desea ver el dominio personalizado en la URL que se devuelve.

{{< tabs >}}
{{% tab "NPM" %}}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    ...,
    // optional, only needed if using a custom domain name
    subdomain: ''
    ...
});

const url = datadogRum.getSessionReplayLink();
```

{{% /tab %}}

{{% tab "CDN asíncrono" %}}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        // optional, only needed if using a custom domain name
        subdomain: ''
        ...
    })
    const url = DD_RUM.getSessionReplayLink();
})

```

{{% /tab %}}

{{% tab "CDN síncrono" %}}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
        ...,
         // optional, only needed if using a custom domain name
        subdomain: ''
        ...
    });
const url = DD_RUM && DD_RUM.getSessionReplayLink();
```

{{% /tab %}}

{{< /tabs >}}

## Enviar enlace a una herramienta de terceros {#send-link-to-a-third-party-tool}

Una vez que recupere el enlace mediante el fragmento anterior, tendrá distintas formas de transmitir los datos, según las opciones que ofrezca su herramienta de terceros:

- Como un campo de formulario oculto.
- Como un campo JSON.
- A través de un parámetro de URL.
- Directamente en la integración que prefiera en JavaScript.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}