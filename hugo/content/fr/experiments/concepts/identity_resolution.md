---
description: Connectez les expositions d'expérience et les métriques de l'entrepôt
  de données enregistrées sous différents identifiants tout en conservant le sujet
  de randomisation d'origine.
further_reading:
- link: /experiments/concepts/subject_types/
  tag: Documentation
  text: Configurer les types de sujets
- link: /experiments/concepts/exposure_sql/
  tag: Documentation
  text: Créer des modèles SQL d'exposition
- link: /experiments/reading_results/
  tag: Documentation
  text: Lire les résultats d'expérience
title: Résolution d'identité
---
## Présentation {#overview}

Utilisez la résolution d'identité lorsque les expositions et les événements de métrique d'une expérience utilisent des identifiants différents. Par exemple, un visiteur participe à une expérience de paiement avec un ID anonyme, puis se connecte et effectue un achat enregistré sous un ID utilisateur.

Un modèle SQL d'exposition fournit la relation entre ces ID. Datadog relie l'achat au participant anonyme et calcule les résultats en utilisant le sujet de randomisation d'origine.

| Rôle du sujet | Signification | Exemple |
|---|---|---|
| Sujet de randomisation | L'identifiant utilisé pour assigner les participants aux variantes et l'unité utilisée pour analyser les résultats. | ID de navigateur anonyme |
| Sujet supplémentaire | Un identifiant associé utilisé pour connecter les événements de métrique au sujet de randomisation. | ID utilisateur connecté |

Chaque expérience prend en charge un sujet de randomisation et un sujet supplémentaire. L'ajout d'un sujet supplémentaire ne modifie pas l'assignation aux variantes.

## Prérequis et limites {#prerequisites-and-limitations}

Avant de commencer :

- [Connectez un entrepôt de données][1] à Datadog Experiments.
- Configurez deux [types de sujets][2] distincts. Les exemples sur cette page utilisent {{< ui >}}Anonymous user{{< /ui >}} et {{< ui >}}User{{< /ui >}}. Les noms de vos types de sujets peuvent différer.
- Préparez les données d'exposition avec l'ID de randomisation, tout ID supplémentaire connu, l'horodatage de l'exposition, la clé d'expérience et la variante.
- Créez des [métriques d'entrepôt de données][3] avec des colonnes de sujet qui correspondent à l'un ou aux deux types de sujets.
- Utilisez la même connexion d'entrepôt pour le modèle SQL d'exposition et les modèles SQL de métrique.
- N'appliquez pas de [protocole d'expérience][7] à l'expérience. La résolution d'identité n'est pas prise en charge pour les expériences créées à partir d'un protocole.

La résolution d'identité nécessite des expositions d'entrepôt et des métriques d'entrepôt. Elle ne prend pas en charge :

- Les métriques Product Analytics ou RUM interrogées directement depuis Datadog.
- Expériences de type holdout, calculs de taille d'échantillon ou analyse des effets d'interaction.
- Ventilations des propriétés de métrique pour les métriques de ratio dont le numérateur et le dénominateur utilisent des modèles SQL de métrique différents.

## Configurer la résolution d'identité {#set-up-identity-resolution}

### Préparer les données d'exposition {#prepare-exposure-data}

