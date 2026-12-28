---
aliases:
- /es/developers/dogstatsd/high_throughput/
description: Optimización de DogStatsD para una alta capacidad de procesamiento
further_reading:
- link: extend/dogstatsd
  tag: Documentación
  text: Introducción a DogStatsD
- link: extend/libraries
  tag: Documentación
  text: Bibliotecas de cliente para API y DogStatsD oficiales y creadas por la comunidad
title: Envío de grandes volúmenes de métricas
---
DogStatsD funciona enviando métricas generadas desde su aplicación al [Agent][1] a través de un protocolo de transporte. Este protocolo puede ser UDP (User Datagram Protocol) o [UDS (Unix Domain Socket)][2].

Cuando se utiliza DogStatsD para enviar un gran volumen de métricas a un solo Agent, si no se toman las medidas adecuadas, es común terminar con los siguientes síntomas:

- Uso elevado de CPU del Agent
- Datagramas/métricas descartados
- La biblioteca cliente de DogStatsD (UDS) devuelve errores

La mayoría de las veces, los síntomas pueden aliviarse ajustando algunas opciones de configuración descritas a continuación.

<div class="alert alert-info">
<a href="/agent/configuration/agent-data-plane/">Agent Data Plane</a> es una función en vista previa para procesar cargas de trabajo de métricas personalizadas de alto volumen con una eficiencia mejorada de CPU y memoria. Puede habilitar esta función en vista previa en la <a href="/agent/configuration/agent-data-plane/#enable-the-agent-data-plane">configuración del Agent</a>.
</div>

## Consejos generales {#general-tips}

### Utilice los clientes oficiales de Datadog {#use-datadog-official-clients}

Datadog recomienda utilizar la versión más reciente de los [clientes oficiales de DogStatsD][3] para cada lenguaje de programación principal.

### Habilite el almacenamiento en búfer en su cliente {#enable-buffering-on-your-client}

Algunos clientes de StatsD y DogStatsD, de forma predeterminada, envían una métrica por datagrama. Esto añade una sobrecarga considerable al cliente, al sistema operativo y al Agent. Si su cliente admite el almacenamiento en búfer de varias métricas en un solo datagrama, habilitar esta opción genera mejoras notables.

<div class="alert alert-info">
  Si está utilizando un cliente de DogStatsD mantenido por la comunidad que admite el almacenamiento en búfer, asegúrese de configurar un tamaño máximo de datagrama que no exceda el tamaño del búfer por datagrama del Agent (8KB de forma predeterminada, configurable en el Agent con <code>dogstatsd_buffer_size</code>) y el tamaño máximo de datagrama de la red/SO.
</div>

Aquí hay algunos ejemplos para [clientes oficiales compatibles con DogStatsD][3]:

{{< programming-lang-wrapper langs="go,python,ruby,java,.NET,PHP" >}}
{{< programming-lang lang="go" >}}

De forma predeterminada, la biblioteca oficial de Datadog para Golang [DataDog/datadog-go][1] utiliza almacenamiento en búfer. El tamaño de cada paquete y la cantidad de mensajes utilizan diferentes valores predeterminados para `UDS` y `UDP`. Consulte [DataDog/datadog-go][1] para obtener más información sobre la configuración del cliente.

```go
package main

import (
        "log"
        "github.com/DataDog/datadog-go/v5/statsd"
)

func main() {
  // In this example, metrics are buffered by default with the correct default configuration for UDP.
  statsd, err := statsd.New("127.0.0.1:8125")
  if err != nil {
    log.Fatal(err)
  }

  statsd.Gauge("example_metric.gauge", 1, []string{"env:dev"}, 1)
}
```

[1]: https://github.com/DataDog/datadog-go
{{< /programming-lang >}}
{{< programming-lang lang="python" >}}

Al utilizar la biblioteca oficial de Datadog para Python [datadogpy][1], el siguiente ejemplo utiliza un cliente de DogStatsD con búfer que envía métricas en una cantidad mínima de paquetes. Con el almacenamiento en búfer, el vaciado automático se realiza al alcanzar el límite de tamaño del paquete y cada 300ms (configurable).

```python
from datadog import DogStatsd


# If using client v0.43.0+
dsd = DogStatsd(host="127.0.0.1", port=8125, disable_buffering=False)
dsd.gauge('example_metric.gauge_1', 123, tags=["environment:dev"])
dsd.gauge('example_metric.gauge_2', 1001, tags=["environment:dev"])
dsd.flush()  # Optional manual flush

# If using client before v0.43.0, context manager is needed to use buffering
dsd = DogStatsd(host="127.0.0.1", port=8125)
with dsd:
    dsd.gauge('example_metric.gauge_1', 123, tags=["environment:dev"])
    dsd.gauge('example_metric.gauge_2', 1001, tags=["environment:dev"])
```

