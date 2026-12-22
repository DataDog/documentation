---
aliases:
- /es/metrics/guide/agent-filtering-for-dogstatsd-custom-metrics/
- /es/metrics/guide/agent-filtering-for-custom-metrics/
description: Filtre las métricas personalizadas no utilizadas en el Datadog Agent
  para reducir el volumen ingerido e indexado, o en el lado del servidor para reducir
  el volumen indexado.
further_reading:
- link: /metrics/custom_metrics/
  tag: Documentación
  text: Más información sobre Custom Metrics
- link: /account_management/billing/custom_metrics/?tab=countrate
  tag: Documentación
  text: Facturación de Custom Metrics
- link: /metrics/guide/tag-indexing-rules/
  tag: Documentación
  text: Tag Indexing Rules
- link: /metrics/metrics-without-limits/
  tag: Documentación
  text: Metrics without Limits™
- link: /metrics/catalog/
  tag: Documentación
  text: Metrics Catalog
- link: https://www.datadoghq.com/blog/custom-metrics-governance/
  tag: Blog
  text: Prácticas recomendadas para la gobernanza integral de Custom Metrics
title: Filtrado de Custom Metrics
---
{{< callout url="#" header="false" btn_hidden="true" >}}
El filtrado del lado del Agent y del lado del servidor para métricas personalizadas se encuentra en versión preliminar (Preview).
{{< /callout >}}

## Descripción general {#overview}

Utilice el filtrado de métricas para descartar métricas personalizadas no utilizadas o no deseadas. Usted gestiona las reglas de filtrado de forma centralizada en Datadog, y Datadog las aplica en dos puntos:

- **El filtrado del lado del Agent** descarta métricas de DogStatsD e integraciones del Agent en el Datadog Agent, antes de que el Agent las envíe a Datadog. Esto reduce tanto el volumen de métricas personalizadas ingeridas como indexadas.
- **El filtrado del lado del servidor** descarta métricas en la canalización de ingesta de Datadog, antes de que sean indexadas. Se aplica a métricas personalizadas de cualquier fuente, incluida la API. Esto reduce el volumen de métricas personalizadas indexadas, pero no el volumen ingerido.

Puede utilizar ambos tipos de filtrado juntos. El filtrado del lado del servidor cubre las métricas que aún llegan a Datadog. Por ejemplo, cubre métricas de Agents que no aplican reglas del lado del Agent y métricas que no pasan a través de un Agent. Para reducir tanto el volumen ingerido como el indexado, utilice el filtrado del lado del Agent para métricas de DogStatsD e integraciones del Agent.

La creación y actualización de reglas de filtrado requiere el permiso de RBAC [`metric_tags_write`][1]. Todos los usuarios pueden visualizar las reglas de filtrado.

## Requisitos previos para el filtrado del lado del Agent {#prerequisites-for-agent-side-filtering}

- Actualice a Datadog Agent v7.67.0 o superior.
    - Se recomienda usar la v7.70.0 o superior para filtrar métricas de DogStatsD.
    - Se requiere usar la v7.74.0 o superior para filtrar métricas de integraciones del Agent.
- Con los permisos [`org_management`][2], habilite [Remote Configuration][3] para su organización.
- Con los permisos [`api_keys_write`][4], habilite [capacidad de Remote Configuration en las claves de API][5] que utilizan sus Agents. Después de habilitar Remote Configuration en una clave de API, reinicie sus Agents para que el cambio surta efecto.

{{<img src="agent/remote_config/RC_Key_updated.png" alt="Botón Habilitar propiedades de clave de API con capacidad de Remote Configuration." width="90%" style="center">}}

## Crear una regla de filtrado de métricas {#create-a-metric-filtering-rule}

Puede crear una regla de filtrado de métricas desde la [página Metrics Settings][6] o la [página Metrics Catalog][7].

