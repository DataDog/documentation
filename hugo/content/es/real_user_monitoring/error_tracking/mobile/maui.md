---
aliases:
- /es/real_user_monitoring/error_tracking/maui
- /es/error_tracking/frontend/mobile/maui/
code_lang: maui
code_lang_weight: 55
description: Configure Error Tracking para sus aplicaciones .NET MAUI.
further_reading:
- link: /real_user_monitoring/error_tracking/
  tag: Documentación
  text: Comience con Error Tracking
- link: /real_user_monitoring/error_tracking/explorer
  tag: Documentación
  text: Visualice los datos de Error Tracking en el Explorador
title: Informes de fallos y Error Tracking de .NET MAUI
type: multi-code-lang
---
## Descripción general {#overview}

Error Tracking procesa los errores recopilados del SDK de .NET MAUI.

Habilite Crash Reporting y Error Tracking de .NET MAUI para obtener informes de fallos completos, trazas de pila de C# y nativas de iOS simbolizadas, trazas de pila de Android desofuscadas y tendencias de errores en iOS y Android. Sus informes de fallos aparecen en [{{< ui >}}Error Tracking{{< /ui >}}][1].

### Error Tracking de C# {#c-error-tracking}

El Error Tracking de C# se habilita automáticamente tan pronto como se habilita RUM — no se requiere configuración adicional. El SDK captura:

- Excepciones de C# no controladas (`AppDomain.UnhandledException`)
- Excepciones de tareas no observadas (`TaskScheduler.UnobservedTaskException`)

También puede informar manualmente un error con `DdRum.AddError`.

### Crash Reporting nativo (opcional) {#native-crash-reporting-optional}

`NativeCrashReportEnabled` **solo** es necesario si también desea capturar fallos que se originan en código nativo de iOS o Android; por ejemplo, un fallo de Objective-C/Swift en iOS, o un fallo de JNI/Kotlin en Android. El Error Tracking de C# funciona sin él.

Para habilitar Crash Reporting nativo, establezca `NativeCrashReportEnabled = true` en la configuración del SDK:

```csharp
.UseDatadog(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    NativeCrashReportEnabled = true,
})
```

<div class="alert alert-info">
Cuando <code>NativeCrashReportEnabled = true</code>, una excepción de C# no controlada que provoca el cierre inesperado de una aplicación iOS en el hilo principal se informa <strong>dos veces</strong>. Un reporte es un error de C# capturado por <code>AppDomain.UnhandledException</code>. El otro es un fallo nativo capturado por el sistema de informes de fallos de iOS. Ambos eventos comparten la misma sesión y vista de RUM, por lo que puede correlacionarlos en el Explorador.
<br><br>En Android, el fallo de C# se informa una vez, aunque a veces puede aparecer un fallo nativo independiente mientras la aplicación se cierra.<br><br>Para mantener solo uno de los dos, use <a href="/real_user_monitoring/application_monitoring/maui/advanced_configuration/#modify-or-drop-rum-events"><code>ErrorEventMapper</code></a> para descartar la copia que no se ajuste a su flujo de trabajo. Por ejemplo, filtre por <code>Source</code> o <code>Stacktrace</code> contenido.
</div>

## Configuración {#setup}

Si aún no ha configurado el SDK de .NET MAUI, siga las [instrucciones de configuración en la aplicación][2] o consulte la [documentación de configuración de .NET MAUI][3].

## Obtenga trazas de pila simbolizadas {#get-symbolicated-stack-traces}

Para resolver los nombres de archivos y números de línea de C#, las direcciones de fallos nativos de iOS y los nombres de clases y métodos ofuscados de Android, cargue los archivos de símbolos de su aplicación en Datadog. La simbolización ocurre en el servidor en cada evento de error.

