---
aliases:
- /es/real_user_monitoring/guide/getting-started-rum-deployment-tracking/
description: Aprenda a configurar RUM para capturar nuevas versiones, realizar un
  seguimiento de sus implementaciones y analizar el rendimiento en Datadog
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentación
  text: Visualice sus datos de RUM en el Explorador de RUM
- link: /tracing/version_tracking
  tag: Documentación
  text: Utilice etiquetas de versión dentro de Datadog APM para supervisar las implementaciones
- link: https://www.datadoghq.com/blog/datadog-rum-deployment-tracking
  tag: Blog
  text: Solucione problemas de implementaciones de frontend defectuosas con el seguimiento
    de implementaciones en RUM
title: Introducción al seguimiento de implementaciones de RUM
---
## Descripción general {#overview}
A medida que los equipos iteran rápidamente e implementan código, puede ser difícil encontrar el cambio exacto que causó un aumento de los errores o de los tiempos de carga de las páginas. El seguimiento de implementaciones de RUM le permite identificar cuándo una implementación o versión reciente está causando problemas de rendimiento dentro de su aplicación y le ayuda a identificar la fuente del problema.

## Configuración {#setup}
Puede utilizar la etiqueta `version` para supervisar las implementaciones y el comportamiento del servicio como parte de su estrategia de implementación de software. Para comenzar con el seguimiento de implementaciones de RUM, debe agregar versiones de RUM a su aplicación.

### RUM de navegador {#browser-rum}
{{< tabs >}}
{{% tab "npm" %}}

```javascript
import { datadogRum } from '@datadog/browser-rum';

// Initialize Datadog Browser SDK
datadogRum.init({
  ...
  version: '1.0.0',
  ...
});
```

{{% /tab %}}
{{% tab "CDN asíncrono" %}}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
      ...
      version: '1.0.0',
      ...
    })
})
```

{{% /tab %}}
{{% tab "CDN síncrono" %}}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
      ...
      version: '1.0.0',
      ...
    })
```
{{% /tab %}}
{{< /tabs >}}

### RUM móvil {#mobile-rum}

#### RUM de Android {#android-rum}

La etiqueta de versión se captura automáticamente desde el manifiesto de la aplicación.

#### RUM de iOS {#ios-rum}

La etiqueta de versión se captura automáticamente desde el `info.plist` de la aplicación.

## Analice el rendimiento de su implementación en RUM {#analyze-your-deployment-performance-in-rum}

{{< tabs >}}
{{% tab "RUM de navegador" %}}

### Uso de etiquetas de versión en la página de descripción general de la aplicación {#using-version-tags-on-the-application-overview-page}

Una aplicación configurada con etiquetas de versión tiene una sección {{< ui >}}Deployment Tracking{{< /ui >}} en la página de descripción general de la aplicación. La sección {{< ui >}}Deployment Tracking{{< /ui >}} muestra todas las versiones de la aplicación y los servicios que estuvieron activos durante el intervalo de tiempo seleccionado.

Esto le permite revertir las versiones candidatas tan pronto como detecte un problema para que pueda evitar experiencias negativas para el usuario. Estos gráficos listos para usar muestran datos agregados de todas las versiones, lo que facilita la identificación de problemas en su aplicación antes de que se conviertan en problemas graves.

Verá:
- Tiempo de carga P75 por versión
- Total de sesiones de usuario por versión
- Tasa de error por versión

En la tabla debajo de estos widgets, verá:
- Los nombres de las versiones implementadas de la aplicación y sus servicios durante el período indicado.
- Número de sesiones de usuario para esa versión
- Promedio de errores por vista
- Tiempo de carga P75
- P75 para Core Web Vitals

Estos widgets se pueden exportar a paneles y monitores.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-rum-app-overview-deployment-tracking.png" alt="Seguimiento de implementaciones de RUM de navegador en la descripción general de la aplicación" style="width:100%;">}}


### Comparación de despliegue {#deployment-comparison}

Haga clic en cualquier fila de versión en la tabla {{< ui >}}List of Versions{{< /ui >}}* para abrir una página de comparación de versiones, lo que le permite comparar dos versiones del mismo servicio. De forma predeterminada, la versión seleccionada se compara con todas las versiones anteriores. Puede cambiar la selección para comparar dos versiones cualesquiera dentro de los últimos 30 días.

De forma similar a los gráficos en la página {{< ui >}}Application Overview{{< /ui >}}, los gráficos {{< ui >}}User Sessions{{< /ui >}}, {{< ui >}}Core Web Vitals{{< /ui >}} y {{< ui >}}Errors{{< /ui >}} muestran una descripción general de un despliegue o picos en las tasas de error. En esta página, los gráficos resaltan las versiones seleccionadas para la comparación y muestran todas las demás versiones en gris para obtener contexto adicional.

