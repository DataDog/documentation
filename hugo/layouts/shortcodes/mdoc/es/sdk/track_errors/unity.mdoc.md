## Informes de errores automatizados {% #automated-error-reporting %}

El informe de bloqueos nativos siempre está activado después de habilitar RUM, sin necesidad de configuración.

Para reenviar también las excepciones no detectadas de los registros de Unity, seleccione {% ui %}Forward Unity Logs{% /ui %} al configurar el SDK. Datadog informa entonces las excepciones registradas con `Debug.LogException` como errores de RUM.

## Informes de errores manuales {% #manual-error-reporting %}

Para informar manualmente una excepción detectada, use `AddError`:

```csharp
try
{
  // Error prone code
}
catch(Exception e)
{
  DatadogSdk.Instance.Rum.AddError(e, RumErrorSource.Source);
}
```

Para los atributos recopilados, consulte [Datos recopilados][1].

## Cargue símbolos de depuración para obtener seguimientos de pila desofuscados {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Los informes de bloqueos nativos contienen principalmente direcciones de memoria. Para asignar estas direcciones a información de símbolos legible, cargue los archivos `.dSYM` de iOS, los archivos `.so` de NDK, los archivos de asignación de Proguard de Android y el archivo de asignación de IL2CPP generados por su compilación.

1. En la sección Datadog de {% ui %}Project Settings{% /ui %}, seleccione {% ui %}Output Symbol Files{% /ui %}. Al usar el backend IL2CPP (el predeterminado para iOS), seleccione también {% ui %}Perform Native Stack Mapping{% /ui %} para obtener información de archivo y línea para los seguimientos de pila de C#.
2. Instale la herramienta de línea de comandos [`@datadog/datadog-ci`][2] y configure las variables de entorno `DATADOG_API_KEY` y `DATADOG_SITE` (o cree un archivo `datadog-ci.json` que no se registre en el control de versiones).
3. Cargue los archivos de símbolos después de cada compilación:

   ```sh
   # iOS: from your build output directory
   datadog-ci unity-symbols upload --ios

   # Android: from your exported Android project directory
   datadog-ci unity-symbols upload --android
   ```

   Para Android, exporte un proyecto de Android en lugar de compilar el APK directamente, y compile desde el proyecto exportado.

Volver a cargar archivos no sobrescribe los existentes si el ID de compilación no ha cambiado. Los archivos de asignación están limitados a 800 MB cada uno. Los archivos dSYM están limitados a 2 GB cada uno, sin comprimir, en cargas de archivos zip de hasta 800 MB. Para ver los símbolos cargados, consulte la página [{% ui %}RUM Debug Symbols{% /ui %}][3]. Para conocer todas las opciones, consulte [Informes de bloqueos de Unity y Error Tracking][4].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=unity
[2]: https://www.npmjs.com/package/@datadog/datadog-ci
[3]: https://app.datadoghq.com/source-code/setup/rum
[4]: /es/error_tracking/frontend/mobile/unity/
