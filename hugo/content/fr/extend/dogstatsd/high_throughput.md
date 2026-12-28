---
aliases:
- /fr/developers/dogstatsd/high_throughput/
description: Optimisation de DogStatsD pour un débit élevé
further_reading:
- link: extend/dogstatsd
  tag: Documentation
  text: Introduction à DogStatsD
- link: extend/libraries
  tag: Documentation
  text: Bibliothèques client de Datadog et sa communauté pour DogStatsD et les API
title: Envoi de grands volumes de métriques
---
DogStatsD fonctionne en envoyant les métriques générées par votre application à l'[Agent][1] via un protocole de transport. Ce protocole peut être UDP (User Datagram Protocol) ou [UDS (Unix Domain Socket)][2].

Lorsque DogStatsD est utilisé pour envoyer un grand volume de métriques à un seul Agent, si des mesures appropriées ne sont pas prises, il est courant de constater les symptômes suivants :

- Utilisation élevée du CPU par l'Agent
- Datagrammes / métriques perdus
- La bibliothèque cliente DogStatsD (UDS) renvoie des erreurs

La plupart du temps, ces symptômes peuvent être atténués en ajustant certaines options de configuration décrites ci-dessous.

<div class="alert alert-info">
<a href="/agent/configuration/agent-data-plane/">Agent Data Plane</a> est une fonctionnalité en avant-première permettant de traiter des charges de travail de métriques personnalisées à haut volume avec une meilleure efficacité du processeur et de la mémoire. Vous pouvez activer cette fonctionnalité en avant-première dans la <a href="/agent/configuration/agent-data-plane/#enable-the-agent-data-plane">configuration de votre Agent</a>.
</div>

## Conseils généraux {#general-tips}

### Utiliser les clients officiels Datadog {#use-datadog-official-clients}

Datadog recommande d'utiliser la dernière version des [clients DogStatsD officiels][3] pour chacun des principaux langages de programmation.

### Activer la mise en mémoire tampon sur votre client {#enable-buffering-on-your-client}

Certains clients StatsD et DogStatsD envoient, par défaut, une métrique par datagramme. Cela ajoute une surcharge considérable au client, au système d'exploitation et à l'Agent. Si votre client prend en charge la mise en mémoire tampon de plusieurs métriques dans un seul datagramme, l'activation de cette option apporte des améliorations notables.

