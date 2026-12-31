---
description: Documentación de referencia para la configuración del Análisis de código
  estático (SAST) de Datadog, que abarca la selección de conjuntos de reglas, la personalización
  de reglas, las gravedades y las rutas.
title: Configuración del Análisis de código estático (SAST)
---
De forma predeterminada, el Análisis de código estático (SAST) de Datadog escanea sus repositorios con los [conjuntos de reglas predeterminados de Datadog][6] para cada lenguaje de programación. Puede personalizar qué conjuntos de reglas y reglas se ejecutan, junto con las gravedades, las rutas y otros parámetros. Configure estos ajustes bajo la clave `sast` en la configuración de Code Security, ya sea en Datadog o en un archivo `code-security.datadog.yaml`.

Para obtener información sobre las ubicaciones de configuración, la precedencia y la combinación, consulte [Referencia de configuración de Code Security][26].

## Conjuntos de reglas predeterminados {#default-rulesets}

De forma predeterminada, Datadog habilita los conjuntos de reglas predeterminados para los lenguajes de programación de su repositorio (`use-default-rulesets: true`). Para modificar los conjuntos de reglas habilitados:

- **Agregar conjuntos de reglas**: liste bajo `use-rulesets`
- **Deshabilitar conjuntos de reglas específicos**: liste bajo `ignore-rulesets`
- **Deshabilitar todos los conjuntos de reglas predeterminados**: establezca `use-default-rulesets: false`, luego liste los conjuntos de reglas deseados bajo `use-rulesets`

Para obtener la lista completa de conjuntos de reglas predeterminados, consulte [Reglas de Análisis de código estático (SAST)][6].

## Configurar SAST nativo de IA {#configure-ai-native-sast}

El SAST nativo de IA utiliza la misma configuración `sast` que otras reglas de Análisis de código estático y solo está disponible para escaneos alojados en Datadog. La configuración `sast` controla qué conjuntos de reglas de SAST nativo de IA se ejecutan; no habilita el escaneo alojado en Datadog ni otorga acceso al SAST nativo de IA.

Cuando el SAST nativo de IA está habilitado, sus conjuntos de reglas predeterminados se ejecutan para los lenguajes compatibles detectados en el repositorio. Los nombres de los conjuntos de reglas de SAST nativo de IA utilizan el formato `<language>-ai_sast`:

| Lenguaje | Conjunto de reglas |
| --- | --- |
| C# | `csharp-ai_sast` |
| C++ | `cpp-ai_sast` |
| Dart | `dart-ai_sast` |
| Elixir | `elixir-ai_sast` |
| Go | `go-ai_sast` |
| Java | `java-ai_sast` |
| JavaScript | `javascript-ai_sast` |
| Kotlin | `kotlin-ai_sast` |
| PHP | `php-ai_sast` |
| Python | `python-ai_sast` |
| Ruby | `ruby-ai_sast` |
| Rust | `rust-ai_sast` |
| Swift | `swift-ai_sast` |
| TypeScript | `typescript-ai_sast` |

Los ID de reglas SAST nativas de IA utilizan el formato `datadog/<rule-name>` (por ejemplo, `datadog/typescript-promptinjection`). Para apuntar a una regla SAST nativa de IA específica en `rule-configs` o en un comentario `no-dd-sa`, utilice el ID de regla completo, incluido el prefijo `datadog/`.

La configuración `use-default-rulesets` se aplica tanto a los conjuntos de reglas de SAST tradicional como a los de SAST nativo de IA. Si configura `use-default-rulesets: false`, incluya todos los conjuntos de reglas SAST tradicionales y nativos de IA que desee ejecutar. Por ejemplo, la siguiente configuración ejecuta los conjuntos de reglas de seguridad de Ruby y SAST nativo de IA:

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  use-default-rulesets: false
  use-rulesets:
    - ruby-security
    - ruby-ai_sast
{{< /code-block >}}

Para desactivar un conjunto de reglas SAST nativo de IA específico mientras conserva los otros conjuntos de reglas predeterminados, agréguelo a `ignore-rulesets`:

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  use-default-rulesets: true
  ignore-rulesets:
    - ruby-ai_sast
{{< /code-block >}}