Suivez [Créer des modèles SQL d'exposition][4] pour créer un modèle qui renvoie les deux identifiants. Adaptez cette requête au schéma de votre entrepôt :

```sql
SELECT
  ANONYMOUS_ID,
  USER_ID,
  ASSIGNED_TS,
  EXPERIMENT,
  VARIANT
FROM analytics.experiment_exposures
```

1. Cliquez sur {{< ui >}}Run{{< /ui >}} pour prévisualiser le résultat de la requête.
1. Sous {{< ui >}}Subject columns{{< /ui >}}, mappez {{< ui >}}Anonymous user{{< /ui >}} sur `ANONYMOUS_ID` et {{< ui >}}User{{< /ui >}} sur `USER_ID`.
1. Mappez {{< ui >}}Timestamp column{{< /ui >}} sur `ASSIGNED_TS`, {{< ui >}}Experiment key column{{< /ui >}} sur `EXPERIMENT` et {{< ui >}}Variant ID column{{< /ui >}} sur `VARIANT`.
1. Cliquez sur {{< ui >}}Create Exposure SQL Model{{< /ui >}}, ou sur {{< ui >}}Update Exposure SQL Model{{< /ui >}} si vous modifiez un modèle existant.

Les captures d'écran sur cette page utilisent des données d'exemple relatives au passage en caisse. L'exemple [connecter une exposition anonyme à un achat](#example-connect-an-anonymous-exposure-to-a-purchase) utilise un jeu de données plus petit avec les mêmes noms de colonnes.

{{< img src="/experiments/concepts/identity_resolution/exposure-model.png" alt="Modèle SQL d'exposition montrant Anonymous user associé à ANONYMOUS_ID et User associé à USER_ID, avec les correspondances de l'horodatage, de la clé d'expérience et des variantes." caption="Le modèle d'exposition mappe à la fois les identifiants anonymes et les identifiants utilisateur." style="width:90%;" >}}

Conservez les lignes d'exposition où `USER_ID` est nul. Les supprimer exclut les participants qui ne se sont pas connectés. Si la relation est stockée dans un autre tableau, utilisez une `LEFT JOIN` pour conserver les expositions sans correspondance.

Préservez l'horodatage d'exposition d'origine lors de la jointure des données d'identité dans le modèle. Le remplacer par un horodatage de connexion peut exclure les activités prises en compte par les métriques qui ont eu lieu après l'exposition, mais avant la connexion.

### Sélectionner les sujets de l'expérience {#select-the-experiment-subjects}

1. [Créez un brouillon d'expérience][6] et sélectionnez la clé d'expérience de l'entrepôt dans le modèle SQL d'exposition.
1. Sous {{< ui >}}Calculate metrics by{{< /ui >}}, cliquez sur {{< ui >}}\+{{< /ui >}} si un seul sélecteur de sujet apparaît.
1. Sélectionnez {{< ui >}}Anonymous user{{< /ui >}} comme {{< ui >}}Randomization subject{{< /ui >}} et {{< ui >}}User{{< /ui >}} comme {{< ui >}}Additional subject{{< /ui >}}.
1. Vérifiez que le sujet de randomisation correspond à l'identifiant utilisé pour attribuer les variantes.

**Remarque** : Pour un brouillon sans métriques, Datadog peut renseigner les deux sujets pour vous. Vérifiez-les avant de commencer l'expérience. Une fois l'expérience lancée, les rôles des sujets sont verrouillés.

Modifier ou supprimer un sujet peut rendre les métriques existantes incompatibles. Examinez la liste dans {{< ui >}}Remove incompatible metrics?{{< /ui >}} avant de cliquer sur {{< ui >}}Remove metrics and save{{< /ui >}}.

### Ajouter des métriques à l'expérience {#add-metrics-to-the-experiment}

Ajoutez des métriques d'entrepôt de données à l'expérience. Le modèle SQL de métrique d'achat mappe {{< ui >}}User{{< /ui >}} sur `USER_ID`, utilise `EVENT_TS` comme horodatage et enregistre les montants d'achat dans `REVENUE` :

{{< img src="/experiments/concepts/identity_resolution/purchase-model.png" alt="Modèle SQL de métrique de revenu d'achat montrant User associé à USER_ID, EVENT_TS comme horodatage et REVENUE comme mesure." caption="Le modèle d'achat associe User à USER_ID et enregistre les événements de revenu." style="width:90%;" >}}

Chaque métrique utilise un sujet pour faire correspondre les événements aux expositions :

| Types de sujets pris en charge par le modèle SQL d'une métrique | Sujet sélectionné pour une métrique nouvellement ajoutée |
|---|---|
| Sujet de randomisation uniquement | Sujet de randomisation |
| Sujet supplémentaire uniquement | Sujet supplémentaire |
| Les deux sujets | Sujet de randomisation |
| Aucun des deux sujets | La métrique ne peut pas être sélectionnée. |

Par exemple, une métrique de clic qui ne prend en charge que {{< ui >}}Anonymous user{{< /ui >}} utilise le sujet de randomisation. Une métrique d'achat qui ne prend en charge que {{< ui >}}User{{< /ui >}} utilise le sujet supplémentaire. Une métrique qui prend en charge les deux utilise {{< ui >}}Anonymous user{{< /ui >}} lors de son premier ajout. Datadog ne le calcule pas deux fois.

Les métriques déjà présentes dans l'expérience conservent leur sujet sélectionné s'il reste compatible. Pour une métrique de ratio, le numérateur et le dénominateur doivent tous deux prendre en charge ce sujet.

{{< img src="/experiments/concepts/identity_resolution/experiment-setup.png" alt="Configuration du brouillon d'expérience avec les rôles de sujet Anonymous user et User, le revenu d'achat comme métrique principale et les clics de paiement comme métrique secondaire." caption="Dans ce brouillon, Anonymous user est le sujet de randomisation et User est le sujet supplémentaire. Le revenu d'achat et les clics de paiement sont sélectionnés comme métriques de décision." style="width:90%;" >}}

### Démarrer l'expérience {#start-the-experiment}

1. Complétez les mappages de variantes, la répartition du trafic attendue et les dates de l'expérience dans la [configuration de l'expérience][6].
1. Cliquez sur {{< ui >}}Create Experiment{{< /ui >}}. Datadog lance l'analyse en utilisant le modèle SQL d'exposition et les modèles SQL de métrique.

Une fois l'analyse terminée, [examinez les résultats de l'expérience][5]. Les événements mis en correspondance via l'ID supplémentaire contribuent au résultat du sujet de randomisation d'origine.

