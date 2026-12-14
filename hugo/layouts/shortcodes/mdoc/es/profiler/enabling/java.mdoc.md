<!--
Java profiler setup — self-contained.
Runtime filter (jvm | graalvm_native_image) is declared by the parent page.
-->

El generador de perfiles se incluye en los SDK de Datadog. Si ya está utilizando [APM para recopilar trazas][1] para su aplicación, puede omitir la instalación de la biblioteca y pasar directamente a habilitar el generador de perfiles.

## Requisitos {% #requirements %}

Para obtener un resumen de las versiones mínimas y recomendadas de tiempo de ejecución y rastreador en todos los lenguajes, lea [Versiones de lenguaje y rastreador compatibles][2].

<!-- JVM -->
{% if equals($runtime, "jvm") %}

{% tabs %}

{% tab label="Linux" %}

**Tipos de perfil disponibles**:
- CPU
- Tiempo real transcurrido (latencia)
- Asignaciones
- Montón activo (detección de fugas de memoria)
- Generación de perfiles de excepciones
- Generación de perfiles de E/S

| Distribución de JDK | Versión mínima | Notas |
|------------------|-----------------|-------|
| OpenJDK | 8u352+, 11.0.17+, 17.0.5+, 21+ | Incluye compilaciones de Amazon Corretto, Azul Zulu, Eclipse Temurin, BellSoft Liberica y otras distribuciones basadas en OpenJDK |
| Oracle JDK | 8u351+, 11.0.17+, 17.0.5+, 21+ | |
| OpenJ9 JDK | 8u372+, 11.0.18+, 17.0.6+ | Incluye Eclipse OpenJ9, IBM JDK e IBM Semeru Runtime |
| Azul Platform Prime | 23.05.0.0+ | |

{% /tab %}

{% tab label="Windows" %}

**Tipos de perfil disponibles**:
- CPU
- Asignaciones
- Generación de perfiles de E/S
- Excepción

| Distribución de JDK | Versión mínima | Notas |
|------------------|-----------------|-------|
| OpenJDK | 8u282+, 11.0.17+, 17.0.5+, 21.0.3+ | Incluye compilaciones de Amazon Corretto, Azul Zulu, Eclipse Temurin, BellSoft Liberica y otras distribuciones basadas en OpenJDK |
| Oracle JDK | 11.0.17+, 17.0.5+, 21.0.3+ | JFR puede requerir una licencia comercial. Oracle JDK 8u40+ compatible con funciones limitadas (solo generación de perfiles de CPU) |
| Azul Zulu | 8u212+, 11.0.17+, 17.0.5+, 21.0.3+ | |
| GraalVM | 17.0.11+, 21.0.3+ | Modo JIT y native-image (AOT) |

{% /tab %}

{% /tabs %}

- Se admiten todos los lenguajes basados en JVM, como Java, Scala, Groovy, Kotlin y Clojure.
- El generador de perfiles solo admite versiones de JDK LTS con mantenimiento activo y las versiones de JDK de disponibilidad general (GA) más recientes.
- Continuous Profiler no es compatible con plataformas sin servidor.

{% /if %}
<!-- end JVM -->

<!-- GraalVM Native Image -->
{% if equals($runtime, "graalvm_native_image") %}

{% alert level="warning" %}
La compatibilidad del generador de perfiles de Datadog con GraalVM native-image está en versión preliminar. Datadog recomienda evaluar el generador de perfiles en un entorno no sensible antes de implementarlo en producción.
{% /alert %}

Versión mínima
: GraalVM 17+

Plataformas compatibles
: Linux, Windows, macOS

Tipos de perfil disponibles
: CPU, Asignaciones

{% /if %}
<!-- end GraalVM Native Image -->

## Instalación {% #installation %}

Para comenzar a perfilar aplicaciones:

1. Instale y ejecute Datadog Agent v6+. Datadog recomienda usar [Datadog Agent v7+][3]. Si no tiene APM habilitado para configurar su aplicación para enviar datos a Datadog, en su Agent, establezca la variable de entorno `DD_APM_ENABLED` en `true` y el puerto en `8126/TCP`.

<!-- JVM -->
{% if equals($runtime, "jvm") %}

2. Descargue `dd-java-agent.jar`, que contiene los archivos de clase del Agent de Java:

   {% tabs %}

   {% tab label="Wget" %}
   ```shell
   wget -O dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```
   {% /tab %}

   {% tab label="cURL" %}
   ```shell
   curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```
   {% /tab %}

   {% tab label="Dockerfile" %}
   ```dockerfile
   ADD 'https://dtdg.co/latest-java-tracer' dd-java-agent.jar
   ```
   {% /tab %}

   {% /tabs %}

