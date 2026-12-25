---
description: Utiliser les insights de Governance Console pour surveiller l'adoption,
  l'hygiène de configuration et les possibilités d'optimisation dans votre organisation
  Datadog
further_reading:
- link: /account_management/governance_console/
  tag: Documentation
  text: Governance Console
- link: /account_management/governance_console/controls/
  tag: Documentation
  text: Governance Console Controls
title: Insights
---
## Présentation {#overview}

Les insights de Governance Console sont des métriques sur la façon dont votre organisation utilise et configure Datadog. Utilisez les insights pour surveiller l'adoption, l'hygiène de configuration et les opportunités d'optimisation dans votre organisation.

Les insights apparaissent sur les pages [Summary][1] et [Products][2] de Governance Console. Chaque insight affiche une valeur actuelle, le changement par rapport à la période précédente et un graphique de tendance. La plupart des insights renvoient également à la page Datadog sous-jacente.

{{< img src="account_management/governance_console/governance-console-notebooks-insight-cards.png" alt="Page Products de Governance Console pour les Notebooks, montrant diverses cartes d'insight." style="width:100%;" >}}

### Autorisations requises {#required-permissions}

L'autorisation `governance_console_read` contrôle l'accès aux insights. Les utilisateurs dont le rôle dispose de `governance_console_read` peuvent consulter tous les insights dans Governance Console.

## Cartes d'insight {#insight-cards}

Chaque insight est affiché sous forme de carte. Une carte affiche :

