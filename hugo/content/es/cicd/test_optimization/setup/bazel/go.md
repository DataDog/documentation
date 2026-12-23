---
aliases:
- /es/tests/setup/bazel/go/
code_lang: go
code_lang_weight: 60
description: Configure Test Optimization para objetivos de prueba de Go en Bazel.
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
title: Reglas de Bazel para pruebas de Go
type: multi-code-lang
---
Datadog proporciona reglas oficiales de Bazel para Test Optimization de Go. Las reglas compilan cada prueba instrumentada con un SDK de Go que [`ddtest instrument`][3] prepara. Su módulo de Go no necesita ninguna dependencia de Datadog en `go.mod`, y la instrumentación no requiere que Go esté instalado en el servidor. El proceso de inicialización guiada crea un archivo envoltorio local `dd_go_test` que llama a la macro `dd_topt_go_test` de Datadog con los valores predeterminados recomendados de Test Optimization. Utilice `dd_go_test` en los archivos del paquete `BUILD.bazel` después de ejecutar el proceso de inicialización. Utilice `dd_topt_go_test` directamente si mantiene su propio archivo envoltorio.

## Compatibilidad {#compatibility}

Marcos de prueba compatibles:

- `testing` Paquete
- [Testify][4] conjuntos de pruebas

Utilice las siguientes versiones mínimas:

| Componente | Versión |
|---|---|
| `datadog-rules-test-optimization` | `>=2.0.0` |
| `datadog-rules-test-optimization-go` | `>=2.0.0` |
| `rules_go` | `>=0.59.0` |
| Go | `>=1.25.0` |
| `github.com/DataDog/dd-trace-go/v2`, si su proyecto depende de ello | `>=2.10.0` |

Las reglas fijan la versión de `ddtest` que utilizan, por lo que no necesita instalar `ddtest`.

## Requisitos previos {#prerequisites}

Antes de configurar Test Optimization para pruebas de Go en Bazel:

- Configure una clave de API de Datadog en su almacén de secretos de CI.
- Establezca `DD_SITE` en su sitio de Datadog, como `datadoghq.com`.
- Utilice un espacio de trabajo de Bazel que pueda resolver el módulo `datadog-rules-test-optimization`.
- Utilice módulos de Go para el paquete de Go bajo prueba.

## Agregue los módulos {#add-modules}

Agregue el módulo principal, el módulo complementario de Go y `rules_go` a `MODULE.bazel`:

```starlark
bazel_dep(name = "datadog-rules-test-optimization", version = "2.0.0")
archive_override(
    module_name = "datadog-rules-test-optimization",
    urls = ["https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz"],
    sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    strip_prefix = "rules_test_optimization-2.0.0",
)

bazel_dep(name = "datadog-rules-test-optimization-go", version = "2.0.0")
archive_override(
    module_name = "datadog-rules-test-optimization-go",
    urls = ["https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz"],
    sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    strip_prefix = "rules_test_optimization-2.0.0/modules/go",
)

bazel_dep(name = "rules_go", version = "0.60.0")
```

Utilice el mismo archivo y suma de verificación para el módulo principal y el módulo complementario de Go.

## Utilice el modo `WORKSPACE` {#use-workspace-mode}

Si Bzlmod está deshabilitado, declare el `rules_go` ascendente como `io_bazel_rules_go`, luego el repositorio principal. Utilice el asistente de Go público para declarar el repositorio complementario de Go. Después de la configuración de `rules_go`, llame a `topt_go_ddtest_workspace_repositories` para declarar el SDK de Go instrumentado y registrar sus cadenas de herramientas:

