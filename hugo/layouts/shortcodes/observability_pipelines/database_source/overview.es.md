Las bases de datos a menudo contienen grandes cantidades de registros históricos, de auditoría u operativos. Para muchos sistemas heredados, de planificación de recursos empresariales (ERP) y basados en IoT, estas bases de datos sirven como capas de almacenamiento para información importante. Los Teams a menudo dependen de estos registros para el monitoreo, las alertas y la creación de paneles en su herramienta de registro o seguridad preferida.

Observability Pipelines {{ .Get "source" }} fuente{{ if eq (.Get "source") "MySQL" }} (incluye Amazon RDS y Amazon Aurora){{ end }} le permite conectarse a su base de datos para que pueda consultar y procesar datos de registros en Observability Pipelines, y enrutar sus eventos de registro que están almacenados como registros de base de datos.

**Nota**: Observability Pipelines Worker solo puede ejecutar consultas SQL de solo lectura en las bases de datos compatibles.
