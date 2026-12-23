---
title: Serverless Monitoring para Azure Service Bus
---
## Descripción general {#overview}

Datadog APM utiliza **intervalos inferidos** para recopilar trazas y métricas de traza de Azure Service Bus. Estos intervalos aparecen directamente en las vistas de gráfico de llamas y de cascada.

Para Python y Node.js, Datadog rastrea los productores de Service Bus y los consumidores de Azure Functions. .NET admite el rastreo completo de productores y consumidores. El rastreo distribuido de Service Bus no requiere configuración adicional más allá de la instrumentación existente para los usuarios de APM.

{{< img src="serverless/azure_database_messaging/azure_service_bus/azure_service_bus_service_map.png" alt="Mapa de servicios que muestra cómo una solicitud pasa por Azure API Management hacia los servicios de backend. Texto alternativo sugerido: Traza distribuida de Datadog que conecta las solicitudes de frontend con los servicios de backend de .NET a través de Azure API Management." style="width:100%;">}}

## Entornos de ejecución admitidos {#supported-runtimes}

| Entorno de ejecución | Versión mínima del rastreador | Capa de Lambda mínima | SDK de Azure mínimo |
|---|---|---|---|
| Python 3.8/3.9 (Productor + consumidor de Azure Functions) | dd-trace-py v3.10.0 | lambda-python v3.19.6 | azure-servicebus >= 7.14.2 |
| Python 3.10+ (Productor + consumidor de Azure Functions) | dd-trace-py v3.10.0 | lambda-python v4.8.1 | azure-servicebus >= 7.14.2 |
| Node.js (Productor + consumidor de Azure Functions) | dd-trace-js v5.73.0 | lambda-js v12.129.0 | @azure/service-bus >= 7.9.2 |
| .NET (Productor y consumidor) | dd-trace-dotnet v3.30.0 | N/A | Azure.Messaging.ServiceBus >= 7.14.0 |