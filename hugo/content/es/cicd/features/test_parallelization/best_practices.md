---
aliases:
- /es/tests/test_parallelization/best_practices/
description: Optimice la planificación de Test Parallelization y la detección de pruebas
  para los conjuntos de pruebas de Ruby, Rails, Python y JavaScript.
further_reading:
- link: /tests/test_parallelization/setup/
  tag: Documentación
  text: Configure la paralelización de prueba
- link: /tests/test_parallelization/configuration/
  tag: Documentación
  text: Configure la paralelización de prueba
- link: /tests/test_parallelization/troubleshooting/
  tag: Documentación
  text: Solución de problemas de paralelización de prueba
title: Prácticas recomendadas para la paralelización de prueba
---
Use estas opciones después de [configurar su primera ejecución de CI](/tests/test_parallelization/setup/). Mantenga la configuración del marco de trabajo consistente entre la planificación y la ejecución.

## Elija un presupuesto de paralelismo {#choose-a-parallelism-budget}

Establezca `--min-parallelism` y `--max-parallelism` en `ddtest plan`, o en `ddtest run` cuando este planifique automáticamente. En el modo de nodo de CI, estos valores cuentan los nodos. En un nodo, cuentan los procesos de trabajo.

Comience dentro de sus límites de CPU, memoria, concurrencia y costo. El máximo de 10 nodos de los ejemplos de configuración es un presupuesto de ejemplo, no un valor predeterminado de la CLI. Ambos límites de la CLI se establecen de forma predeterminada en el número de CPU físicas disponibles.

Después de ejecuciones de CI representativas, compare la duración y el costo. Reduzca el máximo si los trabajos pasan más tiempo iniciando o compitiendo por recursos que ejecutando pruebas. Auméntelo solo cuando el conjunto y la capacidad disponible puedan beneficiarse.

- `--ci-job-overhead` se establece de forma predeterminada en `25s`. Auméntelo para favorecer menos ejecutores; redúzcalo para favorecer un tiempo de ejecución esperado más corto. `0s` elimina la penalización por sobrecarga pero no fuerza el conteo máximo.
- `--target-time` establece una duración objetivo, como `10m`. Si ninguna división dentro de los límites cumple el objetivo, el planificador emite una advertencia y elige la división con el menor tiempo estimado, sin la penalización por sobrecarga.
- `--ci-node-workers` controla los procesos dentro de cada nodo distribuido y utiliza `1` de forma predeterminada. Auméntelo solo después de verificar el aislamiento de recursos.

