---
description: Guide de création d'alertes sur les événements RUM.
further_reading:
- link: /real_user_monitoring/administer_and_extend_rum/dashboards/
  tag: Documentation
  text: Dashboards RUM
- link: /monitors/create/types/real_user_monitoring/
  tag: Documentation
  text: RUM Monitor
- link: /monitors/
  tag: Documentation
  text: Alerting
title: Alerting à partir des données RUM
---
## Présentation {#overview}

Le Real User Monitoring (RUM) vous permet de créer des alertes concernant les comportements atypiques dans vos applications. Avec [RUM without Limits™][1], utilisez des moniteurs basés sur des métriques pour alerter sur l'ensemble de votre trafic non échantillonné avec une rétention de 15 mois. Les moniteurs basés sur des métriques prennent en charge des conditions d'alerte avancées telles que la détection d'anomalies.

## Créer un moniteur RUM {#create-a-rum-monitor}

Pour créer un moniteur RUM dans Datadog, commencez par accéder à [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}}][2].

Ensuite, choisissez l'une des méthodes suivantes pour créer votre moniteur :

- **[Commencer avec un modèle][3]** : Datadog propose plusieurs modèles prédéfinis pour les scénarios de surveillance RUM courants, tels que les taux d'erreur, les indicateurs clés de performance ou les vérifications de disponibilité. Parcourez la [galerie complète de modèles][3] pour commencer.
- **Créer un moniteur personnalisé** : choisissez parmi des métriques prêtes à l'emploi ou des métriques personnalisées, puis définissez le périmètre de surveillance de votre application, de pages spécifiques ou de vues.

En savoir plus sur la [création de moniteurs RUM][4].

## Choisir entre la surveillance des métriques et des événements {#choosing-between-monitoring-metrics-and-events}

Choisissez ce que vous souhaitez surveiller en fonction de votre cas d'utilisation :

- **Métriques sur l'ensemble du trafic** - Idéal pour surveiller la disponibilité, les temps de chargement, les taux d'erreur et les tendances de l'expérience utilisateur. Pour les clients RUM without Limits™, les moniteurs basés sur des métriques offrent une visibilité complète sur le trafic non échantillonné (avant l'application des filtres de rétention), une rétention de 15 mois et des fonctionnalités avancées telles que la détection d'anomalies et les prévisions.
- **Événements conservés** - Idéal pour détecter les problèmes critiques à faible fréquence qui nécessitent le contexte complet de l'événement. Utilisez des moniteurs basés sur des événements lorsque vous devez alerter sur des données indexées ou des attributs spécifiques non disponibles sous forme de métriques. Configurez des filtres de rétention pour vous assurer que les données pertinentes sont capturées.


  Pour créer un moniteur basé sur des événements, vous pouvez exporter des requêtes de recherche depuis le [RUM Explorer][5]. Utilisez toutes les facettes collectées par RUM, y compris les [facettes et mesures personnalisées][6], et le champ `measure by` pour les décomptes liés aux vues comme le temps de chargement et le nombre d'erreurs.

## Exporter des requêtes depuis la page d'accueil RUM {#export-queries-from-the-rum-homepage}

Vous pouvez exporter des requêtes existantes depuis la [page d'accueil RUM][12] pour créer un moniteur avec toutes les requêtes et le contexte préservés. Pour les clients utilisant [RUM without Limits™][1], les requêtes alimentant ces widgets sont basées sur les [métriques prêtes à l'emploi][13]. Pour les clients utilisant l'ancien modèle, elles sont basées sur des [événements][14].

{{< img src="real_user_monitoring/guide/alerting-with-rum/create-monitor-homepage.png" alt="Bouton Export dans le coin supérieur droit du RUM Explorer" style="width:100%;" >}}

Cliquez sur le bouton {{< ui >}}Export{{< /ui >}} > {{< ui >}}Create Monitor{{< /ui >}} pour exporter un widget vers un moniteur RUM préconfiguré. Pour plus d'informations, consultez [Exporter les Événements RUM][7]. N'oubliez pas que les moniteurs basés sur des événements doivent être utilisés avec des filtres de rétention correctement configurés.

## Acheminer votre alerte {#route-your-alert}

Après avoir créé une alerte, acheminez-la vers des personnes ou des canaux en rédigeant un message et en envoyant une notification de test. Pour plus d'informations, consultez [Notifications][8].

## Exemples d'Alerting {#alerting-examples}

Les exemples suivants mettent en évidence des cas d'utilisation courants pour les moniteurs RUM. Pour les clients RUM without Limits, ces scénarios peuvent être mis en œuvre à l'aide de moniteurs basés sur des métriques pour une visibilité sur l'ensemble de votre trafic et des fonctionnalités d'Alerting avancées.

