---
aliases:
- /es/tests/setup/bazel/java/
code_lang: java
code_lang_weight: 10
description: Configure Test Optimization para objetivos de prueba de Java en Bazel.
further_reading:
- link: /tests/setup/bazel/
  tag: Documentación
  text: Configure Test Optimization con Bazel
- link: /tests/explorer/
  tag: Documentación
  text: Explorar resultados de pruebas y rendimiento
- link: /tests/troubleshooting/
  tag: Documentación
  text: Solución de problemas de Test Optimization
title: Reglas de Bazel para pruebas de Java
type: multi-code-lang
---
Datadog proporciona reglas oficiales de Bazel para Test Optimization de Java. Utilice `dd_topt_java_test` para configurar los objetivos de prueba de Java para que se ejecuten con el rastreador de Java de Datadog y escriban cargas útiles de Test Optimization durante la ejecución de pruebas de Bazel.

## Compatibilidad {#compatibility}

Utilice las siguientes versiones mínimas:

| Componente | Versión |
|---|---|
| `datadog-rules-test-optimization` | `>=1.2.0` |
| `datadog-rules-test-optimization-java` | `>=1.2.0` |
| Ejemplo de tiempo de ejecución de Java | `>=17` |
| `dd-java-agent` ejemplo | `>=1.60.0` |

La regla de Bazel de Datadog es la ruta de configuración oficial de Test Optimization para pruebas de Java que se ejecutan con Bazel.

## Requisitos previos {#prerequisites}

Antes de configurar Test Optimization para pruebas de Java en Bazel:

- Configure una clave de API de Datadog en su almacén de secretos de CI.
- Establezca `DD_SITE` en su sitio de Datadog, como `datadoghq.com`.
- Utilice un espacio de trabajo de Bazel que pueda resolver el módulo `datadog-rules-test-optimization`.
- Haga que el JAR `dd-java-agent` esté disponible para Bazel.

## Agregue los módulos {#add-modules}

Agregue el módulo principal y el módulo complementario de Java a `MODULE.bazel`:

```starlark
bazel_dep(name = "datadog-rules-test-optimization", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

bazel_dep(name = "datadog-rules-test-optimization-java", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization-java",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    strip_prefix = "modules/java",
)
```

Utilice el mismo SHA de confirmación para el módulo principal y el módulo complementario de Java.

## Utilice el modo `WORKSPACE` {#use-workspace-mode}

Si Bzlmod está deshabilitado, declare el repositorio principal en `WORKSPACE`. Luego, utilice el asistente público de Java para declarar el repositorio complementario de Java:

```starlark
load("@bazel_tools//tools/build_defs/repo:git.bzl", "git_repository")

git_repository(
    name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

load(
    "@datadog-rules-test-optimization//tools/java:workspace_repositories.bzl",
    "datadog_java_test_optimization_workspace_repositories",
)

datadog_java_test_optimization_workspace_repositories(
    rto_commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    rules_java_repo_name = "rules_java",
)
```

El repositorio consumidor posee las reglas de Java, las cadenas de herramientas de Java, las dependencias del marco de trabajo de prueba y el artefacto `dd-java-agent`.

## Configure los metadatos de Test Optimization {#configure-test-optimization-metadata}

Configure un repositorio de sincronización en `MODULE.bazel`:

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_sync.bzl",
    "test_optimization_sync_extension",
)

topt.test_optimization_sync(
    name = "test_optimization_data",
    service = "<SERVICE_NAME>",
    runtime_name = "java",
    runtime_version = "17",
)

use_repo(topt, "test_optimization_data")
```

Declare el JAR `dd-java-agent` como una dependencia de archivo de Bazel. La macro `dd_topt_java_test` requiere una etiqueta `agent_jar`:

```starlark
http_file = use_repo_rule("@bazel_tools//tools/build_defs/repo:http.bzl", "http_file")

