---
aliases:
- /es/developers/faq/query-the-infrastructure-list-via-the-api
- /es/developers/guide/query-the-infrastructure-list-via-the-api/
title: Consulte Infrastructure List con la API
---
Si es un usuario más avanzado de Datadog, es posible que desee utilizar [la API][1] para consultar datos generales sobre la infraestructura: el tipo de datos que puede encontrar en su [lista de infraestructura][2] o en el [mapa de servidores][3]. Puede hacer esto con una solicitud GET de API en el punto de conexión [api/v1/hosts][4].

## Ejemplos {#examples}

Si, por ejemplo, desea consultar datos generales de todos sus servidores que incluyen las etiquetas `env:prod` y `role:elasticsearch`, utilice el prefijo `tag:` para una coincidencia exacta. Puede realizar la siguiente llamada a la API con la biblioteca `requests` de Python:

```python
import requests
s = requests.session()
s.params = {
  'api_key': '<DATADOG_API_KEY>',
  'application_key': '<YOUR_APPLICATION_KEY>',
  'filter': 'tag:env:prod,tag:role:elasticsearch'
}
infra_link = 'https://app.datadoghq.com/api/v1/hosts'
infra_content = s.request(
  method='GET', url=infra_link, params=s.params
).json()
```

Para iterar sobre todos los servidores de su infraestructura, utilice lo siguiente:

```python
import requests
def iterate_all_hosts():
  s = requests.session()
  s.params = {
    'api_key': '<DATADOG_API_KEY>',
    'application_key': '<YOUR_APPLICATION_KEY>',
    'include_muted_hosts_data': False,
    'include_hosts_metadata': False,
    'start': 0
  }
  infra_link = 'https://app.datadoghq.com/api/v1/hosts?count=1000'
  while True:
    response = s.request(method='GET', url=infra_link, params=s.params).json()
    for host in response['host_list']:
        yield host
    if response['total_returned'] == 0:
        return
    s.params['start'] += response['total_returned']

for host in iterate_all_hosts():
    print(host['host_name'])
```

## Sintaxis de filtro {#filter-syntax}

El parámetro `filter` acepta uno o más términos, separados por espacios o comas. Un servidor debe coincidir con todos los términos.

| Término | Coincidencias | Ejemplo |
|---|---|---|
| `<text>` | Coincidencia parcial que no distingue entre mayúsculas y minúsculas en el nombre del servidor, alias, etiquetas, aplicaciones y metadatos del Agent. El texto de menos de 3 caracteres solo coincide con un campo que sea exactamente ese texto. | `web-prod` |
| `tag:<key>:<value>` | Servidores con esa etiqueta exacta | `tag:env:prod` |
| `field:apps:<app>` | Servidores que ejecutan esa aplicación | `field:apps:nginx` |
| `field:metadata_platform:<value>` | Servidores con esa plataforma. La misma sintaxis funciona para `metadata_agent_version`, `metadata_machine` y `metadata_processor`, por ejemplo `field:metadata_machine:<value>`. | `field:metadata_platform:linux` |
| `exists:tag:<key>` | Servidores que tienen una etiqueta con esa clave | `exists:tag:team` |
| `exists:field:<field>` | Servidores con un valor no vacío para ese campo | `exists:field:metadata_platform` |
| `!<term>` | Excluye los servidores que coinciden con el término | `!tag:env:staging` |

Los filtros no admiten las palabras clave `AND`, `OR` o `NOT` ni los comodines `*`. Para buscar un solo servidor, filtre por su nombre de servidor completo y verifique `name`, `host_name` y `aliases` en la respuesta. Una búsqueda sin coincidencias devuelve un `host_list` vacío, no un `404`.

[1]: /es/api/
[2]: https://app.datadoghq.com/infrastructure
[3]: https://app.datadoghq.com/infrastructure/map
[4]: https://docs.datadoghq.com/es/api/v1/hosts/