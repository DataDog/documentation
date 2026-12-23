---
aliases:
- /fr/experiments/exposure_sql
- /fr/experiments/exposure_sql/
description: Utilisez les modèles SQL d'exposition pour analyser les expériences randomisées
  en dehors de Datadog Feature Flags.
further_reading:
- link: /experiments/guide/connecting_a_data_warehouse/
  tag: Documentation
  text: Connexion d'un entrepôt de données
- link: /experiments/defining_metrics/?tab=warehouse
  tag: Documentation
  text: Créer des métriques d'expérience à partir des données de l'entrepôt
- link: https://www.datadoghq.com/blog/experiments/
  tag: Blog
  text: Mesurez l'impact commercial de chaque changement de produit avec Datadog Experiments
title: Modèles SQL d'exposition
---
## Présentation {#overview}

Datadog Experiments analyse les expériences exécutées avec [Datadog Feature Flags][1] ou un système de randomisation indépendant. **Les modèles SQL d'exposition** indiquent à Datadog qui a été exposé à votre expérience et quand, en lisant les enregistrements d'exposition depuis votre entrepôt. Si vous randomisez des sujets en dehors de Datadog Feature Flags, créez un modèle SQL d'exposition pour utiliser votre propre système de randomisation. Pour une expérience Datadog Feature Flag dont les métriques de décision utilisent des données d'entrepôt, un modèle SQL d'exposition peut fournir des enregistrements d'exposition en remplacement des logs d'exposition exportés par défaut par Datadog. Pour enregistrer les expositions aux Datadog Feature Flags dans votre entrepôt, consultez [Enregistrer les expositions aux Feature Flags dans votre propre magasin de données][7].


Similaires aux [modèles SQL de métrique][2], les modèles SQL d'exposition sont des requêtes SQL qui décrivent les données d'exposition dans votre entrepôt. Les modèles SQL d'exposition renvoient les colonnes suivantes :

| Colonne | Requise | Description |
|--------|----------|-------------|
| Subject Key | Oui | Un identifiant unique pour le sujet randomisé dans l'expérience. Le modèle doit mapper le type de sujet de l'expérience et chaque type de sujet requis par l'analyse afin que Datadog puisse joindre les expositions aux données de métriques. |
| Timestamp | Oui | L'horodatage auquel l'utilisateur a été exposé à l'expérience. |
| Experiment ID | Oui | L'expérience à laquelle l'utilisateur a été exposé. Un modèle SQL d'exposition peut suivre de nombreuses expériences ; cette colonne filtre les enregistrements pour une expérience spécifique. |
| Variant ID | Oui | La variante à laquelle l'utilisateur a été affecté (par exemple, `treatment` ou `control`). |
| Split-by properties | Non | Données catégorielles utilisées pour créer des graphiques de segmentation dimensionnelle, telles que le niveau de client, le type d'appareil ou la région. |

Lorsque vous créez une expérience, Datadog Feature Flags et les expositions de l'entrepôt apparaissent tous deux lors de la sélection de l'indicateur :

{{< img src="/product_analytics/experiment/exposure-sql/whn-flag-selection.png" alt="L'interface de sélection des indicateurs de fonctionnalité lors de la création d'une expérience, avec une source d'exposition d'entrepôt sélectionnée dans la liste." style="width:80%;" >}}

<div class="alert alert-info">Les métriques basées sur des événements provenant du SDK Datadog ne sont pas prises en charge lorsque les expositions proviennent de votre entrepôt au lieu de Datadog Feature Flags.</div>

Datadog déduplique les données d'exposition pour vous. Vous n'avez pas besoin de dédupliquer en amont :

- Si plusieurs enregistrements existent pour la même paire utilisateur-expérience, Datadog utilise le premier enregistrement.
- Si un utilisateur a été exposé à plusieurs variantes dans la même expérience, Datadog exclut cet utilisateur de l'analyse.

## Prérequis {#prerequisites}

Avant de créer des modèles SQL d'exposition :

- [Connectez votre entrepôt à Datadog][3]. Datadog prend en charge BigQuery, Databricks, Redshift et Snowflake.
- Créez au moins un [modèle SQL de métrique][2] et une métrique d'entrepôt pour mesurer les résultats de l'expérience.
- Stockez les enregistrements d'exposition dans votre entrepôt avec les colonnes listées ci-dessus.

## Créer des modèles SQL d'exposition {#create-exposure-sql-models}

### Rédiger votre SQL {#write-your-sql}

Les modèles SQL d'exposition interrogent les données d'exposition dans votre entrepôt. Par exemple :

```sql
SELECT
  user_id,
  exposed_at,
  experiment_id,
  variant_id,
  customer_tier
FROM analytics.experiment_exposures
```

Pour créer un modèle SQL d'exposition :

