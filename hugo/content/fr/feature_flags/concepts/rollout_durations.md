---
description: Configurez une durée d'attente commune ou des durées d'attente différentes
  entre les étapes de déploiement progressif.
further_reading:
- link: /feature_flags/use_cases/progressive_rollouts
  tag: Documentation
  text: Déploiements progressifs et canaries
- link: /feature_flags/concepts/scheduled_rollouts
  tag: Documentation
  text: Déploiements planifiés
- link: /feature_flags/concepts/traffic_splitting
  tag: Documentation
  text: Répartition et randomisation du trafic
title: Durées des étapes de déploiement
---
## Présentation {#overview}

Les durées des étapes de déploiement contrôlent la durée pendant laquelle un déploiement progressif reste à chaque pourcentage d'exposition avant de passer à l'étape suivante.

Vous pouvez appliquer la même durée à chaque étape ou configurer une durée différente pour chaque étape. Par exemple, maintenez un déploiement à 5 % d'exposition pendant 30 minutes, puis à 25 % pendant 4 heures, avant d'augmenter l'exposition à 100 %.

## Configurez les étapes de déploiement {#configure-rollout-steps}

1. Ouvrez l'indicateur de fonctionnalité et choisissez l'environnement à configurer.
2. Créez une règle de ciblage avec **Add Targeting Rule** ou ouvrez une règle existante.
3. Cliquez sur **Add Rollout Steps** pour choisir une configuration de déploiement. Pour un déploiement progressif existant, cliquez sur **Edit rollout steps**.
4. Ajustez les pourcentages d'exposition et ajoutez ou supprimez des étapes selon vos besoins.
5. Configurez les durées d'attente en utilisant l'une des options suivantes.

### Utiliser la même durée pour toutes les étapes {#use-the-same-duration-for-all-steps}

1. Sélectionnez **Use this duration for all steps** sous la première étape.
2. Saisissez une durée d'attente positive et sélectionnez **minutes**, **hours** ou **days**.
3. Cliquez sur **Save**.

{{< img src="feature_flags/concepts/rollout-step-durations-uniform.png" alt="Éditeur de déploiement avec la case à cocher de la durée commune sélectionnée, 1 jour entre les étapes et une durée totale de 2 jours." style="width:100%;" >}}

La durée de la première étape s'applique à chaque étape qui possède une étape suivante. La modification de cette durée met à jour toutes ces durées d'attente.

Pour un nouveau déploiement progressif, la durée d'attente par défaut est de 1 jour.

**Remarque** : Si vous sélectionnez **Use this duration for all steps** pour un déploiement dont les durées d'attente diffèrent, les autres durées d'attente sont remplacées par celle de la première étape.

### Définir des durées personnalisées entre les étapes {#set-custom-durations-between-steps}

1. Décochez **Use this duration for all steps**.
2. Saisissez une durée d'attente positive et choisissez une unité sous chaque étape, sauf pour l'étape finale.
3. Vérifiez **Total duration** et cliquez sur **Save**.

{{< img src="feature_flags/concepts/rollout-step-durations-custom.png" alt="Éditeur de déploiement avec des durées d'attente distinctes de 30 minutes et de 4 heures, et une durée totale de 4 heures et 30 minutes." style="width:100%;" >}}

Chaque durée d'attente peut avoir une valeur et une unité différentes. La modification d'une durée d'attente ne change pas les autres.

## Exemple : augmenter progressivement l'exposition {#example-gradually-increase-exposure}

Configurez un déploiement en trois étapes avec ces paramètres :

- **Étape 1 : 5 % d'exposition** : Attendez 30 minutes avant de passer à l'étape suivante.
- **Étape 2 : 25 % d'exposition** : Attendez 4 heures avant de passer à l'étape suivante.
- **Étape 3 : 100 % d'exposition** : Le déploiement atteint son pourcentage d'exposition final.

Après le démarrage, le déploiement reste à 5 % pendant 30 minutes, passe à 25 % pendant 4 heures, puis atteint 100 %. Sa durée totale configurée est de **4 heures et 30 minutes**.

## Examiner le planning de déploiement {#review-the-rollout-schedule}

Le graphique de déploiement affiche la durée d'attente configurée entre les étapes consécutives. **Total duration** additionne ces durées d'attente pour indiquer le temps nécessaire pour atteindre l'étape finale.

Si vous planifiez un démarrage futur, le temps précédant ce démarrage est distinct de la durée totale du déploiement.

L'enregistrement de la configuration ne démarre pas un déploiement lancé manuellement. Pour obtenir des instructions sur le démarrage, la mise en pause et l'arrêt d'un déploiement, consultez [Déploiements progressifs et canaris][1].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/use_cases/progressive_rollouts/#start-and-control-the-rollout