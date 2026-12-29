---
aliases:
- /es/tests/troubleshooting/
further_reading:
- link: /continuous_integration/tests
  tag: Documentación
  text: Aprenda a monitorear sus pruebas de CI
title: Solución de problemas de Test Optimization
---
## Descripción general {#overview}

Esta página proporciona información para ayudarle a solucionar problemas con Test Optimization. Si necesita ayuda adicional, comuníquese con [el equipo de soporte de Datadog][2].

## Las sesiones de RUM y las pruebas no están vinculadas {#rum-sessions-and-tests-are-not-linked}

Si las sesiones de RUM y los resultados de las pruebas no están vinculados, verifique las siguientes causas:

1. Es posible que las sesiones de RUM generadas por las pruebas hayan sido descartadas por el muestreo. Consulte [Prácticas recomendadas para el muestreo de RUM][24].
2. Es posible que la sesión de RUM no se envíe antes de que expire el período de espera. Establezca la variable de entorno `DD_CIVISIBILITY_RUM_FLUSH_WAIT_MILLIS` en un valor superior al predeterminado de 500 milisegundos.

## Sus pruebas están instrumentadas, pero Datadog no muestra ningún dato {#your-tests-are-instrumented-but-datadog-isnt-showing-any-data}

1. Vaya a la página [{{< ui >}}Tests{{< /ui >}}][3] del lenguaje que está instrumentando y verifique que el framework de pruebas que utiliza sea compatible en la sección **Compatibility**.
2. Verifique si ve algún resultado de prueba en la sección [{{< ui >}}Test Runs{{< /ui >}}][4]. Si ve resultados allí, pero no en [{{< ui >}}Test Health{{< /ui >}}][5] al ver la lista de repositorios o un repositorio individual, falta la información de Git. Consulte [Los datos aparecen en Test Runs pero no en Test Health](#data-appears-in-test-runs-but-not-test-health) para solucionar el problema.
3. Si está reportando los datos a través del Datadog Agent, asegúrese de que exista [conectividad de red][15] desde el servidor que ejecuta las pruebas hasta el servidor y el puerto del Agent. Ejecute sus pruebas con el nombre de servidor del Agent adecuado configurado en la variable de entorno `DD_AGENT_HOST` y el puerto adecuado en la variable de entorno `DD_TRACE_AGENT_PORT`. Puede activar el [modo de depuración][6] en el SDK para verificar la conectividad con el Agent.
4. Si está reportando los datos directamente a Datadog ("modo Agentless"), asegúrese de que exista [conectividad de red][16] desde los servidores que ejecutan las pruebas hasta los servidores de Datadog. Puede activar el [modo de depuración][6] en el SDK para verificar la conectividad con Datadog.
5. Si aún no ve ningún resultado, [contacte a Soporte][2] para obtener ayuda con la solución de problemas.

## Está cargando informes de pruebas de JUnit con `datadog-ci`, pero faltan algunas o todas las pruebas {#you-are-uploading-junit-test-reports-with-datadog-ci-but-some-or-all-tests-are-missing}
Si está cargando archivos de informe de pruebas de JUnit con `datadog-ci` CLI y no ve las pruebas, es probable que las pruebas se estén descartando porque el informe se considera incorrecto.

Los siguientes aspectos hacen que un informe de pruebas de JUnit sea incorrecto:
* Una marca de tiempo de las pruebas reportadas que sea de más de **71 horas** antes del momento en que se carga el informe.
* Un testsuite sin nombre.

## Los datos aparecen en Test Runs pero no en Test Health {#data-appears-in-test-runs-but-not-test-health}

Si puede ver los datos de los resultados de las pruebas en la pestaña {{< ui >}}Test Runs{{< /ui >}}, pero no en {{< ui >}}Test Health{{< /ui >}} al ver la lista de repositorios o un repositorio individual, es probable que falten los metadatos de Git (repositorio, confirmación o rama). Para confirmar que este es el caso, abra una ejecución de prueba en la sección [{{< ui >}}Test Runs{{< /ui >}}][4] y verifique que no haya `git.repository_url`, `git.commit.sha` o `git.branch`. Si estas etiquetas no están completas, no se mostrará nada en las secciones de repositorio de la página [{{< ui >}}Test Health{{< /ui >}}][5].

1. Los trazadores utilizan primero las variables de entorno, si las hay, establecidas por el proveedor de CI para recopilar información de Git. Consulte [Ejecución de pruebas dentro de un contenedor][7] para obtener una lista de las variables de entorno que el SDK intenta leer para cada proveedor de CI compatible. Como mínimo, esto completa la información del repositorio, el hash de confirmación y la rama.
2. A continuación, los trazadores obtienen los metadatos de Git utilizando la carpeta local `.git`, si está presente, mediante la ejecución de comandos `git`. Esto completa todos los campos de metadatos de Git, incluidos el mensaje de confirmación y la información del autor y de quien realizó la confirmación. Asegúrese de que la carpeta `.git` esté presente y que el binario `git` esté instalado y en `$PATH`. Esta información se utiliza para completar los atributos no detectados en el paso anterior.
3. También puede proporcionar información de Git manualmente utilizando variables de entorno, las cuales anulan la información detectada por cualquiera de los pasos anteriores.

   Las variables de entorno admitidas para proporcionar información de Git son:

   `DD_GIT_REPOSITORY_URL` **(obligatorio)**
   : URL del repositorio donde se almacena el código. Se admiten tanto URLs HTTP como SSH.<br/>
   **Ejemplo**: `git@github.com:MyCompany/MyApp.git`, `https://github.com/MyCompany/MyApp.git`

   `DD_GIT_COMMIT_SHA` **(obligatorio)**
   : Hash de confirmación completo (SHA1 de 40 caracteres de longitud).<br/>
   **Ejemplo**: `a18ebf361cc831f5535e58ec4fae04ffd98d8152`

   `DD_GIT_COMMIT_AUTHOR_EMAIL` **(obligatorio)**
   : Correo electrónico del autor de la confirmación.<br/>
   **Ejemplo**: `john@example.com`

   `DD_GIT_COMMIT_AUTHOR_NAME`
   : Nombre del autor de la confirmación.<br/>
   **Ejemplo**: `John Smith`

   `DD_GIT_COMMIT_AUTHOR_DATE`
   : Fecha del autor de la confirmación en formato ISO 8601.<br/>
   **Ejemplo**: `2021-03-12T16:00:28Z`

   `DD_GIT_COMMIT_COMMITTER_EMAIL`
   : Correo electrónico de quien realiza la confirmación.<br/>
   **Ejemplo**: `jane@example.com`

   `DD_GIT_COMMIT_COMMITTER_NAME`
   : Nombre de quien realiza la confirmación.<br/>
   **Ejemplo**: `Jane Smith`

   `DD_GIT_COMMIT_COMMITTER_DATE`
   : Fecha de quien realiza la confirmación en formato ISO 8601.<br/>
   **Ejemplo**: `2021-03-12T16:00:28Z`

   `DD_GIT_COMMIT_MESSAGE`
   : El mensaje de la confirmación.<br/>
   **Ejemplo**: `Set release number`

   `DD_GIT_BRANCH`
   : Rama de Git que se está probando. Déjelo vacío si proporciona información de etiqueta en su lugar.<br/>
   **Ejemplo**: `develop`

   `DD_GIT_TAG`
   : Etiqueta de Git que se está probando (si corresponde). Déjelo vacío si proporciona información de rama en su lugar.<br/>
   **Ejemplo**: `1.0.1`

4. Si no se encuentran variables de entorno del proveedor de CI, los resultados de las pruebas se envían sin metadatos de Git.

### El tiempo total de prueba está vacío {#the-total-test-time-is-empty}
Si no puede ver el tiempo total de prueba, es probable que la visibilidad a nivel de conjunto de pruebas no esté habilitada. Para confirmar, verifique si su lenguaje admite la visibilidad a nivel de conjunto de pruebas en [Características admitidas][14]. Si se admite la visibilidad a nivel de conjunto de pruebas, actualice su trazador a la versión más reciente.

Si aún no ve el tiempo total después de actualizar la versión del SDK, comuníquese con el [soporte de Datadog][2] para obtener ayuda.

### El tiempo total de prueba es diferente a lo esperado {#the-total-test-time-is-different-than-expected}

#### Cómo se calcula el tiempo total {#how-total-time-is-calculated}
El tiempo total se define como la suma de las duraciones máximas de las sesiones de prueba.

1. Se calcula la duración máxima de las sesiones de prueba agrupadas por la huella digital de la sesión de prueba.
2. Se suman las duraciones máximas de las sesiones de prueba.

## Información de Git inconsistente {#inconsistent-git-information}

Las bibliotecas de prueba nativas de Datadog completan las etiquetas `git.*` desde dos fuentes:

- Variables de entorno del proveedor de CI, como [`GITHUB_SHA`][19] en GitHub Actions o [`CI_COMMIT_SHA`][20] en GitLab CI/CD. Estos valores se establecen cuando comienza el trabajo y no se actualizan incluso si el trabajo modifica la copia local del repositorio más tarde.
- El repositorio Git local, a través del ejecutable `git`. Esto proporciona metadatos que las variables del proveedor de CI podrían no incluir, como el mensaje de confirmación y los detalles del autor y de quien realizó la confirmación. Estos metadatos reflejan la confirmación extraída cuando se ejecutan las pruebas.

Debido a que estas fuentes pueden describir confirmaciones diferentes, las etiquetas `git.*` reportadas pueden ser inconsistentes.

En GitHub Actions, los flujos de trabajo [`pull_request`][21] establecen `GITHUB_SHA` en la confirmación de fusión. Si el flujo de trabajo extrae la confirmación principal de la solicitud de extracción antes de ejecutar las pruebas, `git.commit.sha` puede provenir de la confirmación de fusión mientras que `git.commit.message` proviene de la confirmación principal extraída. En los flujos de trabajo `push`, una entrada personalizada [`actions/checkout` `ref`][22] puede crear la misma discrepancia.

En los trabajos de GitLab CI/CD, [`GIT_CHECKOUT: "false"`][23] y una extracción manual pueden hacer que los metadatos proporcionados por CI describan la confirmación de la canalización mientras que los metadatos de Git locales describen la confirmación extraída manualmente. Comandos como `git checkout`, `git switch`, `git reset --hard`, `git merge`, `git rebase` o `git commit` antes de ejecutar las pruebas también pueden crear esta discrepancia.

El siguiente flujo de trabajo de GitHub Actions puede reportar metadatos de Git no coincidentes:

```yaml
name: test
on:
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          # GITHUB_SHA still points to the pull request merge commit.
          # The local checkout points to the pull request head commit.
          ref: ${{ github.event.pull_request.head.sha }}
      - run: npm test
        # git.commit.sha can come from GITHUB_SHA.
        # git.commit.message can come from the local Git checkout.
```

El siguiente trabajo de GitLab CI/CD puede crear una discrepancia similar:

```yaml
test:
  variables:
    # CI_COMMIT_SHA still points to the commit that created the pipeline.
    # The runner does not update the working tree automatically.
    GIT_CHECKOUT: "false"
  script:
    - git fetch origin "$CUSTOM_REF"
    # The local checkout points to CUSTOM_REF before tests run.
    - git checkout "$CUSTOM_REF"
    - npm test
    # git.commit.sha can come from CI_COMMIT_SHA.
    # Other git.* tags can come from the local Git checkout.
```

Para informar metadatos consistentes, establezca las [`DD_GIT_*`variables de entorno](#data-appears-in-test-runs-but-not-test-health) relevantes explícitamente antes de ejecutar las pruebas. Estas variables tienen prioridad sobre las variables del proveedor de CI y los metadatos locales de Git. Establézcalas en los metadatos de confirmación que desea que Datadog informe, como la confirmación que activó el trabajo o una confirmación personalizada extraída durante el trabajo.

## Los números de estado de la prueba no son los esperados {#the-test-status-numbers-are-not-what-is-expected}

Los números de estado de la prueba se calculan en función de las pruebas únicas que se recopilaron. El carácter único de una prueba se define no solo por su conjunto de pruebas y su nombre, sino también por sus parámetros y configuraciones de prueba.

### Los números son más bajos de lo esperado {#the-numbers-are-lower-than-expected}

Si los números son más bajos de lo esperado, es probable que la biblioteca o la herramienta que está utilizando para recopilar datos de prueba no pueda recopilar parámetros de prueba y/o algunas configuraciones de prueba.

1. Si está cargando archivos de informe de prueba JUnit:
    1. Si está ejecutando las mismas pruebas en diferentes configuraciones de entorno, [asegúrese de establecer esas etiquetas de configuración durante la carga][10].
    2. Si está ejecutando pruebas parametrizadas, es muy probable que el informe JUnit no tenga esa información. [Intente usar una biblioteca nativa para informar los datos de prueba][3].
2. Si aún no ve los resultados esperados, [comuníquese con el soporte de Datadog][2] para obtener ayuda con la solución de problemas.

### Las cifras de pruebas aprobadas/fallidas/omitidas difieren de las esperadas {#the-passedfailedskipped-numbers-are-different-than-expected}

Si la misma prueba se recopila varias veces para la misma confirmación pero con un estado diferente, el resultado agregado sigue el algoritmo en la tabla a continuación:

| **Estado de la prueba - primer intento** | **Estado de la prueba - reintento n.º 1** | **Resultado** |
|-----------------------------|----------------------------|------------|
| `Passed`                    | `Passed`                   | `Passed`   |
| `Passed`                    | `Failed`                   | `Passed`   |
| `Passed`                    | `Skipped`                  | `Passed`   |
| `Failed`                    | `Passed`                   | `Passed`   |
| `Failed`                    | `Failed`                   | `Failed`   |
| `Failed`                    | `Skipped`                  | `Failed`   |
| `Skipped`                   | `Passed`                   | `Passed`   |
| `Skipped`                   | `Failed`                   | `Failed`   |
| `Skipped`                   | `Skipped`                  | `Skipped`  |

## La rama predeterminada no es correcta {#the-default-branch-is-not-correct}

### Cómo afecta al producto {#how-it-impacts-the-product}

La rama predeterminada se utiliza para habilitar algunas funciones de los productos, a saber:

- Lista de ramas predeterminadas en la página Tests: Esta lista solo muestra las ramas predeterminadas. Configurar una rama predeterminada incorrecta puede resultar en datos faltantes o erróneos en la lista de ramas predeterminadas.

- Nuevas pruebas inestables: Pruebas que actualmente no están clasificadas como inestables en la rama predeterminada. Si la rama predeterminada no está configurada correctamente, esto podría llevar a un número incorrecto de nuevas pruebas inestables detectadas.

- Lista de Pipelines: La lista de Pipelines solo muestra las ramas predeterminadas. Configurar una rama predeterminada incorrecta puede provocar que falten datos o que haya datos erróneos en la lista de Pipelines.

### Cómo corregir la rama predeterminada {#how-to-fix-the-default-branch}

Si tiene acceso de administrador, puede actualizarla desde [{{< ui >}}Repository Settings Page{{< /ui >}}][11].

## El historial de ejecución no está disponible para un caso de prueba específico {#execution-history-is-not-available-for-a-specific-test-case}

Otros síntomas del mismo problema incluyen:
- Un caso de prueba no se clasifica como inestable incluso si muestra inestabilidad.
- Un caso de prueba no puede ser omitido por [Test Impact Analysis][12].

Es probable que la [configuración del caso de prueba][13] sea inestable porque uno o más de los parámetros de prueba no son deterministas (por ejemplo, incluyen la fecha actual o un número aleatorio).

La mejor manera de solucionar esto es asegurarse de que los parámetros de prueba sean los mismos entre las ejecuciones de prueba.

## La pestaña de historial de sesión, rendimiento o cobertura de código solo muestra una única ejecución {#session-history-performance-or-code-coverage-tab-only-show-a-single-execution}

Esto probablemente se debe a una huella digital de sesión de prueba inestable. Existe un conjunto de parámetros que Datadog verifica para establecer la correspondencia entre las sesiones de prueba. El comando de prueba utilizado para ejecutar las pruebas es uno de ellos. Si el comando de prueba contiene una cadena que cambia en cada ejecución, como una carpeta temporal, Datadog considera que las sesiones no están relacionadas entre sí. Por ejemplo:

- `yarn test --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`
- `mvn test --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`
- `bundle exec rspec --temp-dir=/var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`
- `dotnet test --results-directory /var/folders/t1/rs2htfh55mz9px2j4prmpg_c0000gq/T`

Esto se puede resolver usando la variable de entorno `DD_TEST_SESSION_NAME`. Use `DD_TEST_SESSION_NAME` para identificar un grupo de pruebas. Los valores de ejemplo para esta etiqueta incluyen:

- `unit-tests`
- `integration-tests`
- `smoke-tests`
- `flaky-tests`
- `ui-tests`
- `backend-tests`

## Test Impact Analysis no muestra ningún ahorro de tiempo {#test-impact-analysis-does-not-show-any-time-saved}

Esto también se debe a una huella digital de sesión de prueba inestable. Consulte la sección [La pestaña de historial de sesión, rendimiento o cobertura de código solo muestra una única ejecución](#session-history-performance-or-code-coverage-tab-only-show-a-single-execution) para obtener más información.

## Las etiquetas de gestión de pruebas inestables faltan o tienen un orden inesperado en los eventos de prueba {#flaky-test-management-tags-are-missing-or-have-an-unexpected-order-in-test-events}

Al reintentar una prueba inestable varias veces en un corto tramo de tiempo (menos de un segundo), los eventos de ejecución de prueba podrían contener etiquetas `@test.is_flaky`, `@test.is_known_flaky` o `@test.is_new_flaky` inesperadas. Esta es una limitación conocida que ocurre debido a una condición de carrera en el sistema de detección de pruebas inestables. En algunos casos, los eventos de ejecución de prueba podrían procesarse fuera de orden, lo que provoca que las etiquetas no sigan el orden lógico de los eventos.

## La sobrecarga en la duración de la prueba de Vitest es alta {#vitest-test-duration-overhead-is-high}

De forma predeterminada, la opción [`isolate`][17] de Vitest es `true`, por lo que cada archivo de prueba se ejecuta en su propio fork o thread. Vitest prioriza ESM y depende de [import-in-the-middle][18] para la instrumentación, lo que conlleva un costo de configuración cada vez que se inicia una suite. Con el aislamiento, ese costo de configuración se repite para cada archivo. El efecto es mayor cuando tiene muchas suites pequeñas y rápidas, porque el tiempo de configuración puede dominar el tiempo total de ejecución.

Para reducir la sobrecarga, establezca `isolate: false` en su archivo de configuración de Vitest, o pase `--no-isolate` al comando de prueba.

Para mantener el aislamiento de Vitest habilitado con una menor sobrecarga de inicio de trabajadores, establezca `DD_EXPERIMENTAL_TEST_OPT_VITEST_NO_WORKER_INIT=true`. Esta opción está disponible en `dd-trace` v5 (desde `5.111.0`) y v6 (desde `6.0.0`). Se aplica a ejecuciones de grupos de trabajadores aislados de Vitest con Vitest `3.2.6` y versiones posteriores, y recurre a la instrumentación de trabajador normal para configuraciones no compatibles.

Debido a que este modo no inicializa `dd-trace` en los trabajadores de Vitest, las siguientes funciones no son compatibles:

- Etiquetas de prueba personalizadas
- Rangos personalizados
- Correlación de registros desde el código de prueba
- Repetición de pruebas fallidas

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.jenkins.io/doc/book/system-administration/viewing-logs/
[2]: /es/help/
[3]: /es/continuous_integration/tests/
[4]: https://app.datadoghq.com/ci/test/runs
[5]: https://app.datadoghq.com/ci/test/health
[6]: /es/tracing/troubleshooting/tracer_debug_logs
[7]: /es/continuous_integration/tests/containers/
[8]: https://github.com/travisjeffery/timecop
[9]: https://github.com/spulec/freezegun
[10]: /es/continuous_integration/tests/junit_upload/?tabs=linux#collecting-environment-configuration-metadata
[11]: https://app.datadoghq.com/source-code/repositories
[12]: /es/tests/test_impact_analysis/
[13]: /es/tests/#parameterized-test-configurations
[14]: /es/tests/#supported-features
[15]: /es/agent/configuration/network/
[16]: /es/tests/network/
[17]: https://vitest.dev/config/isolate
[18]: https://github.com/nodejs/import-in-the-middle
[19]: https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
[20]: https://docs.gitlab.com/ci/variables/predefined_variables/
[21]: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request
[22]: https://github.com/actions/checkout#usage
[23]: https://docs.gitlab.com/ci/runners/configure_runners/#git-checkout
[24]: /es/real_user_monitoring/guide/best-practices-for-rum-sampling/