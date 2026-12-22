---
further_reading:
- link: /logs/log_configuration/processors
  tag: Documentación
  text: Descubra cómo procesar sus registros
- link: /logs/log_configuration/parsing
  tag: Documentación
  text: Obtenga más información sobre el parseo
- link: /logs/live_tail/
  tag: Documentación
  text: Funcionalidad de seguimiento de las últimas líneas de Datadog
- link: /logs/explorer/
  tag: Documentación
  text: Vea cómo explorar sus registros
- link: /logs/logging_without_limits/
  tag: Documentación
  text: Registro sin límite*
title: Recopile múltiples registros con paginación
---
## Descripción general {#overview}

Para recuperar una lista de registros más larga que el número máximo de registros que devuelve la [API de registros][1] en una respuesta, utilice la paginación. El máximo es `1000` registros para la API v1 y `5000` registros para la API v2.

Puede recuperar registros de su sitio de Datadog enviando una solicitud POST al punto de conexión de API correspondiente. Asegúrese de reemplazar `<DATADOG_SITE>` en la URL con el dominio real de su sitio de Datadog (`{{< region-param key="dd_site" >}}`).

{{< tabs >}}

{{% tab "API V1" %}}

Comience por crear una consulta para recuperar sus registros en un contexto determinado, por ejemplo, mediante una consulta para un intervalo de tiempo definido:

```bash
curl -X POST "https://api.<DATADOG_SITE>/api/v1/logs-queries/list" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
        "limit": 50,
        "query": "*",
        "sort": "desc",
        "time": {
            "from": "2019-08-06T00:00:00Z",
            "to": "2019-08-07T00:00:00Z"
        }
    }'
```

Resultado de ejemplo:

```json
{
  "logs": ["(...)"],
  "nextLogId": "AAAAAAAAAAAAAAAABBBBBBBBBBBBBBCCCCCCCCCCDDDDDDDDDD",
  "status": "done",
  "requestId": "cDdWYB0tAm1TYHFsQVZ2R05QWm9nQXx5cFM4aExkLVFPNlhZS21RTGxTUGZ3"
}
```

El parámetro `logs` es una matriz de objetos de registro y, como máximo, contiene tantos registros como se definan con el parámetro `limit` en su consulta. Este parámetro es igual a `50` de forma predeterminada, pero se puede configurar hasta `1000`. Si la cantidad de registros que coincidieron con su consulta es mayor que `limit`, entonces el parámetro `nextLogId` no es igual a `null`.

**Cuando el parámetro `nextLogId` devuelve algo distinto de `null`, indica que la consulta que ingresó coincidió con más registros que el único devuelto**.

Para recuperar la siguiente página de registros, vuelva a enviar su consulta, pero esta vez con el parámetro `startAt` que toma el valor `nextLogId` de la llamada anterior:

```bash
curl -X POST "https://api.<DATADOG_SITE>/api/v1/logs-queries/list" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
        "limit": 1000,
        "query": "*",
        "startAt": "AAAAAAAAAAAAAAAABBBBBBBBBBBBBBCCCCCCCCCCDDDDDDDDDD",
        "sort": "desc",
        "time": {
            "from": "2019-08-06T00:00:00Z",
            "to": "2019-08-07T00:00:00Z"
        }
    }'
```

Lo que devuelve estos resultados:

```json
{
  "logs": ["(...)"],
  "nextLogId": "EEEEEEEEEEEEEEEEFFFFFFFFFFFFFFGGGGGGGGGGHHHHHHHHHH",
  "status": "done",
  "requestId": "YVhETk5jQy1TQkDFSFjqU3fhQMh5QXx6M2pSUlA1ODhXNk5PT2NOSUVndThR"
}
```

Para ver cada página de sus registros, siga reenviando su consulta con el valor `nextLogId` de la llamada anterior en el parámetro `startAt`. Cuando `nextLogId` devuelve `null`, ha recuperado todas las páginas de registros asociadas con su consulta.