Las reglas del lado del Agent se aplican solo a los Agents que cumplen con los requisitos en la sección [Requisitos previos para el filtrado del lado del Agent](#prerequisites-for-agent-side-filtering). Las reglas del lado del servidor pueden filtrar métricas de otros Agents.

Las actualizaciones de las reglas del lado del Agent se implementan en los Agents en un plazo de entre 1 y 2 minutos.

### Crear una regla desde la página Metrics Settings {#create-a-rule-from-the-metrics-settings-page}

1. Haga clic en {{< ui >}}\+ Create Rule{{< /ui >}}.
2. Haga clic en {{< ui >}}Metric Name Filtering{{< /ui >}}.
3. Ingrese un nombre para la regla.
4. Seleccione las métricas para filtrar desde el menú desplegable {{< ui >}}Metrics to Filter{{< /ui >}}. Para agregar métricas desde un archivo CSV en su lugar, haga clic en {{< ui >}}Upload CSV{{< /ui >}}, seleccione el archivo y haga clic en {{< ui >}}Open{{< /ui >}}. Puede cargar varios archivos CSV.
5. Haga clic en {{< ui >}}Create Rules{{< /ui >}}.
6. Revise el cuadro de diálogo de confirmación y haga clic en {{< ui >}}Create Rules{{< /ui >}} nuevamente.

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/server-only-creation-form.png" alt="Formulario de regla de filtrado de Metric Name con un nombre de regla, una métrica seleccionada y un banner que indica que las métricas se filtrarán del lado del servidor." width="80%" style="center">}}

### Crear una regla desde la página Metrics Catalog {#create-a-rule-from-the-metrics-catalog-page}

1. Haga clic en {{< ui >}}Actions{{< /ui >}}.
2. Haga clic en {{< ui >}}Manage Metric Name Filtering Rules{{< /ui >}}.
3. Ingrese un nombre para la regla.
4. Seleccione las métricas para filtrar desde el menú desplegable {{< ui >}}Metrics to Filter{{< /ui >}}. Para agregar métricas desde un archivo CSV en su lugar, haga clic en {{< ui >}}Upload CSV{{< /ui >}}, seleccione el archivo y haga clic en {{< ui >}}Open{{< /ui >}}. Puede cargar varios archivos CSV.
5. Haga clic en {{< ui >}}Create Rules{{< /ui >}}.
6. Revise el cuadro de diálogo de confirmación y haga clic en {{< ui >}}Create Rules{{< /ui >}} nuevamente.

### Cómo crea Datadog reglas del lado del Agent y del lado del servidor {#how-datadog-creates-agent-side-and-server-side-rules}

Dependiendo de su entorno, Datadog crea una o dos reglas:

- **Una regla**: Solo una regla del lado del servidor. Datadog crea una regla cuando su entorno no tiene habilitada Remote Configuration o no ejecuta el Datadog Agent.
- **Dos reglas**: Una regla del lado del Agent y una regla del lado del servidor, que comparten el mismo nombre. La regla del lado del servidor incluye todos los nombres de métricas que seleccionó. La regla del lado del Agent incluye los nombres de métricas seleccionados hasta el límite de 10 000 nombres del lado del Agent. Las métricas que exceden ese límite se filtran solo en el lado del servidor.

Por ejemplo, si selecciona 20 000 nombres de métricas:

- La regla del lado del Agent incluye 10 000 nombres de métricas.
- La regla del lado del servidor incluye los 20 000 nombres de métricas.

Los 10 000 nombres de métricas que solo están en la regla del lado del servidor todavía se ingieren, pero se filtran antes de la indexación.

<!-- SCREENSHOT: Confirmation dialog for a two-rule create -->

### Verifique las reglas creadas {#verify-the-created-rules}

Después de crear las reglas, confirme que cada regla incluya las métricas que espera. Si Datadog creó dos reglas, revise cada una. En la [página Metrics Settings][6], las reglas del lado del Agent están en {{< ui >}}Ingestion Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Agent){{< /ui >}}. Las reglas del lado del servidor están en {{< ui >}}Indexing Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Server Side){{< /ui >}}.

Para las reglas del lado del Agent, confirme también que la regla llegó a sus Agents:

