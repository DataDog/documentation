---
aliases:
- /es/llm_observability/guide/experiments_api/
- /es/llm_observability/improve/experiments/api/
- /es/llm_observability/experiments/api/
description: Consulte la API HTTP de Offline Experiments de Agent Observability.
title: API de Offline Experiments
---
Como alternativa a [usar Offline Experiments de Agent Observability con el SDK de Python][1], puede usar la API HTTP de Offline Experiments para crear y ejecutar experimentos offline.

### Inicio rápido de Postman {#postman-quickstart}

Datadog recomienda encarecidamente importar la [colección de Postman de Offline Experiments][2] en [Postman][3]. La función {{< ui >}}View documentation{{< /ui >}} de Postman puede ayudarle a comprender mejor esta API.

### Formato de solicitud {#request-format}

| Campo | Tipo | Descripción |
| --------- | ---- | ----------- |
| `data`    | [Objeto: Data](#object-data) | El cuerpo de la solicitud está anidado dentro de un campo `data` de nivel superior.|

**Ejemplo**: Creación de un conjunto de datos

```json
{
  "data": {
    "type": "datasets",  # request type
    "attributes": {
        "name": "Dataset example",
        "description": "Description example"
    }
  }
}
```

### Formato de respuesta {#response-format}

| Campo | Tipo | Descripción |
| --------- | ---- | ----------- |
| `data`    | [Objeto: Data](#object-data) | El cuerpo de la solicitud de una API de experimentación está anidado dentro de un campo `data` de nivel superior.|
| `meta`    | [Objeto: Page](#object-page) | Atributos de paginación. |

**Ejemplo**: Recuperación de conjuntos de datos

```json
{
    "data": [
        {
            "id": "4ac5b6b2-dcdb-40a9-ab29-f98463f73b4z",
            "type": "datasets",
            "attributes": {
                "created_at": "2025-02-19T18:53:03.157337Z",
                "description": "Description example",
                "name": "Dataset example",
                "updated_at": "2025-02-19T18:53:03.157337Z"
            }
        }
    ],
    "meta": {
        "after": ""
    }
}
```

#### Objeto: Data {#object-data}

| Campo | Tipo | Descripción |
| --------- | ---- | ----------- |
| `id`    | string | El ID de una entidad de experimentación. <br/>**Nota**: Establezca su referencia de campo de ID en este nivel. |
| `type`    | string | Identifica el tipo de recurso que representa un objeto. Por ejemplo: `experiments`, `datasets`, etc. |
| `attributes` | json | Contiene todos los datos del recurso excepto el ID. |

#### Objeto: Page {#object-page}

| Campo | Tipo | Descripción |
| ----- | ---- | ----------- |
| `after` | string | El cursor que se debe usar para obtener los siguientes resultados, si los hay. Proporcione el parámetro de consulta `page[cursor]` en su solicitud para obtener los siguientes resultados. |


### API de proyectos {#projects-api}

**Tipo de solicitud**: `projects`

{{% collapse-content title="GET /api/v2/llm-obs/v1/projects" level="h4" expanded=false id="api-projects-get" %}}

Enumere todos los proyectos, ordenados por fecha de creación. Los proyectos creados más recientemente aparecen primero.

**Parámetros de consulta**

| Parámetro | Tipo | Descripción |
| ---- | ---- | --- |
| `filter[id]` | string | El ID de un proyecto para buscar. |
| `filter[name]` | string | El nombre de un proyecto para buscar. |
| `page[cursor]` | string | Enumere los resultados con un cursor proporcionado en la consulta anterior. |
| `page[limit]` | int | Limita el número de resultados. |

**Respuesta**

| Campo | Tipo | Descripción |
| ---- | ---- | --- |
| _dentro de [Data](#object-data)_ | [][Project](#object-project) | Lista de proyectos. |

#### Objeto: Project {#object-project}

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `id` | UUID | ID único del proyecto. Se establece en el campo de nivel superior `id` dentro del objeto [Data](#object-data). |
| `name` | string | Nombre único del proyecto. |
| `description` | string | Descripción del proyecto. |
| `created_at` | timestamp | Marca de tiempo que representa cuándo se creó el recurso. |
| `updated_at` | timestamp | Marca de tiempo que representa cuándo se actualizó el recurso por última vez. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/projects" level="h4" expanded=false id="api-projects-post" %}}

Crear un proyecto. Si existe un proyecto con el mismo nombre, la API devuelve el proyecto existente sin modificaciones.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `name` (_obligatorio_) | string | Nombre único del proyecto. |
| `description` | string | Descripción del proyecto. |

**Respuesta**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `id` | UUID | ID único del proyecto. Se establece en el campo de nivel superior `id` dentro del objeto [Data](#object-data). |
| `name` | string | Nombre único del proyecto. |
| `description` | string | Descripción del proyecto. |
| `created_at` | timestamp | Marca de tiempo que representa cuándo se creó el recurso. |
| `updated_at` | timestamp | Marca de tiempo que representa cuándo se actualizó el recurso por última vez. |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/projects/{project_id}" level="h4" expanded=false id="api-projects-patch" %}}

Actualizar parcialmente un objeto de proyecto. Especifique los campos que se actualizarán en la carga útil.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `name` | string | Nombre único del proyecto. |
| `description` | string | Descripción del proyecto. |

**Respuesta**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `id` | UUID | ID único del proyecto. Se establece en el campo de nivel superior `id` dentro del objeto [Data](#object-data). |
| `name` | string | Nombre único del proyecto. |
| `description` | string | Descripción del proyecto. |
| `created_at` | timestamp | Marca de tiempo que representa cuándo se creó el recurso. |
| `updated_at` | timestamp | Marca de tiempo que representa cuándo se actualizó el recurso por última vez. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/projects/delete" level="h4" expanded=false id="api-projects-delete" %}}

Eliminar uno o más proyectos.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `project_ids` (_obligatorio_) | []UUID | Lista de IDs de proyectos para eliminar. |

**Respuesta**

Cuerpo vacío en caso de éxito.

{{% /collapse-content %}}

### API de conjuntos de datos {#datasets-api}

**Tipo de solicitud**: `datasets`

{{% collapse-content title="GET /api/v2/llm-obs/v1/{project_id}/datasets" level="h4" expanded=false id="api-datasets-get" %}}

Listar todos los conjuntos de datos, ordenados por fecha de creación. Los conjuntos de datos creados más recientemente aparecen primero.

**Parámetros de consulta**

| Parámetro | Tipo | Descripción |
| ---- | ---- | --- |
| `filter[name]` | string | El nombre del conjunto de datos que se busca. |
| `filter[id]` | string | El ID del conjunto de datos que se busca. |
| `page[cursor]` | string | Listar los resultados mediante un cursor proporcionado en la consulta anterior. |
| `page[limit]` | int | Limita el número de resultados. |

**Respuesta**

| Campo | Tipo | Descripción |
| ---- | ---- | --- |
| _dentro de [Data](#object-data)_ | [][Dataset](#object-dataset) | Lista de conjuntos de datos. |

#### Objeto: Dataset {#object-dataset}

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `id` | string | ID único del conjunto de datos. Se establece en el campo de nivel superior `id` dentro del objeto [Data](#object-data). |
| `name` | string | Nombre único del conjunto de datos. |
| `description` | string | Descripción del conjunto de datos. |
| `metadata` | json | Metadatos arbitrarios de clave-valor asociados con el conjunto de datos. |
| `current_version` | int | El número de versión actual del conjunto de datos. Las versiones comienzan en 0 y se incrementan cuando se agregan o modifican registros. |
| `created_at` | timestamp | Marca de tiempo que representa cuándo se creó el recurso. |
| `updated_at` | timestamp | Marca de tiempo que representa cuándo se actualizó el recurso por última vez. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets" level="h4" expanded=false id="api-datasets-post" %}}

Cree un conjunto de datos. Si existe un conjunto de datos con el mismo nombre, la API devuelve el conjunto de datos existente sin modificaciones.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `name` (_obligatorio_) | string | Nombre único del conjunto de datos. |
| `description` | string | Descripción del conjunto de datos. |
| `metadata` | json | Metadatos arbitrarios de clave-valor asociados con el conjunto de datos. |

**Respuesta**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `id` | UUID | ID único para el conjunto de datos. Se establece en el campo de nivel superior `id` dentro del objeto [Data](#object-data). |
| `name` | string | Nombre único del conjunto de datos. |
| `description` | string | Descripción del conjunto de datos. |
| `metadata` | json | Metadatos arbitrarios de clave-valor asociados con el conjunto de datos. |
| `current_version` | int | El número de versión actual del conjunto de datos. Comienza en 0 para nuevos conjuntos de datos. |
| `created_at` | timestamp | Marca de tiempo que representa cuándo se creó el recurso. |
| `updated_at` | timestamp | Marca de tiempo que representa cuándo se actualizó el recurso por última vez. |

{{% /collapse-content %}}

{{% collapse-content title="GET /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records" level="h4" expanded=false id="api-datasets-list-records" %}}

Enumere todos los registros del conjunto de datos, ordenados por fecha de creación. Los registros creados más recientemente aparecen primero.

**Parámetros de consulta**

| Parámetro | Tipo | Descripción |
| ---- | ---- | --- |
| `filter[version]` | int | Enumere los resultados para una versión de conjunto de datos determinada. Si no se especifica, se utiliza la versión actual del conjunto de datos de forma predeterminada. Los números de versión comienzan en 0. |
| `page[cursor]` | string | Enumere los resultados con un cursor proporcionado en la consulta anterior. |
| `page[limit]` | int | Limita el número de resultados. |

**Notas**:
- Sin `filter[version]`, obtendrá registros solo de la **versión actual**, no de todas las versiones.
- Para recuperar registros de una versión histórica específica, utilice `filter[version]=N` donde N es el número de versión.
- Los números de versión comienzan en 0 cuando se crea un conjunto de datos.

**Respuesta**

| Campo | Tipo | Descripción |
| ---- | ---- | --- |
| _dentro de [Data](#object-data)_ | [][Record](#object-record) | Lista de registros del conjunto de datos. |

#### Objeto: Record {#object-record}

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `id` | string | ID único del registro. |
| `dataset_id` | string | ID único del conjunto de datos. |
| `input` | any (string, number, Boolean, object, array) | Datos que sirven como punto de partida para un experimento. |
| `expected_output` | any (string, number, Boolean, object, array) | Salida esperada. |
| `metadata` | json | Metadatos arbitrarios de clave-valor asociados con el registro. |
| `created_at` | timestamp | Marca de tiempo que representa cuándo se creó el recurso. |
| `updated_at` | timestamp | Marca de tiempo que representa cuándo se actualizó el recurso por última vez. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records" level="h4" expanded=false id="api-datasets-append-records" %}}

Agrega registros para un conjunto de datos determinado.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | --- |
| `records` (_obligatorio_) | [][RecordReq](#object-recordreq) | Lista de registros a crear. |

#### Objeto: RecordReq {#object-recordreq}

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `id` | string | ID de registro opcional proporcionado por el usuario. Debe tener 128 caracteres o menos y coincidir con `^[a-zA-Z0-9_\-\.]+$`. Si no se proporciona, el sistema genera uno automáticamente. Si el ID coincide con un registro existente, el registro existente se actualiza (semántica de upsert). |
| `input` (_obligatorio_) | any (string, number, Boolean, object, array) | Datos que sirven como punto de partida para un experimento. |
| `expected_output` | any (string, number, Boolean, object, array) | Salida esperada. |
| `metadata` | json | Metadatos arbitrarios de clave-valor asociados con el registro. |

**Respuesta**

| Campo | Tipo | Descripción |
| ---- | ---- | --- |
| `records` | [][Record](#object-record) | Lista de registros creados. |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}" level="h4" expanded=false id="api-datasets-patch" %}}

Actualice parcialmente un objeto de conjunto de datos. Especifique los campos a actualizar en la carga útil.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `name` | string | Nombre único del conjunto de datos. |
| `description` | string | Descripción del conjunto de datos. |
| `metadata` | json | Metadatos arbitrarios de clave-valor asociados con el conjunto de datos. |

**Respuesta**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `id` | UUID | ID único para el conjunto de datos. Se establece en el campo `id` de nivel superior dentro del objeto [Data](#object-data). |
| `name` | string | Nombre único del conjunto de datos. |
| `description` | string | Descripción del conjunto de datos. |
| `metadata` | json | Metadatos arbitrarios de clave-valor asociados con el conjunto de datos. |
| `current_version` | int | El número de versión actual del conjunto de datos. Las actualizaciones de solo metadatos no incrementan la versión. |
| `created_at` | timestamp | Marca de tiempo que representa cuándo se creó el recurso. |
| `updated_at` | timestamp | Marca de tiempo que representa cuándo se actualizó el recurso por última vez. |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records" level="h4" expanded=false id="api-datasets-update-records" %}}

Actualice parcialmente uno o más objetos de registro del conjunto de datos. Especifique los campos que se actualizarán en la carga útil.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `records` (_obligatorio_) | [][RecordUpdate](#object-recordupdate) | Lista de registros que se actualizarán. |

#### Objeto: RecordUpdate {#object-recordupdate}

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `id` (_obligatorio_) | string | Identificador único del registro. |
| `input` | any (string, number, Boolean, object, array) | Entrada actualizada. |
| `expected_output` | any (string, number, Boolean, object, array) | Salida esperada actualizada. |
| `metadata` | json | Metadatos actualizados. |

**Respuesta**

| Campo | Tipo | Descripción |
| ---- | ---- | --- |
| `records` | [][Record](#object-record) | Lista de registros actualizados. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets/delete" level="h4" expanded=false id="api-datasets-delete" %}}

Eliminar uno o más conjuntos de datos.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `dataset_ids` (_obligatorio_) | []UUID | Lista de identificadores de los conjuntos de datos que se eliminarán. |

**Respuesta**

Cuerpo vacío en caso de éxito.

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/{project_id}/datasets/{dataset_id}/records/delete" level="h4" expanded=false id="api-datasets-delete-records" %}}

Eliminar uno o más registros de un conjunto de datos.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `record_ids` (_obligatorio_) | []string | Lista de identificadores de los registros que se eliminarán. |

**Respuesta**

Cuerpo vacío en caso de éxito.

{{% /collapse-content %}}

### API de Offline Experiments {#offline-experiments-api}

**Tipo de solicitud**: `experiments`

{{% collapse-content title="GET /api/v2/llm-obs/v1/experiments" level="h4" expanded=false id="api-experiments-get" %}}

Listar todos los experimentos offline, ordenados por fecha de creación. Los experimentos offline creados más recientemente aparecen primero.

**Parámetros de consulta**

| Parámetro | Tipo | Descripción |
| ---- | ---- | --- |
| `filter[project_id]` (_obligatorio_ si no se proporciona el conjunto de datos) | string | El ID de un proyecto cuyos experimentos offline se desean recuperar. |
| `filter[dataset_id]` | string | El ID de un conjunto de datos cuyos experimentos offline se desean recuperar. |
| `filter[id]` | string | El ID o los ID de un experimento que se desea buscar. Para consultar varios experimentos offline, use `?filter[id]=<>&filter[id]=<>`. |
| `filter[experiment]` | cadena | Filtrar por el nombre lógico del experimento (el nombre de la canalización compartido por todas las ejecuciones de la misma canalización). Se puede combinar con `filter[project_id]` y `filter[dataset_id]`. |
| `filter[metadata]` | json (string) | Filtrar los experimentos offline cuyos metadatos contengan todos los pares clave-valor proporcionados. Debe ser una cadena que represente un objeto JSON válido (por ejemplo, `{"commit":"abc123","branch":"main"}`). Se puede combinar con `filter[experiment]` y otros filtros. |
| `filter[parent_experiment_id]` | string (UUID) | Filtrar los experimentos offline por el ID de su experimento padre (de referencia). Devuelve todos los experimentos offline que se ejecutaron en comparación con el experimento de referencia indicado. Se puede especificar varias veces: `?filter[parent_experiment_id]=<uuid1>&filter[parent_experiment_id]=<uuid2>`. |
| `page[cursor]` | string | Mostrar los resultados mediante un cursor proporcionado en la consulta anterior. |
| `page[limit]` | int | Limita el número de resultados. |

**Respuesta**

| Campo | Tipo | Descripción |
| ---- | ---- | --- |
| _dentro de [Data](#object-data)_ | [][Experiment](#object-experiment) | Lista de experimentos offline. |

#### Objeto: Experiment {#object-experiment}

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `id` | UUID | ID único del experimento. Se establece en el campo `id` de nivel superior dentro del objeto [Data](#object-data). |
| `project_id` | string | ID único del proyecto. |
| `dataset_id` | string | ID único del conjunto de datos. |
| `name` | string | Nombre único del experimento. |
| `description` | string | Descripción del experimento. |
| `metadata` | json | Metadatos arbitrarios de clave-valor asociados con el experimento. |
| `config` | json | Configuración utilizada al crear el experimento. |
| `created_at` | timestamp | Marca de tiempo que representa cuándo se creó el recurso. |
| `updated_at` | timestamp | Marca de tiempo que representa cuándo se actualizó el recurso por última vez. |
| `aggregate_data` | json | Métricas agregadas precalculadas para esta ejecución de experimento (distribuciones de puntuación de evaluación, costos de tokens, tasas de error). Siempre se completa cuando está disponible. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/experiments" level="h4" expanded=false id="api-experiments-post" %}}

Crear un experimento. Si existe un experimento con el mismo nombre, la API devuelve el experimento existente sin modificaciones.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `project_id` (_obligatorio_) | string | ID único del proyecto. |
| `dataset_id` (_obligatorio_) | string | ID único del conjunto de datos. |
| `dataset_version` | int | Versión del conjunto de datos. |
| `name` (_obligatorio_) | string | Nombre único del experimento. |
| `description` | string | Descripción del experimento. |
| `ensure_unique` | bool | Si `true`, Datadog genera un nuevo experimento con un nombre único en caso de conflicto. El valor predeterminado es `true`. |
| `metadata` | json | Metadatos arbitrarios de clave-valor asociados con el experimento. |
| `config` | json | Configuración utilizada al crear el experimento. |

**Respuesta**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `id` | UUID | ID único del experimento. Se establece en el campo `id` de nivel superior dentro del objeto [Data](#object-data). |
| `project_id` | string | ID único del proyecto. |
| `dataset_id` | string | ID único del conjunto de datos. |
| `name` | string | Nombre único del experimento. |
| `description` | string | Descripción del experimento. |
| `metadata` | json | Metadatos arbitrarios de clave-valor asociados con el experimento. |
| `config` | json | Configuración utilizada al crear el experimento. |
| `created_at` | timestamp | Marca de tiempo que representa cuándo se creó el recurso. |
| `updated_at` | timestamp | Marca de tiempo que representa cuándo se actualizó el recurso por última vez. |

{{% /collapse-content %}}

{{% collapse-content title="PATCH /api/v2/llm-obs/v1/experiments/{experiment_id}" level="h4" expanded=false id="api-experiments-patch" %}}

Actualizar parcialmente un objeto de experimento. Especifique los campos a actualizar en la carga útil.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `name` | string | Nombre único del experimento. |
| `description` | string | Descripción del experimento. |

**Respuesta**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `id` | UUID | ID único del experimento. Se establece en el campo `id` de nivel superior dentro del objeto [Data](#object-data). |
| `project_id` | string | ID único del proyecto. |
| `dataset_id` | string | ID único del conjunto de datos. |
| `name` | string | Nombre único del experimento. |
| `description` | string | Descripción del experimento. |
| `metadata` | json | Metadatos arbitrarios de clave-valor asociados con el experimento. |
| `config` | json | Configuración utilizada al crear el experimento. |
| `created_at` | timestamp | Marca de tiempo que representa cuándo se creó el recurso. |
| `updated_at` | timestamp | Marca de tiempo que representa cuándo se actualizó el recurso por última vez. |

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/experiments/delete" level="h4" expanded=false id="api-experiments-delete" %}}

Eliminar uno o más experimentos sin conexión.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `experiment_ids` (_obligatorio_) | []UUID | Lista de IDs de experimento a eliminar. |

**Respuesta**

Cuerpo vacío en caso de éxito.

{{% /collapse-content %}}

{{% collapse-content title="POST /api/v2/llm-obs/v1/experiments/{experiment_id}/events" level="h4" expanded=false id="api-experiments-events" %}}

Enviar eventos (tramos y métricas) para un experimento.

**Solicitud**

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `spans` | [][Tramo](#object-span) | Lista de tramos que capturan la ejecución de la tarea del experimento. |
| `metrics` | [][Métrica](#object-metric) | Lista de métricas de evaluación asociadas con los tramos. |

#### Objeto: Tramo {#object-span}

| Campo | Tipo | Descripción |
| ---- | ---- | ---- |
| `trace_id` | string | ID de traza. Debe ser diferente del valor `span_id`. |
| `span_id` | string | ID de tramo. Debe ser diferente del valor `trace_id`. |
| `project_id` | string | ID de proyecto. |
| `dataset_id` | string | ID de conjunto de datos. |
| `name` | string | Nombre del tramo (por ejemplo, nombre de la tarea). |
| `start_ns` | number | Hora de inicio del tramo en nanosegundos. |
| `duration` | number | Duración del tramo en nanosegundos. |
| `tags` | []string | Etiquetas para asociar con el tramo (por ejemplo, modelo). |
| `status` | string | Estado del tramo (por ejemplo, `ok`). |
| `meta.input` | json | Carga útil de entrada asociada con el tramo. |
| `meta.output` | json | Carga útil de salida asociada con el tramo. |
| `meta.expected_output` | json | Salida esperada para el tramo. |
| `meta.error` | object | Detalles del error: `message`, `stack`, `type`. |

#### Objeto: Métrica {#object-metric}

| Campo               | Tipo     | Descripción                                              |
|---------------------|----------|----------------------------------------------------------|
| `span_id`           | string   | ID de tramo asociado.                                      |
| `metric_type`       | string   | Tipo de métrica. Uno de: `score`, `categorical`, `boolean`, `json`. |
| `timestamp_ms`      | number   | Marca de tiempo UNIX en milisegundos.                          |
| `label`             | string   | Etiqueta de métrica (nombre del evaluador).                           |
| `score_value`       | number   | Valor de puntuación (cuando `metric_type` es `score`).             |
| `higher_is_better`  | boolean  | Dirección de puntuación opcional (cuando `metric_type` es `score`). Establezca el valor en `false` cuando los valores más bajos sean mejores, o en `true` cuando los valores más altos sean mejores. |
| `categorical_value` | string   | Valor categórico (cuando `metric_type` es `categorical`). |
| `boolean_value`     | boolean  | Valor booleano (cuando `metric_type` es `boolean`).         |
| `json_value`        | json     | Valor JSON (cuando `metric_type` es `json`).               |
| `metadata`          | json     | Metadatos arbitrarios de clave-valor asociados con la métrica. |
| `metric_source`     | string   | Fuente opcional de la métrica. Uno de: `custom`, `summary` (el valor predeterminado es `custom`). |
| `error.message`     | string   | Mensaje de error opcional para la métrica.                   |
| `reasoning`         | string   | Explicación opcional para la métrica.                     |
| `assessment`        | string   | Evaluación opcional. Uno de: `pass`, `fail`.             |
| `tags`              | []string | Etiquetas para asociar con la métrica.                       |

**Respuesta**

Cuerpo vacío en caso de éxito.

{{% /collapse-content %}}

[1]: /es/llm_observability/guide/offline_experiments
[2]: https://github.com/DataDog/llm-observability/tree/main/experiments
[3]: https://www.postman.com/