**Notas**: Para un mejor control sobre los resultados de paginación, utilice un parámetro `time` absoluto; no utilice la palabra clave `now`.

{{% /tab %}}

{{% tab "API V2" %}}
Comience por crear una consulta para recuperar sus registros en un contexto determinado, por ejemplo, mediante una consulta para un intervalo de tiempo definido:

```bash
curl -X POST "https://api.<DATADOG_SITE>/api/v2/logs/events/search" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
      "filter":
              {
                "from": "2019-08-06T00:00:00Z",
                "to": "2019-08-07T00:00:00Z",
                "query": "@datacenter:us @role:db"
               },
      "page":
              {
                  "limit":50
        }
}'
```
Resultado de ejemplo:

```json
{
  "meta": {
    "page": {
      "after": "eyJhZnRlciI6IkFRQUFBWE4tV0ZVbzZFRGRnZ0FBQUFCQldFNHRWMFpwVG1jelgwRTJURjlaVjBGQlFRIn0"
    }
  },
  "data": [
    {
      "attributes": {"..."},
      "id": "AQAAAXN-WFUo6EDdggAAAABBWE4tV0ZpTmczX0E2TF9ZV0FBQQ",
      "type": "log"
    }
  ],
  "links": {
    "next": "https://api.datadoghq.com/api/v2/logs/events?filter%5Bto%5D=1595552587369&page%5Bcursor%5D=eyJhZnRlciI6IkFRQUFBWE4tV0ZVbzZFRGRnZ0FBQUFCQldFNHRWMFpwVG1jelgwRTJURjlaVjBGQlFRIn0&page%5Blimit%5D=1&filter%5Bfrom%5D=1595552579929"
  }
}
```
El parámetro `data` es una matriz de objetos de registro y, como máximo, contiene tantos registros como se definan con el parámetro `limit` en su consulta. Este parámetro es igual a `10` de forma predeterminada, pero se puede configurar hasta `5000`.

Para ver la siguiente página de sus registros, siga reenviando su consulta e incluya el parámetro `cursor` con el valor `after` de la llamada anterior. Cuando vea que `data` devuelve `null`, ha obtenido todas las páginas de registros asociadas con su consulta.

```bash
curl -X POST https://api.<DATADOG_SITE>/api/v2/logs/events/search \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_CLIENT_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_CLIENT_APP_KEY}" \
-d '{
      "filter":
              {
                "from": "2019-08-06T00:00:00Z",
                "to": "2019-08-07T00:00:00Z",
                "query": "@datacenter:us @role:db"
               },
      "page":
              {
                  "cursor": "eyJhZnRlciI6IkFRQUFBWE4tV0ZVbzZFRGRnZ0FBQUFCQldFNHRWMFpwVG1jelgwRTJURjlaVjBGQlFRIn0",
                  "limit": 50
        }
}'
```
Lo que devuelve estos resultados:

```json
{
  "meta": {
    "page": {
      "after": "eyJhZnRlciI6IkFRQUFBWE4tV0VsdzZFRGRnUUFBQUFCQldFNHRWMFV5UzJjelgwRTJURjlaY1d0QlFRIn0"
    }
  },
  "data": [
    {
      "attributes": {"..."},
      "id": "AQAAAXN-WElw6EDdgQAAAABBWE4tV0UyS2czX0E2TF9ZcWtBQQ",
      "type": "log"
    }
  ],
  "links": {
    "next": "https://api.datadoghq.com/api/v2/logs/events?filter%5Bto%5D=1595552587369&page%5Bcursor%5D=eyJhZnRlciI6IkFRQUFBWE4tV0VsdzZFRGRnUUFBQUFCQldFNHRWMFV5UzJjelgwRTJURjlaY1d0QlFRIn0&page%5Blimit%5D=10&filter%5Bfrom%5D=1595552579929"
  }
}
```

{{% /tab %}}

{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

*Logging without Limits es una marca registrada de Datadog, Inc.

[1]: /es/api/v1/logs/#get-a-list-of-logs