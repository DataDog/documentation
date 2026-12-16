---
description: Recopile registros de su canal de Roku.
further_reading:
- link: https://github.com/DataDog/dd-sdk-roku
  tag: Código fuente
  text: Código fuente para dd-sdk-roku
- link: logs/explorer
  tag: Documentación
  text: Aprenda a explorar sus registros
site_support_id: roku_log_collection
title: Log Collection de Roku
---
{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
<div class="alert alert-info">Log Collection de Roku está en versión preliminar.</div>
{{< /site-region >}}

Envíe registros a Datadog desde su canal de Roku con la [biblioteca de registro `dd-sdk-roku` de Datadog][1] y aproveche las siguientes funciones:

* Registre en Datadog en formato JSON de forma nativa.
* Agregue `context` y atributos personalizados adicionales a cada registro enviado.
* Registre las direcciones IP reales del cliente y los agentes de usuario.
* Uso de red optimizado con publicaciones automáticas por lotes.

## Configuración {#setup}

1. Agregue la dependencia a su proyecto usando `ROPM`, o descargue el [archivo zip más reciente][7] y extráigalo en su proyecto.

    ```shell
    ropm install datadog-roku
    ```

2. Inicialice la biblioteca con su [token de cliente de Datadog][2] y el ID de aplicación generados al crear una nueva aplicación RUM en la interfaz de usuario de Datadog (consulte [Introducción a la recopilación de RUM de Roku][6] para obtener más información). Por razones de seguridad, debe usar un token de cliente: no puede usar [claves de API de Datadog][3] para configurar la `dd-sdk-roku` biblioteca, ya que quedarían expuestas del lado del cliente dentro del paquete del canal de Roku. 

   Para obtener más información sobre cómo configurar un token de cliente, consulte la [documentación del token de cliente][2].

```brightscript
sub RunUserInterface(args as dynamic)
    screen = CreateObject("roSGScreen")
    scene = screen.CreateScene("MyScene")
    screen.show()

    datadogroku_initialize({
        clientToken: "<CLIENT_TOKEN>",
        applicationId: "<APPLICATION_ID>"
        site: "{{< region-param key=roku_site >}}",
        env: "<ENV_NAME>",
        sessionSampleRate: 100, ' the percentage (integer) of sessions to track
        launchArgs: args
    })

    ' complete your channel setup here
end sub
```


3. (Opcional) Al escribir su aplicación, puede habilitar los registros de desarrollo configurando el atributo `datadogVerbosity` en el nodo global. Todos los mensajes internos de la biblioteca con una prioridad igual o superior al nivel proporcionado se registran entonces en la salida telnet de su dispositivo Roku:

   ```brightscript
   ' 0 = none; 1 = error; 2 = warning; 3 = info; 4 = verbose;
   m.globalNode.addFields({ datadogVerbosity: 2 }) 
   ```

4. Envíe una entrada de registro personalizada directamente a Datadog con una de las siguientes funciones:

    ```brightscript
    msg = "A log message"
    m.global.datadogLogsAgent.callfunc("logOk", msg, {})
    m.global.datadogLogsAgent.callfunc("logDebug", msg, {})
    m.global.datadogLogsAgent.callfunc("logInfo", msg, {})
    m.global.datadogLogsAgent.callfunc("logNotice", msg, {})
    m.global.datadogLogsAgent.callfunc("logWarn", msg, {})
    m.global.datadogLogsAgent.callfunc("logError", msg, {})
    m.global.datadogLogsAgent.callfunc("logCritical", msg, {})
    m.global.datadogLogsAgent.callfunc("logAlert", msg, {})
    m.global.datadogLogsAgent.callfunc("logEmergency", msg, {})
    ```
   

5. (Opcional) Proporcione un Associative Array junto con su mensaje de registro para agregar atributos al registro emitido. Cada entrada de AssocArray se agrega como un atributo.

   ```brightscript
    m.global.datadogLogsAgent.callfunc(
        "logInfo", 
        "Video started", 
        { video_id: 42, video_type: "advert"}
    )
   ```

## Recopilación por lotes {#batch-collection}

Todos los registros se almacenan primero en el dispositivo local en lotes. Cada lote sigue la especificación de ingesta. Se envían tan pronto como la red está disponible. Si la red no está disponible mientras su canal está abierto, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.

Para evitar que el SDK use demasiado espacio en disco, los datos almacenados se descartan automáticamente si llevan demasiado tiempo en el disco.

**Nota**: Antes de que los datos se carguen en Datadog, se almacenan en texto plano en el [directorio de caché][8] de su canal, lo que significa que estos datos no pueden ser leídos por otras aplicaciones. El sistema operativo puede eliminar los datos de la caché en cualquier momento, lo que, en casos poco frecuentes, podría provocar la pérdida de datos.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-roku
[2]: /es/account_management/api-app-keys/#client-tokens
[3]: /es/account_management/api-app-keys/#api-keys
[4]: /es/logs/processing/attributes_naming_convention/
[5]: /es/tagging/
[6]: /es/real_user_monitoring/setup/install/?platform=roku
[7]: https://github.com/DataDog/dd-sdk-roku/releases
[8]: https://developer.roku.com/fr-fr/docs/developer-program/getting-started/architecture/file-system.md#cachefs