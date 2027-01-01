---
aliases:
- /es/tests/test_parallelization/configuration/
description: Configure las variables de entorno de paralelización de prueba, la selección
  de paralelismo, la configuración de los trabajadores y los artefactos del plan.
further_reading:
- link: /tests/test_parallelization/setup/
  tag: Documentación
  text: Configure la paralelización de prueba
- link: /tests/test_parallelization/troubleshooting/
  tag: Documentación
  text: Solución de problemas de paralelización de prueba
- link: /tests/test_parallelization/best_practices/
  tag: Documentación
  text: Prácticas recomendadas para la paralelización de prueba
title: Configure la paralelización de prueba
---
Para la configuración guiada, consulte [Configurar la paralelización de pruebas](/tests/test_parallelization/setup/).

## Variables de entorno {#environment-variables}

La mayoría de los ajustes de `ddtest` se pueden pasar como un indicador de CLI o como una variable de entorno. Los indicadores de CLI tienen prioridad sobre las variables de entorno. Al establecer explícitamente el marco de trabajo, también se establece la plataforma. Si la detección encuentra múltiples plataformas o marcos de trabajo coincidentes, selecciónelos explícitamente.

Use `ruby` con `rspec` o `minitest`, `python` con `pytest`, y `javascript` con los marcos de trabajo de JavaScript enumerados a continuación. Mantenga la misma configuración en la planificación y la ejecución.

`DD_TEST_OPTIMIZATION_RUNNER_PLATFORM`
: Lenguaje de programación.<br/>
**Opción de CLI:** `--platform`<br/>
**Predeterminado:** Detectado automáticamente a partir del directorio actual<br/>
**Valores admitidos:** `ruby`, `python`, `javascript`

`DD_TEST_OPTIMIZATION_RUNNER_FRAMEWORK`
: Framework de prueba.<br/>
**Opción de CLI:** `--framework`<br/>
**Predeterminado:** Detectado automáticamente a partir del directorio actual<br/>
**Valores admitidos:** `rspec`, `minitest`, `pytest`, `cucumber`, `cypress`, `jest`, `mocha`, `playwright`, `vitest`, `webdriverio` (alias: `wdio`)