<div class="alert alert-danger">
  De forma predeterminada, las instancias del cliente de DogStatsD para Python (incluida la <code>statsd</code> instancia global) no se pueden compartir entre procesos, pero son seguras para subprocesos. Debido a esto, el proceso principal y cada proceso secundario deben crear sus propias instancias del cliente o el almacenamiento en búfer debe deshabilitarse explícitamente configurando <code>disable_buffering</code> a <code>True</code>. Consulte la documentación sobre <a href="https://datadogpy.readthedocs.io/en/latest/#datadog-dogstatsd">datadog.dogstatsd</a> para obtener más detalles.
</div>


[1]: https://github.com/DataDog/datadogpy
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

Al utilizar la biblioteca oficial de Datadog para Ruby [dogstatsd-ruby][1], el siguiente ejemplo crea una instancia de cliente de DogStatsD con búfer que envía métricas en un paquete cuando se activa el vaciado:

```ruby
require 'datadog/statsd'

statsd = Datadog::Statsd.new('127.0.0.1', 8125)

statsd.increment('example_metric.increment', tags: ['environment:dev'])
statsd.gauge('example_metric.gauge', 123, tags: ['environment:dev'])

# synchronous flush
statsd.flush(sync: true)
```

{{< /programming-lang >}}
{{< programming-lang lang="java" >}}


Al utilizar la biblioteca oficial de Datadog para Java [java-dogstatsd-client][1], el siguiente ejemplo crea una instancia de cliente de DogStatsD con búfer con un tamaño máximo de paquete de 1500 bytes, lo que significa que todas las métricas enviadas desde esta instancia del cliente se almacenan en búfer y se envían en paquetes de una longitud máxima de `1500`:

```java
import com.timgroup.statsd.NonBlockingStatsDClient;
import com.timgroup.statsd.StatsDClient;
import java.util.Random;

public class DogStatsdClient {

    public static void main(String[] args) throws Exception {

        StatsDClient Statsd = new NonBlockingStatsDClientBuilder()
            .prefix("namespace").
            .hostname("127.0.0.1")
            .port(8125)
            .maxPacketSizeBytes(1500)
            .build();

        Statsd.incrementCounter("example_metric.increment", ["environment:dev"]);
        Statsd.recordGaugeValue("example_metric.gauge", 100, ["environment:dev"]);
    }
}
```


[1]: https://github.com/DataDog/java-dogstatsd-client
{{< /programming-lang >}}
{{< programming-lang lang=".NET" >}}
Al utilizar la biblioteca oficial de Datadog para C# [dogstatsd-csharp-client][1], el siguiente ejemplo crea un cliente de DogStatsD con UDP como transporte:

```csharp
using StatsdClient;

public class DogStatsdClient
{
    public static void Main()
    {
        var dogstatsdConfig = new StatsdConfig
        {
            StatsdServerName = "127.0.0.1",
            StatsdPort = 8125,
        };

        using (var dogStatsdService = new DogStatsdService())
        {
            if (!dogStatsdService.Configure(dogstatsdConfig))
                throw new InvalidOperationException("Cannot initialize DogstatsD. Set optionalExceptionHandler argument in the `Configure` method for more information.");

            // Counter and Gauge are sent in the same datagram
            dogStatsdService.Counter("example_metric.count", 2, tags: new[] { "environment:dev" });
            dogStatsdService.Gauge("example_metric.gauge", 100, tags: new[] { "environment:dev" });
        }
    }
}
```


[1]: https://github.com/DataDog/dogstatsd-csharp-client
{{< /programming-lang >}}
{{< programming-lang lang="PHP" >}}

Al utilizar la biblioteca oficial de Datadog para PHP [php-datadogstatsd][1], el siguiente ejemplo crea una instancia de cliente de DogStatsD con búfer que envía métricas en un paquete cuando se completa el bloque:

```php
<?php

require __DIR__ . '/vendor/autoload.php';

  use DataDog\BatchedDogStatsd;

$client = new BatchedDogStatsd(
  array('host' => '127.0.0.1',
          'port' => 8125,
     )
);

$client->increment('example_metric.increment', array('environment'=>'dev'));
$client->increment('example_metric.increment', $sampleRate->0.5 , array('environment'=>'dev'));
```


[1]: https://github.com/DataDog/php-datadogstatsd
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

### Muestree sus métricas {#sample-your-metrics}

