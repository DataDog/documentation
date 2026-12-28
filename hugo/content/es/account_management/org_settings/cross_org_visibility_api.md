---
description: Configure conexiones de intercambio de datos entre organizaciones mediante
  la API para obtener información detallada de varias organizaciones de su cuenta.
title: API de conexiones entre organizaciones
---
{{< callout url="#" btn_hidden="true">}}
  La visibilidad entre organizaciones está en versión beta.
{{< /callout >}}

La [visibilidad entre organizaciones][1] permite a los clientes compartir datos entre diferentes organizaciones en la misma cuenta y mostrar información detallada de múltiples organizaciones en un solo lugar.

Este documento describe cómo configurar conexiones entre organizaciones a través de la API. Para configurar conexiones a través de la interfaz de usuario, consulte [visibilidad entre organizaciones][1].

## Punto de conexión de la API {#api-endpoint}

Configure las conexiones a través del punto de conexión de la API pública `/api/v2/org_connections`. La clave de aplicación que utiliza para autenticarse en el punto de conexión debe tener los permisos [`org_connections_write`][2] y [`org_connections_read`][2].

## Listar conexiones {#list-connections}

Enumere todas las conexiones en las que participa esta organización, ya sea como organización fuente o como organización de destino. Listar conexiones requiere el permiso _Org Connections Read_.

<span style="padding:3px" class="font-semibold text-api-get bg-bg-api-get">GET</span>
https://{datadog_site}/api/v2/org_connections

### Ejemplo {#example}
{{< code-block lang="json" collapsible="true" >}}
curl -X GET "https://{datadog_site}/api/v2/org_connections" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>"
{{< /code-block >}}

## Crear una conexión {#create-a-connection}

Crea una conexión desde esta organización hacia la organización de destino. Debe realizar esta operación en la organización que será la fuente. Crear conexiones requiere el permiso _Org Connections Write_.

<span style="padding:3px" class="font-semibold text-api-post bg-bg-api-post">POST</span> https://{datadog_site}/api/v2/org_connections

**Nota:** La carga útil de esta llamada requiere el UUID de la organización de destino. Obtenga el UUID de la organización de destino en el [punto de conexión][3] "List your managed organizations".

### Ejemplo {#example-1}
{{< code-block lang="json" collapsible="true" >}}
curl -X POST "https://{datadog_site}/api/v2/org_connections" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
   -d '{
        "data": {
          "type": "org_connection",
          "relationships": {
              "sink_org": {
                  "data": {
                      "type": "orgs",
                      "id": "{{the destination organization UUID}}"
                  }
              }
          }
      }
  }'
{{< /code-block >}}

### Escenarios de error {#failure-scenarios}

- La conexión ya existe
- La conexión hace referencia a un ID de organización de destino fuera de la cuenta

## Actualizar una conexión {#update-a-connection}

Actualiza el tipo de conexión de una conexión existente. Debe realizar esta operación desde la organización fuente. La actualización de conexiones requiere el permiso _Org Connections Write_.

<span style="padding:3px" class="font-semibold text-api-delete bg-bg-api-delete">PATCH</span> https://{datadog_site}/api/v2/org_connections/{connection_id}

**Nota:** La carga útil de esta llamada requiere el UUID de la conexión. Obtenga el UUID de la conexión de la solicitud [Listar conexiones](#list-connections).

### Ejemplo {#example-2}
{{< code-block lang="json" collapsible="true" >}}
curl -X PATCH "https://{datadog_site}/api/v2/org_connections/{connection_id}" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>" \
   -d '{
        "data": {
          "type": "org_connection",
          "id": "{{the connection UUID}}",
          "attributes": {
              "connection_types": [
                  "logs",
                  "metrics"
              ]
          }
      }
  }'
{{< /code-block >}}

### Escenarios de error {#failure-scenarios-1}

- La organización no participa como fuente en la conexión
- La conexión no existe

## Eliminar una conexión {#delete-a-connection}

Elimina una conexión. Realice esta operación desde la organización fuente o la organización de destino. Haga referencia a la conexión que desea eliminar con su ID, el cual puede obtener de la solicitud [Listar conexiones](#list-connections). Eliminar conexiones requiere el permiso _Org Connections Write_.

<span style="padding:3px" class="font-semibold text-api-delete bg-bg-api-delete">DELETE</span> https://{datadog_site}/api/v2/org_connections/{connection_id}

### Ejemplo {#example-3}
{{< code-block lang="json" collapsible="true" >}}
curl -X DELETE "https://{datadog_site}/api/v2/org_connections/{connection_id}" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <YOUR_DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <YOUR_DATADOG_APPLICATION_KEY>"
{{< /code-block >}}



### Escenarios de error {#failure-scenarios-2}

- La organización no participa como fuente ni como destino de la conexión
- La conexión no existe

[1]: /es/account_management/org_settings/cross_org_visibility
[2]: /es/account_management/rbac/permissions/#access-management
[3]: /es/api/latest/organizations/#list-your-managed-organizations