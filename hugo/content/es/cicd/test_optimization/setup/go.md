---
aliases:
- /es/continuous_integration/setup_tests/go
- /es/continuous_integration/tests/go
- /es/continuous_integration/tests/setup/go
- /es/tests/setup/go/
code_lang: go
code_lang_weight: 10
further_reading:
- link: /continuous_integration/tests/containers/
  tag: Documentación
  text: Reenvío de variables de entorno para pruebas en Containers
- link: /continuous_integration/tests
  tag: Documentación
  text: Explorar resultados de pruebas y rendimiento
- link: /tests/test_impact_analysis/go
  tag: Documentación
  text: Acelere sus trabajos de prueba con Test Impact Analysis
- link: /continuous_integration/troubleshooting/
  tag: Documentación
  text: Solución de problemas de CI Visibility
title: Pruebas de Go
type: multi-code-lang
---
## Compatibilidad {#compatibility}

Marcos de prueba compatibles:

- `testing` Paquete
- Conjuntos de pruebas de [Testify][3]

`ddtest instrument` requiere una cadena de herramientas Go 1.25 o posterior y se ejecuta en Linux, macOS y Windows. El archivo `go.mod` de su proyecto puede declarar Go 1.21 o posterior. Si su proyecto depende de `github.com/DataDog/dd-trace-go/v2`, use v2.10.0 o posterior.

<div class="alert alert-info">Si utiliza Bazel para ejecutar pruebas de Go, utilice Datadog <a href="/tests/setup/bazel/go/">reglas de Bazel para pruebas de Go</a>.</div>

## Configuración del método de reporte {#configuring-reporting-method}

Para informar los resultados de las pruebas a Datadog, configure cómo `ddtest instrument` los envía:

{{< tabs >}}

{{% tab "Proveedor de CI con soporte para instrumentación automática" %}}
{{% ci-autoinstrumentation %}}
{{% /tab %}}

{{% tab "Proveedor de CI en la nube" %}}
{{% ci-agentless %}}
{{% /tab %}}

{{% tab "Proveedor de CI local" %}}
{{% ci-agent %}}
{{% /tab %}}

{{< /tabs >}}

## Instalación de ddtest {#installing-ddtest}

`ddtest` es una herramienta de línea de comandos de Datadog. Su comando `ddtest instrument` agrega Test Optimization a las pruebas de Go en tiempo de compilación, sin agregar dependencias a su proyecto ni cambiar su código fuente o archivo `go.mod`.

Instale `ddtest` desde su [última versión][1]:

```bash
curl -fsSL https://github.com/DataDog/ddtest/releases/latest/download/install.sh | bash
```

En PowerShell, ejecute:

```powershell
irm https://github.com/DataDog/ddtest/releases/latest/download/install.ps1 | iex
```

Los scripts de instalación colocan el ejecutable en `~/.local/bin` y lo verifican con el archivo `SHA256SUMS` de la versión. Agregue este directorio a su `PATH`. En GitHub Actions, los scripts lo agregan para los pasos posteriores.

Para fijar una versión en CI, pase `--version`:

```bash
curl -fsSL https://github.com/DataDog/ddtest/releases/latest/download/install.sh | bash -s -- --version v1.14.0
```

## Instrumentación de pruebas {#instrumenting-tests}

Para configurar `ddtest instrument`, establezca las siguientes variables de entorno antes de iniciar el proceso de prueba. Para ejecutores de pruebas en paralelo, establézcalas en el proceso principal para que cada trabajador las herede.

`DD_SERVICE` (Opcional)
: Nombre del servicio o biblioteca bajo prueba.<br/>
**Predeterminado**: El nombre del repositorio

`DD_ENV` (opcional)
: Nombre del entorno donde se ejecutan las pruebas.<br/>
**Predeterminado**: `(empty)`<br/>
**Ejemplos**: `local`, `ci`

`DD_CIVISIBILITY_AGENTLESS_ENABLED=true` (requerido para el modo Agentless)
: Habilita el modo Agentless para enviar los resultados de las pruebas directamente a Datadog.<br/>
**Predeterminado**: `false`

