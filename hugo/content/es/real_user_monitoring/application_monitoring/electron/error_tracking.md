---
description: Configure Error Tracking para sus aplicaciones Electron para obtener
  trazas de pila legibles de los errores del proceso principal y del renderizador.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentación
  text: Comience con Error Tracking
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: Documentación
  text: Visualice los datos de Error Tracking en el Explorador
- link: /real_user_monitoring/guide/upload-javascript-source-maps/
  tag: Documentación
  text: Cargue los mapas del código fuente de JavaScript
- link: https://github.com/DataDog/datadog-ci
  tag: Código fuente
  text: datadog-ci
- link: https://github.com/DataDog/electron-sdk
  tag: Código fuente
  text: Código fuente para electron-sdk
title: Informes de fallos y Error Tracking de Electron
---
## Descripción general {#overview}

Habilite Error Tracking para su aplicación Electron para mostrar, clasificar y depurar errores y fallos en [Error Tracking][1]. Los errores se desduplican y agrupan en problemas para ayudarle a priorizar los inconvenientes de mayor impacto.

El SDK de Electron recopila:

- Errores no detectados en el proceso principal.
- Fallos nativos. El SDK almacena un informe de fallo localmente y lo envía la próxima vez que se inicie la aplicación.
- Errores que reporte manualmente con `addError`.

El SDK de navegador recopila errores de los procesos del renderizador.

## Configuración {#setup}

Si aún no ha configurado el SDK de RUM para Electron, siga las [instrucciones de configuración][2]. La recopilación de errores y fallos se habilita después de que el SDK se inicializa en el proceso principal.

Para reportar errores manejados y cargar mapas de código fuente para obtener trazas de pila legibles, consulte [Realizar un seguimiento de errores y fallos][3].

## Limitaciones {#limitations}

Los símbolos de las extensiones nativas (módulos y complementos nativos de Node.js) no son compatibles, por lo que las entradas de pila de estos módulos no se simbolizan en los informes de fallos nativos.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[2]: /es/real_user_monitoring/setup/install/?platform=electron
[3]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron