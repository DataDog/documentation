---
algolia:
  tags:
  - rum
  - real user monitoring
aliases:
- /fr/real_user_monitoring/installation
- /fr/real_user_monitoring/faq/
- /fr/real_user_monitoring/rum_without_limits/
cascade:
  algolia:
    rank: 70
description: Visualisez, observez et analysez les performances de vos applications
  frontend, telles qu'elles sont perçues par vos utilisateurs.
disable_sidebar: true
further_reading:
- link: /real_user_monitoring/setup/
  tag: Documentation
  text: Configurer RUM
- link: /real_user_monitoring/rum_terms_and_concepts/
  tag: Documentation
  text: Termes et concepts RUM
- link: /real_user_monitoring/setup/data_collected/
  tag: Documentation
  text: Données RUM recueillies
- link: /real_user_monitoring/guide/retention_filter_best_practices/
  tag: Guide
  text: Bonnes pratiques pour les retention filter (filtre de rétention)
- link: https://learn.datadoghq.com/courses/intro-to-rum
  tag: Centre d'apprentissage
  text: Introduction au Real User Monitoring (RUM)
- link: https://learn.datadoghq.com/courses/rum-retention-filters
  tag: Centre d'apprentissage
  text: 'Laboratoire interactif : filtres de rétention RUM'
- link: https://dtdg.co/fe
  tag: Validation des bases
  text: Participer à une session interactive pour obtenir des informations exploitables
    grâce à la solution Real User Monitoring
- link: https://www.datadoghq.com/blog/rum-without-limits/
  tag: Blog
  text: 'Présentation de RUM without Limits™ : capturez tout, conservez ce qui compte'
- link: https://www.datadoghq.com/blog/ai-summaries-and-smart-chapters/
  tag: Blog
  text: Comprenez plus rapidement les replays de session grâce aux résumés générés
    par IA et aux chapitres intelligents.
- link: https://www.datadoghq.com/blog/mobile-monitoring-best-practices/
  tag: Blog
  text: Recommandations pour la surveillance des performances des applications mobiles
- link: https://www.datadoghq.com/blog/rum-product-analytics-bridging-teams
  tag: Blog
  text: 'De la performance à l''impact : rapprocher les équipes frontend grâce à un
    contexte partagé'
- link: https://www.datadoghq.com/blog/rum-bits-ai/
  tag: Blog
  text: Résolvez les problèmes grâce aux investigations assistées par l'IA et à la
    recherche dans Datadog RUM
- link: https://app.datadoghq.com/release-notes?category=Real%20User%20Monitoring
  tag: Notes de version
  text: Découvrez les dernières versions de Datadog RUM ! (Connexion à l'application
    requise)
