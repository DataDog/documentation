<!--
This partial contains troubleshooting content for the Browser SDK.
It can be included in the browser SDK troubleshooting page or in the unified client_sdks view.
-->

## Descripción general {% #overview %}

Si experimenta un comportamiento inesperado con Datadog Browser RUM, utilice esta guía para resolver los problemas. Si continúa teniendo problemas, comuníquese con el [soporte de Datadog][1] para obtener más ayuda. Actualice periódicamente a la versión más reciente del [SDK de RUM para navegador][2], ya que cada versión contiene mejoras y correcciones.

## Datos faltantes {% #missing-data %}

Si no puede ver ningún dato de RUM o si faltan datos para algunos usuarios:

| Causas comunes                                                                                               | Solución recomendada                                                                                                                                                                                          |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Los bloqueadores de anuncios impiden que el SDK de RUM para navegador se descargue o envíe datos a Datadog.     | Algunos bloqueadores de anuncios extienden sus restricciones a las herramientas de seguimiento de rendimiento y marketing. Consulte la documentación sobre [instalar el SDK de RUM para navegador con npm][3] y [reenviar los datos recopilados a través de un proxy][4]. |
| Las reglas de red, las VPN o el software antivirus pueden impedir que el SDK de RUM para navegador se descargue o envíe datos a Datadog. | Otorgue acceso a los puntos de conexión necesarios para descargar el SDK de RUM para navegador o para enviar datos. La lista de puntos de conexión está disponible en la [documentación de la Política de seguridad de contenido][5].                                        |
| Los scripts, paquetes y clientes inicializados antes que el SDK de RUM para navegador pueden provocar la pérdida de registros, recursos y acciones de usuario. Por ejemplo, inicializar ApolloClient antes que el SDK de RUM para navegador puede hacer que las solicitudes `graphql` no se registren como recursos XHR en RUM Explorer. | Verifique dónde se inicializa el SDK de RUM para navegador y considere mover este paso a una etapa anterior en la ejecución del código de su aplicación.                                             |
| Si ha configurado `trackViewsManually: true` y observa que no hay sesiones presentes, es posible que la aplicación haya dejado de enviar información de RUM repentinamente, aunque no existan errores de red. | Asegúrese de iniciar una vista inicial después de haber inicializado RUM para evitar cualquier pérdida de datos. Consulte [Configuración avanzada][6] para obtener más información.|

Lea las [pautas de la Política de seguridad de contenido][5] y asegúrese de que su sitio web otorgue acceso al CDN del SDK de RUM para navegador y al punto de conexión de recepción de datos.

## Problemas al ejecutar múltiples herramientas RUM en la misma aplicación {% #issues-running-multiple-rum-tools-in-the-same-application %}

Datadog admite solo un SDK por aplicación. Para una recopilación de datos óptima y la funcionalidad completa de todas las características del SDK de Datadog RUM, utilice únicamente el SDK de Datadog RUM.

### El SDK de RUM para navegador está inicializado {% #the-rum-browser-sdk-is-initialized %}

Compruebe si el SDK de RUM para navegador está inicializado ejecutando `window.DD_RUM.getInternalContext()` en la consola de su navegador y verifique que se devuelvan un `application_id`, un `session_id` y un objeto de vista:

{% img src="real_user_monitoring/browser/troubleshooting/success_rum_internal_context.png" alt="Comando get internal context ejecutado correctamente" /%}

Si el SDK de RUM para navegador no está instalado, o si no se inicializó correctamente, es posible que vea el siguiente error `ReferenceError: DD_RUM is not defined`:

{% img src="real_user_monitoring/browser/troubleshooting/error_rum_internal_context.png" alt="Error en el comando get internal context" /%}

También puede revisar la consola de las herramientas de desarrollo de su navegador o la pestaña de red si nota algún error relacionado con la carga del SDK de RUM para navegador.

**Nota**: Para obtener resultados precisos, establezca `sessionSampleRate` en 100. Para obtener más información, consulte [Configure la configuración de muestreo para Browser RUM y Browser RUM & Session Replay][9].

### Datos enviados al punto de recepción de Datadog {% #data-to-the-datadog-intake %}

El SDK de RUM envía lotes de datos de eventos al punto de recepción de Datadog cada vez que se cumple una de estas condiciones:

- Cada 30 segundos
- Cuando se han alcanzado 50 eventos
- Cuando la carga útil es >16 kB
- En `visibility:hidden` o `beforeUnload`

Si se están enviando datos, debería ver solicitudes de red dirigidas a `api/v2/rum` (la parte del origen de la URL puede diferir debido a la configuración de RUM) en la sección Network de las herramientas de desarrollo de su navegador:

{% img src="real_user_monitoring/browser/troubleshooting/network_intake-1.png" alt="Solicitudes de RUM al punto de recepción de Datadog" /%}

Después de que los datos llegan al punto de recepción, la disponibilidad en la interfaz de usuario de Datadog depende de la configuración de su filtro de retención. Si la sesión se retiene, los eventos suelen aparecer en el RUM Explorer unos segundos después de que se toma la [decisión de retención][17]. De lo contrario, puede tardar unos minutos.

## Cookies de RUM {% #rum-cookies %}

El SDK de RUM para navegador utiliza cookies para almacenar información de la sesión y seguir una [sesión de usuario][7] a través de diferentes páginas. Las cookies son de primera parte (se establecen en su dominio) y no se utilizan para el seguimiento entre sitios. Estas son las cookies establecidas por el SDK de RUM para navegador:

