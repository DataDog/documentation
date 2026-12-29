<!--
.NET profiler setup — self-contained.
Includes its own Requirements, Installation, Enabling the Profiler, and Configuration sections.
-->

El generador de perfiles se incluye dentro de los SDK de Datadog. Si ya está utilizando [APM para recopilar trazas][1] para su aplicación, puede omitir la instalación de la biblioteca e ir directamente a habilitar el generador de perfiles.

## Requisitos {% #requirements %}

Para obtener un resumen de las versiones mínimas y recomendadas del entorno de ejecución y del rastreador en todos los lenguajes, lea [Versiones compatibles de lenguajes y rastreadores][2].

Sistemas operativos compatibles para .NET Framework
: Windows 10{% br /%}
Windows Server a partir de la versión 2012

Sistemas operativos compatibles para .NET Core y .NET 5+
: Linux con glibc 2.17+ (por ejemplo, CentOS 7+) y distribuciones basadas en musl (Alpine){% br /%}
Windows 10{% br /%}
Windows Server a partir de la versión 2012

Serverless
: Azure App Service para Windows y Linux: solo Web Apps; las Function Apps no son compatibles

Runtimes de .NET compatibles (aplicaciones de 64 bits)
: .NET Framework 4.6.1+{% br /%}
.NET Core 2.1, 3.1{% br /%}
.NET 5{% br /%}
.NET 6{% br /%}
.NET 7{% br /%}
.NET 8{% br /%}
.NET 9{% br /%}
.NET 10

{% alert level="danger" %}
Para contenedores, se requiere **más de un núcleo**. Lea la [documentación de solución de problemas][3] para obtener más detalles.
{% /alert %}

Idiomas admitidos
: Cualquier lenguaje que tenga como destino el tiempo de ejecución de .NET, como C#, F# y Visual Basic.

Las siguientes funciones de generación de perfiles están disponibles en las siguientes versiones mínimas de la biblioteca `dd-trace-dotnet`:

| Función                    | Versión requerida de `dd-trace-dotnet` | Versiones requeridas del entorno de ejecución de .NET                                                           |
|----------------------------|------------------------------------|------------------------------------------------------------------------------------------|
| Generación de perfiles de tiempo de pared        | 2.7.0+                             | Todas las versiones de tiempo de ejecución compatibles.                                                          |
| Generación de perfiles de CPU              | 2.15.0+                            | Todas las versiones de tiempo de ejecución compatibles.                                                          |
| Consumo de CPU de GC         | 3.19.0+                            | .NET 5+                                                          |
| Generación de perfiles de excepciones       | 2.31.0+                            | Todas las versiones de tiempo de ejecución compatibles.                                                          |
| Generación de perfiles de asignaciones      | 3.12.0+ / 3.28.0+                  | .NET Framework (requiere Datadog Agent 7.51+ y 3.12.0+) / .NET 6+ (requiere 2.18.0+ pero Datadog recomienda .NET 10 con 3.28+).   |
| Generación de perfiles de contención de bloqueos  | 2.49.0+                            | .NET Framework (requiere Datadog Agent 7.51+) y .NET 5+                                |
| Generación de perfiles de montón en vivo        | 3.28.0+                            | .NET 7+ pero Datadog recomienda .NET 10+.                                                                                  |
| [Integración de Trace con Profiling][4]         | 2.30.0+                            | Todas las versiones de tiempo de ejecución compatibles.                                                          |
| [Generación de perfiles de puntos de conexión][5]  | 2.15.0+                            | Todas las versiones de tiempo de ejecución compatibles.                                                          |
| Línea de tiempo                  | 2.30.0+ (y 3.19.0+ para solicitudes HTTP salientes de más de 50 ms en versión beta y eventos de inicio/fin de subprocesos)     | Todas las versiones de tiempo de ejecución compatibles (excepto que se requiere .NET 5+ para los detalles de la recolección de basura y .NET 7+ para las solicitudes HTTP salientes). |
| [Investigación de fugas de memoria][6] | 3.33.0+      | .NET 6+ (en vista previa)  |

