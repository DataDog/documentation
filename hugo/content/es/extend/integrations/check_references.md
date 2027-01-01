---
aliases:
- /es/developers/integrations/check_references/
description: Obtenga información sobre los diversos activos que deben incluirse al
  preparar una integración de Datadog.
further_reading:
- link: https://github.com/DataDog/documentation/blob/master/CONTRIBUTING.md
  tag: Código fuente
  text: Pautas de contribución para el sitio de documentación
- link: /extend/integrations/
  tag: Documentación
  text: Obtenga información sobre cómo crear una integración basada en Agent o en
    una API
- link: /extend/integrations/api_integration/
  tag: Documentación
  text: Obtenga información sobre el uso de OAuth para integraciones basadas en API
title: Referencia de activos de integración
---
## Descripción general {#overview}

Esta página lo guía a través de los archivos que debe completar para crear una oferta en la página [**Integrations**][12] o en la página [**Marketplace**][9]. 

<div class="alert alert-info">Algunos archivos se aplican solo a integraciones heredadas que <em>no</em> se crearon con Integration Developer Platform.</div>

## Archivo de configuración {#configuration-file}

Al preparar una nueva integración, debe incluir una configuración de ejemplo que contenga las opciones necesarias y los valores predeterminados razonables. El archivo de configuración de ejemplo, que en este caso se encuentra en `<CHECK_NAME>/datadog_checks/<CHECK_NAME>/data/conf.yaml.example`, tiene dos elementos de nivel superior: `init_config` y `instances`. 

La configuración en `init_config` se aplica a la integración de forma global y se utiliza en cada instanciación de la integración, mientras que todo lo que se encuentra dentro de `instances` es específico para una instanciación determinada.

Los bloques de configuración en cualquiera de las secciones adoptan la siguiente forma:

```yaml
## @<COMMAND> [- <ARGS>]
## <DESCRIPTION LINE 1>
## <DESCRIPTION LINE 2>
#
<KEY>: <VALUE>
```

Los bloques de configuración siguen algunas pautas:

- Las descripciones no deben estar vacías.
- Siga siempre este formato: `<THIS_IS_A_PLACEHOLDER>` para los marcadores de posición. Para obtener más información, consulte las [pautas de contribución del sitio de documentación][1].
- Los parámetros obligatorios **no** están comentados de forma predeterminada.
- Todos los parámetros opcionales están comentados de forma predeterminada.
- Si un marcador de posición tiene un valor predeterminado para una integración (como el punto de conexión de estado de una integración), se puede usar en lugar de un marcador de posición genérico.

### `@param` especificación {#param-specification}

Puede usar el comando `@param` para describir bloques de configuración y proporcionar documentación para su configuración. 

`@param` se implementa utilizando una de las siguientes formas:

```text
@param <name> - <type> - required
@param <name> - <type> - optional
@param <name> - <type> - optional - default: <defval>
```

**Argumentos**:

- `name`: El nombre del parámetro, como `search_string` (obligatorio).
- `type`: El tipo de datos para el valor del parámetro (obligatorio).
          Los valores posibles incluyen los siguientes: _boolean_, _string_, _integer_, _double_, _float_, _dictionary_, _list\*_ y _object\*_.
- `defval`: Valor predeterminado para el parámetro; puede estar vacío (opcional).

`list` y las variables `object` ocupan un tramo de varias líneas y tienen reglas especiales.

- En un `list`, los elementos individuales no se documentan con la especificación `@param`.
- En un `object`, puede elegir documentar los elementos individualmente con la especificación `@param` o tener una descripción común de nivel superior que siga la especificación del objeto en sí.

### Parámetros opcionales {#optional-parameters}

Un parámetro opcional debe estar comentado de forma predeterminada. Antes de cada línea del tramo que ocupa el parámetro, agregue `#` con la misma sangría que la especificación `@param`.

### Comentarios de bloque {#block-comments}

Puede agregar un comentario de bloque en cualquier parte del archivo de configuración con las siguientes reglas:

- Los comentarios comienzan con `##`.
- Los comentarios deben tener sangría como cualquier variable (el guion no cuenta).

Para obtener más información sobre la sintaxis YAML, consulte el [artículo de Wikipedia sobre YAML][2]. También puede explorar [Online YAML Parser][3].

## Archivo de manifiesto {#manifest-file}

Cada oferta en la página [**Integrations**][4] o en la página [**Marketplace**][11] contiene un archivo `manifest.json` que define los parámetros operativos, el posicionamiento dentro del ecosistema más amplio de integraciones de Datadog y metadatos adicionales.

{{% integration-assets-reference %}}

### Etiquetas de clasificador {#classifier-tags}

Puede establecer varias categorías y definir los tipos de datos enviados o consultados para la integración mediante el parámetro `classifier_tags`.

