---
aliases:
- /es/continuous_integration/setup_tests/junit_upload
- /es/continuous_integration/tests/junit_upload
- /es/continuous_integration/tests/setup/junit_xml
- /es/tests/setup/junit_xml/
code_lang: junit_xml
code_lang_weight: 70
further_reading:
- link: /continuous_integration/tests
  tag: Documentación
  text: Explorar resultados de pruebas y rendimiento
- link: /tests/troubleshooting/
  tag: Documentación
  text: Solución de problemas de Test Optimization
title: Carga de archivos de informes de pruebas JUnit a Datadog
type: multi-code-lang
---
<div class="alert alert-danger">
  <strong>Nota</strong>: Datadog recomienda la instrumentación nativa de pruebas en lugar de cargar archivos JUnit XML,
  ya que la instrumentación nativa proporciona resultados de tiempo más precisos, admite trazas distribuidas en pruebas de integración
  y otras funciones que no están disponibles con las cargas de JUnit XML.
  Consulte la tabla de <a href="/continuous_integration/tests/#supported-features">Funciones admitidas</a> para obtener más detalles.
</div>

## Descripción general {#overview}

Los archivos de informe de pruebas JUnit son archivos XML que contienen información sobre la ejecución de las pruebas, como los nombres de las pruebas y las suites, el estado de aprobación o fallo, la duración y, a veces, registros de errores. Aunque fue introducido por el framework de pruebas [JUnit][1], muchos otros frameworks populares pueden generar resultados utilizando este formato.

Si su framework de pruebas puede generar informes de pruebas JUnit XML, puede utilizarlos como una alternativa ligera a la [instrumentación nativa de sus pruebas][2] mediante los SDK de Datadog. Los resultados de las pruebas importados de informes JUnit XML aparecen junto a los datos de las pruebas que envían los tracers.

## Compatibilidad {#compatibility}

SDK de Datadog admitido:

| Librería de Datadog | Versión |
|---|---|
| `datadog-ci` | >= 2.17.0 |

## Instalación de la CLI de Datadog CI {#installing-the-datadog-ci-cli}

Instale la CLI de [`datadog-ci`][3] globalmente usando `npm`:

{{< code-block lang="shell" >}}
npm install -g @datadog/datadog-ci
{{< /code-block >}}


### Binario independiente {#standalone-binary}

Si instalar Node.js en la CI es un problema, se proporcionan binarios independientes con los [lanzamientos de Datadog CI][4]. Solo se admiten _linux-x64_, _linux-arm64_, _darwin-x64_, _darwin-arm64_ (MacOS) y _win-x64_ (Windows). Para instalar, ejecute lo siguiente desde su terminal:

{{< tabs >}}
{{% tab "Linux" %}}
{{< code-block lang="shell" >}}
curl -L --fail "https://github.com/DataDog/datadog-ci/releases/latest/download/datadog-ci_linux-x64" --output "/usr/local/bin/datadog-ci" && chmod +x /usr/local/bin/datadog-ci
{{< /code-block >}}

Luego, ejecute cualquier comando con `datadog-ci`:
{{< code-block lang="shell" >}}
datadog-ci version
{{< /code-block >}}

{{% /tab %}}

{{% tab "macOS" %}}
{{< code-block lang="shell" >}}
curl -L --fail "https://github.com/DataDog/datadog-ci/releases/latest/download/datadog-ci_darwin-x64" --output "/usr/local/bin/datadog-ci" && chmod +x /usr/local/bin/datadog-ci
{{< /code-block >}}

Luego, ejecute cualquier comando con `datadog-ci`:
{{< code-block lang="shell" >}}
datadog-ci version
{{< /code-block >}}

{{% /tab %}}

{{% tab "Windows" %}}
{{< code-block lang="powershell" >}}
Invoke-WebRequest -Uri "https://github.com/DataDog/datadog-ci/releases/latest/download/datadog-ci_win-x64" -OutFile "datadog-ci.exe"
{{< /code-block >}}

