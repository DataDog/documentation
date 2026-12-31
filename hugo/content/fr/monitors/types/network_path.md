---
description: Surveillez le flux du trafic réseau vers une destination et recevez des
  alertes en fonction du temps d'aller-retour, de la perte de paquets et de la gigue
  à l'aide des données Network Path.
further_reading:
- link: /monitors/notify/
  tag: Documentation
  text: Configurer les notifications de vos monitors
- link: /monitors/downtimes/
  tag: Documentation
  text: Planifier un downtime pour désactiver un monitor
- link: /monitors/status/
  tag: Documentation
  text: Vérifier le statut de votre monitor
- link: /network_monitoring/network_path/
  tag: Documentation
  text: Vue d'ensemble de Network Path
title: Moniteur Network Path
---
## Présentation {#overview}

[Network Path][1] fournit une représentation visuelle du flux de trafic réseau de son origine à sa destination. Une fois que vous avez activé Network Path pour votre organisation, vous pouvez créer un moniteur Network Path pour être alerté lorsqu'une métrique Network Path dépasse un seuil défini. Par exemple, vous pouvez surveiller le pourcentage de perte de paquets entre une source et une destination spécifiques et être alerté lorsque ce pourcentage dépasse un seuil configuré.

## Création de monitor {#monitor-creation}

Pour créer un moniteur Network Path dans Datadog, utilisez la navigation principale : [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Network Path{{< /ui >}}][2]

### Définissez la requête de recherche {#define-search-query}

1. Construisez une requête de recherche en utilisant la même logique que les widgets de séries temporelles Network Path dans vos dashboards.
2. Sélectionnez le type de données à surveiller : {{< ui >}}Test Runs{{< /ui >}} ou {{< ui >}}Hops{{< /ui >}}.
   * {{< ui >}}Test Runs{{< /ui >}} représentent les résultats de traceroute de bout en bout, y compris les métadonnées au niveau du chemin (telles que la source et la destination) et les informations récapitulatives sur les sauts. Ce jeu de données est suffisant pour la plupart des cas d'utilisation de surveillance.
   * {{< ui >}}Hops{{< /ui >}} représentent des données détaillées au niveau des sauts, telles que la latence entre des sauts consécutifs et des attributs supplémentaires spécifiques aux sauts. Ce jeu de données est destiné à une analyse plus approfondie, saut par saut, et doit être utilisé moins fréquemment.
3. Choisissez de surveiller en fonction du nombre d'événements, d'une facette ou d'une mesure.
   * **Surveillez le nombre d'événements Network Path :** Utilisez la barre de recherche (facultatif) et ne sélectionnez aucune facette ni mesure. Datadog évalue le nombre d'événements Network Path sur une période sélectionnée pour le type de données choisi, puis le compare aux conditions de seuil.
   {{< img src="monitors/monitor_types/network_path/event_count_network_path_query.png" alt="Exemple de configuration pour une surveillance basée sur le nombre d'événements Network Path" style="width:100%;" >}}

   * **Surveillez en fonction d'une facette :** Si vous sélectionnez une facette, le moniteur émet une alerte sur la `Unique value count` de la facette.
   {{< img src="monitors/monitor_types/network_path/facet_network_path_query.png" alt="Exemple de configuration pour une surveillance basée sur une facette" style="width:100%;" >}}
   * **Surveillez une mesure :** Si vous sélectionnez une mesure, le moniteur émet des alertes sur la valeur numérique de la facette Network Path (comme un moniteur de métrique). Sélectionnez un type d'agrégation (`min`, `avg`, `sum`, `median`, `pc75`, `pc90`, `pc95`, `pc98`, `pc99` ou `max`).
   {{< img src="monitors/monitor_types/network_path/measure_network_path_query.png" alt="Exemple de configuration pour la surveillance d'une mesure" style="width:100%;" >}}
4. (Facultatif) Regroupez les événements Network Path par plusieurs dimensions :

   Tous les événements Network Path correspondant à la requête sont agrégés en groupes selon les valeurs de quatre facettes au maximum. Lors d'un regroupement par plusieurs dimensions, Datadog détermine les valeurs principales pour la première dimension, puis les valeurs principales pour la deuxième dimension parmi ces valeurs principales de la première dimension, et ainsi de suite. La limite par facette dépend du nombre de dimensions :
   * **1 facette** : 1000 valeurs principales
   * **2 facettes** : 30 valeurs principales par facette (au maximum 900 groupes)
   * **3 facettes** : 10 valeurs principales par facette (1000 groupes au maximum)
   * **4 facettes** : 5 valeurs principales par facette (625 groupes au maximum)

   Lorsqu'un moniteur Network Path utilise plusieurs requêtes ou formules, vous pouvez personnaliser le nombre de valeurs les plus élevées ou les plus basses pour chaque dimension.

   La limite totale est de 1 000 combinaisons, quel que soit le nombre de facettes. Si l'augmentation de la limite d'une dimension porte le total au-delà de 1 000, Datadog ajuste les autres dimensions pour maintenir le nombre de combinaisons à 1 000 au maximum. Par défaut, chacune des trois premières dimensions utilise les 10 valeurs les plus élevées, et la quatrième en utilise 5.

   Par exemple, un moniteur Network Path avec quatre regroupements sur la requête de recherche pourrait avoir :
   * **Première facette** : 10 valeurs principales
   * **Deuxième facette** : 10 valeurs principales
   * **Troisième facette** : 5 valeurs principales
   * **Quatrième facette** : 2 valeurs principales
