---
aliases:
- /es/tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/
further_reading:
- link: /tracing/trace_collection/automatic_instrumentation/single-step-apm/
  tag: Documentación
  text: Instrumentación de APM de un solo paso
title: Compatibilidad
---
## Descripción general {#overview}

La instrumentación de un solo paso (SSI) tiene requisitos de compatibilidad que varían según el sistema operativo, el entorno y el entorno de ejecución del lenguaje. Esta página describe las plataformas compatibles, los requisitos y las limitaciones conocidas que pueden afectar a SSI en su configuración específica.

## Compatibilidad por entorno de aplicación {#compatibility-by-application-environment}

Seleccione su entorno para ver los requisitos de compatibilidad y las limitaciones:

{{< tabs >}}
{{% tab "Servidor Linux" %}}

### Compatibilidad {#compatibility}

- **Estado**: GA
- **Sistemas operativos compatibles**: Consulte la [referencia de distribuciones de Linux](#linux-distributions-reference)
- **Arquitecturas compatibles**: x86_64, arm64

### Requisitos {#requirements}

- Datadog Agent con la instrumentación de APM habilitada
- Una [distribución de Linux compatible](#linux-distributions-reference)

### Limitaciones {#limitations}

- **SELinux**: Los entornos de SELinux reforzados no son compatibles.
- **Instancias de VM pequeñas**: Los tipos de instancia muy pequeños (por ejemplo, `t2.micro`) pueden presentar errores por tiempo de espera. Utilice un tipo de instancia más grande, como `t2.small` o superior.

{{% /tab %}}

{{% tab "Docker" %}}

### Compatibilidad {#compatibility-1}

- **Estado**: GA
- **Sistemas operativos compatibles**: Consulte la [referencia de distribuciones de Linux](#linux-distributions-reference)
- **Arquitecturas compatibles**: x86_64, arm64

### Requisitos {#requirements-1}

- Datadog Agent con la instrumentación de APM habilitada
- Docker ejecutándose en una [distribución de Linux compatible](#linux-distributions-reference)

### Limitaciones {#limitations-1}

- **Modo Docker sin root**: Cuando ejecute Docker en modo sin root, actualice la ruta del socket en `/etc/datadog-agent/inject/docker_config.yaml` para que SSI pueda conectarse a Docker. La ruta predeterminada es `/run/user/$UID/docker.sock`, pero su entorno puede ser diferente.
- **Shims `runc` personalizados**: Si su entorno utiliza shims `runc` personalizados (por ejemplo, para cargas de trabajo de GPU), actualice la entrada `runtimes` en `/etc/datadog-agent/inject/docker_config.yaml` para incluir tanto su tiempo de ejecución personalizado como el tiempo de ejecución de Datadog requerido para SSI.

{{% /tab %}}

{{% tab "Kubernetes" %}}

<div class="alert alert-info">La compatibilidad con EKS Fargate está en versión preliminar.</div>

### Compatibilidad {#compatibility-2}

- **Estado**: GA
- **Grupos de nodos compatibles**: solo nodos de Linux (consulte la [referencia de distribuciones de Linux](#linux-distributions-reference))
- **Arquitecturas compatibles**: x86_64, arm64

### Requisitos {#requirements-2}

- [Datadog Admission Controller][1] habilitado
- Nodos de Kubernetes que ejecutan una [distribución de Linux compatible](#linux-distributions-reference)

### Limitaciones {#limitations-2}

- **Solo grupos de nodos de Linux**: solo se admiten grupos de nodos de Linux.
- **Pods de Windows**: Para clústeres de Kubernetes con pods de Windows, utilice la inclusión/exclusión de espacios de nombres o especifique una anotación en la aplicación para excluirlos de la inyección de bibliotecas.

[1]: /es/containers/cluster_agent/admission_controller/

{{% /tab %}}

{{% tab "Windows IIS" %}}

### Compatibilidad {#compatibility-3}

- **Estado**: GA
- **Runtimes compatibles**: solo .NET

### Requisitos {#requirements-3}

- Datadog Agent v7.67.1 o superior
- Datadog .NET SDK v3.19.0 o superior
- Aplicaciones que se ejecutan en IIS

### Limitaciones {#limitations-3}

- **Solo IIS**: solo se admiten aplicaciones .NET que se ejecutan en IIS.

{{% /tab %}}

{{% tab "Serverless" %}}

### Compatibilidad {#compatibility-4}

- **Estado**: versión preliminar
- **Plataformas compatibles**:
  - **Amazon ECS Fargate**: tareas de Linux (`x86_64`, `arm64`)
  - **Google Cloud Run**: servicios de contenedores y funciones de segunda generación (`x86_64`)
  - **Azure Container Apps**: aplicaciones de contenedor (`x86_64`)
  - **Azure App Service**: aplicaciones web de Linux basadas en código (`x86_64`)

### Requisitos {#requirements-4}

- Una de las siguientes herramientas de instrumentación de Datadog compatibles:
  - Datadog CLI (`@datadog/datadog-ci`) v5.25.0 o posterior
  - Módulo de Terraform para Amazon ECS Fargate v1.3.0 o posterior
  - Módulo de Terraform para Google Cloud Run v2.3.0 o posterior
  - Módulo de Terraform para Azure Container Apps v1.3.0 o posterior
  - `datadog-cdk-constructs-v2` v5.3.0 o posterior (solo para Amazon ECS Fargate)
- **Azure App Service (Linux Code)**: acceso al [sitio SCM (Kudu)][1] de la aplicación

### Limitaciones {#limitations-4}

- **Cargas de trabajo no compatibles**: Las tareas y aplicaciones de Windows, las funciones de Cloud Run (1.ª gen.), los Cloud Run jobs, las Azure Web Apps en contenedores y las Azure Function Apps no son compatibles.
- **Restricciones del entorno de ejecución de la plataforma**: .NET no es compatible en ECS Fargate `arm64`. Ruby no es compatible en Azure App Service (Linux Code).
- **Go**: Go no es compatible. En su lugar, instale `dd-trace-go` en la imagen de su aplicación.

[1]: https://learn.microsoft.com/en-us/azure/app-service/resources-kudu

{{% /tab %}}
{{< /tabs >}}

## Entornos de ejecución de lenguaje compatibles {#supported-language-runtimes}

SSI instrumenta automáticamente las aplicaciones escritas en los siguientes lenguajes al [cargar un SDK de lenguaje de Datadog compatible][2] en tiempo de ejecución. Seleccione su lenguaje para ver las versiones mínimas del SDK, las versiones de entorno de ejecución compatibles y cualquier limitación.

<div class="alert alert-info">

La compatibilidad de SSI depende de dos factores:

1. **Versión del SDK**: SSI debe ser compatible con la versión del SDK de lenguaje de Datadog.
2. **Versión del entorno de ejecución**: El SDK de lenguaje de Datadog debe ser compatible con la versión del entorno de ejecución del lenguaje de su aplicación.

Si no se cumple alguno de los requisitos, SSI continúa funcionando sin interrumpir la aplicación, que se ejecuta sin instrumentación.

</div>

{{< programming-lang-wrapper langs="java,python,ruby,nodejs,dotnet,php" >}}

{{< programming-lang lang="java" >}}

### Versión mínima del SDK {#minimum-sdk-version}

**SDK de Java**: 1.44.0 o superior

### Versiones del entorno de ejecución compatibles {#supported-runtime-versions}

Para obtener una lista completa de las versiones de Java compatibles, consulte la [documentación de compatibilidad del SDK de Java][1].

<div class="alert alert-info">SSI utiliza el <code>--enable-native-access=ALL-UNNAMED</code> indicador en Java 24+ para habilitar el acceso nativo para todo el código en la ruta de clase. Esto es necesario para productos como Profiling, que requiere acceso nativo. Consulte <a href="https://openjdk.org/jeps/472">JEP 472</a> para obtener más información.</div>

### Limitaciones {#limitations-5}

De forma predeterminada, SSI no instrumenta algunas aplicaciones y bibliotecas de Java para evitar una sobrecarga de rendimiento o trazas que no permiten tomar medidas. Estas exclusiones se definen en la [lista de denegación del SDK de Java][2]. Si su carga de trabajo está incluida, SSI omite la carga del SDK de Java.

### Problemas conocidos {#known-issues}

**Longitud de la variable de entorno**: Si su aplicación utiliza opciones de línea de comandos o variables de entorno extensas, es posible que encuentre errores de inicialización. Esto suele ocurrir cuando tiene muchos argumentos de JVM u otras configuraciones de inicio. Para resolver esto:
- Minimice los argumentos de JVM no esenciales
- Considere mover algunas configuraciones a un archivo `.properties`
- Compruebe los registros de la aplicación para ver errores de inicialización específicos

[1]: /es/tracing/trace_collection/compatibility/java/
[2]: https://github.com/DataDog/dd-trace-java/blob/master/metadata/requirements.json

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

### Versión mínima del SDK {#minimum-sdk-version-1}

**SDK de Python**: 2.20.1 o superior

### Versiones de tiempo de ejecución compatibles {#supported-runtime-versions-1}

**Versión mínima de Python**: 3.7 o superior

Para obtener una lista completa de las versiones de Python compatibles, consulte la [documentación de compatibilidad del SDK de Python][1].

### Consideraciones sobre el sistema operativo {#operating-system-considerations}

Python 3.7+ está disponible de forma predeterminada solo en:
- CentOS Stream 8+
- Red Hat Enterprise Linux 8+

Para otras distribuciones, es posible que deba instalar Python 3.7+ por separado.

### Problemas conocidos {#known-issues-1}

**Servidores WSGI con preforking**: las aplicaciones de Python que se ejecutan en servidores WSGI con preforking pueden experimentar fallas en los procesos de trabajo (SIGSEGV) al iniciarse cuando SSI está habilitado. Esto afecta a uWSGI en modo preforking, gunicorn con `--preload` y Apache `mod_wsgi` en modo daemon con precarga.

Las versiones recientes del SDK de Python incluyen correcciones parciales. Consulte la [página de versiones de dd-trace-py][2] para conocer el estado más reciente.

Para mitigar el problema:
- Deshabilite SSI para el servicio afectado. Consulte la [página de configuración de SSI de su plataforma][3] para conocer los pasos de eliminación.
- Cambie a un patrón de implementación de carga diferida (por ejemplo, gunicorn sin `--preload` o uWSGI con modo lazy-apps).
- Instale el [SDK de Python][4] manualmente (`pip install ddtrace` + `ddtrace-run`) en lugar de usar SSI.

[1]: /es/tracing/trace_collection/compatibility/python
[2]: https://github.com/DataDog/dd-trace-py/releases
[3]: /es/tracing/trace_collection/automatic_instrumentation/single-step-apm/#instrument-sdks-across-applications
[4]: /es/tracing/trace_collection/dd_libraries/python/

{{< /programming-lang >}}

{{< programming-lang lang="ruby" >}}

### Versión mínima del SDK {#minimum-sdk-version-2}

**SDK de Ruby**: 2.6.0 o superior


### Versiones de tiempo de ejecución compatibles {#supported-runtime-versions-2}

Para obtener una lista completa de las versiones de Ruby compatibles, consulte la [documentación de compatibilidad del SDK de Ruby][1].

### Requisitos del sistema operativo {#operating-system-requirements}

- Requiere distribuciones de Linux que utilicen glibc 2.17 o posterior
- No es compatible con Alpine Linux u otras distribuciones basadas en musl
- Requiere Bundler >= 2.4, < 4.0 y RubyGems >= 3.4, < 4.0

### Problemas conocidos {#known-issues-2}

**Desinstalación de SSI**: Al desinstalar Single Step Instrumentation de una aplicación Ruby, siga estos pasos para evitar errores:

1. **Antes de desinstalar**: Haga una copia de seguridad de sus `Gemfile` y `Gemfile.lock`.
2. **Después de desinstalar**, realice una de las siguientes acciones:
   - Restaure sus `Gemfile` y `Gemfile.lock` originales.
   - Ejecute `bundle install` para reconstruir sus dependencias.

[1]: /es/tracing/trace_collection/compatibility/ruby

{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}

### Versión mínima del SDK {#minimum-sdk-version-3}

**SDK de Node.js**: 4.0 o superior

### Versiones de tiempo de ejecución compatibles {#supported-runtime-versions-3}

Para obtener una lista completa de las versiones de Node.js compatibles, consulte la [documentación de compatibilidad del SDK de Node.js][1].

### Consideraciones del sistema operativo {#operating-system-considerations-1}

Las versiones de Node.js compatibles están disponibles de forma predeterminada solo en:
- CentOS Stream 9+
- Red Hat Enterprise Linux 9+

Para otras distribuciones, es posible que deba instalar Node.js por separado.

### Limitaciones {#limitations-6}

- **Módulos ESM**: La instrumentación de ESM (módulos ECMAScript) no es compatible.

[1]: /es/tracing/trace_collection/compatibility/nodejs

{{< /programming-lang >}}

{{< programming-lang lang="dotnet" >}}

### Versión mínima del SDK {#minimum-sdk-version-4}

**SDK de .NET**: 3.7.0 o superior

### Versiones de tiempo de ejecución compatibles {#supported-runtime-versions-4}

SSI es compatible con los entornos de ejecución de .NET Core y .NET Framework. Para obtener una lista completa de las versiones compatibles, consulte:

- [Compatibilidad con el SDK de .NET Core][1]
- [Compatibilidad con el SDK de .NET Framework][2]

### Problemas conocidos {#known-issues-3}

**Perfiladores de .NET preexistentes**: La API de perfilado de .NET CLR carga solo un perfilador por proceso. Si su aplicación ya tiene un perfilador de .NET (Datadog u otro proveedor de APM), SSI se instala correctamente, pero el perfilador preexistente tiene prioridad en tiempo de ejecución. Como resultado, ningún rastro de Datadog llega al Agent.

Para resolver esto, elimine las variables de entorno `CORECLR_*` que generan el conflicto y cualquier entrada `LD_PRELOAD` que haga referencia al perfilador preexistente antes de habilitar SSI:

- **Hosts de Linux y Docker**: Elimine las variables del entorno de inicio de su aplicación y luego reinicie la aplicación.
- **Kubernetes**: El webhook de admisión de SSI no sobrescribe las variables `CORECLR_*` inyectadas por el operador, el contenedor de inicialización o la plantilla de pod de otro proveedor. Elimine las variables de su fuente (el operador que las inyectó, un contenedor de inicialización, la plantilla de pod o los valores de Helm) y luego reinicie los pods afectados.

Para obtener detalles sobre la restricción de un solo perfilador de .NET CLR, consulte [Instalación de .NET Core][3].

[1]: /es/tracing/trace_collection/compatibility/dotnet-core
[2]: /es/tracing/trace_collection/compatibility/dotnet-framework
[3]: /es/tracing/trace_collection/dd_libraries/dotnet-core/#installation-and-getting-started

{{< /programming-lang >}}

{{< programming-lang lang="php" >}}

### Versión mínima del SDK {#minimum-sdk-version-5}

**SDK de PHP**: 1.6.0 o superior

### Versiones de tiempo de ejecución compatibles {#supported-runtime-versions-5}

Para obtener una lista completa de las versiones de PHP compatibles, consulte la [documentación de compatibilidad del SDK de PHP][1].

### Limitaciones {#limitations-7}

SSI se deshabilita automáticamente cuando detecta:
- Compilación Just-In-Time (JIT) de PHP
- Cualquiera de las siguientes extensiones:
  - Xdebug
  - ionCube Loader
  - NewRelic
  - Blackfire
  - pcov

<div class="alert alert-info">Si necesita ejecutar SSI junto con estas herramientas, puede forzar su habilitación configurando <code>DD_INJECT_FORCE=true</code>.</div>

[1]: /es/tracing/trace_collection/compatibility/php

{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

## Referencia de distribuciones de Linux {#linux-distributions-reference}

Las siguientes distribuciones y arquitecturas de Linux son compatibles con SSI en todas las plataformas de implementación (hosts de Linux, Docker, Kubernetes):

| SO                           | Versión                                          | Arquitectura                        |
|------------------------------|--------------------------------------------------|-------------------------------------|
| Amazon Linux                 | 2, 2022, 2023                                    | x86_64, arm64                       |
| CentOS                       | 7, 8                                             | x86_64, arm64                       |
| Debian                       | 8, 9, 10, 11, 12, 13                             | x86_64, arm64 (9 y posteriores)         |
| Red Hat                      | 7, 8, 9, 10                                      | x86_64, arm64                       |
| Ubuntu                       | 14.04, 16.04, 18.04, 20.04, 22.04, 24.04, 26.04 (LTS) | x86_64, arm64 (16.04 y versiones posteriores) |
| Fedora                       | 26 y versiones posteriores                                     | x86_64, arm64 (27 y versiones posteriores)        |
| AlmaLinux                    | 8, 9, 10                                         | x86_64, arm64                       |
| Oracle Linux                 | 8, 9, 10                                         | x86_64, arm64                       |
| Rocky Linux                  | 8, 9, 10                                         | x86_64, arm64                       |
| SUSE Linux Enterprise Server | 12, 15, 16                                       | x86_64                              |
| openSUSE Leap                | 15, 16                                           | x86_64                              |

<div class="alert alert-info">Para conocer los requisitos adicionales del sistema operativo específicos para su lenguaje de programación, consulte <a href="#supported-language-runtimes">Entornos de ejecución de lenguajes compatibles</a>.</div>

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/containers/cluster_agent/admission_controller/
[2]: /es/tracing/guide/injectors/