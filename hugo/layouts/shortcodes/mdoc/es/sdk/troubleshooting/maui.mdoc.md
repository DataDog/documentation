<!--
This partial contains troubleshooting content for the .NET MAUI SDK.
It can be included in the .NET MAUI SDK troubleshooting page or in the unified client_sdks view.
-->

## Descripción general {% #overview %}

Si encuentra problemas al usar el SDK de .NET MAUI de Datadog, consulte los [problemas abiertos en GitHub][1] para conocer problemas y soluciones conocidos. Si continúa teniendo problemas, comuníquese con [Datadog Support][2] para obtener más ayuda.

## Habilitar registro detallado del SDK {% #enable-verbose-sdk-logging %}

Puede habilitar el registro detallado del SDK para ayudar a diagnosticar problemas. Establezca `Verbosity` en la configuración del SDK: todos los mensajes internos en el nivel proporcionado o superior se escriben en Logcat (Android) y en la consola del depurador de Xcode (iOS):

```csharp
using Datadog.Maui;
using Datadog.Maui.Configuration;

DdSdk.Initialize(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    Verbosity = SdkVerbosity.DEBUG,
});
```

Niveles admitidos: `DEBUG`, `INFO`, `WARN`, `ERROR`. La misma propiedad se puede establecer mediante JSON ([Configuración basada en archivos][3]):

```json
{ "Verbosity": "DEBUG" }
```

Habilite el registro detallado solo durante el diagnóstico; el volumen adicional de registros puede afectar el rendimiento de la aplicación en dispositivos de depuración.

## No aparecen eventos de RUM en Datadog {% #no-rum-events-appear-in-datadog %}

Realice las siguientes comprobaciones en orden.

### 1. Confirme que el SDK esté inicializado {% #1-confirm-the-sdk-is-initialized %}

`DdSdk.Initialize` (Patrón 2) y `.UseDatadog(...)` (Patrón 1) deben ejecutarse antes de cualquier otra llamada a la Datadog API. Si realiza la inicialización desde una ubicación que no sea la predeterminada (por ejemplo, una ruta de inicio controlada por un marcador), asegúrese de que ese código se ejecute en cada inicio en frío.

Con el registro detallado habilitado, el SDK imprime un mensaje de inicio que confirma el sitio, el entorno y el conjunto de funciones activos.

### 2. Confirme que el consentimiento de seguimiento sea `Granted` {% #2-confirm-tracking-consent-is-granted %}

Si `TrackingConsent` es `Pending` o `NotGranted`, el SDK no envía ningún dato. Actualice el consentimiento en tiempo de ejecución después de que el usuario acepte su diálogo de privacidad:

```csharp
DdSdk.SetTrackingConsent(TrackingConsent.Granted);
```

Consulte [Establecer consentimiento de seguimiento (cumplimiento de GDPR)][4] para ver la máquina de estados completa.

### 3. Confirme el sitio de Datadog correcto {% #3-confirm-the-right-datadog-site %}

El sitio predeterminado es `Us1`. Si su organización está en un sitio diferente (`Us3`, `Us5`, `Eu1`, `Ap1`, `Ap2`, `Us1Fed`), configure `Site` en consecuencia en `DdSdkConfiguration`. El selector de sitio en la parte superior de estas páginas de documentación actualiza los ejemplos de código para que coincidan.

### 4. Confirme el ID de la aplicación y el token del cliente {% #4-confirm-the-application-id-and-client-token %}

Un ID de aplicación incorrecto descarta eventos silenciosamente en el servidor. Compare cuidadosamente los valores con los de la aplicación que creó en [**Digital Experience** > **Add an Application**][5].

## Los eventos aparecen, pero los seguimientos de pila no están simbolizados {% #events-appear-but-stack-traces-are-not-symbolicated %}

Para bloqueos nativos de iOS, el paquete `.dSYM` debe cargarse en Datadog. Consulte [Obtener seguimientos de pila simbolizados][6] para ver la canalización completa.

Para seguimientos de pila de C# administrados, los nombres de archivo y los números de línea se resuelven en el servidor a partir de los archivos PDB portátiles cargados con `datadog-ci`. Sin ellos, las entradas de la pila solo muestran los nombres de los métodos. Consulte [Cómo funciona la simbolización de C#][7] para obtener más detalles.

## Los errores de C# y los bloqueos nativos aparecen dos veces {% #c-errors-and-native-crashes-appear-twice %}

Cuando `NativeCrashReportEnabled = true`, una excepción de C# no controlada que bloquea la aplicación se informa tanto como un error de C# administrado (a través de `AppDomain.UnhandledException`) como un bloqueo nativo (a través del informador de bloqueos de la plataforma). Esto es intencional: los dos eventos comparten una sesión y una vista para que pueda correlacionarlos. Para conservar solo uno, filtre con [`ErrorEventMapper`][8].

## Las acciones automáticas se agrupan en la vista incorrecta {% #automatic-actions-are-bucketed-under-the-wrong-view %}

`TapGestureRecognizer.Tapped` y `SwipeGestureRecognizer.Swiped` solo se activan al finalizar, por lo que un toque o deslizamiento que activa una navegación se registra en la vista de destino en lugar de en la de origen. Esta es una limitación conocida que afecta solo a `View`s con reconocedores de gestos explícitos; los toques `Button` y `ImageButton` no se ven afectados. Consulte [Limitación conocida: navegación basada en gestos][9].

## Los atributos de vista se adjuntan a la vista incorrecta {% #view-attributes-attach-to-the-wrong-view %}

`DdRum.AddViewAttribute` se ejecuta en la vista que está activa en el SDK en el momento de la llamada. Si se llama desde un constructor de página o `OnAppearing`, el SDK aún no ha llamado a `StartView` para la nueva página y el atributo termina en la vista anterior.

Llame a `AddViewAttribute` desde `OnNavigatedTo` en su lugar; para entonces, el SDK habrá iniciado la vista de destino. Consulte [Agregar atributos de vista][10].

## Los símbolos no se cargan después de que `dotnet publish` finaliza {% #symbols-arent-uploaded-after-dotnet-publish-finishes %}

El destino de MSBuild se omite silenciosamente cuando falta `datadog-ci` o `DATADOG_API_KEY` no está configurado. El registrador de terminal oculta esos mensajes de forma predeterminada; agregue `-v n -tl:off` a `dotnet publish` para verlos:

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -v n -tl:off
```

Consulte [Solución de problemas de carga de símbolos][11] para obtener la lista de diagnóstico completa.

[1]: https://github.com/DataDog/dd-sdk-maui/issues
[2]: /es/help/
[3]: /es/real_user_monitoring/setup/install/?platform=maui
[4]: /es/real_user_monitoring/setup/install/?platform=maui
[5]: https://app.datadoghq.com/rum/application/create
[6]: /es/error_tracking/frontend/mobile/maui/#get-symbolicated-stack-traces
[7]: /es/error_tracking/frontend/mobile/maui/#how-c-symbolication-works
[8]: /es/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=maui
[9]: /es/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui#known-limitation-gesture-driven-navigation
[10]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=maui#add-view-attributes
[11]: /es/error_tracking/frontend/mobile/maui/#troubleshooting
