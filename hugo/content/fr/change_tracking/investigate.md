---
description: Trouvez les changements les plus susceptibles d'expliquer une régression
  sur les dashboards, les pages de statut des monitors, les pages de service et le
  RUM Explorer, ou recherchez-les avec Change Explorer, Semantic Search, les widgets
  et Bits Chat.
further_reading:
- link: https://www.datadoghq.com/blog/ai/investigate-production-alerts/
  tag: Blog
  text: Comment nous avons affiné Qwen3.5-9B pour l'attribution des changements dans
    les alertes de production
- link: /change_tracking/change_types/
  tag: Documentation
  text: Types de changements suivis
- link: /dashboards/change_overlays/
  tag: Documentation
  text: Les superpositions de changements
- link: /watchdog/faulty_deployment_detection/
  tag: Documentation
  text: Détection des déploiements défectueux
- link: /monitors/status/
  tag: Documentation
  text: Page d'état du monitor
title: Examiner les changements avec Relevant Changes
---
## Présentation {#overview}

Change Tracking rend les changements disponibles dans les produits Datadog, notamment les dashboards, les pages de statut des monitors, les pages de service et le RUM Explorer. Vous pouvez également poser des questions sur les changements dans Bits Chat, interroger les données de changement dans les widgets de dashboard et de notebook, ou rechercher des changements par symptôme.

## Examiner les changements dans les produits Datadog {#investigate-changes-across-datadog-products}

Change Tracking est disponible sur plusieurs pages de Datadog.

| Où | Ce que vous voyez | Prérequis |
| --- | --- | --- |
| Dashboards | Une chronologie des changements au-dessus du dashboard, des superpositions de changements sur les widgets de séries temporelles, et des changements dans la carte de triage qui s'ouvre à partir des anomalies du dashboard. | Les superpositions de changements nécessitent au moins un widget de séries temporelles. Consultez [Les superpositions de changements][1]. |
| Widgets de dashboard et de notebook | Données de changement comme source de données dans des widgets tels que série temporelle, tableau et top list. | {{< ui >}}Service{{< /ui >}} est un filtre requis. |
| Pages de statut des monitors | Une chronologie des changements en haut de la page, alignée avec les graphiques d'événements de l'alerte. | La requête, les groupes ou les tags du monitor doivent définir un périmètre que Change Tracking peut associer à un service, un host, une ressource Kubernetes, une application RUM, une application LLM Observability ou une ressource cloud. Les types de monitors sans graphique d'évaluation, tels que les monitors Synthetic et composites, n'affichent pas de chronologie des changements. |
| Pages de service | Une chronologie des changements dans la section {{< ui >}}Service Summary{{< /ui >}}. | Un service APM. Pour voir les déploiements, le service a besoin d'un tag `version`. Voir [Types de changements suivis][2]. |
| RUM Explorer | Marqueurs de changement en haut du graphique dans la vue List de RUM Explorer, pour corréler les régressions frontend avec les déploiements frontend et les changements d'indicateurs de fonctionnalité frontend. | [Suivi des déploiements RUM][3] et [suivi des indicateurs de fonctionnalité RUM][4] pour les changements d'indicateurs de fonctionnalité. Filtrez l'Explorer sur une application ou une vue RUM. |
| Change Explorer | Une recherche de changements en dehors de la chronologie des changements sur la page que vous consultez, notamment avec Semantic Search pour décrire un changement ou son impact en langage naturel. | Change Explorer est en version Preview. Semantic Search est disponible pour les changements d'indicateurs de fonctionnalité et de déploiements. Semantic Search pour les déploiements nécessite [Source Code Integration][5]. |

Cliquez sur un changement sur l'une de ces pages pour ouvrir le panneau latéral.

### Sur un dashboard {#on-a-dashboard}

Sur les dashboards, Datadog affiche les changements les plus pertinents par rapport à ce que vous consultez. Par défaut, les superpositions de changements utilisent les filtres de la barre de recherche du dashboard. Datadog présélectionne le service le plus pertinent lorsqu'il est disponible, ainsi que toutes les variables de modèle prises en charge.

{{< img src="/change_tracking/change-tracking-dashboard-overlays.png" alt="Un dashboard avec les superpositions de changements activées, affichant une chronologie des changements pour le service le plus pertinent." style="width:100%;" >}}

1. Accédez à votre [dashboard][6].
1. Si les superpositions de changements ne sont pas déjà activées, cliquez sur {{< ui >}}Show Overlays{{< /ui >}} en haut de la page.
1. (Facultatif) Pour choisir les changements qui apparaissent, sélectionnez un type de changement APM ou RUM et ajoutez des filtres.
1. Survolez un indicateur ou une superposition de changement pour obtenir un résumé, ou cliquez dessus pour ouvrir le panneau latéral.

