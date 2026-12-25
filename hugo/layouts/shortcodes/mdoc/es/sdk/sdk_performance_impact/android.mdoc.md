<!--
This partial contains SDK performance impact content for the Android SDK.
-->

Utilice estos puntos de referencia para evaluar el impacto del SDK en la CPU, la memoria, el tiempo de inicio y el tamaño de su aplicación.

### Puntos de referencia de impacto en el rendimiento {% #performance-impact-benchmarks %}

Para simular el uso típico del SDK de Datadog, se integró en la aplicación [Docile-Alligator/Infinity-For-Reddit][1] y se simuló el comportamiento típico del usuario (desplazarse por el feed, navegar por subreddits).

Se agregaron los siguientes módulos del SDK a la aplicación:

* `dd-sdk-android-logs`
* `dd-sdk-android-trace`
* `dd-sdk-android-rum`
* `dd-sdk-android-okhttp`
* `dd-sdk-android-glide`

El SDK se configuró con los ajustes predeterminados.

La siguiente tabla muestra los resultados.

| Medición       | con SDK                       | sin SDK    |
|-------------------|---------------------------------|----------------|
| Uso máximo de CPU    | 26.8%                          | 25.2%          |
| Uso máximo de memoria | 432.6 MB                       | 437 MB         |
| Tiempo de inicio de la aplicación  | 243 ms                         | 228.8 ms       |
| Tamaño del APK          | 11.566.506 bytes                 | 11.044.045 bytes |
| Uso de red     | 72.5 KB enviados, 22.9 KB recibidos | n/a            |

Para obtener detalles sobre estos puntos de referencia, consulte la [documentación de rendimiento del SDK][2].

### Evaluación comparativa continua {% #continuous-benchmarks %}

Datadog cuenta con una infraestructura interna de evaluación comparativa continua. Existe un conjunto interno de pruebas de UI que se ejecutan en una aplicación especial de evaluación comparativa para cada cambio realizado en el SDK. De esta manera, Datadog puede detectar regresiones de rendimiento de forma temprana y evitar que lleguen a las versiones de producción.

Consulte el [código fuente de la aplicación de evaluación comparativa][3].

[1]: https://github.com/Docile-Alligator/Infinity-For-Reddit
[2]: https://github.com/DataDog/dd-sdk-android/blob/develop/docs/sdk_performance.md
[3]: https://github.com/DataDog/dd-sdk-android/tree/develop/sample/benchmark
