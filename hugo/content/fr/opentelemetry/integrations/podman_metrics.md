---
further_reading:
- link: /opentelemetry/setup/
  tag: Documentation
  text: Envoyer des données OpenTelemetry à Datadog
title: Métriques Podman
---
## Présentation {#overview}

{{< img src="/opentelemetry/collector_exporter/podman_metrics.png" alt="Le dashboard Containers - Overview, affichant les métriques d'utilisation du processeur et de la mémoire." style="width:100%;" >}}

Le [récepteur Podman][1] collecte les métriques qui alimentent le dashboard [Containers - Overview][5].

Ce dashboard affiche les métriques de tous les moteurs d'exécution de conteneurs. Pour afficher vos données Podman, utilisez la variable de modèle {{< ui >}}runtime{{< /ui >}} en haut du dashboard pour sélectionner `podman`.

Pour plus d'informations, consultez la documentation du projet OpenTelemetry concernant le [récepteur Podman][1].

## Configuration {#setup}

Cet exemple utilise des identifiants de composants issus d'OpenTelemetry Collector Contrib v0.154.0. Pour d'autres versions ou distributions, utilisez les identifiants pris en charge par votre distribution.

Le récepteur Podman lit le socket de l'API Podman et ne fonctionne donc pas sous Windows. Avant de commencer, activez le service API Podman : exécutez `sudo systemctl enable --now podman.socket` pour Podman rootful, ou `systemctl --user enable --now podman.socket` pour Podman rootless. Exécutez le Collector en tant qu'utilisateur pouvant lire le socket.

Ajoutez les lignes suivantes à la configuration de votre Collector :

```yaml
receivers:
  podman_stats:
    endpoint: unix:///run/podman/podman.sock
```

Cet endpoint est le socket pour Podman rootful. Podman s'exécute en mode rootless par défaut. Pour Podman rootless, définissez `endpoint` sur `unix:///run/user/<UID>/podman/podman.sock`, et remplacez `<UID>` par l'ID de l'utilisateur qui exécute Podman.

Ajoutez `podman_stats` à la liste `receivers` du pipeline de métriques dans votre configuration. Conservez les processeurs déjà présents dans ce pipeline. Le point d'ingestion des métriques OTLP de Datadog n'accepte que les métriques delta. Ce récepteur produit des sommes cumulatives : le pipeline a donc besoin de `cumulativetodelta`. La [configuration du Collector recommandée][4] l'inclut.

Pour toutes les options de configuration, consultez la [documentation du récepteur Podman][1].

## Données collectées {#data-collected}

{{< mapping-table resource="podman.csv">}}

Pour le mappage complet entre les noms de métriques OpenTelemetry et Datadog, consultez [OpenTelemetry Metrics Mapping][2].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/podmanreceiver
[2]: /fr/opentelemetry/guide/metrics_mapping/
[4]: /fr/opentelemetry/setup/collector_exporter/
[5]: https://app.datadoghq.com/dash/integration/30657/containers---overview