Les changements apparaissent également dans la carte de triage qui s'ouvre à partir d'une anomalie mise en évidence sur un widget de dashboard. La section {{< ui >}}Relevant changes{{< /ui >}} affiche les changements survenus peu avant l'anomalie et qui auraient pu la provoquer. Cliquez sur un changement pour ouvrir le panneau latéral, ou cliquez sur {{< ui >}}View all{{< /ui >}} pour lister tous les changements pertinents.

{{< img src="/change_tracking/change-tracking-dashboard-triage-card.png" alt="Une carte de triage ouverte à partir d'un pic sur un graphique de dashboard, avec une section Relevant changes listant un déploiement survenu 9 minutes avant le pic." style="width:80%;" >}}

### Dans les widgets de dashboard et de notebook {#in-dashboard-and-notebook-widgets}

Utilisez Change Tracking comme source de données dans les widgets de dashboard et de notebook pour interroger directement les données de changement.

1. Dans un dashboard ou un notebook, ajoutez ou modifiez un widget d'un type pris en charge : série temporelle, Query Value, tableau, Treemap, top list, Pie Chart, Change ou Bar Chart.
1. Depuis le menu déroulant {{< ui >}}data source{{< /ui >}}, sélectionnez {{< ui >}}Change Tracking{{< /ui >}}.
1. Configurez vos filtres. {{< ui >}}Service{{< /ui >}} est requis.
1. (Facultatif) Pour les widgets qui prennent en charge le regroupement, utilisez {{< ui >}}Group by{{< /ui >}} pour répartir les résultats.

{{< img src="/change_tracking/change-tracking-datasource-edit-widget.png" alt="Un éditeur de widget avec Change Tracking sélectionné comme source de données." style="width:100%;" >}}

Pour les widgets de série temporelle, vous pouvez également activer Change Tracking en tant qu'{{< ui >}}Event Overlay{{< /ui >}} pour afficher les changements au-dessus de la série.

Pour ouvrir le panneau latéral depuis un widget, cliquez sur un point de données et sélectionnez {{< ui >}}View changes{{< /ui >}}.

### Sur une page de statut de monitor {#on-a-monitor-status-page}

Sur les pages de statut des monitors, une bannière récapitulative au-dessus de la chronologie des changements affiche le nombre de changements dans la période actuelle. Lorsque le monitor a envoyé une alerte dans la période définie, la bannière indique également les changements que Datadog signale comme probablement défectueux. Datadog signale ces changements en fonction de signaux tels que [Watchdog Faulty Deployment Detection][7], qui identifie les déploiements ayant introduit de nouvelles erreurs ou augmenté les taux d'erreur. Sur les pages de statut des monitors et les dashboards, les changements signalés sont mis en surbrillance en rose.

Pour les monitors dont le périmètre se limite à un service APM et ayant envoyé une alerte dans la période actuelle, Datadog classe automatiquement les changements pertinents par cause probable, y compris les changements apportés aux dépendances du service. Les changements les plus susceptibles d'expliquer l'alerte la plus récente apparaissent en premier dans le panneau latéral. Pour les autres monitors, Datadog affiche tous les changements qui correspondent au périmètre du monitor.

{{< img src="/change_tracking/change-tracking-monitor-status-timeline.png" alt="Une page de statut de monitor avec une bannière de déploiement défectueux au-dessus de la chronologie des changements." style="width:100%;" >}}

1. Accédez à la [page de statut du monitor][8] pour le monitor que vous analysez.
1. Pour les monitors avec plusieurs graphiques (un pour chaque groupe dans le `group by` de la requête du monitor), filtrez sur un groupe individuel pour afficher la chronologie des changements.
1. Recherchez la chronologie des changements en haut de la page. Si la chronologie est réduite, développez-la.
1. Lisez la chronologie en parallèle des graphiques d'événements pour faire correspondre les changements à l'alerte.
1. Cliquez sur un indicateur de changement, ou sur le nombre de changements dans la bannière, pour ouvrir le panneau latéral. Les changements classés sont triés par pertinence par défaut.

### Sur une page de service {#on-a-service-page}

1. Accédez à la [page de service][9] pour le service que vous analysez.
1. Recherchez la chronologie des changements dans la section {{< ui >}}Service Summary{{< /ui >}}.
1. Cliquez sur un indicateur de changement pour ouvrir le panneau latéral.

### Sur le RUM Explorer {#on-the-rum-explorer}