1. En {{< ui >}}Active Rules{{< /ui >}}, expanda {{< ui >}}Ingestion Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Agent){{< /ui >}}.
2. Verifique el estado de implementación junto al nombre de la regla.
3. Haga clic en la regla para ver el porcentaje de Agents en los que se ha implementado la regla.

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/agent-deployment-status.png" alt="Sección Ingestion Controls de Metrics Settings con reglas del lado del Agent, cada una con el estado Deployed to all agents." style="center">}}

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/agent-coverage.png" alt="Detalles de una regla del lado del Agent que muestran el estado de implementación Deployed to all agents y un Agent coverage del 100 %." width="70%" style="center">}}

## Editar una regla de filtrado de métricas {#edit-a-metric-filtering-rule}

Puede editar una regla de filtrado de métricas desde la [página Metrics Settings][6]. La edición de una regla solo cambia esa regla. Si Datadog creó una regla del lado del Agent y una regla del lado del servidor con el mismo nombre, edite cada una para cambiar ambas.

1. En {{< ui >}}Active Rules{{< /ui >}}, expanda la sección del tipo de regla:
   - **Reglas del lado del Agent**: {{< ui >}}Ingestion Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Agent){{< /ui >}}
   - **Reglas del lado del servidor**: {{< ui >}}Indexing Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Server Side){{< /ui >}}
2. Haga clic en la regla para editarla.
3. Haga clic en {{< ui >}}Edit{{< /ui >}} en la esquina superior derecha.
4. Agregue métricas desde el menú desplegable {{< ui >}}Metrics to Filter{{< /ui >}}. Para agregar métricas desde un archivo CSV en su lugar, haga clic en {{< ui >}}Upload CSV{{< /ui >}}, seleccione el archivo y haga clic en {{< ui >}}Open{{< /ui >}}. Elimine cualquier métrica que ya no desee que la regla filtre.
5. Haga clic en {{< ui >}}Save{{< /ui >}}.
6. Revise el cuadro de diálogo de confirmación y haga clic en {{< ui >}}Filter Metrics{{< /ui >}}.

## Visualizar todas las reglas y métricas filtradas {#view-all-rules-and-filtered-metrics}

Puede visualizar todas sus reglas de filtrado y métricas filtradas desde la [página Metrics Settings][6].

### Visualizar todas las reglas de filtrado {#view-all-filtering-rules}

Para ver las reglas del lado del Agent, expanda {{< ui >}}Ingestion Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Agent){{< /ui >}} en {{< ui >}}Active Rules{{< /ui >}}. Para ver las reglas del lado del servidor, expanda {{< ui >}}Indexing Controls{{< /ui >}} > {{< ui >}}Metric Name Filtering (Server Side){{< /ui >}}.

Haga clic en una regla para abrir sus detalles, donde puede editarla o eliminarla.

### Visualizar todas las métricas filtradas {#view-all-filtered-metrics}

Seleccione la pestaña {{< ui >}}Filtered Metrics{{< /ui >}} en la barra lateral para ver una lista de todas sus métricas filtradas. Las columnas {{< ui >}}Agent Rules{{< /ui >}} y {{< ui >}}Server-Side Rules{{< /ui >}} enumeran las reglas que filtran cada métrica.

Haga clic en una regla en cualquiera de las columnas para editarla o eliminarla.

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/metric-with-agent-and-server-rules.png" alt="Tabla Filtered Metrics que muestra una métrica con una regla del lado de Agent en la columna Agent Rules y una regla del lado del servidor en la columna Server-Side Rules." style="center">}}

## Eliminar una regla de filtrado de métricas {#delete-a-metric-filtering-rule}

Puede eliminar reglas de filtrado de métricas desde la [página Metrics Settings][6].