Luego, ejecute cualquier comando con `Start-Process -FilePath "datadog-ci.exe"`:
{{< code-block lang="powershell" >}}
Start-Process -FilePath "./datadog-ci.exe" -ArgumentList version
{{< /code-block >}}

{{% /tab %}}

{{< /tabs >}}

## Carga de informes de prueba {#uploading-test-reports}

Para cargar sus informes de pruebas JUnit XML a Datadog, ejecute el siguiente comando e indique el nombre del servicio o librería que se probó mediante el parámetro `--service`, así como una o más rutas a los archivos de informe XML o a los directorios que los contienen:

{{< code-block lang="shell" >}}
datadog-ci junit upload --service <service_name> <path> [<path> ...]
{{< /code-block >}}

Especifique una [clave de API de Datadog][5] válida en la variable de entorno `DATADOG_API_KEY`, y el entorno donde se ejecutaron las pruebas (por ejemplo, `local` al cargar resultados desde una estación de trabajo de desarrollador, o `ci` al cargarlos desde un proveedor de CI) en la variable de entorno `DD_ENV`. Por ejemplo:

<pre>
<code>
DD_ENV=ci DATADOG_API_KEY=&lt;api_key&gt; DATADOG_SITE={{< region-param key="dd_site" >}} datadog-ci junit upload \
  --service my-api-service \
  unit-tests/junit-reports e2e-tests/single-report.xml
</code>
</pre>

<div class="alert alert-danger">Asegúrese de que este comando se ejecute en su CI incluso cuando sus pruebas hayan fallado. Por lo general, cuando las pruebas fallan, el trabajo de CI aborta la ejecución y el comando de carga no se ejecuta.</div>

{{< tabs >}}

{{% tab "GitHub Actions" %}}
Use las [funciones de verificación de estado][1]:

{{< code-block lang="yaml" >}}
steps:
  - name: Run tests
    run: ./run-tests.sh
  - name: Upload test results to Datadog
    if: always()
    run: datadog-ci junit upload --service service_name ./junit.xml
{{< /code-block >}}

[1]: https://docs.github.com/en/actions/learn-github-actions/expressions#always
{{% /tab %}}

{{% tab "GitLab" %}}
Use la [sección `after_script`][1]:

{{< code-block lang="yaml" >}}
test:
  stage: test
  script:
    - ./run-tests.sh
  after_script:
    - datadog-ci junit upload --service service_name ./junit.xml
{{< /code-block >}}

[1]: https://docs.gitlab.com/ee/ci/yaml/#after_script
{{% /tab %}}

{{% tab "Jenkins" %}}
Use la [sección `post`][1]:

{{< code-block lang="groovy" >}}
pipeline {
  agent any
  stages {
    stage('Run tests') {
      steps {
        sh './run-tests.sh'
      }
      post {
        always {
          sh 'datadog-ci junit upload --service service_name ./junit.xml'
        }
      }
    }
  }
}
{{< /code-block >}}

[1]: https://www.jenkins.io/doc/book/pipeline/syntax/#post
{{% /tab %}}

{{% tab "Bash" %}}
Si su sistema de CI permite subintérpretes de comandos:

{{< code-block lang="shell" >}}
$(./run-tests.sh); export tests_exit_code=$?
datadog-ci junit upload --service service_name ./junit.xml
if [ $tests_exit_code -ne 0 ]; then exit $tests_exit_code; fi
{{< /code-block >}}

{{% /tab %}}

{{% tab "CircleCI" %}}
Use el [atributo `when`][1]:

{{< code-block lang="yaml" >}}
steps:
  - run:
      name: Run tests
      command: ./run-tests.sh
  - run:
      name: Upload test results to Datadog
      when: always
      run: datadog-ci junit upload --service service_name ./junit.xml
{{< /code-block >}}

[1]: https://circleci.com/docs/configuration-reference/#the-when-attribute
{{% /tab %}}

{{< /tabs >}}

