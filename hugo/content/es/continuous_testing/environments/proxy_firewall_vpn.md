---
description: Aprenda a configurar Continuous Testing en un entorno privado.
further_reading:
- link: https://www.datadoghq.com/blog/datadog-synthetic-ci-cd-testing/
  tag: Blog
  text: Incorpore pruebas de Datadog Continuous Testing en su canalización de CI/CD
- link: https://www.datadoghq.com/blog/internal-application-testing-with-datadog/
  tag: Blog
  text: Pruebe aplicaciones internas con el túnel de pruebas y las ubicaciones privadas
    de Datadog
- link: /continuous_testing/cicd_integrations
  tag: Documentación
  text: Obtenga información sobre Continuous Testing y CI/CD
title: Pruebas con proxies, firewalls o VPN
---
## Descripción general {#overview}

La mayor parte del ciclo de desarrollo ocurre dentro de redes privadas, las cuales generalmente son inaccesibles para las pruebas Synthetic. Con la ayuda de [`datadog-ci`][2], puede establecer un túnel de Continuous Testing que permite a los Synthetics Workers llegar a los entornos en los que su aplicación está implementada durante el ciclo de desarrollo, como su computadora portátil de desarrollo, un trabajo de CI o un entorno de ensayo privado.

Datadog recomienda utilizar el túnel de pruebas si necesita ejecutar pruebas de Continuous Testing en versiones locales de su aplicación sin implementar un sistema de sondeo dedicado y duradero como una [ubicación privada][1]. También puede utilizar el túnel de pruebas para activar pruebas en entornos de nube de corta duración.

## ¿Qué es el túnel de pruebas? {#what-is-the-testing-tunnel}

El túnel de pruebas es una funcionalidad que viene con el paquete NPM [@datadog/datadog-ci][2], el cual es uno de los métodos que Datadog proporciona para incluir sus pruebas Synthetic como parte de sus canalizaciones de CI/CD.

El túnel de pruebas crea conexiones seguras de corta duración entre sus entornos internos y la infraestructura de Datadog, lo que le permite activar rápidamente pruebas Synthetic HTTP y de navegador en sus aplicaciones privadas. Esto permite que Datadog acceda a sus aplicaciones internas y las pruebe.

{{< img src="continuous_testing/testing_tunnel.png" alt="El túnel de Continuous Testing permite que el Synthetics Worker llegue a sus aplicaciones privadas" width="100%" >}}

Primero, `datadog-ci` obtiene una URL prefirmada de Datadog para la autenticación. Luego, abre una conexión WebSocket segura (WSS) a las ubicaciones administradas de Datadog utilizando la URL prefirmada. Al utilizar conexiones SSH a través de la conexión WebSocket, las pruebas son activadas por `datadog-ci` y ejecutadas a través de las ubicaciones administradas de Datadog.

Debido a que la resolución de DNS se realiza a través del túnel de pruebas, puede probar aplicaciones con dominios internos o incluso en el `localhost` de la máquina que ejecuta `datadog-ci`.

Al utilizar el túnel de pruebas, las ubicaciones de sus pruebas son reemplazadas por una ubicación que depende de la región de su cuenta de Datadog.

## Cómo usar el túnel de pruebas {#how-to-use-the-testing-tunnel}

Como se mencionó anteriormente, el túnel de pruebas viene con el paquete NPM [`@datadog/datadog-ci`][2] y está disponible en las versiones `>=v0.11.0` del paquete. Para comenzar, consulte [Continuous Testing y CI/CD][3].

Una vez que haya configurado su cliente en su máquina local o en su servidor de CI, puede iniciar sus pruebas HTTP y de navegador con el túnel de pruebas agregando `--tunnel` al comando utilizado para iniciar las pruebas.

Por ejemplo, si está utilizando un archivo de configuración global, puede usar lo siguiente:

```sh
datadog-ci synthetics run-tests --config <GLOBAL_CONFIG_FILE>.json --tunnel
```

### Requisitos de firewall {#firewall-requirements}

Permita **Conexiones salientes** para los siguientes puntos de conexión de Datadog:

{{< site-region region="us" >}}

| Puerto | Punto de conexión                                                                                             | Descripción                                                                                                                             |
| ---- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 443 | {{< region-param key="synthetics_tunnel_endpoint" code="true" >}}   | Necesario para abrir la conexión WSS desde el cliente `datadog-ci` al servicio de túnel. |
| 443 | `intake.synthetics.datadoghq.com` | Necesario para obtener la URL prefirmada y para activar las pruebas Synthetic. |
| 443 | {{< region-param key="api_endpoint" code="true" >}} | Necesario para buscar pruebas Synthetic, obtenerlas y consultar sus resultados. |

{{< /site-region >}}
{{< site-region region="us3,us5,eu,ap1,ap2,uk1" >}}

| Puerto | Punto de conexión                                                                                             | Descripción                                                                                                                             |
| ---- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 443 | {{< region-param key="synthetics_tunnel_endpoint" code="true" >}}   | Necesario para abrir la conexión WSS desde el cliente `datadog-ci` al servicio de túnel. |
| 443 | {{< region-param key="api_endpoint" code="true" >}} | Necesario para obtener la URL prefirmada, buscar pruebas Synthetic, obtenerlas, activarlas y consultar sus resultados. |

{{< /site-region >}}
{{< site-region region="eu" >}}

**Nota**: Aunque el dominio de nivel superior del servicio de túnel es `.com` (y no `.eu`), el punto de conexión se encuentra en la UE (AWS Frankfurt).

{{< /site-region >}}

### Servidores de túnel permitidos {#allowed-tunnel-hosts}