**Nota**: Eliminar una regla no detiene el filtrado de una métrica si otra regla también la filtra. Para dejar de filtrar una métrica, elimine todas sus reglas asociadas, tanto del lado de Agent como del lado del servidor. Para encontrar las reglas adjuntas de una métrica, consulte [Visualizar todas las métricas filtradas](#view-all-filtered-metrics).

1. Haga clic en la regla que desea eliminar. Las reglas del lado de Agent están en {{< ui >}}Ingestion Controls{{< /ui >}} y las reglas del lado del servidor están en {{< ui >}}Indexing Controls{{< /ui >}}.
2. En la esquina superior derecha, abra el menú desplegable junto a {{< ui >}}Edit{{< /ui >}} y haga clic en {{< ui >}}Delete rule{{< /ui >}}.
3. En el cuadro de diálogo de confirmación, haga clic en {{< ui >}}Confirm{{< /ui >}}.

{{<img src="metrics/guide/agent_filtering_for_custom_metrics/delete-rule-menu.png" alt="Panel de detalles de la regla con el menú desplegable junto a Edit abierto, que muestra la opción Delete rule." style="center">}}

## Administre las reglas de filtrado del lado de Agent a través de la API {#manage-agent-side-filtering-rules-through-the-api}

<div class="alert alert-danger">Estos puntos de conexión están sujetos a cambios mientras el filtrado del lado del Agent para métricas personalizadas esté en versión preliminar.</div>

Estos endpoints administran únicamente el filtrado del lado de Agent. La API no admite el filtrado del lado del servidor. Para crear o administrar reglas del lado del servidor, utilice la [página Metrics Settings][6].

Estos puntos de conexión requieren una clave de API de Datadog y una clave de aplicación válidas. Consulte [Introducción][8] en la Referencia de la API para obtener más información.

La URL base para su [sitio de Datadog][9] seleccionado es: {{<region-param key="dd_api" code="true">}}

En los siguientes endpoints, sustituya `<BASE_URL>` por la URL base.

### Crear una política de métricas filtradas {#create-a-filtered-metric-policy}

**POST** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies`

#### Cuerpo del ejemplo {#example-body}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "type": "filtered_metrics",
    "attributes": {
      "policy_name": "my policy",
      "metric_names": [
        "metric.name.one",
        "metric.name.two"
      ]
    }
  }
}
{{< /code-block >}}

### Actualizar una regla de métrica filtrada (actualización parcial) {#update-a-filtered-metric-rule-partial-update}

**PATCH** `<BASE_URL>/api/unstable/remote_config/products/metric_control/rules/{rule-id}`

Utilice `metrics_to_add` y `metrics_to_remove` para cambiar la lista de métricas de una regla sin reemplazarla. Envíe ambos atributos y utilice un arreglo vacío para el que no necesite. Los nombres de las métricas deben coincidir exactamente, así que enumere cada variante de una métrica individualmente, como `.count`, `.avg` y `.95percentile`.

`{rule-id}` es el `id` devuelto por la solicitud en la sección [Listar políticas de métricas filtradas](#list-filtered-metric-policies).

#### Cuerpo del ejemplo {#example-body-1}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "type": "rule",
    "attributes": {
      "rule_name": "my rule",
      "metrics_to_add": [
        "metric.name.three",
        "metric.name.four"
      ],
      "metrics_to_remove": [
        "metric.name.five",
        "metric.name.six"
      ]
    }
  }
}
{{< /code-block >}}

#### Cuerpo de respuesta de ejemplo {#example-response-body}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "id": "abc-123-def",
    "type": "rule"
  }
}
{{< /code-block >}}

### Actualizar una política de métricas filtradas (reemplazo completo) {#update-a-filtered-metric-policy-full-replace}

**PUT** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}`

#### Cuerpo del ejemplo {#example-body-2}

{{< code-block lang="json" disable_copy="false" collapsible="true" >}}
{
  "data": {
    "type": "filtered_metrics",
    "attributes": {
      "policy_name": "my policy",
      "metric_names": [
        "metric.name.seven",
        "metric.name.eight"
      ]
    }
  }
}
{{< /code-block >}}

### Eliminar una política {#delete-a-policy}

**DELETE** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}`

### Obtener una política de métricas filtradas {#get-a-filtered-metric-policy}

**GET** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}`

