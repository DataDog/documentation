---
further_reading:
- link: /getting_started/tagging/unified_service_tagging/
  tag: Documentación
  text: Obtenga información sobre Unified Service Tagging
- link: /tracing/other_telemetry/connect_logs_and_traces
  tag: Documentación
  text: Conecte registros y trazas
- link: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
  tag: Documentación
  text: Conecte RUM y Session Replay con trazas
- link: /synthetics/apm/
  tag: Documentación
  text: Conecte pruebas Synthetic y trazas
title: Facilite la resolución de problemas con la correlación entre productos
---
## Descripción general {#overview}

[Unified Service Tagging][1] permite capacidades de correlación de alto nivel. Puede haber ocasiones en las que el punto de partida de su investigación sea un único registro, traza, vista o prueba Synthetic. Correlacionar registros, trazas y vistas con otros datos proporciona un contexto útil para estimar el impacto en el negocio e identificar la causa raíz de un problema rápidamente.

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/full-stack-cover.png" alt="Correlación de pila completa" style="width:100%;" >}}

Esta guía le explica cómo correlacionar los datos de su pila completa. Dependiendo de su caso de uso, puede omitir ciertos pasos a continuación. Los pasos que dependen de otros se indican explícitamente.

1. [Correlacione registros del lado del servidor con trazas](#correlate-server-side-logs-with-traces)
   * [Correlacione registros de aplicaciones](#correlate-application-logs)
   * [Correlacione registros de proxy](#correlate-proxy-logs)
   * [Correlacione registros de bases de datos](#correlate-database-logs)
2. [Correlacione productos de frontend](#correlate-frontend-products)
   * [Correlacione registros de navegador con RUM](#correlate-browser-logs-with-rum)
3. [Correlacione la experiencia del usuario con el comportamiento del servidor](#correlate-user-experience-with-server-behavior)
   * [Correlacione vistas de RUM con trazas](#correlate-rum-views-with-traces)
   * [Aproveche la correlación de trazas para solucionar problemas de pruebas Synthetic](#leverage-trace-correlation-to-troubleshoot-synthetic-tests)

## Correlacione registros del lado del servidor con trazas {#correlate-server-side-logs-with-traces}

Cuando sus usuarios encuentran errores o alta latencia en su aplicación, ver los registros específicos de una solicitud problemática puede revelar exactamente qué salió mal. Al reunir todos los registros relacionados con una solicitud determinada, puede ver con gran detalle cómo se manejó de principio a fin para que pueda diagnosticar el problema rápidamente.

Correlacionar sus registros con trazas también facilita [una estrategia de muestreo agresiva sin perder la consistencia a nivel de entidad][2] con el uso de `trace_id`. Debido a que las trazas y los registros se muestrean de forma independiente, un registro puede contener un ID de traza que hace referencia a una traza que no se conservó. Para obtener más información, consulte [El registro tiene un ID de traza pero la traza asociada falta][21].

[Correlacionar registros de aplicación](#correlate-application-logs) ofrece una visibilidad extensa en toda su pila, pero algunos casos de uso específicos requieren una correlación más profunda en su pila. Siga los enlaces para completar la configuración según el caso de uso:

* [Correlacione registros de proxy](#correlate-proxy-logs)
* [Correlacione registros de base de datos](#correlate-database-logs)

### Correlacione registros de aplicación {#correlate-application-logs}

#### ¿Por qué? {#why}

Los registros de aplicación brindan el mayor contexto sobre la mayoría de los problemas de lógica de negocio y de código. Incluso pueden ayudarle a resolver problemas de otros servicios. Por ejemplo, la mayoría de los ORM registran errores de base de datos.

#### ¿Cómo? {#how}

Utilice una de las [diversas correlaciones OOTB][3]. Si utiliza un rastreador personalizado o si tiene algún problema, consulte las [preguntas frecuentes sobre correlación][4].

### Correlacione registros de proxy {#correlate-proxy-logs}

#### ¿Por qué? {#why-1}

Los registros de proxy proporcionan más información que los registros de aplicaciones, ya que cubren más puntos de entrada y ofrecen información sobre contenido estático y redirecciones.

#### ¿Cómo? {#how-1}

El rastreador de aplicaciones genera ID de traza de forma predeterminada. Esto se puede cambiar inyectando `x-datadog-trace-id` en los encabezados de las solicitudes HTTP.

#### NGINX {#nginx}

Para correlacionar los registros de NGINX con las trazas, debe configurar su `log_format` de NGINX para incluir el ID de traza y luego configurar una canalización de Datadog para extraer ese ID de sus registros.

Consulte [Instrumentación de NGINX][20] para obtener instrucciones de configuración completas de principio a fin.

### Correlacione registros de base de datos {#correlate-database-logs}

#### ¿Por qué? {#why-2}

Los registros de bases de datos suelen ser difíciles de contextualizar debido a las similitudes en las consultas, la anonimización de variables y el uso intensivo.

Por ejemplo, las consultas lentas en producción son difíciles de reproducir y analizar sin invertir mucho tiempo y recursos. A continuación, se muestra un ejemplo de cómo correlacionar el análisis de consultas lentas con las trazas.

#### ¿Cómo? {#how-2}

#### PostgreSQL {#postgresql}

##### Enriquezca los registros de su base de datos {#enrich-your-database-logs}

Los registros predeterminados de PostgreSQL no son detallados. Siga [esta guía de integración][8] para enriquecerlos.

Las mejores prácticas para consultas lentas también sugieren registrar automáticamente los planes de ejecución de las sentencias lentas, para que no tenga que ejecutar `EXPLAIN` manualmente. Para ejecutar `EXPLAIN` automáticamente, actualice `/etc/postgresql/<VERSION>/main/postgresql.conf` con:

```conf
session_preload_libraries = 'auto_explain'
auto_explain.log_min_duration = '500ms'
```

Las consultas que duran más de 500ms registran su plan de ejecución.

**Nota**: `auto_explain.log_analyze = 'true'` proporciona aún más información, pero afecta considerablemente el rendimiento. Para obtener más información, consulte la [documentación oficial][9].

##### Inyecte trace_id en los registros de su base de datos {#inject-trace-id-into-your-database-logs}

Inyecte `trace_id` en la mayoría de los registros de su base de datos con [comentarios SQL][10]. Aquí tiene un ejemplo con Flask y SQLAlchemy:

```python
if os.environ.get('DD_LOGS_INJECTION') == 'true':
    from ddtrace import tracer
    from sqlalchemy.engine import Engine
    from sqlalchemy import event

    @event.listens_for(Engine, "before_cursor_execute", retval=True)
    def comment_sql_calls(conn, cursor, statement, parameters, context, executemany):
        trace_ctx = tracer.get_log_correlation_context()
        statement = f"{statement} -- dd.trace_id=<{trace_ctx['trace_id']}>"
        return statement, parameters
```

**Nota**: Esto solo correlaciona los registros que incluyen una sentencia de consulta. Los registros de error como `ERROR:  duplicate key value violates unique constraint "<TABLE_KEY>"` quedan fuera de contexto. La mayor parte del tiempo, aún puede obtener información de error a través de los registros de su aplicación.

Clone y personalice la canalización de PostgreSQL:

1. Agregue un nuevo [analizador grok][6]:
   ```text
   extract_trace %{data}\s+--\s+dd.trace_id=<%{notSpace:dd.trace_id}>\s+%{data}
   ```

2. Agregue un [remapeador de ID de traza][7] en el atributo `dd.trace_id`.

Aquí tiene un ejemplo de un plan de ejecución de consulta lenta de una traza lenta:

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/slow-query-root-cause.png" alt="Correlación de registros de consultas lentas" style="width:100%;" >}}

## Correlacione productos de frontend {#correlate-frontend-products}

### Correlacione registros del navegador con RUM y Session Replay {#correlate-browser-logs-with-rum-session-replay}

#### ¿Por qué? {#why-3}

Los [registros del navegador][11] dentro de un evento de RUM brindan contexto e información útil sobre un problema. En el siguiente ejemplo, los registros del navegador indican que la causa raíz de la consulta incorrecta es un ID de usuario no válido.

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/browser-logs-in-rum.png" alt="Registros del navegador en una acción de RUM" style="width:100%;" >}}

Correlacionar sus registros del navegador con RUM también facilita una [estrategia de muestreo agresiva sin perder la consistencia a nivel de entidad][2] con el uso de atributos como `session_id` y `view.id`.

#### ¿Cómo? {#how-3}

Los registros del navegador y los eventos de RUM se correlacionan automáticamente. Para obtener más información, consulte [Facturación de RUM y Session Replay][12]. Debe [hacer coincidir las configuraciones de RUM Browser SDK y Logs SDK][13].

## Correlacione la experiencia del usuario con el comportamiento del servidor {#correlate-user-experience-with-server-behavior}

El monitoreo tradicional de backend y frontend está aislado y puede requerir flujos de trabajo separados para solucionar problemas en toda la pila. Las correlaciones de pila completa de Datadog le permiten identificar una causa raíz (ya sea que provenga de un problema del navegador o de un tiempo de inactividad de la base de datos) y estimar el impacto en el usuario.

Esta sección le muestra cómo habilitar estas correlaciones:

* [Correlacione vistas de RUM con trazas](#correlate-rum-views-with-traces)
* [Aproveche la correlación de trazas para solucionar problemas de pruebas Synthetic](#leverage-trace-correlation-to-troubleshoot-synthetic-tests)

### Correlacione vistas de RUM con trazas {#correlate-rum-views-with-traces}

#### ¿Por qué? {#why-4}

La integración de APM con RUM y Session Replay le permite ver sus datos de frontend y backend en una sola vista, además de:

* Identifique rápidamente problemas en cualquier parte de su stack, incluido el frontend
* Comprenda completamente lo que experimentan sus usuarios

#### ¿Cómo? {#how-4}

Puede acceder a las vistas de RUM en [Trace Explorer][14] y a las trazas de APM en [RUM Explorer][15]. Para obtener más información, consulte [Conectar RUM y trazas][16]. 

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/trace-details-rum.png" alt="Información de RUM en una traza" style="width:100%;" >}}

No existe una correlación directa entre las vistas de RUM y los registros del servidor. Para ver eventos de RUM en un registro y registros en un evento de RUM, haga clic en la pestaña {{< ui >}}Traces{{< /ui >}}. 

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/rum-action-server-logs.png" alt="Registros en una vista previa de traza de acción de RUM" style="width:100%;" >}}

### Aproveche la correlación de trazas para solucionar problemas de pruebas Synthetic {#leverage-trace-correlation-to-troubleshoot-synthetic-tests}

#### ¿Por qué? {#why-5}

La integración de APM con Synthetic Monitoring le permite navegar desde una ejecución de prueba fallida hasta la causa raíz del problema con la traza generada por la prueba.

{{< img src="logs/guide/ease-troubleshooting-with-cross-product-correlation/synthetic-trace-root-cause.png" alt="Causa raíz de un fallo en una prueba Synthetic" style="width:100%;" >}}

Los detalles de red de su prueba, junto con la información de backend, infraestructura y registros de su traza y los eventos de RUM (solo para [pruebas de navegador][17]), le permiten acceder a detalles adicionales sobre el comportamiento de su aplicación y la experiencia del usuario.

#### ¿Cómo? {#how-5}

Después de habilitar APM en el punto de conexión de su aplicación, puede acceder a las trazas de APM en la [página de Synthetic Monitoring & Continuous Testing][18]. 

Para obtener más información, consulte [Conectar pruebas Synthetic y trazas][19].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/getting_started/tagging/unified_service_tagging
[2]: /es/logs/indexes/#sampling-consistently-with-higher-level-entities
[3]: /es/tracing/other_telemetry/connect_logs_and_traces
[4]: /es/tracing/faq/why-cant-i-see-my-correlated-logs-in-the-trace-id-panel
[5]: /es/tracing/trace_collection/proxy_setup/?tab=nginx
[6]: /es/logs/log_configuration/processors/grok_parser/
[7]: /es/logs/log_configuration/processors/trace_remapper/
[8]: /es/integrations/postgres/?tab=host#log-collection
[9]: https://www.postgresql.org/docs/13/auto-explain.html
[10]: https://www.postgresql.org/docs/13/sql-syntax-lexical.html#SQL-SYNTAX-COMMENTS
[11]: /es/logs/log_collection/javascript/
[12]: /es/account_management/billing/rum/#how-do-you-view-logs-from-the-browser-collector-in-rum
[13]: /es/real_user_monitoring/setup/install/?platform=browser
[14]: https://app.datadoghq.com/apm/traces
[15]: https://app.datadoghq.com/rum/explorer
[16]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[17]: /es/synthetics/browser_tests/
[18]: https://app.datadoghq.com/synthetics/tests
[19]: /es/synthetics/apm
[20]: /es/tracing/trace_collection/proxy_setup/nginx
[21]: /es/logs/troubleshooting/#log-has-a-trace-id-but-the-associated-trace-is-missing