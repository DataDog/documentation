---
description: Encuentre datos confidenciales como PII, datos financieros y secretos
  en reposo en Snowflake, PostgreSQL y Amazon S3 con Datadog Data Security.
disable_toc: false
further_reading:
- link: /security/data_security/setup/
  tag: Documentación
  text: Configure Data Security
- link: /security/data_security/findings/
  tag: Documentación
  text: Investigue los hallazgos de Data Security
- link: /security/sensitive_data_scanner/scanning_rules/library_rules/
  tag: Documentación
  text: Reglas de la biblioteca de Sensitive Data Scanner
title: Data Security
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="¡Únase a la vista previa!">}}
Data Security está en versión preliminar. Para solicitar acceso, complete el formulario.
{{< /callout >}}

## Descripción general {#overview}

Data Security es el producto de Data Security Posture Management (DSPM) de Datadog. Escanea sus almacenes de datos en reposo, encuentra datos confidenciales como información de identificación personal (PII), datos financieros y secretos, y le muestra qué bases de datos, tablas, columnas y buckets los contienen. Úselo para realizar un seguimiento de los datos confidenciales a medida que se copian entre almacenes de datos, incluidos los datos personales cubiertos por regulaciones como GDPR y CCPA.

Data Security se basa en los servicios de Datadog que ya utiliza. Si utiliza Data Observability en Snowflake, Database Monitoring en PostgreSQL o Agentless Scanning en AWS, las integraciones que necesita Data Security ya están implementadas.

## Almacenes de datos admitidos {#supported-data-stores}

| | Snowflake | PostgreSQL | Amazon S3 |
|---|---|---|---|
| **Servicio de Datadog requerido** | [Data Observability][1] con la integración de Snowflake | [Database Monitoring][2] en PostgreSQL | [Agentless Scanning][3] en AWS |
| **Dónde se ejecuta el escaneo** | Escáner alojado en Datadog | Datadog Agent en su entorno | Escáner Agentless en su cuenta de AWS |
| **Unidad escaneada** | Tabla | Tabla | Archivo |
| **Guía de configuración** | [Snowflake][4] | [PostgreSQL][5] | [Amazon S3][6] |

## Cómo funciona {#how-it-works}

Data Security escanea una muestra de cada recurso con las [reglas de la biblioteca de Sensitive Data Scanner][7]. Las reglas de la biblioteca cubren categorías como PII, datos financieros, información de red y secretos.

Cuando una regla coincide, Data Security crea un hallazgo. Un hallazgo vincula una regla con un recurso: una tabla para Snowflake y PostgreSQL, o un archivo para Amazon S3. Cada hallazgo registra la ubicación de la coincidencia (como la columna), el número de coincidencias y el número de filas escaneadas. Data Security no almacena los valores coincidentes.

### Manejo de datos {#data-handling}

El siguiente diagrama muestra dónde se ejecuta cada escaneo y qué recibe Datadog.

{{< img src="security/data_security/how_data_security_scans.png" alt="Diagrama de las tres rutas de escaneo. Un escáner alojado en Datadog lee filas muestreadas de Snowflake y las escanea en la memoria. El Datadog Agent escanea filas de PostgreSQL y los escáneres Agentless escanean archivos de Amazon S3 en el entorno del cliente. Solo los hallazgos van a Data Security." style="width:100%;" >}}

| | Snowflake | PostgreSQL | Amazon S3 |
|---|---|---|---|
| **Los datos escaneados salen de su entorno** | Sí. Un escáner alojado en Datadog lee filas muestreadas y las mantiene en la memoria solo durante el escaneo. Datadog almacena solo los metadatos de la coincidencia. | No. El Agent escanea los datos en su entorno y envía solo los metadatos de la coincidencia a Datadog. | No. El escáner lee archivos en su cuenta de AWS y envía solo los metadatos de la coincidencia a Datadog. |
| **Tamaño de la muestra** | Una muestra de filas por tabla | Una muestra de filas por tabla | Hasta 1.000 archivos por bucket |
| **Frecuencia de escaneo** | Cada tabla al menos una vez cada 7 días | Continuamente, unas pocas tablas a la vez | Cada bucket como máximo una vez cada 7 días |

Debido a que Data Security escanea una muestra, no se garantiza que un recurso sin hallazgos esté libre de datos confidenciales.

## Limitaciones de la versión preliminar {#preview-limitations}

Durante la versión preliminar, Data Security tiene las siguientes limitaciones:

- El escaneo utiliza las reglas de la biblioteca de Sensitive Data Scanner. Las reglas personalizadas no son compatibles, y los grupos y reglas de escaneo son de solo lectura.
- Data Security detecta datos confidenciales pero no los remedia. No modifica los permisos de acceso, no enmascara datos ni oculta valores.
- Data Security no guarda historial de escaneo. Cuando un escaneo posterior ya no encuentra datos confidenciales en un recurso, su hallazgo desaparece.
- El escaneo de Snowflake cubre solo tablas base. Las vistas, tablas externas, tablas de eventos y vistas materializadas no se escanean.
- El escaneo de Amazon S3 admite archivos CSV, JSON, Parquet, texto sin formato, Microsoft Office (como DOCX, XLSX y PPTX), OpenDocument (como ODT) y ZIP. Las imágenes, los archivos binarios y otros formatos se omiten.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/data_observability/
[2]: /es/database_monitoring/setup_postgres/
[3]: /es/security/cloud_security_management/setup/agentless_scanning/enable/
[4]: /es/security/data_security/setup/snowflake/
[5]: /es/security/data_security/setup/postgres/
[6]: /es/security/data_security/setup/amazon_s3/
[7]: /es/security/sensitive_data_scanner/scanning_rules/library_rules/