Puede encontrar la lista completa de etiquetas de clasificador para el archivo `manifest.json` a continuación: 

{{< integration_categories >}}

## Archivo de verificación de servicio {#service-check-file}

El archivo `service_check.json` describe las verificaciones de servicio realizadas por la integración.

Puede encontrar la lista completa de atributos obligatorios para el archivo `service_checks.json` a continuación: 

| Atributo       | Descripción                                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `agent_version` | Versión mínima compatible de Agent.                                                                                           |
| `integration`   | El nombre de la integración que emite esta verificación de servicio. Debe ser el `tile.title` no normalizado de `manifest.json`.   |
| `check`         | Nombre de la verificación de servicio. Debe ser único.                                                                              |
| `statuses`      | Lista de los diferentes estados de la verificación, para elegir entre `ok`, `warning` y `critical`. `unknown` también es una posibilidad.   |
| `groups`        | [Etiquetas][8] enviadas con la verificación de servicio.                                                                                     |
| `name`          | Nombre mostrado de la verificación de servicio. El nombre mostrado debe ser autoexplicativo y único en todas las integraciones.       |
| `description`   | Descripción de la verificación de servicio.                                                                                           |


## Archivo de metadatos de métricas {#metrics-metadata-file}

El archivo `metadata.csv` describe todas las métricas que la integración puede recolectar.

Puede encontrar la lista completa de atributos obligatorios y opcionales para el archivo `metadata.csv` a continuación: 

| Nombre de columna     | Obligatorio u opcional | Descripción                                                                                                                                                                                                                                                                                                                             |
| --------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `metric_name`   | Obligatorio          | Nombre de la métrica.                                                                                                                                                                                                                                                                                                                     |
| `metric_type`   | Obligatorio          | El tipo de la métrica, el cual determina cómo Datadog procesa y almacena los datos. Para obtener una lista completa de los tipos admitidos, consulte [Tipos de Datadog en la aplicación][6].                                                                                                                                                                                                                                                                                                                |
| `interval`      | Opcional           | El intervalo de recolección de la métrica en segundos.                                                                                                                                                                                                                                                                                            |
| `unit_name`     | Opcional           | Unidad de la métrica. Para obtener una lista completa de las unidades admitidas, consulte [Unidades de métricas][7].                                                                                                                                                                                                                                                                              |
| `per_unit_name` | Opcional           | Si existe una subdivisión de unidad, como `request per second`.                                                                                                                                                                                                                                                                               |
| `description`   | Opcional           | Descripción de la métrica.                                                                                                                                                                                                                                                                                                              |
| `orientation`   | Obligatorio          | Establezca en `1` si la métrica debe aumentar, como en el caso de `myapp.turnover`. Establezca en `0` si las variaciones de la métrica son irrelevantes. Establezca en `-1` si la métrica debe disminuir, como en el caso de `myapp.latency`.                                                                                                                                                         |
| `integration`   | Obligatorio          | El nombre de la integración que emite la métrica. Debe ser la versión normalizada de `tile.title` del archivo `manifest.json`. Cualquier carácter que no sea una letra, un guion bajo, un guion o un número se convierte en un guion bajo. Por ejemplo: `Openstack Controller` -> `openstack_controller`, `ASP.NET` -> `asp_net` y `CRI-o` -> `cri-o`. |
| `short_name`    | Obligatorio          | Una versión abreviada y legible por humanos del nombre de la métrica. No repita el nombre de la integración. Por ejemplo, `postgresql.index_blocks_hit` debe abreviarse a `idx blks hit`.                                                                                                                                                                                                                                                                                                     |
| `curated_metric`| Opcional           | Marca qué métricas de una integración son destacables para un tipo determinado (se aceptan tanto `cpu` como `memory`). Estas se muestran en la interfaz de usuario por encima de las otras métricas de integración. |
| `sample_tags` | Opcional           | Lista de etiquetas de ejemplo asociadas con la métrica, separadas por comas (sin espacios) y encerradas entre comillas. Por ejemplo, `"host,region,deployment"`. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/documentation/blob/master/CONTRIBUTING.md#code-substitution
[2]: https://en.wikipedia.org/wiki/YAML
[3]: http://yaml-online-parser.appspot.com/
[4]: https://docs.datadoghq.com/es/integrations/
[5]: https://www.uuidgenerator.net
[6]: https://docs.datadoghq.com/es/metrics/types/?tab=distribution#submission-types-and-datadog-in-app-types
[7]: https://docs.datadoghq.com/es/metrics/units/#unit-list
[8]: https://docs.datadoghq.com/es/getting_started/tagging/
[9]: https://app.datadoghq.com/marketplace/
[10]: https://docs.datadoghq.com/es/extend/datadog_apps/
[11]: https://docs.datadoghq.com/es/extend/integrations/marketplace_offering
[12]: https://app.datadoghq.com/integrations