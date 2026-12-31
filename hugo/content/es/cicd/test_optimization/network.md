---
aliases:
- /es/tests/network/
further_reading:
- link: /tests/setup/
  tag: Documentación
  text: Configure Test Optimization para su lenguaje
- link: /tests/containers/
  tag: Documentación
  text: Reenvío de variables de entorno para pruebas en Containers
- link: /tests/troubleshooting/
  tag: Documentación
  text: Solución de problemas de Test Optimization
title: Configuración de red
---
<div class="alert alert-danger">
Los tracers siempre inician el tráfico hacia Datadog. Nunca se inician sesiones desde Datadog hacia los SDK.
</div>

## Destinos {#destinations}

Los puntos de conexión de red a los que acceden los tracers dependen del sitio de Datadog.
Para ver los destinos según su [sitio de Datadog][1], haga clic en el `DATADOG SITE` selector a la derecha.

Los siguientes puntos de conexión HTTP deben ser accesibles desde el servidor donde se ejecutan sus pruebas:

- `api.`{{< region-param key="dd_site" code="true" >}}
- `citestcycle-intake.`{{< region-param key="dd_site" code="true" >}}
- `citestcov-intake.`{{< region-param key="dd_site" code="true" >}}
- `http-intake.logs.`{{< region-param key="dd_site" code="true" >}}
- `instrumentation-telemetry-intake.`{{< region-param key="dd_site" code="true" >}}
- `webhook-intake.`{{< region-param key="dd_site" code="true" >}}

### Direcciones IP estáticas {#static-ip-addresses}

Algunos de estos dominios son registros **CNAME** que apuntan a un conjunto de direcciones IP estáticas. Estas direcciones se pueden encontrar en `https://ip-ranges.`{{< region-param key="dd_site" code="true" >}}.

La información está estructurada como JSON siguiendo este esquema:

{{< code-block lang="text" disable_copy="true" >}}
{
  "version": 1,                          // <-- incremented every time this information is changed
  "modified": "YYYY-MM-DD-HH-MM-SS",     // <-- timestamp of the last modification
  "<SECTION-NAME>": {                    // <-- the section for a specific service
      "prefixes_ipv4": [                 // <-- list of IPv4 CIDR blocks
        "a.b.c.d/x",
        ...
      ],
      "prefixes_ipv6": [                 // <-- list of IPv6 CIDR blocks
        ...
      ]
  },
  ...
}
{{< /code-block >}}

Cada sección tiene un punto de conexión dedicado, por ejemplo `https://ip-ranges.{{< region-param key="dd_site" >}}/api.json`.

### Inclusión {#inclusion}

Agregue todas las `ip-ranges` a su lista de inclusión. Aunque solo un subconjunto está activo en un momento dado, existen variaciones a lo largo del tiempo dentro del conjunto completo debido a la operación y el mantenimiento regulares de la red.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/getting_started/site/