3. Habilite el generador de perfiles y especifique su servicio, entorno y versión:

   {% tabs %}

   {% tab label="Argumentos del comando" %}
   ```shell
   java \
       -javaagent:dd-java-agent.jar \
       -Ddd.service=<YOUR_SERVICE> \
       -Ddd.env=<YOUR_ENVIRONMENT> \
       -Ddd.version=<YOUR_VERSION> \
       -Ddd.profiling.enabled=true \
       -jar <YOUR_SERVICE>.jar <YOUR_SERVICE_FLAGS>
   ```
   {% /tab %}

   {% tab label="Variables de entorno" %}
   ```shell
   export DD_SERVICE=<YOUR_SERVICE>
   export DD_ENV=<YOUR_ENV>
   export DD_VERSION=<YOUR_VERSION>
   export DD_PROFILING_ENABLED=true
   java \
       -javaagent:dd-java-agent.jar \
       -jar <YOUR_SERVICE>.jar <YOUR_SERVICE_FLAGS>
   ```
   {% /tab %}

   {% /tabs %}

   {% alert %}
   El argumento `-javaagent` debe ir antes de `-jar`. Esto lo agrega como una opción de JVM en lugar de un argumento de aplicación. Para obtener más información, consulte la [documentación de Oracle][4].
   {% /alert %}

4. Opcional: Configure [Source Code Integration][5] para conectar sus datos de generación de perfiles con sus repositorios de Git.

5. Después de un par de minutos, sus perfiles aparecerán en la [página de Datadog APM > Profiler][6]. Si no aparecen, consulte la guía de [Solución de problemas][10].

Para obtener más información sobre los tipos de perfil disponibles, consulte [Tipos de perfil][7].

{% alert %}
Para aplicaciones de imagen nativa de GraalVM, cambie el filtro **Runtime** de arriba a **GraalVM Native Image**.
{% /alert %}

{% /if %}
<!-- end JVM -->

<!-- GraalVM Native Image -->
{% if equals($runtime, "graalvm_native_image") %}

2. Siga las [Instrucciones de configuración del rastreador][8] para compilar su imagen nativa de GraalVM con la instrumentación del generador de perfiles de Java de Datadog.

3. Ejecute con la generación de perfiles habilitada:

   ```shell
   export DD_SERVICE=<YOUR_SERVICE>
   export DD_ENV=<YOUR_ENV>
   export DD_VERSION=<YOUR_VERSION>
   export DD_PROFILING_ENABLED=true
   export DD_PROFILING_DIRECTALLOCATION_ENABLED=true
   ./my_service
   ```

4. Después de un par de minutos, sus perfiles aparecerán en la [página de Datadog APM > Profiler][6].

### Limitaciones {% #limitations %}

- Solo se admite la generación de perfiles basada en JFR para aplicaciones de imagen nativa de GraalVM.
- La generación de perfiles de tiempo real transcurrido y de montón activo no está disponible.

{% /if %}
<!-- end GraalVM Native Image -->

## Configuración {% #configuration %}

Además de las variables de entorno, servicio y versión que se muestran en los pasos de instalación, puede aplicar etiquetas personalizadas a los perfiles cargados con `DD_TAGS` (una lista separada por comas de pares `<key>:<value>` como `layer:api, team:intake`).

<!-- JVM -->
{% if equals($runtime, "jvm") %}
Para obtener opciones de configuración adicionales, consulte la [Referencia de configuración][9] en la guía de solución de problemas.
{% /if %}
<!-- end JVM -->

<!-- GraalVM Native Image -->
{% if equals($runtime, "graalvm_native_image") %}
Para conocer las opciones de configuración del tipo de perfil, consulte la [Referencia de configuración][9] en la guía de solución de problemas del generador de perfiles de Java.
{% /if %}
<!-- end GraalVM Native Image -->



[1]: /es/tracing/trace_collection/
[2]: /es/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: https://docs.oracle.com/javase/7/docs/technotes/tools/solaris/java.html
[5]: /es/integrations/guide/source-code-integration/?tab=java
[6]: https://app.datadoghq.com/profiling
[7]: /es/profiler/profile_types/?tab=java
[8]: /es/tracing/trace_collection/compatibility/java/?tab=graalvm#setup
[9]: /es/profiler/profiler_troubleshooting/java/#configuration-reference
[10]: /es/profiler/profiler_troubleshooting/java/
