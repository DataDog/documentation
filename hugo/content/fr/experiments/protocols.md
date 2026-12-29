---
description: Utilisez des protocoles pour définir des valeurs par défaut réutilisables
  pour les expériences, afin que chaque équipe exécute ses expériences avec les mêmes
  métriques, paramètres de randomisation et plan d'analyse statistique.
further_reading:
- link: /experiments/plan_and_launch_experiments
  tag: Documentation
  text: Planifier et lancer des expériences
- link: /experiments/defining_metrics
  tag: Documentation
  text: Créez des métriques d'expérimentation
- link: /experiments/statistics/analysis_methods
  tag: Documentation
  text: Méthodes d'analyse
- link: https://www.datadoghq.com/blog/best-practices-for-scaling-ab-testing-with-experiment-protocols/
  tag: Blog
  text: Bonnes pratiques pour déployer les tests A/B à grande échelle à l'aide de
    protocoles d'expérience
title: Standardiser les expériences avec des protocoles
---
## Présentation {#overview}

Un protocole est un modèle réutilisable pour la configuration d'une expérience. Il stocke les métriques, les paramètres de randomisation, la durée et le plan d'analyse statistique que votre équipe applique à un type d'expérience.

La plupart des équipes exécutent les mêmes types d'expériences de manière répétée. Une équipe produit mesure le même ensemble de métriques pour chaque déploiement de fonctionnalité. Une équipe de recherche teste les changements de classement avec la même méthode statistique à chaque fois. Les protocoles consignent ces choix une seule fois. Les expérimentateurs sélectionnent ensuite un protocole au lieu de reconfigurer chaque paramètre.

Utilisez les protocoles pour :

- Réduire le nombre de décisions qu'un expérimentateur doit prendre lors de la création d'une expérience.
- Appliquer les mêmes métriques et la même méthode statistique à un groupe d'expériences.
- Fournir aux équipes un ensemble de plans d'expérience approuvés parmi lesquels choisir.

## Prérequis {#prerequisites}

Avant de commencer, assurez-vous de disposer des éléments suivants :