## Formato de configuración {#configuration-format}

El siguiente formato de configuración se aplica a todas las ubicaciones de configuración: nivel de organización, nivel de repositorio y nivel de repositorio (archivo).

El archivo de configuración debe comenzar con una clave `schema-version`, seguida de una clave `sast` que contenga la configuración de análisis. La configuración está estructurada como se muestra a continuación:

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  use-default-rulesets: true
  use-rulesets:
    - ruleset-name
  ignore-rulesets:
    # Always ignore these rulesets (even if it is a default ruleset or listed in `use-rulesets`)
    - ignored-ruleset-name
  ruleset-configs:
    ruleset-name:
      # Only apply this ruleset to the following paths/files
      only-paths:
        - "path/example"
        - "**/*.file"
      # Do not apply this ruleset in the following paths/files
      ignore-paths:
        - "path/example/directory"
        - "**/config.file"
      rule-configs:
        rule-name:
          # Only apply this rule to the following paths/files
          only-paths:
            - "path/example"
            - "**/*.file"
          # Do not apply this rule to the following paths/files
          ignore-paths:
            - "path/example/directory"
            - "**/config.file"
          arguments:
            # Set the rule's argument to value.
            argument-name: value
          severity: ERROR
          category: CODE_STYLE
        rule-name:
          arguments:
            # Set different argument values in different subtrees
            argument-name:
              # Set the rule's argument to value_1 by default (root path of the repo)
              /: value_1
              # Set the rule's argument to value_2 for specific paths
              path/example: value_2
  global-config:
    # Only analyze the following paths/files
    only-paths:
      - "path/example"
      - "**/*.file"
    # Do not analyze the following paths/files
    ignore-paths:
      - "path/example/directory"
      - "**/config.file"
    use-gitignore: true
    ignore-generated-files: true
    max-file-size-kb: 200
{{< /code-block >}}

La clave `sast` se introdujo en `schema-version: v1.0` y admite los siguientes campos:

| **Propiedad** | **Tipo** | **Descripción** | **Predeterminado** | **Mínimo `schema-version`** |
| --- | --- | --- | --- | --- |
| `use-default-rulesets` | Booleano | Si se deben habilitar los conjuntos de reglas predeterminados de Datadog. | `true` | `v1.0` |
| `use-rulesets` | Matriz | Una lista de nombres de conjuntos de reglas para habilitar. | Ninguno | `v1.0` |
| `ignore-rulesets` | Matriz | Una lista de nombres de conjuntos de reglas para deshabilitar. Tiene prioridad sobre `use-rulesets` y `use-default-rulesets`. | Ninguno | `v1.0` |
| `ruleset-configs` | Objeto | Un mapa del nombre del conjunto de reglas a su configuración. | Ninguno | `v1.0` |
| `global-config` | Objeto | Configuración global para el repositorio. | Ninguno | `v1.0` |

## Configuración del conjunto de reglas {#ruleset-configuration}

Cada entrada en el mapa `ruleset-configs` configura un conjunto de reglas específico. No es necesario que un conjunto de reglas aparezca en `use-rulesets` para que se aplique su configuración; la configuración se utiliza siempre que el conjunto de reglas esté habilitado, incluso a través de `use-default-rulesets`.

| **Propiedad** | **Tipo** | **Descripción** | **Predeterminado** | **Mínimo `schema-version`** |
| --- | --- | --- | --- | --- |
| `only-paths` | Array | Rutas de archivo o glob patterns. Solo los archivos que coinciden con estos patrones se procesan para este conjunto de reglas. | Ninguno | `v1.0` |
| `ignore-paths` | Matriz | Rutas de archivo o patrones glob para excluir del análisis para este conjunto de reglas. | Ninguno | `v1.0` |
| `rule-configs` | Objeto | Un mapa del nombre de la regla a su configuración. | Ninguno | `v1.0` |

## Configuración de regla {#rule-configuration}

Cada entrada en el mapa `rule-configs` de un ruleset configura una regla específica:

| **Propiedad** | **Tipo** | **Descripción** | **Predeterminado** | **Mínimo `schema-version`** |
| --- | --- | --- | --- | --- |
| `only-paths` | Array | Rutas de archivo o glob patterns. La regla se aplica solo a los archivos que coinciden con estos patrones. | Ninguno | `v1.0` |
| `ignore-paths` | Array | Rutas de archivo o glob patterns para excluir. La regla no se aplica a los archivos que coinciden con estos patrones. | Ninguno | `v1.0` |
| `arguments` | Objeto | Parámetros y valores para la regla. Los valores pueden ser escalares o definirse por ruta. | Ninguno | `v1.0` |
| `severity` | Cadena u objeto | La gravedad de la regla. Valores válidos: `ERROR`, `WARNING`, `NOTICE`, `NONE`. Puede ser un valor único o definirse por ruta. | Ninguno | `v1.0` |
| `category` | Cadena | La categoría de la regla. Valores válidos: `BEST_PRACTICES`, `CODE_STYLE`, `ERROR_PRONE`, `PERFORMANCE`, `SECURITY`. | Ninguno | `v1.0` |

## Configuración de argumento y gravedad {#argument-and-severity-configuration}

Los argumentos y la gravedad se pueden definir en uno de dos formatos:

1. **Valor único:** Se aplica a todo el repositorio.

   {{< code-block lang="yaml" >}}
   arguments:
     argument-name: value
   severity: ERROR
   {{< /code-block >}}

2. **Asignación por ruta:** Valores diferentes para subárboles diferentes. Se aplica el prefijo de ruta coincidente más largo. Use `/` como valor predeterminado general.

   {{< code-block lang="yaml" >}}
   arguments:
     argument-name:
       /: value_default
       path/example: value_specific
   severity:
     /: WARNING
     path/example: ERROR
   {{< /code-block >}}

   | **Clave** | **Tipo** | **Descripción** | **Predeterminado** |
   | --- | --- | --- | --- |
   | `/` | Cualquiera | El valor predeterminado cuando no coincide ninguna ruta específica. | None |
   | `specific path` | Cualquiera | El valor para archivos que coinciden con la ruta o el patrón glob especificado. | None |

El campo `category` acepta un único valor de cadena para todo el repositorio.

## Configuración global {#global-configuration}

El objeto `global-config` controla la configuración de todo el repositorio:

| **Propiedad** | **Tipo** | **Descripción** | **Predeterminado** | **Mínimo `schema-version`** |
| --- | --- | --- | --- | --- |
| `only-paths` | Array | Rutas de archivo o glob patterns. Solo se analizan los archivos que coinciden. | Ninguno | `v1.0` |
| `ignore-paths` | Array | Rutas de archivo o glob patterns para excluir. Los archivos que coinciden no se analizan. | Ninguno | `v1.0` |
| `use-gitignore` | Booleano | Si se deben incluir entradas del archivo `.gitignore` en `ignore-paths`. | `true` | `v1.0` |
| `ignore-generated-files` | Booleano | Si se deben incluir patrones de archivos generados comunes en `ignore-paths`. | `true` | `v1.0` |
| `max-file-size-kb` | Number | Tamaño máximo de archivo (en kB) para analizar. Los archivos más grandes se ignoran. | `200` | `v1.0` |

Ejemplo de configuración:

Debido a que este ejemplo deshabilita los conjuntos de reglas predeterminados, el ejemplo incluye explícitamente `python-ai_sast` para conservar SAST nativo de IA para Python:

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  use-default-rulesets: false
  use-rulesets:
    - python-best-practices
    - python-security
    - python-code-style
    - python-inclusive
    - python-django
    - python-ai_sast
    - custom-python-ruleset
  ruleset-configs:
    python-code-style:
      rule-configs:
        max-function-lines:
          # Do not apply the rule max-function-lines to the following files
          ignore-paths:
            - "src/main/util/process.py"
            - "src/main/util/datetime.py"
          arguments:
            # Set the max-function-lines rule's threshold to 150 lines
            max-lines: 150
          # Override this rule's severity
          severity: NOTICE
        max-class-lines:
          arguments:
            # Set different thresholds for the max-class-lines rule in different subtrees
            max-lines:
              # Set the rule's threshold to 200 lines by default (root path of the repo)
              /: 200
              # Set the rule's threshold to 100 lines in src/main/backend
              src/main/backend: 100
          # Override this rule's severity with different values in different subtrees
          severity:
            # Set the rule's severity to NOTICE by default
            /: NOTICE
            # Set the rule's severity to NONE in tests/
            tests: NONE
    python-django:
      # Only apply the python-django ruleset to the following paths
      only-paths:
        - "src/main/backend"
        - "src/main/django"
      # Do not apply the python-django ruleset in files matching the following pattern
      ignore-paths:
        - "src/main/backend/util/*.py"
  global-config:
    # Only analyze source files
    only-paths:
      - "src/main"
      - "src/tests"
      - "**/*.py"
    # Do not analyze third-party files
    ignore-paths:
      - "lib/third_party"
{{< /code-block >}}