| Nombre de la cookie        | Detalles                                                                                                                                                                                                                                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_dd_s_v2`          | Cookie utilizada para agrupar todos los eventos generados a partir de una sesión de usuario única en varias páginas. Contiene el ID de sesión actual, si la sesión está excluida debido al muestreo y la fecha de vencimiento de la sesión. La cookie se extiende por 15 minutos adicionales cada vez que el usuario interactúa con el sitio web, hasta la duración máxima de la sesión de usuario (4 horas).|
| `dd_site_test_*`   | Cookie temporal utilizada para probar la compatibilidad con cookies. Vence al instante.                                                                                                                                                                                                                                     |
| `dd_cookie_test_*` | Cookie temporal utilizada para probar la compatibilidad con cookies. Vence al instante.                                                                                                                                                                                                                                     |

**Nota**: Las cookies `_dd_l`, `_dd_r` y `_dd` han sido reemplazadas por `_dd_s` en versiones anteriores del SDK de RUM para navegador. A partir de la v7, el SDK de RUM para navegador utiliza `_dd_s_v2` en lugar de `_dd_s` para que las sesiones de la v7 no entren en conflicto con las sesiones de la v6 que se ejecutan en el mismo dominio. En la primera carga, el SDK migra una sesión `_dd_s` existente a `_dd_s_v2` automáticamente.

## IDs de sesión, cookies y aplicaciones de RUM {% #session-ids-cookies-and-rum-applications %}

Existe una relación uno a uno entre una sesión de RUM y la aplicación de RUM a la que pertenece. La cookie de sesión es `_dd_s_v2` (o `_dd_s` para versiones del SDK de RUM para navegador anteriores a la v7). El dominio establecido para esta cookie está totalmente dedicado a la aplicación de RUM que está monitoreando. No puede monitorear ninguna aplicación adicional.

## Limitaciones técnicas {% #technical-limitations %}

Cada evento enviado por el SDK de RUM para navegador se construye con lo siguiente:

- Contexto global de RUM
- Contexto del evento (si existe)
- Atributos específicos del evento

Ejemplo:

```javascript
window.DD_RUM && window.DD_RUM.setGlobalContextProperty('global', {'foo': 'bar'})
window.DD_RUM && window.DD_RUM.addAction('hello', {'action': 'qux'})
```

El código de ejemplo crea el siguiente evento de acción:

```json
{
  "type": "action",
  "context": {
    "global": {
      "foo": "bar"
    },
    "action": "qux"
  },
  "action": {
    "id": "xxx",
    "target": {
      "name": "hello"
    },
    "type": "custom"
  },
  ...
}
```

Si un evento o una solicitud supera cualquiera de las [limitaciones técnicas de RUM enumeradas][16], se rechaza en el punto de recepción de Datadog.

## Advertencia de "Los datos del cliente superan el umbral recomendado" {% #customer-data-exceeds-the-recommended-threshold-warning %}

El SDK de RUM para navegador le permite establecer [contexto global][10], [información del usuario][11] y [marcadores][12], que luego se incluyen con los eventos recopilados.

Para minimizar el impacto en el ancho de banda del usuario, el SDK de RUM para navegador limita los datos enviados a la ingesta de Datadog. Sin embargo, el envío de grandes volúmenes de datos aún puede afectar el rendimiento para los usuarios con conexiones a internet lentas.

Para obtener la mejor experiencia de usuario, Datadog recomienda mantener el tamaño del contexto global, la información del usuario y los marcadores por debajo de 3 KiB. Si los datos superan este límite, se muestra una advertencia: `The data exceeds the recommended 3KiB threshold.`

Desde v5.3.0, el SDK de RUM para navegador admite la compresión de datos a través del `compressIntakeRequest` [parámetro de inicialización][13]. Cuando se habilita, este límite recomendado se extiende de 3 KiB a 16 KiB.

## Advertencia de bloqueo de lectura de origen cruzado {% #cross-origin-read-blocking-warning %}

En navegadores basados en Chromium, cuando el SDK de RUM para navegador envía datos a la ingesta de Datadog, se imprime una advertencia CORB en la consola: `Cross-Origin Read Blocking (CORB) blocked cross-origin response`.

La advertencia se muestra porque la ingesta devuelve un objeto JSON no vacío. Este comportamiento es un [problema de Chromium][8] reportado. No afecta al SDK de RUM para navegador y se puede ignorar de forma segura.

## Advertencia "Deobfuscation failed" {% #deobfuscation-failed-warning %}

Aparece una advertencia cuando la desofuscación falla para una traza de pila. Si la traza de pila no está ofuscada desde el principio, puede ignorar esta advertencia. De lo contrario, utilice la [página RUM Debug Symbols][14] para ver todos los mapas de código fuente que haya cargado. Consulte [Investigue trazas de pila ofuscadas con RUM Debug Symbols][15].

[1]: /es/help
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md
[3]: /es/real_user_monitoring/setup/install/?platform=browser
[4]: /es/real_user_monitoring/guide/proxy-rum-data/
[5]: /es/integrations/content_security_policy_logs/#use-csp-with-real-user-monitoring-and-session-replay
[6]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser#manually-track-views
[7]: /es/real_user_monitoring/setup/data_collected/?platform=browser&tab=session
[8]: https://bugs.chromium.org/p/chromium/issues/detail?id=1255707
[9]: /es/real_user_monitoring/guide/sampling-browser-plans/
[10]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[11]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-user-information
[12]: /es/real_user_monitoring/enrich_rum_data/track_feature_flags/
[13]: /es/real_user_monitoring/setup/install/?platform=browser
[14]: https://app.datadoghq.com/source-code/setup/rum
[15]: /es/real_user_monitoring/guide/debug-symbols
[16]: /es/real_user_monitoring/rum_terms_and_concepts/#technical-limitations
[17]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/