#### Cuerpo de respuesta de ejemplo {#example-response-body-1}

El arreglo `data` puede contener hasta aproximadamente 10 000 entradas. Este ejemplo muestra dos.

{{< code-block lang="json" disable_copy="true" collapsible="true" >}}
{
  "data": [
    {
      "type": "filtered_metrics",
      "id": "metric.name.one",
      "attributes": {
        "updated_timestamp": 1745954352
      }
    },
    {
      "type": "filtered_metrics",
      "id": "metric.name.two",
      "attributes": {
        "updated_timestamp": 1745954389
      }
    }
  ],
  "links": {
    "self": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=200&page[limit]=100",
    "next": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=300&page[limit]=100",
    "prev": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=100&page[limit]=100",
    "first": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=0&page[limit]=100",
    "last": "/api/unstable/remote_config/products/metric_control/filtered_metrics/policies/{policy-id}?page[offset]=9900&page[limit]=100"
  },
  "meta": {
    "agent_coverage_percent": 100,
    "agents_with_latest_policy_count": 4,
    "deployment_failure": {
        "failed_agent_count": 0,
        "failure_message": ""
    },
    "deployment_status": "Deployed to all Agents",
    "deployment_strategy": "all",
    "policy_name": "test_policy_1",
    "total": 7,
    "total_agent_count": 4,
    "updated_by": "user@datadoghq.com",
    "updated_timestamp": 1758912365
  }
}
{{< /code-block >}}

### Listar políticas de métricas filtradas {#list-filtered-metric-policies}

**GET** `<BASE_URL>/api/unstable/remote_config/products/metric_control/filtered_metrics/policies`

#### Cuerpo de respuesta de ejemplo {#example-response-body-2}

{{< code-block lang="json" disable_copy="true" collapsible="true" >}}
{
    "data": [
        {
            "id": "06b-fab-47e",
            "type": "filtered_metrics",
            "attributes": {
                "count": 85,
                "deployment_status": "Deployed to all Agents",
                "deployment_strategy": "all",
                "policy_name": "policy one",
                "updated_by": "user@datadoghq.com",
                "updated_timestamp": 1758547485,
                "version": 4            
            }
        },
        {
            "id": "07b-201-47e",
            "type": "filtered_metrics",
            "attributes": {
                "count": 8,
                "deployment_status": "Deployed to all Agents",
                "deployment_strategy": "all",
                "policy_name": "policy two",
                "updated_by": "user@datadoghq.com",
                "updated_timestamp": 1758547212,
                "version": 1
            }
        }
    ]
}
{{< /code-block >}}

## Limitaciones de la versión preliminar {#preview-limitations}

La versión preliminar tiene las siguientes limitaciones.

### Filtrado del lado de Agent {#agent-side-filtering}

- Se puede filtrar un máximo de 10 000 nombres de métricas.
- El filtrado del lado de Agent utiliza hasta 10 MB de memoria adicional (tamaño del conjunto residente, RSS) y no aumenta el uso de CPU.
- Solo se admiten métricas personalizadas recibidas de DogStatsD o de integraciones del Agent.

### Filtrado del lado del servidor {#server-side-filtering}

- Se puede filtrar un máximo de 150 000 nombres de métricas.
- Se admiten métricas personalizadas de cualquier fuente, incluidas las métricas enviadas a través de la API.
- Las reglas de filtrado del lado del servidor solo se pueden administrar en la interfaz de usuario de Datadog. La API solo admite el filtrado del lado de Agent.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/rbac/permissions/#metrics
[2]: /es/account_management/rbac/permissions/#access-management
[3]: https://app.datadoghq.com/organization-settings/remote-config
[4]: /es/account_management/rbac/permissions#api-and-application-keys
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://app.datadoghq.com/metric/settings/rules
[7]: https://app.datadoghq.com/metric/catalog
[8]: /es/api/latest/#getting-started
[9]: /es/getting_started/site/