5. (Facultatif) Ajoutez plusieurs requêtes et appliquez des formules et des fonctions :
   * **Requêtes multiples** : Cliquez sur {{< ui >}}Add Query{{< /ui >}} pour analyser plusieurs ensembles différents de données Network Path les uns par rapport aux autres.
   * **Formules et fonctions** : Après avoir ajouté les requêtes souhaitées, cliquez sur l'icône {{< ui >}}Add Function{{< /ui >}} pour ajouter un calcul mathématique.

### Définitions des métriques {#metric-definitions}

Le tableau suivant répertorie les différentes métriques Network Path sur lesquelles vous pouvez créer des moniteurs.

| Métrique | Metric Name | Définition |
| ---| ---| ---|
| E2E Probe RTT Latency (Average) | `e2e_probe.rtt.avg` | Temps aller-retour (RTT) de bout en bout mesuré pour la sonde, représentant le temps moyen écoulé avant la réception d'une réponse de la destination pour l'ensemble des paquets de la sonde. |
| E2E Probe Packets Sent | `e2e_probe.packets_sent` | Nombre de paquets envoyés. |
| E2E Probe Packets Received | `e2e_probe.packets_received` | Nombre de paquets pour lesquels une réponse a été reçue. |
| E2E Probe Packet Loss | `e2e_probe.packet_loss_percentage` | Proportion de paquets envoyés pour lesquels aucune réponse n'a été reçue. |
| E2E Probe Jitter | `e2e_probe.jitter` | Variation du temps d'aller-retour (RTT) entre des paquets consécutifs. |

## Définissez les conditions d'alerte {#set-alert-conditions}

Configurez les moniteurs pour qu'ils se déclenchent si la valeur de la requête dépasse un seuil, et personnalisez les options d'alerte avancées pour les seuils de rétablissement et les délais d'évaluation. Pour plus d'informations, consultez [Configure Monitors][3].

## Notifications {#notifications}

Pour des instructions détaillées sur la section {{< ui >}}Configure notifications and automations{{< /ui >}}, consultez la page [Notifications][4].

## Moniteurs courants {#common-monitors}

Vous pouvez créer des moniteurs pour Network Path à partir des moniteurs courants suivants. Ils constituent un bon point de départ pour être alerté si votre trafic réseau rencontre des problèmes ou un comportement irrégulier.

### Temps d'aller-retour (RTT) {#round-trip-time-rtt}

Le moniteur RTT vous alerte si le temps d'aller-retour moyen d'un chemin réseau d'une source vers une destination dépasse un seuil. La surveillance de ce paramètre peut aider à résoudre de manière proactive les problèmes de performance et les goulots d'étranglement au sein de votre réseau avant qu'ils ne s'aggravent.

{{< img src="monitors/monitor_types/network_path/common_monitors_round_trip_time_rtt.png" alt="Requête du moniteur Network Path configurée pour afficher la moyenne du RTT des sondes E2E dans Test Runs, regroupée par Source Display Name et Destination Hostname" style="width:80%;" >}}

### Perte de paquets {#packet-loss}

Le moniteur de perte de paquets vous alerte en cas d'augmentation du nombre de paquets qui n'atteignent pas leur destination depuis une source. La surveillance de la perte de paquets permet de garantir une connectivité fiable et de détecter les problèmes susceptibles d'affecter la disponibilité ou les performances des applications.

{{< img src="monitors/monitor_types/network_path/common_monitors_packet_loss.png" alt="Requête du moniteur Network Path configurée pour afficher la moyenne de E2E Probe Packets Loss dans Test Runs, regroupée par Source Display Name et Destination Hostname" style="width:80%;" >}}

### Gigue {#jitter}
Le moniteur de gigue vous alerte en cas de changement dans la variance du RTT pour vos chemins réseau. Utilisez ce moniteur pour garantir la cohérence du réseau et aider à suivre les problèmes tels que la congestion du réseau, les limitations de bande passante ou les équipements défectueux.

{{< img src="monitors/monitor_types/network_path/common_monitors_jitter.png" alt="Requête du moniteur Network Path configurée pour afficher la moyenne de E2E Probe Jitter dans Test Runs, regroupée par Source Display Name et Destination Hostname" style="width:80%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/network_monitoring/network_path/
[2]: https://app.datadoghq.com/monitors/create/network-path
[3]: /fr/monitors/configuration/
[4]: /fr/monitors/notify/