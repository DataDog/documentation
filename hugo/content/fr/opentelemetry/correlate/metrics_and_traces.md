---
further_reading:
- link: /opentelemetry/setup/
  tag: Documentation
  text: Envoyer des données OpenTelemetry à Datadog
title: Corréler les traces et les métriques OpenTelemetry
---
## Présentation {#overview}

La corrélation des traces avec les métriques de host vous permet de passer directement d'une requête lente aux métriques de processeur et de mémoire du host ou du conteneur sur lequel elle s'est exécutée. Cela vous aide à déterminer si une contention des ressources était la cause profonde d'un problème de performance.

La corrélation entre les traces et les métriques repose sur les attributs de ressource suivants :

- `host.name` : pour la corrélation avec les métriques de host (processeur, mémoire, disque).
- `container.id` : pour la corrélation avec les métriques de conteneur.

## Prérequis {#requirements}

Avant de commencer, assurez-vous d'avoir configuré [l'étiquetage de service unifié][1]. Ceci est requis pour toute corrélation de données dans Datadog.

## Configuration {#setup}

Pour corréler les traces et les métriques, vous devez :

1. **Collecter les métriques de host** : le collecteur OpenTelemetry doit être configuré pour collecter et envoyer les métriques de host à Datadog.

2. **Assurer un étiquetage cohérent** : vos traces et vos métriques doivent avoir la même valeur pour l'attribut `host.name` (pour les hosts) ou `container.id` (pour les conteneurs) afin que Datadog puisse les lier.


### 1. Collecter les métriques de host {#1-collect-host-metrics}

Pour collecter des métriques au niveau du système à partir de votre infrastructure, activez le récepteur `hostmetrics` dans la configuration de votre collecteur OpenTelemetry. Ce récepteur rassemble des métriques telles que l'utilisation du processeur, de la mémoire, du disque et du réseau.

Ajoutez le récepteur `hostmetrics` à la section `receivers` de la configuration de votre collecteur et activez-le dans votre pipeline `metrics` :


```yaml
receivers:
  hostmetrics:
    collection_interval: 10s
    scrapers:
      cpu:
      memory:
      disk:
      ...

service:
  pipelines:
    metrics:
      receivers: [hostmetrics, ...]
      processors: [...]
      exporters: [...]
```

Pour obtenir la configuration complète et fonctionnelle, y compris la configuration spécifique à Kubernetes, consultez la documentation sur les [métriques de host][2].

### 2. Assurer un étiquetage cohérent des hosts et des conteneurs {#2-ensure-consistent-host-and-container-tagging}

Pour que la corrélation fonctionne, l'attribut `host.name` (ou `container.id`) de vos traces doit correspondre à celui des métriques collectées par le récepteur `hostmetrics`.

## Afficher les données corrélées dans Datadog {#view-correlated-data-in-datadog}

Une fois que votre application envoie des traces et que le collecteur envoie des métriques de host, vous pouvez voir la corrélation dans APM Trace View.

1. Accédez à [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][3].
2. Recherchez et cliquez sur une trace provenant de votre service instrumenté.
3. Dans le graphique en flammes de la trace, sélectionnez un span qui s'est exécuté sur le host instrumenté.
4. Dans le panneau des détails, cliquez sur l'onglet {{< ui >}}Infrastructure{{< /ui >}}. Vous devriez voir les métriques du host, telles que l'utilisation du processeur et de la mémoire, provenant du host qui a exécuté cette partie de la requête.

Cela vous permet de déterminer immédiatement si un pic dans les métriques du host correspond aux performances d'une requête spécifique.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/correlate/#prerequisite-unified-service-tagging
[2]: /fr/opentelemetry/integrations/host_metrics
[3]: https://app.datadoghq.com/apm/traces