Es posible que los informes de más de 250 MiB no se procesen por completo, por lo que podrían faltar pruebas o registros. Para obtener la mejor experiencia, asegúrese de que los informes sean menores a 250 MiB.

## Configuración de ajustes {#configuration-settings}

Esta es la lista completa de opciones disponibles al usar el comando `datadog-ci junit upload`:

`--service` (Obligatorio)
: Nombre del servicio o librería bajo prueba.<br/>
**Variable de entorno**: `DD_SERVICE`<br/>
**Ejemplo**: `my-api-service`

`--env`
: Entorno donde se ejecutaron las pruebas.<br/>
**Variable de entorno**: `DD_ENV`<br/>
**Ejemplo**: `ci`

`--tags`
: Pares de clave-valor en el formato `key:value` que se adjuntarán a todas las pruebas (el parámetro `--tags` se puede especificar varias veces). Al especificar etiquetas usando `DD_TAGS`, sepárelas usando comas (por ejemplo, `team:backend,priority:high`).<br/>
**Variable de entorno**: `DD_TAGS`<br/>
**Predeterminado**: (ninguno)<br/>
**Ejemplo**: `team:backend`<br/>
**Nota**: Las etiquetas especificadas usando `--tags` y con la variable de entorno `DD_TAGS` se combinan. Si la misma clave aparece tanto en `--tags` como en `DD_TAGS`, el valor en la variable de entorno `DD_TAGS` tiene prioridad.

`--measures`
: Pares de clave-valor numéricos en el formato `key:number` que se adjuntarán a todas las pruebas (el parámetro `--measures` se puede especificar varias veces). Al especificar medidas usando `DD_MEASURES`, sepárelas usando comas (por ejemplo, `memory_allocations:13,test_importance:2`).<br/>
**Variable de entorno**: `DD_MEASURES`<br/>
**Predeterminado**: (ninguno)<br/>
**Ejemplo**: `memory_allocations:13`<br/>
**Nota**: Las medidas especificadas usando `--measures` y con la variable de entorno `DD_MEASURES` se combinan. Si la misma clave aparece tanto en `--measures` como en `DD_MEASURES`, el valor en la variable de entorno `DD_MEASURES` tiene prioridad.

`--report-tags`
: Pares de clave-valor en el formato `key:value`. Funciona como el parámetro `--tags`, pero estas etiquetas solo se aplican a nivel de sesión y **no** se combinan con la variable de entorno `DD_TAGS`<br/>
**Predeterminado**: (ninguno)<br/>
**Ejemplo**: `test.code_coverage.enabled:true`<br/>

`--report-measures`
: Pares de clave-valor en el formato `key:123`. Funciona como el parámetro `--measures`, pero estas etiquetas solo se aplican a nivel de sesión y **no** se combinan con la variable de entorno `DD_MEASURES`<br/>
**Predeterminado**: (ninguno)<br/>
**Ejemplo**: `test.code_coverage.lines_pct:82`<br/>

