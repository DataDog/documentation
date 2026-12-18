---
description: Apprenez la terminologie essentielle du RUM, notamment les sessions,
  les vues, les actions, les ressources, les erreurs et d'autres concepts clés pour
  la surveillance des applications frontend.
further_reading:
- link: /real_user_monitoring/setup/
  tag: Documentation
  text: Configurer le RUM pour votre application
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentation
  text: Explorer vos données RUM
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: Documentation
  text: Contrôler les sessions conservées par Datadog
- link: /real_user_monitoring/enrich_rum_data/
  tag: Documentation
  text: Enrichir les données RUM avec du contexte supplémentaire
- link: /glossary/
  tag: Documentation
  text: Glossaire Datadog
title: Termes et concepts RUM
---
## Présentation {#overview}

Le Real User Monitoring (RUM) offre une visibilité sur l'activité et l'expérience en temps réel des utilisateurs de vos applications web et mobiles. Cette page décrit les termes et concepts essentiels utilisés dans le produit RUM.

Pour des définitions et descriptions supplémentaires des termes généraux de Datadog, consultez le [glossaire principal][1].

| Concept                                | Description                                                                                                                        |
|-----------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| [Application RUM](#rum-application)     | L'application ou l'environnement sous lequel un ensemble de données RUM est regroupé, identifié par un ID d'application et un jeton client.                |
| [Session](#session)                     | L'activité d'un utilisateur unique sur votre application, composée des vues, actions, ressources, erreurs et autres événements qu'il génère.     |
| [Vue](#view)                           | Une page web, un écran mobile ou une vue hybride qu'un utilisateur visite au cours d'une session.                                                            |
| [Action](#action)                       | Une interaction utilisateur distincte, telle qu'un clic, un appui ou une action personnalisée définie dans votre code.                                            |
| [Ressource](#resource)                   | Une requête réseau effectuée par votre application, telle qu'une requête XHR ou fetch, ou le chargement d'un fichier statique.                                                    |
| [Erreur](#error)                         | Une erreur frontend, une exception non gérée ou un plantage capturé au cours d'une session.                                                           |
| [Tâche longue](#long-task)                 | Une tâche qui bloque le thread principal au-delà d'un seuil, affectant la réactivité de votre application.                     |
| [Vitals](#vitals)                       | Scores de performance, tels que les Core Web Vitals ou les Mobile Vitals, indiqués comme attributs des événements de vue. Également le nom d'un événement de minuteur personnalisé hérité. |
| [Opération](#operation)                 | Une étape technique critique dans votre application, telle qu'une connexion ou un paiement lors de la validation d'une commande, suivie du début jusqu'à sa réussite ou son échec.     |
| [Signaux de frustration](#frustration-signals) | Un comportement utilisateur, tel qu'un clic de rage ou un clic d'erreur, qui indique une mauvaise expérience.                                           |
| [Session Replay](#session-replay)       | Un enregistrement visuel et rejouable de la session d'un utilisateur dans votre application web ou mobile.                                                |
| [Échantillonnage](#sampling)                   | Taux d'échantillonnage côté client qui contrôlent le volume de données que le SDK envoie à Datadog.                                                   |
| [Filtres de rétention et quotas](#retention-filters-and-quotas) | Contrôles côté serveur qui déterminent quelles sessions ingérées Datadog conserve et combien sont conservées par jour.  |
| [Contexte](#context)                     | Attributs personnalisés ou globaux attachés aux événements RUM pour ajouter des informations métier ou spécifiques à l'utilisateur.                                     |
| [Limitations techniques](#technical-limitations) | Limites qui s'appliquent aux sessions RUM, aux événements RUM et aux fichiers téléversés.                                                              |

## Application RUM {#rum-application}

Une application RUM représente une application web ou mobile unique, ou l'un de ses environnements, dans Datadog. Chaque application RUM possède son propre ID d'application et son propre jeton client, que vous utilisez pour [configurer le SDK][2] afin d'envoyer des données à Datadog. Toutes les sessions, vues, actions, ressources et erreurs sont regroupées sous l'application RUM qui les a collectées.

## Session {#session}

Une session regroupe l'activité d'un utilisateur unique sur votre application web ou mobile. Une session inclut tous les événements de navigation associés (vues), les actions utilisateur, les requêtes réseau (ressources), les plantages et erreurs, ainsi que d'autres événements et signaux qui produisent collectivement une représentation fidèle de l'expérience utilisateur.

Une session peut durer jusqu'à 4 heures et expire après 15 minutes d'inactivité. Si l'utilisateur interagit avec l'application après l'une ou l'autre de ces limites, une nouvelle session démarre automatiquement. Pour les autres limites qui s'appliquent aux sessions, consultez la section [Limitations techniques](#technical-limitations).

## Vue {#view}

Une vue représente une page web, un écran mobile ou une vue web hybride qu'un utilisateur visite. Les vues suivent des métriques telles que le temps de chargement, les Core Web Vitals ou Mobile Vitals, ainsi que les actions, ressources et erreurs qui se produisent pendant que la vue est active. Pour plus d'informations, consultez la section [Vitals](#vitals).

Pour en savoir plus, consultez [Track Navigation][4].

## Action {#action}

Une action est une interaction utilisateur distincte avec votre application, telle qu'un clic, un appui ou une action personnalisée instrumentée dans votre code. Datadog suit automatiquement les actions courantes et vous permet d'ajouter des [actions personnalisées][5] pour suivre les comportements spécifiques à votre application.

## Ressource {#resource}

Une ressource est une requête réseau effectuée par votre application, telle qu'une requête XHR, un appel fetch ou le chargement d'une image, d'un script ou d'une feuille de style. Les ressources incluent des informations de durée qui vous aident à identifier les appels réseau lents et peuvent être [reliées à des traces du backend][6] pour une visibilité sur l'ensemble de la pile.

## Erreur {#error}

Une erreur est une erreur JavaScript frontend, un rejet de promesse non géré, un crash mobile ou toute autre exception capturée au cours d'une session. Datadog regroupe les erreurs associées avec [Error Tracking][7] pour vous aider à identifier et à résoudre les problèmes plus rapidement.

## Tâche longue {#long-task}

Une tâche longue est une tâche qui bloque le thread principal au-delà d'un seuil (50 ms sur navigateur, configurable sur mobile), empêchant l'application de répondre aux entrées utilisateur. Les tâches longues sont une cause fréquente de mauvais scores Vitals de latence de l'interface utilisateur. Pour plus d'informations, consultez la section [Vitals](#vitals).

## Vitals {#vitals}

Les Vitals sont des scores de performance standardisés qui mesurent la qualité de l'expérience utilisateur. Pour les applications web, cela inclut les [Core Web Vitals][8] tels que le Largest Contentful Paint et le Cumulative Layout Shift. Pour les applications mobiles, cela inclut les [Mobile Vitals][9] tels que hitch rate et hang rate. RUM rapporte ces scores en tant qu'attributs sur les événements de vue, et non en tant qu'événements distincts.

RUM dispose également d'un type d'événement **vital** hérité, qui enregistre des minuteurs personnalisés que vous démarrez et arrêtez dans votre code. Pour mesurer la durée et le résultat d'une étape technique dans votre application, utilisez plutôt des opérations. Pour plus d'informations, consultez la section [Opération](#operation).

## Opération {#operation}

Une opération représente une étape technique critique de votre application dont les utilisateurs attendent une exécution fiable, comme la connexion, l'ajout d'un moyen de paiement ou la soumission d'une recherche. Vous instrumentez le démarrage ainsi que le succès ou l'échec de chaque opération dans votre code. Les opérations sont liées à une session RUM, mais peuvent représenter des étapes qui s'étendent sur plusieurs vues, et Datadog calcule des métriques de disponibilité et de latence pour celles-ci.

Pour en savoir plus, consultez [Suivre les opérations critiques][3].

## Signaux de frustration {#frustration-signals}

Les signaux de frustration sont des comportements utilisateur qui indiquent une expérience médiocre, tels que les clics de rage (clics répétés sur la même zone), les clics d'erreur et les clics sans effet. Les signaux de frustration vous aident à identifier les parties de votre application où les utilisateurs rencontrent des difficultés.

## Session Replay {#session-replay}

Session Replay vous permet de capturer et de rejouer visuellement l'expérience utilisateur dans votre application web ou mobile. Combiné aux données de performance RUM, Session Replay est utile pour l'identification, la reproduction et la résolution des erreurs.

Pour en savoir plus, consultez [Session Replay][10].

## Échantillonnage {#sampling}

RUM propose deux moyens complémentaires de contrôler le volume de données :

- **Les taux d'échantillonnage côté client fondés sur une décision prise en début de session** sont configurés dans le SDK et déterminent, au démarrage d'une session, la quantité de données envoyées à Datadog. Des taux d'échantillonnage distincts s'appliquent à différentes dimensions, telles que les sessions, les enregistrements Session Replay, les traces backend et les profils. Pour en savoir plus, consultez [Gérer les sessions][14].
- **Les contrôles côté serveur fondés sur le suivi** s'appliquent après l'ingestion des données par Datadog et vous permettent de conserver sélectivement les sessions les plus importantes. Consultez la section [Filtres de rétention et quotas](#retention-filters-and-quotas).

Datadog recommande d'envoyer 100 % des sessions et d'utiliser des filtres de rétention pour contrôler les sessions conservées. Les métriques calculées à partir des sessions ingérées restent précises, quel que soit le nombre de sessions conservées.

## Filtres de rétention et quotas {#retention-filters-and-quotas}

Les filtres de rétention et les quotas font partie de [RUM without Limits][11] et déterminent les sessions que Datadog conserve pour une investigation ultérieure. Les filtres de rétention utilisent des règles déterministes, basées sur les attributs et les tags des événements, pour conserver les sessions les plus importantes pour votre activité, tandis que les quotas de rétention plafonnent le nombre de sessions conservées par application et par jour.

Pour en savoir plus, consultez [Conserver et récupérer des sessions précieuses][11].

## Contexte {#context}

Le contexte correspond à des informations personnalisées ou globales associées aux événements RUM, telles qu'un ID utilisateur, un plan d'abonnement ou des [indicateurs de fonctionnalité][13]. L'ajout de contexte vous permet de segmenter et de filtrer vos données RUM par attributs pertinents pour votre activité.

Pour en savoir plus, consultez [Enrichir les données RUM][12].

## Limitations techniques {#technical-limitations}

| Propriété                                   | Limitation               |
| ------------------------------------------ | ------------------------ |
| Durée maximale d'une session              | 4 heures                  |
| Délai d'expiration d'une session                       | 15 minutes d'inactivité |
| Nombre maximal d'événements par session       | 10 millions               |
| Nombre maximal d'attributs par événement     | 2 048                    |
| Profondeur maximale des attributs par événement          | 20                       |
| Taille maximale d'un événement                         | 1 Mo                     |
| Taille maximale de la charge utile d'ingestion                | 5 Mo                     |
| Taille maximale des maps source et des fichiers de mappage   | 800 MB par fichier          |
| Taille maximale de téléversement des dSYM                   | 800 MB par archive zip, 2 GB par fichier non compressé |
| Délai d'expiration du téléversement des symboles de débogage                | 2 minutes                |
| Délai maximal lors de l'ingestion                 | 24 heures                 |

Datadog rejette les requêtes d'ingestion supérieures à 5 MB avec une erreur HTTP 413. Les événements qui dépassent les autres limites d'événements sont tronqués ou supprimés lors du traitement. Par exemple, les événements supérieurs à 1 MB sont tronqués. Le SDK applique les limites de session et démarre une nouvelle session lorsqu'une limite est atteinte.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/glossary/
[2]: /fr/real_user_monitoring/setup/
[3]: /fr/real_user_monitoring/track_critical_operations/
[4]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/
[5]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/
[6]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[7]: /fr/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[8]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[9]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/
[10]: /fr/session_replay/
[11]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/
[12]: /fr/real_user_monitoring/enrich_rum_data/
[13]: /fr/real_user_monitoring/enrich_rum_data/track_feature_flags/
[14]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/