El túnel de pruebas se conecta a los servidores a los que puede acceder la máquina que ejecuta `datadog-ci`. Para limitar el túnel a servidores específicos, inclúyalos en la opción [`tunnelAllowedDomains`][5], disponible en `datadog-ci` v5.29.0 y versiones posteriores. Con esta opción configurada, el túnel solo se conecta a los servidores enumerados, y `datadog-ci` registra un mensaje por cada servidor no incluido al que una prueba solicite acceder. Cuando no se establece ninguna lista, `datadog-ci` imprime una advertencia al iniciar el túnel.

Puede configurar la opción en tres lugares. El parámetro de CLI tiene prioridad sobre la variable de entorno, la cual tiene prioridad sobre el archivo de configuración global.

- **Archivo de configuración global**: El arreglo `tunnelAllowedDomains`
- **Variable de entorno**: `DATADOG_SYNTHETICS_TUNNEL_ALLOWED_DOMAINS`, con entradas separadas por `;`
- **Parámetro de CLI**: `--tunnelAllowedDomains`, repetido para cada entrada

Las entradas siguen estas reglas de coincidencia:

- `example.com` coincide solo con el servidor `example.com`. La coincidencia ignora las mayúsculas y minúsculas y un punto final.
- `*.example.com` coincide con cualquier subdominio, como `api.example.com`, pero no `example.com`. Para permitir ambos, enumere ambas entradas.
- Una dirección IP solo coincide cuando usted enumera esa dirección IP.

Cada entrada debe ser un nombre de servidor, un comodín `*.` o una dirección IP. Las URL como `https://example.com`, las rutas y un `*` en cualquier lugar que no sea el prefijo `*.` no son válidos. Si alguna entrada no es válida, `datadog-ci` sale con un error `INVALID_CONFIG` antes de ejecutar cualquier prueba.

Por ejemplo, para permitir una aplicación local y los servidores de un entorno de ensayo interno, agregue lo siguiente a su archivo de configuración global:

```json
{
  "tunnel": true,
  "tunnelAllowedDomains": ["localhost", "staging.example.com", "*.staging.example.com"]
}
```

Puede configurar la misma lista con la variable de entorno:

```sh
DATADOG_SYNTHETICS_TUNNEL_ALLOWED_DOMAINS="localhost;staging.example.com;*.staging.example.com"
```

O con el parámetro de CLI:

```sh
datadog-ci synthetics run-tests --config <GLOBAL_CONFIG_FILE>.json --tunnel \
  --tunnelAllowedDomains localhost \
  --tunnelAllowedDomains staging.example.com \
  --tunnelAllowedDomains "*.staging.example.com"
```

Cuando utiliza `datadog-ci synthetics build-and-test`, el túnel siempre permite el servidor que aloja el servidor de desarrollo local. Si no configura `tunnelAllowedDomains`, el túnel solo permite el servidor que aloja el servidor de desarrollo.

## Uso del túnel de pruebas con múltiples entornos {#using-the-testing-tunnel-with-multiple-environments}

El túnel de pruebas se puede configurar para trabajar con múltiples entornos, incluido `localhost`, mediante el uso de los campos `startUrl`, `startUrlSubstitutionRegex` y `resourceUrlSubstitutionRegexes`. Estos campos le permiten sustituir partes de la URL inicial y las URL de los recursos según las expresiones regulares proporcionadas, lo que le permite redirigir las solicitudes a diferentes entornos durante la ejecución de la prueba.

Por ejemplo, puede reutilizar la prueba programada en producción para ejecutarla en su entorno de desarrollo con `startUrl` y `startUrlSubstitutionRegex`. También puede redirigir las solicitudes de recursos de frontend a un entorno de desarrollo local mientras mantiene la página principal y las llamadas a la API servidas por el entorno de producción. Esto es útil para probar cambios de forma aislada sin necesidad de implementar toda la aplicación.

Para usar estas opciones, especifique los valores adecuados en los campos `startUrl`, `startUrlSubstitutionRegex` y `resourceUrlSubstitutionRegexes`. Los campos `startUrl` y `startUrlSubstitutionRegex` le permiten modificar la URL inicial, mientras que el campo `resourceUrlSubstitutionRegexes` le permite modificar las URL de todas las solicitudes de recursos posteriores.

Para `resourceUrlSubstitutionRegexes`, especifique un arreglo de cadenas, cada una de las cuales contiene dos partes separadas por un carácter de barra vertical `|`: `<regex>|<rewriting rule>`. La primera parte es la expresión regular que se aplicará a la URL del recurso y la segunda es la expresión para reescribir la URL.

Por ejemplo:

```text
https://prod.my-app.com/assets/(.*)|http://localhost:3000/assets/$1
```

Esta expresión regular captura la ruta de la URL del recurso y la reescribe para apuntar al entorno de desarrollo local. Dada la URL `https://prod.my-app.com/assets/js/chunk-123.js`, la reescribiría como `http://localhost:3000/assets/js/chunk-123.js`.

Esta función le permite probar partes específicas de su aplicación en diferentes entornos, incluido `localhost`, asegurando que los cambios se validen correctamente antes de implementarse en producción.

Puede obtener más información sobre estas opciones en [Pruebas en múltiples entornos][4].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/synthetics/private_locations
[2]: https://www.npmjs.com/package/@datadog/datadog-ci
[3]: /es/continuous_testing/cicd_integrations#use-the-cli
[4]: /es/continuous_testing/environments/multiple_env
[5]: /es/continuous_testing/cicd_integrations/configuration/?tab=npm#tunnelalloweddomains