---
description: Aprenda a monitorear aplicaciones de escritorio creadas con Electron
  a través del SDK de RUM del navegador.
further_reading:
- link: /real_user_monitoring/
  tag: Documentación
  text: Obtenga más información sobre Real User Monitoring
title: Monitoree aplicaciones de Electron utilizando el SDK del navegador
---
<div class="alert alert-info">Para monitorear tanto el proceso principal como los procesos de renderizado, utilice el SDK de Electron en su lugar. Consulte <a href="/real_user_monitoring/application_monitoring/electron/">Monitoreo de Electron</a>.</div>

## Descripción general {#overview}

[Electron][1] es un marco de código abierto que se puede utilizar para crear aplicaciones de escritorio multiplataforma para macOS y Windows.

Puede instalar y configurar el SDK del navegador de Datadog para comenzar a monitorear aplicaciones creadas con Electron.

**Nota**: El SDK del navegador solo admite el monitoreo de los *procesos de renderizado* de una aplicación. No inicializa ni monitorea nada instalado en el *proceso principal*. Para obtener más información, consulte la documentación de Electron sobre su [proceso de renderizado][3].

{{< img src="real_user_monitoring/guide/monitor-electron-applications-using-browser-sdk/diagram_electron-js-browser-rum.png" alt="El SDK del navegador de Datadog solo admite el monitoreo de los procesos de renderizado de una aplicación de Electron" style="width:100%" >}}

## Instalación {#installation}

Para instalar el SDK del navegador de Datadog para admitir aplicaciones de Electron:

1. Configure e instale [RUM Browser Monitoring][2] dentro de **cada proceso de renderizado**, siguiendo los pasos para CDN sync, CDN async o npm.

2. Establezca el parámetro `sessionPersistence` en `"local-storage"` en la configuración de inicialización de RUM de cada proceso de renderizado, como se muestra a continuación. 

   **Nota**: Esta configuración permite a Datadog recopilar datos de RUM sin depender de las cookies del navegador.
   
   - Si desea monitorear páginas **disponibles en internet** (utilizando el protocolo `https://`), **no** necesita este parámetro.
   - Si está integrando páginas **dentro de su aplicación** (utilizando el protocolo `file://`), Datadog necesita almacenar sesiones en el almacenamiento local, ya que las cookies no están disponibles. 

   ```javascript
   datadogRum.init({
     applicationId: '<DATADOG_APPLICATION_ID>',
     clientToken: '<DATADOG_CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     ...
     sessionPersistence: "local-storage"
     });
   ```
 
3. Una vez que haya configurado el SDK correctamente, sus datos aparecerán en [RUM Explorer][4].

## Solución de problemas {#troubleshooting}

### Soporte para aplicaciones híbridas de Electron {#support-for-hybrid-electron-applications}
La política del mismo origen impide el seguimiento de una aplicación en una misma sesión cuando las páginas se cargan tanto desde un origen local (`file://`) como desde uno remoto (`http(s)://`).

Esto significa que, si una aplicación usa Electron para incrustar una página de destino y luego redirige al usuario a un sitio web alojado en Internet, se crean dos sesiones para ese usuario: una para la parte de la aplicación correspondiente a la página de destino incrustada con archivos locales (`file://`) y otra para la parte remota (`https://` archivos disponibles en Internet).
   **Nota**: Los rastros de pila sin minificar no están disponibles al monitorear aplicaciones de Electron que cargan archivos locales incrustados cuyos rastros de pila comienzan con `file://`. Para obtener rastros de pila sin minificar en este caso, debe sobrescribirlos manualmente mediante el [`beforeSend()` callback][5]. Para obtener más ayuda, comuníquese con el [equipo de soporte de Datadog][6].

### Sesiones de corta duración para instancias con varias ventanas a la vez {#short-lived-sessions-for-instances-with-multiple-windows-at-once}
Un problema con la latencia de replicación del almacenamiento local entre ventanas puede provocar que se cree una sesión de corta duración (<1 segundo). Para solucionar esto, asegúrese de que las distintas ventanas se creen e inicialicen con un intervalo de más de 10 ms.

## Lecturas adicionales {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.electronjs.org/
[2]: /es/real_user_monitoring/setup/install/?platform=browser
[3]: https://www.electronjs.org/docs/latest/tutorial/process-model#the-renderer-process
[4]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
[5]: /es/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser#modify-rum-events
[6]: https://docs.datadoghq.com/es/help/