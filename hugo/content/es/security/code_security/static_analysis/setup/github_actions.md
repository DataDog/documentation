---
aliases:
- /es/continuous_integration/static_analysis/github_actions
- /es/static_analysis/github_actions
- /es/security/code_security/static_analysis/github_actions
description: Utilice Datadog y GitHub para ejecutar trabajos de Static Code Analysis
  en una canalización de CI.
title: Static Code Analysis y GitHub Actions
---
## Descripción general {#overview}

Ejecute un trabajo de [Datadog Static Code Analysis][1] como una acción en sus flujos de trabajo de GitHub Action. Esta acción encapsula [Datadog Static Analyzer][8],
lo ejecuta en su base de código y carga los resultados en Datadog.

## Flujo de trabajo {#workflow}

Cree un archivo en `.github/workflows` para ejecutar un trabajo de Datadog Static Code Analysis.

El siguiente es un archivo de flujo de trabajo de muestra.

```yaml
name: Datadog Static Code Analysis
on: [push]

permissions:
  contents: read

jobs:
  static-analysis:
    runs-on: ubuntu-latest
    name: Datadog Static Analyzer
    steps:
      - name: Checkout
        uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
      - name: Check code meets quality and security standards
        id: datadog-static-analysis
        uses: DataDog/datadog-static-analyzer-github-action@8340f18875fcefca86844b5f947ce2431387e552 # v3.0.0
        with:
          dd_app_key: ${{ secrets.DD_APP_KEY }}
          dd_api_key: ${{ secrets.DD_API_KEY }}
          dd_site: "datadoghq.com"
          cpu_count: 2
          enable_performance_statistics: false
```

Usted **debe** establecer su clave de API de Datadog y su clave de aplicación como [secretos en su repositorio de GitHub][4], ya sea a nivel de organización o de repositorio. Asegúrese de agregar el contexto `code_analysis_read` a su clave de aplicación de Datadog. Para obtener más información, consulte [API and Application Keys][2].

Asegúrese de reemplazar `dd_site` con el [sitio de Datadog que está utilizando][3].

<div id="unsupported-trigger" class="alert alert-danger">
La ejecución de un trabajo de Datadog Static Code Analysis como una acción solo admite el <code>push</code> activador de evento. Otros activadores de eventos (<code>pull_request</code>, etc.) no son compatibles.
</div>

## Entradas {#inputs}

Puede establecer los siguientes parámetros para Static Code Analysis.

| Nombre         | Descripción                                                                                                                                             | Requerido | Predeterminado         |
|--------------|---------------------------------------------------------------------------------------------------------------------------------------------------------|----------|-----------------|
| `dd_api_key` | Su clave de API de Datadog. Esta clave es creada por su [organización de Datadog][2] y debe almacenarse como un [secreto][2].                                      | Sí     |                 |
| `dd_app_key` | Su clave de aplicación de Datadog. Esta clave es creada por su [organización de Datadog][2] y debe almacenarse como un [secreto][4].                              | Sí     |                 |
| `dd_site`    | El [Datadog site][3] al que se enviará la información.                                                                                                           | No      | `datadoghq.com` |
| `cpu_count`  | Establezca el número de CPU que utilizará el analizador.                                                                                                         | No      | `2`             |
| `enable_performance_statistics` | Obtenga las estadísticas de tiempo de ejecución de los archivos analizados.                                                                                                   | No      | `false`         |
| `debug`      | Permite que el analizador imprima registros adicionales útiles para la depuración. Para habilitarlo, establézcalo en `yes`.                                                                  | No      | `no`            |
| `subdirectory` | Un patrón de subdirectorio o glob (o patrones de subdirectorio delimitados por espacios) a los que debe limitarse el análisis. Por ejemplo: "src" o "src packages". | `false` |                 |
| `diff_aware` | Habilitar el [modo de escaneo con reconocimiento de diferencias][5].                                                                                                                   | No      | `true`          |

### Notas {#notes}

1. El escaneo con reconocimiento de diferencias solo escanea los archivos modificados por un commit al analizar ramas de funcionalidades. El reconocimiento de diferencias está habilitado de forma predeterminada. Para deshabilitar el escaneo con reconocimiento de diferencias, establezca el parámetro `diff_aware` de la acción de GitHub en `false`.

## Personalización de reglas {#customizing-rules}

De forma predeterminada, [Datadog Static Analyzer][8] detecta los lenguajes de su base de código y utiliza los conjuntos de reglas predeterminados para analizar
su base de código.

Agregue un archivo `code-security.datadog.yaml` al directorio raíz de su repositorio para definir qué conjuntos de reglas utilizar. Por ejemplo:

```yaml
schema-version: v1.0
sast:
  use-default-rulesets: false
  use-rulesets:
    - <ruleset-name>
    - <ruleset-name>
```

Consulte la [documentación de Datadog][6] para obtener una lista completa de los conjuntos de reglas.

La configuración del repositorio también se utiliza para los escaneos alojados por Datadog. Establecer `use-default-rulesets: false` deshabilita los conjuntos de reglas predeterminados de AI-native SAST, así como los conjuntos de reglas tradicionales de SAST. Para mantener AI-native SAST habilitado, conserve los conjuntos de reglas predeterminados o incluya los conjuntos de reglas `<language>-ai_sast` aplicables en `use-rulesets`. Consulte [Configurar AI-native SAST][9] para obtener más información.

### Ejemplo para Python {#example-for-python}

Aquí hay un ejemplo para repositorios basados en Python:

```yaml
schema-version: v1.0
sast:
  use-default-rulesets: false
  use-rulesets:
    - python-code-style
    - python-best-practices
    - python-inclusive
```


## Otras GitHub Actions útiles {#other-useful-github-actions}

Datadog Software Composition Analysis (SCA) también ofrece la capacidad de analizar sus dependencias
y detectar vulnerabilidades y licencias. Puede utilizar este producto con [`datadog-sca-github-action`][7].


<!-- ## Further Reading

Additional helpful documentation, links, and articles:

- [Learn about Code Security][1] -->

[1]: /es/security/code_security/
[2]: https://docs.datadoghq.com/es/account_management/api-app-keys/
[3]: https://docs.datadoghq.com/es/getting_started/site/
[4]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository
[5]: https://github.com/DataDog/datadog-static-analyzer/blob/main/README.md#diff-aware-scanning
[6]: /es/security/code_security/static_analysis/static_analysis_rules/
[7]: https://github.com/DataDog/datadog-sca-github-action
[8]: https://github.com/DataDog/datadog-static-analyzer
[9]: /es/security/code_security/static_analysis/configuration/#configure-ai-native-sast