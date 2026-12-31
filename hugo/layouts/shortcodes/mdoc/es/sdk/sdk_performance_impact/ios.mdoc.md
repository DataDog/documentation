<!--
This partial contains SDK performance impact content for the iOS SDK.
-->

Utilice estos benchmarks para evaluar el impacto del SDK en la CPU, la memoria, el tiempo de inicio y el tamaño de su aplicación.

### Benchmarks de impacto en el rendimiento {% #performance-impact-benchmarks %}

Para simular el uso típico del SDK de Datadog, se integró en la aplicación [Beam][1] y se simuló el comportamiento típico del usuario (desplazarse por el feed, navegar por subreddits).

Las funciones del SDK utilizadas:
1. Instrumentación básica de RUM para el seguimiento de vistas, acciones y recursos
2. Logging
3. Tracing

La siguiente tabla muestra los resultados.

| Medición       | con SDK                        | sin SDK |
|-------------------|---------------------------------|-------------|
| Uso máximo de CPU    | 44 %                             | 40 %         |
| Uso máximo de memoria | 72.4 MB                         | 67.96 MB    |
| Tiempo de inicio de la aplicación  | Sin impacto significativo           | Sin impacto significativo |
| Tamaño del paquete       | 23.6 MB                         | 22.2 MB     |
| Uso de red     | 21.88 KB enviados, 1.68 KB recibidos | No aplica         |

Para obtener detalles sobre estos benchmarks, consulte la [documentación de rendimiento del SDK][2].

### Benchmarks continuos {% #continuous-benchmarks %}

Datadog cuenta con una infraestructura interna de benchmarking continuo. Las pruebas de UI se ejecutan automáticamente en una aplicación de benchmark para cada cambio en el SDK. Esto permite a Datadog detectar regresiones de rendimiento de forma temprana y evitar que lleguen a las versiones de producción.

Consulte el [código fuente de la aplicación de pruebas de rendimiento en GitHub][3].

[1]: https://github.com/awkward/beam
[2]: https://github.com/DataDog/dd-sdk-ios/blob/develop/docs/sdk_performance.md
[3]: https://github.com/DataDog/dd-sdk-ios/tree/develop/BenchmarkTests