```starlark
load("@bazel_tools//tools/build_defs/repo:http.bzl", "http_archive")

http_archive(
    name = "io_bazel_rules_go",
    integrity = "sha256-htPcj1nSU1JPkzqvLzwFiWywtgX8NbRgwLSwOZlhJMY=",
    urls = ["https://github.com/bazel-contrib/rules_go/releases/download/v0.60.0/rules_go-v0.60.0.zip"],
)

http_archive(
    name = "datadog-rules-test-optimization",
    urls = ["https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz"],
    sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    strip_prefix = "rules_test_optimization-2.0.0",
)

load(
    "@datadog-rules-test-optimization//tools/go:workspace_repositories.bzl",
    "datadog_go_test_optimization_workspace_repositories",
)

datadog_go_test_optimization_workspace_repositories(
    rto_commit = "4ee137661f3c1c5360cf5e9a35b286f280837779",
    datadog_fetch = "archive",
    rto_archive_url = "https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz",
    rto_archive_sha256 = "2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f",
    rto_archive_prefix = "rules_test_optimization-2.0.0",
)

load("@io_bazel_rules_go//go:deps.bzl", "go_register_toolchains", "go_rules_dependencies")

go_rules_dependencies()

load("@rules_shell//shell:repositories.bzl", "rules_shell_dependencies", "rules_shell_toolchains")

rules_shell_dependencies()

rules_shell_toolchains()

go_register_toolchains(version = "1.25.0")

load(
    "@datadog-rules-test-optimization-go//:topt_go_ddtest_repository.bzl",
    "topt_go_ddtest_workspace_repositories",
)

topt_go_ddtest_workspace_repositories(go_version = "1.25.0")
```