http_file(
    name = "dd_java_agent",
    downloaded_file_path = "dd-java-agent.jar",
    urls = ["https://repo1.maven.org/maven2/com/datadoghq/dd-java-agent/1.60.0/dd-java-agent-1.60.0.jar"],
)
```

## Agregue objetivos de doctor y cargador {#add-doctor-and-uploader-targets}

Agregue un par de doctor y cargador. En repositorios grandes, coloque estos objetivos en un paquete ligero como `//tools/test_optimization`.

```starlark
load("@datadog-rules-test-optimization//tools/core:test_optimization_targets.bzl", "dd_test_optimization_targets")

dd_test_optimization_targets(
    name = "test_optimization",
    sync_repo_name = "test_optimization_data",
    expected_targets = [
        "//java/pkg:pkg_java_test",
    ],
)
```

Esta macro crea:

- `//tools/test_optimization:dd_test_optimization_doctor`
- `//tools/test_optimization:dd_upload_payloads`

## Configure los objetivos de prueba de Java {#configure-java-test-targets}

Utilice `dd_topt_java_test` en los archivos del paquete `BUILD.bazel`:

```starlark
load("@datadog-rules-test-optimization-java//:topt_java_test.bzl", "dd_topt_java_test")
load("@test_optimization_data//:export.bzl", "topt_data")

java_library(
    name = "pkg_lib",
    srcs = ["Hello.java"],
)

dd_topt_java_test(
    name = "pkg_java_test",
    srcs = ["HelloTest.java"],
    deps = [":pkg_lib"],
    test_class = "com.example.pkg.HelloTest",
    stage_sources = True,
    topt_data = topt_data,
    agent_jar = "@dd_java_agent//file",
)
```

La macro inyecta el rastreador de Java de Datadog con `-javaagent` y agrega el JAR del Agent a los datos de tiempo de ejecución de la prueba. También habilita Test Optimization para el proceso de prueba de Java y configura las cargas útiles para que se escriban como archivos JSON bajo `TEST_UNDECLARED_OUTPUTS_DIR`.

### Parámetros opcionales {#optional-parameters}

`dd_topt_java_test` acepta los siguientes parámetros opcionales:

| Parámetro | Predeterminado | Descripción |
|---|---|---|
| `stage_sources` | `false` | Cuando `true`, prepara el `srcs` directo del objetivo en los archivos de ejecución de la prueba para que el rastreador de Java pueda completar las etiquetas `test.source.file`, `test.source.start` y `test.source.end`. Sin esto, las pruebas siguen pasando y cargando cargas útiles, pero los metadatos de ubicación de la fuente están ausentes. |
| `java_test_rule` | `java_test` | Anula la regla `java_test` subyacente. Establezca esto solo cuando envuelva una macro de prueba personalizada. Consulte [Utilice un envoltorio de Java propio del repositorio](#use-a-repository-owned-java-wrapper). |

## Utilice un envoltorio de Java propio del repositorio {#use-a-repository-owned-java-wrapper}

Si su repositorio ya tiene un envoltorio de pruebas de Java, páselo con `java_test_rule`:

```starlark
load("@datadog-rules-test-optimization-java//:topt_java_test.bzl", "dd_topt_java_test")
load("@test_optimization_data//:export.bzl", "topt_data")
load("//tools/build:java_test.bzl", "repo_java_test")

dd_topt_java_test(
    name = "pkg_java_test",
    srcs = ["HelloTest.java"],
    deps = [":pkg_lib"],
    test_class = "com.example.pkg.HelloTest",
    java_test_rule = repo_java_test,
    stage_sources = True,
    topt_data = topt_data,
    agent_jar = "@dd_java_agent//file",
)
```

El envoltorio del repositorio debe conservar los valores de `env`, `jvm_flags`, `data`, `tags` y visibilidad pasados por `dd_topt_java_test`, y debe ejecutar un proceso de prueba de Java real. Mantenga los marcadores específicos del repositorio, la programación, la política de pruebas inestables y la selección del marco de trabajo en la capa del envoltorio.

## Ejecute y valide las pruebas {#run-and-validate-tests}

Agregue la configuración de Bazel requerida:

```text
common:test-optimization --repo_env=DD_API_KEY
common:test-optimization --repo_env=DD_SITE
common:test-optimization --repo_env=DD_GIT_REPOSITORY_URL
common:test-optimization --repo_env=DD_GIT_BRANCH
common:test-optimization --repo_env=DD_GIT_TAG
common:test-optimization --repo_env=DD_GIT_COMMIT_SHA
common:test-optimization --repo_env=DD_PR_NUMBER
test:test-optimization --remote_download_outputs=all
```

Ejecute pruebas, valide cargas útiles locales, valide el enriquecimiento y cargue:

```bash
bazel test --config=test-optimization //java/pkg:pkg_java_test
bazel run --config=test-optimization //tools/test_optimization:dd_test_optimization_doctor
bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads -- --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads
```

No pase credenciales de carga, puntos finales de carga o valores de `DD_GIT_*` a través de `--test_env`.

## Configuración de servicios múltiples {#multi-service-setup}

Utilice la extensión de sincronización múltiple cuando un espacio de trabajo de Bazel informe pruebas de Java para más de un servicio de Datadog:

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_multi_sync.bzl",
    "test_optimization_multi_sync_extension",
)