Mientras monitorea su lanzamiento, esto le ayuda a comparar el rendimiento de los despliegues de código con el código activo existente para verificar que el código nuevo funcione correctamente y que no hayan surgido nuevos errores entre las versiones.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-deployment-tracking-comparison.png" alt="Comparación del seguimiento de implementaciones de RUM de navegador" style="width:75%;">}}

La pestaña {{< ui >}}Issues{{< /ui >}} enumera las diferencias en los errores detectados para cada una de las dos versiones, destacando:
- Recuento de errores por versión
- % de vistas con errores por versión
- Incidencias de Error Tracking

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-deployment-tracking-comparison-error.png" alt="Errores en la comparación del seguimiento de implementaciones de RUM de navegador" style="width:75%;">}}

### Explore los powerpacks de seguimiento de despliegue de RUM {#explore-the-rum-deployment-tracking-powerpacks}
Puede agregar seguimiento de despliegue para sus servicios RUM a los paneles usando el menú de powerpacks en un panel y buscando el powerpack {{< ui >}}Deployment Version Tracking{{< /ui >}}. Luego puede iterar y agregar cualquier otro widget a sus paneles para ayudar a sus equipos a lanzar nuevas funciones de manera segura.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-deployment-tracking-powerpack.png" alt="Powerpack de seguimiento de implementaciones de RUM de navegador" style="width:75%;">}}

{{% /tab %}}
{{% tab "RUM móvil" %}}

### Uso de etiquetas de versión en la página de descripción general de la aplicación {#using-version-tags-on-the-application-overview-page-1}

Una aplicación configurada con etiquetas de versión tiene una sección {{< ui >}}Deployment Tracking{{< /ui >}} en la página de descripción general de la aplicación. La sección {{< ui >}}Deployment Tracking{{< /ui >}} muestra todas las versiones de la aplicación y los servicios que estuvieron activos durante el intervalo de tiempo seleccionado.

Esto le permite revertir rápidamente las versiones candidatas tan pronto como detecte un problema para que pueda evitar experiencias de usuario negativas. Estos gráficos listos para usar muestran datos agregados de todas las versiones, lo que facilita la identificación de problemas en su aplicación antes de que se conviertan en problemas graves.

Verá:
- Tiempo promedio de inicio de la aplicación por versión
- Total de sesiones de usuario por versión
- Tasa de error por versión

En la tabla debajo de estos widgets, verá:
- Los nombres de versión desplegados para la aplicación y sus servicios durante el período de tiempo.
- Número de inicios de la aplicación para esa versión
- Tasa de errores
- Tasa de fallos
- Tiempo de inicio de la aplicación P90

Estos widgets se pueden exportar a paneles y monitores.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-rum-app-overview-deployment-tracking.png" alt="Seguimiento de implementaciones de RUM móvil en la descripción general de la aplicación" style="width:100%;">}}

### Comparación de despliegue {#deployment-comparison-1}

Haga clic en cualquier fila de versión en la tabla {{< ui >}}List of Versions{{< /ui >}} para abrir una página de comparación de versiones, lo que le permite comparar dos versiones del mismo servicio. De forma predeterminada, la versión seleccionada se compara con todas las versiones anteriores. Puede cambiar la selección para comparar dos versiones cualesquiera dentro de los últimos 30 días.

De forma similar a los gráficos en la página {{< ui >}}Application Overview{{< /ui >}}, los gráficos {{< ui >}}User Sessions{{< /ui >}}, {{< ui >}}Mobile Vitals{{< /ui >}} y {{< ui >}}Errors{{< /ui >}} muestran una descripción general de un despliegue o picos en las tasas de error. En esta página, los gráficos resaltan las versiones seleccionadas para la comparación y muestran todas las demás versiones en gris para obtener contexto adicional.

A medida que monitorea su lanzamiento, esto le facilita comparar el rendimiento de los despliegues de código con el código activo existente para verificar que el nuevo código funcione correctamente y que no hayan surgido nuevos errores entre las versiones.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-deployment-tracking-comparison.png" alt="Comparación del seguimiento de implementaciones de RUM móvil" style="width:75%;">}}

La pestaña {{< ui >}}Issues{{< /ui >}} enumera las diferencias en los errores detectados para cada una de las dos versiones, destacando:
- Recuento de errores por versión
- % de vistas con errores por versión
- Incidencias de Error Tracking

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-deployment-tracking-comparison-error.png" alt="Errores en la comparación del seguimiento de implementaciones de RUM móvil" style="width:75%;">}}

### Explore los powerpacks de seguimiento de implementaciones de RUM {#explore-the-rum-deployment-tracking-powerpacks-1}
Puede agregar el seguimiento de implementaciones de sus servicios RUM a los paneles mediante el menú de powerpacks de un panel y buscando el powerpack {{< ui >}}Deployment Version Tracking{{< /ui >}}. Luego puede iterar y agregar cualquier otro widget a sus paneles para ayudar a sus equipos a lanzar nuevas funciones de manera segura.

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-deployment-tracking-powerpack.png" alt="Powerpack de seguimiento de implementaciones de RUM de navegador" style="width:75%;">}}


{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}