---
description: Obtenga información sobre las capacidades de búsqueda en diferentes productos
  de Datadog
further_reading:
- link: /getting_started/search/
  tag: Documentación
  text: Primeros pasos con la búsqueda
title: Búsqueda específica del producto
---
## Descripción general {#overview}

Cada producto de Datadog ofrece capacidades de búsqueda únicas optimizadas para su caso de uso. Esta página proporciona un índice completo de recursos de sintaxis de búsqueda específicos de cada producto para ayudarle a encontrar la documentación adecuada para sus necesidades.

## Familias de sintaxis de búsqueda {#search-syntax-families}

Existen dos familias principales de sintaxis de búsqueda en los productos de Datadog:

**Sintaxis basada en métricas**: utilizada por Metrics y Cloud Cost Management para consultas de datos de series temporales con filtrado y agregación basados en etiquetas.

**Sintaxis basada en eventos**: utilizada por Log Management y adoptada por la mayoría de los demás productos de Datadog, incluidas las trazas, RUM, CI/CD, Observability Pipelines y más. Esta sintaxis proporciona una búsqueda facetada flexible con operadores booleanos y coincidencia de patrones.

## Métricas {#metrics}

Las métricas utilizan una sintaxis especializada basada en métricas para filtrar y agregar datos de series temporales.

Para obtener más información, consulte [Filtrado avanzado][1].

### Capacidades clave {#key-capabilities}
* Filtrado basado en etiquetas con lógica booleana (`AND`, `OR`, `NOT`) u operadores simbólicos (`&&`, `||`, `!`)
* Coincidencia con comodines en nombres de métricas y valores de etiquetas
* Agregación por múltiples dimensiones de etiquetas
* Filtrado por variable de plantilla para paneles dinámicos
* Filtrado de espacios de nombres de métricas para consultas organizadas
* **Coincidencia que distingue entre mayúsculas y minúsculas** para nombres de métricas

{{% collapse-content title="Ejemplos de sintaxis" level="h3" expanded=false %}}

```text
# Filter metrics by tag
system.cpu.idle{host:prod-*}

# Boolean operators for tag filtering
avg:system.cpu.user{env:staging AND (availability-zone:us-east-1a OR availability-zone:us-east-1c)} by {availability-zone}

# Combine multiple tag filters
system.disk.used{env:production,datacenter:us-east-1}

# Wildcard filtered query
avg:system.disk.in_use{!device:/dev/loop*} by {device}

# Wildcard matching on tags
aws.ec2.cpuutilization{instance-type:t3.*}

# Exclude specific tags
system.mem.used{env:production AND NOT service:test}
```
{{% /collapse-content %}}


## Logs {#logs}

Log Management utiliza una sintaxis de búsqueda basada en eventos, que sirve como base para las capacidades de búsqueda de muchos otros productos.

Para obtener una referencia completa de los operadores de búsqueda de registros, comodines, facetas y consultas avanzadas, consulte [Sintaxis de búsqueda de registros][2].

### Capacidades clave {#key-capabilities-1}
* Búsqueda de texto completo en mensajes de registro con comodines y coincidencia de frases
* Búsqueda estructurada por facetas en atributos (etiquetas, campos personalizados, atributos estándar)
* Detección y extracción de patrones mediante patrones de parseo
* Operadores booleanos avanzados (AND, OR, NOT) y agrupación
* Consultas de rango para valores numéricos y marcas de tiempo

{{% collapse-content title="Ejemplos de sintaxis" level="h3" expanded=false %}}

```text
# Search for error messages containing "timeout"
status:error "timeout"

# Query HTTP errors with status codes 500-599
@http.status_code:[500 TO 599]

# Combine multiple conditions
service:web-api env:(production OR dev) AND @duration:>1000

# Wildcard search for specific services
service:payment-* AND status:error

# Exclude specific values
env:production NOT service:background-worker
```
{{% /collapse-content %}}

## Trazas {#traces}

APM y Distributed Tracing utilizan sintaxis de búsqueda basada en eventos para consultar tramos y trazas.

Para obtener más información sobre cómo consultar tramos y trazas con filtros de servicio, recurso y etiqueta, consulte [Trace Query Syntax][3].

### Capacidades clave {#key-capabilities-2}
* Consultar tramos por nombre de servicio, operación y recurso
* Filtrar por etiquetas a nivel de traza y de tramo
* Buscar en trazas distribuidas que abarcan múltiples servicios
* Consultas basadas en la duración para el análisis de rendimiento
* Seguimiento de errores con códigos de estado y mensajes de error

{{% collapse-content title="Ejemplos de sintaxis" level="h3" expanded=false %}}

```text
# Find errors in a specific service
service:payment-api status:error

# Query by resource and HTTP method
resource_name:"/api/v1/checkout" @http.method:POST

# Search for slow traces
service:web-api* @duration:>1s

# Trace queries across service dependencies
@span.parent.service:frontend service:backend

# Filter by custom span tags
service:database @db.statement:"SELECT *" @db.row_count:>1000
```
{{% /collapse-content %}}

## Recursos adicionales específicos del producto {#additional-product-specific-resources}

{{< whatsnext desc="Documentación de sintaxis de búsqueda específica del producto para otros productos de Datadog:" >}}
  {{< nextlink href="/continuous_integration/explorer/search_syntax" >}}CI Visibility Explorer: Consultar canalizaciones, pruebas y eventos de CI/CD{{< /nextlink >}}
  {{< nextlink href="/continuous_delivery/explorer/search_syntax" >}}CD Visibility Explorer: Buscar y filtrar eventos de despliegue y ejecuciones{{< /nextlink >}}
  {{< nextlink href="/monitors/manage/search" >}}Monitor Search: Encontrar y filtrar monitores por estado, tipo, etiquetas y condiciones de alerta{{< /nextlink >}}
  {{< nextlink href="/observability_pipelines/processors/filter" >}}Observability Pipelines Filter Processor: Sintaxis de consulta para filtrar datos de canalización{{< /nextlink >}}
  {{< nextlink href="/product_analytics/analytics_explorer/search_syntax" >}}Product Analytics Explorer Search: Buscar interacciones de usuario y eventos de análisis de producto{{< /nextlink >}}
  {{< nextlink href="/quality_gates/explorer/search_syntax" >}}Quality Gates Explorer Syntax: Consultar las reglas de Quality Gates y los resultados de evaluación{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/" >}}RUM Explorer Search: Buscar sesiones de usuario, vistas, acciones y errores{{< /nextlink >}}
  {{< nextlink href="/security/sensitive_data_scanner/scanning_rules/custom_rules" >}}Sensitive Data Scanner Custom Rules: Patrones de expresiones regulares y sintaxis de coincidencia para escanear datos confidenciales{{< /nextlink >}}
  {{< nextlink href="/events/explorer/searching" >}}Service Management Events Search: Consultar y filtrar eventos de Service Management{{< /nextlink >}}
  {{< nextlink href="/ddsql_reference" >}}SQL Reference for Logs: Sintaxis SQL para análisis avanzado de registros{{< /nextlink >}}
  {{< nextlink href="/tests/explorer/search_syntax" >}}Test Optimization Explorer Search Syntax: Buscar y analizar datos de ejecución de pruebas{{< /nextlink >}}
  {{< nextlink href="/observability_pipelines/search_syntax/logs" >}}Observability Pipelines Search Syntax: Filtrar registros para sus procesadores{{< /nextlink >}}
{{< /whatsnext >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/metrics/advanced-filtering
[2]: /es/logs/explorer/search_syntax
[3]: /es/tracing/trace_explorer/query_syntax