Es posible reducir el tráfico desde su cliente de DogStatsD al Agent estableciendo un valor de tasa de muestreo para su cliente. Por ejemplo, una tasa de muestreo de `0.5` reduce a la mitad el número de paquetes UDP enviados. Esta solución es un compromiso: usted disminuye el tráfico pero pierde ligeramente en precisión y granularidad.

Para obtener más información y ejemplos de código, consulte [Explicación del parámetro "Sample Rate" de DogStatsD][4].

### Utilice DogStatsD sobre UDS (Unix Domain Socket) {#use-dogstatsd-over-uds-unix-domain-socket}

UDS es un protocolo de comunicación entre procesos utilizado para [transportar cargas útiles de DogStatsD][2]. Tiene poca sobrecarga en comparación con UDP y reduce la huella general de DogStatsD en su sistema.

### Agregación del lado del cliente {#client-side-aggregation}

Las bibliotecas cliente pueden agregar métricas en el lado del cliente, reduciendo el número de mensajes que deben enviarse al Datadog Agent, mejorando el rendimiento de IO y el caudal.

{{< programming-lang-wrapper langs="go,java,.NET" >}}
{{< programming-lang lang="go" >}}

La agregación del lado del cliente solo está disponible en el cliente de Go a partir de la v5.0.0.

Consulte [Agregación del lado del cliente][1] para obtener más información.

