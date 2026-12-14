---
description: Consejos de depuración para utilizar las herramientas para desarrolladores
  del navegador con el SDK de navegador de Datadog para solucionar problemas de instrumentación
  de RUM y registro.
further_reading:
- link: /real_user_monitoring/application_monitoring/browser
  tag: Documentación
  text: Supervisión de navegador de RUM
- link: /logs/log_collection/javascript
  tag: Documentación
  text: Log Collection del navegador
title: Consejos al utilizar las herramientas para desarrolladores del navegador
---
## Descripciones generales {#overviews}

Esta guía proporciona algunos consejos al utilizar las herramientas para desarrolladores del navegador (DevTools) que se incluyen en los navegadores modernos para depurar una aplicación instrumentada con un SDK de navegador de Datadog.

## Asegúrese de que el archivo y el número de línea coincidan en la consola de DevTools {#ensure-file-and-line-numbers-match-in-the-devtools-console}

El SDK del navegador instrumenta las funciones de la consola (`console.error`, pero también `.log`, `.info` y `.warn`) para recopilar datos sobre el comportamiento de la aplicación.
Esto puede provocar que la consola de DevTools muestre el número de línea y el archivo incorrectos, como se muestra a continuación:
{{< img src="real_user_monitoring/guide/devtools-tips/issue_console.png" alt="Consola de DevTools que muestra un problema con el archivo y el número de línea incorrectos para una instrucción console.error.">}}

En la imagen de arriba, la función `console.error` está instrumentada. Observe que, en lugar de mostrar el archivo y el número de línea reales en los que se llamó a esta instrucción, `VM505:1`, la consola muestra `datadog-rum.js:1`.

### Agregar scripts a su lista de ignorados del navegador para mostrar el archivo y el número de línea correctos {#adding-scripts-to-your-browser-ignore-list-to-display-the-correct-file-and-line-number}

La mayoría de los navegadores permiten a los desarrolladores seleccionar scripts y agregarlos a una lista de ignorados. Para mostrar el archivo y el número de línea correctos, puede agregar los siguientes scripts a la lista de ignorados de su navegador: `datadog-rum*.js` y `datadog-logs*.js`.

A continuación se muestra un ejemplo de dónde encontrar esta función en Google Chrome.
{{< img src="real_user_monitoring/guide/devtools-tips/script_ignore_list.png" alt="Cómo agregar un script a la lista de ignorados en Google Chrome.">}}

En la pestaña {{< ui >}}Console{{< /ui >}}, expanda la salida de la instrucción de la consola. Haga clic derecho en cada script que desee ignorar y seleccione la opción {{< ui >}}add script to ignore list{{< /ui >}}.\
**Nota**: La lista de ignorados se puede administrar en {{< ui >}}Developer Tools{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Ignore List{{< /ui >}}

Este método funciona bien cuando se utilizan los [métodos de instalación mediante CDN (sincrónico/asincrónico)][3]. Si está utilizando el método de paquete NPM, asegúrese de tener habilitado `sourcemaps`. De lo contrario, el código del SDK podría empaquetarse junto con el código de su aplicación, lo que impediría que DevTools ignore el SDK.

Otra ventaja de usar la lista de ignorados se puede ver en el panel de red:
{{< img src="real_user_monitoring/guide/devtools-tips/network_initiator.png" alt="El iniciador de red se muestra correctamente después de agregar scripts a la lista de ignorados.">}}

En lugar de mostrar el SDK del navegador como el iniciador de la solicitud, se muestran el archivo y el número de línea correctos para la aplicación.

## Elimine el ruido en la pestaña de red {#remove-noise-in-the-network-tab}

Los SDK de navegador envían varias solicitudes de red para registrar el comportamiento de una aplicación. Esto puede generar una cantidad significativa de líneas en la pestaña de red, lo que dificulta identificar las solicitudes iniciadas por su aplicación. La mayoría de los navegadores le permiten filtrar las solicitudes provenientes de los SDK de navegador.

A continuación, un ejemplo de esta función en Google Chrome:
{{< img src="real_user_monitoring/guide/devtools-tips/network_ignore_intake.png" alt="Filtrado de solicitudes de SDK de navegador en el panel de red.">}}

En la pestaña {{< ui >}}Network{{< /ui >}}, agregue un filtro con el formato `-url:intake-datadoghq.com` (actualice el patrón para que coincida con la URL del [punto de recepción de su centro de datos][1] o con la de su [proxy][2]).

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/getting_started/site
[2]: /es/real_user_monitoring/guide/proxy-rum-data
[3]: /es/real_user_monitoring/setup/install/?platform=browser