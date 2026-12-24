---
description: Restrinja el acceso a la red de sus ubicaciones privadas de Synthetic
  Monitoring con listas de permitidos y bloqueados de salida.
further_reading:
- link: synthetics/platform/private_locations/configuration
  tag: Documentación
  text: Configuración de ubicaciones privadas
- link: synthetics/platform/private_locations/dimensioning
  tag: Documentación
  text: Dimensione sus ubicaciones privadas
title: Fortalecimiento de la seguridad de red de las ubicaciones privadas
---
## Descripción general {#overview}

<div class="alert alert-warning"><strong>Acción requerida</strong>: si actualiza a la versión 1.76.0 del agente de trabajo o posterior sin establecer explícitamente <code>enableDefaultBlockedIpRanges</code>, las pruebas que tienen como destino direcciones IP privadas o reservadas fallarán. Para evitar que estas pruebas fallen, agregue las direcciones a <code>allowedIPRanges</code>. Para las pruebas que tienen como destino infraestructura crítica, consulte <a href="#critical-infrastructure-blocking">Bloqueo de infraestructura crítica</a>.</div>

Un agente de trabajo de ubicación privada puede acceder a cualquier punto de conexión al que pueda acceder el servidor subyacente, a menos que su configuración restrinja el acceso a la red de salida (egress). Sin restricciones, cualquier usuario que pueda crear una prueba en la ubicación privada puede dirigir esa prueba a cualquier dirección accesible.

Para reducir este riesgo:

- [Restrinja la salida con listas de permitidos y bloqueados](#restrict-egress-with-allow-and-block-lists) en la configuración del agente de trabajo. Estas listas se aplican a todos los tipos de prueba que se ejecutan en la ubicación privada.
- Mantenga [el bloqueo de infraestructura crítica](#critical-infrastructure-blocking) activado.
- [Aplique los valores predeterminados recomendados](#recommended-defaults).
- [Configure los ajustes de proxy](#proxy-settings).

## Restrinja la salida con listas de permitidos y bloqueados {#restrict-egress-with-allow-and-block-lists}

El agente de trabajo admite cinco opciones para controlar a qué direcciones y nombres de servidor pueden acceder las pruebas. Para obtener la referencia completa, consulte [Todas las opciones de configuración][1].

| Opción | Tipo | Predeterminado | Efecto |
|--------|------|---------|--------|
| [`enableDefaultBlockedIpRanges`][1] | Booleano | `true` (en la versión 1.76.0 del agente de trabajo y posteriores; `false` en versiones anteriores) | Bloquea rangos de direcciones IP reservadas y privadas (consulte [Rangos bloqueados predeterminados](#default-blocked-ranges)). |
| [`blockedIPRanges`][1] | Arreglo de cadenas, por familia de direcciones IP | ninguno | Bloquea direcciones IP o rangos CIDR adicionales. |
| [`allowedIPRanges`][1] | Arreglo de cadenas, por familia de direcciones IP | ninguno | Permite direcciones IP o rangos CIDR que, de otro modo, bloquearía una lista de bloqueados. |
| [`blockedDomainNames`][1] | Arreglo de cadenas | ninguno | Bloquea nombres de servidor. Acepta comodines como `*.example.com`. |
| [`allowedDomainNames`][1] | Arreglo de cadenas | ninguno | Permite nombres de servidor que, de otro modo, bloquearía una lista de bloqueados. Acepta comodines. |

El agente de trabajo evalúa las listas en este orden:

1. Antes de la búsqueda de DNS, el agente de trabajo verifica el nombre de servidor. Se permite un nombre de servidor que coincida con `allowedDomainNames`, y el agente de trabajo omite las verificaciones de IP para esa solicitud. Se bloquea un nombre de servidor que coincida con `blockedDomainNames`.
2. Después de la búsqueda de DNS, el agente de trabajo verifica la dirección IP resuelta. Una dirección en `allowedIPRanges` se permite. Una dirección en `blockedIPRanges`, o en los rangos bloqueados predeterminados cuando `enableDefaultBlockedIpRanges` es `true`, se bloquea.

Las listas de permitidos tienen prioridad sobre las listas de bloqueados. `allowedIPRanges` no tiene efecto si no hay ningún rango de IP bloqueado. En ese caso, el agente de trabajo registra una advertencia al iniciar.

<div class="alert alert-warning">Un nombre de servidor en <code>allowedDomainNames</code> omite todas las comprobaciones de IP. Si un nombre de servidor permitido se resuelve en una dirección privada o de metadatos, las pruebas pueden llegar a esa dirección.</div>

### Rangos bloqueados predeterminados {#default-blocked-ranges}

La opción `enableDefaultBlockedIpRanges` bloquea rangos de IP reservados y privados. Su valor predeterminado depende de la versión del agente de trabajo:

- **1.76.0 y versiones posteriores**: `true` (predeterminado), a menos que usted mismo establezca la opción.
- **Anteriores a 1.76.0**: `false`.

<div class="alert alert-info">Puede establecer <code>enableDefaultBlockedIpRanges</code> en el archivo de configuración, con la <code>DATADOG_ENABLE_DEFAULT_BLOCKED_IP_RANGES</code> variable de entorno, o con la <code>--enableDefaultBlockedIpRanges</code> opción de línea de comandos. Si la establece en <code>false</code> en cualquiera de estos lugares, el nuevo valor predeterminado no se aplica y el agente de trabajo no bloquea estos rangos.</div>

Cuando `enableDefaultBlockedIpRanges` es `true`, el agente de trabajo bloquea los siguientes rangos IPv4:

- `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.168.0.0/16`
- `192.0.0.0/24`, `192.0.2.0/24`, `192.31.196.0/24`, `192.52.193.0/24`, `192.88.99.0/24`, `192.175.48.0/24`, `198.18.0.0/15`, `198.51.100.0/24`, `203.0.113.0/24`
- `224.0.0.0/4`, `240.0.0.0/4`, `255.255.255.255/32`

También bloquea rangos de propósito especial de IPv6, incluidos `::1/128`, `fc00::/7`, `fe80::/10`, `::ffff:0:0/96` y `2002::/16`. Estos rangos provienen de los registros de direcciones de propósito especial [IPv4][2] e [IPv6][3] de la IANA.

**Nota**: La lista predeterminada incluye los rangos privados `10.0.0.0/8`, `172.16.0.0/12` y `192.168.0.0/16`. Si su ubicación privada prueba aplicaciones internas, agregue sus rangos de direcciones a `allowedIPRanges`.

## Bloqueo de infraestructura crítica {#critical-infrastructure-blocking}

En la versión 1.76.0 del agente de trabajo y posteriores, el agente de trabajo bloquea las solicitudes a infraestructura crítica de forma predeterminada. Este bloqueo se aplica a los siguientes servicios:

- HashiCorp Vault
- HashiCorp Consul
- HashiCorp Nomad
- La API de Kubernetes
- kubelet
- etcd
- Docker Engine

El agente de trabajo identifica estas solicitudes de dos maneras:

- **Ruta y encabezados de solicitud**: En pruebas HTTP, de varios pasos, WebSocket y de navegador, el agente de trabajo bloquea las solicitudes que coinciden con la firma de un servicio. Por ejemplo, bloquea un encabezado `X-Vault-Token` o una ruta `/v1/kv/data/`.
- **Dirección de la API de Kubernetes**: Cuando la ubicación privada se ejecuta en Kubernetes, el agente de trabajo también bloquea la dirección de la API de Kubernetes del clúster. Este bloqueo se aplica a todos los tipos de prueba y a los nombres de servidor `kubernetes.default`.

Este bloqueo tiene prioridad sobre `allowedIPRanges` y `allowedDomainNames`, por lo que una entrada en la lista de permitidos no permite que las pruebas lleguen a estos servicios. Una solicitud bloqueada hace que la prueba falle con un error que nombra el servicio:

```text
Request denied because it matches a <SERVICE_NAME> signature (<SIGNATURE>). A private location administrator can allow it with the allowCriticalInfraRequests option.
```

Para permitir que las pruebas lleguen a estos servicios, establezca [`allowCriticalInfraRequests`][1] en `true` en uno de los siguientes lugares:

- El archivo de configuración: `"allowCriticalInfraRequests": true`
- La línea de comandos: `--allowCriticalInfraRequests`
- El entorno: `DATADOG_ALLOW_CRITICAL_INFRA_REQUESTS=true`

## Valores predeterminados recomendados {#recommended-defaults}

Datadog recomienda la siguiente configuración:

- Mantenga `enableDefaultBlockedIpRanges` establecido en `true`. En la versión 1.76.0 del agente de trabajo y posteriores, el agente de trabajo utiliza `true` si ningún archivo de configuración, variable de entorno u opción de línea de comandos lo establece. Para versiones anteriores del agente de trabajo, establézcalo en `true`.
- Mantenga `allowCriticalInfraRequests` establecido en `false` a menos que sus pruebas necesiten llegar a los servicios enumerados en [Bloqueo de infraestructura crítica](#critical-infrastructure-blocking).
- Agregue solo los rangos que sus pruebas necesiten para `allowedIPRanges`. Utilice el rango más pequeño posible y use `/32` (IPv4) o `/128` (IPv6) para servidores individuales.
- Use `allowedDomainNames` solo para nombres de servidor cuyos registros DNS usted controle.
- Opcionalmente, para restringir las pruebas a un conjunto conocido de nombres de servidor, establezca `blockedDomainNames` en `*` y enumere los nombres de servidor que las pruebas necesitan en `allowedDomainNames`. Una entrada `*` coincide con todos los nombres de servidor, por lo que el worker bloquea todos los nombres de servidor que no estén permitidos explícitamente.

Los siguientes ejemplos bloquean los rangos predeterminados y permiten una subred de aplicación interna y un nombre de servidor:

{{< tabs >}}
{{% tab "Configuración JSON" %}}

```json
{
  "enableDefaultBlockedIpRanges": true,
  "allowedIPRanges": {
    "4": ["10.20.30.0/24"]
  },
  "allowedDomainNames": ["app.internal.example.com"]
}
```

{{% /tab %}}
{{% tab "Docker" %}}

```shell
docker run --rm --cap-add=NET_ADMIN -v $PWD/worker-config.json:/etc/datadog/synthetics-check-runner.json \
  datadog/synthetics-private-location-worker \
  --enableDefaultBlockedIpRanges \
  --allowedIPRanges.4="10.20.30.0/24" \
  --allowedDomainNames="app.internal.example.com"
```

{{% /tab %}}
{{% tab "Helm" %}}

Integre las opciones en la configuración JSON que pase en `configFile`:

```yaml
configFile: |-
  {
    "enableDefaultBlockedIpRanges": true,
    "allowedIPRanges": {
      "4": ["10.20.30.0/24"]
    },
    "allowedDomainNames": ["app.internal.example.com"]
  }
```

Si administra la configuración en su propio secret con `configSecret`, agregue las mismas opciones a ese secret.

{{% /tab %}}
{{< /tabs >}}

## Configuración de proxy {#proxy-settings}

Las listas de permitidos y bloqueados se aplican al tráfico de prueba. La siguiente tabla muestra qué comprobaciones se aplican a cada configuración de proxy.

| Proxy | Tráfico | Comprobaciones que se aplican |
|-------|---------|-------------------|
| [`proxyDatadog`][4] | Solicitudes del worker a Datadog | Las listas de permitidos y bloqueados no se aplican a este tráfico. |
| {{< ui >}}Proxy URL{{< /ui >}} en pruebas HTTP (`request.proxy.url`) | Solicitudes de prueba | La URL del proxy y la URL de destino. |
| [`proxyTestRequests`][4] en pruebas HTTP | Solicitudes de prueba de pruebas HTTP que no establecen un {{< ui >}}Proxy URL{{< /ui >}} | La URL del proxy y la URL de destino. |

### Tráfico del worker a Datadog {#worker-traffic-to-datadog}

`blockedIPRanges`, `allowedIPRanges`, `blockedDomainNames`, `allowedDomainNames` y los [rangos bloqueados predeterminados](#default-blocked-ranges) se aplican al tráfico de prueba. No se aplican a las solicitudes que el worker envía a Datadog, incluidas las solicitudes enviadas a través del proxy que usted configuró en [`proxyDatadog`][4]. Para controlar este tráfico, utilice reglas de salida en su red o en el proxy.

### Solicitudes de prueba a través de un proxy {#test-requests-through-a-proxy}

Las pruebas HTTP pueden enviar solicitudes a través de un proxy con la opción avanzada [{{< ui >}}Proxy URL{{< /ui >}}][5] (`request.proxy.url`). Las pruebas HTTP que no establecen un {{< ui >}}Proxy URL{{< /ui >}} utilizan el proxy configurado en [`proxyTestRequests`][4], a menos que el destino coincida con `proxyTestRequestsBypassList`. Para ambas fuentes de proxy, el worker aplica las listas de permitidos y bloqueados a la URL de destino y a la URL del proxy antes de la solicitud. Con un proxy HTTP o HTTPS, el proxy resuelve el nombre de servidor de destino. Las listas de dominios se aplican al nombre de servidor de destino. Las listas de IP se aplican a la dirección del proxy, no a la dirección que el proxy resuelve para el destino.

Para una URL de proxy que utiliza una dirección IP, como `http://203.0.113.10:3128`, el worker aplica las listas de IP. Las listas de dominios, incluida una entrada `*` en `blockedDomainNames`, se aplican solo a los nombres de servidor. Para una URL `proxyTestRequests` que utiliza una dirección IP, las listas de IP se aplican en la versión 1.76.0 del worker y en las posteriores. Las versiones anteriores aplican las listas solo a nombres de servidor HTTP y HTTPS `proxyTestRequests`, a través de la búsqueda de DNS.

Si su proxy HTTP o HTTPS se encuentra en un rango bloqueado predeterminado, como `10.0.0.0/8`, agregue su dirección a `allowedIPRanges` o su nombre de servidor a `allowedDomainNames`. Las pruebas HTTP con proxy necesitan esta entrada para conectarse al proxy.

### Configuración de proxy recomendada {#recommended-proxy-settings}

Para la opción {{< ui >}}Proxy URL{{< /ui >}}:

- Para evitar que las pruebas en la ubicación privada utilicen un proxy, agregue el nombre de servidor del proxy a `blockedDomainNames`. Para una URL de proxy que utiliza una dirección IP, agregue la dirección a `blockedIPRanges`.
- Para limitar las pruebas a un conjunto conocido de nombres de servidor, establezca `blockedDomainNames` en `*` y enumere los nombres de servidor que las pruebas necesitan en `allowedDomainNames`, como se describe en [Valores predeterminados recomendados](#recommended-defaults). Incluya los nombres de servidor de los proxies que utilizan las pruebas.
- Restrinja los destinos que permite el proxy.

Para `proxyTestRequests`:

- Restrinja los destinos que permite el proxy a los hosts que sus pruebas necesitan. Cada prueba HTTP que no establece un {{< ui >}}Proxy URL{{< /ui >}} utiliza este proxy, por lo que las reglas del proxy controlan este tráfico.
- Agregue a `blockedDomainNames` los nombres de servidor a los que las pruebas no deben acceder. El worker aplica las listas de dominios al nombre de servidor de destino antes de enviar la solicitud al proxy.
- Si establece `blockedDomainNames` en `*`, agregue el nombre de servidor `proxyTestRequests` a `allowedDomainNames`. Las listas de dominios también se aplican al nombre de servidor del proxy, por lo que las pruebas que utilizan el proxy necesitan esta entrada.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/synthetics/platform/private_locations/configuration/#all-configuration-options
[2]: https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml
[3]: https://www.iana.org/assignments/iana-ipv6-special-registry/iana-ipv6-special-registry.xhtml
[4]: /es/synthetics/platform/private_locations/configuration/#proxy-configuration
[5]: /es/synthetics/api_tests/http_tests/#advanced-options