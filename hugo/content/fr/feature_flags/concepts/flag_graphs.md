---
description: Comprenez les graphiques sur les pages de liste et de détails des indicateurs
  de fonctionnalité et apprenez à les utiliser pour surveiller votre déploiement.
further_reading:
- link: /feature_flags/server/
  tag: Documentation
  text: Feature Flags côté serveur
- link: /feature_flags/client/
  tag: Documentation
  text: Feature Flags côté client
- link: /dashboards/
  tag: Documentation
  text: Dashboards
title: Graphiques des Feature Flags
---
## Présentation {#overview}

Datadog Feature Flags fournit des graphiques à deux niveaux : la page de liste des indicateurs donne un aperçu de tous vos indicateurs en un coup d'œil, et la page de détails de l'indicateur affiche des graphiques détaillés pour un indicateur unique.

## Page de liste des indicateurs {#flags-list-page}

Chaque ligne de résumé affiche un nombre total d'évaluations et un mini-graphique, afin que vous puissiez évaluer l'activité de l'ensemble de votre inventaire d'indicateurs sans avoir à ouvrir chaque indicateur.

{{< img src="feature_flags/flag_graphs/flag_list-2.png" alt="Page de liste des indicateurs de fonctionnalité affichant le nombre d'évaluations et les graphiques sparkline par indicateur" style="width:100%;" >}}

Chaque ligne affiche :

- **Nombre d'évaluations** : nombre total d'évaluations client et serveur au cours de la dernière heure
- **Mini-graphique** : évaluations individuelles client et serveur au cours de la dernière heure, regroupées par variante
- **Variantes** : les couleurs des variantes constituent la légende du mini-graphique

## Page de détails de l'indicateur {#flag-details-page}

La page de détails de l'indicateur inclut des informations d'observabilité pour vous aider à identifier les performances d'un indicateur unique.

### Nombre d'évaluations des règles de ciblage {#targeting-rule-evaluation-counts}

Cela affiche le total combiné des évaluations client et serveur qui sont parvenues à chaque règle de ciblage pendant la période sélectionnée en haut de la page (par défaut, 1 heure).

{{< img src="feature_flags/flag_graphs/targeting_rule_distribution-2.png" alt="Nombre d'évaluations d'une règle de ciblage" style="width:100%;" >}}

Utilisez ce nombre pour confirmer que les règles de ciblage fonctionnent comme prévu et pour voir comment le trafic est réparti entre les règles de ciblage dans un environnement donné, y compris le pourcentage du trafic total sur la période.

### Evaluations {#evaluations}

Le graphique **Evaluations** affiche ensemble les évaluations des indicateurs côté client et côté serveur, regroupées par variante et par SDK.

{{< img src="feature_flags/flag_graphs/evaluations-2.png" alt="Graphique unifié des évaluations client et serveur avec les vues Unique et Total, la commande Color by et une légende regroupée par variante et par SDK" style="width:100%;" >}}

Sélectionnez une vue pour les évaluations client et serveur :

- **Unique** : nombre de clés de ciblage distinctes au sein de chaque variante, SDK et intervalle de temps
- **Total** : nombre total d'évaluations, y compris les évaluations répétées de la même clé de ciblage

Utilisez **Color by** pour colorer les séries par **Variant** ou **SDK**.

**Remarque** : **Unknown SDK** s'applique uniquement aux évaluations côté serveur et signifie que les évaluations sont arrivées sans identification du SDK. Mettez à niveau le SDK serveur qui envoie ces évaluations vers une version qui signale son nom de SDK. Les évaluations côté client signalent toujours l'identification du SDK.

Les versions minimales de SDK serveur suivantes signalent l'identification du SDK :

| SDK serveur | Version minimale |
| ---------- | --------------- |
| .NET | 3.57.0 |
| Go | 2.11.0 |
| Java | 1.68.0 |
| Node.js | 5.131.0 sur la branche de version 5.x, ou 6.20.0 sur la branche de version 6.x |
| PHP | 1.27.0 |
| Python | 4.16.0 |
| Ruby | 2.43.0 |

Pour Java, utilisez la même version de `dd-java-agent` et `dd-openfeature`. Si les évaluations transitent par un Datadog Agent, utilisez la version 7.84.0 ou ultérieure de l'Agent afin qu'il préserve l'identification du SDK.

Ces versions s'appliquent à l'identification du SDK dans le graphique **Evaluations**. Consultez les pages de configuration [côté client][2] et [côté serveur][3] pour connaître les autres exigences relatives aux SDK.

Si vous utilisez des métriques d'évaluation OpenTelemetry (OTLP), vous pouvez les représenter graphiquement sur un dashboard. Consultez [Configurer les métriques d'évaluation des indicateurs côté serveur][1].

### Erreurs et latence {#errors-and-latency}

{{< img src="feature_flags/flag_graphs/errors_latency.png" alt="Graphiques d'erreurs et de latence" style="width:100%;" >}}

Les graphiques de taux d'erreur et de latence utilisent des données échantillonnées de Real User Monitoring (RUM) et sont disponibles uniquement pour les évaluations côté client. Les modifications apportées aux taux d'échantillonnage ou de rétention peuvent entraîner des variations dans ces graphiques qui ne sont pas liées à l'indicateur.

## Exporter vers un dashboard {#export-to-a-dashboard}

{{< img src="feature_flags/flag_graphs/dashboard_export.png" alt="Enregistrez un graphique de latence dans un dashboard à partir de son menu de partage" style="width:100%;" >}}

Sur un graphique **Errors** ou **Latency**, ouvrez le menu de partage et sélectionnez **Save to dashboard**. Depuis le dashboard, vous pouvez filtrer et regrouper les données pour obtenir des informations supplémentaires.

Le graphique **Evaluations** ne prend pas en charge l'exportation vers un dashboard. Pour représenter graphiquement les métriques d'évaluation OTLP sur un dashboard, suivez la procédure [Configurer les métriques d'évaluation des indicateurs côté serveur][1].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/guide/server_flag_evaluation_metrics/
[2]: /fr/feature_flags/client/
[3]: /fr/feature_flags/server/