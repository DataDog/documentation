---
algolia:
  tags:
  - csp-report
  - csp
  - report-uri
  - report-to
  - reporting-endpoints
  - Content-Security-Policy
  - violated-directive
  - blocked-uri
  - script-src
  - worker-src
  - connect-src
aliases:
- /es/real_user_monitoring/faq/content_security_policy
categories:
- log collection
- security
custom_kind: integration
dependencies:
- https://github.com/DataDog/documentation/blob/master/content/en/integrations/content_security_policy_logs.md
description: Detecte y agregue violaciones de CSP con Datadog
doc_link: /integrations/content_security_policy_logs/
further_reading:
- link: /getting_started/tagging/unified_service_tagging/
  tag: Documentación
  text: Obtenga información sobre Unified Service Tagging
- link: https://www.datadoghq.com/blog/content-security-policy-reporting-with-datadog/
  tag: Blog
  text: Monitoree las violaciones de la Política de seguridad de contenido con Datadog
has_logo: true
integration_id: content_security_policy_logs
integration_title: Política de seguridad de contenido
is_public: true
name: content_security_policy_logs
public_title: Datadog-Content Security Policy
short_description: Detecte violaciones de CSP
version: '1.0'
---
## Descripción general {#overview}

La integración Datadog Content Security Policy (CSP) envía registros a Datadog desde los navegadores web a medida que interpretan su CSP y detectan violaciones. Al usar la integración de CSP, no tiene que alojar ni administrar un punto de conexión dedicado para agregar sus datos de CSP.

Para obtener más información sobre CSP, consulte [Content-Security-Policy][1].

## Requisitos previos {#prerequisites}

Antes de agregar una directiva a un encabezado CSP, [genere un token de cliente en su cuenta de Datadog][2].

<div class="alert alert-info">Por razones de seguridad, debe usar un token de cliente para recopilar registros de los navegadores web. No puede usar claves de API de Datadog para configurar Datadog Browser Logs SDK, ya que quedarían expuestas en el lado del cliente. Para obtener más información, consulte la <a href="https://docs.datadoghq.com/logs/log_collection/?tab=host#setup">documentación del token de cliente para obtener más detalles</a>.</div>

## Prepare una URL para el CSP {#prepare-a-url-for-the-csp}

Necesita una URL donde los navegadores puedan enviar informes de violaciones de la política. La URL debe tener el siguiente formato:

```
https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report
```

Opcionalmente, agregue la clave `ddtags` (nombre del servicio, el entorno y la versión del servicio) a la URL para configurar [Unified Service Tagging][3]:
- `env`: el entorno de la aplicación.
- `service`: el nombre del servicio para su aplicación.
- `version`: la versión de la aplicación.

Al formatear los valores `ddtags`, debe:
- Agrupe las claves y los valores con dos puntos (`:`)
- Concatene las claves y los valores con una coma (`,`)
- Use codificación de URL

Por ejemplo, dados los pares clave-valor `{"service": "billingService", "env": "production"}`, la cadena codificada en URL se vería así:

```
service%3AbillingService%2Cenv%3Aproduction
```

Y la URL final con etiquetas sería:

```
https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report&ddtags=service%3AbillingService%2Cenv%3Aproduction
```

## Agregue la URL al CSP {#add-the-url-to-the-csp}

Puede incrustar la URL en un encabezado HTTP (recomendado) o incrustarla en una etiqueta HTML `<meta>`.

### Incruste la política en un encabezado HTTP {#embed-the-policy-in-an-http-header}

Datadog recomienda incrustar la Política de seguridad de contenido en un encabezado HTTP. Puede usar la directiva `report-uri` o la directiva `reporting-endpoints`. La directiva `reporting-endpoints` reemplazará con el tiempo a `report-uri`, pero aún no es compatible con todos los navegadores.

- Si está usando la directiva `report-uri`:
  ```bash
  Content-Security-Policy: ...; report-uri https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report
  ```

- If you're using the `reporting-endpoints` directive:
  ```json
  Content-Security-Policy: ...; report-to browser-intake-datadoghq
  Reporting-Endpoints: browser-intake-datadoghq="https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report"
  ```

### Policy embedded in a `<meta>` HTML tag 

You can also embed the URL in a `<meta>` HTML tag.

```html
<meta http-equiv="Content-Security-Policy"
    content="...; report-uri 'https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report'">
```
## Violation reports examples 

Each browser interprets the report format differently:

{{< tabs >}}
{{% tab "Firefox" %}}

```json
{
  'csp-report': {
    'blocked-uri': 'https://evil.com/malicious.js',
    'document-uri': 'http://localhost:8000/',
    'original-policy': 'script-src http://good.com; report-uri http://127.0.0.1:8000/csp_reports',
    referrer: '',
    'violated-directive': 'script-src'
  }
}
```
{{% /tab %}}

{{% tab "Chrome" %}}

```json
{
  'csp-report': {
    'document-uri': 'http://localhost:8000/',
    referrer: '',
    'violated-directive': 'script-src-elem',
    'effective-directive': 'script-src-elem',
    'original-policy': 'trusted-types toto; script-src good.com; report-uri http://127.0.0.1:8000/csp_reports',
    disposition: 'enforce',
    'blocked-uri': 'https://evil.com/malicious.js',
    'status-code': 200,
    'script-sample': ''
  }
}
```
{{% /tab %}}

{{% tab "Safari" %}}

```json
{
  'csp-report': {
    'document-uri': 'http://localhost:8000/',
    referrer: '',
    'violated-directive': 'script-src good.com',
    'effective-directive': 'script-src',
    'original-policy': 'trusted-types toto; script-src good.com; report-uri http://127.0.0.1:8000/csp_reports',
    'blocked-uri': 'https://evil.com',
    'status-code': 200
  }
}
```
{{% /tab %}}
{{< /tabs >}}

## Use CSP con Real User Monitoring y Session Replay {#use-csp-with-real-user-monitoring-and-session-replay}

Si utiliza CSP en sus sitios web, agregue las siguientes URLs a sus [directivas][15] existentes según su caso de uso.

### URL de recepción {#intake-urls}

Dependiendo de la opción `site` utilizada para inicializar [Real User Monitoring][4] o [recopilación de registros del navegador][5], agregue la entrada `connect-src` apropiada:

```txt
connect-src https://{{< region-param key="browser_sdk_endpoint_domain" >}}
```

### Web Worker {#web-worker}

Si utiliza Session Replay o el [parámetro de inicialización `compressIntakeRequests`][4] de RUM, asegúrese de permitir los trabajadores web con esquemas URI `blob:` agregando la siguiente entrada `worker-src`:

```txt
worker-src blob:;
```

Como alternativa, a partir de la [versión 4.47.0][8], puede alojar usted mismo el archivo JavaScript de Datadog Browser SDK Worker y proporcionar la opción `workerUrl` para inicializar el [RUM Browser SDK][8] de una de las siguientes maneras:

* Descárguelo desde https://unpkg.com/@datadog/browser-worker y guárdelo junto con los activos de su aplicación web.
* Instale el [paquete NPM `@datadog/browser-worker`][9] y utilice su herramienta de compilación para incluirlo en los archivos generados (consulte la documentación de [Webpack 4][10], [Webpack 5][11], [Vite][12] y [Rollup][13]).

Requisitos

* Asegúrese de que la versión principal de Worker coincida con la versión del Browser SDK que está utilizando.
* Aloje el archivo en el mismo origen que su aplicación web. Debido a las [restricciones del navegador][14], no puede alojarse en un dominio distinto (por ejemplo, en un servidor CDN de terceros) ni utilizar un esquema diferente.

### URL del paquete de CDN {#cdn-bundle-url}

Si está utilizando la configuración CDN async o CDN sync para [Real User Monitoring][6] o [recopilación de registros del navegador][7], agregue también la siguiente entrada de `script-src`:

```txt
script-src https://www.datadoghq-browser-agent.com
```

[1]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy
[2]: https://app.datadoghq.com/organization-settings/client-tokens
[3]: /es/getting_started/tagging/unified_service_tagging
[4]: /es/real_user_monitoring/setup/install/?platform=browser
[5]: /es/logs/log_collection/javascript/#initialization-parameters
[6]: /es/real_user_monitoring/setup/install/?platform=browser
[7]: /es/logs/log_collection/javascript/#cdn-async
[8]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v4470
[9]: https://www.npmjs.com/package/@datadog/browser-worker
[10]: https://v4.webpack.js.org/loaders/file-loader/
[11]: https://webpack.js.org/guides/asset-modules/#url-assets
[12]: https://vitejs.dev/guide/assets.html#new-url-url-import-meta-url
[13]: https://github.com/rollup/plugins/tree/master/packages/url/#readme
[14]: https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker
[15]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy#directives