`DD_TEST_OPTIMIZATION_RUNNER_COMMAND`
: Reemplaza el comando de prueba predeterminado. `ddtest` proporciona archivos de prueba seleccionados y configuraciones específicas del marco de trabajo. Admitido para RSpec, Minitest, pytest, Cucumber.js, Cypress, Jest, Mocha, Playwright y WebdriverIO. Vitest rechaza esta configuración. Para obtener más información, consulte [Comandos de prueba personalizados](#custom-test-commands).<br/>
**Opción de CLI:** `--command`<br/>
**Predeterminado:** Vacío<br/>
**Ejemplo:** `bundle exec rspec --profile`, `pnpm jest --runInBand`, `pytest`

`DD_TEST_OPTIMIZATION_RUNNER_VITEST_CONFIG`
: Archivo de configuración de Vitest para la planificación y ejecución. Las rutas relativas se resuelven desde el directorio de trabajo; esta configuración no cambia ese directorio.<br/>
**Opción de CLI:** `--vitest-config`<br/>
**Predeterminado:** Vacío (usar la detección de configuración de Vitest)<br/>
**Ejemplo:** `vitest.ci.config.ts`

`DD_TEST_OPTIMIZATION_RUNNER_MIN_PARALLELISM`
: Cantidad mínima de nodos o trabajadores de CI que `ddtest` considera al planificar. Utilice un número entero positivo que no sea mayor que el máximo.<br/>
**Opción de CLI:** `--min-parallelism`<br/>
**Predeterminado:** Cantidad de CPU físicas<br/>
**Ejemplo:** `1`

`DD_TEST_OPTIMIZATION_RUNNER_MAX_PARALLELISM`
: Cantidad máxima de nodos o trabajadores de CI que `ddtest` considera al planificar. Utilice un número entero positivo dentro de su presupuesto de capacidad.<br/>
**Opción de CLI:** `--max-parallelism`<br/>
**Predeterminado:** Cantidad de CPU físicas<br/>
**Ejemplo:** `8`

`DD_TEST_OPTIMIZATION_RUNNER_CI_JOB_OVERHEAD`
: Sobrecarga modelada no negativa por cada nodo o trabajador de CI adicional. Un valor más alto favorece menos ejecutores.<br/>Consulte [Selección de paralelismo](#parallelism-selection) para obtener más información.<br/>
**Opción de CLI:** `--ci-job-overhead`<br/>
**Predeterminado:** `25s`<br/>
**Ejemplo:** `25s`, `45s`, `1m`, `1500ms`, `0s`

`DD_TEST_OPTIMIZATION_RUNNER_TARGET_TIME`
: Tiempo de ejecución objetivo para la división seleccionada. `ddtest` considera primero las divisiones en o por debajo de este tiempo de ejecución. Si ninguna división puede cumplir con el objetivo dentro del rango de paralelismo configurado, `ddtest` selecciona la división con el tiempo de ejecución esperado más bajo. Consulte [Selección de paralelismo](#parallelism-selection) para obtener más información.<br/>
**Opción de CLI:** `--target-time`<br/>
**Predeterminado:** `0s`<br/>
**Ejemplo:** `10m`, `300s`, `1500ms`, `0s`

`DD_TEST_OPTIMIZATION_RUNNER_CI_NODE`
: Ejecuta solo los archivos asignados al nodo de CI `N`, donde `N` tiene un índice basado en cero.<br/>
**Opción de CLI:** `--ci-node`<br/>
**Predeterminado:** `-1` (modo de nodos de CI deshabilitado)<br/>
**Ejemplo:** `0`

`DD_TEST_OPTIMIZATION_RUNNER_CI_NODE_WORKERS`
: Número de trabajadores que se iniciarán en este nodo de CI. Use un número entero positivo o `ncpu` para usar todas las CPU físicas disponibles.<br/>
**Opción de CLI:** `--ci-node-workers`<br/>
**Predeterminado:** `1`<br/>
**Ejemplo:** `2`, `ncpu`

`DD_TEST_OPTIMIZATION_RUNNER_WORKER_ENV`
: Establece variables de entorno para cada proceso de trabajador. Use `{{nodeIndex}}` and `{{workerIndex}}` placeholders to give each worker a unique value. For more information, see [Worker environment variables](#worker-environment-variables).<br/>
**CLI flag:** `--worker-env`<br/>
**Default:** Empty<br/>
**Example:** `DB_NAME=testdb{{nodeIndex}}_{{workerIndex}};FIXTURE=fixture{{nodeIndex}}`

`DD_TEST_OPTIMIZATION_RUNNER_TESTS_LOCATION`
: Un glob que coincide con los archivos de prueba. El valor predeterminado es `spec/**/*_spec.rb` para RSpec, `test/**/*_test.rb` para Minitest, la configuración de pytest o `**/{test_*,*_test}.py` para pytest, y la configuración nativa para marcos de trabajo de JavaScript. Ponga los globs entre comillas y utilice llaves para combinar raíces.<br/>**Opción de CLI:**`--tests-location`<br/>**Alias:**`KNAPSACK_PRO_TEST_FILE_PATTERN`<br/>**Predeterminado:**Predeterminado del framework<br/>**Ejemplo:**`custom/spec/**/*_spec.rb`, `tests/**/*_test.py`, `packages/**/__tests__/**/*.test.ts`

`DD_TEST_OPTIMIZATION_RUNNER_TESTS_EXCLUDE_PATTERN`
: Patrón glob utilizado para excluir archivos de prueba de la detección.<br/>
**Opción de CLI:** `--tests-exclude-pattern`<br/>
**Alias:** `KNAPSACK_PRO_TEST_FILE_EXCLUDE_PATTERN`<br/>
**Predeterminado:** Vacío<br/>
**Ejemplo:** `spec/system/**/*_spec.rb`

`DD_TEST_OPTIMIZATION_RUNNER_TEST_DISCOVERY_CACHE`
: Ruta a un archivo restaurado de caché de descubrimiento de pruebas. `ddtest` lo importa antes de planificar y actualiza la caché de detección interna después de una detección completa exitosa.<br/>
**Opción de CLI:** `--test-discovery-cache`<br/>
**Predeterminado:** Vacío<br/>
**Ejemplo:** `.ddtest-cache/tests-discovery.json`

`DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE`
: Controla la granularidad de omisión de Test Impact Analysis para Ruby y Python. La omisión a nivel de suite de Ruby requiere `datadog-ci` 1.34.0 o posterior. El modo de suite de Python descubre archivos sin ejecutar la colección de pytest; consulte [modo de suite de pytest](#pytest-suite-mode). Establezca la variable de entorno tanto en los trabajos de planificación como en los de prueba. Los valores no válidos recurren a `test`.<br/>
**Opción de CLI:** `--test-skipping-mode`<br/>
**Predeterminado:** `test`<br/>
**Valores admitidos:** `test`, `suite`

`DD_TEST_OPTIMIZATION_RUNNER_FORCE_FULL_TEST_DISCOVERY`
: Solicita la detección completa de pruebas cuando el marco de trabajo lo admite, incluso en el modo de omisión a nivel de suite o cuando Test Impact Analysis está deshabilitado. Se puede seguir reutilizando una caché de detección válida. Consulte [actualización de la caché de detección](/tests/test_parallelization/best_practices/#cache-test-discovery) para volver a recopilar las pruebas.<br/>
**Opción de CLI:** `--force-full-test-discovery`<br/>
**Predeterminado:** `false`<br/>
**Valores admitidos:** `true`, `false`

`DD_TEST_OPTIMIZATION_RUNNER_STRICT_DISCOVERY`
: Falla la planificación cuando el descubrimiento completo de pruebas genera un error. Si el descubrimiento completo se cancela (por ejemplo, por un tiempo de espera), `ddtest` aún recurre al descubrimiento rápido de archivos de prueba en lugar de fallar.<br/>
**Opción de CLI:** `--strict-discovery`<br/>
**Predeterminado:** `false`<br/>
**Ejemplo:** `true`

`DD_TEST_OPTIMIZATION_RUNNER_RUNTIME_TAGS`
: Cadena JSON que anula las etiquetas de tiempo de ejecución utilizadas para obtener pruebas que se pueden omitir. Use esto cuando `ddtest` se ejecute fuera del entorno de CI utilizado para calcular las pruebas que se pueden omitir.<br/>
**Indicador de CLI:** `--runtime-tags`<br/>
**Alias:** `DD_TEST_OPTIMIZATION_RUNTIME_TAGS`<br/>
**Predeterminado:** Vacío<br/>
**Ejemplo:** `{"os.platform":"linux","os.version":"7.8.9","runtime.name":"ruby","runtime.version":"3.3.0"}`

`DD_TEST_OPTIMIZATION_RUNNER_REPORT_ENABLED`
: Controla si `ddtest` imprime informes legibles por humanos después de la ejecución del comando. Esta configuración solo está disponible como variable de entorno.<br/>
**Indicador de CLI:** Ninguno<br/>
**Predeterminado:** `true`<br/>
**Ejemplo:** `false`

## Selección de paralelismo {#parallelism-selection}

`ddtest plan` estima cuánto tiempo toma cada archivo de prueba ejecutable y compara valores útiles de paralelismo entre `--min-parallelism` y `--max-parallelism`. Ambos límites tienen como valor predeterminado la cantidad de CPU físicas disponibles para el proceso. Establezca ambos explícitamente para permitir que el planificador elija dentro de un presupuesto.

En el modo de nodo CI, este valor es el recuento de nodos CI. En un solo nodo CI, este valor es el recuento de trabajadores.

Las estimaciones de duración provienen de los tiempos p50 del conjunto de pruebas de Datadog cuando están disponibles y, de lo contrario, recurren a los pesos de descubrimiento local. Cada recuento de candidatos se califica como el tiempo esperado del trabajador más lento más el recuento de nodos multiplicado por `--ci-job-overhead`.

Cuando las puntuaciones empatan, `ddtest` prefiere menos nodos o trabajadores de CI, luego un tiempo de reloj de pared esperado más bajo, y luego un menor desequilibrio entre los trabajadores.

`ddtest` utiliza la configuración `--ci-job-overhead` para evitar seleccionar siempre el número máximo de nodos de CI. El valor predeterminado es `25s`. Esta es una estimación de planificación, no una medición de su configuración de CI.

Aumente `--ci-job-overhead` para usar menos nodos de CI. Disminúyalo para preferir un tiempo de reloj de pared más rápido. Utilice valores de duración como `25s`, `1m` o `1500ms`. Establezca `0s` para eliminar la penalización por sobrecarga. Esto no impone la cantidad máxima: las divisiones útiles de archivos y el desempate siguen aplicándose.

Establezca un valor no negativo para `--target-time` para que `ddtest` evalúe primero las divisiones iguales o inferiores a ese objetivo. Utilice valores de duración como `10m`, `300s` o `1500ms`. El valor predeterminado, `0s`, deshabilita el objetivo.

Si ninguna división puede cumplir con el objetivo, `ddtest` registra una advertencia. Selecciona la división con el menor tiempo de reloj de pared esperado, ignorando la sobrecarga del trabajo de CI.

## Comandos de prueba personalizados{#custom-test-commands}

Utilice `--command` para anular el comando base para RSpec, Minitest, pytest, Cucumber.js, Cypress, Jest, Mocha, Playwright o WebdriverIO. La anulación se aplica a la planificación y la ejecución. Vitest utiliza su API de Node.js y rechaza tanto `--command` como `DD_TEST_OPTIMIZATION_RUNNER_COMMAND`. En su lugar, utilice `--vitest-config` y [la configuración de Vitest](/tests/test_parallelization/best_practices/#vitest).

{{< code-block lang="bash" >}}
bin/ddtest run --platform ruby --framework rspec --command "bundle exec rspec --tag smoke"
{{< /code-block >}}

Mantenga opciones como etiquetas, semillas y formateadores. Para personalizar la selección de archivos de prueba, use `DD_TEST_OPTIMIZATION_RUNNER_TESTS_LOCATION` para incluir archivos y `DD_TEST_OPTIMIZATION_RUNNER_TESTS_EXCLUDE_PATTERN` para excluirlos. Ambos aceptan patrones de archivo, como `spec/requests/**/*_spec.rb`.

`ddtest` proporciona los archivos asignados y las opciones de detección. Un comando debe admitir los argumentos del marco de trabajo seleccionado; no se admiten cadenas arbitrarias de comandos de shell ni scripts que ejecuten varios marcos de trabajo.

Se conserva el separador de un wrapper antes del ejecutable del marco de trabajo, por ejemplo, `npx -- jest --runInBand`. El `--` del propio marco de trabajo marca el final de sus opciones: las opciones de detección van antes de él, y la ejecución sustituye la selección posicional que aparece después por los archivos asignados.

Para RSpec, elimine las rutas de archivos y directorios de prueba de su comando personalizado y `.rspec` para que no se ejecuten en varios trabajadores. Use la configuración de incluir/excluir anterior y mantenga otras opciones.

Para Mocha, mantenga las rutas de la suite y la configuración compartida de `--file` y `--require` en su comando personalizado. `ddtest` utiliza las rutas de la suite durante la detección y las reemplaza con los archivos asignados de cada trabajador durante la ejecución.

Para pytest, el valor predeterminado es `python -m pytest <files>`. `--command` reemplaza ese comando base sin agregar `-m pytest`. Mantenga las opciones adicionales de pytest en `PYTEST_ADDOPTS`; `ddtest` conserva su valor y añade `--ddtrace`.

Los trabajadores de prueba funcionan sin interacción. La entrada estándar está cerrada; no se admiten solicitudes de entrada ni depuradores interactivos.

### Selecciones de archivos posicionales {#positional-file-selections}

Para restringir la detección nativa del framework, pase archivos, directorios o patrones de archivos entre comillas a `ddtest plan`:

{{< code-block lang="bash" >}}
bin/ddtest plan tests/unit tests/integration --min-parallelism 1 --max-parallelism 4
bin/ddtest run
{{< /code-block >}}

A diferencia de `--tests-location`, las selecciones posicionales aceptan directorios. `ddtest run` acepta selecciones posicionales solo cuando no existe un plan guardado. Para cambiar una selección guardada, genere un nuevo plan y luego ejecútelo sin argumentos posicionales.

## Detección de prueba de pytest {#pytest-test-discovery}

Para pytest, `ddtest` detecta archivos de prueba usando esta prioridad:

1. `--tests-location` cuando está configurado.
2. Configuración de Pytest desde `pytest.ini`, `pyproject.toml`, `tox.ini` o `setup.cfg`, usando `testpaths` y `python_files`.
3. El patrón integrado `**/{test_*,*_test}.py`.

`ddtest` resuelve los patrones de archivo candidatos en archivos concretos antes de invocar a pytest. Las entradas múltiples de `testpaths` y `python_files` se combinan. Para raíces personalizadas o una configuración alternativa seleccionada con `-c`, establezca un `--tests-location` coincidente, como `'{tests/unit,tests/integration}/**/test_*.py'`. Mantenga las anulaciones de recopilación de pytest en `PYTEST_ADDOPTS` en ambas fases. Un glob candidato no reemplaza la configuración de pytest.

La detección completa de Ruby y Python puede recurrir a la detección de archivos cuando el rastreador está ausente o la recopilación falla. `--strict-discovery` hace que los fallos de detección completa sean fatales; la detección completa cancelada aún recurre a la detección de archivos. Use `--force-full-test-discovery` cuando necesite una detección completa incluso en un modo que normalmente utiliza archivos.

### Modo de suite de Pytest {#pytest-suite-mode}

Establezca el modo de omisión en `suite` tanto en los trabajos de planificación como en los de prueba para detectar archivos de prueba sin importar módulos de prueba o archivos `conftest.py`:

{{< code-block lang="bash" >}}
export DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite
bin/ddtest plan --platform python --framework pytest --min-parallelism 1 --max-parallelism 10
bin/ddtest run --platform python --framework pytest
{{< /code-block >}}

Alternativamente, pase `--test-skipping-mode suite` a ambos comandos. El valor predeterminado es `test`. Para volver a la omisión a nivel de prueba, seleccione `test` y vuelva a generar el plan.

El modo de suite reduce la sobrecarga de planificación al omitir la recopilación de pytest. Cambia la omisión de pruebas individuales por la omisión de toda la suite, y los conteos de pruebas individuales no están disponibles durante la planificación. `ddtest` mantiene los archivos ejecutables cuando sus suites son nuevas o carecen de metadatos de archivos fuente coincidentes de Test Optimization. Aplica la omisión de Test Impact Analysis en el plan, por lo que la biblioteca de Datadog no vuelve a omitir los archivos retenidos durante la ejecución. Los informes de prueba y la recopilación de cobertura permanecen habilitados.

La detección de archivos utiliza los patrones de archivo y filtros configurados para `.py` archivos. Excluye archivos bajo `.venv`, `venv`, `.tox`, `__pycache__`, `node_modules`, `site-packages` y `.git`, incluso cuando se seleccionan explícitamente.

Los selectores y códigos de salida de Pytest se comportan de la siguiente manera:

- La planificación normal basada solo en archivos no aplica selectores como `-k` y `-m`. Pytest los aplica durante la ejecución.
- Cuando se ejecuta la recopilación de pytest durante la planificación, también se aplican estos selectores.
- La detección en caché puede reutilizar una selección anterior. Después de cambiar los selectores, [inclúyalos en las claves de caché y actualice la caché](/tests/test_parallelization/best_practices/#cache-test-discovery).
- Un trabajador sin pruebas coincidentes tiene éxito en el modo de suite, por lo que una ejecución completamente deseleccionada puede tener éxito. Las fallas de las pruebas y los errores de recopilación de los trabajadores siguen provocando que falle la ejecución.
- El modo de prueba preserva las fallas de código de salida 5 de pytest de los trabajadores, pero un plan vacío puede tener éxito sin iniciar pytest.

Los archivos que contienen el marcador literal `datadog_itr_unskippable` siguen siendo ejecutables, al igual que los archivos debajo de un `conftest.py` que lo contenga. Esta verificación de texto conservadora también reconoce comentarios. Para marcadores construidos o importados dinámicamente, agregue un comentario que contenga `datadog_itr_unskippable` al archivo afectado o al `conftest.py` ancestro. Dichos comentarios protegen la planificación `ddtest`; utilice marcadores reales de pytest que no se puedan omitir al ejecutar pytest directamente con Test Impact Analysis.

Utilice el modo de prueba para recolectores personalizados que agrupan múltiples suites en un solo archivo. El modo de suite no lee ni actualiza la caché de detección completa. `--force-full-test-discovery` restaura la recopilación y las actualizaciones de la caché sin cambiar las reglas de omisión a nivel de suite. `--strict-discovery` por sí solo no habilita la recopilación.

## Detección e instrumentación de prueba de JavaScript {#javascript-test-discovery-and-instrumentation}

La detección de JavaScript utiliza la configuración nativa de cada framework. Cuando el framework admite Test Impact Analysis, la omisión opera a nivel de suite. WebdriverIO admite el balanceo sin la omisión de Test Impact Analysis.

| Framework | Comportamiento de detección | Comportamiento de ejecución |
| --------- | ------------------ | ------------------ |
| Cucumber.js | Realiza una ejecución simulada en serie y utiliza Cucumber Messages para identificar los archivos de características seleccionados por rutas, perfiles, etiquetas y filtros de nombre. | Reemplaza las rutas posicionales y los archivos de reejecución con los archivos de características asignados al trabajador. |
| Cypress | Resuelve el proyecto y la configuración efectivos de Cypress, incluido el tipo de prueba y el patrón de especificación. | Reemplaza `--spec` con los archivos de especificaciones asignados al trabajador. |
| Jest | Ejecuta Jest con `--listTests`. | Añade `--runTestsByPath` y los archivos asignados al trabajador. |
| Mocha | Carga la configuración efectiva de Mocha y resuelve sus entradas `spec`. | Reemplaza las entradas `spec` configuradas con los archivos asignados al trabajador. |
| Playwright | Ejecuta `playwright test --list` con un reporter `ddtest`, conserva las opciones de selección y los filtros posicionales, y elimina los archivos duplicados incluidos en varios proyectos. | Reemplaza los filtros posicionales con filtros de archivo exactos para los archivos asignados al trabajador y elimina `--shard` y las opciones de interfaz de usuario interactiva. |
| Vitest | Carga la configuración de Vitest/Vite a través de la API `vitest/node` instalada. | Ejecuta solo las especificaciones de proyecto/pool cuyas rutas de archivo canónicas coincidan con la asignación. Un archivo puede ejecutarse en varios proyectos seleccionados. |
| WebdriverIO | Carga la configuración efectiva de WebdriverIO y resuelve los archivos de especificación para las capacidades seleccionadas. Se rechazan las especificaciones agrupadas. | Ejecuta los archivos asignados, conserva la selección de cada capacidad y deshabilita la fragmentación nativa. |

Excepto para Vitest y WebdriverIO, `ddtest` utiliza el ejecutable local del framework en `node_modules/.bin` cuando está disponible y, en caso contrario, recurre a un administrador de paquetes. WebdriverIO utiliza de forma predeterminada el ejecutable `node_modules/.bin/wdio` local del proyecto. Los comandos personalizados deben invocar el framework directamente, opcionalmente a través de un administrador de paquetes. `--tests-location` y `--tests-exclude-pattern` restringen aún más los archivos descubiertos.

Vitest requiere un paquete instalado en el proyecto. Utilice el mismo `--vitest-config` en ambas fases. Los errores de configuración o detección provocan un fallo en lugar de recurrir a un análisis más amplio del sistema de archivos. Elimine la fragmentación nativa cuando `ddtest` sea responsable de la división.

Para la ejecución, `ddtest` selecciona un rastreador de Datadog en este orden:

1. Una instrucción require de Datadog CI existente en `NODE_OPTIONS`.
2. La ruta absoluta de precarga en `DD_TRACE_PACKAGE`, si la establece una acción de instrumentación o su entorno.
3. Resoluble por el proyecto `dd-trace/ci/init`.

Una precarga explícita no válida impide la ejecución. Un rastreador instalado mediante una acción no necesita además una dependencia del proyecto ni `NODE_PATH`. Las opciones de Node.js y los cargadores de proyectos existentes permanecen en su lugar.

Vitest y WebdriverIO también necesitan una importación de registro de Datadog. `ddtest` conserva una importación existente, luego verifica `DD_TRACE_ESM_IMPORT`, el `register.js` adyacente del rastreador externo y el `dd-trace/register.js` local del proyecto. La detección elimina las precargas de Datadog para evitar que el listado de archivos se registre como una ejecución de pruebas.

## Variables de entorno del trabajador {#worker-environment-variables}

Utilice `--worker-env` para establecer variables de entorno para cada trabajador. El valor admite los marcadores de posición `{{nodeIndex}}` and `{{workerIndex}}` marcadores de posición.

`{{nodeIndex}}`
: El índice del nodo de CI de `--ci-node` or `DD_TEST_OPTIMIZATION_RUNNER_CI_NODE`. In single-node runs, the value is `0`.

`{{workerIndex}}`
: El índice del proceso de trabajo dentro del nodo de CI actual, comenzando en `0`.

El formato es `ENV=value`. Separe los valores múltiples con `;`.

Por ejemplo, asigne a cada trabajador su propia base de datos de pruebas:

{{< code-block lang="bash" >}}
bin/ddtest run \
  --platform ruby \
  --framework rspec \
  --worker-env "DB_NAME=testdb{{nodeIndex}}_{{workerIndex}}"
{{< /code-block >}}

`ddtest` establece automáticamente `DD_TEST_SESSION_NAME` para cada trabajador en `<DD_SERVICE>-node-<nodeIndex>-worker-<workerIndex>` cuando la variable no está establecida. Si establece `DD_TEST_SESSION_NAME`, `ddtest` lo conserva y expande los mismos marcadores de posición antes de iniciar cada trabajador.

## Estabilizar etiquetas de tiempo de ejecución {#stabilize-runtime-tags}

Las pruebas omitibles del Análisis de Impacto de Pruebas están limitadas por etiquetas de tiempo de ejecución como SO, arquitectura y versión de Ruby. Si `ddtest` informa a menudo que se omiten 0 pruebas, verifique si las etiquetas de tiempo de ejecución varían entre los ejecutores de CI. Por ejemplo, los ejecutores de AWS pueden informar diferentes valores de `os.version` entre trabajos.

Utilice valores que describan el entorno de ejecución de pruebas. Establezca las mismas anulaciones en la planificación y en los procesos de trabajo, sin fusionar entornos de ejecución distintos. Por ejemplo:

{{< code-block lang="bash" >}}
export DD_TEST_OPTIMIZATION_RUNTIME_TAGS='{"os.architecture":"x86_64","os.platform":"linux","os.version":"6.8.0-aws","runtime.name":"ruby","runtime.version":"3.3.0"}'
bin/ddtest run
{{< /code-block >}}

Un conjunto completo de `os.platform`, `os.architecture`, `os.version`, `runtime.name` y `runtime.version` omite la sonda de tiempo de ejecución durante la planificación. Las anulaciones parciales se fusionan con los valores detectados.

`ddtest` también acepta la variable de entorno `DD_TEST_OPTIMIZATION_RUNNER_RUNTIME_TAGS` específica del ejecutor y la bandera de CLI `--runtime-tags`.

### Utilice etiquetas de tiempo de ejecución de CI localmente {#use-ci-runtime-tags-locally}

Para reutilizar las decisiones de Test Impact Analysis de CI en su máquina local, proporcione las etiquetas de tiempo de ejecución del entorno de CI previsto. Por ejemplo, una CI de Linux y una máquina de desarrollo macOS tienen etiquetas de tiempo de ejecución diferentes, por lo que no comparten automáticamente las pruebas omitibles.

1. Abra una ejecución de prueba de CI en [Test Optimization Explorer](https://app.datadoghq.com/ci/test-runs). En el panel de detalles de la prueba, busque las secciones `os` y `runtime`.
2. Copie `os.architecture`, `os.platform`, `os.version`, `runtime.name` y `runtime.version` exactamente como los reportó esa ejecución de CI.
3. Confirme sus cambios locales antes de ejecutar `ddtest`. Test Impact Analysis utiliza los cambios confirmados para determinar qué pruebas se pueden omitir.
4. Pase las etiquetas copiadas como un objeto JSON a `--runtime-tags`, o configure `DD_TEST_OPTIMIZATION_RUNNER_RUNTIME_TAGS`.

Por ejemplo, cuando el entorno de CI reporta estos valores:

{{< code-block lang="bash" >}}
bin/ddtest run --runtime-tags '{"os.architecture":"x86_64","os.platform":"linux","os.version":"6.8.0-aws","runtime.name":"ruby","runtime.version":"3.3.0"}'
{{< /code-block >}}

Para Python, `runtime.name` es el nombre de la implementación, como `CPython`, y `runtime.version` es la versión del intérprete. Para JavaScript, use `node` para `runtime.name` y conserve `v` al principio de la versión de Node.js, como `v22.16.0`.

## Artefactos del plan {#plan-artifacts}

`ddtest plan` escribe un directorio `.testoptimization/` en el directorio de trabajo actual. Copie el directorio completo, incluidos los archivos ocultos, a cada trabajo que ejecute `ddtest run` o consuma sus listas de archivos. Genere un plan nuevo para cada flujo de trabajo, suite y entorno de ejecución; no reutilice un plan de una caché de dependencias. Las rutas son relativas al directorio donde se ejecutó la planificación.

La mayoría de las integraciones deben tratar `.testoptimization/` como un artefacto generado. Los archivos estables para consumidores externos son:

| Archivo | Descripción |
| ---- | ----------- |
| `.testoptimization/manifest.txt` | Versión del diseño del plan. |
| `.testoptimization/runner/test-files.txt` | Lista delimitada por nuevas líneas de archivos de prueba a ejecutar. Cada archivo contiene al menos una prueba no omitida. |
| `.testoptimization/runner/parallel-runners.txt` | Recuento de nodos de CI o recuento de trabajadores seleccionados. Este valor es al menos 1, incluso cuando el plan no tiene pruebas que ejecutar. Use `has_tests` para omitir trabajos de prueba. |
| `.testoptimization/runner/skippable-percentage.txt` | Porcentaje de tiempo de prueba omitido por Test Impact Analysis. |
| `.testoptimization/runner/tests-split/runner-N` | Lista de archivos delimitada por saltos de línea asignada al índice `N`. |
| `.testoptimization/github/config` | Salida de la matriz de GitHub Actions, escrita cuando `ddtest` detecta GitHub Actions. |
| `.testoptimization/circleci/parameters.json` | Parámetros de continuación de CircleCI (`parallelism` y un booleano `has_tests`), escritos cuando `ddtest` detecta CircleCI. |

En GitHub Actions, `ddtest plan` escribe `matrix` y `has_tests` en `$GITHUB_OUTPUT`. El archivo `.testoptimization/github/config` contiene solo la salida `matrix`. `has_tests` es `true` cuando el plan contiene al menos un archivo de prueba para ejecutar, y `false` en caso contrario. Para omitir trabajos de prueba cuando no hay nada que ejecutar, consulte los [ejemplos de configuración de CI][1].

La caché HTTP en `.testoptimization/cache/http/` suministra datos de Test Optimization a los SDK de Datadog. Manténgala con el plan. Los archivos en `runner/cache/` y `tests-discovery/` son internos de `ddtest`; utilice las listas de archivos compatibles para integraciones personalizadas.

## Use un plan con otro ejecutor de pruebas {#use-a-plan-with-another-test-runner}

Utilice un plan `ddtest` cuando otro ejecutor procese los archivos seleccionados. Mantenga activa la instrumentación de Test Optimization. Elija un responsable de la partición. Entregue a ese ejecutor la lista completa de elementos ejecutables y deje que la divida, o consuma cada asignación `runner-N` sin dividir toda la suite de nuevo.

Consulte [Artefactos del plan](#plan-artifacts) para los archivos `test-files.txt` y los archivos `tests-split/runner-N` por ejecutor que otro ejecutor puede consumir.

Por ejemplo, use `.testoptimization/runner/test-files.txt` con Knapsack Pro:

{{< code-block lang="bash" >}}
KNAPSACK_PRO_TEST_FILE_LIST_SOURCE_FILE=.testoptimization/runner/test-files.txt bundle exec rake knapsack_pro:queue:rspec
{{< /code-block >}}

Para pytest, habilite el complemento `ddtrace` con `PYTEST_ADDOPTS` y pase la lista de archivos a `python -m pytest`:

{{< code-block lang="bash" >}}
export PYTEST_ADDOPTS="${PYTEST_ADDOPTS:+$PYTEST_ADDOPTS }--ddtrace"
if [ -s .testoptimization/runner/test-files.txt ]; then
  xargs python -m pytest < .testoptimization/runner/test-files.txt
fi
{{< /code-block >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/test_parallelization/setup/#ci-examples