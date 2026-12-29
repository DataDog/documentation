---
aliases:
- /es/tests/setup/bazel/python/
code_lang: python
code_lang_weight: 30
description: Configure Test Optimization para objetivos de prueba de Python en Bazel.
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
title: Reglas de Bazel para pruebas de Python
type: multi-code-lang
---
Datadog proporciona reglas oficiales de Bazel para Test Optimization de Python. Utilice `dd_topt_py_test` para configurar los objetivos `pytest` a fin de que lean los metadatos sincronizados de Test Optimization y escriban cargas útiles durante la ejecución de pruebas de Bazel.

## Compatibilidad {#compatibility}

Marcos de prueba compatibles:

- `pytest`

Utilice las siguientes versiones mínimas:

| Componente | Versión |
|---|---|
| `datadog-rules-test-optimization` | `>=1.2.0` |
| `datadog-rules-test-optimization-python` | `>=1.2.0` |
| Ejemplo de tiempo de ejecución de Python | `>=3.12` |

El repositorio que utiliza la regla de Bazel es responsable de las cadenas de herramientas de Python, `pytest`, `ddtrace` y los archivos de bloqueo.

## Requisitos previos {#prerequisites}

Antes de configurar Test Optimization para pruebas de Python en Bazel:

- Configure una clave de API de Datadog en su almacén de secretos de CI.
- Establezca `DD_SITE` en su sitio de Datadog, como `datadoghq.com`.
- Utilice un espacio de trabajo de Bazel que pueda resolver el módulo `datadog-rules-test-optimization`.
- Agregue `pytest` y `ddtrace` al repositorio de dependencias de Python utilizado por el objetivo de prueba.

## Agregue los módulos {#add-modules}

Agregue el módulo principal y el módulo complementario de Python a `MODULE.bazel`:

```starlark
bazel_dep(name = "datadog-rules-test-optimization", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

bazel_dep(name = "datadog-rules-test-optimization-python", version = "1.2.0")
git_override(
    module_name = "datadog-rules-test-optimization-python",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    strip_prefix = "modules/python",
)
```

Utilice el mismo SHA de confirmación para el módulo principal y el módulo complementario de Python.

## Utilice el modo `WORKSPACE` {#use-workspace-mode}

Si Bzlmod está deshabilitado, declare el repositorio principal en `WORKSPACE`. Luego, utilice el asistente público de Python para declarar el repositorio complementario de Python:

```starlark
load("@bazel_tools//tools/build_defs/repo:git.bzl", "git_repository")

git_repository(
    name = "datadog-rules-test-optimization",
    remote = "https://github.com/DataDog/rules_test_optimization.git",
    commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
)

load(
    "@datadog-rules-test-optimization//tools/python:workspace_repositories.bzl",
    "datadog_python_test_optimization_workspace_repositories",
)

datadog_python_test_optimization_workspace_repositories(
    rto_commit = "69953536d4ef1252c8181c267d16c61263f0aa4c",
    rules_python_repo_name = "rules_python",
)
```

El repositorio que utiliza la regla es responsable de las cadenas de herramientas de Python, `pip_parse` o `pip.parse`, `pytest`, `ddtrace` y los archivos de bloqueo.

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
    runtime_name = "python",
    runtime_version = "3.12",
)

use_repo(topt, "test_optimization_data")
```

## Agregue objetivos de doctor y uploader {#add-doctor-and-uploader-targets}

Agregue un par de doctor y uploader. En repositorios grandes, coloque estos objetivos en un paquete ligero como `//tools/test_optimization`.

```starlark
load("@datadog-rules-test-optimization//tools/core:test_optimization_targets.bzl", "dd_test_optimization_targets")

dd_test_optimization_targets(
    name = "test_optimization",
    sync_repo_name = "test_optimization_data",
    expected_targets = [
        "//python/pkg:pkg_py_test",
    ],
)
```

Esta macro crea:

- `//tools/test_optimization:dd_test_optimization_doctor`
- `//tools/test_optimization:dd_upload_payloads`

## Configure los objetivos de prueba de Python {#configure-python-test-targets}

Utilice `dd_topt_py_test` en los archivos del paquete `BUILD.bazel`:

```starlark
load("@python_deps//:requirements.bzl", "requirement")
load("@datadog-rules-test-optimization-python//:topt_py_test.bzl", "dd_topt_py_test")
load("@test_optimization_data//:export.bzl", "topt_data")

py_library(
    name = "pkg_lib",
    srcs = ["main.py"],
)

dd_topt_py_test(
    name = "pkg_py_test",
    srcs = glob(["test_*.py"]),
    imports = ["example/python/pkg"],
    deps = [
        ":pkg_lib",
        requirement("ddtrace"),
        requirement("pytest"),
    ],
    topt_data = topt_data,
)
```

De forma predeterminada, `dd_topt_py_test` utiliza `runner_mode = "managed_pytest"`. En este modo, la macro ejecuta el punto de entrada de pytest incluido. Establece `PYTEST_ADDOPTS=--ddtrace` cuando aún no lo ha configurado y pasa la ruta de metadatos de Test Optimization al proceso de prueba.

