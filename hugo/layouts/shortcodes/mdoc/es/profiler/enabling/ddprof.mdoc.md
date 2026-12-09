<!--
C/C++/Rust (ddprof) profiler setup — self-contained.
Includes its own Requirements, Installation, and Configuration sections.
-->

{% alert level="danger" %}
`ddprof` está en Preview. Datadog recomienda evaluar el generador de perfiles en un entorno sin información confidencial antes de implementarlo en producción.
{% /alert %}

El generador de perfiles nativo para lenguajes compilados (`ddprof`) utiliza las API del sistema operativo para recopilar datos de perfilado. Es ideal para aplicaciones escritas en lenguajes compilados, como C, C++ o Rust.
Los perfiles enviados desde `ddprof` aparecen en el tiempo de ejecución _native_ en la aplicación web de Datadog.

## Requisitos {% #requirements %}

Para obtener un resumen de las versiones mínimas y recomendadas de tiempo de ejecución y rastreador en todos los lenguajes, lea [Versiones de lenguaje y rastreador compatibles][1].

Sistemas operativos compatibles
: Linux (glibc o musl)

Arquitectura compatible
Procesadores : `amd64` o `arm64`

Serverless
: `ddprof` no es compatible con plataformas sin servidor, como AWS Lambda.

Configuración del sistema operativo
: La configuración del kernel `perf_event_paranoid` es 2 o menos (consulte [Solución de problemas][2])

Información de depuración
: Los símbolos deben estar disponibles. El generador de perfiles no puede proporcionar nombres de funciones legibles por humanos si se ha eliminado la tabla de símbolos.

## Instalación {% #installation %}

