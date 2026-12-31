---
description: Habilite el escaneo de Data Security en los almacenes de datos de Snowflake,
  PostgreSQL y Amazon S3.
disable_toc: false
further_reading:
- link: /security/data_security/
  tag: Documentación
  text: Resumen de Data Security
- link: /security/data_security/findings/
  tag: Documentación
  text: Investigar hallazgos de Data Security
title: Configurar Data Security
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="¡Únase a la vista previa!">}}
Data Security está en versión preliminar. Para solicitar acceso, complete el formulario.
{{< /callout >}}

## Descripción general {#overview}

Data Security escanea los almacenes de datos que otro servicio de Datadog ya monitorea. Antes de habilitar el escaneo en un almacén de datos, configure el servicio del que depende:

| Almacén de datos | Servicio de Datadog requerido | Guía de configuración |
|---|---|---|
| Snowflake | Data Observability con la integración de Snowflake | [Configurar Data Security para Snowflake][1] |
| PostgreSQL | Database Monitoring con Datadog Agent 7.86.0 o posterior | [Configurar Data Security para PostgreSQL][2] |
| Amazon S3 | Escaneo Agentless en AWS con escáneres en su cuenta de AWS | [Configurar Data Security para Amazon S3][3] |

## Requisitos previos {#prerequisites}

- Su rol de Datadog tiene los [permisos][6] requeridos:

| Acción | Permiso |
|---|---|
| Ver hallazgos y la página de configuración | Data Scanner Read |
| Activar o desactivar el escaneo para una cuenta de Snowflake o un servidor de PostgreSQL | Integrations Manage |
| Agregar o editar una cuenta de AWS | Data Scanner Write |

## Página de configuración {#configuration-page}

Administre el escaneo en la [página de configuración de Data Security][5]. La página tiene una pestaña por almacén de datos: {{< ui >}}Snowflake{{< /ui >}}, {{< ui >}}Postgres{{< /ui >}} y {{< ui >}}AWS{{< /ui >}}.

En las pestañas {{< ui >}}Snowflake{{< /ui >}} y {{< ui >}}Postgres{{< /ui >}}, cada fila es una cuenta de Snowflake o un servidor de PostgreSQL, con las siguientes columnas:

- {{< ui >}}Findings{{< /ui >}}: la cantidad de hallazgos en la cuenta o el servidor.
- {{< ui >}}Issues{{< /ui >}}: la cantidad de problemas de configuración que impiden un escaneo completo, como permisos faltantes.
- {{< ui >}}Last scanned{{< /ui >}}: cuándo Data Security escaneó por última vez la cuenta o el servidor.
- {{< ui >}}Scanning{{< /ui >}}: un interruptor que habilita o deshabilita el escaneo para la cuenta o el servidor.

Haga clic en una fila para abrir su panel lateral. El panel lateral enumera los hallazgos para cada base de datos y los problemas de configuración que se deben solucionar.

### Grupos de escaneo {#scanning-groups}

En la [página de configuración de Data Security][5], la sección {{< ui >}}Scanning Groups{{< /ui >}} es de solo lectura. Data Security aplica todas las [reglas de biblioteca][7] en cada grupo de escaneo.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/data_security/setup/snowflake/
[2]: /es/security/data_security/setup/postgres/
[3]: /es/security/data_security/setup/amazon_s3/
[4]: https://www.datadoghq.com/product-preview/dspm/
[5]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security
[6]: /es/account_management/rbac/permissions/
[7]: /es/security/sensitive_data_scanner/scanning_rules/library_rules/