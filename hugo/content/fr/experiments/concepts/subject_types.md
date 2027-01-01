---
aliases:
- /fr/experiments/subject_types
- /fr/experiments/subject_types/
description: Configurez les types de sujets afin que Datadog puisse randomiser les
  expériences et associer les expositions aux métriques.
further_reading:
- link: /experiments/plan_and_launch_experiments
  tag: Documentation
  text: Planifier et lancer des expériences
- link: /experiments/defining_metrics/?tab=warehouse
  tag: Documentation
  text: Créer des métriques d'expérience à partir de données d'entrepôt
- link: /experiments/reading_results
  tag: Documentation
  text: Lire les résultats d'expérience
- link: /experiments/guide/connecting_a_data_warehouse/
  tag: Documentation
  text: Connectez votre entrepôt de données
- link: https://www.datadoghq.com/blog/best-practices-for-scaling-ab-testing-with-experiment-protocols/
  tag: Blog
  text: Bonnes pratiques pour la mise à l'échelle des tests A/B avec des protocoles
    d'expérience
title: Types de sujets
---
## Présentation {#overview}

Utilisez cette page pour configurer les types de sujets, qui définissent l'unité utilisée par Datadog pour randomiser le trafic d'une expérience, par exemple un utilisateur ou une organisation.

Les expériences attribuent le trafic à différentes variantes d'une expérience et mesurent les résultats au sein de ces groupes. Les sujets sont des utilisateurs par défaut, mais vous pouvez définir d'autres unités de randomisation.

Pour un sujet donné, le SDK Datadog renvoie la même variante à chaque évaluation, ce qui permet de maintenir une expérience cohérente entre les sessions et les appareils.

Les types de sujets déterminent également la manière dont Datadog associe les événements de métriques aux expositions d'expérience pour l'analyse statistique.

## Spécifier l'identifiant du sujet dans le code {#specify-the-subject-identifier-in-code}

Lorsque vous utilisez le SDK Datadog, transmettez un identifiant unique pour le sujet de l'expérience en tant que `targetingKey` :

```js
const evaluationContext = {
    targetingKey: 'user_1234',
};
```

La randomisation utilise le hachage déterministe. Chaque fois que l'utilisateur revient sur l'application, Datadog lui attribue la même variante tant qu'il reste éligible selon les règles de ciblage.

## Associer les expositions d'expérience aux métriques {#map-experiment-exposures-to-metrics}

Lorsque vous [planifiez une expérience][1], sélectionnez le type de sujet approprié :

{{< img src="/product_analytics/experiment/subject_types/select_subject_type.png" alt="La page de configuration de l'expérience avec le sélecteur de type de sujet au-dessus de la sélection de la métrique principale, affichant les options User et Organization." style="width:80%;" >}}

Par défaut, Datadog inclut un type de sujet {{< ui >}}User{{< /ui >}}. Pour gérer les types de sujets, accédez à {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Subject Types{{< /ui >}} :

{{< img src="/product_analytics/experiment/subject_types/subject_type_list.png" alt="La page des paramètres des types de sujets répertoriant les types de sujets User et Organization." style="width:80%;" >}}

### Métriques d'entrepôt {#warehouse-metrics}

Lorsque vous configurez des [modèles SQL de métrique][2], associez les colonnes de l'entrepôt aux types de sujets dans le panneau de droite :

{{< img src="/product_analytics/experiment/subject_types/sql_model_setup.png" alt="La page de configuration du modèle SQL de métrique avec les colonnes de l'entrepôt associées aux types de sujets dans le panneau de droite." style="width:80%;" >}}

<div class="alert alert-info">Si vous ajoutez un ID de colonne d'entrepôt par défaut sur la page des types de sujets (par exemple, <code>user_id</code>), Datadog associe automatiquement les colonnes portant ce nom au type de sujet correspondant.</div>

Datadog écrit les expositions de l'expérience dans le tableau `g_exposures` du schéma de sortie que vous configurez lorsque vous [connectez votre entrepôt][4]. Datadog joint ce tableau à votre Metric SQL sur la colonne de sujet que vous avez mappée ci-dessus. Les valeurs de la colonne de sujet doivent correspondre au `targetingKey` que vous transmettez avec le SDK Datadog.

Par exemple, si un modèle SQL de métrique utilise une colonne `user_id` pour le type de sujet de l'expérience, Datadog analyse les résultats avec un SQL similaire au suivant :

```sql
WITH assignments AS (
    -- Assignment deduplication and date filtering omitted for brevity
    SELECT * FROM g_exposures
),
measures AS (
    -- Your Metric SQL Model logic goes here
)
SELECT
    ...
FROM assignments
LEFT JOIN measures
    ON assignments.subject_id = measures.user_id
    AND measures.timestamp BETWEEN assignments.timestamp AND {{experiment_end_timestamp}}
```

### Résolution d'identité {#identity-resolution}

Pour les expériences utilisant les données de l'entrepôt et des identifiants différents pour les expositions et les événements de métrique, configurez un sujet de randomisation et un sujet supplémentaire. Par exemple, associez des expositions anonymes à des achats enregistrés sous l'identifiant d'un utilisateur connecté. Consultez [Résolution d'identité][5] pour connaître les exigences en matière de données et les étapes de configuration.

### Métriques Product Analytics et RUM {#product-analytics-and-rum-metrics}

Chaque type de sujet possède un **attribut** associé. Datadog utilise cet attribut pour associer les données Product Analytics et Real User Monitoring (RUM) aux expositions de l'expérience. La valeur de l'attribut doit correspondre à l'identifiant que vous transmettez en tant que `targetingKey`.

Par exemple :

```js
const evaluationContext = {
    targetingKey: 'user_1234',
};

datadogRum.setUser({
    id: 'user_1234',
    name: 'John Doe',
    email: 'john@doe.com',
    plan: 'premium',
    ...
});
```

Lorsque Datadog calcule les résultats de l'expérience, il joint les expositions de l'expérience aux événements Product Analytics et RUM à l'aide de l'attribut du type de sujet. Par défaut, l'analyse inclut les événements qui se produisent entre la première exposition d'un sujet et la fin de l'expérience. Datadog agrège ces événements en utilisant la définition de métrique que vous avez configurée (par exemple, count ou sum), puis exécute une [analyse statistique][3] pour l'expérience.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /fr/experiments/plan_and_launch_experiments/
[2]: /fr/experiments/defining_metrics/?tab=warehouse#create-a-sql-model
[3]: /fr/experiments/statistics/analysis_methods/
[4]: /fr/experiments/guide/connecting_a_data_warehouse/
[5]: /fr/experiments/concepts/identity_resolution/