- La generación de perfiles de asignaciones y contención de bloqueos para .NET Framework requiere que el Datadog Agent y las aplicaciones perfiladas se ejecuten en la misma máquina.
- Debido a una limitación de .NET Framework, la generación de perfiles de asignaciones no muestra el tamaño de las asignaciones. En su lugar, solo muestra el conteo.
- La generación de perfiles de asignaciones y de montón en vivo está disponible en .NET 10. Para otras versiones anteriores de .NET, es posible que la distribución estadística del muestreo de asignaciones no sea precisa, por lo que debe esperar que los objetos más grandes se representen con mayor frecuencia
- Continuous Profiler no es compatible con AWS Lambda.
- Continuous Profiler no es compatible con ARM64.

{% alert level="danger" %}
A diferencia de APM, Continuous Profiler no se activa de forma predeterminada cuando se instala el paquete de APM. Debe habilitarlo explícitamente para las aplicaciones que desea perfilar.
{% /alert %}

## Instalación {% #installation %}

Asegúrese de que Datadog Agent v6+ esté instalado y en ejecución. Datadog recomienda usar [Datadog Agent v7+][7]. El generador de perfiles se incluye junto con el SDK (a partir de la v2.8.0), por lo que si ya está utilizando [APM para recopilar trazas][1] para su aplicación, puede omitir la instalación de la biblioteca e ir directamente a [Habilitar el generador de perfiles](#enabling-the-profiler).

De lo contrario, instale el generador de perfiles siguiendo los pasos a continuación, según su sistema operativo.

{% alert level="danger" %}
La instrumentación automática de Datadog depende de la API de perfilado de .NET CLR. Dado que esta API permite solo un suscriptor, ejecute solo una solución de APM en el entorno de su aplicación.
{% /alert %}

Puede instalar Datadog .NET Profiler en toda la máquina para que se pueda instrumentar cualquier servicio de la máquina, o instalarlo para cada aplicación a fin de que los desarrolladores administren la instrumentación mediante las dependencias de la aplicación. Para ver las instrucciones de instalación en toda la máquina, haga clic en la pestaña **Windows** o **Linux**. Para ver las instrucciones de instalación por aplicación, haga clic en la pestaña **NuGet**.

{% tabs %}

{% tab label="Linux con Single Step APM Instrumentation" %}
1. Con [Single Step APM Instrumentation][8], no hay nada más que instalar. Vaya a [Habilitar el generador de perfiles](#enabling-the-profiler) para ver cómo activar el generador de perfiles para una aplicación.

{% alert level="danger" %}
Si APM ya se instaló manualmente, debe desinstalarlo eliminando las siguientes variables de entorno:{% br /%}
- `CORECLR_ENABLE_PROFILING`{% br /%}
- `CORECLR_PROFILER`{% br /%}
- `CORECLR_PROFILER_PATH`{% br /%}
- El valor que apunta a `Datadog.Linux.ApiWrapper.x64.so` en `LD_PRELOAD`{% br /%}
{% br /%}
Por ejemplo, si está configurando estas variables de entorno en el Dockerfile de un servicio, debe eliminarlas para evitar conflictos con Single Step Instrumentation.
Si estas variables de entorno siguen configuradas, se utiliza silenciosamente la versión instalada anteriormente correspondiente en lugar de la instalada con Single Step Instrumentation.
{% /alert %}
{% /tab %}

{% tab label="Linux" %}
Para instalar el .NET Profiler en toda la máquina:

1. Descargue el paquete de [.NET Tracer][9] más reciente que sea compatible con su sistema operativo y arquitectura.

2. Ejecute uno de los siguientes comandos para instalar el paquete y crear el directorio de registros de .NET `/var/log/datadog/dotnet` con los permisos adecuados:

   Debian o Ubuntu
   : `sudo dpkg -i ./datadog-dotnet-apm_<TRACER_VERSION>_amd64.deb && sudo /opt/datadog/createLogPath.sh`

   CentOS 7+ o Fedora
   : `sudo rpm -Uvh datadog-dotnet-apm<TRACER_VERSION>-1.x86_64.rpm && sudo /opt/datadog/createLogPath.sh`

   Alpine u otras distribuciones basadas en musl
   : `sudo tar -C /opt/datadog -xzf datadog-dotnet-apm<TRACER_VERSION>-musl.tar.gz && sudo sh /opt/datadog/createLogPath.sh`

   Otras distribuciones
   : `sudo tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.tar.gz && sudo /opt/datadog/createLogPath.sh`
{% /tab %}

{% tab label="Windows" %}
Para instalar el .NET Profiler en toda la máquina:

1. Instale o actualice a la versión más reciente utilizando el [instalador MSI de .NET Monitoring][9]. Continuous Profiler es compatible con Windows de 64 bits, por lo que necesita un archivo como `datadog-dotnet-apm-<VERSION>-x64.msi`.

2. Ejecute el instalador con privilegios de administrador.
{% /tab %}

{% tab label="NuGet" %}
{% alert level="danger" %}
Esta instalación no instrumenta las aplicaciones que se ejecutan en IIS. Para las aplicaciones que se ejecutan en IIS, siga el proceso de instalación en todo el equipo con Windows.
{% /alert %}

Para instalar .NET Profiler por aplicación:

1. Agregue el `Datadog.Trace.Bundle` [paquete NuGet][10] a su aplicación.
{% /tab %}

{% tab label="Azure App Service" %}
{% alert level="danger" %}
Solo se admiten Web Apps. No se admite Functions.
{% /alert %}

Para instalar .NET Profiler por aplicación web:
1. Instale la extensión de Datadog APM para Azure App Service [para Windows][11] o utilice la [configuración de Linux][12] para su aplicación web.
{% /tab %}

{% /tabs %}

## Habilitación del Profiler {% #enabling-the-profiler %}

{% alert level="danger" %}
Datadog no recomienda habilitar el generador de perfiles a nivel de máquina ni para todas las aplicaciones de IIS. Si lo ha habilitado en toda la máquina, lea la [documentación de solución de problemas][13] para obtener información sobre cómo reducir la sobrecarga asociada con la habilitación del generador de perfiles para todas las aplicaciones del sistema.
{% /alert %}

{% tabs %}

{% tab label="Linux con Single Step APM Instrumentation" %}
Con [Single Step APM Instrumentation][8], solo se debe configurar `DD_PROFILING_ENABLED` para activar el generador de perfiles para una aplicación.

```text
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

Estos son los valores admitidos para la variable de entorno `DD_PROFILING_ENABLED`:

| Valor                         | Descripción                                                                                                           |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `1` o `true`                 | Activa el generador de perfiles.                                                                                                |
| `Auto`                        | Activa el generador de perfiles si y solo si (1) se ha creado un seguimiento y (2) la aplicación dura más de 30 segundos. |
| `0` o `false`                | Desactiva el generador de perfiles.                                                                                                 |

{% alert %}
El valor Auto tiene como objetivo evitar procesos de corta duración sin ningún seguimiento. Esta función está en versión preliminar.
{% /alert %}
{% /tab %}

{% tab label="Linux" %}
Establezca las siguientes variables de entorno requeridas para que la instrumentación automática se conecte a su aplicación:

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
DD_DOTNET_TRACER_HOME=/opt/datadog
LD_PRELOAD=/opt/datadog/continuousprofiler/Datadog.Linux.ApiWrapper.x64.so
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

Para aplicaciones independientes, reinicie manualmente la aplicación como lo haría normalmente.

Opcional: Configure [Source Code Integration][14] para conectar sus datos de perfilado con sus repositorios de Git.

Un par de minutos después de iniciar su aplicación, sus perfiles aparecen en la [página de Datadog APM > Profiler][15]. Si no aparecen, consulte la guía de [Solución de problemas][16].
{% /tab %}

{% tab label="Internet Information Services (IIS)" %}
Establezca las variables de entorno necesarias para configurar y habilitar el Profiler.
Para habilitar el Profiler para aplicaciones de IIS, es necesario establecer la variable de entorno `DD_PROFILING_ENABLED` en el Registro bajo los nodos `HKLM\System\CurrentControlSet\Services\WAS` y `HKLM\System\CurrentControlSet\Services\W3SVC`.

{% alert %}
A partir de v2.14.0, no necesita establecer `CORECLR_PROFILER` o `COR_PROFILER` si instaló el SDK usando el MSI.
{% /alert %}

**Con el Editor del Registro:**

En el Editor del Registro, modifique el valor de cadena múltiple llamado `Environment` en los nodos `HKLM\System\CurrentControlSet\Services\WAS` y `HKLM\System\CurrentControlSet\Services\W3SVC` y establezca los datos del valor de la siguiente manera:

Para .NET Core y .NET 5+:

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorCore.png" alt="Uso del Editor del Registro para crear variables de entorno para una aplicación .NET Core en IIS" style="width:90%" /%}

Para .NET Framework:

```text
COR_ENABLE_PROFILING=1
COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorFramework.png" alt="Uso del Editor del Registro para crear variables de entorno para una aplicación .NET Framework en IIS" style="width:90%" /%}

Las variables de entorno se aplican a *todas* las aplicaciones de IIS. A partir de IIS 10, puede establecer variables de entorno para cada aplicación de IIS en el [archivo `C:\Windows\System32\inetsrv\config\applicationhost.config`][17]. Lea la [documentación de Microsoft][18] para obtener más detalles.

Detenga IIS por completo y vuelva a iniciarlo ejecutando los siguientes comandos como administrador:

```shell
net stop /y was
net start w3svc
```

{% alert level="danger" %}
Use los comandos `stop` y `start`. Un restablecimiento o reinicio no siempre funciona.
{% /alert %}

Opcional: Configure [Source Code Integration][14] para conectar sus datos de perfilado con sus repositorios de Git.

Un par de minutos después de iniciar su aplicación, sus perfiles aparecen en la [página de Datadog APM > Profiler][15]. Si no aparecen, consulte la guía de [Solución de problemas][16].
{% /tab %}

{% tab label="Servicios de Windows" %}
Establezca las variables de entorno necesarias para configurar y habilitar el Profiler. Para habilitar el Profiler para su servicio, es necesario establecer la variable de entorno `DD_PROFILING_ENABLED` en la clave del Registro asociada al servicio. Si el Profiler se ejecuta solo (el SDK está desactivado), puede agregar opcionalmente las variables de entorno `DD_SERVICE`, `DD_ENV` y `DD_VERSION`.

{% alert %}
A partir de la v2.14.0, no necesita establecer `CORECLR_PROFILER` o `COR_PROFILER` si instaló el SDK mediante el MSI.
{% /alert %}

**Con el Editor del Registro:**

En el Editor del Registro, cree un valor de cadena múltiple llamado `Environment` en la clave `HKLM\System\CurrentControlSet\Services\MyService` y establezca los datos del valor en:

Para .NET Core y .NET 5+:

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1
DD_SERVICE=MyService

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorCore.png" alt="Uso del Editor del Registro para crear variables de entorno para un servicio de Windows" style="width:90%" /%}

Para .NET Framework:

```text
COR_ENABLE_PROFILING=1
COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
DD_PROFILING_ENABLED=1
DD_SERVICE=MyService

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
```

{% img src="tracing/setup/dotnet/RegistryEditorFramework.png" alt="Uso del Editor del Registro para crear variables de entorno para un servicio de Windows" style="width:90%" /%}

**Con un script de PowerShell:**

Para .NET Core y .NET 5+:

```powershell
[string[]] $v = @(
    "CORECLR_ENABLE_PROFILING=1",
    "CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}",
    "DD_PROFILING_ENABLED=1",
    "DD_SERVICE=MyService",
    "DD_ENV=production",
    "DD_VERSION=1.2.3"
)
Set-ItemProperty HKLM:SYSTEM\CurrentControlSet\Services\MyService -Name Environment -Value $v
```

Para .NET Framework:

```powershell
[string[]] $v = @(
    "COR_ENABLE_PROFILING=1",
    "COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}",
    "DD_PROFILING_ENABLED=1",
    "DD_SERVICE=MyService",
    "DD_ENV=production",
    "DD_VERSION=1.2.3"
)
Set-ItemProperty HKLM:SYSTEM\CurrentControlSet\Services\MyService -Name Environment -Value $v
```

Opcional: Configure [Source Code Integration][14] para conectar sus datos de perfilado con sus repositorios de Git.

Un par de minutos después de iniciar su aplicación, sus perfiles aparecen en la [página de Datadog APM > Profiler][15]. Si no aparecen, consulte la guía de [Solución de problemas][16].
{% /tab %}

{% tab label="Aplicaciones independientes de Windows" %}
{% alert %}
A partir de la v2.14.0, no necesita establecer `CORECLR_PROFILER` o `COR_PROFILER` si instaló el SDK mediante el MSI.
{% /alert %}

Establezca las variables de entorno necesarias para configurar y habilitar el Profiler para una aplicación que no sea un servicio, como una aplicación de consola, ASP.NET (Core), Windows Forms o WPF. Para habilitar el Profiler para aplicaciones independientes, es necesario establecer la variable de entorno `DD_PROFILING_ENABLED`. Si el Profiler se ejecuta solo (el SDK está desactivado), puede establecer opcionalmente las variables de entorno `DD_SERVICE`, `DD_ENV` y `DD_VERSION`. El enfoque recomendado es crear un archivo por lotes que establezca estas variables e inicie la aplicación, y ejecutar su aplicación usando el archivo por lotes.

Para .NET Core y .NET 5+:

```shell
SET CORECLR_ENABLE_PROFILING=1
SET CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
SET DD_PROFILING_ENABLED=1
SET DD_SERVICE=MyService

REM other optional environment variables
SET DD_ENV=production
SET DD_VERSION=1.2.3

REM start the application here
```

Para .NET Framework:

```shell
SET COR_ENABLE_PROFILING=1
SET COR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
SET DD_PROFILING_ENABLED=1
SET DD_SERVICE=MyService

REM other optional environment variables
SET DD_ENV=production
SET DD_VERSION=1.2.3

REM start the application here
```

Opcional: Configure [Source Code Integration][14] para conectar sus datos de perfilado con sus repositorios de Git.

Un par de minutos después de iniciar su aplicación, sus perfiles aparecen en la [página de Datadog APM > Profiler][15]. Si no aparecen, consulte la guía de [Solución de problemas][16].
{% /tab %}

{% tab label="NuGet" %}
Establezca las siguientes variables de entorno obligatorias para que el generador de perfiles se conecte a su aplicación:

```text
CORECLR_ENABLE_PROFILING=1
CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
CORECLR_PROFILER_PATH=<System-dependent path>
DD_PROFILING_ENABLED=1
LD_PRELOAD=<System-dependent path>
DD_SERVICE=MyService

# other optional environment variables
DD_ENV=production
DD_VERSION=1.2.3
DD_DOTNET_TRACER_HOME=<APP_DIRECTORY>/datadog
```

El valor del marcador de posición `<APP_DIRECTORY>` es la ruta al directorio que contiene los archivos `.dll` de la aplicación. El valor para la variable de entorno `CORECLR_PROFILER_PATH` varía según el sistema donde se esté ejecutando la aplicación:

| Arquitectura del sistema operativo y del proceso | Valor de CORECLR_PROFILER_PATH | Valor de LD_PRELOAD |
|------------------------------------------|-------------------------------------|---------------------------|
| Alpine Linux x64 | `<APP_DIRECTORY>/datadog/linux-musl-x64/Datadog.Trace.ClrProfiler.Native.so`| `<APP_DIRECTORY>/datadog/linux-musl-x64/Datadog.Linux.ApiWrapper.x64.so`|
| Linux x64        | `<APP_DIRECTORY>/datadog/linux-x64/Datadog.Trace.ClrProfiler.Native.so` | `<APP_DIRECTORY>/datadog/linux-x64/Datadog.Linux.ApiWrapper.x64.so`|
| Linux ARM64      | `<APP_DIRECTORY>/datadog/linux-arm64/Datadog.Trace.ClrProfiler.Native.so`| `<APP_DIRECTORY>/datadog/linux-arm64/Datadog.Linux.ApiWrapper.x64.so`|
| Windows x64      | `<APP_DIRECTORY>\datadog\win-x64\Datadog.Trace.ClrProfiler.Native.dll` | N/A |
| Windows x86      | `<APP_DIRECTORY>\datadog\win-x86\Datadog.Trace.ClrProfiler.Native.dll` | N/A |

Para imágenes de Docker que se ejecutan en Linux, configure la imagen para ejecutar el script `createLogPath.sh`:

```text
RUN /<APP_DIRECTORY>/datadog/createLogPath.sh
```

Hay ejemplos de Docker disponibles en el [repositorio `dd-trace-dotnet`][19].

Para aplicaciones independientes, reinicie la aplicación manualmente.
{% /tab %}

{% tab label="Azure App Service" %}
Siga estas directrices de instalación ([Windows][11] o [Linux][12]) para establecer `DD_PROFILING_ENABLED=1` y habilitar el generador de perfiles.
{% /tab %}

{% /tabs %}

## Configuración {% #configuration %}

Puede configurar el generador de perfiles mediante las siguientes variables de entorno. La mayoría de estos ajustes también se aplican a la configuración del Tracer. Reinicie la aplicación después de cambiar cualquiera de estos ajustes.

| Variable de entorno                             | Tipo          | Descripción                                                                                      |
| ------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------ |
| `DD_ENV`                   | Cadena        | El nombre del [entorno][20], por ejemplo, `production`. Si no se establece, será `unspecified-environment` |
| `DD_SERVICE`               | Cadena        | El nombre del [servicio][20], por ejemplo, `web-backend`. Si esto no se especifica, el .NET Profiler intenta determinar el nombre del servicio automáticamente a partir del nombre de la aplicación (ensamblado de entrada del proceso o nombre del proceso).    |
| `DD_VERSION`               | Cadena        | La [versión][20] de su servicio. Si no se establece, será `unspecified-version` |
| `DD_TAGS`                  | Cadena        | Etiquetas para aplicar a un perfil cargado. Debe ser una lista de `<key>:<value>` separadas por comas, como: `layer:api,team:intake`.   |
| `DD_AGENT_HOST`            | Cadena        | Establece el servidor al que se envían los perfiles (el servidor que ejecuta el Agent). Puede ser un nombre de servidor o una dirección IP. Se ignora si `DD_TRACE_AGENT_URL` está establecido. El valor predeterminado es `localhost`.  |
| `DD_TRACE_AGENT_PORT`      | Cadena        | Establece el puerto al que se envían los perfiles (el puerto en el que el Agent escucha las conexiones). Se ignora si `DD_TRACE_AGENT_URL` está establecido. El valor predeterminado es `8126`.  |
| `DD_TRACE_AGENT_URL`       | Cadena        | Establece la URL del punto de conexión al que se envían los perfiles. Reemplaza `DD_AGENT_HOST` y `DD_TRACE_AGENT_PORT` si se establece. El valor predeterminado es `http://<DD_AGENT_HOST>:<DD_TRACE_AGENT_PORT>`.  |
| `DD_TRACE_DEBUG`           | Booleano        | Habilita o deshabilita el registro de depuración (puede ayudar a investigar problemas). Los valores válidos son: `true` o `false`. El valor predeterminado es `false`.  |
| `DD_TRACE_LOG_DIRECTORY`   | Cadena        | Establece el directorio de los registros de .NET Profiler. El valor predeterminado es `%ProgramData%\Datadog .NET Tracer\logs\`. (Antes de v2.24, el directorio predeterminado era `%ProgramData%\Datadog-APM\logs\`)  |
| `DD_PROFILING_ENABLED`     | Booleano        | Si se establece en `true`, habilita .NET Profiler. El valor predeterminado es `false`.  |
| `DD_PROFILING_WALLTIME_ENABLED` | Booleano        | Si se establece en `false`, deshabilita la generación de perfiles de tiempo de pared. El valor predeterminado es `true`.  |
| `DD_PROFILING_CPU_ENABLED` | Booleano        | Si se establece en `false`, deshabilita la generación de perfiles de CPU. El valor predeterminado es `true`.  |
| `DD_PROFILING_EXCEPTION_ENABLED` | Booleano        | Si se establece en `false`, deshabilita la generación de perfiles de excepciones. El valor predeterminado es `true`.  |
| `DD_PROFILING_ALLOCATION_ENABLED` | Booleano        | Si se establece en `true`, habilita la generación de perfiles de asignación (en vista previa). El valor predeterminado es `false`.  |
| `DD_PROFILING_LOCK_ENABLED` | Booleano        | Si se establece en `false`, deshabilita la generación de perfiles de contención de bloqueos. El valor predeterminado es `true`.  |
| `DD_PROFILING_HEAP_ENABLED` | Booleano        | Si se establece en `true`, habilita la generación de perfiles de montón activo (en vista previa). El valor predeterminado es `false`.  |
| `DD_PROFILING_GC_ENABLED` | Booleano        | Si se establece en `false`, deshabilita la generación de perfiles de recolección de basura utilizada en la interfaz de usuario de Timeline. El valor predeterminado es `true`.  |
| `DD_PROFILING_HTTP_ENABLED` | Booleano        | Si se establece en `true`, habilita la generación de perfiles de solicitudes HTTP salientes utilizadas en la interfaz de usuario de Timeline. El valor predeterminado es `false`.  |
| `DD_PROFILING_HEAPSNAPSHOT_ENABLED` | Booleano        | Si se establece en `true`, habilita la generación periódica de una instantánea del montón cuando se detecta un aumento en el consumo de memoria. Esto se utiliza en la [interfaz de usuario de Memory Leak][6]. El valor predeterminado es `false`.  |

{% alert level="danger" %}
Para aplicaciones de IIS, debe establecer variables de entorno en el Registro (bajo los nodos `HKLM\System\CurrentControlSet\Services\WAS` y `HKLM\System\CurrentControlSet\Services\W3SVC`) como se muestra arriba en la pestaña Windows Service. Las variables de entorno se aplican a *todas* las aplicaciones de IIS.
A partir de IIS 10, puede establecer variables de entorno para cada aplicación de IIS en el [archivo `C:\Windows\System32\inetsrv\config\applicationhost.config`][17]. Lea la [documentación de Microsoft][18] para obtener más detalles.
{% /alert %}

[1]: /es/tracing/trace_collection/
[2]: /es/profiler/enabling/supported_versions/
[3]: /es/profiler/profiler_troubleshooting/dotnet#linux-containers
[4]: /es/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[5]: /es/profiler/connect_traces_and_profiles/#break-down-code-performance-by-api-endpoints
[6]: /es/profiler/guide/solve-memory-leaks/
[7]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[8]: https://docs.datadoghq.com/es/tracing/trace_collection/automatic_instrumentation/single-step-apm
[9]: https://github.com/DataDog/dd-trace-dotnet/releases
[10]: https://www.nuget.org/packages/Datadog.Trace.Bundle
[11]: /es/serverless/azure_app_services/azure_app_services_windows/?tab=net#installation
[12]: /es/serverless/azure_app_services/azure_app_services_linux/?tab=nodenetphppython#setup
[13]: /es/profiler/profiler_troubleshooting/?code-lang=dotnet#avoid-enabling-the-profiler-machine-wide
[14]: /es/integrations/guide/source-code-integration/?tab=net
[15]: https://app.datadoghq.com/profiling
[16]: /es/profiler/profiler_troubleshooting/dotnet/
[17]: https://docs.microsoft.com/en-us/iis/get-started/planning-your-iis-architecture/introduction-to-applicationhostconfig
[18]: https://docs.microsoft.com/en-us/iis/configuration/system.applicationhost/applicationpools/add/environmentvariables/
[19]: https://github.com/DataDog/dd-trace-dotnet/tree/master/tracer/samples/NugetDeployment
[20]: /es/getting_started/tagging/unified_service_tagging
