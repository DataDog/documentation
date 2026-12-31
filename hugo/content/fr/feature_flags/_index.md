---
description: Découvrez les indicateurs de fonctionnalité dans Datadog.
further_reading:
- link: https://www.datadoghq.com/blog/experiments
  tag: Blog
  text: Mesurez l'impact commercial de chaque changement de produit avec Datadog Experiments
- link: https://www.datadoghq.com/blog/guardrail-metrics
  tag: Blog
  text: Utilisez des métriques de garde-fou et cessez de microgérer vos déploiements.
- link: /getting_started/feature_flags/
  tag: Documentation
  text: Premiers pas avec les Feature Flags
- link: /feature_flags/use_cases/
  tag: Documentation
  text: Cas d'utilisation des Feature Flags
- link: /feature_flags/concepts/
  tag: Documentation
  text: Découvrir les concepts fondamentaux des Feature Flags
- link: /feature_flags/client/
  tag: Documentation
  text: Configurer des Feature Flags pour les applications côté client
- link: /feature_flags/server/
  tag: Documentation
  text: Configurer des Feature Flags pour les applications côté serveur
- link: /feature_flags/implementation_patterns/
  tag: Documentation
  text: Explorer les modèles d'implémentation des Feature Flags
- link: /feature_flags/guide/migrate_from_launchdarkly
  tag: Guide
  text: Migrer vos Feature Flags depuis LaunchDarkly
- link: /feature_flags/guide/migrate_from_statsig
  tag: Guide
  text: Migrez vos Feature Flags de Statsig.
- link: /feature_flags/guide/headless_cms
  tag: Guide
  text: Intégrer les Feature Flags avec un Headless CMS
title: Feature Flags
---
## Présentation {#overview}

Datadog Feature Flags est le produit de gestion des indicateurs de fonctionnalité de Datadog. Vous créez des indicateurs de fonctionnalité dans Datadog, transmettez leur configuration aux SDK Datadog Feature Flags et évaluez les variantes dans votre application via les API Datadog ou OpenFeature.

Datadog Feature Flags est basé sur le [standard OpenFeature](https://openfeature.dev/docs/reference/intro/), une spécification open-source et indépendante du fournisseur pour les API d'indicateurs de fonctionnalité. Si vous découvrez les concepts OpenFeature tels que les fournisseurs, le contexte d'évaluation et les hooks, consultez la [documentation sur les concepts OpenFeature](https://openfeature.dev/docs/category/concepts).

Les indicateurs de fonctionnalité vous permettent d'activer ou de désactiver des fonctionnalités, de réaliser des tests A/B/n, de déployer progressivement de nouvelles fonctionnalités et de personnaliser les expériences utilisateur sans nécessiter de déploiements de code importants. Avec les indicateurs de fonctionnalité, vous permettez à votre équipe d'effectuer des changements dynamiques, d'itérer rapidement et d'offrir des expériences utilisateur améliorées.

Si vos indicateurs de fonctionnalité sont gérés par LaunchDarkly, Split, ConfigCat ou un autre fournisseur et que vous souhaitez uniquement que Datadog enregistre les variantes évaluées dans RUM, consultez plutôt [RUM Feature Flag Tracking](/real_user_monitoring/enrich_rum_data/track_feature_flags/).

Utilisez un SDK côté client lorsque l'indicateur de fonctionnalité est évalué dans un navigateur, une application mobile ou un client de jeu. Utilisez un SDK côté serveur lorsque l'indicateur de fonctionnalité est évalué dans un service backend. Les versions de SDK serveur prises en charge reçoivent par défaut la configuration directement de Datadog, ou via Agent Remote Configuration lorsque cette option est explicitement sélectionnée. Consultez [Sources de configuration des SDK serveur][1].

### Aperçu des identifiants {#credentials-at-a-glance}

| Identifiant | Utilisé par | Destination | Sensible ? |
| --- | --- | --- | --- |
| Jeton client | SDK navigateur, mobile et jeu | Configuration de l'application client | Non — sûr à intégrer dans le code client public |
| ID d'application | SDK client basés sur le navigateur et RUM | Configuration de l'application client | Non — identifiant public |
| Clé d'API | SDK serveur et Datadog Agent | Configuration de l'application pour une distribution sans agent ; configuration de l'Agent pour Remote Configuration | Oui — à conserver uniquement côté serveur |

Ne placez pas de clés d'API dans les applications de navigateur, mobiles ou de jeu.

### Contexte d'évaluation et télémétrie {#evaluation-context-and-telemetry}

Les attributs du contexte d'évaluation sont des valeurs simples de type chaîne, nombre ou booléen que Datadog utilise pour les règles de ciblage et la répartition des déploiements. Définissez un `targetingKey` stable, tel qu'un ID utilisateur, un ID de session ou un ID d'appareil, afin que les déploiements par pourcentage restent cohérents.

La télémétrie de Feature Flags comprend les événements d'exposition, les métriques d'évaluation des indicateurs de fonctionnalité et, selon le SDK et la configuration, une corrélation facultative avec RUM.

## Automatiser les événements d'indicateurs de fonctionnalité {#automate-feature-flag-events}

Utilisez les [automatisations Feature Flags][2] pour exécuter des flux de travail lorsque des indicateurs de fonctionnalité sont créés, activés, désactivés ou archivés, et lorsque les déploiements progressifs, les approbations ou les règles de ciblage changent. Par exemple, envoyez une notification lorsqu'un déploiement progressif est mis en pause ou qu'un indicateur de fonctionnalité est désactivé.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/concepts/configuration_sources/
[2]: /fr/feature_flags/concepts/workflow_automation/