- Accès aux [autorisations][11] appropriées. L'autorisation `product_analytics_experiments_read` accorde un accès en lecture. L'autorisation `product_analytics_experiments_write` accorde l'accès pour créer, modifier, publier, archiver et supprimer des protocoles.
- Un [type de sujet][3] pour définir le niveau auquel Datadog randomise les expériences.
- (Facultatif) Une ou plusieurs [métriques d'expérience][2] pour définir les métriques de décision pour chaque expérience.

## Créer un protocole {#create-a-protocol}

Pour créer un protocole :

1. Accédez à [{{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Protocols{{< /ui >}}][1] dans Datadog Product Analytics.
1. Cliquez sur {{< ui >}}Create Protocol{{< /ui >}} pour ouvrir la boîte de dialogue.
1. Saisissez un {{< ui >}}Protocol name{{< /ui >}}. Le nom doit être unique au sein de votre organisation.
1. (Facultatif) Saisissez une {{< ui >}}Description{{< /ui >}} qui explique quand utiliser le protocole.
1. Cliquez sur {{< ui >}}Create Protocol{{< /ui >}}.

Datadog crée le protocole sous forme de brouillon et ouvre sa page de configuration. Passez à [Configurer le protocole][10].

{{< img src="/product_analytics/experiment/protocols/exp_protocols_list.png" alt="La page Protocols affichant un bouton Create Protocol, un champ de filtre, un filtre Status défini sur Draft et Published, et un tableau listant les protocoles publiés et ceux à l'état de brouillon, avec des colonnes pour le nom du protocole, le statut, le type de sujet, la métrique principale, le nombre d'expériences et l'heure de la dernière mise à jour. Les lignes incluent des protocoles publiés tels que Pricing and promotions test et Backend migration guardrail, ainsi qu'un protocole à l'état de brouillon nommé Search Engine Optimization." style="width:90%;" >}}

## Configurer le protocole {#configure-the-protocol}

La page de configuration présente six étapes numérotées. Datadog enregistre vos modifications dans le protocole en brouillon au fur et à mesure de votre travail ; aucune action d'enregistrement distincte n'est donc nécessaire.

Le pied de page suit votre progression. Il affiche {{< ui >}}Required steps complete{{< /ui >}} lorsque le protocole est prêt à être publié. Jusque-là, il indique les étapes qui nécessitent encore des informations, telles que {{< ui >}}Complete steps 1 and 2{{< /ui >}}.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_setup.png" alt="La page de configuration d'un protocole à l'état de brouillon nommé Cart Optimization, montrant l'étape 1 Protocol details avec un nom, une description et un propriétaire, et l'étape 2 Decision metric defaults avec une métrique principale et deux métriques secondaires. Le pied de page indique Required steps complete à côté d'un bouton Publish." style="width:90%;" >}}

### Étape 1 : détails du protocole {#step-1-protocol-details}

Définissez l'identité du protocole.

1. Examinez ou modifiez le {{< ui >}}Protocol name{{< /ui >}}. Ce champ est obligatoire.
1. (Facultatif) Modifiez le {{< ui >}}Description{{< /ui >}}.

Le champ {{< ui >}}Owner{{< /ui >}} affiche l'utilisateur qui a créé le protocole. Ce champ est en lecture seule.

### Étape 2 : valeurs par défaut des métriques de décision {#step-2-decision-metric-defaults}

Définissez les métriques qui mesurent le résultat des expériences créées à partir de ce protocole.

1. Utilisez la liste déroulante {{< ui >}}Calculate metrics by{{< /ui >}} pour examiner ou modifier le type de sujet. Datadog définit ce champ sur le type de sujet par défaut de votre organisation lorsqu'il crée le protocole. Ce champ ne peut pas être vide.
1. (Facultatif) Sous {{< ui >}}Primary metric{{< /ui >}}, cliquez sur {{< ui >}}Select a primary metric{{< /ui >}} et choisissez la métrique qui mesure le résultat principal. Datadog utilise cette métrique pour déterminer si une expérience réussit.
1. (Facultatif) Sous {{< ui >}}Secondary metrics{{< /ui >}}, cliquez sur {{< ui >}}Add secondary metrics{{< /ui >}} pour ajouter des métriques de garde-fou. Les métriques de garde-fou permettent de détecter les effets néfastes imprévus sur d'autres domaines, tels que les performances, l'engagement ou les revenus.

Le type de sujet est le seul champ obligatoire à cette étape. Vous pouvez publier un protocole qui ne possède pas de métrique principale, et les expérimentateurs choisissent alors les métriques de décision pour chaque expérience. Définissez une métrique principale lorsque vous souhaitez que chaque expérience créée à partir du protocole mesure le même résultat.

Une métrique peut être soit la métrique principale, soit une métrique secondaire, mais pas les deux.

Si vous modifiez le type de sujet après avoir sélectionné des métriques, Datadog ouvre la boîte de dialogue {{< ui >}}Change subject type?{{< /ui >}}. La boîte de dialogue répertorie les métriques qui ne sont pas compatibles avec le nouveau type de sujet. Datadog supprime ces métriques du protocole lorsque vous confirmez.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_decision_metrics.png" alt="L'étape Decision metric defaults d'un protocole, avec une liste déroulante Calculate metrics by définie sur User, une métrique principale Add to Cart Conversion et deux métriques secondaires Checkout Conversion et Revenue." style="width:80%;" >}}

### Étape 3 : Métriques supplémentaires à ajouter à chaque expérience {#step-3-additional-metrics-to-add-to-every-experiment}

Ajoutez des métriques que Datadog associe à chaque expérience en plus des métriques de décision.

1. (Facultatif) Activez {{< ui >}}Set maximum number of metrics on the experiment to:{{< /ui >}} et saisissez un nombre entier positif. Datadog empêche les expérimentateurs de dépasser cette limite sur les expériences créées à partir du protocole.
1. (Facultatif) Ajoutez un groupe de métriques :
   1. Cliquez sur {{< ui >}}Add metric group{{< /ui >}} pour ouvrir le sélecteur de métriques, puis sélectionnez les métriques à inclure. Datadog crée le groupe après que vous avez sélectionné les métriques.
   1. Saisissez un nom pour le groupe dans le champ qui apparaît.
   1. Pour ajouter d'autres métriques à un groupe existant, cliquez sur {{< ui >}}Add Metrics{{< /ui >}} dans ce groupe.
1. (Facultatif) Répétez l'opération pour créer d'autres groupes.

Les groupes de métriques organisent les métriques associées sur la page des résultats de l'expérience.

### Étape 4 : Paramètres par défaut de randomisation {#step-4-randomization-defaults}

Définissez la manière dont Datadog répartit le trafic pour les expériences créées à partir de ce protocole. Les paramètres {{< ui >}}Environment{{< /ui >}} et {{< ui >}}Targeting rules{{< /ui >}} s'appliquent uniquement aux Feature Flags de Datadog.

1. (Facultatif) Sélectionnez un {{< ui >}}Environment{{< /ui >}} dans la liste déroulante. Vous devez sélectionner un environnement avant de pouvoir configurer les règles de ciblage ou l'exposition au trafic.
1. (Facultatif) Sous {{< ui >}}Targeting rules{{< /ui >}}, ajoutez des filtres pour limiter l'audience de l'expérience par des attributs personnalisés, tels que le rôle utilisateur ou le niveau d'abonnement.
1. Sous {{< ui >}}Traffic exposure{{< /ui >}}, définissez le pourcentage d'utilisateurs correspondants à inclure dans l'expérience. Vous pouvez également définir des étapes de déploiement pour augmenter progressivement le trafic au fil du temps.
1. (Facultatif) Activez {{< ui >}}Require splitting traffic equally between variants{{< /ui >}}. Cela indique que les expériences créées à partir du protocole doivent utiliser une répartition égale entre les variantes.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_randomization.png" alt="L'étape Randomization defaults d'un protocole, avec une liste déroulante Environment définie sur Production, une section Targeting rules proposant Add Filter et Add Saved Filter, un paramètre Traffic exposure défini sur 100% of targeted traffic avec une option Add Rollout Steps, et un bouton permettant d'imposer une répartition égale du trafic entre les variantes." style="width:80%;" >}}

### Étape 5 : durée par défaut {#step-5-duration-default}

Définissez la durée d'exécution des expériences créées à partir de ce protocole.

1. (Facultatif) Cliquez sur {{< ui >}}Add a duration{{< /ui >}}, puis saisissez un nombre et sélectionnez une unité. Cette valeur devient la durée cible de l'expérience. Pour définir une durée minimale d'expérience, vous devez d'abord définir cette durée par défaut.
1. Sous {{< ui >}}Enforcements{{< /ui >}}, définissez les attentes concernant la durée de l'expérience :
   - Activez {{< ui >}}Enforce a minimum experiment duration of{{< /ui >}}, puis saisissez un nombre et sélectionnez {{< ui >}}days{{< /ui >}} ou {{< ui >}}weeks{{< /ui >}}. Définissez d'abord une durée par défaut, car la durée minimale ne peut pas la dépasser.
   - Activez {{< ui >}}Require a duration to start the experiment{{< /ui >}} pour enregistrer que les expériences créées à partir du protocole nécessitent une durée.

Datadog verrouille {{< ui >}}Require a duration to start the experiment{{< /ui >}} en position activée lorsque vous définissez une durée minimale ou lorsque la méthode d'intervalle de confiance nécessite une durée.

### Étape 6 : Paramètres par défaut supplémentaires {#step-6-additional-setting-defaults}

Définissez les notifications, le plan d'analyse statistique et les propriétés disponibles pour l'analyse dimensionnelle.

Datadog pré-remplit le plan d'analyse statistique à partir des paramètres d'analyse d'expérience par défaut de votre organisation.

#### Notifications {#notifications}

Sous {{< ui >}}Notifications{{< /ui >}}, utilisez le menu déroulant {{< ui >}}Recipients{{< /ui >}} pour sélectionner qui reçoit les notifications. Après avoir ajouté un destinataire, la liste {{< ui >}}Notify when{{< /ui >}} apparaît avec tous les déclencheurs sélectionnés. Désélectionnez les déclencheurs que vous ne souhaitez pas, ou cliquez sur {{< ui >}}Select all{{< /ui >}} pour les restaurer.

Les déclencheurs disponibles sont :

| Déclencheur | Description |
| --- | --- |
| {{< ui >}}Experiment started{{< /ui >}} | Une expérience démarre. |
| {{< ui >}}Experiment issue detected{{< /ui >}} | Datadog détecte un problème avec une expérience. |
| {{< ui >}}Warehouse data pipeline issue detected{{< /ui >}} | Datadog détecte un problème dans le pipeline de données de l'entrepôt. |
| {{< ui >}}Experiment results are statistically significant{{< /ui >}} | Une métrique atteint la significativité statistique. |
| {{< ui >}}Experiment reached target duration{{< /ui >}} | Une expérience s'exécute pendant sa durée cible. |
| {{< ui >}}Experiment winner rolled out{{< /ui >}} | Une équipe déploie la variante gagnante. |
| {{< ui >}}Sample size calculator run completed{{< /ui >}} | Un calcul de taille d'échantillon se termine. |

Datadog copie ces paramètres de notification dans chaque expérience créée à partir du protocole, et les expérimentateurs peuvent ensuite ajuster les destinataires.

Pour supprimer les notifications du protocole, supprimez tous les destinataires ou désélectionnez tous les déclencheurs.

#### Plan d'analyse statistique {#statistical-analysis-plan}

Pour obtenir des conseils sur le choix d'une méthode, consultez [Méthodes d'analyse][4].

1. Sélectionnez une méthode dans le menu déroulant {{< ui >}}Confidence interval method{{< /ui >}} : {{< ui >}}Sequential{{< /ui >}}, {{< ui >}}Fixed Sample{{< /ui >}}, {{< ui >}}Sequential Hybrid{{< /ui >}} ou {{< ui >}}Bayesian{{< /ui >}}.
1. Sélectionnez un pourcentage dans le menu déroulant {{< ui >}}Confidence level{{< /ui >}}.
1. Activez ou désactivez {{< ui >}}Enable CUPED calculation{{< /ui >}}. [CUPED][5] utilise les données recueillies avant l'expérience pour chaque sujet afin de réduire la variance de la métrique.
1. Pour contrôler le taux d'erreur par famille, activez {{< ui >}}Enable multiple testing correction{{< /ui >}}. Pour plus de détails, consultez [Correction des tests multiples][6].
   - Ce paramètre n'est pas disponible lorsque vous sélectionnez la méthode {{< ui >}}Bayesian{{< /ui >}}.

#### Propriétés d'analyse dimensionnelle {#dimensional-analysis-properties}

Sous {{< ui >}}Properties to compute for dimensional analysis{{< /ui >}}, sélectionnez les propriétés que les expérimentateurs utilisent pour filtrer et comparer les résultats. Pour ajouter une propriété qui ne figure pas dans la liste, saisissez son nom et cliquez sur l'option permettant de l'ajouter en tant que propriété personnalisée. Pour plus d'informations, consultez [Ventiler les métriques par propriété][7].

{{< img src="/product_analytics/experiment/protocols/exp_protocols_additional_settings.png" alt="La durée et les paramètres par défaut supplémentaires d'un protocole, affichant une durée d'expérience minimale de 12 jours et un plan d'analyse statistique avec une méthode d'intervalle de confiance séquentiel, un niveau de confiance de 95 %, le calcul CUPED activé et la correction des tests multiples désactivée." style="width:80%;" >}}

## Publier un protocole {#publish-a-protocol}

Les expérimentateurs peuvent uniquement sélectionner des protocoles publiés. Pour publier un protocole :

1. Effectuez les étapes requises. Le pied de page affiche {{< ui >}}Required steps complete{{< /ui >}}.
1. Cliquez sur {{< ui >}}Publish{{< /ui >}}.

Datadog vérifie que les métriques, le type de sujet, l'environnement et les autres références du protocole existent toujours. Si une référence est manquante, la publication échoue et Datadog signale le problème.

Après la publication, le protocole s'ouvre dans une vue en lecture seule avec un onglet {{< ui >}}Overview{{< /ui >}} et un onglet {{< ui >}}Experiments{{< /ui >}}. L'onglet {{< ui >}}Experiments{{< /ui >}} répertorie les expériences qui utilisent le protocole.

## Créer une expérience à partir d'un protocole {#create-an-experiment-from-a-protocol}

Pour appliquer un protocole à une nouvelle expérience :

1. Accédez à [{{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Experiment List{{< /ui >}}][8] et cliquez sur {{< ui >}}Create Experiment{{< /ui >}}.
1. Saisissez un {{< ui >}}Experiment name{{< /ui >}}.
1. Sous {{< ui >}}Protocol{{< /ui >}}, sélectionnez un protocole. La liste contient uniquement les protocoles publiés. Utilisez le champ de filtre pour effectuer une recherche par nom, description, type de sujet ou métrique principale.
   - Pour créer une expérience sans protocole, sélectionnez {{< ui >}}Start from scratch{{< /ui >}}.
1. Examinez le panneau récapitulatif, qui affiche les valeurs par défaut appliquées par le protocole.
1. Cliquez sur {{< ui >}}Create Draft Experiment{{< /ui >}}.

Vous pouvez également commencer à partir du protocole lui-même. Sur un protocole publié, ouvrez l'onglet {{< ui >}}Experiments{{< /ui >}} et cliquez sur {{< ui >}}Create Experiment from Protocol{{< /ui >}}.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_create_experiment.png" alt="La boîte de dialogue Create new draft experiment, ouverte à partir d'un protocole, affiche un champ pour le nom de l'expérience et une sélection de protocole verrouillée sur Pricing and promotions test, ainsi qu'un panneau récapitulatif indiquant la métrique de décision et les valeurs par défaut des métriques supplémentaires appliquées par le protocole." style="width:90%;" >}}

### Ce que le protocole applique {#what-the-protocol-applies}

Lorsque vous créez une expérience à partir d'un protocole, Datadog applique ces paramètres :

| Paramètre | Effet sur l'expérience |
| --- | --- |
| Type de sujet | Définit l'unité de randomisation pour l'expérience. |
| Métriques principales et secondaires | Associe les métriques de décision à l'expérience. |
| Groupes de métriques | Associe les groupes de métriques supplémentaires à l'expérience. |
| Plan d'analyse statistique | Définit la méthode d'intervalle de confiance, le niveau de confiance, CUPED et la correction des tests multiples. |
| Durée | Définit la durée cible de l'expérience à partir de la valeur par défaut du protocole et applique la durée minimale. Datadog convertit une durée minimale définie en semaines en jours. |
| Paramètres de randomisation par défaut | Préremplit l'environnement, les règles de ciblage et l'exposition au trafic sur la page de configuration de l'expérience. |
| Notifications | Copie les destinataires des notifications et les déclencheurs du protocole vers l'expérience. |
| Propriétés de l'analyse dimensionnelle | Rend les propriétés sélectionnées disponibles pour la ventilation des résultats. |

Datadog enregistre le protocole utilisé par une expérience. Pour trouver ces expériences, utilisez le filtre {{< ui >}}Protocol{{< /ui >}} dans la liste des expériences.

Continuez vers [Planifier et lancer des expériences][9] pour ajouter un indicateur de fonctionnalité et démarrer l'expérience.

## Modifier un protocole publié {#edit-a-published-protocol}

Pour modifier un protocole :

1. Ouvrez le protocole depuis la page [{{< ui >}}Protocols{{< /ui >}}][1].
1. Cliquez sur {{< ui >}}Edit{{< /ui >}}.
1. Mettez à jour les paramètres.
1. Cliquez sur {{< ui >}}Save Changes{{< /ui >}}, ou cliquez sur {{< ui >}}Cancel{{< /ui >}} pour annuler vos modifications.

Vos modifications s'appliquent aux expériences créées après que vous les avez enregistrées. Les expériences existantes conservent les paramètres de protocole avec lesquels elles ont été créées.

## Gérer les protocoles {#manage-protocols}

Ouvrez un protocole et utilisez le menu d'actions. Les actions disponibles sont {{< ui >}}Duplicate protocol{{< /ui >}}, {{< ui >}}Archive protocol{{< /ui >}} et {{< ui >}}Delete protocol{{< /ui >}}. Les mêmes actions apparaissent sous forme de {{< ui >}}Duplicate{{< /ui >}}, {{< ui >}}Archive{{< /ui >}} et {{< ui >}}Delete{{< /ui >}} dans le menu d'actions sur chaque ligne de la liste [{{< ui >}}Protocols{{< /ui >}}][1] ; {{< ui >}}Archive{{< /ui >}} n'apparaît que pour les protocoles publiés.

### Dupliquer un protocole {#duplicate-a-protocol}

La duplication copie les paramètres dans un nouveau brouillon et l'ouvre. Datadog attribue un nom par défaut à la copie ; renommez-la dans [Étape 1 : Détails du protocole][12] si vous souhaitez un nom différent. La duplication est utile lorsque vous avez besoin d'une variante d'une conception approuvée.

### Archiver un protocole {#archive-a-protocol}

Archivez un protocole pour le masquer du sélecteur de protocole afin que les expérimentateurs ne puissent pas le sélectionner pour de nouvelles expériences. Les expériences qui utilisent déjà le protocole conservent leurs paramètres et continuent de s'exécuter.

**Remarque** : l'archivage ne peut pas être annulé.

### Supprimer un protocole {#delete-a-protocol}

Supprimez un protocole pour le retirer définitivement. Datadog vous demande de confirmer avant la suppression. La suppression permet de réutiliser son nom.

Vous ne pouvez pas supprimer un protocole référencé par des expériences. Archivez-le à la place.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/product-analytics/experiments/protocols
[2]: /fr/experiments/defining_metrics
[3]: /fr/experiments/concepts/subject_types
[4]: /fr/experiments/statistics/analysis_methods
[5]: /fr/experiments/statistics/cuped
[6]: /fr/experiments/statistics/multiple_testing_correction
[7]: /fr/experiments/metric_property_breakouts
[8]: https://app.datadoghq.com/product-analytics/experiments
[9]: /fr/experiments/plan_and_launch_experiments
[10]: #configure-the-protocol
[11]: /fr/account_management/rbac/permissions/#product-analytics
[12]: #step-1-protocol-details