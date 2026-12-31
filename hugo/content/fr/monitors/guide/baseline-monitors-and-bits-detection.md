---
description: Découvrez les différences entre les Baseline Monitors et Bits Detection,
  et comment les utiliser ensemble.
further_reading:
- link: /monitors/baseline_monitors/
  tag: Documentation
  text: Baseline Monitors
- link: /bits_ai/bits_detection/
  tag: Documentation
  text: Bits Detection
title: Comparer Baseline Monitors et Bits Detection
---
## Présentation {#overview}

[Baseline Monitors][1] et [Bits Detection][2] créent tous deux des moniteurs pour vous automatiquement :

- **Baseline Monitors** : Datadog applique les mêmes règles déterministes à chaque service APM du périmètre, afin que chaque service bénéficie d'un minimum de couverture cohérent.
- **Bits Detection** : Bits utilise le raisonnement par IA pour décider quoi surveiller. Il identifie les endpoints critiques, définit une logique de détection à partir du comportement en production et maintient cette couverture à jour à mesure que vos services évoluent. Il surveille également des ressources au-delà de l'APM, telles que les hôtes et les fonctions serverless.

Vous pouvez utiliser les deux fonctionnalités en même temps. Avec les deux, chaque service du périmètre bénéficie d'une couverture de base, et Bits Detection ajoute une couverture pour les endpoints qu'elle identifie comme critiques.

## Comparaison des fonctionnalités {#feature-comparison}

| | Baseline Monitors | Bits Detection |
|---|---|---|
| Types de ressources | Services APM | Services APM, hôtes et fonctions serverless |
| Ce qu'il surveille | Chaque point d'entrée de chaque service du périmètre | Les endpoints que Bits identifie comme critiques pour vos utilisateurs et votre activité |
| Moniteurs par endpoint | Taux d'erreur, latence et faible trafic | Taux d'erreur, latence et faible trafic, ainsi que des moniteurs d'anomalies au niveau du service et Watchdog |
| Comment l'activer | [Monitor Settings][3] | Un périmètre Autonomous Ops |
| Notifications | Créées en tant que brouillons par défaut. Un moniteur envoie des notifications une fois que vous l'avez publié. | Créés en tant que moniteurs publiés. Les Alerts peuvent lancer automatiquement des investigations Bits. |
| Vos modifications | Datadog conserve vos modifications. | Datadog remplace vos modifications par sa propre configuration. |
| Moniteurs supprimés | Vous ne pouvez pas les supprimer. Réduisez le périmètre pour que Datadog les supprime. | Recréé lors de la prochaine mise à jour, si l'endpoint est toujours critique. |
| Coût | Inclus sans frais supplémentaires. | Consomme des [AI Credits][4]. |

**Remarque** : chaque fonctionnalité crée ses propres moniteurs. Un endpoint couvert par les deux fonctionnalités peut avoir deux ensembles de moniteurs.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/monitors/baseline_monitors/
[2]: /fr/bits_ai/bits_detection/
[3]: /fr/monitors/baseline_monitors/#enable-baseline-monitors
[4]: /fr/account_management/billing/ai_credits/