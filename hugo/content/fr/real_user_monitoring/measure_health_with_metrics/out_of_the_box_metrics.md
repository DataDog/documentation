---
aliases:
- /fr/real_user_monitoring/rum_without_limits/metrics/
description: Comprenez les métriques de performance prêtes à l'emploi disponibles
  avec RUM without Limits.
further_reading:
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: Documentation
  text: Conserver et récupérer les sessions précieuses
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
  tag: Documentation
  text: Configurer les filtres de rétention
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/
  tag: Documentation
  text: Contrôler les volumes avec des quotas
- link: /real_user_monitoring/guide/retention_filter_best_practices/
  tag: Guide
  text: Bonnes pratiques pour les retention filter (filtre de rétention)
title: Métriques prêtes à l'emploi
---
## Présentation {#overview}

{{< img src="real_user_monitoring/rum_without_limits/filters-rum-measure-view.png" alt="Visualisation du pourcentage de sessions de l'application Android sans plantage sur quatre semaines." style="width:90%" >}}

Datadog fournit les métriques prêtes à l'emploi ci-dessous pour une vue d'ensemble complète de la santé de votre application au fil du temps. Pour contribuer à garantir leur exactitude, ces métriques sont calculées avant que les sessions soient conservées ou écartées. Cela signifie que même si vous conservez 0,01 % de vos sessions, ces métriques sont calculées sur la base de 100 % des sessions ingérées. Ces métriques alimentent le [résumé des performances][1] pour vous donner une vue d'ensemble précise des performances de vos applications.

