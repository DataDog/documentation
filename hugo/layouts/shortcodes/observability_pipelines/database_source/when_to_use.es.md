Puede utilizar esta fuente para:

- Extraer periódicamente registros de transacciones o de acceso almacenados en {{ .Get "source" }} para informes de auditoría y cumplimiento.
- Analizar, alertar y crear paneles sobre datos de eventos almacenados en {{ .Get "source" }}. Por ejemplo:
  - Registros de aplicaciones: Muchos dispositivos heredados, regulados o IoT escriben registros en tablas de {{ .Get "source" }}. Estos eventos a menudo contienen actividad de sesión, información del dispositivo y registros personalizados de aplicaciones. El La fuente {{ .Get "source" }} le permite extraer los datos que desea e ingerirlos como registros para alertas e investigaciones posteriores.
  - Eventos operativos y registros críticos para el negocio: Muchas organizaciones almacenan eventos operativos en {{ .Get "source" }} como sistema de registro. Estas bases de datos contienen información como ERP, facturación, pedidos, inventario, emisión de tickets y preparación y entrega de pedidos. Los Teams suelen hacer consultas a las tablas para crear paneles, configurar alertas programadas y realizar investigaciones.
  - Telemetría de dispositivos de borde: Algunos dispositivos más pequeños escriben eventos, como diagnósticos, mantenimiento y errores, en tablas SQL. Por ejemplo, un marcapasos se sincroniza periódicamente y guarda los registros en {{ .Get "source" }}, que un equipo de DevOps utiliza luego en su herramienta de registro.
- Extraer información de usuario o producto almacenada en {{ .Get "source" }} para ayudar en la resolución de problemas o la investigación de amenazas.