## Exemple : connecter une exposition anonyme à un achat {#example-connect-an-anonymous-exposure-to-a-purchase}

Supposons que le modèle SQL d'exposition renvoie ces lignes pour `checkout_test`. Tous les horodatages de cet exemple correspondent au même jour et sont en UTC.

| `ANONYMOUS_ID` | `USER_ID` | `ASSIGNED_TS` | `EXPERIMENT` | `VARIANT` |
|---|---|---|---|---|
| `anon_123` | `NULL` | `10:00:00` | `checkout_test` | `control` |
| `anon_123` | `user_456` | `10:05:00` | `checkout_test` | `control` |
| `anon_789` | `NULL` | `10:01:00` | `checkout_test` | `treatment` |

La deuxième ligne connecte `user_456` à `anon_123`. La première exposition pour `anon_123` reste `10:00:00`.

Un modèle SQL de métrique d'achat associe {{< ui >}}User{{< /ui >}} à `USER_ID` et renvoie :

| `USER_ID` | `EVENT_TS` | `REVENUE` |
|---|---|---:|
| `user_456` | `09:55:00` | 10 |
| `user_456` | `10:02:00` | 30 |
| `user_unlinked` | `10:10:00` | 15 |

### Attribution attendue {#expected-attribution}

Pour une métrique d'achat {{< ui >}}Sum of{{< /ui >}} avec une fenêtre d'observation commençant à l'exposition et se terminant après `10:10:00` :

- L'achat à `09:55:00` ne contribue pas à l'achat {{< ui >}}Sum of{{< /ui >}} car il précède l'exposition.
- L'achat à `10:02:00` contribue pour 30 à `anon_123` dans le groupe témoin. L'attribution commence à l'heure d'exposition initiale, même si le modèle montre d'abord la relation d'ID à `10:05:00`.
- `user_unlinked` n'apporte aucun événement, car le modèle d'exposition ne contient aucune relation correspondante.
- `anon_789` reste dans la population de l'expérience sans événements d'achat attribués. Son {{< ui >}}Sum of{{< /ui >}} d'achat est nul.

