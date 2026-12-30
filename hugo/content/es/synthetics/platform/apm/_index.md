---
aliases:
- /es/synthetics/apm
description: APM y traza distribuida con Synthetic Monitoring
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: Blog
  text: Introducción a Datadog Synthetic Monitoring
- link: /tracing/
  tag: Documentación
  text: APM y traza distribuida
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: Guía
  text: Facilite la resolución de problemas con la correlación entre productos.
products:
- icon: synthetics
  name: Pruebas de API HTTP
  url: /synthetics/api_tests/http_tests/
- icon: synthetics
  name: Pruebas de API de varios pasos
  url: /synthetics/multistep/
- icon: browser
  name: Pruebas de navegador
  url: /synthetics/browser_tests/
title: APM sintético
---
{{< product-availability >}}

{{< img src="synthetics/apm/synthetics_apm_new.mp4" alt="Una prueba de API fallida con el panel lateral abierto en la pestaña traza, que muestra la traza de APM generada por la ejecución de prueba con intervalos codificados por colores en todos los servicios" video="true" >}}

## Descripción general {#overview}

La integración de APM con Synthetic Monitoring le permite pasar de una ejecución de prueba que potencialmente falló a la causa raíz del problema al observar la traza generada por esa ejecución de prueba.

Tener detalles relacionados con la red (gracias a su prueba), así como información de backend, infraestructura y registro (gracias a su traza), le permite acceder a un nuevo nivel de detalles sobre la forma en que se comporta su aplicación, tal como la experimenta su usuario.

## Uso {#usage}

### Requisitos previos {#prerequisites}

* Su servicio, y el punto de conexión en el que se ejecuta su prueba, es [rastreado en el lado de APM][4].
* Su servicio utiliza un servidor HTTP.
* Su servidor HTTP utiliza una biblioteca que admite traza distribuida.

Cree una prueba que acceda a su servidor HTTP rastreado, y Datadog vincula automáticamente la traza generada por su servidor al resultado de la prueba correspondiente.

Para vincular los resultados de las pruebas de navegador, permita las URL a las que desea que se agreguen los encabezados de integración de APM. Puede hacer esto en [{{< ui >}}Synthetic Settings{{< /ui >}}][5]. 

Use `*` para comodines. En el dominio, `*` coincide con una etiqueta de subdominio única y no coincide entre puntos. En la ruta de la URL, `*` coincide con cualquier carácter, incluido `/`.

Por ejemplo, si usted agrega `https://*.datadoghq.com/*`:
| URL | Permitido | Motivo |
| --- | --- | --- |
| `https://www.datadoghq.com/product` | Sí | `*` coincide con la etiqueta única `www` |
| `https://www.datadoghq.com/product/synthetic-monitoring` | Sí | El comodín de la ruta URL coincide en `/` |
| `https://www.docs.datadoghq.com/synthetics` | No | `*` no puede coincidir con `www.docs`, que contiene un punto |

## Bibliotecas compatibles {#supported-libraries}

Se admiten los siguientes SDK de Datadog:

| Biblioteca                             | Versión mínima                                                                                                             |
|----------------------------------------|-------------------------------------------------------------------------------------------------------------------------|
| [Python][6]                  | [0.50.4][7]                |
| [Go][8]                  | [1.10.0][9]                |
| [Java][10]                  | [0.24.1][11]                |
| [Ruby][12]                  | [0.20.0][13]                |
| [Node.js][14]                  | [0.10.0][15]                |
| [PHP][16]                  | [0.33.0][17]                |
| [.NET][18]                  | [1.18.2][19]                |

### ¿Cómo se vinculan las trazas a las pruebas? {#how-are-traces-linked-to-tests}

Datadog utiliza el protocolo de traza distribuida y configura los siguientes encabezados HTTP:


{{< tabs >}}
{{% tab "Datadog" %}}
`x-datadog-trace-id`
: Generado desde el backend de Synthetic Monitoring. Permite a Datadog vincular la traza con el resultado de la prueba.

`x-datadog-parent-id: 0`
: Para que las pruebas Synthetic sean el tramo raíz de la traza generada.

`x-datadog-origin: synthetics`
: Para identificar las trazas generadas desde sus pruebas de API. Los tramos de estas trazas están etiquetados con `ingestion_reason:synthetics`.

`x-datadog-origin: synthetics-browser`
: Para identificar las trazas generadas desde sus pruebas de navegador. Estas trazas están etiquetadas con `ingestion_reason:synthetics-browser`.

`x-datadog-sampling-priority: 1`
: Para asegurarse de que el Agent conserve la traza.
{{% /tab %}}
{{% tab "W3C Trace Context" %}}
`traceparent: [versión]-[ID de traza]-[id de padre]-[flags de traza]`
: `version`: La especificación asume que la versión está establecida en `00`.
: `trace id`: ID de traza de 128 bits, hexadecimal en 32 caracteres. El ID de traza de origen es de 64 bits para mantener la compatibilidad con APM.
: `parent id`: ID de tramo de 64 bits, hexadecimal en 16 caracteres.
: `trace flags`: Muestreado (`01`) o no muestreado (`00`)

**Ejemplo**:
: `traceparent: 00-00000000000000008448eb211c80319c-b7ad6b7169203331s-01`
{{% /tab %}}
{{< /tabs >}}

### ¿Cuánto tiempo se conservan las trazas? {#how-long-are-traces-retained}

Estas trazas se conservan durante 15 días con el filtro de retención {{< ui >}}Synthetics Default{{< /ui >}}, [al igual que sus trazas de APM clásicas][20].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}



[4]: /es/tracing/
[5]: https://app.datadoghq.com/synthetics/settings/integrations
[6]: /es/tracing/trace_collection/dd_libraries/python/
[7]: https://github.com/DataDog/dd-trace-py/releases/tag/v0.50.4
[8]: /es/tracing/trace_collection/dd_libraries/go/
[9]: https://github.com/DataDog/dd-trace-go/releases/tag/v1.10.0
[10]: /es/tracing/trace_collection/dd_libraries/java/
[11]: https://github.com/DataDog/dd-trace-java/releases/tag/v0.24.1
[12]: /es/tracing/trace_collection/dd_libraries/ruby/
[13]: https://github.com/DataDog/dd-trace-rb/releases/tag/v0.20.0
[14]: /es/tracing/trace_collection/dd_libraries/nodejs/
[15]: https://github.com/DataDog/dd-trace-js/releases/tag/v0.10.0
[16]: /es/tracing/trace_collection/dd_libraries/php/
[17]: https://github.com/DataDog/dd-trace-php/releases/tag/0.33.0
[18]: /es/tracing/trace_collection/dd_libraries/dotnet-core/
[19]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v1.18.2
[20]: /es/tracing/trace_pipeline/trace_retention/