title: RUM et Session Replay
---
{{< learning-center-callout header="Rejoignez une session de webinaire de formation" hide_image="true" btn_title="S'inscrire" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=RUM">}}
  Découvrez comment créer des actions utilisateur personnalisées adaptées à des besoins métier spécifiques, permettant un suivi précis du comportement des utilisateurs.
{{< /learning-center-callout >}}

## Qu'est-ce que le Real User Monitoring ? {#what-is-real-user-monitoring}

{{< img src="real_user_monitoring/performance-summary-browser.png" alt="Dashboard RUM" >}}

Le *Real User Monitoring (RUM)* de Datadog vous offre une visibilité de bout en bout sur l'activité et l'expérience en temps réel des utilisateurs individuels. Le RUM répond à quatre types de cas d'utilisation pour la surveillance des applications web et mobiles :

* **Performance** : Suivez les performances des pages web, des écrans d'applications mobiles, des actions utilisateur, des requêtes réseau et de votre code frontend.
* **Gestion des erreurs** : Surveillez les bugs et les problèmes en cours et suivez-les au fil du temps et des versions.
* **Analytics / Usage** : Comprenez qui utilise votre application (pays, appareil, OS), suivez les utilisateurs individuels à travers les sessions et analysez comment ces derniers interagissent avec votre application (page la plus visitée, clics, interactions et utilisation des fonctionnalités).
* **Support** : Récupérez toutes les informations relatives à une session utilisateur pour résoudre un problème (durée de la session, pages visitées, interactions, ressources chargées et erreurs).

Pour les définitions des sessions, vues, actions et autres concepts RUM, ainsi que pour les limites techniques qui s'appliquent aux données RUM, consultez [Termes et concepts RUM][17].

## Qu'est-ce que Session Replay ? {#what-is-session-replay}

La fonctionnalité *Session Replay* de Datadog vous permet de capturer et de rejouer visuellement l'expérience utilisateur dans votre application Web ou mobile.

Conjointement aux données de performance RUM, Session Replay facilite l'identification, la reproduction et la résolution des erreurs, et vous fournit des informations utiles sur les tendances d'utilisation et les défauts de conception de votre application.

## RUM without Limits {#rum-without-limits}

{{< img src="real_user_monitoring/rum_without_limits/rum-without-limits-overview.png" alt="Panneau latéral des détails des métriques d'utilisation estimées" style="width:90%" >}}

<div class="alert alert-info">RUM without Limits est automatiquement activé pour les clients disposant de plans RUM sans engagement. Si vous disposez d'un plan RUM avec engagement, contactez votre équipe de compte ou le <a href="/help/">support Datadog</a> pour activer cette fonctionnalité.</div>

RUM without Limits vous offre une flexibilité sur vos volumes de sessions RUM en dissociant l'ingestion des données de session de leur rétention. Cela vous permet de :

- Définir dynamiquement des [filtres de rétention][18] depuis l'interface utilisateur Datadog sans décisions d'échantillonnage préalables ni modifications de code
- Conserver les sessions comportant des erreurs ou des problèmes de performance et ignorer les moins significatives, telles que celles avec peu d'interactions utilisateur

Même si vous ne conservez qu'une fraction de vos sessions, Datadog fournit des [métriques de performance][19] pour toutes les sessions ingérées. Cela vous donne une vue d'ensemble précise et à long terme de la santé et des performances de l'application.

**Remarque** : En mode RUM without Limits, vous ne pouvez utiliser que les filtres par défaut sur la [page Performance Monitoring Summary][1]. Cela vous permet de voir l'ensemble du jeu de données et évite de fausser les métriques de performance, car les données sont échantillonnées et il y a moins de tags disponibles que d'attributs d'événement.

Pour commencer à collecter des données RUM, suivez les [instructions de configuration][15].

### Configurer RUM without Limits pour les nouvelles applications {#set-up-rum-without-limits-for-new-applications}

Lorsque vous [installez le SDK][20] :

1. Définissez `sessionSampleRate` sur 100 %. Datadog recommande ce taux pour une visibilité et une précision des métriques optimales.
2. Choisissez un `sessionReplaySampleRate` qui répond à vos besoins en matière d'observabilité.
3. Pour les applications avec [intégration APM activée][5], configurez le pourcentage de sessions pour lesquelles les traces backend sont ingérées avec `traceSampleRate` (Browser), `traceSampler` (Android) ou `sampleRate` (iOS).
4. Activez `traceContextInjection: sampled` pour permettre aux SDK backend de prendre leurs propres décisions d'échantillonnage pour les sessions où le SDK RUM décide de ne pas conserver la trace.

   <div class="alert alert-danger">Les étapes 1, 3 et 4 peuvent avoir un impact sur l'ingestion de vos traces APM. Pour maintenir des volumes de spans ingérés stables, définissez <code>traceSampleRate</code> sur la valeur précédemment configurée pour <code>sessionSampleRate</code>. Par exemple, si vous aviez <code>sessionSampleRate</code> défini sur 10 % et que vous l'augmentez à 100 % pour RUM without Limits, diminuez <code>traceSampleRate</code> de 100 % à 10 % pour ingérer la même quantité de traces.</div>

5. Déployez votre application pour appliquer la configuration.

### Configurer RUM without Limits pour les applications existantes {#set-up-rum-without-limits-for-existing-applications}

Les utilisateurs actuels de RUM doivent redéployer leurs applications pour utiliser pleinement RUM without Limits. Définissez le taux d'échantillonnage de session sur 100 % pour toutes les applications.

#### Étape 1 : Ajuster les taux d'échantillonnage {#step-1-adjust-sample-rates}

Si vous collectez déjà des replays, l'augmentation du taux d'échantillonnage de session nécessite de réduire le taux d'échantillonnage des replays pour collecter le même nombre de replays. Le taux d'échantillonnage des replays s'applique aux sessions retenues par le taux d'échantillonnage de session.

Avant :

```javascript
   sessionSampleRate: 20,
   sessionReplaySampleRate: 10,
```

Après :

```javascript
   sessionSampleRate: 100,
   sessionReplaySampleRate: 2,
```

1. Accédez à [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > {{< ui >}}Manage Applications{{< /ui >}}][21].
1. Cliquez sur l'application que vous souhaitez migrer.
1. Cliquez sur l'onglet {{< ui >}}SDK Configuration{{< /ui >}}.
1. Définissez `sessionSampleRate` sur 100 %.
1. Définissez `sessionReplaySampleRate` sur un taux qui permet d'obtenir le même nombre de replays qu'avant l'augmentation du taux d'échantillonnage de session.
1. Utilisez l'extrait de code généré pour mettre à jour votre code source et redéployez vos applications pour appliquer la nouvelle configuration.

#### Étape 2 : Ajuster le tracing {#step-2-adjust-tracing}

L'augmentation de `sessionSampleRate` peut accroître le nombre de spans APM ingérés, car le SDK RUM peut remplacer les décisions d'échantillonnage des traces backend pour les corréler avec les sessions.

Pour éviter cela, définissez `traceSampleRate` sur un pourcentage inférieur à 100 % (`sessionSampleRate` précédemment défini), et définissez `traceContextInjection: sampled` pour permettre aux SDK backend de prendre leurs propres décisions d'échantillonnage pour les sessions où le SDK RUM décide de ne pas conserver la trace.

#### Étape 3 : Créer des filtres de rétention {#step-3-create-retention-filters}

Sur les applications mobiles, de nombreuses versions peuvent être utilisées simultanément. Les anciennes versions n'envoient pas nécessairement 100 % des sessions ; la création de nouveaux filtres de rétention réduit donc les données disponibles dans Datadog pour ces versions.

Datadog recommande de créer les mêmes filtres de rétention pour toutes les versions d'application, que leur taux d'échantillonnage SDK soit défini sur 100 % ou non. Toutes les sessions importantes sont conservées, même si certaines sessions provenant d'anciennes versions ne sont pas ingérées.

Pour des suggestions de filtres de rétention et des cas d'utilisation, consultez [Bonnes pratiques relatives aux filtres de rétention][22].

## Explorer Datadog RUM {#explore-datadog-rum}

Accédez à RUM en naviguant vers [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > {{< ui >}}Summary{{< /ui >}}][1].

Sélectionnez une application dans la barre de navigation supérieure, ou suivez les [instructions de configuration][15] pour ajouter votre première application.

{{< img src="real_user_monitoring/rum-performance-application-selector.png" alt="Sélectionnez une application RUM" >}}

**Astuce** : Pour ouvrir RUM depuis la recherche globale de Datadog, appuyez sur <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> et recherchez `real user monitoring`.

## Résumé RUM {#rum-summary}

| Résumé navigateur | Résumé mobile |
|---------|---------|
| {{< img src="real_user_monitoring/performance-summary-browser.png" alt="Page RUM Summary pour une application navigateur" >}} | {{< img src="real_user_monitoring/performance-summary-mobile-2.png" alt="Page RUM Summary pour une application mobile" >}} | 

La page [RUM Summary][1] fournit des informations pertinentes et exploitables pour les applications web et mobiles. Vous disposez d'une expérience adaptée à chaque plateforme qui vous aide à :

- **Concentrez-vous sur des points de données clés** par plateforme, tels que la latence de l'interface utilisateur pour le web ou les plantages mobiles.
- **Surveillez la santé de l'application** via des indicateurs clés de performance (KPI) familiers, tels que les Core Web Vitals pour les applications web ou le taux de blocage pour iOS, afin d'évaluer la fiabilité de l'application
- **Plongez directement dans les investigations** depuis des widgets interactifs sans quitter la page

Pour les **applications web**, utilisez la barre de recherche pour filtrer les données, identifier les pages lentes et suivre l'interface utilisateur jusqu'à la page [RUM Optimization][16] afin d'améliorer les Core Web Vitals.

Pour les **applications mobiles**, examinez les plantages récents en bas de la page et utilisez le panneau latéral [Error Tracking][6] pour le dépannage. Utilisez la page [RUM Optimization][16] pour améliorer les indicateurs de lancement d'application, tels que le temps jusqu'à l'affichage initial (TTID) et le temps jusqu'à l'affichage complet (TTFD).

### Dashboards prêts à l'emploi {#out-of-the-box-dashboards}

Consultez les [dashboards RUM prêts à l'emploi][2] pour analyser les informations recueillies automatiquement sur vos sessions utilisateur, performances, applications mobiles, signaux de frustration, ressources réseau et erreurs.

{{< img src="real_user_monitoring/rum-out-of-the-box-dashboard.png" alt="Dashboard RUM" >}}

### RUM Explorer et visualisations {#rum-explorer-and-visualizations}

Affichez les sessions utilisateur par segments, par exemple pour vérifier quand la latence affecte vos clients premium, avec les [visualisations][3]. Explorez les données, enregistrez des vues et créez des [monitors][4] sur vos recherches personnalisées.

{{< img src="real_user_monitoring/explorer/analytics/rum_analytics.mp4" alt="RUM Analytics" video=true >}}

### Intégration avec les logs, APM et le profiler {#integration-with-logs-apm-and-profiler}

Plongez au cœur de vos [métriques d'infrastructure, logs et traces backend][5] jusqu'à identifier la ligne de code précise qui nuit aux performances de votre application, afin d'améliorer l'expérience de vos utilisateurs et résoudre les problèmes signalés.

{{< img src="real_user_monitoring/connect_rum_and_traces/rum_apm_logs-2.png" alt="RUM et APM" >}}

### Suivi des erreurs et rapports de crash {#error-tracking-and-crash-reporting}

Recevez des alertes automatisées en cas d'anomalies, de groupes d'erreurs, d'expirations et de crashs pour réduire considérablement votre MTTR avec [Error Tracking][6].

{{< img src="real_user_monitoring/error_tracking/errors_rum.mp4" alt="Suivi des erreurs RUM" video=true >}}

### Indicateurs vitaux web et mobiles {#web-and-mobile-vitals}

Consultez les scores de performance et la télémétrie pour les [applications de navigateur][7] telles que Core Web Vitals et Mobile Vitals pour [iOS, iPadOS, tvOS et visionOS][8] ou les [applications Android et Android TV][9].

### Suivi des Web Views {#web-view-tracking}

Collectez des informations depuis vos applications web natives et explorez les vues hybrides avec Web View Tracking pour [iOS, iPadOS et visionOS][10] ou [Android et Android TV][11].

{{< img src="real_user_monitoring/webview_tracking/webview_tracking_light.png" alt="Web Views capturées lors d'une session utilisateur dans le RUM Explorer" >}}

## Explorez Datadog Session Replay {#explore-datadog-session-replay}

### Session replays {#session-replays}

Visionnez des [enregistrements du navigateur][12] d'utilisateurs réels qui interagissent avec votre site Web et définissez des [options de confidentialité][13] pour votre organisation.

### Outils de développement {#developer-tools}

Les [outils de développement Browser][14] vous permettent de consulter les logs et les erreurs générés, ainsi que des données de performance, pendant que vous résolvez les problèmes de vos applications.


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/performance-monitoring
[2]: /fr/real_user_monitoring/administer_and_extend_rum/dashboards/
[3]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/visualize/
[4]: /fr/monitors/types/real_user_monitoring/
[5]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[6]: /fr/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[7]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[8]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=ios#mobile-vitals
[9]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#mobile-vitals
[10]: /fr/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=ios
[11]: /fr/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=android
[12]: /fr/session_replay/
[13]: /fr/session_replay/privacy_options?platform=browser
[14]: /fr/session_replay/dev_tools
[15]: /fr/real_user_monitoring/setup/
[16]: https://app.datadoghq.com/rum/optimization/inspect
[17]: /fr/real_user_monitoring/rum_terms_and_concepts/
[18]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[19]: /fr/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[20]: /fr/real_user_monitoring/setup/install/?platform=browser
[21]: https://app.datadoghq.com/rum/list
[22]: /fr/real_user_monitoring/guide/retention_filter_best_practices/