---
description: Analice las tablas de Snowflake en busca de datos confidenciales con
  Data Security mediante su integración de Snowflake para Data Observability.
disable_toc: false
further_reading:
- link: /data_observability/quality_monitoring/data_warehouses/snowflake/
  tag: Documentación
  text: Configure la integración de Snowflake para Data Observability
- link: /security/data_security/findings/
  tag: Documentación
  text: Investigue los hallazgos de Data Security
title: Configure Data Security para Snowflake
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="¡Únase a la vista previa!">}}
Data Security está en versión preliminar. Para solicitar acceso, complete el formulario.
{{< /callout >}}

## Descripción general {#overview}

Data Security analiza tablas de Snowflake a través de la integración de Snowflake que configuró para Data Observability. Un escáner alojado en Datadog lee una muestra de filas de cada tabla. Mantiene las filas en memoria solo durante el análisis y almacena únicamente los metadatos de coincidencia. Cada tabla se analiza al menos una vez cada 7 días.

## Requisitos previos {#prerequisites}

- La [integración de Snowflake para Data Observability][1] está configurada para la cuenta de Snowflake.
- Su rol de Datadog tiene el permiso Integrations Manage para activar el análisis.
- El rol de Snowflake que creó para Datadog tiene acceso de lectura a las bases de datos que desea analizar. Para otorgarlo, siga el paso de acceso de solo lectura de las [instrucciones de configuración de la integración de Snowflake][1], el cual otorga `SELECT` en las tablas de cada base de datos que enumere.

## Costos {#costs}

Los análisis de Data Security se ejecutan como consultas `SELECT` en sus tablas y se facturan como uso normal de warehouse. Se ejecutan en el warehouse que configuró para Data Observability (`DATADOG_WH` de forma predeterminada).

## Habilitar análisis {#enable-scanning}

1. Vaya a la [página de configuración de Data Security][2] y haga clic en la pestaña {{< ui >}}Snowflake{{< /ui >}}. La lista muestra las cuentas de Snowflake conectadas a Data Observability.
1. En la fila de la cuenta que desea analizar, active el interruptor {{< ui >}}Scanning{{< /ui >}} y confirme.

Los hallazgos aparecen en el [explorador de Data Security][3] unos minutos después de activar el análisis.

El análisis se aplica a toda la cuenta. Para analizar una base de datos adicional, otorgue al rol `DATADOG_ROLE` acceso de lectura a esa base de datos.

## Verifique la configuración {#verify-the-setup}

En la pestaña {{< ui >}}Snowflake{{< /ui >}}, haga clic en la cuenta para abrir su panel lateral y, luego, verifique los problemas de configuración:

| Problema de configuración | Causa | Solución |
|---|---|---|
| Bases de datos en las que no se encontraron tablas | El rol `DATADOG_ROLE` no puede enumerar las tablas en estas bases de datos. | Otorgue al rol `DATADOG_ROLE` acceso de lectura a las bases de datos, como se describe en la [configuración de la integración de Snowflake][1]. |
| No se encontraron tablas base de Snowflake | La base de datos no contiene tablas base, o el rol `DATADOG_ROLE` no puede enumerarlas. Data Security solo analiza tablas base. Las vistas, tablas externas, tablas de eventos y vistas materializadas aparecen en el catálogo, pero no se analizan. | Si la base de datos contiene tablas base, verifique los permisos del rol `DATADOG_ROLE`. |

## Ver hallazgos en Data Observability {#view-findings-in-data-observability}

Los hallazgos de Snowflake también aparecen en el catálogo de Data Observability. En una base de datos, esquema o tabla, la fila {{< ui >}}Sensitive Data{{< /ui >}} muestra el número de hallazgos, {{< ui >}}No findings{{< /ui >}} o {{< ui >}}Unscanned{{< /ui >}}. Haga clic en {{< ui >}}View Explorer{{< /ui >}} para abrir el hallazgo en Data Security. La lista de columnas marca las columnas que contienen datos confidenciales.

## Deshabilitar el análisis {#disable-scanning}

1. Vaya a la [página de configuración de Data Security][2] y haga clic en la pestaña {{< ui >}}Snowflake{{< /ui >}}.
1. En la fila de la cuenta, desactive el interruptor {{< ui >}}Scanning{{< /ui >}} y confirme.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/data_observability/quality_monitoring/data_warehouses/snowflake/
[2]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security/snowflake
[3]: https://app.datadoghq.com/sensitive-data-scanner/data-security