| Plataforma | Archivo de símbolos | Qué cubre | Generado por |
|---|---|---|---|
| iOS | `.dSYM` paquete | Fallos nativos y nombres de métodos de C# compilados con AOT | `dotnet publish -r ios-arm64` |
| Android | `mapping.txt` | Nombres de clases y métodos de Java/Kotlin ofuscados con R8/ProGuard | `dotnet publish` con R8 habilitado (consulte [Habilitar R8 en Android](#enable-r8-on-android)) |
| iOS y Android | PDB portátil (`.pdb`) | Nombres de archivos y números de línea para trazas de pila de C# administradas | `dotnet publish` con símbolos de depuración portátiles habilitados |

### Cómo funciona la simbolización de C# {#how-c-symbolication-works}

Las compilaciones Release de .NET MAUI no incluyen los archivos que el entorno de ejecución del dispositivo necesita para asociar un marco de pila con un archivo de código fuente y una línea. En su lugar, el SDK resuelve los marcos de C# en el servidor utilizando los archivos PDB portátiles de su aplicación:

1. En tiempo de compilación, el paquete `Datadog.Maui` genera un manifiesto de ID de depuración (`dd_debug_ids.json`) que registra el ID de depuración de cada ensamblado incluido en la aplicación y lo empaqueta dentro de ella.
2. En tiempo de ejecución, cuando el SDK informa un error de C#, adjunta el ID de depuración del ensamblado, el token del método y el desplazamiento IL de cada marco de pila administrado.
3. Durante la publicación, el SDK carga el PDB portátil correspondiente a cada ensamblado distribuido. En las compilaciones para dispositivos iOS, el enlazador reescribe el ensamblado de la aplicación, por lo que el SDK carga el PDB producido por el enlazador en lugar de la copia previa al enlace en el directorio de salida de la compilación.
4. Datadog hace coincidir cada marco de pila con su PDB portátil mediante el ID de depuración y determina el nombre del archivo y el número de línea.

En iOS, los números de línea dependen de los desplazamientos de IL que informa el tiempo de ejecución de Mono AOT. Consulte [Números de línea de C# en iOS](#c-line-numbers-on-ios).

Los archivos PDB portátiles no necesitan incluirse dentro de la aplicación. En iOS, cuando la carga de símbolos está habilitada, el SDK elimina cualquier PDB portátil del paquete de la aplicación publicada de forma predeterminada (consulte `DatadogKeepPortablePdbs` en [Configuration](#configuration)).

### Cargue símbolos con `datadog-ci` {#upload-symbols-with-datadog-ci}

El paquete NuGet `Datadog.Maui` incluye destinos de MSBuild que cargan símbolos en Datadog automáticamente como parte de `dotnet publish`. Para habilitarlo:

#### 1. Instale `datadog-ci` {#1-install-datadog-ci}

```bash
npm install -g @datadog/datadog-ci
```

Verifique la instalación con `datadog-ci version`. La carga de PDB portátiles requiere `datadog-ci` v5.25.0 o posterior. Las versiones anteriores no incluyen el comando `ppdb-symbols upload`.

#### 2. Configure su clave de API de Datadog {#2-set-your-datadog-api-key}

Exporte la clave en el shell que ejecuta `dotnet publish`:

```bash
export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>
```

Para entornos de CI, configure `DATADOG_API_KEY` como una variable de entorno protegida/secreta en su ejecutor. No confirme la clave en el control de código fuente.

Para pruebas locales, puede pasar la clave como una propiedad de MSBuild (`-p:DatadogApiKey=...`), pero **no configure `DatadogApiKey` en su `.csproj`**. Ese archivo está registrado en el control de código fuente.

#### 3. Habilite la carga {#3-enable-the-upload}

Establezca `DatadogUploadSymbols=true` ya sea como una entrada `<PropertyGroup>` en su `.csproj` o en la línea de comandos `dotnet publish`. Los destinos de MSBuild se ejecutan automáticamente después de la publicación. Si falta `datadog-ci` o la clave de API no está configurada, se omite la carga y se muestra un mensaje; la compilación continúa.

{{< tabs >}}
{{% tab "iOS" %}}

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true
```

El paquete `.dSYM` generado junto al `.app` y los PDB portátiles de los ensamblados de su aplicación se cargan. Los dSYM solo se producen para compilaciones para dispositivos (`-r ios-arm64`). `dotnet publish` no admite compilaciones de simulador (`iossimulator-arm64`), por lo que no se carga nada para ellas, incluidos los PDB portátiles. Para cargar PDB portátiles desde una compilación de simulador, ejecute:

```bash
dotnet build -c Release -f net10.0-ios -r iossimulator-arm64 \
  -p:DatadogUploadSymbols=true "-t:Build;DatadogUploadPortablePdb"
```

{{% /tab %}}
{{% tab "Android" %}}

```bash
dotnet publish -c Release -f net10.0-android \
  -p:DatadogUploadSymbols=true
```

El archivo `mapping.txt` de R8 y los PDB portátiles de los ensamblados de su aplicación se cargan. El archivo de asignación solo se genera cuando R8 está habilitado (consulte [Habilitar R8 en Android](#enable-r8-on-android)).

{{% /tab %}}
{{< /tabs >}}

Los PDB portátiles se cargan para los ensamblados de su aplicación y los de los proyectos a los que hace referencia, es decir, para cada ensamblado cuyo archivo `.pdb` se escribe en el directorio de salida de la compilación. Para incluir PDB enviados dentro de paquetes NuGet, cópielos al directorio de salida de compilación con `<CopyDebugSymbolFilesFromPackages>true</CopyDebugSymbolFilesFromPackages>`. El SDK carga solo los PDB que coinciden con los ensamblados que envía su aplicación. En Android, los ensamblados que el recortador (trimmer) reescribe, como `Microsoft.Maui`, no tienen un PDB coincidente, por lo que sus marcos de pila solo muestran los nombres de los métodos.

La carga de PDB portátiles requiere símbolos de depuración portátiles, que es el valor predeterminado de .NET. Si su proyecto lo anula, establezca `<DebugType>portable</DebugType>` para la configuración que publica.

Cargue los símbolos de la misma compilación que distribuye. Las compilaciones pueden obtener nuevos ID de depuración incluso cuando el código fuente no cambia, y las compilaciones Release de iOS siempre lo hacen, por lo que los símbolos de otra compilación del mismo código no coinciden.

### Habilitar R8 en Android {#enable-r8-on-android}

De forma predeterminada, las compilaciones Release de .NET MAUI para Android no ejecutan R8, por lo que no se genera ningún archivo `mapping.txt`. Para habilitarlo, agregue lo siguiente a su `.csproj`:

```xml
<PropertyGroup Condition="'$(Configuration)' == 'Release'">
  <AndroidLinkTool>r8</AndroidLinkTool>
  <AndroidCreateProguardMappingFile>true</AndroidCreateProguardMappingFile>
</PropertyGroup>
```

El archivo de asignación se genera en `bin/Release/net10.0-android/mapping.txt`.

El archivo de asignación se carga con la propiedad `DatadogServiceName` y el `ApplicationDisplayVersion` de su aplicación. Para que Datadog lo haga coincidir con sus informes de fallos, ambos valores deben coincidir con el servicio y la versión que el SDK informa en tiempo de ejecución.

### Configuración {#configuration}

Toda la configuración se realiza mediante propiedades de MSBuild, ya sea en `.csproj` `<PropertyGroup>` o en la línea de comandos de `dotnet publish` con `-p:`.

| Propiedad | Requerido | Predeterminado | Descripción |
|---|---|---|---|
| `DatadogUploadSymbols` | Sí | `false` | Establecer en `true` para habilitar la carga de símbolos después de la publicación. |
| `DatadogServiceName` | No | `$(AssemblyName)` | Nombre del servicio utilizado para identificar su aplicación en Datadog. Debe coincidir con el `Service` que pasa a `DdSdkConfiguration` en tiempo de ejecución. |
| `DatadogSite` | No | — | El sitio de Datadog que recibe la carga (por ejemplo, `datadoghq.eu`, `us5.datadoghq.com`). Debe coincidir con el valor `Site` establecido en `DdSdkConfiguration`. Si no se establece, `datadog-ci` lee la variable de entorno `DATADOG_SITE` o `DD_SITE` y utiliza `datadoghq.com` de forma predeterminada. Establecer esta propiedad anula ambas variables de entorno. |
| `DatadogApiKey` | No | — | Clave de API pasada directamente. Si no se establece, se utiliza la variable de entorno `DATADOG_API_KEY` en su lugar. |
| `DatadogFailOnSymbolUploadError` | No | `false` | Establezca en `true` para que la compilación falle cuando falle una carga de símbolos. De forma predeterminada, los errores se informan como advertencias de MSBuild. |
| `DatadogKeepPortablePdbs` | No | `false` | Solo iOS. Se aplica solo cuando `DatadogUploadSymbols=true`. Algunas configuraciones de depuración (por ejemplo, `soft-debug`) incluyen el PDB portátil dentro del `.app`. Debido a que la simbolización de C# utiliza el PDB cargado, el SDK lo elimina del paquete de forma predeterminada. Establezca en `true` para mantenerlo en el paquete. |

```xml
<PropertyGroup>
  <DatadogServiceName>my-maui-app</DatadogServiceName>
  <DatadogSite>datadoghq.eu</DatadogSite>
</PropertyGroup>
```

El registrador de terminal que `dotnet publish` utiliza de forma predeterminada oculta la salida informativa. Para ver los mensajes de carga de Datadog, agregue `-v n -tl:off`:

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -v n -tl:off
```

Después de publicar, un resumen muestra el resultado de cada carga (`uploaded`, `FAILED`, `skipped` o `not run`).

### Errores de carga {#upload-failures}

De forma predeterminada, una carga fallida produce una advertencia de MSBuild y la compilación sigue teniendo éxito, por lo que un problema de carga de símbolos no bloquea la distribución de su aplicación. Para convertir los errores de carga en errores de compilación, lo cual se recomienda en CI, pase `-p:DatadogFailOnSymbolUploadError=true`.

Después de la carga, los símbolos tardan hasta 5 minutos en procesarse. Puede confirmar que fueron recibidos en [{{< ui >}}Error Tracking{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Symbol Files{{< /ui >}}][4].

### Cargar PDB portátiles manualmente {#upload-portable-pdbs-manually}

Datadog recomienda usar los destinos de MSBuild anteriores, ya que seleccionan los archivos PDB correctos para usted. Si necesita cargar desde un paso independiente, ejecute:

```bash
datadog-ci ppdb-symbols upload <FOLDER_WITH_PDBS> \
  --debug-id-manifest obj/<CONFIGURATION>/<TARGET_FRAMEWORK>/<RUNTIME_IDENTIFIER>/dd_debug_ids.json
```

En compilaciones para dispositivos iOS, cargue los archivos PDB desde `obj/.../linked/`, no desde `bin/`. El enlazador reescribe sus ensamblados, y solo los PDB que escribe coinciden con la aplicación que distribuye. Cargar el PDB incorrecto produce números de línea incorrectos sin ninguna advertencia.

## Limitaciones {#limitations}

### Ensamblados de C# sin PDB portátiles {#c-assemblies-without-portable-pdbs}

Los elementos de la pila de C# se resuelven en nombres de archivo y números de línea solo para los ensamblados cuyos PDB portátiles se hayan cargado. Los elementos de la pila de los ensamblados de .NET Framework, de los ensamblados que reescribe el recortador de Android (como `Microsoft.Maui`) y de los ensamblados de terceros cuyos PDB no están en el directorio de salida de la compilación se resuelven solo en nombres de método.

### Errores reportados manualmente {#manually-reported-errors}

Los nombres de archivo y números de línea de C# se resuelven solo para errores que el SDK captura automáticamente: excepciones no controladas y excepciones de tareas no observadas. Los errores que usted reporta con `DdRum.AddError` pasan la traza de pila como texto, por lo que se muestran tal como se reportaron, sin nombres de archivo ni números de línea.

### Errores de C# en Log Management {#c-errors-in-log-management}

La simbolización de C# se aplica a los errores recopilados por RUM. Las trazas de pila de C# enviadas a Log Management no están simbolizadas.

### Números de línea de C# en iOS {#c-line-numbers-on-ios}

En iOS, las compilaciones Release registran elementos de la pila de C# sin un desplazamiento de IL. Para esos elementos de la pila, Datadog muestra el nombre del archivo y la primera línea del método, no la línea exacta en la que se produjo la excepción.

Para obtener números de línea exactos, compile la aplicación con información de depuración (soft-debug) al publicarla con las dos propiedades siguientes:

```bash
dotnet publish -c Release -f net10.0-ios -r ios-arm64 \
  -p:DatadogUploadSymbols=true -p:MtouchDebug=true -p:MtouchUseLlvm=false
```

Ambas propiedades son necesarias: las compilaciones Release usan LLVM de forma predeterminada, y LLVM desactiva soft-debug. Soft-debug aumenta el tamaño del binario de la aplicación y puede hacer que la aplicación sea más lenta. Las compilaciones Debug usan soft-debug de forma predeterminada.

Las compilaciones con soft-debug también incluyen el PDB portátil dentro del `.app`. Cuando la carga de símbolos está habilitada, el SDK lo elimina del paquete de forma predeterminada, porque la simbolización utiliza el PDB cargado. Para conservarlo, establezca `DatadogKeepPortablePdbs=true`.

En Android, las compilaciones Release registran desplazamientos de IL, por lo que los elementos de la pila de C# muestran la línea exacta.

### Tamaño de archivo {#file-sizing}

Los paquetes dSYM (iOS) pueden llegar a pesar hasta **2 GB** cada uno.

### Recopilación {#collection}

El SDK maneja los informes de fallos con los siguientes comportamientos:

- Los fallos solo se pueden detectar después de que el SDK se haya inicializado. Inicialice el SDK lo antes posible en `MauiProgram.CreateMauiApp`.
- Los fallos de RUM deben estar adjuntos a una vista de RUM. Si ocurre un fallo antes de que una vista sea visible (o después de que el usuario haya movido la aplicación a segundo plano), el fallo se silencia y no se informa. Para mitigar esto, configure `TrackBackgroundEvents = true` en `DdRumConfiguration`.
- Solo se conservan los fallos que ocurren en sesiones muestreadas.

### Fallas nativas de Android {#android-native-crashes}

Cuando `NativeCrashReportEnabled = true`, el SDK también captura fallas nativas (C/C++) en Android. El SDK no carga ningún archivo `.so` para estas fallas.

En una aplicación MAUI, la mayor parte del código nativo proviene del tiempo de ejecución de .NET (`libmonosgen-2.0.so`, `libmonodroid.so`), de la propia biblioteca NDK de Datadog y del código C# compilado con antelación (`libaot-*.dll.so`). No hay información de depuración disponible para el tiempo de ejecución y las bibliotecas de Datadog, por lo que sus elementos de la pila no se simbolizan. Los elementos de la pila de C# dentro de una falla nativa no muestran nombres de archivo ni números de línea, incluso si carga los archivos `libaot-*.dll.so`.

Si distribuye sus propias bibliotecas nativas de C/C++, cargue sus archivos `.so` sin eliminar símbolos con `datadog-ci elf-symbols upload <PATH_TO_SO_DIRECTORY>`.

## Pruebe su implementación {#test-your-implementation}

Para verificar su configuración de Crash Reporting y Error Tracking, provoque un fallo y confirme que el error aparece en Datadog:

1. Publique su aplicación con `DatadogUploadSymbols=true` y ejecútela en un dispositivo real o emulador (los dSYM solo se generan para compilaciones de dispositivo en iOS).
2. Ejecute código que genere una excepción no controlada. Por ejemplo:

   ```csharp
   void OnButtonClicked(object sender, EventArgs e)
   {
       throw new InvalidOperationException("Crash the app");
   }
   ```

3. Después del fallo, reinicie su aplicación y espere a que el SDK cargue el informe de fallo.
4. Confirme el evento en [{{< ui >}}Error Tracking{{< /ui >}}][1]. Los elementos de la pila de C# de los ensamblados de su aplicación muestran nombres de archivo y números de línea, los elementos nativos de la pila de iOS de una compilación de dispositivo se simbolizan y los elementos ofuscados de la pila de Android se desofuscan.

## Solución de problemas {#troubleshooting}

**`Skipping symbol upload — datadog-ci is not installed`**:
Ejecute `npm install -g @datadog/datadog-ci` y verifique con `datadog-ci version`.

**`Skipping symbol upload — DATADOG_API_KEY is not set`**:
Exporte la clave en su shell: `export DATADOG_API_KEY=<YOUR_DATADOG_API_KEY>`. Verifique con `echo $DATADOG_API_KEY`.

**`Skipping dSYM upload — file not found`**:
Los dSYM solo se generan para compilaciones de dispositivo (`-r ios-arm64`). Las compilaciones del simulador no generan dSYMs. Para cargar PDB portátiles desde una compilación de simulador, consulte la pestaña de iOS en [Habilitar la carga](#3-enable-the-upload).

**`Skipping mapping upload — mapping.txt not found`**:
R8 no está habilitado para la compilación. Agregue `<AndroidLinkTool>r8</AndroidLinkTool>` y `<AndroidCreateProguardMappingFile>true</AndroidCreateProguardMappingFile>` a su `.csproj`. Consulte [Habilitar R8 en Android](#enable-r8-on-android).

**`Skipping Portable PDB upload — no debug-id manifest found`**:
El manifiesto de ID de depuración (`dd_debug_ids.json`) se genera durante la compilación ejecutada por `dotnet publish`. Confirme que la compilación se realizó correctamente y que los símbolos de depuración están habilitados con `<DebugType>portable</DebugType>`.

**`Skipping Portable PDB upload — no Portable PDB found`**:
No se escribió ningún archivo `.pdb` en el directorio de salida de la compilación. Confirme que los símbolos de depuración estén habilitados para la configuración que publica, con `<DebugType>portable</DebugType>`.

**Advertencia: no se encontró ningún PDB portátil que coincida con el ensamblado distribuido**:
Para uno o más ensamblados, ninguno de los archivos PDB encontrados coincide con el ensamblado que distribuye la aplicación, por lo que los elementos de la pila de C# de esos ensamblados no se resuelven en nombres de archivo ni números de línea. La salida de publicación enumera cada ensamblado afectado en una línea `not uploading a Portable PDB for <assembly>`. Esto puede suceder cuando los archivos PDB quedan de una compilación anterior. Elimine los directorios `bin/` y `obj/` y vuelva a publicar.

**Los elementos de la pila de C# muestran nombres de métodos, pero no nombres de archivo ni números de línea**:
Confirme que el resumen de publicación informe la carga del PDB portátil como `uploaded` y que los elementos de la pila pertenezcan a uno de los ensamblados de su aplicación. Consulte [Ensamblados de C# sin PDB portátiles](#c-assemblies-without-portable-pdbs). Si el error se informó con `DdRum.AddError`, consulte [Errores reportados manualmente](#manually-reported-errors).

**Los elementos de la pila de C# de iOS muestran la primera línea del método en lugar de la línea que lanzó la excepción**:
Las compilaciones Release de iOS informan elementos de la pila de C# sin un desplazamiento de IL. Consulte [Números de línea de C# en iOS](#c-line-numbers-on-ios).

**No se ve ninguna salida de Datadog durante la publicación**:
El registrador de la terminal oculta los mensajes informativos. Agregue `-v n -tl:off` a su comando `dotnet publish`.

**La carga se completa, pero los símbolos no aparecen en Datadog**:
Los símbolos pueden tardar hasta 5 minutos en procesarse. Verifique [{{< ui >}}Error Tracking{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Symbol Files{{< /ui >}}][4].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /es/real_user_monitoring/application_monitoring/maui/setup
[4]: https://app.datadoghq.com/source-code/setup/symbols