topt.test_optimization_multi_sync(
    name = "test_optimization_data",
    services = ["java-service-a", "java-service-b"],
    runtime_name = "java",
    runtime_version = "17",
)

use_repo(
    topt,
    "test_optimization_data",
    "test_optimization_data_java_service_a",
    "test_optimization_data_java_service_b",
)
```

En los objetivos de prueba, pase `topt_data_by_service` y seleccione el servicio:

```starlark
load("@test_optimization_data//:export.bzl", "topt_data_by_service")

dd_topt_java_test(
    name = "pkg_java_test",
    srcs = ["HelloTest.java"],
    test_class = "com.example.pkg.HelloTest",
    stage_sources = True,
    topt_data = topt_data_by_service,
    topt_service = "java_service_a",
    agent_jar = "@dd_java_agent//file",
)
```

## Limitaciones conocidas {#known-limitations}

- [Test Impact Analysis][1] para Bazel no es compatible.
- `dd_topt_java_test` requiere una etiqueta `agent_jar`.
- La [configuración de cobertura][2] automática para Bazel no es compatible.

## Solución de problemas {#troubleshooting}

### El objetivo de prueba falla porque falta {#the-test-target-fails-because-agent-jar-is-missing} en `agent_jar`

Esto puede ocurrir cuando `dd_topt_java_test` no recibe una etiqueta que apunte al JAR del rastreador de Java de Datadog.

Para solucionar este problema, declare el JAR con `http_file`, `maven_install` o un grupo de archivos propiedad del repositorio y pase la etiqueta a `agent_jar`.

### Las pruebas se ejecutan pero Datadog no muestra resultados {#tests-run-but-datadog-does-not-show-results}

Esto puede ocurrir cuando el objetivo de prueba utiliza la regla `java_test` sin procesar. También puede ocurrir cuando los archivos de carga útil no se descargaron localmente o cuando el cargador no recibió los datos de contexto sincronizados.

Para solucionar este problema:

1. Confirme que el objetivo utiliza `dd_topt_java_test`.
1. Para la ejecución remota, añada `test:test-optimization --remote_download_outputs=all` a `.bazelrc`.
1. Ejecute el objetivo doctor antes de la carga.
1. Ejecute la validación del enriquecimiento mediante una simulación del cargador antes de la carga real.

### El doctor informa que faltan metadatos de Git {#the-doctor-reports-missing-git-metadata}

Esto puede ocurrir cuando los metadatos de la URL del repositorio, el SHA de confirmación, la rama o la etiqueta no están disponibles durante la sincronización de metadatos.

Para solucionar este problema, pase los metadatos de Git a través de `--repo_env`, no de `--test_env`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/test_impact_analysis/
[2]: /es/code_coverage/configuration/