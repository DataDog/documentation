## Notificación automática de errores {% #automated-error-reporting %}

El seguimiento de errores de C# comienza automáticamente cuando RUM está habilitado, sin necesidad de configuración adicional. El SDK captura excepciones no controladas (`AppDomain.UnhandledException`) y excepciones de tareas no observadas (`TaskScheduler.UnobservedTaskException`) y las informa como errores de RUM.

Para informar también sobre fallos que se originen en código nativo de iOS o Android, establezca `NativeCrashReportEnabled` en la configuración del SDK:

```csharp
.UseDatadog(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    NativeCrashReportEnabled = true,
})
```

## Notificación manual de errores {% #manual-error-reporting %}

Para informar un error específico, llame a `DdRum.AddError` con el mensaje, la fuente y una cadena de traza de pila:

```csharp
DdRum.AddError("Something went wrong", RumErrorSource.Source, "stacktrace here");
```

Para los atributos recopilados, consulte [Datos recopilados][1].

## Cargue símbolos de depuración para obtener trazas de pila desofuscadas {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Para resolver nombres de métodos y direcciones de bloqueo en informes de fallos nativos de iOS, cargue el paquete `.dSYM` de su aplicación en Datadog. El paquete NuGet `Datadog.Maui` incluye un destino de MSBuild que carga símbolos automáticamente como parte de `dotnet publish`:

1. Instale la herramienta de línea de comandos `datadog-ci`:

   ```bash
   npm install -g @datadog/datadog-ci
   ```

2. Exporte su clave de API de Datadog en el shell que ejecuta `dotnet publish`. En entornos de CI, guárdela como una variable de entorno secreta. No registre la clave en el control de código fuente.

   ```bash
   export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>
   ```

3. Establezca `DatadogUploadSymbols=true` en su `.csproj` o en la línea de comandos, y publique una compilación de dispositivo:

   ```bash
   dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
     -p:DatadogUploadSymbols=true
   ```

Los dSYMs solo se generan para compilaciones de dispositivo (`-r ios-arm64`). Establezca las propiedades de MSBuild `DatadogServiceName` y `DatadogSite` si difieren de los valores predeterminados, para que coincidan con la configuración de su SDK. Con `DatadogUploadSymbols=true`, los archivos PDB portátiles se cargan en iOS y Android, y los archivos de mapeo R8/ProGuard de Android se cargan cuando R8 está habilitado. Para obtener la lista completa de propiedades y limitaciones, consulte [Informes de fallos y Error Tracking de .NET MAUI][2].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=maui
[2]: /es/error_tracking/frontend/mobile/maui/