**Remarques** :
- Toutes les requêtes pour les métriques ci-dessous incluent `@session.type:user`, à l'exception des métriques `rum.measure.lighthouse.*`, qui proviennent d'audits de tests Synthetic Browser plutôt que de sessions d'utilisateurs réels. Voir [Audits Lighthouse][5].
- Certaines métriques sont capturées lorsqu'une session ou une vue est détectée pour la première fois. D'autres sont capturées lorsque la session ou la vue devient inactive. La comparaison de ces métriques sur de courtes fenêtres temporelles peut produire des ratios inattendus. Voir [Quand les métriques sont calculées](#when-metrics-are-computed).

## Dimensions {#dimensions}

Chaque métrique répertorie les dimensions que vous pouvez utiliser pour la filtrer et la regrouper. La plupart des dimensions ont une limite de cardinalité.

{{< ui >}}Default{{< /ui >}}
: Environnement, nom de l'application, nom court de l'application, ID de l'application, version de l'application, service, équipe, nom du système d'exploitation, version du système d'exploitation, nom du navigateur, pays et type de session.

{{< ui >}}App launch{{< /ui >}}
: Environnement, nom de l'application, ID de l'application, version de l'application, service, équipe, nom du système d'exploitation, version du système d'exploitation, pays, modèle d'appareil, type de démarrage, préchauffage, état de la connectivité, interfaces de connectivité et type de session.

{{< ui >}}Operations{{< /ui >}}
: Environnement, nom de l'application, nom court de l'application, ID de l'application, version de l'application, service, équipe, nom du navigateur, pays, nom de l'opération, état de l'opération, raison de l'échec, nom de la vue de début, nom de la vue de fin, présence d'un plantage et type de session.

{{< ui >}}Journeys{{< /ui >}}
: Environnement, nom de l'application, nom court de l'application, ID de l'application, version de l'application, service, équipe, nom du navigateur, pays, nom du parcours, état du parcours, raison de l'échec, ID des métadonnées du parcours et type de session.

{{< ui >}}Percentiles breakdown{{< /ui >}}
: La métrique prend en charge les requêtes de centiles (p50, p75, p90, p95, p99).

{{< ui >}}View Name{{< /ui >}}
: La métrique peut être regroupée par nom de vue.

{{< ui >}}Error Source{{< /ui >}}, {{< ui >}}Error Category{{< /ui >}}, {{< ui >}}Is Crash{{< /ui >}}
: La métrique peut être regroupée selon l'origine de l'erreur, la catégorie d'erreur ou selon qu'il s'agit d'un plantage.

## Métriques {#metrics}

### Métriques de session {#session-metrics}

Ces métriques sont disponibles pour les applications pour navigateur et les applications mobiles, sauf indication contraire.

| Métrique | Description | Dimensions |
|--------|-------------|------------|
| `rum.measure.session` | Nombre de sessions. | Par défaut |
| `rum.measure.session.time_spent` | Durée de la session. | Par défaut, répartition par centiles |
| `rum.measure.session.action` | Nombre d'actions. | Par défaut, répartition par centiles |
| `rum.measure.session.error` | Nombre d'erreurs par session (@session.error.count). | Par défaut, répartition par centiles |
| `rum.measure.session.frustration` | Nombre de signaux de frustration. | Par défaut, répartition par centiles |
| `rum.measure.session.inactive` | Nombre de sessions inactives. | Par défaut |
| `rum.measure.session.crash_free` | Nombre de sessions sans plantage. **Mobile uniquement.** | Par défaut |
| `rum.measure.session.has_replay` | Nombre de sessions pour lesquelles le SDK a signalé l'enregistrement de données de Session Replay. Pour compter les sessions dont la relecture peut être visionnée, utilisez `rum.measure.session.is_replay_available`. | Par défaut |
| `rum.measure.session.is_replay_available` | Nombre de sessions pour lesquelles Datadog a reçu et conservé des données de Session Replay, de sorte qu'une relecture est disponible pour être visionnée. | Par défaut |
| `rum.measure.usage.quota_blocked_sessions` | Nombre de sessions bloquées après l'atteinte d'un [quota de rétention][3]. | Par défaut |

### Métriques de vue {#view-metrics}

Ces métriques sont disponibles pour les applications pour navigateur et les applications mobiles, sauf indication contraire.

| Métrique | Description | Dimensions |
|--------|-------------|------------|
| `rum.measure.view` | Nombre de vues. | Par défaut, nom de la vue |
| `rum.measure.view.time_spent` | Temps passé sur la vue actuelle. | Par défaut, répartition par centiles, nom de la vue |
| `rum.measure.view.loading_time` | Temps jusqu'à ce que la page soit prête et qu'aucune requête réseau ou mutation DOM ne se produise. | Par défaut, répartition par centiles, nom de la vue |
| `rum.measure.view.inactive` | Nombre de vues inactives. | Par défaut, nom de la vue |
| `rum.measure.view.error_free` | Nombre de vues sans erreur. | Par défaut, nom de la vue |
| `rum.measure.view.crash_free` | Nombre de vues sans plantage. **Mobile uniquement.** | Par défaut, nom de la vue |

### Core Web Vitals {#core-web-vitals}

Ces métriques sont disponibles pour les applications pour navigateur.

| Métrique | Description | Dimensions |
|--------|-------------|------------|
| `rum.measure.view.largest_contentful_paint` | Moment du chargement de la page où le plus grand objet DOM de la fenêtre d'affichage (visible à l'écran) est rendu. | Par défaut, répartition par centiles, nom de la vue |
| `rum.measure.view.interaction_to_next_paint` | Durée la plus longue entre l'interaction d'un utilisateur avec la page et le rendu suivant. | Par défaut, répartition par centiles, nom de la vue |
| `rum.measure.view.cumulative_layout_shift` | Décalage cumulatif de la mise en page. | Par défaut, répartition par centiles, nom de la vue |
| `rum.measure.view.first_contentful_paint` | Moment où le navigateur affiche pour la première fois du texte, une image (y compris une image d'arrière-plan), un canevas non blanc ou un SVG. | Par défaut, répartition par centiles, nom de la vue |

### Métriques de performance mobile {#mobile-performance-metrics}

Ces métriques sont disponibles pour les applications mobiles.

| Métrique | Description | Dimensions |
|--------|-------------|------------|
| `rum.measure.view.interaction_to_next_view` | Temps entre la dernière interaction utilisateur dans la vue précédente et le début de la vue actuelle. | Par défaut, répartition par centiles, nom de la vue |
| `rum.measure.view.network_settled` | Temps nécessaire pour que toute l'activité réseau critique pour la vue soit terminée (Time to Network Settled). | Par défaut, répartition par centiles, nom de la vue |
| `rum.measure.view.slow_rendered` | Nombre de vues rendues lentement. | Par défaut, nom de la vue |
| `rum.measure.view.slow_frames_rate` | Taux d'images affichées lentement. | Par défaut, répartition par centiles, nom de la vue |
| `rum.measure.view.frozen_frame` | Nombre d'images figées. | Par défaut, nom de la vue |
| `rum.measure.view.frozen_frames_free` | Nombre de vues sans images figées. | Par défaut, nom de la vue |
| `rum.measure.view.refresh_rate` | Moyenne du taux de rafraîchissement de l'utilisateur (FPS). | Par défaut, répartition par centiles, nom de la vue |
| `rum.measure.view.cpu_ticks_per_second` | Ticks du processeur par seconde. | Par défaut, nom de la vue |
| `rum.measure.view.memory` | Quantité de mémoire système utilisée. | Par défaut, répartition par centiles, nom de la vue |

### Métriques d'erreur {#error-metrics}

Ces métriques sont disponibles pour les applications pour navigateur et les applications mobiles, sauf indication contraire.

| Métrique | Description | Dimensions |
|--------|-------------|------------|
| `rum.measure.error` | Nombre d'erreurs. | Par défaut, source de l'erreur, catégorie d'erreur, est un plantage, nom de la vue |
| `rum.measure.error.anr` | Nombre d'ANR (gel d'une application Android). **Mobile uniquement.** | Par défaut, source d'erreur |
| `rum.measure.error.hang` | Nombre de blocages (gel d'une application iOS). Ne comptabilise que les blocages de plus de 250 ms. **Mobile uniquement.** | Par défaut, source d'erreur |
| `rum.measure.error.hang.duration` | Durée des blocages (gel d'une application iOS). Ne comptabilise que les blocages de plus de 250 ms. **Mobile uniquement.** | Par défaut, source d'erreur |

### Métriques de lancement d'application {#application-launch-metrics}

Ces métriques sont disponibles pour les applications mobiles.

| Métrique | Description | Dimensions |
|--------|-------------|------------|
| `rum.measure.app.startup_to_initial_display` | Temps jusqu'au premier affichage lors du lancement de l'application. | App launch, Percentiles breakdown |
| `rum.measure.app.startup_to_full_display` | Temps jusqu'à l'affichage complet lors du lancement de l'application. Nécessite que votre application signale lorsqu'elle est entièrement affichée. Voir [Suivi des démarrages d'application][8]. | App launch, Percentiles breakdown, View Name |
| `rum.measure.app.startup_time` | Temps de démarrage de l'application. **Obsolète** : les SDK Android et iOS 3.5.0 et versions ultérieures ne collectent pas l'action `application_start`, cette métrique ne reçoit donc que des données provenant d'applications utilisant des versions antérieures du SDK. Utilisez `rum.measure.app.startup_to_initial_display` et `rum.measure.app.startup_to_full_display` à la place. | Default, Percentiles breakdown |

### Métriques d'opération et de parcours {#operation-and-journey-metrics}

Ces métriques sont disponibles pour les applications de navigateur et mobiles.

| Métrique | Description | Dimensions |
|--------|-------------|------------|
| `rum.measure.operation` | Nombre d'opérations. Nécessite que les opérations soient instrumentées. Voir [Suivre les opérations critiques][7]. | Operations |
| `rum.measure.operation.duration` | Durée des opérations. Nécessite que les opérations soient instrumentées. Voir [Suivre les opérations critiques][7]. | Operations, Percentiles breakdown |
| `rum.measure.journey` | Nombre de parcours. Nécessite [Journey Monitoring][6]. | Journeys |
| `rum.measure.journey.duration` | Durée des parcours. Nécessite [Journey Monitoring][6]. | Journeys, Percentiles breakdown |

### Métriques Lighthouse {#lighthouse-metrics}

Ces métriques sont disponibles pour les applications de navigateur. Elles proviennent d'audits de tests Synthetic effectués dans le navigateur plutôt que de sessions d'utilisateurs réels. Voir [Audits Lighthouse][5].

| Métrique | Description | Dimensions |
|--------|-------------|------------|
| `rum.measure.lighthouse.performance` | Score de la catégorie Performance Lighthouse (0 à 100). | Default, Percentiles breakdown, View Name |
| `rum.measure.lighthouse.accessibility` | Score de la catégorie Accessibility de Lighthouse (0 à 100). | Default, Percentiles breakdown, View Name |
| `rum.measure.lighthouse.best_practices` | Score de la catégorie Best Practices de Lighthouse (0 à 100). | Default, Percentiles breakdown, View Name |
| `rum.measure.lighthouse.seo` | Score de la catégorie SEO Lighthouse (0 à 100). | Default, Percentiles breakdown, View Name |
| `rum.measure.lighthouse.agentic` | Score de la catégorie Agentic Lighthouse (0 à 100). | Default, Percentiles breakdown, View Name |
| `rum.measure.lighthouse.largest_contentful_paint` | Largest Contentful Paint mesuré par l'audit Lighthouse : temps jusqu'au rendu du plus grand objet DOM dans la fenêtre d'affichage. | Default, Percentiles breakdown, View Name |
| `rum.measure.lighthouse.first_contentful_paint` | First Contentful Paint mesuré par l'audit Lighthouse : temps jusqu'à ce que le navigateur affiche le premier texte, la première image (y compris les images d'arrière-plan), le premier canevas non blanc ou le premier SVG. | Default, Percentiles breakdown, View Name |
| `rum.measure.lighthouse.total_blocking_time` | Total Blocking Time mesuré par l'audit Lighthouse : temps total entre le First Contentful Paint et le Time to Interactive pendant lequel le thread principal a été bloqué suffisamment longtemps pour empêcher la réactivité aux entrées. | Default, Percentiles breakdown, View Name |

## Quand les métriques sont calculées {#when-metrics-are-computed}

Les métriques sont capturées à différents points du cycle de vie d'une session ou d'une vue :

- {{< ui >}}On detection{{< /ui >}} : `rum.measure.session` et `rum.measure.view` sont capturées lorsqu'une session ou une vue est détectée pour la première fois.
- {{< ui >}}On inactivity{{< /ui >}} : Les métriques telles que `rum.measure.session.inactive`, `rum.measure.session.crash_free`, `rum.measure.view.inactive` et `rum.measure.view.crash_free` sont capturées lorsqu'une session ou une vue devient inactive (c'est-à-dire lorsque la session ou la vue se termine).

Comme une session ou une vue qui commence dans une fenêtre temporelle peut se terminer dans une autre, comparer les métriques capturées lors de la détection à celles capturées lorsqu'une session ou une vue devient inactive sur de courtes fenêtres temporelles peut produire des résultats inattendus, notamment des ratios supérieurs à 100 %.

Par exemple, si de nombreuses sessions de la veille sont toujours actives et se terminent au cours de la journée en cours, le nombre de sessions inactives comptabilisées aujourd'hui peut dépasser le nombre de sessions ayant débuté aujourd'hui. Cela signifie qu'un ratio tel que le taux de sessions sans plantage (`rum.measure.session.crash_free` / `rum.measure.session`) peut légitimement renvoyer une valeur supérieure à 100 % ; il s'agit d'un comportement attendu.

**Recommandation** : lorsque vous calculez des ratios combinant des métriques calculées lors de la détection et lors du passage à l'inactivité, utilisez une fenêtre temporelle suffisamment large pour couvrir le début et la fin de la plupart des sessions (par exemple, une semaine ou plus).

## Étape suivante {#next-step}

Si vous avez besoin de métriques de performance au-delà de celles listées ci-dessus, [créez des métriques personnalisées][2] à partir de vos événements RUM. Les métriques prêtes à l'emploi et personnalisées sont calculées sur la base de 100 % du trafic ingéré.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/performance-monitoring
[2]: /fr/real_user_monitoring/measure_health_with_metrics/create_custom_metrics/
[3]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/
[5]: /fr/real_user_monitoring/application_monitoring/browser/optimizing_performance/#lighthouse-audits
[6]: /fr/journey_monitoring/
[7]: /fr/real_user_monitoring/track_critical_operations/
[8]: /fr/real_user_monitoring/setup/enable_rum/track_application_startups/