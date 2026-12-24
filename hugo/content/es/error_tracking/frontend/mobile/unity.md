---
code_lang: unity
code_lang_weight: 80
description: Aprenda a realizar el seguimiento de los errores de Unity con Error Tracking.
further_reading:
- link: https://github.com/DataDog/dd-sdk-unity
  tag: Código fuente
  text: Código fuente de dd-sdk-unity
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: Documentación
  text: Conozca Error Tracking
title: Informes de fallos y Error Tracking de Unity
type: multi-code-lang
---
## Descripción general {#overview}

Habilite los informes de fallos y Error Tracking para obtener informes completos de fallos y tendencias de errores con Real User Monitoring.

Sus informes de fallos aparecen en [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Configuración {#setup}

Si aún no ha configurado el SDK de Datadog Unity, siga las [instrucciones de configuración en la aplicación][2] o consulte la [documentación de configuración de Unity][3].

Para habilitar los informes de fallos y errores, consulte [Realizar el seguimiento de errores y fallos][7].

## Obtenga seguimientos de pila desofuscados y simbolizados {#get-deobfuscated-and-symbolicated-stack-traces}

Los archivos de mapeo se utilizan para desofuscar y simbolizar los seguimientos de pila, lo que ayuda en la depuración de errores. Al utilizar un ID de compilación único que se genera, Datadog hace coincidir automáticamente los seguimientos de pila correctos con los archivos de mapeo correspondientes. Independientemente de cuándo se cargó el archivo de mapeo (ya sea durante las compilaciones de preproducción o producción), la información correcta está disponible para procesos de control de calidad eficientes al revisar los fallos y errores reportados en Datadog.

### Mapeo de archivos y líneas con IL2CPP {#file-and-line-mapping-with-il2cpp}

Cuando se utiliza el backend de IL2CPP (el predeterminado para iOS), los seguimientos de pila de C# de Unity carecen de cualquier información de archivo o línea. Esta información se puede recuperar de los archivos de símbolos nativos y un archivo de mapeo de IL2CPP, siempre que los seguimientos de pila de C# estén mapeados a pilas nativas. Para habilitar esto, marque la opción {{< ui >}}Perform Native Stack Mapping{{< /ui >}} en la configuración de su proyecto de Unity en la sección de Datadog y cargue sus archivos de símbolos y de mapeo de IL2CPP como se describe a continuación.

**Nota**: Incluso si la opción está marcada, Native Stack Mapping solo se habilita en compilaciones que no son de desarrollo.

### Cargue archivos de símbolos en Datadog {#upload-symbol-files-to-datadog}

Los informes de fallos nativos se recopilan en un formato sin procesar y en su mayoría contienen direcciones de memoria. Para asociar estas direcciones con información legible sobre los símbolos, Datadog requiere que cargue archivos `.dSYM` de iOS, archivos `.so` de NDK, archivos de mapeo de Proguard de Android y/o un archivo de mapeo de IL2CPP, que se generan durante la compilación de su aplicación.

La herramienta de línea de comandos [@datadog/datadog-ci][4] admite la carga de todos los archivos necesarios (dSYMs, sos, archivos de mapeo de Proguard de Android y de mapeo de IL2CPP) en un solo comando.

Primero, instale la herramienta `datadog-ci` siguiendo las instrucciones anteriores y cree un archivo `datadog-ci.json` en la raíz de su proyecto, que contenga su clave de API y (opcionalmente) su sitio de Datadog:

```json
{
  "apiKey": "<YOUR_DATADOG_API_KEY>",
  "datadogSite": "datadoghq.eu"  // Optional if you are using datadoghq.com
}
```

Debido a que este archivo contiene su clave de API, no debe incluirse en el control de versiones.

Alternativamente, puede configurar las variables de entorno `DATADOG_API_KEY` y `DATADOG_SITE`.

Luego, puede usar el siguiente comando para cargar todos los archivos necesarios para la simbolización y desofuscación de sus informes de fallos:

```sh
# From your build output directory
datadog-ci unity-symbols upload --ios
```

Para Android, exporte un proyecto de Android (en lugar de compilar el APK directamente) y compile usando el proyecto exportado. Luego puede ejecutar datadog-ci desde el directorio del proyecto exportado:

```sh
# From your exported project directory
datadog-ci unity-symbols upload --android
```

**Nota**: Volver a cargar un mapa del código fuente no sobrescribe el existente si el ID de compilación no ha cambiado.

Para obtener una lista completa de opciones, consulte la `datadog-ci` [documentación de símbolos de Unity][5].

### Listar archivos de símbolos cargados {#list-uploaded-symbol-files}

Consulte la página [{{< ui >}}RUM Debug Symbols{{< /ui >}}][6] para ver todos los símbolos cargados.

## Limitaciones {#limitations}

Los archivos de mapeo tienen un límite de tamaño de **800 MB** cada uno, mientras que los archivos dSYM tienen un límite de **2 GB** cada uno, sin comprimir, en cargas de archivos zip de hasta **800 MB**.

## Pruebe su implementación {#test-your-implementation}

Para verificar su configuración de Unity Crash Reporting y Error Tracking, provoque un error en su aplicación y confirme que el error aparece en Datadog.

1. Asegúrese de no estar ejecutando una compilación de desarrollo. Desmarque la casilla {{< ui >}}Development Build{{< /ui >}} en la configuración de compilación de Unity.
2. Ejecute su aplicación en un simulador, emulador o en un dispositivo real. Si está ejecutando la aplicación en iOS, asegúrese de que el depurador no esté conectado. De lo contrario, Xcode captura el fallo antes que el SDK de Datadog.
3. Ejecute código que contenga un error o un fallo. Por ejemplo:

   ```cs
   void ThrowError() {
    throw new Exception("My Exception")
   }
   ```

4. Para informes de errores ofuscados que no resultan en un fallo, puede verificar la simbolización y desofuscación en [{{< ui >}}Error Tracking{{< /ui >}}][1].
5. Para los fallos, después de que ocurra el fallo, reinicie su aplicación y espere a que el SDK de Unity cargue el informe de fallo en [{{< ui >}}Error Tracking{{< /ui >}}][1].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /es/real_user_monitoring/setup/install/?platform=unity
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/unity-symbols
[6]: https://app.datadoghq.com/source-code/setup/rum
[7]: /es/real_user_monitoring/setup/enable_rum/track_errors/?platform=unity