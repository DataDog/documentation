---
title: Serverless Monitoring para Azure Event Hubs
---
## Descripción general {#overview}

Datadog APM utiliza **spans inferidos** para recopilar trazas y métricas de traza de Azure Event Hubs. Estos spans se generan con los SDK de los trazadores de Datadog y aparecen directamente en las vistas de gráfico de llamas y de cascada. 

Python y Node.js admiten productores; .NET admite tanto productores como consumidores. El rastreo distribuido de Event Hubs no requiere configuración adicional más allá de la instrumentación existente para los usuarios de APM.

## Entornos de ejecución admitidos {#supported-runtimes}

| Entorno de ejecución | Versión mínima del trazador | Capa de Lambda mínima | Versión mínima del kit de desarrollo de software de Azure |
|---|---|---|---|
| Python 3.8/3.9 (Solo productor) | dd-trace-py v3.17.0 | lambda-python v3.19.6 | azure-eventhub >= 5.12.2 |
| Python 3.10+ (Solo productor) | dd-trace-py v3.17.0 | lambda-python v4.8.1 | azure-eventhub >= 5.12.2 |
| Node.js (Solo productor) | dd-trace-js v5.72.0 | lambda-js v12.129.0 | @azure/event-hubs >= 6.0.0 |
| .NET (Productor y consumidor) | dd-trace-dotnet v3.30.0 | N/A | Azure.Messaging.EventHubs >= 5.9.2 |