Consulte [Selección de paralelismo](/tests/test_parallelization/configuration/#parallelism-selection) para conocer las reglas de puntuación.

## Aísle a los trabajadores {#isolate-workers}

Proporcione a los trabajadores concurrentes bases de datos, puertos, directorios temporales y rutas de informes separados cuando el marco de trabajo de pruebas aún no los aísle. Utilice índices tanto de nodo como de trabajador cuando varios trabajadores compartan un nodo:

{{< code-block lang="bash" >}}
bin/ddtest run --ci-node "$CI_NODE_INDEX" --ci-node-workers 2 \
  --worker-env 'DB_NAME=testdb{{nodeIndex}}_{{workerIndex}}'
{{< /code-block >}}

`ddtest` no crea bases de datos, así que cree los recursos correspondientes antes de que se ejecuten las pruebas. Adapte el nombre de la variable a lo que lee su aplicación. Mantenga los servicios, los datos de prueba, las comprobaciones de disponibilidad de la aplicación y la instalación del navegador en cada trabajo de ejecución. Los procesos de Cypress que comparten una máquina no deben competir por la misma pantalla Xvfb.

Utilice rutas de salida de informes únicas o nombres de carga separados para evitar sobrescribir los resultados de otro trabajador. Consulte [Variables de entorno del trabajador](/tests/test_parallelization/configuration/#worker-environment-variables) para obtener nombres de sesión y plantillas.

## Mantenga las suites y los entornos separados {#keep-suites-and-environments-separate}

Genere un plan para cada combinación de suite y sistema operativo/entorno de ejecución. Planifique y ejecute desde el mismo directorio, con dependencias, configuración, `DD_SERVICE` y ajustes de Test Optimization coincidentes.

En un monorepo, ejecute desde el directorio del paquete y transfiera el directorio `.testoptimization/` completo de ese paquete. Utilice nombres de artefactos distintos o claves de transporte específicas de la canalización para suites independientes. No añada un segundo particionador sobre las asignaciones de `ddtest`.

## Optimice el paso de planificación {#optimize-the-planning-step}

Test Parallelization añade un paso de planificación que detecta las pruebas antes de la ejecución. Mantenga este paso ligero para que el tiempo ahorrado por la ejecución paralela no se vea compensado por la sobrecarga de planificación.

### Preinstale las dependencias del sistema con Docker {#preinstall-system-dependencies-with-docker}

Si sus pruebas necesitan paquetes del sistema operativo, inclúyalos en una imagen base de CI en lugar de instalarlos durante cada ejecución de CI.

{{< code-block lang="dockerfile" filename="ci/Dockerfile.test" >}}
FROM ruby:3.3
RUN apt-get update && DEBIAN_FRONTEND=noninteractive \
    apt-get install -y --no-install-recommends imagemagick libpq-dev \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
{{< /code-block >}}

### Almacene en caché las dependencias del proyecto {#cache-project-dependencies}

Restaure las dependencias reutilizables **tanto en los trabajos de planificación como en los de ejecución**. Reutilice el almacenamiento en caché de la acción o del orb existente e instale las dependencias cuando no se encuentren en la caché. Mantenga las claves compatibles con el tiempo de ejecución y los archivos de dependencia reales del proyecto.

Mantenga separados tres tipos de datos:

| Datos | Tiempo de vida | Cómo usarlos |
| --- | --- | --- |
| Dependencias | Reutilizables en ejecuciones compatibles | Restáurelas antes del paso de instalación existente. |
| Caché de descubrimiento | Reutilizable tras la validación | Importe el archivo de descubrimiento antes de generar un nuevo plan. |
| Plan de ejecución | Un flujo de trabajo, suite y entorno | Transfiera el directorio `.testoptimization/` completo a sus trabajos de prueba. Nunca restaure un plan antiguo durante la planificación. |

Para GitHub Actions, el almacenamiento en caché de Bundler también instala gemas:

{{< code-block lang="yaml" >}}
- uses: ruby/setup-ruby@v1
  with:
    ruby-version: "3.3"
    bundler-cache: true
{{< /code-block >}}

Para proyectos de Python, use `actions/setup-python` con almacenamiento en caché de pip:

{{< code-block lang="yaml" >}}
- uses: actions/setup-python@v5
  with:
    python-version: "3.12"
    cache: pip
    cache-dependency-path: requirements.txt
- run: python -m pip install -r requirements.txt
{{< /code-block >}}

Para proyectos de JavaScript, use `actions/setup-node` con almacenamiento en caché de npm:

{{< code-block lang="yaml" >}}
- uses: actions/setup-node@v4
  with:
    node-version: "22"
    cache: npm
    cache-dependency-path: package-lock.json
- run: npm ci
{{< /code-block >}}

Utilice las versiones de tiempo de ejecución, el administrador de paquetes y los archivos de bloqueo del proyecto. Las cachés de pip y npm contienen descargas; no reemplazan la instalación. En CircleCI, reutilice el almacenamiento en caché de language-orb, como `ruby/install-deps`, o almacene en caché el directorio de descarga del administrador de paquetes antes del paso de instalación existente.

### Omita la configuración de la base de datos durante la detección {#skip-database-setup-during-discovery}

La detección no ejecuta los cuerpos de las pruebas, pero puede cargar la configuración, los módulos de prueba o el código de soporte. Mantenga la configuración requerida para la recolección. Omita la configuración de la base de datos, las migraciones, los datos iniciales o los datos de prueba solo después de verificar que la detección aún selecciona el conjunto esperado.

Durante la detección, `DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED` se establece en `1`. Utilice esta variable para omitir código de configuración costoso durante la planificación.

Por ejemplo, en Rails:

{{< code-block lang="ruby" >}}
# in seeds.rb
return if ENV["DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED"].present?
# your seeds here

# in rails_helper.rb
ActiveRecord::Migration.maintain_test_schema! unless ENV["DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED"].present?

RSpec.configure do |config|
  unless ENV["DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED"].present?
    config.use_transactional_fixtures = true
  else
    config.use_transactional_fixtures = false
    config.use_active_record = false
  end
end
{{< /code-block >}}

Después de estos cambios, la detección de pruebas puede ejecutarse más rápido y evitar fallas cuando la base de datos no está disponible durante la planificación.

### Almacene en caché la detección de pruebas {#cache-test-discovery}

Si la detección completa de pruebas tarda demasiado, almacene en caché el archivo de detección `ddtest` entre ejecuciones de CI. Restaure su caché de CI antes de la planificación y pase el archivo restaurado a `ddtest`:

{{< code-block lang="bash" >}}
DD_TEST_OPTIMIZATION_RUNNER_TEST_DISCOVERY_CACHE=.ddtest-cache/tests-discovery.json bin/ddtest plan
{{< /code-block >}}

Después de la planificación, guarde el archivo de detección interno de nuevo en su caché de CI:

{{< code-block lang="bash" >}}
if [ -f .testoptimization/tests-discovery/tests.json ]; then
  mkdir -p .ddtest-cache
  cp .testoptimization/tests-discovery/tests.json .ddtest-cache/tests-discovery.json
fi
{{< /code-block >}}

`ddtest` rechaza cachés faltantes o corruptos, configuraciones de plataforma o marco de trabajo que no coinciden, configuraciones de inclusión o exclusión que no coinciden, confirmaciones de la fuente no disponibles y cambios bajo la raíz de prueba efectiva. En monorepos, la invalidación se limita al directorio del proyecto. Actualice la caché después de una detección completa exitosa.

Incluya dependencias, configuración y selectores que afecten la colección, como `PYTEST_ADDOPTS` o etiquetas de RSpec, en su clave de caché de CI. Estas configuraciones pueden cambiar las pruebas seleccionadas sin cambiar los archivos de prueba. Este caché es una entrada para un **nuevo plan**, no un reemplazo para la planificación.

Use `--force-full-test-discovery` para solicitar la detección completa incluso cuando Test Impact Analysis o la omisión de pruebas estén deshabilitados, como en una rama predeterminada. Un caché de detección válido aún puede reutilizarse con este indicador. Sin este indicador, el modo de suite no lee ni actualiza el caché de detección completa.

Para recopilar pruebas nuevamente, elimine el caché interno y deshabilite la importación de un caché restaurado para esa ejecución. Omita el paso de restauración del caché de CI y omita `--test-discovery-cache`:

{{< code-block lang="bash" >}}
rm -f .testoptimization/tests-discovery/tests.json
DD_TEST_OPTIMIZATION_RUNNER_TEST_DISCOVERY_CACHE= bin/ddtest plan --force-full-test-discovery
{{< /code-block >}}

Después de una recopilación exitosa, guarde el nuevo archivo de detección usando el comando de copia anterior.

### Use la omisión a nivel de suite para Ruby y Python {#use-suite-level-skipping-for-ruby}

Si la detección de pruebas de Ruby o Python sigue siendo un cuello de botella, configure Test Impact Analysis para usar la omisión a nivel de suite. Este modo permite que `ddtest plan` descubra archivos en lugar de pruebas individuales. Para pytest, evita la recopilación y las importaciones de módulos de prueba y `conftest.py`. Sacrifica la precisión de la omisión a nivel de prueba a cambio de una menor sobrecarga de planificación, porque Test Impact Analysis omite o ejecuta una suite completa.

La omisión a nivel de suite de Ruby requiere `datadog-ci >= 1.34.0`. Configure `DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite` tanto para la planificación como para la ejecución de pruebas:

{{< code-block lang="bash" >}}
DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite bin/ddtest plan
DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite bin/ddtest run
{{< /code-block >}}

En flujos de trabajo de CI que planifican y ejecutan pruebas en trabajos separados, configure la variable en ambos trabajos. Para pruebas de Ruby ejecutadas con otro comando, configure la misma variable de entorno para ese comando. Para Python, `ddtest run` configura la biblioteca de Datadog para que coincida con el modo seleccionado. Consulte [modo de suite de pytest](/tests/test_parallelization/configuration/#pytest-suite-mode) para la selección, el almacenamiento en caché y los marcadores que no se pueden omitir.

## Configure pytest {#configure-pytest}

`ddtest` ejecuta pytest como `python -m pytest` de forma predeterminada y añade los archivos de prueba seleccionados. Establezca `--command` para anular el comando base. Por ejemplo, `--command pytest` ejecuta el script de consola `pytest` en lugar de `python -m pytest`. `ddtest` ejecuta `<command> <files>` y no añade `-m pytest`. Anexa `--ddtrace` a `PYTEST_ADDOPTS`, conservando cualquier valor existente, de modo que el complemento de pytest `ddtrace` se cargue sin cambiar su configuración de pytest. Para pasar flags adicionales de pytest sin cambiar el comando base, use `PYTEST_ADDOPTS`.

Para la detección de pruebas, `ddtest` lee `testpaths` y `python_files` de `pytest.ini`, `pyproject.toml`, `tox.ini` o `setup.cfg`. Si ninguna configuración de pytest define esos ajustes, `ddtest` utiliza `**/{test_*,*_test}.py`.

Durante la detección completa, `DD_TEST_OPTIMIZATION_DISCOVERY_ENABLED` se establece en `1`. Utilice esta variable para omitir código de configuración costoso durante la planificación, similar a [omitir la configuración de la base de datos durante la detección](#skip-database-setup-during-discovery). El modo de suite evita la recopilación de pytest por completo a menos que `--force-full-test-discovery` esté configurado.

## Configure los marcos de trabajo de JavaScript {#configure-javascript-frameworks}

Excepto para Vitest, utilice un comando de marco de trabajo directo cuando necesite un administrador de paquetes, un perfil, un proyecto o una anulación de configuración. Conserve las opciones existentes y los límites de la suite. Consulte [Comandos de prueba personalizados](/tests/test_parallelization/configuration/#custom-test-commands) para ver los separadores y las anulaciones admitidas.

Mantenga la [instrumentación de Test Optimization][1] existente. `ddtest` conserva los cargadores de proyectos y selecciona la precarga de Datadog del entorno o del proyecto. Un rastreador instalado mediante una acción no necesita una dependencia de proyecto duplicada. Vitest utiliza su API de Node.js y tiene instrucciones de configuración independientes a continuación.

### Cucumber.js {#cucumberjs}

Utilice un comando que invoque a `cucumber-js` directamente al seleccionar perfiles o pasar filtros de Cucumber:

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework cucumber --command "pnpm exec cucumber-js --profile ci --tags=@smoke"
{{< /code-block >}}

Durante la planificación, `ddtest` realiza una simulación en serie y utiliza Cucumber Messages para descubrir archivos de características. Incluye solo los archivos que contienen escenarios seleccionados por las rutas efectivas, el perfil, las etiquetas y los filtros de nombre. Cucumber carga el código de soporte, pero no ejecuta los cuerpos de los pasos o los ganchos. Durante la ejecución, `ddtest` reemplaza las rutas de características posicionales y los archivos de reejecución en `--command` con los archivos asignados a cada trabajador, mientras conserva las opciones de Cucumber. Prefiera filtros de etiqueta o nombre sobre selectores de línea de escenario porque `ddtest` planifica con granularidad de archivo de característica.

### Cypress {#cypress}

Use un comando que invoque a Cypress directamente al seleccionar pruebas de componentes, una raíz de proyecto alternativa o un archivo de configuración personalizado:

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework cypress --command "pnpm exec cypress run --project apps/web --component"
{{< /code-block >}}

`ddtest` le pide a Cypress que resuelva su configuración efectiva durante la planificación y reemplaza cualquier valor `--spec` a nivel de comando con los archivos asignados a cada trabajador durante la ejecución. Cypress llama a la función `setupNodeEvents` del proyecto mientras resuelve la configuración, por lo que los efectos secundarios en esa función también ocurren durante la planificación. Cypress requiere [instrumentación manual de Test Optimization][1].

### Jest {#jest}

`ddtest` ejecuta Jest a través del ejecutable local `node_modules/.bin/jest` cuando existe, o a través de `npx jest` de lo contrario. Use `--command` cuando su proyecto ejecute Jest a través de un administrador de paquetes o un programa envoltorio:

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework jest --command "pnpm jest --runInBand"
{{< /code-block >}}

`ddtest` descubre y divide archivos y suites de prueba, no pruebas individuales de Jest.

### Mocha {#mocha}

Use un comando que invoque a Mocha directamente al pasar opciones del marco de trabajo:

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework mocha --command "pnpm exec mocha --parallel"
{{< /code-block >}}

`ddtest` lee la configuración efectiva de Mocha sin cargar módulos de prueba durante la detección. Durante la ejecución, reemplaza las entradas `spec` configuradas con los archivos asignados a cada trabajador y conserva la configuración `--file` compartida.

### Playwright {#playwright}

Use un comando que invoque a `playwright test` directamente al seleccionar una configuración, proyectos u otras opciones de Playwright:

{{< code-block lang="bash" >}}
bin/ddtest run --platform javascript --framework playwright --command "pnpm exec playwright test --config apps/web/playwright.config.ts --project chromium"
{{< /code-block >}}

No incluya la opción `--shard` de Playwright. `ddtest` le pide a Playwright que enumere las pruebas con su configuración efectiva, elimina los duplicados de los archivos compartidos por múltiples proyectos y le pasa a cada trabajador solo sus archivos asignados. La configuración, el proyecto, el grep y los filtros posicionales se conservan durante la detección. Playwright carga los módulos de prueba y su código de nivel superior mientras enumera las pruebas, pero no ejecuta los cuerpos de las pruebas. Durante la ejecución, `ddtest` conserva las opciones de configuración, proyecto, grep, reporter, reintento y trabajador, reemplaza los filtros posicionales y elimina las opciones de interfaz de usuario interactiva porque los trabajadores se ejecutan de forma no interactiva. Playwright sigue siendo responsable de ejecutar los proyectos de dependencia y limpieza asociados con los proyectos seleccionados.

### Vitest {#vitest}

Siga los [requisitos de compatibilidad de Test Parallelization](/tests/test_parallelization/#compatibility) y los [requisitos de JavaScript Test Optimization](/tests/setup/javascript/#compatibility). Ejecute desde el directorio del proyecto con Vitest y cualquier paquete de cobertura o entorno instalado.

`ddtest` llama a la API de Node.js directamente. Elimine `--command` y `DD_TEST_OPTIMIZATION_RUNNER_COMMAND`. Mueva las opciones del comando existente a la configuración de Vitest seleccionada:

| Opción de CLI existente | Configuración de Vitest en `test` |
| --- | --- |
| `--project unit` | `project: ['unit']` |
| `--testNamePattern smoke` | `testNamePattern: 'smoke'` |
| `--reporter junit` | `reporters: ['junit']` |
| `--outputFile reports/tests.xml` | `outputFile: 'reports/tests.xml'` |
| `--coverage` | `coverage.enabled: true` |
| `--passWithNoTests` | `passWithNoTests: true` |

Conserve las reglas de inclusión y exclusión, configuración, limpieza, política de instantáneas, proveedor de cobertura y umbrales existentes. Por ejemplo, si una configuración de objeto existente necesita anulaciones de proyecto, informes y cobertura, extiéndala en `vitest.ci.config.ts`:

{{< code-block lang="typescript" filename="vitest.ci.config.ts" >}}
import base from './vitest.config'

export default {
  ...base,
  test: {
    ...base.test,
    project: ['unit'],
    reporters: ['junit'],
    outputFile: 'reports/tests.xml',
    coverage: {
      ...base.test?.coverage,
      enabled: true,
    },
  },
}
{{< /code-block >}}

Para configuraciones de función o asincrónicas, aplique las anulaciones al objeto resuelto en lugar de expandir la función. Incluya solo las anulaciones necesarias para su comando original.

Seleccione la misma configuración en ambas fases:

{{< code-block lang="bash" >}}
export DD_TEST_OPTIMIZATION_RUNNER_PLATFORM=javascript
export DD_TEST_OPTIMIZATION_RUNNER_FRAMEWORK=vitest
export DD_TEST_OPTIMIZATION_RUNNER_VITEST_CONFIG=vitest.ci.config.ts
bin/ddtest plan --min-parallelism 1 --max-parallelism 10
# On each CI node, after transferring the plan:
bin/ddtest run --ci-node "$CI_NODE_INDEX"
{{< /code-block >}}

Ejecute los comandos de preparación y del ciclo de vida de npm antes de `ddtest`; el adaptador no invoca scripts de paquete. Mantenga las variables de entorno y los cargadores de Node.js en el entorno de ejecución. Regenere el plan después de cambiar la configuración o la selección.

`ddtest` ejecuta solo las especificaciones del proyecto y del pool para las rutas de archivo canónicas asignadas. Un archivo seleccionado por varios proyectos puede ejecutarse en cada proyecto. Elimine el `test.shard` nativo para evitar dividir una asignación de nuevo. Utilice Vitest directamente para watch mode, la interfaz de usuario, las pruebas comparativas, las actualizaciones de instantáneas y la fusión de informes.

## Configure Minitest en proyectos sin Rails {#configure-minitest-in-non-rails-projects}

Para proyectos de Minitest que no son de Rails, `ddtest` utiliza `bundle exec rake test` y pasa los archivos seleccionados en la variable de entorno `TEST_FILES`. Actualice el `Rake::TestTask` existente para leer `TEST_FILES` después de configurar su lista de archivos normal:

{{< code-block lang="ruby" >}}
Rake::TestTask.new(:test) do |test|
  # Keep the task's existing file list and other settings above this line.
  test.test_files = ENV["TEST_FILES"].split if ENV["TEST_FILES"]
end
{{< /code-block >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/setup/javascript/