### Surveillance du trafic avec détection d'anomalies {#traffic-monitoring-with-anomaly-detection}

La surveillance du nombre de sessions aide les équipes à détecter des modèles de trafic inhabituels qui pourraient indiquer des problèmes ou des opportunités. Contrairement aux alertes basées sur des seuils, la détection d'anomalies apprend automatiquement les modèles de trafic normaux et alerte lorsque le comportement s'écarte de manière significative.

Cet exemple montre un moniteur RUM utilisant la détection d'anomalies pour suivre le nombre de sessions au fil du temps. Le moniteur peut être limité à une application ou un service spécifique afin de détecter des baisses ou des pics inattendus du trafic utilisateur. La détection d'anomalies est particulièrement utile pour la surveillance du trafic car elle s'adapte aux modèles quotidiens et hebdomadaires, réduisant ainsi les fausses alertes dues aux variations de trafic attendues.

{{< img src="real_user_monitoring/guide/alerting-with-rum/traffic-anomaly.png" alt="Requête de moniteur RUM affichant la métrique du nombre de sessions, totalisée par nom d'application, avec des conditions d'alerte d'anomalie configurées pour se déclencher lorsque les valeurs s'écartent des modèles attendus" style="width:100%;" >}}

### Sessions sans plantage {#crash-free-sessions}

Le taux de sessions sans plantage aide les équipes à suivre la fréquence à laquelle les sessions mobiles se terminent sans erreur.

Cet exemple utilise le RUM mobile pour évaluer la stabilité de l'application sur différentes versions publiées. Le moniteur est filtré sur une application spécifique (par exemple, `Shop.ist iOS`) et regroupé par `version` pour aider à identifier les régressions liées à des versions spécifiques. La requête combine les sessions sans plantage et le nombre total de sessions pour calculer le taux de sessions sans plantage en pourcentage.

{{< img src="real_user_monitoring/guide/alerting-with-rum/crash-free-sessions.png" alt="Vue de requête affichant deux requêtes de métriques RUM pour les sessions sans plantage et les sessions inactives, filtrées sur l'application iOS Shop.ist et regroupées par version, combinées dans une formule pour calculer un taux de sessions sans plantage." style="width:100%;" >}}

### Indicateurs de performance essentiels {#performance-vitals}

Le Real User Monitoring mesure, calcule et évalue les performances des applications sous forme de [Core Web Vitals][10] et de [Mobile Vitals][11]. Par exemple, l'Interaction to Next Paint (INP) mesure la réactivité en suivant le temps écoulé entre une interaction utilisateur et le rendu suivant. Une référence largement utilisée est de 200 millisecondes ou moins pour une bonne réactivité.

Cet exemple montre un moniteur RUM pour la métrique INP filtré sur une application spécifique (par exemple, `Shop.ist`) et regroupé par `view name` pour suivre les performances sur différentes pages. Le regroupement par nom de vue permet d'identifier précisément les pages qui rencontrent des problèmes de performance.
 
{{< img src="real_user_monitoring/guide/alerting-with-rum/core-web-vital-1.png" alt="Requête de moniteur RUM affichant la métrique Interaction to Next Paint (INP) avec agrégation p75 regroupée par nom de vue, avec des conditions d'alerte de seuil définies pour les niveaux d'avertissement et d'alerte" style="width:100%;" >}}

Cet exemple de moniteur avertit lorsque l'INP dépasse 200 millisecondes et alerte lorsque l'INP dépasse 500 millisecondes. Avec les moniteurs basés sur des métriques, vous pouvez également utiliser la détection d'anomalies pour identifier quand les métriques de performance s'écartent des modèles normaux, ou utiliser des alertes de prévision pour prédire quand les seuils pourraient être dépassés.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/
[2]: https://app.datadoghq.com/monitors/create/rum
[3]: https://app.datadoghq.com/monitors/templates?q=real%20user%20monitoring&origination=installed&p=1
[4]: /fr/monitors/types/real_user_monitoring/#create-a-rum-monitor
[5]: https://app.datadoghq.com/rum/explorer
[6]: /fr/real_user_monitoring/guide/send-rum-custom-actions/#create-facets-and-measures-on-attributes
[7]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/export/
[8]: /fr/monitors/notify/
[9]: /fr/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[10]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#all-performance-telemetry
[11]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#mobile-vitals
[12]: https://app.datadoghq.com/rum/performance-monitoring
[13]: /fr/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[14]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/events/