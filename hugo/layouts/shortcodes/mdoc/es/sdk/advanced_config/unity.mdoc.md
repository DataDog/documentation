<!--
This partial contains advanced configuration instructions for the Unity SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si aún no ha configurado el SDK de Datadog Unity para RUM, siga las [instrucciones de configuración en la aplicación][1] o consulte la [documentación de configuración de RUM Unity][2].

## Opciones de inicialización avanzadas {% #advanced-initialization-options %}

`Custom Endpoint`
: Opcional  
**Tipo**: Cadena  
**Predeterminado**: `undefined`  
Envíe datos a un punto de conexión personalizado en lugar del punto de conexión predeterminado de Datadog. Esto es útil para transmitir datos a través de un servidor personalizado que actúa como proxy.

`SDK Verbosity`
: Opcional  
**Tipo**: Enum  
**Predeterminado**: `Warn`  
El nivel de información de depuración que debe generar el SDK de Datadog. Los niveles más altos generan más información. Esta opción es útil para obtener información de depuración del SDK cuando algo no funciona como se esperaba, o para eliminar las entradas de depuración relacionadas con el SDK de los registros de la consola.

`Telemetry Sample Rate`
: Opcional  
**Tipo**: Double  
**Predeterminado**: `20`  
La tasa porcentual a la que Datadog envía datos de telemetría internos. Un valor de 100 significa que todos los datos de telemetría se muestrean y se envían a Datadog.

## Enriquecer datos de RUM {% #enrich-rum-data %}

Para agregar contexto personalizado, información de usuario y más a sus eventos de RUM, consulte [Enriquecer datos de RUM][3].

[1]: https://app.datadoghq.com/rum/application/create
[2]: /es/real_user_monitoring/setup/install/?platform=unity
[3]: /es/real_user_monitoring/enrich_rum_data/