## Configuración heredada {#legacy-configuration}

El Análisis de código estático (SAST) de Datadog utilizaba anteriormente un archivo de configuración (`static-analysis.datadog.yml`) y un esquema diferentes. Este esquema está obsoleto y no recibe nuevas actualizaciones, pero está [documentado][25] en el repositorio `datadog-static-analyzer`.

Si ambos archivos están presentes, `code-security.datadog.yaml` tiene prioridad sobre `static-analysis.datadog.yml`.

### Ignorar violaciones {#ignoring-violations}

#### Ignorar para un repositorio {#ignore-for-a-repository}

Agregue una configuración de regla en su archivo `code-security.datadog.yaml`. El siguiente ejemplo ignora la regla `javascript-express/reduce-server-fingerprinting` para todos los directorios.

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  ruleset-configs:
    javascript-express:
      rule-configs:
        reduce-server-fingerprinting:
          ignore-paths:
            - "**"
{{< /code-block >}}

#### Ignorar para un archivo o directorio {#ignore-for-a-file-or-directory}

Agregue una configuración de regla en su archivo `code-security.datadog.yaml`. El siguiente ejemplo ignora la regla `javascript-express/reduce-server-fingerprinting` para un archivo específico. Para obtener más información sobre cómo ignorar por ruta, consulte [Personalice su configuración ](#customize-your-configuration).

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  ruleset-configs:
    javascript-express:
      rule-configs:
        reduce-server-fingerprinting:
          ignore-paths:
            - "ad-server/src/app.js"
{{< /code-block >}}

#### Ignorar para una instancia específica {#ignore-for-a-specific-instance}

Para ignorar una instancia específica de una violación, comente `no-dd-sa` sobre la línea de código. Las violaciones suprimidas con `no-dd-sa` se muestran como **suprimidas**, en lugar de omitirse por completo, para que pueda buscarlas y auditarlas.

En la [página de Repositorios][1], las violaciones suprimidas aparecen con `is_suppressed: true`. En el [explorador de vulnerabilidades][2], aparecen con `status: muted` y `workflow.mute.reason: muted_in_code`.

Por ejemplo, en el siguiente fragmento de código Python, la línea `foo = 1` se suprimiría en los análisis de Static Code Analysis.

{{< code-block lang="python" >}}
#no-dd-sa
foo = 1
bar = 2
{{< /code-block >}}

También puede usar `no-dd-sa` para suprimir solo una regla en particular, en lugar de suprimir todas las reglas. Para hacerlo, especifique el nombre de la regla que desea suprimir en lugar de `<rule-name>` usando esta plantilla:

`no-dd-sa:<rule-name>`

Por ejemplo, en el siguiente fragmento de código JavaScript, la línea `my_foo = 1` se suprime solo para la regla `javascript-code-style/assignment-name`, pero todas las demás reglas siguen analizándola.

{{< code-block lang="javascript" >}}
// no-dd-sa:javascript-code-style/assignment-name
my_foo = 1
myBar = 2
{{< /code-block >}}

[1]: https://app.datadoghq.com/security/code-security/repositories
[2]: https://app.datadoghq.com/security/code-security/sca
[6]: /es/security/code_security/static_analysis/static_analysis_rules
[25]: https://github.com/DataDog/datadog-static-analyzer/blob/main/doc/legacy_config.md
[26]: /es/security/code_security/guides/configuration/