1. Accédez à {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Exposure SQL Models{{< /ui >}} dans Datadog Product Analytics.
1. Cliquez sur {{< ui >}}Create Exposure SQL Model{{< /ui >}}.
1. Saisissez une requête SQL qui renvoie les colonnes requises. Les noms de colonnes dans votre requête n'ont pas besoin de correspondre aux noms de champs Datadog.
1. Cliquez sur {{< ui >}}Run{{< /ui >}} pour prévisualiser vos données.

### Associer les colonnes aux champs Datadog {#map-columns-to-datadog}

1. Dans le panneau de mappage à droite, associez chaque colonne de la requête au champ Datadog correspondant (Subject Key, Timestamp, Experiment ID, Variant ID et, éventuellement, Split-by properties).
1. Cliquez sur {{< ui >}}Create Exposure SQL Model{{< /ui >}} pour enregistrer le modèle.

{{< img src="/product_analytics/experiment/exposure-sql/create-exposure-sql-model.png" alt="La page Create Exposure SQL Model affiche un éditeur SQL avec un exemple de requête d'exposition et un panneau de mappage qui fait correspondre les colonnes de la requête aux champs Datadog." style="width:80%;" >}}

Pour les expériences avec [résolution d'identité][6], incluez les deux identifiants dans la sortie du modèle et associez-les sous {{< ui >}}Subject columns{{< /ui >}}. Conservez les lignes où l'identifiant supplémentaire est inconnu afin que ces participants restent dans la population de l'expérience.

Pour les grandes tables d'exposition, utilisez des [variables de modèle SQL][5] pour intégrer les filtres de date de Datadog à votre requête et réduire la quantité de données que votre entrepôt analyse à chaque exécution.

## Créer des expériences à l'aide de modèles SQL d'exposition {#create-experiments-using-exposure-sql-models}

Après avoir enregistré un modèle SQL d'exposition, Datadog analyse le modèle à la recherche de valeurs d'expérience et de variante distinctes. Pour [créer une expérience][4] avec des expositions d'entrepôt :

1. Sur la page de configuration de l'expérience, ouvrez le sélecteur d'indicateur de fonctionnalité.
1. Sélectionnez un ID d'expérience d'entrepôt dans la liste, ou saisissez un ID d'expérience manuellement s'il n'apparaît pas dans la dernière analyse.

{{< img src="/product_analytics/experiment/exposure-sql/manually-add-flag.png" alt="La fenêtre modale de sélection d'indicateur de fonctionnalité avec un champ de texte pour saisir manuellement un ID d'expérience qui n'a pas été trouvé lors de la dernière analyse de l'entrepôt." style="width:80%;" >}}

3. Sélectionnez le modèle SQL d'exposition qui suit l'indicateur.

{{< img src="/product_analytics/experiment/exposure-sql/select-exposure-sql.png" alt="La page de configuration de l'expérience avec un menu déroulant permettant de sélectionner le modèle SQL d'exposition qui suit un ID d'expérience saisi manuellement." style="width:80%;" >}}

## Comment Datadog calcule les résultats {#how-datadog-computes-results}

Après avoir créé une expérience à partir d'un modèle SQL d'exposition, Datadog exécute un pipeline de données qui :

1. Filtre les expositions selon l'expérience et la période concernées.
1. Dédoublonne par sujet (utilisateur) et supprime les utilisateurs exposés à plusieurs variantes.
1. Joint les expositions aux événements de métrique survenus après l'exposition, par utilisateur et horodatage.
1. Agrège au niveau de l'utilisateur et applique une winsorisation (plafonne les valeurs de métrique extrêmes pour réduire la variance).
1. Agrège au niveau de la variante et calcule des statistiques récapitulatives, notamment la moyenne et la variance.

### Planning des mises à jour {#update-schedule}

Datadog met à jour les résultats de l'expérience chaque nuit. Pour actualiser les résultats immédiatement, ouvrez la page de présentation de l'expérience et cliquez sur {{< ui >}}Run an update now{{< /ui >}}.

{{< img src="/product_analytics/experiment/exposure-sql/manual-trigger.png" alt="La page de présentation des résultats de l'expérience avec le bouton Run an update now mis en surbrillance." style="width:80%;" >}}

Pour afficher une version simplifiée de la logique du pipeline, cliquez sur {{< ui >}}Copy SQL{{< /ui >}} sur n'importe quelle métrique d'entrepôt.

{{< img src="/product_analytics/experiment/exposure-sql/copy-sql.png" alt="La page des résultats de l'expérience avec le bouton Copier le SQL mis en évidence sur une métrique d'entrepôt." style="width:80%;" >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/
[2]: /fr/experiments/defining_metrics/?tab=warehouse#create-a-sql-model
[3]: /fr/experiments/guide/connecting_a_data_warehouse/
[4]: /fr/experiments/plan_and_launch_experiments/
[5]: /fr/experiments/concepts/sql_template_variables/
[6]: /fr/experiments/concepts/identity_resolution/
[7]: /fr/feature_flags/guide/record_exposures_in_your_own_data_store/