[1]: https://github.com/DataDog/datadog-go#client-side-aggregation
{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

La agregación del lado del cliente está disponible en la versión 2.11.0 y posteriores de java-dogstatsd-client, y está habilitada de forma predeterminada a partir de la versión 3.0.0.

```java
StatsDClient Statsd = new NonBlockingStatsDClientBuilder()
    // regular setup
    .enableAggregation(true)
    .build();
```

La agregación del lado del cliente está disponible para gauges, counters y sets.

Consulte [Agregación del lado del cliente][1] para obtener más información.

[1]: https://github.com/DataDog/java-dogstatsd-client#aggregation
{{< /programming-lang >}}

{{< programming-lang lang=".NET" >}}

La agregación del lado del cliente está disponible en el cliente de C# de DogStatsD v7.0.0+ y está habilitada de forma predeterminada. La agregación del lado del cliente está disponible para gauges, counters y sets.

```csharp
var dogstatsdConfig = new StatsdConfig
{
    StatsdServerName = "127.0.0.1",
    StatsdPort = 8125,
    ClientSideAggregation = new ClientSideAggregationConfig()
};
```


Para obtener más información, consulte el [repositorio de DogStatsD para C#][1].

[1]: https://github.com/DataDog/dogstatsd-csharp-client#client-side-aggregation
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

### Ejecute múltiples canalizaciones de procesamiento de métricas para limitar la pérdida de paquetes {#run-multiple-metrics-processing-pipelines-to-limit-packet-drops}

Si su servidor DogStatsD utiliza UDS y está perdiendo paquetes al procesar un alto volumen de tráfico, configurar el servidor para que utilice más CPU puede mejorar la velocidad de procesamiento y disminuir la pérdida de paquetes.

También puede configurar su servidor DogStatsD si la telemetría del cliente indica pérdida de paquetes y el servidor no utiliza más de 2 CPU o 2 núcleos, incluso si están disponibles.

Para reducir la cantidad de paquetes perdidos:

1. Aumente el tamaño de la cola del cliente a `8192`. Para obtener más información, consulte la configuración de la biblioteca cliente. Es posible que observe una disminución en la cantidad de paquetes perdidos y que su aplicación utilice más memoria RAM.
2. Además, puede habilitar la función `dogstatsd_pipeline_autoadjust: true` en la configuración de su Datadog Agent. El Agent utiliza varios núcleos para procesar métricas personalizadas, lo que puede generar un mayor uso de CPU, pero reduce la pérdida de paquetes.

## Búferes del kernel del sistema operativo {#operating-system-kernel-buffers}

La mayoría de los sistemas operativos agregan los datagramas UDP y UDS entrantes que contienen sus métricas a un búfer con un tamaño máximo. Una vez que se alcanza el máximo, los datagramas que contienen sus métricas comienzan a descartarse. Es posible ajustar los valores para darle al Agent más tiempo para procesar las métricas entrantes:

### A través de UDP (User Datagram Protocol) {#over-udp-user-datagram-protocol}

#### Linux {#linux}

En la mayoría de las distribuciones de Linux, el tamaño máximo del búfer del kernel se establece en `212992` de forma predeterminada (208 KiB). Esto se puede confirmar mediante los siguientes comandos:

```bash
$ sysctl net.core.rmem_max
net.core.rmem_max = 212992
```

Para establecer el tamaño máximo del búfer del socket de DogStatsD en 25MiB, ejecute:

```bash
sysctl -w net.core.rmem_max=26214400
```

Agregue la siguiente configuración a `/etc/sysctl.conf` para que este cambio sea permanente:

```conf
net.core.rmem_max = 26214400
```

Luego, establezca la opción de configuración `dogstatsd_so_rcvbuf` del Agent en el mismo número en `datadog.yaml`:

```yaml
dogstatsd_so_rcvbuf: 26214400
```

Consulte la sección [Nota sobre sysctl en Kubernetes][5] si está implementando el Agent o DogStatsD en Kubernetes.

### A través de UDS (Unix Domain Socket) {#over-uds-unix-domain-socket}

#### Linux {#linux-1}

Para los sockets UDS, Linux almacena internamente los datagramas en una cola si el lector es más lento que el escritor. El tamaño de esta cola representa la cantidad máxima de datagramas que Linux almacena en búfer por socket. Este valor puede consultarse con el siguiente comando:

```bash
sysctl net.unix.max_dgram_qlen
```

Si el valor es < 512, puede aumentarlo a 512 o más usando este comando:

```bash
sysctl -w net.unix.max_dgram_qlen=512
```

Agregue la siguiente configuración a `/etc/sysctl.conf` para que este cambio sea permanente:

```conf
net.unix.max_dgram_qlen = 512
```

De la misma manera, `net.core.wmem_max` podría incrementarse a 4MiB para mejorar
el rendimiento de escritura del cliente:

```conf
net.core.wmem_max = 4194304
```

Luego, establezca la opción de configuración `dogstatsd_so_rcvbuf` del Agent en el mismo número en `datadog.yaml`:

```yaml
dogstatsd_so_rcvbuf: 4194304
```

#### Nota sobre sysctl en Kubernetes {#note-on-sysctl-in-kubernetes}

Si está utilizando Kubernetes para implementar el Agent y/o DogStatsD y desea configurar los sysctls como se mencionó anteriormente, establezca su valor por contenedor. Si los sysctls `net.*` están aislados por espacio de nombres, puede establecerlos por pod. Consulte la documentación de Kubernetes sobre [Uso de sysctls en un clúster de Kubernetes][6].

## Asegure tamaños de paquete adecuados {#ensure-proper-packet-sizes}

Evite el uso adicional de CPU enviando paquetes con un tamaño adecuado al servidor DogStatsD en el Datadog Agent. Las versiones más recientes de los clientes oficiales de DogStatsD envían paquetes con un tamaño optimizado para el rendimiento.

Puede omitir esta sección si está utilizando uno de los clientes de Datadog DogStatsD más recientes.

Si los paquetes enviados son demasiado pequeños, el Datadog Agent agrupa varios para procesarlos en lotes más adelante en la canalización. Los clientes oficiales de DogStatsD pueden agrupar métricas para obtener la mejor relación de métricas por paquete.

El Datadog Agent funciona de manera óptima si los clientes de DogStatsD envían paquetes del tamaño de `dogstatsd_buffer_size`. Los paquetes no deben ser más grandes que el tamaño del búfer; de lo contrario, el Agent no puede cargarlos completamente en el búfer sin que las métricas queden malformadas. Utilice el campo de configuración correspondiente en sus clientes de DogStatsD.

<div class="alert alert-info">
  <strong>Nota para UDP</strong>: Debido a que los paquetes UDP generalmente pasan por las capas Ethernet e IP, puede evitar la fragmentación de paquetes IP limitando el tamaño del paquete a un valor inferior al de una sola trama de Ethernet en su red. La mayoría de las veces, las redes IPv4 están configuradas con una MTU de 1500 bytes, por lo que en esta situación el tamaño de los paquetes enviados debe limitarse a 1472.
</div>

<div class="alert alert-info">
  <strong>Nota para UDS</strong>: para obtener el mejor rendimiento, el tamaño del paquete UDS debe ser de 8192 bytes.
</div>

## Limitar el uso máximo de memoria del Agent {#limit-the-maximum-memory-usage-of-the-agent}

El Agent intenta absorber la ráfaga de métricas enviadas por los clientes de DogStatsD, pero para hacerlo, necesita usar memoria. Aunque esto dure poco tiempo y la memoria se libere rápidamente y vuelva a estar disponible para el sistema operativo, se produce un pico que podría ser un problema en entornos de contenedores, donde los límites de uso de memoria podrían provocar la expulsión de pods o contenedores.

Evite enviar métricas en ráfagas en su aplicación; esto evita que el Datadog Agent alcance su uso máximo de memoria.

Otra cosa a tener en cuenta para limitar el uso máximo de memoria es reducir el almacenamiento en búfer. El búfer principal del servidor DogStatsD dentro del Agent se puede configurar mediante el campo `dogstatsd_queue_size` (desde Datadog Agent 6.1.0); su valor predeterminado de `1024` supone un uso máximo aproximado de memoria de 768MB.

<div class="alert alert-danger">
  <strong>Nota</strong>: Reducir el tamaño del búfer podría aumentar la cantidad de paquetes descartados.
</div>

Este ejemplo disminuye el uso máximo de memoria de DogStatsD a aproximadamente 384MB:

```yaml
dogstatsd_queue_size: 512
```

Consulte la siguiente sección sobre detección de ráfagas para ayudarle a detectar ráfagas de métricas de sus aplicaciones.

## Habilitar estadísticas de procesamiento de métricas y detección de ráfagas {#enable-metrics-processing-stats-and-burst-detection}

DogStatsD tiene un modo de estadísticas en el que puede ver qué métricas son las más procesadas.

<div class="alert alert-danger">
  <strong>Nota</strong>: Habilitar el modo de estadísticas de métricas puede disminuir el rendimiento de DogStatsD.
</div>

Para habilitar el modo de estadísticas, puede:

- Establezca `dogstatsd_metrics_stats_enable` en `true` en su archivo de configuración
- Establezca la variable de entorno `DD_DOGSTATSD_METRICS_STATS_ENABLE` en `true`
- Utilice el comando `datadog-agent config set dogstatsd_stats true` para habilitarlo en tiempo de ejecución. Puede deshabilitarlo en tiempo de ejecución utilizando el comando `datadog-agent config set dogstatsd_stats false`.

Cuando este modo esté habilitado, ejecute el comando `datadog-agent dogstatsd-stats`. Se devuelve una lista de las métricas procesadas en orden descendente según las métricas recibidas.

**Nota**: Si el [Agent Data Plane][7] está habilitado, el modo de estadísticas siempre está disponible y no es necesario habilitarlo. Ejecute `agent-data-plane dogstatsd stats` en su lugar.

Mientras funciona en este modo, el servidor DogStatsD ejecuta un mecanismo de detección de ráfagas. Si se detecta una ráfaga, se emite un registro de advertencia. Por ejemplo:

```text
A burst of metrics has been detected by DogStatSd: here is the last 5 seconds count of metrics: [250 230 93899 233 218]
```

## Telemetría del lado del cliente {#client-side-telemetry}

Los clientes de DogStatsD envían métricas de telemetría al Agent de forma predeterminada. Esto le permite identificar mejor dónde hay cuellos de botella y solucionar los problemas. Cada métrica está etiquetada con el lenguaje del cliente y la versión del cliente. Estas métricas no se cuentan como métricas personalizadas.

Cada cliente comparte un conjunto de etiquetas comunes.

| Etiqueta                | Descripción                                       | Ejemplo                |
| ------------------ | ------------------------------------------------- | ---------------------- |
| `client`           | El lenguaje del cliente                        | `client:py`            |
| `client_version`   | La versión del cliente                         | `client_version:1.2.3` |
| `client_transport` | El transporte utilizado por el cliente (`udp` o `uds`) | `client_transport:uds` |

**Nota**: Al usar UDP, el cliente no puede detectar errores de red y las métricas correspondientes no reflejan pérdidas de bytes o paquetes.

{{< programming-lang-wrapper langs="python,ruby,go,java,PHP,.NET" >}}
{{< programming-lang lang="python" >}}

A partir de la versión `0.34.0` del cliente de Python.

`datadog.dogstatsd.client.metrics`
: **Tipo de métrica**: conteo<br>
El número de `metrics` enviados al cliente DogStatsD por su aplicación (antes del muestreo).

`datadog.dogstatsd.client.events`
: **Tipo de métrica**: conteo<br>
La cantidad de `events` enviados al cliente DogStatsD por su aplicación.

`datadog.dogstatsd.client.service_checks`
: **Tipo de métrica**: conteo<br>
La cantidad de `service_checks` enviados al cliente DogStatsD por su aplicación.

`datadog.dogstatsd.client.bytes_sent`
: **Tipo de métrica**: conteo<br>
La cantidad de bytes enviados correctamente al Agent.

`datadog.dogstatsd.client.bytes_dropped`
: **Tipo de métrica**: conteo<br>
La cantidad de bytes descartados por el cliente DogStatsD.

`datadog.dogstatsd.client.packets_sent`
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas enviados correctamente al Agent.

`datadog.dogstatsd.client.packets_dropped` 
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas descartados por el cliente DogStatsD.

Para deshabilitar la telemetría, utilice el método `disable_telemetry`:

```python
statsd.disable_telemetry()
```

Consulte [DataDog/datadogpy][1] para obtener más información sobre la configuración del cliente.


[1]: https://github.com/DataDog/datadogpy
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

A partir de la versión `4.6.0` del cliente Ruby.

`datadog.dogstatsd.client.metrics`
: **Tipo de métrica**: conteo<br>
El número de `metrics` enviados al cliente DogStatsD por su aplicación (antes del muestreo).

`datadog.dogstatsd.client.events`
: **Tipo de métrica**: conteo<br>
La cantidad de `events` enviados al cliente DogStatsD por su aplicación.

`datadog.dogstatsd.client.service_checks`
: **Tipo de métrica**: conteo<br>
La cantidad de `service_checks` enviados al cliente DogStatsD por su aplicación.

`datadog.dogstatsd.client.bytes_sent`
: **Tipo de métrica**: conteo<br>
La cantidad de bytes enviados correctamente al Agent.

`datadog.dogstatsd.client.bytes_dropped`
: **Tipo de métrica**: conteo<br>
La cantidad de bytes descartados por el cliente DogStatsD.

`datadog.dogstatsd.client.packets_sent`
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas enviados correctamente al Agent.

`datadog.dogstatsd.client.packets_dropped` 
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas descartados por el cliente DogStatsD.

Para deshabilitar la telemetría, establezca el parámetro `disable_telemetry` en `true`:

```ruby
Datadog::Statsd.new('localhost', 8125, disable_telemetry: true)
```

Consulte [DataDog/dogstatsd-ruby][1] para obtener más información sobre la configuración del cliente.


[1]: https://github.com/DataDog/dogstatsd-ruby
{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

A partir de la versión `3.4.0` del cliente Go.

`datadog.dogstatsd.client.metrics`
: **Tipo de métrica**: conteo<br>
La cantidad de `metrics` enviados al cliente DogStatsD por su aplicación (antes del muestreo y la agregación).

`datadog.dogstatsd.client.metrics_by_type`
: **Tipo de métrica**: conteo<br>
La cantidad de `metrics` enviados por el cliente DogStatsD, antes del muestreo y la agregación, etiquetados por tipo de métrica (`gauge`,
`set`, `count`, `timing`, `histogram` o `distribution`). A partir de la versión v5.0.0 del cliente Go.

`datadog.dogstatsd.client.events`
: **Tipo de métrica**: conteo<br>
La cantidad de `events` enviados al cliente DogStatsD por su aplicación.

`datadog.dogstatsd.client.service_checks`
: **Tipo de métrica**: conteo<br>
La cantidad de `service_checks` enviados al cliente DogStatsD por su aplicación.

`datadog.dogstatsd.client.bytes_sent`
: **Tipo de métrica**: conteo<br>
La cantidad de bytes enviados correctamente al Agent.

`datadog.dogstatsd.client.bytes_dropped`
: **Tipo de métrica**: conteo<br>
La cantidad de bytes descartados por el cliente DogStatsD (esto incluye `datadog.dogstatsd.client.bytes_dropped_queue` y
`datadog.dogstatsd.client.bytes_dropped_writer`).

`datadog.dogstatsd.client.bytes_dropped_queue`
: **Tipo de métrica**: conteo<br>
La cantidad de bytes descartados porque la cola del cliente DogStatsD estaba llena.

`datadog.dogstatsd.client.bytes_dropped_writer`
: **Tipo de métrica**: conteo<br>
La cantidad de bytes descartados debido a un error al escribir en Datadog causado por un tiempo de espera agotado o un error de red.

`datadog.dogstatsd.client.packets_sent`
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas enviados correctamente al Agent.

`datadog.dogstatsd.client.packets_dropped`
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas descartados por el cliente DogStatsD (esto incluye `datadog.dogstatsd.client.packets_dropped_queue`
y `datadog.dogstatsd.client.packets_dropped_writer`).

`datadog.dogstatsd.client.packets_dropped_queue`
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas descartados porque la cola del cliente DogStatsD estaba llena.

`datadog.dogstatsd.client.packets_dropped_writer`
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas descartados debido a un error al escribir en Datadog causado por un tiempo de espera agotado o un error de red.

`datadog.dogstatsd.client.metric_dropped_on_receive` 
: **Tipo de métrica**: conteo<br>
La cantidad de métricas descartadas porque el canal de recepción interno está lleno (al usar `WithChannelMode()`). A partir de
la versión v3.6.0 del cliente Go cuando `WithChannelMode()` está habilitado.

`datadog.dogstatsd.client.aggregated_context`
: **Tipo de métrica**: conteo<br>
El número total de contextos vaciados por el cliente cuando la agregación del lado del cliente está habilitada. A partir de la versión v5.0.0 del
cliente Go. Esta métrica se informa solo cuando la agregación está habilitada (como ocurre de forma predeterminada).

`datadog.dogstatsd.client.aggregated_context_by_type`
: **Tipo de métrica**: conteo<br>
El número total de contextos vaciados por el cliente, cuando la agregación del lado del cliente está habilitada, etiquetados por tipo de métrica
(`gauge`, `set`, `count`, `timing`, `histogram` o `distribution`). A partir de la versión v5.0.0 del cliente Go. Esta métrica se
informa solo cuando la agregación está habilitada (como ocurre de forma predeterminada).

Para deshabilitar la telemetría, use la configuración `WithoutTelemetry`:

```go
statsd, err: = statsd.New("127.0.0.1:8125", statsd.WithoutTelemetry())
```

Consulte [DataDog/datadog-go][1] para obtener más información sobre la configuración del cliente.


[1]: https://github.com/DataDog/datadog-go
{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

A partir de la versión `2.10.0` del cliente Java.

`datadog.dogstatsd.client.metrics`
: **Tipo de métrica**: conteo<br>
El número de `metrics` enviados al cliente DogStatsD por su aplicación (antes del muestreo).

`datadog.dogstatsd.client.events`
: **Tipo de métrica**: conteo<br>
La cantidad de `events` enviados al cliente DogStatsD por su aplicación.

`datadog.dogstatsd.client.service_checks`
: **Tipo de métrica**: conteo<br>
La cantidad de `service_checks` enviados al cliente DogStatsD por su aplicación.

`datadog.dogstatsd.client.bytes_sent`
: **Tipo de métrica**: conteo<br>
La cantidad de bytes enviados correctamente al Agent.

`datadog.dogstatsd.client.bytes_dropped`
: **Tipo de métrica**: conteo<br>
La cantidad de bytes descartados por el cliente DogStatsD.

`datadog.dogstatsd.client.packets_sent`
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas enviados correctamente al Agent.

`datadog.dogstatsd.client.packets_dropped`
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas descartados por el cliente DogStatsD.

`datadog.dogstatsd.client.packets_dropped_queue` 
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas descartados porque la cola del cliente DogStatsD estaba llena.

`datadog.dogstatsd.client.aggregated_context`
: **Tipo de métrica**: conteo<br>
El número de contextos agregados cuando la agregación del lado del cliente está habilitada. A partir de la versión `v2.11.0`.

`datadog.dogstatsd.client.aggregated_context_by_type`
: **Tipo de métrica**: conteo<br>
El número de contextos agregados por tipo cuando la agregación del lado del cliente está habilitada. A partir de la versión `v2.13.0`. La métrica está habilitada de forma predeterminada a partir de `v3.0.0`, pero requiere `enableDevMode(true)` para `v2.13.0`. La métrica está etiquetada por `metrics_type`.

`datadog.dogstatsd.client.metrics_by_type`
: **Tipo de métrica**: conteo<br>
El número de métricas enviadas al cliente DogStatsD por su aplicación etiquetadas por tipo (antes del muestreo). A partir de la versión `v2.13.0` cuando se usa `enableDevMode(true)` y de forma predeterminada a partir de `v3.0.0`. La métrica está etiquetada por `metrics_type`.

Para deshabilitar la telemetría, use la opción de constructor `enableTelemetry(false)`:

```java
StatsDClient client = new NonBlockingStatsDClientBuilder()
.hostname("localhost")
.port(8125)
.enableTelemetry(false)
.build();
```

Consulte [DataDog/java-dogstatsd-client][1] para obtener más información sobre la configuración del cliente.


[1]: https://github.com/DataDog/java-dogstatsd-client
{{< /programming-lang >}}
{{< programming-lang lang="PHP" >}}

A partir de la versión `1.5.0` del cliente PHP, la telemetría está habilitada de
forma predeterminada para el cliente `BatchedDogStatsd` y deshabilitada de forma predeterminada para el
cliente `DogStatsd`.

`datadog.dogstatsd.client.metrics`
: **Tipo de métrica**: conteo<br>
El número de `metrics` enviados al cliente DogStatsD por su aplicación (antes del muestreo).

`datadog.dogstatsd.client.events`
: **Tipo de métrica**: conteo<br>
El número de `events` enviados al cliente DogStatsD por su aplicación.

`datadog.dogstatsd.client.service_checks`
: **Tipo de métrica**: conteo<br>
El número de `service_checks` enviados al cliente DogStatsD por su aplicación.

`datadog.dogstatsd.client.bytes_sent`
: **Tipo de métrica**: conteo<br>
La cantidad de bytes enviados correctamente al Agent.

`datadog.dogstatsd.client.bytes_dropped`
: **Tipo de métrica**: conteo<br>
La cantidad de bytes descartados por el cliente DogStatsD.

`datadog.dogstatsd.client.packets_sent`
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas enviados correctamente al Agent.

`datadog.dogstatsd.client.packets_dropped` 
: **Tipo de métrica**: conteo<br>
La cantidad de datagramas descartados por el cliente DogStatsD.

Para habilitar o deshabilitar la telemetría, use el argumento `disable_telemetry`. Tenga cuidado,
el uso de telemetría con el cliente `DogStatsd` aumenta el uso de la red
significativamente. Se recomienda usar el `BatchedDogStatsd` al utilizar telemetría.

Para habilitarlo en el cliente `DogStatsd`:

```php
use DataDog\DogStatsd;

$statsd = new DogStatsd(
array('host' => '127.0.0.1',
'port' => 8125,
'disable_telemetry' => false,
)
);
```

Para deshabilitar la telemetría en el cliente `BatchedDogStatsd`:

```php
use DataDog\BatchedDogStatsd;

$statsd = new BatchedDogStatsd(
array('host' => '127.0.0.1',
'port' => 8125,
'disable_telemetry' => true,
)
);
```

Consulte [DataDog/php-datadogstatsd][1] para obtener más información sobre la configuración del cliente.

[1]: https://github.com/DataDog/php-datadogstatsd
{{< /programming-lang >}}
{{< programming-lang lang=".NET" >}}

A partir de la versión `5.0.0` del cliente .NET.

`datadog.dogstatsd.client.metrics`
: **Tipo de métrica**: conteo<br>
Número de `metrics` enviados al cliente DogStatsD por su aplicación (antes del muestreo).

`datadog.dogstatsd.client.events`
: **Tipo de métrica**: conteo<br>
Número de `events` enviados al cliente DogStatsD por su aplicación.

`datadog.dogstatsd.client.service_checks`
: **Tipo de métrica**: conteo<br>
Número de `service_checks` enviados al cliente DogStatsD por su aplicación.

`datadog.dogstatsd.client.bytes_sent`
: **Tipo de métrica**: conteo<br>
Número de bytes enviados correctamente al Agent.

`datadog.dogstatsd.client.bytes_dropped`
: **Tipo de métrica**: conteo<br>
Número de bytes descartados por el cliente DogStatsD.

`datadog.dogstatsd.client.packets_sent`
: **Tipo de métrica**: conteo<br>
Número de datagramas enviados correctamente al Agent.

`datadog.dogstatsd.client.packets_dropped`
: **Tipo de métrica**: conteo<br>
Número de datagramas descartados por el cliente DogStatsD.

`datadog.dogstatsd.client.packets_dropped_queue`
: **Tipo de métrica**: conteo<br>
Número de datagramas descartados porque la cola del cliente DogStatsD estaba llena.

`datadog.dogstatsd.client.aggregated_context_by_type`
: **Tipo de métrica**: conteo<br>
Número de contextos agregados por tipo cuando la agregación del lado del cliente está habilitada. A partir de la versión `7.0.0`.

Para deshabilitar la telemetría, establezca `TelemetryFlushInterval` en `null`:

```csharp
var dogstatsdConfig = new StatsdConfig
{
    StatsdServerName = "127.0.0.1",
    StatsdPort = 8125,
};

// Disable Telemetry
dogstatsdConfig.Advanced.TelemetryFlushInterval = null;
```

Consulte [DataDog/dogstatsd-csharp-client][1] para obtener más información sobre la configuración del cliente.



[1]: https://github.com/DataDog/dogstatsd-csharp-client
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/agent/
[2]: /es/extend/dogstatsd/unix_socket/
[3]: /es/extend/dogstatsd/#code
[4]: /es/metrics/custom_metrics/dogstatsd_metrics_submission/#sample-rates
[5]: /es/extend/dogstatsd/high_throughput/#note-on-sysctl-in-kubernetes
[6]: https://kubernetes.io/docs/tasks/administer-cluster/sysctl-cluster/
[7]: /es/agent/configuration/agent-data-plane/#run-dogstatsd-debug-commands