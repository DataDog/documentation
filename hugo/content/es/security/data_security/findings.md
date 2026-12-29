---
description: Identifique qué bases de datos, tablas, columnas y buckets contienen
  datos sensibles y revise las reglas que coincidieron.
disable_toc: false
further_reading:
- link: /security/data_security/
  tag: Documentación
  text: Resumen de Data Security
- link: /security/sensitive_data_scanner/scanning_rules/library_rules/
  tag: Documentación
  text: Reglas de la biblioteca de Sensitive Data Scanner
title: Investigar hallazgos de Data Security
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="¡Únase a la vista previa!">}}
Data Security está en Preview. Para solicitar acceso, complete el formulario.
{{< /callout >}}

## Descripción general {#overview}

Utilice el [explorador de Data Security][1] para ver dónde se encuentran los datos sensibles en sus almacenes de datos de Snowflake, PostgreSQL y Amazon S3. Comience a nivel de cuenta, luego navegue por bases de datos, esquemas, tablas y columnas (o buckets y archivos) para ver qué reglas coincidieron.

## Encontrar cuentas con datos sensibles {#find-accounts-with-sensitive-data}

De forma predeterminada, el explorador ordena las cuentas por fecha del último escaneo y muestra solo las cuentas donde Data Security encontró datos sensibles. Desactive el interruptor {{< ui >}}Sensitive Data Only{{< /ui >}} para ver todas las cuentas escaneadas, incluidas aquellas sin datos sensibles.

### Filtrar hallazgos {#filter-findings}

Utilice la barra de búsqueda o las facetas para filtrar los hallazgos. La barra de búsqueda autocompleta los nombres y valores de las facetas. Las facetas disponibles incluyen:

- Categoría de datos sensibles y regla coincidente
- Tipo de recurso: Snowflake, PostgreSQL o Amazon S3
- Nombre de la cuenta

Para filtrar directamente desde la lista, haga clic en una etiqueta o categoría en una fila y elija incluir o excluir ese valor.

## Explorar una cuenta {#explore-an-account}

Haga clic en una cuenta para inspeccionar sus recursos. El árbol a la izquierda muestra las bases de datos, los esquemas y las tablas (o los buckets y las carpetas) de la cuenta y resalta los recursos que contienen datos sensibles. Haga clic en una carpeta para filtrar la lista, o haga clic en una tabla o archivo para abrir su panel lateral.

## Revisar un recurso {#review-a-resource}

El panel lateral de una tabla o archivo muestra:

- Reglas coincidentes y sus descripciones
- Columnas afectadas (para tablas)
- Gravedad, según la regla coincidente
- Marcos de cumplimiento afectados
- Número de coincidencias
- Número de filas escaneadas del total (por ejemplo, {{< ui >}}Scanned rows: 100 out of 50,000{{< /ui >}})
- Cuándo se detectó el hallazgo por primera vez

Agrupe los hallazgos por columna o por regla, y active {{< ui >}}All scanned columns{{< /ui >}} para incluir columnas sin coincidencias. Para tablas de Snowflake, haga clic en {{< ui >}}View in Data Observability{{< /ui >}} para abrir la tabla en el catálogo de Data Observability.

<div class="alert alert-info">Data Security registra dónde ocurre una coincidencia, no los valores coincidentes.</div>

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/sensitive-data-scanner/data-security