`DD_API_KEY` (requerido para el modo Agentless)
: La clave de API de Datadog utilizada para autenticar la carga de resultados de prueba. Esta variable no habilita el modo Agentless.<br/>
**Predeterminado**: `(empty)`

`DD_SITE` (opcional para el modo Agentless)
: El [sitio de Datadog][2] al que se cargarán los resultados de prueba. Establezca esta configuración cuando utilice un sitio distinto a US1.<br/>
**Predeterminado**: `datadoghq.com`

`DD_TRACE_AGENT_URL` (solo cuando se usa el Datadog Agent)
: La URL del Datadog Agent para la recopilación de trazas, en el formato `http://hostname:port`.<br/>
**Predeterminado**: `http://localhost:8126`

`DD_TEST_SESSION_NAME` (opcional)
: Identifica un grupo de pruebas, como `unit-tests`, `integration-tests` o `smoke-tests`.<br/>
**Predeterminado**: El nombre del trabajo de CI y el comando de prueba, o el comando de prueba si el nombre del trabajo de CI no está disponible.<br/>
**Ejemplo**: `unit-tests`, `integration-tests`, `smoke-tests`

Desde el módulo de Go que desea probar, agregue `ddtest instrument` delante del comando `go test`:

```bash
ddtest instrument go test -race ./...
```

El comando conserva la salida, el estado de salida y la caché de pruebas de `go test`. Un paquete cuyo resultado proviene de la caché de pruebas de Go no informa las pruebas. Para informar cada prueba en cada ejecución, agregue `-count=1`:

```bash
ddtest instrument go test -count=1 ./...
```

Para más opciones, consulte la [documentación de `ddtest instrument`][4].

### Envoltorios de pruebas {#test-wrappers}

Si ejecuta pruebas con gotestsum, añada `ddtest instrument` delante del comando gotestsum:

```bash
ddtest instrument gotestsum --format testname -- ./...
ddtest instrument go tool gotestsum -- ./...
```

Para otros comandos que ejecutan `go test`, como `make` o un script, utilice la opción `--go-shim`:

```bash
ddtest instrument --go-shim make test
```

Con `--go-shim`, solo un comando `go` encontrado en `PATH` reporta los resultados de las pruebas. Un script que ejecuta `$GOROOT/bin/go` mediante su ruta completa, o que establece su propio `PATH`, ejecuta `go test` sin Test Optimization.

### Migración desde Orchestrion {#migrating-from-orchestrion}

Si ejecuta pruebas con `orchestrion go test`, reemplace el comando por `ddtest instrument go test`. Si solo utiliza Orchestrion para Test Optimization, también puede eliminar el archivo `orchestrion.tool.go` y quitar el requisito de Orchestrion de `go.mod`.

Si también utiliza Orchestrion para generar trazas de la aplicación bajo prueba, primero actualice `github.com/DataDog/dd-trace-go/v2` a v2.10.0 o posterior. Conserve Orchestrion y añada `ddtest instrument` delante del comando:

```bash
ddtest instrument orchestrion go test ./...
```

`ddtest instrument` reporta las pruebas y Orchestrion instrumenta la aplicación. De forma predeterminada, los spans de `dd-trace-go` creados durante una prueba se unen a la traza de la prueba y se envían solo a Test Optimization. Para enviarlos también a APM, configure `DD_CIVISIBILITY_APM_SPANS_ENABLED=true`.

## Limitaciones conocidas {#known-limitations}

- Un comando `go test` que nombra archivos de prueba directamente, como `go test foo_test.go`, se ejecuta sin instrumentación y muestra una advertencia.
- No se admiten las pruebas de la biblioteca estándar de Go.

[1]: https://github.com/DataDog/ddtest/releases/latest
[2]: /es/getting_started/site/
[3]: https://github.com/stretchr/testify
[4]: https://github.com/DataDog/ddtest/tree/main/ddto#readme

## Lecturas adicionales {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}