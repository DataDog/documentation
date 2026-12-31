<!--
This partial contains setup instructions for the Roku SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Esta página describe cómo instrumentar sus canales de Roku con el SDK de Datadog para Roku.

El SDK de Roku admite [Real User Monitoring (RUM)][1], [Error Tracking][2] y [Product Analytics][6] para canales de BrightScript en Roku OS 10 y versiones superiores.

## Configuración {% #setup %}

{% stepper %}

{% step title="Agregar las dependencias" %}
#### Uso de ROPM (recomendado) {% #using-ropm-recommended %}

`ROPM` es un administrador de paquetes para la plataforma Roku (basado en NPM). Si aún no utiliza `ROPM` en su proyecto de Roku, lea su [guía de inicio][3]. Una vez que su proyecto esté configurado para usar `ROPM`, puede usar el siguiente comando para instalar la dependencia de Datadog:

```shell
ropm install datadog-roku
```

#### Configuración manual {% #setup-manually %}

Si su proyecto no utiliza `ROPM`, instale la biblioteca manualmente descargando el archivo zip del [Roku SDK][4]
y descomprimiéndolo en la carpeta raíz de su proyecto.

Asegúrese de tener una subcarpeta `roku_modules/datadogroku` tanto en la carpeta `components` como en la `source` de su proyecto.
{% /step %}

{% step title="Inicializar el SDK" %}

En el fragmento de inicialización, establezca un nombre de entorno. Para obtener más información, consulte [Uso de etiquetas][5].

```vb.net
sub RunUserInterface(args as dynamic)
    screen = CreateObject("roSGScreen")
    scene = screen.CreateScene("MyScene")
    screen.show()

    datadogroku_initialize({
        clientToken: "<CLIENT_TOKEN>",
        applicationId: "<APPLICATION_ID>",
        site: "{% region-param key="roku_site" /%}",
        env: "<ENV_NAME>",
        sessionSampleRate: 100, ' the percentage (integer) of sessions to track
        launchArgs: args
    })

    ' complete your channel setup here
end sub
```

Puede ajustar la tasa de muestreo de la sesión, pero Datadog recomienda utilizar [filtros de retención][7] para controlar el volumen retenido.
{% /step %}

{% step title="Configurar el consentimiento de seguimiento (cumplimiento del GDPR)" %}

El SDK de Roku comienza a recopilar datos tan pronto como usted llama a `datadogroku_initialize`. Para cumplir con las políticas de protección de datos y privacidad como el GDPR, inicialice el SDK solo después de que el usuario otorgue su consentimiento para la recopilación de datos.

{% /step %}

{% step title="Habilitar RUM para comenzar a enviar datos" %}

RUM se habilita cuando usted inicializa el SDK. Consulte [Habilitar el módulo Datadog RUM][8] para conocer los siguientes pasos.

{% /step %}

{% /stepper %}

## Enviar datos cuando el dispositivo está desconectado {% #sending-data-when-device-is-offline %}

RUM ayuda a garantizar la disponibilidad de los datos cuando el dispositivo del usuario está desconectado. En zonas con poca cobertura de red o cuando la batería del dispositivo tiene muy poca carga, todos los eventos de RUM se almacenan primero en lotes en el dispositivo local. 

Cada lote sigue la especificación de ingesta. Se envían tan pronto como la red está disponible y la batería tiene suficiente carga para ayudar a garantizar que el SDK de Datadog no afecte la experiencia del usuario final. Si la red no está disponible mientras su aplicación está en primer plano, o si falla la carga de datos, el lote se conserva hasta que pueda enviarse correctamente.
 
Esto significa que, incluso si los usuarios abren su aplicación mientras están desconectados, no se perderán datos. Para ayudar a garantizar que el SDK no utilice demasiado espacio en disco, los datos en el disco se descartan automáticamente si se vuelven demasiado antiguos.

[1]: /es/real_user_monitoring/
[2]: /es/error_tracking/frontend/mobile/roku/
[3]: https://github.com/rokucommunity/ropm
[4]: https://github.com/DataDog/dd-sdk-roku
[5]: /es/getting_started/tagging/using_tags/#rum--session-replay
[6]: /es/product_analytics/
[7]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[8]: /es/real_user_monitoring/setup/enable_rum/?platform=roku
