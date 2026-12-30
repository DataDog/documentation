---
aliases:
- /es/developers/metrics/metrics_units
- /es/developers/metrics/units/
description: Establezca unidades en sus métricas para que los valores se muestren
  en el orden de magnitud correcto en gráficos y widgets.
further_reading:
- link: /dashboards/
  tag: Documentación
  text: Visualice sus datos para obtener información
- link: /dashboards/guide/unit-override/
  tag: Documentación
  text: Personalice sus visualizaciones con la anulación de unidades
title: Unidades de métricas
---
## Descripción general {#overview}

Las unidades de métricas se muestran en lugares como gráficos de series temporales, widgets de valor de consulta y listas principales.

{{< img src="metrics/units/redis_dash_metrics_units.png" alt="Unidades de métricas de Redis dash" style="width:100%;">}}

En los gráficos de series temporales, puede pasar el cursor sobre cualquier gráfico para ver las unidades relevantes. Las unidades deben especificarse manualmente, pero si no se establece ninguna unidad, se utiliza la notación de orden de magnitud (por ejemplo: k, M y G para miles, millones y miles de millones, respectivamente). Si se establece una unidad, los datos sin procesar se convierten automáticamente a unidades de visualización legibles utilizando sus órdenes de magnitud relevantes.

Por ejemplo, si tiene un punto de datos que es 3,000,000,000:

* Si no ha especificado una unidad para este punto de datos, se muestra "3G".
* Si especificó que este punto de datos está en bytes, se muestra "3GB".

Para las métricas enviadas por una integración lista para usar, puede verificar si una
unidad ya está definida consultando el Data Collected de esa integración:
Table: los nombres de las métricas seguidos de *Shown as <unit\>* ya tienen una unidad establecida por
la integración. Las métricas sin esta notación no tienen una unidad configurada
de forma predeterminada, por lo que debe establecer una manualmente siguiendo los pasos a continuación.

Haga clic en el botón de pantalla completa en la esquina superior derecha del gráfico para ver las unidades mostradas en la parte inferior:

{{< img src="metrics/units/metrics_units.png" alt="Las unidades de un gráfico de métricas en modo de pantalla completa" style="width:100%;">}}

En un gráfico de métricas, haga clic en el menú contextual (tres puntos verticales) para encontrar la opción {{< ui >}}Metrics Info{{< /ui >}}. Esto abre un panel con una descripción de la métrica. Hacer clic en el nombre de la métrica en este panel abre la métrica en la página de resumen de métricas para un análisis o edición posterior.

{{< img src="metrics/units/metrics_info.png" alt="La opción Metrics Info del menú contextual expandido (tres puntos verticales)" style="width:100%;">}}

Para cambiar una unidad de métrica, navegue a la página [metric summary][1] y seleccione una métrica. Haga clic en {{< ui >}}Edit{{< /ui >}} debajo de {{< ui >}}Metadata{{< /ui >}} y seleccione una unidad, como `bit` o `byte` del menú desplegable.

## Unit list {#unit-list}

Las siguientes unidades pueden estar asociadas con las métricas enviadas a Datadog:

| type        | unit(s) |
|-------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| BYTES       | bit / byte (b) / kibibyte (KiB) / mebibyte (MiB) / gibibyte (GB) / tebibyte (TiB) / pebibyte (PiB) / exbibyte (EiB)                                                                                                                                                                                                         |
| TIME        | nanosegundo (ns) / microsegundo (μs) / milisegundo (ms) / segundo (s) / minuto (min) / hora (hr) / día / semana (wk)                                                                                                                                                                                                            |
| PERCENTAGE  | percent_nano (n%) / percent (%) / apdex / fracción                                                                                                                                                                                                                                                                         |
| NETWORK     | conexión (conn) / solicitud (req) / paquete (pkt) / segmento (seg) / respuesta (rsp) / mensaje (msg) / carga útil / tiempo de espera / datagrama / ruta / sesión / salto                                                                                                                                                                   |
| SYSTEM      | proceso (proc) / hilo / servidor / nodo / falla / servicio (svc) / instancia / cpu |
| DISK        | archivo / inodo / sector / bloque (blk)                                                                                                                                                                                                                                                                                        |
| GENERAL     | búfer / error (err) / lectura (rd) / escritura (wr) / ocurrencia / evento / tiempo / unidad / operación (op) / elemento / tarea / trabajador / recurso (res) / recolección de basura (gc) / correo electrónico / muestra (smpl) / etapa / seguimiento / ubicación / verificación / intento / dispositivo (dev) / actualización (up) / método (mthd) / trabajo / contenedor / ejecución / limitación / invocación / usuario / éxito / compilación / predicción / excepción |
| DB          | tabla / índice (idx) / bloqueo / transacción (tx) / consulta / fila / clave / comando (cmd) / desplazamiento / registro / objeto / cursor / aserción (assert) / escaneo / documento / fragmento / vaciado / combinación / actualización / recuperación / columna (col) / confirmación / espera / ticket / pregunta                                                                  |
| CACHE       | acierto / fallo / desalojo / obtener / establecer                                                                                                                                                                                                                                                                                          |
| MONEY       | dólar ($) / centavo (¢) / microdólar (μ$) / euro (€) / libra (£) / penique (p) / yen (¥)                                                                                                                                                                                                                                      |
| MEMORY      | página (pg) / split                                                                                                                                                                                                                                                                                                          |
| FRECUENCIA   | hertz (Hz) / kilohertz (kHz) / megahertz (MHz) / gigahertz (GHz)                                                                                                                                                                                                                                                           |
| LOGGING     | entry |
| TEMPERATURA | decigrado celsius (d°C) / grado celsius (°C) / grado fahrenheit (°F)                                                                                                                                                                                                                     |
| CPU         | nanocore (ncores) / microcore (μcores) / millicore (mcores) / core / kilocore (Kcores) / megacore (Mcores) / gigacore (Gcores) / teracore (Tcores) / petacore (Pcores) / exacore (Ecores)                                                                                                                                  |
| POTENCIA       | nanovatio (nW) / microvatio (μW) / milivatio (mW) / decivatio (dW) / vatio / kilovatio / megavatio / gigavatio / teravatio                                                                                                                                                                         |
| CORRIENTE     | miliamperio (mA) / amperio (A)                                                                                                                                                                                                                                                                                              |
| POTENCIAL   | milivoltio (mV) / voltio (V)                                                                                                                                                                                                                                                                                                  |
| APM         | tramo |
| SYNTHETICS  | run / paso |

## Number formatting {#number-formatting}

### Unitless formatting {#unitless-formatting}

Para métricas sin unidades, Datadog utiliza los [prefijos SI][2] `k`, `M`, `G` y `T`. Después de `T`, los números se convierten a notación exponencial, la cual también se utiliza para números muy pequeños. De forma predeterminada, Datadog redondea a dos decimales. Para la notación exponencial, el valor predeterminado es cero decimales.

#### Ejemplos {#examples}

| Raw value              | Formatted |
|------------------------|-----------|
| 1                      | 1         |
| 2.7182818284           | 2.72      |
| 1337                   | 1.34k     |
| 31536000               | 31.54M    |
| 4294967296             | 4.29G     |
| 18446744073709552000   | 2e19      |
| 0.001                  | 1e-3      |
| 2.3283064365386963e-10 | 2e-10     |
| inválido                | N/A       |

### Manejo de unidades {#unit-handling}

Las unidades se formatean automáticamente en los gráficos para mayor legibilidad. Para personalizar cómo se etiquetan las unidades, consulte [Personaliza tus visualizaciones con la anulación de unidades][3].

#### Ejemplos {#examples-1}

| Unidad       | Familia    | Valor sin procesar            | Formateado    |
|------------|-----------|----------------------|--------------|
| byte       | bytes     | 1                    | 1 B          |
| kibibyte   | bytes     | 1234235              | 1.18 GiB     |
| kibibyte   | bytes     | 45457878236741230000 | 40374.71 EiB |
| hertz      | frecuencia | 6345223              | 6.35 MHz     |
| cent       | dinero     | 1337                 | 13.37 $      |
| nanosegundo | tiempo      | 0                    | 0s           |
| segundo     | tiempo      | 0.03212              | 32.12ms      |

### Formato de tiempo {#time-formatting}

Las unidades de tiempo entre un minuto y un año se dividen en varias unidades para que sean más legibles. Se aplican las siguientes convenciones:

- Los tiempos cortos se formatean en forma decimal.
- La unidad de tiempo más pequeña son los nanosegundos.
- Los tiempos largos se formatean como días en forma decimal.


#### Ejemplos {#examples-2}

| Segundos sin procesar | Formateado               |
|-------------|-------------------------|
| 0.00123     | 1.23ms                  |
| 0.00012345  | 123.45μs (microsegundos) |
| 1.2345e-9   | 1.23ns                  |
| 95          | 1m 35s                  |
| 3671        | 1h 1m                   |
| 86390       | 1d                      |
| 96400       | 1d 3h                   |
| 52596400    | 608.75 días             |


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/metric/summary
[2]: https://en.wikipedia.org/wiki/Metric_prefix#List_of_SI_prefixes
[3]: /es/dashboards/guide/unit-override/