<div class="alert alert-info">
  Si vous utilisez un client DogStatsD pris en charge par la communauté qui prend en charge la mise en mémoire tampon, assurez-vous de configurer une taille de datagramme maximale qui ne dépasse pas la taille du tampon par datagramme côté Agent (8KB par défaut, configurable sur l'Agent avec <code>dogstatsd_buffer_size</code>) et la taille maximale de datagramme du réseau/OS.
</div>

Voici quelques exemples pour les [clients DogStatsD officiels pris en charge][3] :

{{< programming-lang-wrapper langs="go,python,ruby,java,.NET,PHP" >}}
{{< programming-lang lang="go" >}}

Par défaut, la bibliothèque Golang officielle de Datadog [DataDog/datadog-go][1] utilise la mise en mémoire tampon. Les valeurs par défaut de la taille de chaque paquet et du nombre de messages diffèrent pour `UDS` et `UDP`. Consultez [DataDog/datadog-go][1] pour plus d'informations sur la configuration du client.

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

L'exemple ci-dessous utilise la bibliothèque Python officielle de Datadog [datadogpy][1] pour créer un client DogStatsD avec mise en mémoire tampon qui envoie les métriques dans un nombre minimal de paquets. Avec la mise en mémoire tampon, le vidage automatique est effectué lorsque la taille maximale d'un paquet est atteinte et toutes les 300 ms (configurable).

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
  Par défaut, les instances du client Python DogStatsD (y compris l' <code>statsd</code> instance globale) ne peuvent pas être partagées entre les processus, mais peuvent être utilisées par plusieurs threads en toute sécurité. Pour cette raison, le processus parent et chaque processus enfant doivent créer leurs propres instances du client ou la mise en mémoire tampon doit être explicitement désactivée en définissant <code>disable_buffering</code> par <code>True</code>. Consultez la documentation sur <a href="https://datadogpy.readthedocs.io/en/latest/#datadog-dogstatsd">datadog.dogstatsd</a> pour plus de détails.
</div>


[1]: https://github.com/DataDog/datadogpy
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

L'exemple ci-dessous utilise la bibliothèque Ruby officielle de Datadog [dogstatsd-ruby][1] pour créer une instance de client DogStatsD avec mise en mémoire tampon qui envoie les métriques dans un seul paquet lorsque le vidage est déclenché :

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


L'exemple ci-dessous utilise la bibliothèque Java officielle de Datadog [java-dogstatsd-client][1] pour créer une instance de client DogStatsD avec mise en mémoire tampon et une taille de paquet maximale de 1 500 octets, ce qui signifie que toutes les métriques envoyées par cette instance du client sont mises en mémoire tampon et envoyées dans des paquets d'une longueur maximale de `1500` :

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
L'exemple ci-dessous utilise la bibliothèque C# officielle de Datadog [dogstatsd-csharp-client][1] pour créer un client DogStatsD utilisant UDP comme protocole de transport :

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

L'exemple ci-dessous utilise la bibliothèque PHP officielle de Datadog [php-datadogstatsd][1] pour créer une instance de client DogStatsD avec mise en mémoire tampon qui envoie les métriques dans un seul paquet lorsque le bloc se termine :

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

### Échantillonner vos métriques {#sample-your-metrics}

Il est possible de réduire le trafic entre votre client DogStatsD et l'Agent en définissant une valeur de taux d'échantillonnage pour votre client. Par exemple, un taux d'échantillonnage de `0.5` divise par deux le nombre de paquets UDP envoyés. Cette solution est un compromis : vous diminuez le trafic, mais perdez légèrement en précision et en granularité.

Pour plus d'informations et des exemples de code, consultez [Explication du paramètre « Taux d'échantillonnage » de DogStatsD][4].

### Utiliser DogStatsD via UDS (Unix Domain Socket) {#use-dogstatsd-over-uds-unix-domain-socket}

UDS est un protocole de communication inter-processus utilisé pour [transporter les charges utiles DogStatsD][2]. Il présente peu de surcharge par rapport à UDP et réduit l'empreinte générale de DogStatsD sur votre système.

### Agrégation côté client {#client-side-aggregation}

Les bibliothèques clientes peuvent agréger les métriques côté client, ce qui réduit le nombre de messages devant être soumis au Datadog Agent, améliorant ainsi les performances d'E/S et le débit.

{{< programming-lang-wrapper langs="go,java,.NET" >}}
{{< programming-lang lang="go" >}}

L'agrégation côté client n'est disponible que dans le client Go à partir de la v5.0.0.

Consultez [Agrégation côté client][1] pour plus d'informations.

[1]: https://github.com/DataDog/datadog-go#client-side-aggregation
{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

L'agrégation côté client est disponible dans la version 2.11.0 et ultérieure du client java-dogstatsd-client, et est activée par défaut à partir de la version 3.0.0.

```java
StatsDClient Statsd = new NonBlockingStatsDClientBuilder()
    // regular setup
    .enableAggregation(true)
    .build();
```

L'agrégation côté client est disponible pour les jauges, les compteurs et les ensembles.

Consultez [Agrégation côté client][1] pour plus d'informations.

[1]: https://github.com/DataDog/java-dogstatsd-client#aggregation
{{< /programming-lang >}}

{{< programming-lang lang=".NET" >}}

L'agrégation côté client est disponible dans le client DogStatsD C# v7.0.0+ et est activée par défaut. L'agrégation côté client est disponible pour les jauges, les compteurs et les ensembles.

```csharp
var dogstatsdConfig = new StatsdConfig
{
    StatsdServerName = "127.0.0.1",
    StatsdPort = 8125,
    ClientSideAggregation = new ClientSideAggregationConfig()
};
```


Pour plus d'informations, consultez le [dépôt DogStatsD pour C#][1].

[1]: https://github.com/DataDog/dogstatsd-csharp-client#client-side-aggregation
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

### Exécuter plusieurs pipelines de traitement de métriques pour limiter les pertes de paquets {#run-multiple-metrics-processing-pipelines-to-limit-packet-drops}

Si votre serveur DogStatsD utilise UDS et perd des paquets à un débit élevé, configurer le serveur pour utiliser plus de CPU peut améliorer la vitesse de traitement et réduire les pertes de paquets.

Vous pouvez également configurer votre serveur DogStatsD si la télémétrie du client indique des pertes de paquets et que le serveur n'utilise pas plus de 2 CPU ou 2 cœurs, même s'ils sont disponibles.

Pour réduire le nombre de pertes de paquets :

1. Augmentez la taille de la file d'attente du client à `8192`. Pour plus d'informations, consultez la configuration de la bibliothèque client. Vous pourriez constater une diminution du nombre de pertes, et votre application pourrait utiliser davantage de RAM.
2. De plus, vous pouvez activer la fonctionnalité `dogstatsd_pipeline_autoadjust: true` dans la configuration de votre Datadog Agent. L'Agent utilise plusieurs cœurs pour traiter les métriques personnalisées, ce qui peut entraîner une utilisation plus élevée du processeur mais réduit les pertes de paquets.

## Tampons du noyau du système d'exploitation {#operating-system-kernel-buffers}

La plupart des systèmes d'exploitation ajoutent les datagrammes UDP et UDS entrants contenant vos métriques à un tampon d'une taille maximale. Une fois le maximum atteint, les datagrammes contenant vos métriques commencent à être perdus. Il est possible d'ajuster les valeurs pour donner à l'Agent plus de temps pour traiter les métriques entrantes :

### Via UDP (User Datagram Protocol) {#over-udp-user-datagram-protocol}

#### Linux {#linux}

Sur la plupart des distributions Linux, la taille maximale du tampon du noyau est définie par défaut sur `212992` (208 KiB). Cela peut être confirmé à l'aide des commandes suivantes :

```bash
$ sysctl net.core.rmem_max
net.core.rmem_max = 212992
```

Pour définir la taille maximale du tampon de socket DogStatsD à 25MiB, exécutez :

```bash
sysctl -w net.core.rmem_max=26214400
```

Ajoutez la configuration suivante à `/etc/sysctl.conf` pour rendre ce changement permanent :

```conf
net.core.rmem_max = 26214400
```

Ensuite, définissez l'option de configuration `dogstatsd_so_rcvbuf` de l'Agent sur le même nombre dans `datadog.yaml` :

```yaml
dogstatsd_so_rcvbuf: 26214400
```

Consultez la section [Remarque sur sysctl dans Kubernetes][5] si vous déployez l'Agent ou DogStatsD dans Kubernetes.

### Via UDS (Unix Domain Socket) {#over-uds-unix-domain-socket}

#### Linux {#linux-1}

Pour les sockets UDS, Linux met les datagrammes en mémoire tampon dans une file d'attente si le processus de lecture est plus lent que le processus d'écriture. La taille de cette file d'attente représente le nombre maximal de datagrammes que Linux met en mémoire tampon par socket. Cette valeur peut être interrogée avec la commande suivante :

```bash
sysctl net.unix.max_dgram_qlen
```

Si la valeur est < 512, vous pouvez l'augmenter à 512 ou plus en utilisant cette commande :

```bash
sysctl -w net.unix.max_dgram_qlen=512
```

Ajoutez la configuration suivante à `/etc/sysctl.conf` pour rendre ce changement permanent :

```conf
net.unix.max_dgram_qlen = 512
```

De la même manière, le paramètre `net.core.wmem_max` pourrait être augmenté à 4MiB pour améliorer
les performances d'écriture du client :

```conf
net.core.wmem_max = 4194304
```

Ensuite, définissez l'option de configuration `dogstatsd_so_rcvbuf` de l'Agent sur le même nombre dans `datadog.yaml` :

```yaml
dogstatsd_so_rcvbuf: 4194304
```

#### Remarque sur sysctl dans Kubernetes {#note-on-sysctl-in-kubernetes}

Si vous utilisez Kubernetes pour déployer l'Agent et/ou DogStatsD et que vous souhaitez configurer les sysctls comme mentionné ci-dessus, définissez leur valeur par conteneur. Si les sysctls `net.*` sont associés à un espace de noms, vous pouvez les définir par pod. Consultez la documentation Kubernetes sur [l'utilisation de sysctls dans un cluster Kubernetes][6].

## Assurer des tailles de paquets appropriées {#ensure-proper-packet-sizes}

Évitez une utilisation supplémentaire du processeur en envoyant des paquets d'une taille adéquate au serveur DogStatsD du Datadog Agent. Les dernières versions des clients officiels DogStatsD envoient des paquets d'une taille optimisée pour les performances.

Vous pouvez ignorer cette section si vous utilisez l'un des derniers clients Datadog DogStatsD.

Si les paquets envoyés sont trop petits, le Datadog Agent en regroupe plusieurs pour les traiter par lots plus tard dans le pipeline. Les clients officiels DogStatsD peuvent regrouper les métriques pour optimiser le nombre de métriques par paquet.

Le Datadog Agent fonctionne de manière optimale si les clients DogStatsD envoient des paquets de la taille du `dogstatsd_buffer_size`. Les paquets ne doivent pas être plus grands que la taille du tampon, sinon l'Agent ne peut pas les charger complètement dans le tampon sans que les métriques ne soient mal formées. Utilisez le champ de configuration correspondant dans vos clients DogStatsD.

<div class="alert alert-info">
  <strong>Remarque pour UDP</strong> : étant donné que les paquets UDP passent généralement par les couches Ethernet et IP, vous pouvez éviter la fragmentation des paquets IP en limitant la taille des paquets à une valeur inférieure à la taille d'une trame Ethernet sur votre réseau. La plupart du temps, les réseaux IPv4 sont configurés avec une MTU de 1 500 octets ; dans cette situation, la taille des paquets envoyés doit donc être limitée à 1 472.
</div>

<div class="alert alert-info">
  <strong>Remarque pour UDS</strong> : pour de meilleures performances, la taille des paquets UDS doit être de 8 192 octets.
</div>

## Limiter l'utilisation maximale de la mémoire de l'Agent {#limit-the-maximum-memory-usage-of-the-agent}

L'Agent tente d'absorber les pics de métriques envoyés par les clients DogStatsD, mais pour ce faire, il doit utiliser de la mémoire. Même si cela ne dure que peu de temps et même si cette mémoire est rapidement restituée au système d'exploitation, un pic se produit et cela pourrait poser problème dans les environnements conteneurisés où la limite d'utilisation de la mémoire pourrait entraîner l'éviction de pods ou de conteneurs.

Évitez d'envoyer des métriques par pics dans votre application : cela empêche le Datadog Agent d'atteindre son utilisation maximale de la mémoire.

Un autre élément à examiner pour limiter l'utilisation maximale de la mémoire consiste à réduire la mise en mémoire tampon. Le tampon principal du serveur DogStatsD au sein de l'Agent est configurable avec le champ `dogstatsd_queue_size` (depuis le Datadog Agent 6.1.0) ; sa valeur par défaut de `1024` entraîne une utilisation maximale de la mémoire d'environ 768MB.

<div class="alert alert-danger">
  <strong>Remarque</strong> : la réduction de la taille du tampon peut augmenter le nombre de paquets perdus.
</div>

Cet exemple réduit l'utilisation maximale de la mémoire de DogStatsD à environ 384MB :

```yaml
dogstatsd_queue_size: 512
```

Consultez la section suivante sur la détection des pics pour vous aider à détecter les pics de métriques provenant de vos applications.

## Activer les statistiques de traitement des métriques et la détection des pics {#enable-metrics-processing-stats-and-burst-detection}

DogStatsD dispose d'un mode statistiques dans lequel vous pouvez voir quelles métriques sont les plus traitées.

<div class="alert alert-danger">
  <strong>Remarque</strong> : l'activation du mode statistiques des métriques peut réduire les performances de DogStatsD.
</div>

Pour activer le mode statistiques, vous pouvez soit :

- Définissez `dogstatsd_metrics_stats_enable` sur `true` dans votre fichier de configuration
- Définissez la variable d'environnement `DD_DOGSTATSD_METRICS_STATS_ENABLE` sur `true`
- Utilisez la commande `datadog-agent config set dogstatsd_stats true` pour l'activer au moment de l'exécution. Vous pouvez le désactiver au moment de l'exécution à l'aide de la commande `datadog-agent config set dogstatsd_stats false`.

Lorsque ce mode est activé, exécutez la commande `datadog-agent dogstatsd-stats`. Une liste des métriques traitées est renvoyée par ordre décroissant du nombre de métriques reçues.

**Remarque** : si l'[Agent Data Plane][7] est activé, le mode statistiques est toujours disponible et n'a pas besoin d'être activé. Exécutez `agent-data-plane dogstatsd stats` à la place.

Lors de l'exécution dans ce mode, le serveur DogStatsD exécute un mécanisme de détection des pics. Si un pic est détecté, un log d'avertissement est émis. Par exemple :

```text
A burst of metrics has been detected by DogStatSd: here is the last 5 seconds count of metrics: [250 230 93899 233 218]
```

## Télémétrie côté client {#client-side-telemetry}

Les clients DogStatsD envoient des métriques de télémétrie par défaut à l'Agent. Cela vous permet de mieux identifier les goulots d'étranglement pour résoudre les problèmes. Chaque métrique est taguée avec le langage du client et la version du client. Ces métriques ne sont pas comptabilisées comme des métriques personnalisées.

Chaque client partage un ensemble de tags communs.

| Tag                | Description                                       | Exemple                |
| ------------------ | ------------------------------------------------- | ---------------------- |
| `client`           | Le langage du client                        | `client:py`            |
| `client_version`   | La version du client                         | `client_version:1.2.3` |
| `client_transport` | Le transport utilisé par le client (`udp` ou `uds`) | `client_transport:uds` |

**Remarque** : lors de l'utilisation de l'UDP, les erreurs réseau ne peuvent pas être détectées par le client et les métriques correspondantes ne reflètent pas les pertes d'octets ou de paquets.

{{< programming-lang-wrapper langs="python,ruby,go,java,PHP,.NET" >}}
{{< programming-lang lang="python" >}}

À partir de la version `0.34.0` du client Python.

`datadog.dogstatsd.client.metrics`
: **Type de métrique**: count<br>
Le nombre de `metrics` envoyés au client DogStatsD par votre application (avant échantillonnage).

`datadog.dogstatsd.client.events`
: **Type de métrique**: count<br>
Le nombre de `events` envoyés au client DogStatsD par votre application.

`datadog.dogstatsd.client.service_checks`
: **Type de métrique**: count<br>
Le nombre de `service_checks` envoyés au client DogStatsD par votre application.

`datadog.dogstatsd.client.bytes_sent`
: **Type de métrique** : count<br>
Le nombre d'octets envoyés avec succès à l'Agent.

`datadog.dogstatsd.client.bytes_dropped`
: **Type de métrique** : count<br>
Le nombre d'octets abandonnés par le client DogStatsD.

`datadog.dogstatsd.client.packets_sent`
: **Type de métrique** : count<br>
Le nombre de datagrammes envoyés avec succès à l'Agent.

`datadog.dogstatsd.client.packets_dropped` 
: **Type de métrique** : count<br>
Le nombre de datagrammes abandonnés par le client DogStatsD.

Pour désactiver la télémétrie, utilisez la méthode `disable_telemetry` :

```python
statsd.disable_telemetry()
```

Consultez [DataDog/datadogpy][1] pour plus d'informations sur la configuration du client.


[1]: https://github.com/DataDog/datadogpy
{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

À partir de la version `4.6.0` du client Ruby.

`datadog.dogstatsd.client.metrics`
: **Type de métrique**: count<br>
Le nombre de `metrics` envoyés au client DogStatsD par votre application (avant échantillonnage).

`datadog.dogstatsd.client.events`
: **Type de métrique**: count<br>
Le nombre de `events` envoyés au client DogStatsD par votre application.

`datadog.dogstatsd.client.service_checks`
: **Type de métrique**: count<br>
Le nombre de `service_checks` envoyés au client DogStatsD par votre application.

`datadog.dogstatsd.client.bytes_sent`
: **Type de métrique** : count<br>
Le nombre d'octets envoyés avec succès à l'Agent.

`datadog.dogstatsd.client.bytes_dropped`
: **Type de métrique** : count<br>
Le nombre d'octets abandonnés par le client DogStatsD.

`datadog.dogstatsd.client.packets_sent`
: **Type de métrique** : count<br>
Le nombre de datagrammes envoyés avec succès à l'Agent.

`datadog.dogstatsd.client.packets_dropped` 
: **Type de métrique** : count<br>
Le nombre de datagrammes abandonnés par le client DogStatsD.

Pour désactiver la télémétrie, définissez le paramètre `disable_telemetry` sur `true` :

```ruby
Datadog::Statsd.new('localhost', 8125, disable_telemetry: true)
```

Consultez [DataDog/dogstatsd-ruby][1] pour plus d'informations sur la configuration du client.


[1]: https://github.com/DataDog/dogstatsd-ruby
{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

À partir de la version `3.4.0` du client Go.

`datadog.dogstatsd.client.metrics`
: **Type de métrique**: count<br>
Le nombre de `metrics` envoyés au client DogStatsD par votre application (avant échantillonnage et agrégation).

`datadog.dogstatsd.client.metrics_by_type`
: **Type de métrique**: count<br>
Le nombre de `metrics` envoyés par le client DogStatsD, avant échantillonnage et agrégation, balisés par type de métrique (`gauge`,
`set`, `count`, `timing`, `histogram` ou `distribution`). À partir de la v5.0.0 du client Go.

`datadog.dogstatsd.client.events`
: **Type de métrique**: count<br>
Le nombre de `events` envoyés au client DogStatsD par votre application.

`datadog.dogstatsd.client.service_checks`
: **Type de métrique**: count<br>
Le nombre de `service_checks` envoyés au client DogStatsD par votre application.

`datadog.dogstatsd.client.bytes_sent`
: **Type de métrique**: count<br>
Le nombre d'octets envoyés avec succès à l'Agent.

`datadog.dogstatsd.client.bytes_dropped`
: **Type de métrique**: count<br>
Le nombre d'octets abandonnés par le client DogStatsD (cela inclut `datadog.dogstatsd.client.bytes_dropped_queue` et
`datadog.dogstatsd.client.bytes_dropped_writer`).

`datadog.dogstatsd.client.bytes_dropped_queue`
: **Type de métrique**: count<br>
Le nombre d'octets abandonnés car la file d'attente du client DogStatsD était pleine.

`datadog.dogstatsd.client.bytes_dropped_writer`
: **Type de métrique** : count<br>
Le nombre d'octets abandonnés en raison d'une erreur lors de l'écriture vers Datadog due à un délai d'attente réseau ou à une erreur.

`datadog.dogstatsd.client.packets_sent`
: **Type de métrique** : count<br>
Le nombre de datagrammes envoyés avec succès à l'Agent.

`datadog.dogstatsd.client.packets_dropped`
: **Type de métrique** : count<br>
Le nombre de datagrammes abandonnés par le client DogStatsD (cela inclut `datadog.dogstatsd.client.packets_dropped_queue`
et `datadog.dogstatsd.client.packets_dropped_writer`).

`datadog.dogstatsd.client.packets_dropped_queue`
: **Type de métrique** : count<br>
Le nombre de datagrammes abandonnés car la file d'attente du client DogStatsD était pleine.

`datadog.dogstatsd.client.packets_dropped_writer`
: **Type de métrique** : count<br>
Le nombre de datagrammes abandonnés en raison d'une erreur lors de l'écriture vers Datadog due à un délai d'attente réseau ou à une erreur.

`datadog.dogstatsd.client.metric_dropped_on_receive` 
: **Type de métrique** : count<br>
Le nombre de métriques abandonnées car le canal de réception interne est plein (lors de l'utilisation de `WithChannelMode()`). À partir
de la version v3.6.0 du client Go lorsque `WithChannelMode()` est activé.

`datadog.dogstatsd.client.aggregated_context`
: **Type de métrique** : count<br>
Le nombre total de contextes vidés par le client lorsque l'agrégation côté client est activée. À partir de la version v5.0.0 du client Go
client. Cette métrique est signalée uniquement lorsque l'agrégation est activée (ce qui est le cas par défaut).

`datadog.dogstatsd.client.aggregated_context_by_type`
: **Type de métrique** : count<br>
Le nombre total de contextes vidés par le client, lorsque l'agrégation côté client est activée, étiquetés par type de métrique
(`gauge`, `set`, `count`, `timing`, `histogram` ou `distribution`). À partir de la v5.0.0 du client Go. Cette métrique est
signalée uniquement lorsque l'agrégation est activée (ce qui est le cas par défaut).

Pour désactiver la télémétrie, utilisez le paramètre `WithoutTelemetry` :

```go
statsd, err: = statsd.New("127.0.0.1:8125", statsd.WithoutTelemetry())
```

Consultez [DataDog/datadog-go][1] pour plus d'informations sur la configuration du client.


[1]: https://github.com/DataDog/datadog-go
{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

À partir de la version `2.10.0` du client Java.

`datadog.dogstatsd.client.metrics`
: **Type de métrique**: count<br>
Le nombre de `metrics` envoyés au client DogStatsD par votre application (avant échantillonnage).

`datadog.dogstatsd.client.events`
: **Type de métrique**: count<br>
Le nombre de `events` envoyés au client DogStatsD par votre application.

`datadog.dogstatsd.client.service_checks`
: **Type de métrique**: count<br>
Le nombre de `service_checks` envoyés au client DogStatsD par votre application.

`datadog.dogstatsd.client.bytes_sent`
: **Type de métrique**: count<br>
Le nombre d'octets envoyés avec succès à l'Agent.

`datadog.dogstatsd.client.bytes_dropped`
: **Type de métrique**: count<br>
Le nombre d'octets abandonnés par le client DogStatsD.

`datadog.dogstatsd.client.packets_sent`
: **Type de métrique** : count<br>
Le nombre de datagrammes envoyés avec succès à l'Agent.

`datadog.dogstatsd.client.packets_dropped`
: **Type de métrique** : count<br>
Le nombre de datagrammes abandonnés par le client DogStatsD.

`datadog.dogstatsd.client.packets_dropped_queue` 
: **Type de métrique** : count<br>
Le nombre de datagrammes abandonnés car la file d'attente du client DogStatsD était pleine.

`datadog.dogstatsd.client.aggregated_context`
: **Type de métrique** : count<br>
Le nombre de contextes agrégés lorsque l'agrégation côté client est activée. À partir de la version `v2.11.0`.

`datadog.dogstatsd.client.aggregated_context_by_type`
: **Type de métrique** : count<br>
Le nombre de contextes agrégés par type lorsque l'agrégation côté client est activée. À partir de la version `v2.13.0`. La métrique est activée par défaut à partir de `v3.0.0` mais nécessite `enableDevMode(true)` pour `v2.13.0`. La métrique porte le tag `metrics_type`.

`datadog.dogstatsd.client.metrics_by_type`
: **Type de métrique** : count<br>
Le nombre de métriques envoyées au client DogStatsD par votre application, étiquetées par type (avant échantillonnage). À partir de la version `v2.13.0` lorsque `enableDevMode(true)` est utilisé et par défaut à partir de `v3.0.0`. La métrique porte le tag `metrics_type`.

Pour désactiver la télémétrie, utilisez l'option du constructeur `enableTelemetry(false)` :

```java
StatsDClient client = new NonBlockingStatsDClientBuilder()
.hostname("localhost")
.port(8125)
.enableTelemetry(false)
.build();
```

Consultez [DataDog/java-dogstatsd-client][1] pour plus d'informations sur la configuration du client.


[1]: https://github.com/DataDog/java-dogstatsd-client
{{< /programming-lang >}}
{{< programming-lang lang="PHP" >}}

À partir de la version `1.5.0` du client PHP, la télémétrie est activée par
défaut pour le client `BatchedDogStatsd` et désactivée par défaut pour le
client `DogStatsd`.

`datadog.dogstatsd.client.metrics`
: **Type de métrique**: count<br>
Le nombre de `metrics` envoyés au client DogStatsD par votre application (avant échantillonnage).

`datadog.dogstatsd.client.events`
: **Type de métrique**: count<br>
Le nombre de `events` envoyés au client DogStatsD par votre application.

`datadog.dogstatsd.client.service_checks`
: **Type de métrique**: count<br>
Le nombre de `service_checks` envoyés au client DogStatsD par votre application.

`datadog.dogstatsd.client.bytes_sent`
: **Type de métrique** : count<br>
Le nombre d'octets envoyés avec succès à l'Agent.

`datadog.dogstatsd.client.bytes_dropped`
: **Type de métrique** : count<br>
Le nombre d'octets abandonnés par le client DogStatsD.

`datadog.dogstatsd.client.packets_sent`
: **Type de métrique** : count<br>
Le nombre de datagrammes envoyés avec succès à l'Agent.

`datadog.dogstatsd.client.packets_dropped` 
: **Type de métrique** : count<br>
Le nombre de datagrammes abandonnés par le client DogStatsD.

Pour activer ou désactiver la télémétrie, utilisez l'argument `disable_telemetry`. Attention,
l'utilisation de la télémétrie avec le client `DogStatsd` augmente l'utilisation du réseau
de manière significative. Il est recommandé d'utiliser le `BatchedDogStatsd` avec la télémétrie.

Pour l'activer sur le client `DogStatsd` :

```php
use DataDog\DogStatsd;

$statsd = new DogStatsd(
array('host' => '127.0.0.1',
'port' => 8125,
'disable_telemetry' => false,
)
);
```

Pour désactiver la télémétrie sur le client `BatchedDogStatsd` :

```php
use DataDog\BatchedDogStatsd;

$statsd = new BatchedDogStatsd(
array('host' => '127.0.0.1',
'port' => 8125,
'disable_telemetry' => true,
)
);
```

Consultez [DataDog/php-datadogstatsd][1] pour plus d'informations sur la configuration du client.

[1]: https://github.com/DataDog/php-datadogstatsd
{{< /programming-lang >}}
{{< programming-lang lang=".NET" >}}

À partir de la version `5.0.0` du client .NET.

`datadog.dogstatsd.client.metrics`
: **Type de métrique**: count<br>
Nombre de `metrics` envoyés au client DogStatsD par votre application (avant échantillonnage).

`datadog.dogstatsd.client.events`
: **Type de métrique**: count<br>
Nombre de `events` envoyés au client DogStatsD par votre application.

`datadog.dogstatsd.client.service_checks`
: **Type de métrique**: count<br>
Nombre de `service_checks` envoyés au client DogStatsD par votre application.

`datadog.dogstatsd.client.bytes_sent`
: **Type de métrique**: count<br>
Nombre d'octets envoyés avec succès à l'Agent.

`datadog.dogstatsd.client.bytes_dropped`
: **Type de métrique** : count<br>
Nombre d'octets abandonnés par le client DogStatsD.

`datadog.dogstatsd.client.packets_sent`
: **Type de métrique** : count<br>
Nombre de datagrammes envoyés avec succès à l'Agent.

`datadog.dogstatsd.client.packets_dropped`
: **Type de métrique** : count<br>
Nombre de datagrammes abandonnés par le client DogStatsD.

`datadog.dogstatsd.client.packets_dropped_queue`
: **Type de métrique** : count<br>
Nombre de datagrammes abandonnés car la file d'attente du client DogStatsD était pleine.

`datadog.dogstatsd.client.aggregated_context_by_type`
: **Type de métrique** : count<br>
Nombre de contextes agrégés par type lorsque l'agrégation côté client est activée. À partir de la version `7.0.0`.

Pour désactiver la télémétrie, définissez `TelemetryFlushInterval` sur `null` :

```csharp
var dogstatsdConfig = new StatsdConfig
{
    StatsdServerName = "127.0.0.1",
    StatsdPort = 8125,
};

// Disable Telemetry
dogstatsdConfig.Advanced.TelemetryFlushInterval = null;
```

Consultez [DataDog/dogstatsd-csharp-client][1] pour plus d'informations sur la configuration du client.



[1]: https://github.com/DataDog/dogstatsd-csharp-client
{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/agent/
[2]: /fr/extend/dogstatsd/unix_socket/
[3]: /fr/extend/dogstatsd/#code
[4]: /fr/metrics/custom_metrics/dogstatsd_metrics_submission/#sample-rates
[5]: /fr/extend/dogstatsd/high_throughput/#note-on-sysctl-in-kubernetes
[6]: https://kubernetes.io/docs/tasks/administer-cluster/sysctl-cluster/
[7]: /fr/agent/configuration/agent-data-plane/#run-dogstatsd-debug-commands