El generador de perfiles puede utilizarse como un ejecutable independiente o como una biblioteca. Vaya a las [instrucciones de instalación de la biblioteca](#library) si desea utilizarla como una biblioteca.

### Independiente {% #standalone %}

1. Descargue la [versión más reciente de `ddprof`][3]. Por ejemplo, aquí hay una forma de obtener la versión más reciente para una plataforma `amd64` (también conocida como `x86_64`):

   ```bash
   curl -Lo ddprof-linux.tar.xz https://github.com/DataDog/ddprof/releases/latest/download/ddprof-amd64-linux.tar.xz
   tar xvf ddprof-linux.tar.xz
   mv ddprof/bin/ddprof INSTALLATION_TARGET
   ```

   Donde `INSTALLATION_TARGET` especifica la ubicación en la que desea almacenar el binario `ddprof`. Los ejemplos que siguen asumen que `INSTALLATION_TARGET` está configurado como `./ddprof`.

   Utilice `arm64` en lugar de `amd64` para la plataforma `aarch64`.

2. Modifique la invocación de su servicio para incluir el generador de perfiles. Su comando habitual se pasa como los últimos argumentos al ejecutable `ddprof`.

   {% tabs %}

   {% tab label="Variables de entorno" %}
   ```bash
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   ./ddprof myapp --arg1 --arg2
   ```

   {% alert %}
   Si normalmente inicia su aplicación utilizando un comando integrado del shell, por ejemplo:

   ```bash
   exec myapp --arg1 --arg2
   ```

   Entonces debe invocar `ddprof` con ese comando integrado en su lugar:

   ```bash
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   exec ./ddprof myapp --arg1 --arg2
   ```
   {% /alert %}
   {% /tab %}

   {% tab label="Parámetros" %}
   ```bash
   ./ddprof --environment prod --service my-web-app --service_version 1.0.3 myapp --arg1 --arg2
   ```

   {% alert %}
   Si normalmente inicia su aplicación utilizando un comando integrado del shell, por ejemplo:

   ```bash
   exec myapp --arg1
   ```

   Entonces debe invocar `ddprof` con ese comando integrado en su lugar:

   ```bash
   exec ./ddprof --environment prod --service my-web-app --service_version 1.0.3 myapp --arg1 --arg2
   ```
   {% /alert %}
   {% /tab %}

   {% /tabs %}

3. Un par de minutos después de iniciar su aplicación, sus perfiles aparecen en la [página Datadog APM > Profiler][4]. Si no aparecen, consulte la guía de [Solución de problemas][5].

### Biblioteca {% #library %}

La biblioteca expone una API de C.

1. Descargue una versión de [ddprof][3] con soporte de biblioteca (v0.8.0 o posterior) y extraiga el archivo tar. Por ejemplo:

   ```bash
   curl -Lo ddprof-linux.tar.xz https://github.com/DataDog/ddprof/releases/latest/download/ddprof-amd64-linux.tar.xz
   tar xvf ddprof-linux.tar.xz --directory /tmp
   ```

2. En su código, inicie el generador de perfiles usando la interfaz `ddprof_start_profiling()`, definida en el encabezado `_dd_profiling.h_` proporcionado por la versión. El generador de perfiles se detiene automáticamente cuando su programa se cierra. Para detener el generador de perfiles manualmente, use `ddprof_stop_profiling(ms)` con el parámetro `ms` indicando el tiempo máximo de bloqueo de la función en milisegundos. Aquí hay un ejemplo independiente (`profiler_demo.c`) en C:

   ```cpp
   #include <stdlib.h>
   #include "dd_profiling.h"

   int foo(void) {
     int n = 0;
     for (int i = 0; i < 1000; i++) {
       n += 1;
     }
     return n;
   }

   int main(void) {
     // Initialize and start the Datadog profiler. Uses agent defaults if not
     // specified
     setenv("DD_ENV", "prod", 1);
     setenv("DD_SERVICE", "c_testservice", 1);
     setenv("DD_VERSION", "1.0.3", 1);
     ddprof_start_profiling();

     // Do some work
     for (int i = 0; i < 1e6; i++) {
       foo();
     }
     return 0;
   }
   ```

3. Pase los subdirectorios `include` y `lib` del directorio extraído a su sistema de compilación y enlace con `libdd_profiling`. Para el ejemplo anterior:

   ```bash
   gcc -I/tmp/ddprof/include -L/tmp/ddprof/lib profiler_demo.c -o profiler_demo -ldd_profiling
   ```

### Despliegue de la biblioteca compartida {% #deploying-the-shared-library %}

La biblioteca compartida debe estar presente en la ruta de búsqueda de bibliotecas del sistema. De lo contrario, la aplicación no podrá iniciarse. Usando el ejemplo anterior:

```bash
./profiler_demo
./profiler_demo: error while loading shared libraries: libdd_profiling.so: cannot open shared object file: No such file or directory
```

Evite esto enlazando con la biblioteca estática.

#### Instalación de la biblioteca {% #installing-the-library %}

Agregue la biblioteca a la ruta de búsqueda copiándola en cualquier directorio de búsqueda existente. Para averiguar cuáles son sus directorios de búsqueda, en sistemas Linux, ejecute:

```bash
ld --verbose | grep SEARCH_DIR | tr -s ' ;' \\n
```

#### Adición de un directorio a la ruta de búsqueda {% #appending-a-search-directory %}

Use la variable de entorno `LD_LIBRARY_PATH` para agregar rutas de búsqueda adicionales al enlazador en tiempo de ejecución. Por ejemplo, usando el diseño de directorio anterior:

```bash
export LD_LIBRARY_PATH=$LD_LIBRARY_PATH:/tmp/ddprof/lib
```

## Configuración {% #configuration %}

Se recomiendan las configuraciones `environment`, `service` y `service_version`, ya que Profiling UI las utiliza.

Consulte la [lista completa de parámetros][6] o use la línea de comandos.

```bash
ddprof --help
```

### Registro {% #logging %}

Puede configurar el registro en uno de varios puntos finales:
- `stdout` imprime los registros en el flujo de salida estándar (el valor predeterminado).
- `stderr` imprime los registros en el flujo de error estándar.
- `syslog` publica los registros en syslog, intentando cumplir con la especificación en RFC 3164.
- `disable` deshabilita los registros por completo.
- Cualquier otro valor se trata como una ruta de archivo, con un `/` inicial que designa una ruta absoluta.

### Global {% #global %}

Si desea instrumentar todos los procesos en ejecución, puede probar la opción `--global`.
El modo global está destinado a fines de depuración. Esto requiere permisos elevados. Dependiendo de su configuración, esto puede significar ejecutar como root, otorgar `CAP_PERFMON`, `CAP_SYSADMIN` o establecer `perf_event_paranoid` en `-1`.

```bash
./ddprof --environment staging --global --service_version full-host-profile
```

Para la mayoría de las configuraciones, esto consiste en todos los procesos visibles dentro del espacio de nombres PID del generador de perfiles.

[1]: /es/profiler/enabling/supported_versions/
[2]: /es/profiler/profiler_troubleshooting
[3]: https://github.com/DataDog/ddprof/releases
[4]: https://app.datadoghq.com/profiling
[5]: /es/profiler/profiler_troubleshooting/ddprof/
[6]: https://github.com/DataDog/ddprof/blob/main/docs/Commands.md