Cet exemple illustre l'attribution d'événements, et non une conclusion statistique tirée de deux participants.

## Relations manquantes ou ambiguës {#missing-or-ambiguous-relationships}

Datadog résout les relations en utilisant les expositions de l'expérience sélectionnée dans sa plage de dates d'exposition configurée :

| Relation dans le modèle d'exposition | Comportement |
|---|---|
| Un ID de randomisation n'a aucun ID supplémentaire. | Le participant reste dans la population mais n'a aucun événement attribué pour les métriques qui nécessitent l'ID supplémentaire. |
| Un ID supplémentaire apparaît avec plusieurs ID de randomisation. | Datadog sélectionne l'ID de randomisation à partir de la ligne d'exposition la plus ancienne contenant cet ID supplémentaire. L'ID supplémentaire ne contribue qu'à un seul participant. |
| Plusieurs relations candidates ont le même horodatage le plus ancien. | Datadog utilise l'ID de randomisation pour départager les candidats de manière déterministe. |
| L'ID de randomisation sélectionné a été exposé à plusieurs variantes et est exclu. | Datadog exclut ses relations au lieu de les déplacer vers un autre participant. |
| Un ID de randomisation possède plusieurs ID supplémentaires. | Les événements de métrique provenant de ces ID sont attribués au même sujet de randomisation. |

Pour les comptes ou appareils partagés, vérifiez que ces règles correspondent à la population que l'expérience vise à mesurer.

Les relations mises à jour peuvent modifier l'attribution historique lorsque les résultats sont recalculés. Après avoir corrigé les données d'exposition, [mettez à jour les résultats de l'expérience][8] et vérifiez-les à nouveau.

## Dépannage {#troubleshooting}

| Symptôme | Éléments à vérifier |
|---|---|
| Le sujet supplémentaire est manquant lors de la configuration. | Vérifiez que le modèle SQL d'exposition associe les deux types de sujets sous {{< ui >}}Subject columns{{< /ui >}}. Sous {{< ui >}}Calculate metrics by{{< /ui >}}, cliquez sur {{< ui >}}\+{{< /ui >}} pour ajouter le second sélecteur. |
| Une métrique est indisponible ou présente une inadéquation de type de sujet. | Confirmez que le modèle SQL de métrique prend en charge un sujet d'expérience et utilise la même connexion à l'entrepôt de données. Pour une métrique de ratio, vérifiez les modèles du numérateur et du dénominateur. |
| Des événements de métrique attendus sont manquants. | Prévisualisez les requêtes d'exposition et de métrique. Vérifiez les valeurs d'ID, la clé d'expérience, les variantes, les dates d'analyse et la fenêtre d'observation de la métrique. Conservez les lignes d'exposition non appariées et préservez l'horodatage d'exposition d'origine. |
| Les événements d'un ID partagé sont attribués à un participant inattendu. | Comparez les lignes d'exposition contenant cet ID. Vérifiez l'horodatage le plus ancien, les égalités et si le participant sélectionné a été exclu pour avoir reçu plusieurs variantes. |
| Les résultats n'ont pas changé après la correction d'une relation. | [Mettez à jour les résultats de l'expérience][8] une fois que la sortie du modèle inclut la relation corrigée, puis examinez les résultats une fois le calcul terminé. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/experiments/guide/connecting_a_data_warehouse/
[2]: /fr/experiments/concepts/subject_types/
[3]: /fr/experiments/defining_metrics/?tab=warehouse
[4]: /fr/experiments/concepts/exposure_sql/
[5]: /fr/experiments/reading_results/
[6]: /fr/experiments/plan_and_launch_experiments/
[7]: /fr/experiments/protocols/
[8]: /fr/experiments/concepts/exposure_sql/#update-schedule