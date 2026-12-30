---
description: Surveillez et analysez les flux utilisateur critiques pour résoudre les
  problèmes d'expérience utilisateur et les problèmes techniques.
further_reading:
- link: https://www.datadoghq.com/blog/journey-monitoring/
  tag: Blog
  text: Surveillez les parcours critiques des utilisateurs avec Datadog Journey Monitoring
- link: https://www.datadoghq.com/blog/coordinate-product-launches-with-datadog/
  tag: Blog
  text: Coordonnez les lancements de produits avec Datadog
title: Journey Monitoring
---
## Qu'est-ce que Journey Monitoring {#what-is-journey-monitoring}

Journey Monitoring vous permet de suivre la santé des flux utilisateur critiques, tels que la connexion, le paiement ou le streaming multimédia, le tout depuis un seul endroit. Pour tout flux, vous pouvez répondre à :

- Les utilisateurs rencontrent-ils des difficultés ?
- Quelle est la rapidité et la fiabilité des performances ?
- Les problèmes proviennent-ils du frontend, du réseau ou du backend ?

Un *parcours* représente un flux utilisateur d'un début défini à une fin définie. Journey Monitoring combine les données de [Real User Monitoring (RUM)][1], [Synthetic Monitoring & Testing][2], [Product Analytics][3] et [Session Replay][4] dans une vue partagée pour les équipes d'ingénierie, de produit et d'exploitation.

{{< img src="journey_monitoring/journey-monitoring-map-3.png" alt="La carte Journey Monitoring affiche un catalogue de parcours sur la gauche avec des métriques de trafic et de conversion, et une carte de flux visuelle sur la droite affichant les chemins utilisateur entre les vues et les actions de l'application." style="width:100%;" >}}

## Prérequis {#prerequisites}

Journey Monitoring nécessite un essai actif ou un abonnement payant à au moins l'un des produits suivants :

- **[Product Analytics][3]** : fournit le volume de démarrages, le volume de conversion, le taux de conversion et le temps moyen de conversion.
- **[RUM without Limits&trade;][5]** : fournit des [erreurs frontend][17] et des données de performance issues de [Critical Operations][11].
- **[Synthetic Browser Tests][6] ou [Synthetic Mobile Tests][7]** : fournit des données de disponibilité provenant d'une [collection de tests Synthetic][12].

<div class="alert alert-info">Les applications pour lesquelles RUM est activé disposent par défaut de Product Analytics Preview. La fonctionnalité Preview conserve les événements Product Analytics pendant une période glissante de 30 jours. La désactivation de Product Analytics désactive également Product Analytics Preview. Pour toute question, contactez le support Datadog à l'adresse <a href="mailto:support@datadoghq.com">support@datadoghq.com</a>.</div>

## Comment les parcours sont structurés {#how-journeys-are-structured}

### RUM et Product Analytics {#rum-and-product-analytics}

Si RUM est activé et que vous bénéficiez d'un accès Preview, d'un essai ou d'un abonnement payant à Product Analytics, définissez le parcours à l'aide d'événements d'action ou de vue. Un parcours peut inclure des [variantes][8] qui représentent des séquences spécifiques d'événements intermédiaires entre son début et sa fin. Les variantes nécessitent un essai ou un abonnement payant à Product Analytics.

{{< img src="journey_monitoring/journey-monitoring-explainer-diagram-final.png" alt="Diagramme d'un parcours avec un événement de début, un événement de fin et trois variantes, surveillé par RUM et Product Analytics dans l'environnement réel et par des tests Synthetic dans l'environnement synthétique." style="width:100%;" >}}

### Synthetics uniquement {#synthetics-only}

Si RUM et Product Analytics ne sont pas activés, les collections de tests Synthetic apparaissent automatiquement en tant que parcours. Dans cette configuration, la collection de tests définit le parcours. Créez une autre collection de tests pour ajouter un parcours.

## Démarrez {#get-started}

Suivez [Configurer les parcours][13] pour définir un parcours basé sur des événements, ajouter des variantes, associer des Critical Operations et ajouter une [couverture des tests Synthetic][16]. Créez un parcours manuellement ou partez d'un [parcours suggéré][9].

## Indicateurs clés de performance {#key-performance-indicators}

Les parcours basés sur des événements présentent le [volume de démarrages, le volume de conversion, le taux de conversion et le temps de conversion][10]. Les parcours bénéficiant d'une couverture Synthetic présentent également le [taux de disponibilité][15]. L'accès au produit détermine la source de données, la période de rétention et le calcul de chaque KPI.

## API {#api}

Utilisez l'[API Journey Monitoring][14] pour interroger, créer, mettre à jour et supprimer des parcours.

## Quelle est la prochaine étape {#whats-next}

{{< whatsnext desc="Explorez Journey Monitoring:" >}}
   {{< nextlink href="/journey_monitoring/configuring_journeys/" >}}<strong>Configure Journeys</strong> : définissez un parcours et ajoutez une couverture technique.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/variants/" >}}<strong>Variants</strong> : Suivez et comparez les différents chemins empruntés par les utilisateurs au cours d'un parcours.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/overview/" >}}<strong>Journey Overview</strong> : examinez l'état d'un parcours et ses relations avec les parcours en amont et en aval.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/map/" >}}<strong>Map</strong>: Visualisez tous vos parcours ainsi que leurs métriques de trafic et de conversion.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/suggested_journeys/" >}}<strong>Suggested Journeys</strong> : Obtenez des suggestions de parcours générées automatiquement en fonction du comportement réel des utilisateurs dans votre application.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/status/" >}}<strong>Status</strong> : examinez l'état technique d'un parcours en fonction des objectifs de niveau de service (SLO) des Critical Operations et de la collection de tests Synthetic.{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/details_report/" >}}<strong>Details Report</strong> : Analysez le trafic, la conversion, les erreurs et la disponibilité d'un parcours dans un rapport unifié.{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /fr/real_user_monitoring/
[2]: /fr/synthetics/
[3]: /fr/product_analytics/
[4]: /fr/session_replay/
[5]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/
[6]: /fr/synthetics/browser_tests/
[7]: /fr/synthetics/mobile_app_testing/
[8]: /fr/journey_monitoring/variants/
[9]: /fr/journey_monitoring/suggested_journeys/
[10]: /fr/journey_monitoring/details_report/#traffic-and-conversion-trends
[11]: /fr/real_user_monitoring/track_critical_operations/
[12]: /fr/synthetics/test_suites/
[13]: /fr/journey_monitoring/configuring_journeys/
[14]: /fr/api/latest/dem/
[15]: /fr/journey_monitoring/details_report/#test-suite-and-journey-coverage
[16]: /fr/journey_monitoring/configuring_journeys/#step-3-add-synthetic-test-coverage
[17]: /fr/error_tracking/

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}