- **Valeur** : la mesure actuelle pour l'insight, dans l'unité indiquée sur la carte.
- **Changement** : le pourcentage de changement par rapport à la période précédente. Voir [Direction de la tendance](#trend-direction).
- **Plage de temps** : la période couverte par la valeur, affichée sous forme d'étiquette à côté du nom de l'insight, telle que `1w` ou `1mo`. Voir [Plage de temps](#time-range).
- **Tendance** : un graphique de la valeur sur la plage de temps.

Survolez une carte pour afficher ses icônes d'action :

- **Expand** (<i class="icon-resize-expand-wui"></i>) : ouvre une vue agrandie de l'insight avec sa description, sa valeur actuelle et un graphique de l'évolution de la valeur dans le temps. Lorsqu'il est disponible, un bouton ouvre les données sous-jacentes dans Metrics Explorer, Audit Trail ou Event Explorer.
- **More information** (<i class="icon-info-fill"></i>) : affiche une description de l'insight.
- **Open in new tab** (<i class="icon-external-link"></i>) : ouvre la page Datadog sous-jacente. Tous les insights ne disposent pas d'un lien.
- **Export** (<i class="icon-export"></i>) : copie le graphique, l'enregistre dans un dashboard, l'ajoute à un incident ou crée un monitor à partir de celui-ci, selon l'insight.

{{< img src="account_management/governance_console/governance-console-individual-insight-card.png" alt="Carte d'insight sur les auteurs actifs de notebooks, avec des icônes qui apparaissent au survol." style="width:50%;" >}}

### Plage de temps {#time-range}

Pour modifier la plage temporelle sur la page Products, sélectionnez {{< ui >}}1 Week{{< /ui >}}, {{< ui >}}1 Month{{< /ui >}}, {{< ui >}}3 Months{{< /ui >}} ou {{< ui >}}6 Months{{< /ui >}}. La valeur par défaut est {{< ui >}}1 Month{{< /ui >}}.

Les insights basés sur les données d'utilisation ou d'audit couvrent toujours les 7 derniers jours, et le sélecteur ne les modifie pas. Ces insights sont :

- APM : {{< ui >}}Hosts{{< /ui >}}, {{< ui >}}Indexed spans{{< /ui >}} et {{< ui >}}Ingested spans{{< /ui >}}
- Logs : {{< ui >}}Ingested logs{{< /ui >}} et {{< ui >}}Users using logs{{< /ui >}}
- Metrics : {{< ui >}}Custom metrics{{< /ui >}} et {{< ui >}}Users using metrics{{< /ui >}}
- Monitors : {{< ui >}}Monitors created{{< /ui >}}
- Security : {{< ui >}}Analyzed log events{{< /ui >}}, {{< ui >}}Security log volume{{< /ui >}} et {{< ui >}}Users using security{{< /ui >}}

## Direction de la tendance {#trend-direction}

Chaque insight a une direction cible. Certains insights sont meilleurs lorsque la valeur augmente, comme {{< ui >}}Active dashboards{{< /ui >}}. D'autres sont meilleurs lorsque la valeur diminue, comme {{< ui >}}Unqueried metrics{{< /ui >}} ou {{< ui >}}Monitors with broken @-handles{{< /ui >}}.

Le pourcentage de variation sur chaque carte est coloré par rapport à cet objectif :

- **Vert** : la valeur a évolué dans le bon sens.
- **Rouge** : la valeur a évolué dans le mauvais sens.
- **Gris** : la valeur n'a pas changé, ou l'insight n'a pas de direction privilégiée.

Par exemple, une baisse de {{< ui >}}Unqueried metrics{{< /ui >}} s'affiche en vert.

## Insights et contrôles {#insights-and-controls}

Les insights font apparaître une métrique. Les [Controls][3] automatisent la détection et la correction des problèmes que ces métriques aident à identifier. Par exemple, l'insight {{< ui >}}Unqueried metrics{{< /ui >}} compte les métriques personnalisées qui n'ont pas été interrogées au cours des 30 derniers jours. Ces métriques ne sont utilisées par aucun dashboard, monitor, SLO ou notebook. Activez le contrôle {{< ui >}}Unqueried Metrics{{< /ui >}} pour détecter ces métriques et supprimer automatiquement les tags inutilisés avec Metrics without Limits™.

## Insights disponibles {#available-insights}

Les insights sont regroupés par domaine de produit sur la page [Products][2].

### Access Controls {#access-controls}

| Insight | Description |
| :---- | :---- |
| Rôles personnalisés | Rôles que votre organisation a définis au-delà des rôles intégrés Admin, Standard et Read-Only. Les rôles personnalisés permettent une définition précise des autorisations. |
| Clés d'API inactives | Clés d'API qui n'ont pas été utilisées au cours des 90 derniers jours. |
| Utilisateurs inactifs | Utilisateurs de votre organisation qui ne se sont pas connectés ou n'ont pas interagi avec Datadog au cours des 30 derniers jours. |
| Comptes de service | Comptes de service utilisés pour un accès programmatique non humain à Datadog. |
| Utilisateurs sans MFA | Utilisateurs de votre organisation pour lesquels l'authentification multifacteur (MFA) n'est pas activée. |

### APM {#apm}

| Insight | Description |
| :---- | :---- |
| Hôtes | Hôtes exécutant Datadog Agent avec le traçage APM activé et envoyant des traces d'application à Datadog. |
| Spans indexés | Spans indexés et conservés au-delà de la fenêtre de recherche en direct de 15 minutes, en fonction de vos filtres de rétention de traces. |
| Spans ingérés | Nombre total de spans ingérés par Datadog APM depuis tous les services instrumentés avant l'application de tout filtre de rétention. |
| Services instrumentés | Services activement instrumentés avec l'APM et envoyant des traces à Datadog. |

### Dashboards {#dashboards}

| Insight | Description |
| :---- | :---- |
| Auteurs actifs de dashboards | Utilisateurs ayant créé ou modifié des dashboards. |
| Dashboards actifs | Dashboards consultés au cours des 30 derniers jours. |
| Dashboards personnalisés | Dashboards personnalisés créés par les utilisateurs, à l'exclusion des dashboards d'intégration. |
| Rapports de dashboard envoyés | Rapports de dashboard planifiés envoyés par e-mail ou Slack. |
| Consultations de dashboards | Dashboards consultés dans l'ensemble de votre organisation. |
| Dashboards liés depuis des monitors | Dashboards liés depuis un ou plusieurs monitors, fournissant un contexte visuel pour les conditions d'alerte. |
| Dashboards avec 3 widgets ou plus | Pourcentage de dashboards contenant trois widgets ou plus. |
| Dashboards nouvellement créés | Nouveaux dashboards créés dans votre organisation. |
| Total des dashboards | Dashboards existant dans votre organisation pour toutes les équipes et tous les utilisateurs. |
| Dashboards inutilisés | Dashboards signalés par le [contrôle Unused Dashboards][3] car ils n'ont pas été consultés dans le délai d'inactivité défini par le contrôle. |

### Infrastructure {#infrastructure}

| Insight | Description |
| :---- | :---- |
| Containers | Containers détectés dans votre infrastructure, sur la base des données collectées par le Datadog Agent exécuté dans des environnements conteneurisés tels que Kubernetes, ECS ou Docker. |
| Hosts | Hosts qui transmettent des données à Datadog, y compris les machines physiques, les machines virtuelles, les instances cloud et les serveurs sur site. Un host transmet des données via le Datadog Agent ou en envoyant des données de télémétrie au niveau du host. |
| Hosts avec Agent | Hosts sur lesquels le Datadog Agent est installé et qui transmettent activement des données de télémétrie, telles que des métriques, des logs, des traces ou des événements. |
| Hosts sans Agent | Hosts envoyant des données à Datadog sans que le Datadog Agent soit installé, généralement détectés via des intégrations cloud telles qu'AWS, Google Cloud ou Azure. |
| Pourcentage de hosts avec Agent | Pourcentage de tous les hosts détectés sur lesquels le Datadog Agent est installé. |
| Pourcentage de hosts avec le tag « team » | Pourcentage de tous les hosts détectés avec un tag `team`. |
| Pourcentage de hosts sans tag « env » | Pourcentage de tous les hosts détectés auxquels il manque un tag `env`. |

### Log Management {#log-management}

| Insight | Description |
| :---- | :---- |
| Archives | Emplacements de stockage à long terme et à faible coût qui exportent les logs après ingestion et vous permettent de les réhydrater ultérieurement pour des enquêtes ou des audits. |
| Destinations personnalisées | Destinations qui diffusent les logs depuis Datadog vers n'importe quel système externe en temps réel. |
| Pipelines de logs désactivés | Pipelines de traitement de logs qui existent dans votre compte mais ne traitent ou ne transforment plus les logs entrants. |
| Logs indexés | Logs qui sont stockés, rendus entièrement interrogeables et conservés pendant la durée de votre période de rétention d'indexation. |
| Index avec quota quotidien | Index de logs auxquels des limites de volume quotidiennes sont appliquées pour aider à contrôler les coûts et à rendre l'utilisation prévisible. |
| Index avec filtres d'exclusion | Index de logs qui utilisent des filtres d'exclusion pour empêcher l'indexation de certains logs ingérés. |
| Index avec rétention Flex Tier | Index de logs utilisant le Flex Tier de Datadog, une option de rétention à moindre coût qui permet de conserver les logs interrogeables pendant des périodes plus longues que l'indexation standard. |
| Index avec rétention Standard Tier | Index de logs utilisant le Standard Tier de Datadog, dans lesquels les logs indexés sont stockés avec des performances de recherche optimales pendant la période de rétention par défaut. |
| Index sans quota quotidien | Index de logs auxquels aucune limite quotidienne de volume d'indexation n'est appliquée. |
| Index sans filtres d'exclusion | Index de logs qui n'utilisent pas de filtres d'exclusion. Tous les logs correspondant à la requête de chaque index sont entièrement indexés. |
| Logs ingérés | Logs reçus par Datadog avant l'application de toute règle d'indexation, filtre d'exclusion, échantillonnage ou archivage. |
| Pipelines de logs | Ensembles de processeurs et de règles de routage qui analysent, enrichissent, transforment ou acheminent les logs au fur et à mesure qu'ils circulent dans le pipeline de traitement des logs. |
| Moniteurs | Moniteurs qui utilisent des données de logs comme source de données. |
| Attributs standard | Champs de logs standardisés que Datadog reconnaît et utilise pour normaliser les logs afin d'assurer une recherche, un filtrage et une analyse cohérents. |
| Logs non analysés | Logs que Datadog a ingérés mais n'a pas réussi à analyser en attributs structurés tels que le statut, le service, le host ou des champs personnalisés. |
| Utilisateurs utilisant les logs | Utilisateurs ayant interagi avec des fonctionnalités liées aux logs telles que Log Explorer, Log Pipelines ou Log Monitors. |

### Métriques {#metrics}

| Insight | Description |
| :---- | :---- |
| Métriques personnalisées | Séries temporelles de métriques personnalisées distinctes que votre organisation ingère à partir de toutes les sources. Les métriques personnalisées sont des métriques non incluses dans une intégration Datadog. |
| Moniteurs de métriques | Moniteurs qui utilisent des données de métriques comme source de données. |
| Métriques non interrogées | Métriques personnalisées qui n'ont pas été interrogées au cours des 30 derniers jours et qui ne sont utilisées par aucun dashboard, moniteur, SLO ou notebook. |
| Utilisateurs utilisant les métriques | Utilisateurs interrogeant activement des métriques dans des dashboards, des moniteurs, des notebooks ou Metrics Explorer. |

### Monitors {#monitors}

| Insight | Description |
| :---- | :---- |
| Périodes d'indisponibilité actives | Périodes d'indisponibilité pendant lesquelles les moniteurs sont temporairement mis en sourdine lors d'une fenêtre de maintenance planifiée ou d'une pause manuelle. |
| Moniteurs composites avec des composants supprimés | Moniteurs composites dont les moniteurs composants sous-jacents ont été supprimés. |
| Périodes d'indisponibilité | Périodes d'indisponibilité créées dans votre organisation Datadog, incluant les périodes actives et planifiées pendant lesquelles certains moniteurs sont temporairement mis en sourdine. |
| Moniteurs d'alerte à long terme | Moniteurs ayant été dans un état d'alerte pendant plus de 7 jours. |
| Moniteurs mis en sourdine à long terme | Moniteurs ayant été mis en sourdine pendant plus de 60 jours. |
| Alertes de moniteur | Alertes déclenchées par tous les moniteurs. |
| Moniteurs | Moniteurs existant dans votre organisation Datadog, pour tous les types de moniteurs, quel que soit leur statut, leur configuration ou leur utilisation. |
| Moniteurs créés | Nouveaux moniteurs créés dans votre organisation Datadog. |
| Moniteurs sans délai d'évaluation | Moniteurs pour lesquels aucun délai d'évaluation n'est configuré, ce qui peut générer des alertes intempestives en cas de données arrivant en retard ou dans le désordre. |
| Moniteurs sans destinataires | Moniteurs pour lesquels aucun destinataire de notification n'est configuré. |
| Moniteurs avec des identifiants @ invalides | Moniteurs contenant des `@`-mentions qui ne sont plus reconnues, car l'utilisateur, l'équipe ou l'intégration auxquels elles font référence n'existent plus. |
| Moniteurs mis en sourdine | Moniteurs actuellement mis en sourdine. |
| Moniteurs bruyants | Moniteurs qui génèrent un volume anormalement élevé d'alertes, souvent en raison de seuils trop sensibles, de fluctuations de données ou de mauvaises configurations. |
| Périodes d'indisponibilité récurrentes | Périodes d'indisponibilité planifiées pour se répéter automatiquement à une fréquence régulière. |
| Moniteurs déclenchés | Moniteurs étant passés à un état déclenché (alerte ou avertissement) au cours de la période de mesure. |

### Notebooks {#notebooks}

| Insight | Description |
| :---- | :---- |
| Auteurs actifs de notebooks | Utilisateurs ayant créé ou modifié des notebooks. |
| Notebooks de documentation | Notebooks créés à des fins de documentation, tels que des analyses écrites, des étapes de dépannage ou du contenu explicatif. |
| Notebooks d'investigation | Notebooks créés pour les workflows d'investigation, tels que l'analyse d'incidents, l'exploration de données, le débogage de problèmes ou la réalisation d'analyses de causes racines. |
| Notebooks | Notebooks existant dans votre organisation pour tous les cas d'utilisation. |
| Notebooks créés | Nouveaux notebooks créés dans votre organisation. |
| Notebooks de post-mortem | Notebooks créés pour les post-mortems d'incidents, où les équipes documentent ce qui s'est passé, analysent les causes racines et enregistrent les actions de suivi. |
| Notebooks de rapport | Notebooks créés à des fins de reporting, tels que des résumés, des analyses ou des mises à jour régulièrement partagées. |
| Notebooks de runbook | Notebooks créés pour servir de runbooks, avec des guides étape par étape ou des procédures opérationnelles. |

### Security {#security}

| Insight | Description |
| :---- | :---- |
| Événements de log analysés | Événements de log analysés par les règles de détection Cloud SIEM. |
| Contacts de sécurité | Utilisateurs de votre organisation qui reçoivent des notifications liées à la sécurité de la part de Datadog. |
| Volume de logs de sécurité | Nombre total d'octets de données de log analysés par les règles de détection Cloud SIEM. |
| Utilisateurs des fonctionnalités de sécurité | Utilisateurs qui interagissent avec les fonctionnalités de la plateforme Cloud Security, telles que les règles de sécurité, les signaux ou les suppressions. |

### Résumé de l'utilisation de l'organisation {#org-usage-summary}

Ces insights ne sont visibles que sur la page [Summary][1].

| Insight | Description |
| :---- | :---- |
| Utilisateurs actifs | Utilisateurs qui se sont connectés à Datadog ou qui ont interagi avec celui-ci. |
| Teams | Teams créées dans Datadog pour organiser les utilisateurs, attribuer la responsabilité et gérer les ressources telles que les dashboards, les monitors et les services. |
| Temps passé | Temps passé chaque semaine par l'ensemble des utilisateurs à interagir avec Datadog. |
| Utilisateurs créés | Nouveaux comptes utilisateur ajoutés à votre organisation Datadog. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/governance/summary
[2]: https://app.datadoghq.com/governance/products
[3]: /fr/account_management/governance_console/controls/