---
disable_toc: false
further_reading:
- link: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
  tag: Documentación
  text: Conecte RUM y APM
- link: /standard-attributes/
  tag: Documentación
  text: Atributos estándar
- link: /product_analytics/profiles/
  tag: Documentación
  text: Perfiles de usuario y cuenta
title: Configuración y consulta de información de usuario y cuenta en trazas
---
## Descripción general {#overview}

Obtener visibilidad de los usuarios y cuentas en APM le ayuda a comprender qué usuarios se ven afectados por problemas de rendimiento o errores. La información de usuario y cuenta se muestra en [problemas de Error Tracking][9].

Al etiquetar trazas con identificadores de usuario y cuenta, usted puede:
- Rastrear qué usuarios se ven afectados por errores de backend o problemas de latencia.
- Analizar el rendimiento desglosado por segmentos de usuario o cuenta.
- Monitorear comportamientos específicos de usuario en sus sistemas distribuidos.

## Etiquete la información de usuario y cuenta en los tramos {#tag-user-and-account-information-in-spans}

### Desde RUM {#from-rum}

Si ya está recopilando datos de Real User Monitoring, puede propagar la información de usuario y cuenta desde aplicaciones de navegador o móviles a sus trazas de backend:

1. Configure la información de usuario y cuenta usando las API [`datadogRum.setUser()`][1] y [`datadogRum.setAccount()`][2] en su aplicación de navegador.

2. Habilite la propagación de trazas configurando `allowedTracingUrls` en la inicialización de su SDK de RUM. Consulte [Conectar RUM y trazas][3] para obtener instrucciones de configuración detalladas. Además, configure `propagateTraceBaggage` en `true` para propagar automáticamente el contexto de usuario y cuenta en el [baggage][10] a las trazas de backend junto con el contexto de la traza.

La información de usuario y cuenta se reasigna automáticamente en el backend a los [atributos estándar `usr.id` y `account.id`][4], lo que la hace consistente en todas sus trazas. Los atributos estándar le permiten filtrar y buscar sus datos de trazas de manera consistente en todos sus servicios.

### Desde los SDK de Datadog {#from-datadog-sdks}

Para servicios de backend o aplicaciones sin RUM, puede etiquetar tramos directamente usando los SDK de Datadog:

1. Utilice la [API de etiquetado de tramos][5] (`set_tag`, `SetTag` o `setTag` según su lenguaje) para agregar los atributos `usr.id` y `account.id` a sus tramos.

2. Para propagar información de usuario y cuenta entre servicios, utilice la [propagación del contexto de trazas con baggage][6].

**Ejemplo (Python):**

```python
from ddtrace import tracer

# Tag the span with user and account information
span = tracer.current_root_span()
span.set_tag("usr.id", "user_123")
span.set_tag("account.id", "account_456")

# Set baggage to propagate across service boundaries
span.context.set_baggage_item("user.id", "user_123")
span.context.set_baggage_item("account.id", "account_456")
```

**Nota**: Al propagar información de usuario y cuenta a través de baggage, esta información solo se etiqueta en los [tramos de entrada de servicio][11]. Esto significa que los atributos `usr.id` y `account.id` aparecen en el primer tramo de cada servicio en su traza distribuida.

## Consulte datos de traza con información de usuario y cuenta {#query-trace-data-with-user-and-account-information}

Etiquetar tramos con IDs de usuario y cuenta facilita el análisis y le permite ver cómo los errores de backend y la latencia afectan a los usuarios finales.

<div class="alert alert-info">
Enriquezca su análisis de trazas consultando datos de tramos con atributos de <a href="/product_analytics/profiles/">Perfiles de usuario y cuenta de Product Analytics</a>. Para expresar interés en esta próxima capacidad, <a href="/help/">comuníquese con Soporte</a>.
</div>

#### Filtre trazas por usuario o cuenta en APM Trace Explorer {#filter-traces-by-user-or-account-in-the-apm-trace-explorer}

Consulte trazas utilizando los atributos `usr.id` o `account.id`:

- Busque todas las trazas de un usuario o cuenta específicos: `@usr.id:user_123` o `@account.id:account_456`.
- Combine con otros filtros: `@usr.id:user_123 service:checkout status:error`.

Esto le permite investigar problemas que afectan a usuarios o cuentas específicos y comprender su experiencia de extremo a extremo en todo su sistema distribuido.

#### Identifique qué usuarios o cuentas se ven más afectados por errores o latencia {#identify-which-users-or-accounts-are-most-affected-by-errors-or-latency}

Analice patrones de error y problemas de latencia en toda su base de usuarios para priorizar las correcciones según el impacto comercial:

- Utilice [Tag Analysis][17] para identificar qué usuarios o cuentas se ven afectados de manera desproporcionada por errores o alta latencia en los servicios de backend.
- [Agrupe consultas][18] por `usr.id` o `account.id` para analizar las tasas de error o los percentiles de latencia por usuario o cuenta.
- Vea el impacto en los usuarios y las cuentas directamente en los [problemas de Error Tracking][9] para comprender el contexto de los problemas de producción.

Esto le ayuda a priorizar la respuesta a incidentes según la cantidad de usuarios afectados o la importancia de las cuentas afectadas.

#### Cree monitores y alertas basados en segmentos de usuarios o cuentas {#create-monitors-and-alerts-based-on-user-or-account-segments}

Configure [APM monitors][19] que lo alerten cuando segmentos de usuarios específicos experimenten un rendimiento degradado:

- Cree monitores de tasa de error filtrados por niveles de cuenta premium: `@account.id:premium_* status:error`.
- Alerte sobre picos de latencia para usuarios críticos: `@usr.id:vip_user_* @duration:>5s`.
- Monitoree el cumplimiento de los SLA de las cuentas empresariales configurando monitores para identificadores de cuenta específicos.

Esto permite un monitoreo proactivo y garantiza que pueda responder rápidamente cuando los usuarios o cuentas de alto valor experimenten problemas.


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-user-information
[2]: /es/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-account-information
[3]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[4]: /es/standard-attributes/?search=usr.id
[5]: /es/tracing/trace_collection/custom_instrumentation/
[6]: /es/tracing/trace_collection/trace_context_propagation/#baggage
[7]: /es/product_analytics/profiles/
[9]: /es/error_tracking/explorer/
[10]: /es/tracing/glossary/#baggage
[11]: /es/glossary/#service-entry-span
[12]: /es/help/
[13]: /es/tracing/services/service_page/
[14]: /es/tracing/services/resource_page/
[15]: /es/tracing/trace_explorer/trace_view/
[16]: /es/tracing/trace_explorer/
[17]: /es/tracing/trace_explorer/tag_analysis/
[18]: /es/tracing/trace_explorer/query_syntax/#trace-groups
[19]: /es/monitors/types/apm/