{{< img src="/change_tracking/change-tracking-rum-explorer-list-view.png" alt="Le RUM Explorer en vue List, avec des marqueurs de changement en haut du graphique du nombre de sessions." style="width:100%;" >}}

1. Accédez au [RUM Explorer][10].
1. Définissez {{< ui >}}Visualize as{{< /ui >}} sur {{< ui >}}List{{< /ui >}}, et filtrez l'Explorer sur une application ou une vue RUM. Les marqueurs de changement n'apparaissent que dans la vue List, et uniquement lorsque l'Explorer est filtré sur une application ou une vue.
1. Recherchez les marqueurs de changement en haut du graphique. Un marqueur peut représenter un changement unique ou un groupe de changements. Un marqueur avec une barre verticale représente un seul changement.
1. Cliquez sur un marqueur pour ouvrir le panneau latéral.

### Rechercher des changements avec Change Explorer {#search-for-changes-with-change-explorer}

Pour rechercher des changements en langage naturel, demandez à Bits dans [Bits Chat][11]. Pour rechercher des changements en dehors de Bits, utilisez Change Explorer.

{{< callout url="https://www.datadoghq.com/product-preview/change-explorer/" btn_hidden="false" header="Rejoignez la Preview !" >}}
Change Explorer est en préversion. Cliquez sur <strong>Request Access</strong> et remplissez le formulaire pour demander l'accès.
{{< /callout >}}

Utilisez Change Explorer pour rechercher des changements en dehors de la chronologie des changements sur la page que vous consultez. Avec Semantic Search, vous pouvez rechercher des changements en décrivant un changement ou son impact en langage naturel. La recherche sémantique est disponible pour les changements d'indicateurs de fonctionnalité et de déploiements.

**Prérequis** : pour rechercher des déploiements avec Semantic Search, configurez [Source Code Integration][5] pour les services et les référentiels qui les sous-tendent. Les changements d'indicateurs de fonctionnalité peuvent être recherchés sans cela.

1. Dans Change Explorer, cliquez sur {{< ui >}}<i class="icon-magic-wand-wui"></i> Preview{{< /ui >}} pour basculer la barre de recherche vers Semantic Search.
1. Décrivez le changement ou son impact en langage naturel. Par exemple, « Les utilisateurs ne peuvent pas finaliser le paiement car le bouton Submit a disparu. »

## Comprendre un changement avec Change Analysis {#understand-a-change-with-change-analysis}

Change Analysis est un résumé généré par IA dans le panneau latéral des changements. Elle décrit ce qu'un changement d'indicateur de fonctionnalité ou un déploiement a mis à jour et répertorie les ressources affectées par le changement.

- **Indicateurs de fonctionnalité** : Change Analysis utilise votre code source lorsque [Source Code Integration][5] est configurée. Sans cela, Change Analysis utilise le nom de l'indicateur et d'autres métadonnées de celui-ci.
- **Déploiements** : Change Analysis est générée à partir de votre code source et nécessite [Source Code Integration][5]. Change Analysis pour les déploiements est en préversion. Pour demander l'accès, rejoignez la [préversion de la recherche sémantique des changements][12].

## Interroger l'IA sur les changements {#ask-about-changes-with-ai}

Vous pouvez poser des questions sur les changements en langage naturel, depuis Datadog ou depuis vos propres outils d'IA :

- Dans [Bits Chat][11], demandez à Bits ce qui a changé sur un service.
- Utilisez votre propre agent IA pour accéder aux changements avec ces outils [Datadog MCP Server][13] :
  - `get_change_stories` (jeu d'outils `core`) récupère les événements de changement pour un service APM sur une plage temporelle, éventuellement filtrés par environnement, tags ou type de changement.
  - `semantic_search_change_stories` (jeu d'outils `apm`, en préversion) exécute la recherche sémantique des changements. Les outils en préversion ne sont pas inclus dans `toolsets=all` ; ajoutez `apm` au paramètre `toolsets` par son nom.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/dashboards/change_overlays/
[2]: /fr/change_tracking/change_types/
[3]: /fr/real_user_monitoring/guide/setup-rum-deployment-tracking/
[4]: /fr/real_user_monitoring/enrich_rum_data/track_feature_flags/
[5]: /fr/source_code/
[6]: /fr/dashboards/
[7]: /fr/watchdog/faulty_deployment_detection/
[8]: /fr/monitors/status/
[9]: /fr/tracing/services/service_page/
[10]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/
[11]: /fr/bits_ai/bits_chat/
[12]: https://www.datadoghq.com/product-preview/semantic-search-changes/
[13]: /fr/mcp_server/