Los repositorios del SDK de Go instrumentado cargan `rules_go` bajo el nombre `io_bazel_rules_go`, por lo que la función auxiliar falla con cualquier otro nombre. Para generar la configuración restante, ejecute el bootstrap con `--workspace-mode`, como se describe en [Repositorios grandes](#large-repositories).

## Ejecute el bootstrap guiado{#run-guided-bootstrap}

Para un espacio de trabajo de Go de un solo servicio, ejecute el bootstrap guiado:

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --guided \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --write-bazelrc
```

El bootstrap crea objetivos de envoltorio locales y una configuración de `.bazelrc` administrada llamada `test-optimization`. No cambia su módulo de Go ni ejecuta comandos de Go.

El bootstrap también agrega un bloque administrado a `MODULE.bazel` que selecciona el SDK de Go para instrumentar. `--runtime-version` establece la versión de Go de ese SDK:

```starlark
topt_go_ddtest = use_extension(
    "@datadog-rules-test-optimization-go//:topt_go_ddtest_extension.bzl",
    "topt_go_ddtest",
)
topt_go_ddtest.sdk(go_version = "1.25.0")
```

Si no utiliza el bootstrap, agregue estas líneas al archivo `MODULE.bazel` de la raíz y configure la sincronización de metadatos, la configuración de Bazel `test-optimization` y los objetivos de doctor y uploader como describe la [referencia de instalación][5]. Para leer la versión de Go desde un archivo `go.mod` en su lugar, use `topt_go_ddtest.sdk(go_mod = "//:go.mod")`. El directorio del archivo `go.mod` debe ser un paquete de Bazel.

Si su módulo de Go reside debajo de la raíz del espacio de trabajo, pase su ruta:

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --guided \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --go-module-dir path/to/go-module \
  --write-bazelrc
```

## Configurar objetivos de prueba {#configure-test-targets}

Después de que el bootstrap escriba el envoltorio local, use el envoltorio `dd_go_test` generado en los archivos del paquete `BUILD.bazel`. El envoltorio llama a `dd_topt_go_test`:

```starlark
load("@rules_go//go:def.bzl", "go_library")
load("//tools/build:dd_go_test.bzl", "dd_go_test")

go_library(
    name = "pkg_lib",
    srcs = ["main.go"],
)

dd_go_test(
    name = "pkg_go_test",
    srcs = ["main_test.go"],
    embed = [":pkg_lib"],
)
```

En el modo `WORKSPACE`, cargue `go_library` desde `@io_bazel_rules_go//go:def.bzl`.

Use `embed = [":pkg_lib"]` para que la macro pueda inferir la ruta de importación de Go desde los proveedores `rules_go` y seleccionar los metadatos de Test Optimization por módulo correspondientes.

Si usa un envoltorio manual en lugar del bootstrap guiado, llame a `dd_topt_go_test`:

```starlark
load("@rules_go//go:def.bzl", "go_library")
load("@datadog-rules-test-optimization-go//:topt_go_test.bzl", "dd_topt_go_test")
load("@test_optimization_data//:export.bzl", "topt_data")

go_library(
    name = "pkg_lib",
    srcs = ["main.go"],
)

dd_topt_go_test(
    name = "pkg_go_test",
    srcs = ["main_test.go"],
    embed = [":pkg_lib"],
    topt_data = topt_data,
)
```

## Ejecutar y validar pruebas {#run-and-validate-tests}

Ejecute las pruebas con la configuración de Bazel generada. La configuración comprime las salidas de las pruebas, por lo que el doctor y el uploader las leen a través del archivo de eventos de compilación de la ejecución de prueba:

```bash
BEP_FLAGS="--bep-json=$PWD/bep.json --freshness-source=bep --freshness-mode=required --artifact-source=bep --artifact-staging-dir=$PWD/.topt/artifacts"
bazel test --config=test-optimization --build_event_json_file="$PWD/bep.json" //...
bazel run --config=test-optimization //:dd_test_optimization_doctor -- $BEP_FLAGS
bazel run --config=test-optimization //:dd_upload_payloads -- $BEP_FLAGS --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //:dd_upload_payloads -- $BEP_FLAGS
```

El doctor y el uploader solo aceptan resultados de pruebas que se ejecutaron en esta invocación. Si cada resultado de prueba proviene de la caché de Bazel, el doctor informa que no hay nada nuevo que validar.

No necesita configurar las variables de tiempo de ejecución de Test Optimization manualmente. La macro `dd_topt_go_test` las agrega al objetivo de prueba generado, incluyendo:

`DD_CIVISIBILITY_ENABLED`
: Habilita Test Optimization para el proceso de prueba de Go.

`DD_TEST_OPTIMIZATION_MANIFEST_FILE`
: Indica al proceso de prueba de Go los metadatos de Test Optimization sincronizados.

`DD_TEST_OPTIMIZATION_PAYLOADS_IN_FILES`
: Configura las cargas útiles para que se escriban como archivos JSON en `TEST_UNDECLARED_OUTPUTS_DIR`.

Si pasa un atributo `env` a `dd_topt_go_test`, mantenga estas variables reservadas para la macro.

## Repositorios grandes {#large-repositories}

Para repositorios WORKSPACE grandes, use el bootstrap `--workspace-mode` para imprimir la configuración completa del repositorio. Mantenga su declaración `io_bazel_rules_go` y use el resto en lugar del bloque en [Utilice el modo `WORKSPACE`](#use-workspace-mode), porque el asistente falla si el repositorio complementario de Go ya está declarado. La salida no incluye las llamadas `rules_shell`, así que manténgalas después de `go_rules_dependencies()`:

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --workspace-mode \
  --print-workspace-snippet \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --sync-repo-name test_optimization_data \
  --rto-commit 4ee137661f3c1c5360cf5e9a35b286f280837779 \
  --datadog-fetch archive \
  --rto-archive-url https://github.com/DataDog/rules_test_optimization/releases/download/v2.0.0/rules_test_optimization-2.0.0.tar.gz \
  --rto-archive-sha256 2d319918047c031c6e02561e31879681c3c3f999bf8e682c3d4ab1792d021b3f \
  --rto-archive-prefix rules_test_optimization-2.0.0
```

Luego ejecute el bootstrap sin `--print-workspace-snippet` para escribir el andamiaje local. El bootstrap no edita `WORKSPACE`:

```bash
bazel run @datadog-rules-test-optimization-go//:dd_topt_go_bootstrap -- \
  --workspace-mode \
  --service <SERVICE_NAME> \
  --runtime-version 1.25.0 \
  --sync-repo-name test_optimization_data \
  --write-bazelrc \
  --write-wrapper-template \
  --wrapper-file dd_go_test.bzl
```

Bootstrap no crea los objetivos doctor y uploader en este modo. Defina un par en un paquete ligero como `//tools/test_optimization` y use esas etiquetas en lugar de los objetivos raíz en [Ejecutar y validar pruebas](#run-and-validate-tests). Use `--write-root-targets` solo en repositorios pequeños que mantengan estos objetivos en el archivo `BUILD` raíz.

Mantenga la programación, las etiquetas, la política para pruebas inestables, los valores predeterminados de Docker y las restricciones de plataforma específicos del repositorio en su envoltorio local. El envoltorio optimizado solo debe encargarse de la configuración de Test Optimization.

### Instrumente un SDK de Go existente {#instrument-an-existing-go-sdk}

De forma predeterminada, las reglas descargan el SDK oficial de Go para cada plataforma de ejecución. Para instrumentar un SDK que su repositorio ya declara, asigne cada plataforma de ejecución a un archivo en la raíz de ese SDK. Establezca `go_version` en la versión de ese SDK:

```starlark
topt_go_ddtest.sdk(
    base_sdk_roots = {"linux_amd64": "@<GO_SDK_REPOSITORY>//:ROOT"},
    exec_platforms = ["linux_amd64"],
    go_version = "1.25.0",
)
```

Si el SDK utiliza experimentos de Go, enumérelos en `experiments`. En el modo `WORKSPACE`, pase los mismos argumentos a `topt_go_ddtest_workspace_repositories`.

### Agregue variantes de SDK {#add-sdk-variants}

Una prueba instrumentada compila todos los objetivos de Go de los que depende con un SDK instrumentado, incluidos los binarios en `data` y las herramientas de ejecución. El SDK predeterminado se usa para los objetivos que no establecen un `sdk_version` y para los valores que coinciden con su `go_version`, como `1`, `1.25` y `1.25.0`.

Si un objetivo del que depende una prueba instrumentada selecciona otro SDK, como `go_cross_binary(sdk_version = "1.25.0fips")`, agregue una variante de SDK con el mismo `sdk_version`:

```starlark
topt_go_ddtest.sdk(
    experiments = ["boringcrypto"],
    go_version = "1.25.0",
    sdk_version = "1.25.0fips",
)
```

En el modo `WORKSPACE`, pase las variantes a `topt_go_ddtest_workspace_repositories`:

```starlark
topt_go_ddtest_workspace_repositories(
    go_version = "1.25.0",
    sdk_variants = [{
        "experiments": ["boringcrypto"],
        "go_version": "1.25.0",
        "sdk_version": "1.25.0fips",
    }],
)
```

## Migrar desde Orchestrion {#migrate-from-orchestrion}

Versiones anteriores de las reglas instrumentaban las pruebas de Go con Orchestrion y una bifurcación `rules_go`. Para mover un espacio de trabajo a `ddtest instrument`:

1. Elimine los atributos `orchestrion_mode` y `orchestrion_pin_files` de las llamadas y envoltorios de `dd_topt_go_test`. Las compilaciones fallan con un mensaje de migración mientras estos atributos estén configurados.
1. Elimine la anulación de `rules_go` que apunta a la bifurcación, y la extensión `orchestrion` con su repositorio `rules_go_orchestrion_tool`. En el modo `WORKSPACE`, declare el `rules_go` ascendente, elimine los argumentos `rules_go_fetch`, `rules_go_upstream` y `rules_go_variant` del asistente de Go, y elimine la llamada `dd_topt_go_orchestrion_tool_repo`.
1. Elimine `orchestrion.tool.go` y `orchestrion.yml`, así como los requisitos de Orchestrion y `dd-trace-go` en `go.mod` que solo servían como anclajes.
1. Actualice los módulos como se muestra en [Agregar módulos](#add-modules), y vuelva a ejecutar el arranque sin las banderas que se eliminaron, tales como `--dd-trace-go-version` y `--orchestrion-version`. El arranque reemplaza el bloque de Orchestrion administrado en `MODULE.bazel`. En el modo `WORKSPACE`, llame a `topt_go_ddtest_workspace_repositories` como se muestra en [Usar el modo `WORKSPACE`](#use-workspace-mode).
1. Si una versión anterior generó un script de validación, vuelva a generarlo ejecutando el arranque nuevamente con `--write-validation-script`. El script antiguo consulta un objetivo de la bifurcación `rules_go` y sale antes de ejecutar sus pruebas.
1. Si lee claves `bazel.go.orchestrion.*` de los metadatos del objetivo, lea `bazel.go.instrumentation.*` y `bazel.go.sdk.*` en su lugar.

## Limitaciones conocidas {#known-limitations}

- [Test Impact Analysis][1] para Bazel no es compatible.
- La [configuración automática de cobertura][2] para Bazel no es compatible.
- Con Bzlmod, `rules_go` `0.65.0` actualiza `golang.org/x/mod` y `golang.org/x/sys` en `go_deps` a versiones que requieren Go 1.26. Si un objetivo depende de ellos y su SDK de Go es 1.25, use `rules_go` `0.64.2` o una versión anterior.

## Solución de problemas {#troubleshooting}

### El doctor informa que faltan cargas útiles {#the-doctor-reports-missing-payloads}

Esto puede ocurrir cuando el objetivo de prueba instrumentado no se ejecutó. También puede ocurrir cuando las salidas de prueba no se descargaron localmente, o cuando el objetivo de prueba usa la regla `go_test` sin procesar en lugar del envoltorio de Datadog.

Para solucionar este problema:

1. Ejecute el objetivo `dd_go_test` o `dd_topt_go_test` exacto antes de ejecutar el doctor.
1. Para la ejecución remota, agregue `test:test-optimization --remote_download_outputs=all` a `.bazelrc`.
1. Confirme que el comando de prueba incluya `--config=test-optimization`. Sin esta configuración, el envoltorio crea un `go_test` sin procesar.

### El doctor informa `full_bundle_no_match` {#the-doctor-reports-full-bundle-no-match}

Esto puede ocurrir cuando la macro no puede asignar el objetivo de prueba de Go a un paquete de metadatos por módulo.

Para solucionar este problema, prefiera `go_library` más `embed = [":pkg_lib"]` para que la macro pueda inferir la misma ruta de importación que usa `rules_go`. Use `module_label_override` solo cuando se conozca la etiqueta del módulo esperada.

### La prueba falla con `need a Go SDK to instrument` {#the-test-fails-with-need-a-go-sdk-to-instrument}

Esto puede ocurrir cuando el módulo raíz no tiene una etiqueta `topt_go_ddtest.sdk(...)`. Las etiquetas en otros módulos se ignoran.

Para solucionar este problema, agregue la etiqueta como se muestra en [Ejecutar el arranque guiado](#run-guided-bootstrap). En el modo `WORKSPACE`, llame a `topt_go_ddtest_workspace_repositories`.

### La compilación falla con `No instrumented Go SDK matches sdk_version` {#the-build-fails-with-no-instrumented-go-sdk-matches-sdk-version}

Esto puede ocurrir cuando un objetivo subordinado a una prueba instrumentada selecciona un `sdk_version` que ningún SDK instrumentado proporciona.

Para solucionar este problema, agregue una variante de SDK con ese `sdk_version`. Consulte [Agregar variantes de SDK](#add-sdk-variants).

### La recuperación falla con `base SDK` y `go_version` {#the-fetch-fails-with-base-sdk-and-go-version}

Esto puede ocurrir cuando el SDK en `base_sdk_roots` tiene una versión diferente a `go_version`, por ejemplo, después de que una directiva `go` cambia en `go.mod`.

Para solucionar este problema, establezca `go_version` en la versión del SDK base, o apunte `base_sdk_roots` a un SDK de esa versión.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/test_impact_analysis/
[2]: /es/code_coverage/configuration/
[3]: /es/tests/setup/go/
[4]: https://github.com/stretchr/testify
[5]: https://github.com/DataDog/rules_test_optimization/blob/v2.0.0/docs/Installation_Reference.md