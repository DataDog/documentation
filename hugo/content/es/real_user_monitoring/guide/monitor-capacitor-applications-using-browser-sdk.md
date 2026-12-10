---
description: Aprenda a monitorear aplicaciones multiplataforma creadas con Capacitor
  a través del SDK de RUM del navegador.
further_reading:
- link: /real_user_monitoring/
  tag: Documentación
  text: Obtenga más información sobre Real User Monitoring
title: Monitoree aplicaciones de Capacitor utilizando el SDK del navegador
---
## Descripción general {#overview}

[Capacitor][1] es un entorno de ejecución nativo de código abierto para crear aplicaciones Web Native que se ejecutan de forma nativa en iOS y Android, así como aplicaciones web progresivas, con JavaScript, HTML y CSS.

Puede instalar y configurar el SDK del navegador de Datadog para comenzar a monitorear las aplicaciones que ha creado con Capacitor. La configuración le proporciona visibilidad de la parte de JavaScript de su aplicación (excluye la visibilidad de la aplicación nativa).

**Nota**: Las aplicaciones envueltas por Capacitor para ejecutar un destino **iOS** utilizan `capacitor://` como esquema predeterminado para servir activos locales.

## Instalación {#installation}

Para instalar el SDK del navegador de Datadog para admitir aplicaciones de Capacitor:

1. Configure e instale [RUM Browser Monitoring][3], siguiendo los pasos para CDN sync, CDN async o npm.
2. Establezca el parámetro `sessionPersistence` en `"local-storage"` en la configuración de inicialización de RUM.

   **Nota**: Esta configuración permite a Datadog recopilar datos de RUM sin depender de las cookies del navegador.

   ```javascript
   datadogRum.init({
     applicationId: '<DATADOG_APPLICATION_ID>',
     clientToken: '<DATADOG_CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     ...
     sessionPersistence: "local-storage"
   });
   ```

3. Una vez que haya configurado el SDK correctamente, sus datos aparecerán en [RUM Explorer][3].

## Solución de problemas {#troubleshooting}

### Solo tengo visibilidad de la parte de JavaScript de mi aplicación, pero no de la parte nativa {#i-only-have-visibility-on-the-javascript-portion-of-my-application-but-not-the-native-part}

Este es el comportamiento esperado. La parte nativa de una aplicación de Capacitor, ya sea mediante el uso de plugins o código personalizado, no se monitorea. Por lo general, los plugins reenvían un estado de respuesta que se puede rastrear desde el lado de JavaScript de la aplicación. Sin embargo, si un plugin falla, o si toda la aplicación falla debido a problemas de código nativo, no se informa a Datadog.

### ¿Por qué no puedo rastrear aplicaciones híbridas de Capacitor que tienen como destino tanto activos locales como remotos? {#why-cant-i-track-hybrid-capacitor-applications-that-target-both-local-and-remote-assets}

La política del mismo origen impide rastrear (con la misma sesión) una aplicación que carga páginas tanto desde una ubicación local (`capacitor://`) como desde una ubicación remota (`http(s)://`).

Esto significa que cualquier aplicación que utilice Capacitor para integrar una página de destino y que luego redirija al usuario a un sitio web alojado en Internet puede ver **dos** sesiones creadas para ese usuario:

- Una para la parte (integrada) de la página de destino de la aplicación
- Una para la parte remota de la aplicación

## Lecturas adicionales {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://capacitorjs.com/
[2]: /es/real_user_monitoring/setup/install/?platform=browser
[3]: /es/real_user_monitoring/investigate_problems/explore_retained_data/