`--xpath-tag`
: Clave y expresión XPath con el formato `key=expression`. Estas expresiones permiten personalizar las etiquetas de las pruebas del archivo (el parámetro `--xpath-tag` se puede especificar varias veces).<br/>
Consulte [Proporcionar metadatos con expresiones XPath](#providing-metadata-with-xpath-expressions) para obtener más detalles sobre las expresiones admitidas.<br/>
**Predeterminado**: (ninguno)<br/>
**Ejemplo**: `test.suite=/testcase/@classname`<br/>
**Nota**: Las etiquetas especificadas mediante `--xpath-tag` y con la variable de entorno `--tags` o `DD_TAGS` se combinan. xpath-tag obtiene la mayor prioridad, ya que el valor suele ser diferente para cada prueba.

`--logs`
: Habilitar el reenvío de contenido desde los informes XML como [Registros][6]. El contenido dentro de `<system-out>`, `<system-err>` y `<failure>` se recopila como registros. Los registros de los elementos dentro de un `<testcase>` se conectan automáticamente a la prueba.<br/>
**Variable de entorno**: `DD_CIVISIBILITY_LOGS_ENABLED`<br/>
**Predeterminado**: `false`<br/>
**Nota**: Los registros se facturan por separado de Test Optimization.

`--max-concurrency`
: El número de cargas simultáneas a la API.<br/>
**Predeterminado**: `20`

`--dry-run`
: Ejecuta el comando sin cargar realmente el archivo a Datadog. Se realizan todas las demás comprobaciones.<br/>
**Predeterminado**: `false`

`--skip-git-metadata-upload`
: Indicador booleano utilizado para omitir la carga de metadatos de git.<br/>
**Predeterminado**: `false`<br/>

`--git-repository-url`
: La URL del repositorio desde la cual recuperar los metadatos de git. Si no se pasa, la URL se recupera del repositorio git local.<br/>
**Predeterminado**: repositorio git local<br/>
**Ejemplo**: `git@github.com:DataDog/documentation.git`<br/>

`--verbose`
: Indicador utilizado para aumentar el nivel de detalle de la salida del comando<br/>
**Predeterminado**: `false`<br/>

Argumentos posicionales
: Las rutas de archivo o directorios en los que se encuentran los informes JUnit XML. Si pasa un directorio, la CLI busca todos los archivos `.xml` en él.

Para obtener más información sobre las etiquetas reservadas `service` y `env`, consulte [Unified Service Tagging][7].

Se admiten las siguientes variables de entorno:

`DATADOG_API_KEY` (Obligatorio)
: [Clave de API de Datadog][5] utilizada para autenticar las solicitudes.<br/>
**Predeterminado**: (ninguno)

Además, configure el sitio de Datadog para usar el seleccionado ({{< region-param key="dd_site_name" >}}):

`DATADOG_SITE` (Obligatorio)
: El [sitio de Datadog][8] al que cargar los resultados.<br/>
**Predeterminado**: `datadoghq.com`<br/>
**Sitio seleccionado**: {{< region-param key="dd_site" code="true" >}}

## Recopilación de metadatos de Git {#collecting-git-metadata}

{{% ci-git-metadata %}}

## Recopilación de metadatos de configuración del entorno {#collecting-environment-configuration-metadata}

Datadog utiliza etiquetas especiales destinadas a identificar la configuración del entorno en el que se ejecutan las pruebas, incluidos el sistema operativo, el entorno de ejecución y la información del dispositivo, si corresponde. Cuando la misma prueba para el mismo commit se ejecuta en más de una configuración (por ejemplo, en Windows y en Linux), las etiquetas se utilizan para diferenciar la prueba en la detección de fallos e inestabilidad.

Puede especificar estas etiquetas especiales utilizando el parámetro `--tags` al llamar a `datadog-ci junit upload`, o estableciendo la variable de entorno `DD_TAGS`.

Todas estas etiquetas son opcionales, y solo se utilizarán las que especifique para diferenciar entre las configuraciones del entorno.

`os.platform`
: Nombre del sistema operativo.<br/>
**Ejemplos**: `windows`, `linux`, `darwin`

`os.version`
: Versión del sistema operativo.<br/>
**Ejemplos**: `10.15.4`, `14.3.2`, `95`

`os.architecture`
: Arquitectura del sistema operativo.<br/>
**Ejemplos**: `x64`, `x86`, `arm64`

`runtime.name`
: Nombre del intérprete de lenguaje o entorno de ejecución de programación.<br/>
**Ejemplos**: `.NET`, `.NET Core`, `OpenJDK Runtime Environment`, `Java(TM) SE Runtime Environment`, `CPython`

`runtime.version`
: Versión del entorno de ejecución.<br/>
**Ejemplos**: `5.0.0`, `3.1.7`

`runtime.vendor`
: Nombre del proveedor del entorno de ejecución cuando corresponda. Por ejemplo, al usar un entorno de ejecución de Java.<br/>
**Ejemplos**: `AdoptOpenJDK`, `Oracle Corporation`

`runtime.architecture`
: Arquitectura del entorno de ejecución.<br/>
**Ejemplos**: `x64`, `x86`, `arm64`

Para aplicaciones móviles (Swift, Android):

`device.model`
: El modelo del dispositivo que se está probando.<br/>
**Ejemplos**: `iPhone11,4`, `AppleTV5,3`

`device.name`
: El nombre del dispositivo que se está probando.<br/>
**Ejemplos**: `iPhone 12 Pro Simulator`, `iPhone 13 (QA team)`

## Cómo añadir propietarios de código {#adding-code-owners}
Para añadir información de [codeowners][9] a sus pruebas JUnit XML, puede usar la [integración de GitHub][10] para leer el archivo `CODEOWNERS` en su repositorio o proporcionar información adicional manualmente.

Como resultado, las pruebas JUnit XML tienen una etiqueta `test.codeowners` con el propietario de esas pruebas.

### Uso de la integración de GitHub {#using-the-github-integration}

Para añadir automáticamente la etiqueta `test.codeowners` a sus pruebas, necesita:
1. Tener un archivo `CODEOWNERS` [en una de las ubicaciones permitidas][11] en su repositorio.
2. Proporcionar el archivo fuente de las pruebas en su informe JUnit XML. Los siguientes complementos hacen esto automáticamente y añaden el atributo `file` a los elementos `<testcase>` o `<testsuite>` en el informe XML:

    * phpunit
    * La mayoría de los complementos de Python (pytest, unittest)
    * La mayoría de los complementos de Ruby (ruby minitest)

    Si el XML no tiene el atributo `file`, necesita [proporcionar el archivo fuente manualmente](#manually-providing-the-testsourcefile-tag).
   Ejemplo de un informe válido:

  {{< code-block lang="xml" >}}
  <?xml version="1.0" encoding="UTF-8"?>
  <testsuite name="suite">
    <testcase name="test_with_file" file="src/commands/junit" />
  </testsuite>
  {{< /code-block >}}

3. Habilite la [aplicación de GitHub][12]. Si no tiene una aplicación de GitHub, siga los pasos en la siguiente sección. Si ya tiene
   una aplicación de GitHub, habilite el permiso `Contents: Read` para que Datadog pueda leer el archivo `CODEOWNERS`. Una vez habilitado, espere unos minutos para que los cambios surtan efecto.

**Nota:** GitHub es el único proveedor de Git compatible.

#### Configurar una aplicación de GitHub {#configure-a-github-app}

El XML de JUnit utiliza una [aplicación de GitHub][12] privada para leer el archivo `CODEOWNERS`.

1. Vaya al [recuadro de la integración de GitHub][13].
2. Haga clic en {{< ui >}}Link GitHub Account{{< /ui >}}.
3. Siga las instrucciones para configurar la integración para una cuenta personal o de organización.
4. En {{< ui >}}Edit Permissions{{< /ui >}}, otorgue acceso a `Contents: Read`.
5. Haga clic en {{< ui >}}Create App in GitHub{{< /ui >}} para finalizar el proceso de creación de la aplicación en GitHub.
6. Asigne un nombre a la aplicación, por ejemplo, `Datadog Test Optimization`.
7. Haga clic en {{< ui >}}Install GitHub App{{< /ui >}} y siga las instrucciones en GitHub.

#### Proporcionar manualmente la etiqueta `test.source.file` {#manually-providing-the-testsourcefile-tag}

Para aquellos complementos que no proporcionan el atributo `file` en el informe XML, puede proporcionar la etiqueta `test.source.file`.
No es necesario proporcionar la ruta exacta a un archivo específico, [puede usar cualquier sintaxis que usaría en el archivo CODEOWNERS][14]
como `src/myTeamFolder` o `*.md`.

Hay varias formas de proporcionar la etiqueta `test.source.file`:
* Mediante el parámetro [`--tags` o la variable de entorno `DD_TAGS`](#configuration-settings).

   ```shell
   datadog-ci junit upload --service service-name --tags test.source.file:src/myTeamFolder my_report.xml
   ```

   Esto agrega la etiqueta `test.source.file` a todas las pruebas en el informe. Todas las pruebas tendrán el mismo propietario o propietarios.
* Si desea proporcionar diferentes archivos fuente para el mismo informe XML, puede usar [elementos de propiedad](#Providing-metadata-through-property-elements) o establecer el atributo `file` manualmente en elementos `<testcase>` o `<testsuite>` individuales.

## Proporcionar metadatos con expresiones XPath {#providing-metadata-with-xpath-expressions}

Además del parámetro de CLI `--tags` y la variable de entorno `DD_TAGS`, que aplican etiquetas personalizadas globalmente a todas las pruebas incluidas en el informe XML cargado, el parámetro `--xpath-tag` proporciona reglas personalizadas para agregar etiquetas de diferentes atributos dentro del XML a cada prueba.

El parámetro proporcionado debe tener el formato `key=expression`, donde `key` es el nombre de la etiqueta personalizada que se agregará y `expression` es una expresión [XPath][15] válida dentro de las admitidas.

Aunque se utiliza la sintaxis XPath por familiaridad, solo se admiten las siguientes expresiones:

`/testcase/@attribute-name`
: El atributo XML de `<testcase attribute-name="value">`.

`/testcase/../@attribute-name`
: El atributo XML del `<testsuite attribute-name="value">` padre del `<testcase>` actual.

`/testcase/..//property[@name='property-name']`
: El atributo `value` del `<property name="property-name" value="value">` dentro del `<testsuite>` padre del `<testcase>` actual.

`/testcase//property[@name='property-name']`
: El atributo `value` del `<property name="property-name" value="value">` dentro del `<testcase>` actual.

Ejemplos:

{{< tabs >}}

{{% tab "Conjunto de pruebas de @classname" %}}
De forma predeterminada, la etiqueta `test.suite` de las pruebas se lee de `<testsuite name="suite name">`. Sin embargo, algunos complementos podrían informar un mejor valor en `<testcase classname="TestSuite">`.

Para cambiar las etiquetas `test.suite` de `value 1`, `value 2` a `SomeTestSuiteClass`, `OtherTestSuiteClass`:

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="value 1">
    <testcase classname="SomeTestSuiteClass" name="test_something" time="0.030000"></testcase>
  </testsuite>
  <testsuite tests="1" failures="0" time="0.021300" name="value 2">
    <testcase classname="OtherTestSuiteClass" name="test_something" time="0.021300"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

{{< code-block lang="shell" >}}
datadog-ci junit upload --service service_name \
  --xpath-tag test.suite=/testcase/@classname ./junit.xml
{{< /code-block >}}

{{% /tab %}}

{{% tab "Etiqueta de atributo" %}}
Para agregar `custom_tag` a cada prueba con los valores `value 1`, `value 2`:

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.020000" name="SomeTestSuiteClass">
    <testcase name="test_something" time="0.010000" attr="value 1"></testcase>
    <testcase name="test_other" time="0.010000" attr="value 2"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

{{< code-block lang="shell" >}}
datadog-ci junit upload --service service_name \
  --xpath-tag custom_tag=/testcase/@attr ./junit.xml
{{< /code-block >}}

{{% /tab %}}

{{% tab "Etiqueta de propiedad de testsuite" %}}
Para agregar `custom_tag` a cada prueba con los valores `value 1`, `value 2`:

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="SomeTestSuiteClass">
    <properties>
      <property name="prop" value="value 1"></property>
    </properties>
    <testcase name="test_something" time="0.030000" attr="value 1"></testcase>
  </testsuite>
  <testsuite tests="1" failures="0" time="0.021300" name="OtherTestSuiteClass">
    <properties>
      <property name="prop" value="value 1"></property>
    </properties>
    <testcase name="test_something" time="0.021300" attr="value 1"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

{{< code-block lang="shell" >}}
datadog-ci junit upload --service service_name \
  --xpath-tag custom_tag=/testcase/..//property[@name=\'prop\'] ./junit.xml
{{< /code-block >}}

**Nota:** El nombre debe estar entre comillas. Bash requiere que las comillas se escapen usando una barra invertida; por ejemplo, `[@name='prop']` debe ingresarse como `[@name=\'prop\']`.
{{% /tab %}}

{{< /tabs >}}

<div class="alert alert-danger">
  Al usar bash de Git para Windows, defina la variable de entorno <strong>MSYS_NO_PATHCONV=1</strong>.
  De lo contrario, cualquier argumento que comience con <strong>/</strong> se expandirá a una ruta de Windows.
</div>

## Proporcionar metadatos mediante elementos de propiedad {#providing-metadata-through-property-elements}

Otra forma de proporcionar etiquetas adicionales a pruebas específicas es incluir elementos `<property name="dd_tags[key]" value="value">` dentro de los elementos `<testsuite>` o `<testcase>`. Si agrega estas etiquetas a un elemento `<testcase>`, se almacenan en su span de prueba. Si agrega las etiquetas a un elemento `<testsuite>`, se almacenan en todos los spans de prueba de esa suite.

Para que se procese, el atributo `name` del elemento `<property>` debe tener el formato `dd_tags[key]`, donde `key` es el nombre de la etiqueta personalizada que se agregará. Otras propiedades se ignoran.

**Ejemplo**: Agregar etiquetas a un elemento `<testcase>`.

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="SomeTestSuiteClass">
    <testcase classname="SomeTestSuiteClass" name="test_something" time="0.010000">
      <properties>
        <property name="dd_tags[custom_tag]" value="some value"></property>
        <property name="dd_tags[runtime.name]" value="CPython"></property>
      </properties>
    </testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

**Ejemplo**: Agregar etiquetas a un elemento `<testsuite>`.

{{< code-block lang="xml" >}}
<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite tests="1" failures="0" time="0.030000" name="SomeTestSuiteClass">
    <properties>
      <property name="dd_tags[custom_tag]" value="some value"></property>
      <property name="dd_tags[runtime.name]" value="CPython"></property>
    </properties>
    <testcase classname="SomeTestSuiteClass" name="test_something" time="0.010000"></testcase>
  </testsuite>
</testsuites>
{{< /code-block >}}

Los valores que envía a Datadog son cadenas, por lo que las facetas se muestran en orden lexicográfico. Para enviar números enteros en lugar de cadenas, utilice la marca `--measures` y la variable de entorno `DD_MEASURES`.


## Reportando Code Coverage {#reporting-code-coverage}

<div class="alert alert-warning">
Esta función de Test Optimization es heredada. Utilice el nuevo producto dedicado <a href="https://docs.datadoghq.com/code_coverage/">Code Coverage</a> en su lugar.
</div>

Es posible informar la cobertura de código para un informe de JUnit determinado mediante la opción `--report-measures`, estableciendo la medida `test.code_coverage.lines_pct`:

```shell
datadog-ci junit upload --service my-api-service --report-measures test.code_coverage.lines_pct:82 unit-tests/junit-reports e2e-tests/single-report.xml
```

Para obtener más información, consulte [Code Coverage][16].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://junit.org/junit5/
[2]: https://docs.datadoghq.com/es/continuous_integration/tests/#setup
[3]: https://www.npmjs.com/package/@datadog/datadog-ci
[4]: https://github.com/DataDog/datadog-ci/releases
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: /es/logs/
[7]: /es/getting_started/tagging/unified_service_tagging
[8]: /es/getting_started/site/
[9]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
[10]: https://docs.datadoghq.com/es/integrations/github/
[11]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners#codeowners-file-location
[12]: https://docs.github.com/developers/apps/getting-started-with-apps/about-apps
[13]: https://app.datadoghq.com/integrations/github/
[14]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners#codeowners-syntax
[15]: https://www.w3schools.com/xml/xpath_syntax.asp
[16]: /es/continuous_integration/tests/code_coverage/?tab=junitreportuploads