## Utilice un wrapper de pytest propio del repositorio {#use-a-repository-owned-pytest-wrapper}

Utilice `runner_mode = "consumer_runner"` cuando su repositorio ya tenga su propio wrapper de pruebas de Python:

```starlark
load("@python_deps//:requirements.bzl", "requirement")
load("@datadog-rules-test-optimization-python//:topt_py_test.bzl", "dd_topt_py_test")
load("@test_optimization_data//:export.bzl", "topt_data")
load("//tools/build:py_test.bzl", "repo_py_test")

dd_topt_py_test(
    name = "pkg_py_test",
    py_test_rule = repo_py_test,
    runner_mode = "consumer_runner",
    module_identifier = "example.python.pkg",
    srcs = glob(["test_*.py"]),
    deps = [
        requirement("ddtrace"),
        requirement("pytest"),
    ],
    topt_data = topt_data,
)
```

En el modo `consumer_runner`, el wrapper propio del repositorio debe ejecutar pytest y conservar el entorno proporcionado por `dd_topt_py_test`. Si su wrapper establece `PYTEST_ADDOPTS`, incluya `--ddtrace` a menos que deshabilite intencionalmente el complemento con `--no-ddtrace`.

## Ejecute y valide pruebas {#run-and-validate-tests}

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
bazel test --config=test-optimization //python/pkg:pkg_py_test
bazel run --config=test-optimization //tools/test_optimization:dd_test_optimization_doctor
bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads -- --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads
```

No pase credenciales de carga, puntos finales de carga o valores de `DD_GIT_*` a través de `--test_env`.

## Configuración de servicios múltiples {#multi-service-setup}

Utilice la extensión de sincronización múltiple cuando un espacio de trabajo de Bazel informe pruebas de Python para más de un servicio de Datadog:

```starlark
topt = use_extension(
    "@datadog-rules-test-optimization//tools/core:test_optimization_multi_sync.bzl",
    "test_optimization_multi_sync_extension",
)

topt.test_optimization_multi_sync(
    name = "test_optimization_data",
    services = ["py-service-a", "py-service-b"],
    runtime_name = "python",
    runtime_version = "3.12",
)

use_repo(
    topt,
    "test_optimization_data",
    "test_optimization_data_py_service_a",
    "test_optimization_data_py_service_b",
)
```

En los objetivos de prueba, pase `topt_data_by_service` y seleccione el servicio:

```starlark
load("@test_optimization_data//:export.bzl", "topt_data_by_service")

dd_topt_py_test(
    name = "pkg_py_test",
    srcs = glob(["test_*.py"]),
    imports = ["example/python/pkg"],
    deps = [
        requirement("ddtrace"),
        requirement("pytest"),
    ],
    topt_data = topt_data_by_service,
    topt_service = "py_service_a",
)
```

## Limitaciones conocidas {#known-limitations}

- [Test Impact Analysis][1] para Bazel no es compatible.
- La [configuración automática de cobertura][2] para Bazel no es compatible.
- `dd_topt_py_test` es compatible con `pytest`.
- En el modo `consumer_runner`, el wrapper propio del repositorio debe ejecutar pytest con el complemento ddtrace habilitado.

## Solución de problemas {#troubleshooting}

### El objetivo pasa, pero no aparecen pruebas en Datadog {#the-target-passes-but-no-tests-appear-in-datadog}

Esto puede ocurrir cuando un wrapper personalizado no ejecuta pytest con el complemento ddtrace. También puede ocurrir cuando el wrapper no conserva el entorno de `dd_topt_py_test` o utiliza un objetivo `py_test` sin procesar en lugar de la macro de Datadog.

Para solucionar este problema:

1. Confirme que el objetivo utiliza `dd_topt_py_test`.
1. Si utiliza `consumer_runner`, confirme que el wrapper ejecuta pytest con `--ddtrace`.
1. Ejecute el objetivo doctor antes de la carga.
1. Ejecute la validación del enriquecimiento en modo de simulación de uploader antes de la carga real.

### El doctor informa que faltan cargas útiles {#the-doctor-reports-missing-payloads}

Esto puede suceder cuando el objetivo instrumentado no se ejecutó, las salidas de prueba no se descargaron localmente o las cargas útiles no se escribieron bajo `TEST_UNDECLARED_OUTPUTS_DIR`.

Para solucionar este problema:

1. Ejecute el objetivo `dd_topt_py_test` exacto antes de ejecutar el doctor.
1. Para la ejecución remota, agregue `test:test-optimization --remote_download_outputs=all` a `.bazelrc`.
1. Confirme que el objetivo dependa tanto de `pytest` como de `ddtrace`.

### `consumer_runner` falla durante el análisis {#consumer-runner-fails-during-analysis}

Esto puede suceder cuando `runner_mode = "consumer_runner"` utiliza la regla base `py_test` sin un ejecutor de pytest propio del repositorio.

Para solucionar este problema, pase el wrapper de pruebas de Python de su repositorio con `py_test_rule`, pase un `main` explícito que ejecute pytest con el complemento ddtrace o use `runner_mode = "managed_pytest"`.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/test_impact_analysis/
[2]: /es/code_coverage/configuration/