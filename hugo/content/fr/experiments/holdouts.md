---
description: Mesurez l'effet combiné des modifications publiées à l'aide de groupes
  témoins.
title: Groupes témoins d'expérience
---
## Présentation {#overview}

Les groupes témoins mesurent l'effet combiné des modifications publiées à partir d'un ensemble d'expériences.

Un groupe témoin est une expérience contrôlée. Son traitement combine les modifications publiées issues des expériences incluses dans le groupe témoin. Son témoin conserve les expériences originales. Cette comparaison capture les **effets d'interaction**, où une modification affecte l'impact d'une autre. Elle évite également le biais d'exagération dû à la [malédiction du gagnant][8].

Les sujets sont assignés au hasard à deux groupes :

- **Groupe témoin** (`status_quo`) : conserve l'expérience témoin de chaque expérience, la version utilisée pour la comparaison.
- **Groupe avec modifications publiées** (`all_shipped`) : reçoit la modification sélectionnée de chaque expérience une fois son déploiement terminé.

Pour chaque expérience incluse dans le groupe témoin, les groupes témoin et avec modifications publiées reçoivent l'expérience témoin jusqu'à ce que le déploiement de cette expérience soit terminé. Cela permet d'exclure les variantes rejetées de la comparaison. Le résultat mesure l'impact combiné des modifications qui restent dans le produit et continuent d'affecter les utilisateurs actuels et futurs.

Les sections suivantes décrivent les groupes témoins avec les Feature Flags de Datadog.

## Types de groupes témoins {#holdout-types}

| Type | Expériences incluses |
| --- | --- |
| Global | Inclut automatiquement les expériences éligibles ayant le même type de sujet. Elles doivent commencer pendant la période d'inclusion et après la création du groupe témoin. |
| Sélectif | Inclut les expériences que vous choisissez et ajoutez avant leur démarrage. |

Pour un même type de sujet, les groupes témoins globaux ne peuvent pas se chevaucher du début de l'inclusion à la fin de l'analyse. Une expérience peut appartenir à plusieurs groupes témoins sélectifs.

Les groupes témoins globaux et sélectifs peuvent s'exécuter en même temps. Chaque groupe témoin possède sa propre comparaison randomisée.

### Groupes témoins sélectifs multiples {#multiple-selective-holdouts}

Associez plusieurs groupes témoins sélectifs à une expérience pour mesurer les changements à différents niveaux d'une organisation. Le **périmètre** d'un groupe témoin est l'ensemble des expériences qu'il inclut.

Par exemple, la même expérience peut contribuer à trois mesures d'impact distinctes :

- **Organisation** : Un groupe témoin global mesure l'impact combiné de tous les changements publiés éligibles à l'échelle de l'organisation.
- **Département** : un groupe témoin sélectif inclut les expériences d'un département.
- **Équipe** : un autre groupe témoin sélectif inclut les expériences d'une équipe au sein de ce département.

Sur la page de configuration de l'expérience, ajoutez les groupes témoins sélectifs du département et de l'équipe. Le groupe témoin global de l'organisation s'applique automatiquement lorsque l'expérience est éligible.

## Phases du groupe témoin {#holdout-phases}

Le groupe avec modifications publiées reçoit chaque modification une fois son déploiement terminé. Le traitement combiné peut changer tout au long de la phase d'inclusion. La phase d'analyse mesure la combinaison déployée à la date de fin d'inclusion.

Mesurer toute la période comme un seul résultat mélangerait le temps passé avec certains changements et le temps passé avec la combinaison complète. Les groupes témoins séparent ces périodes afin que vous puissiez surveiller les résultats préliminaires, puis mesurer le traitement complet.

Par exemple, une équipe inclut 10 expériences dans un groupe témoin de juillet à septembre. Cinq expériences produisent des changements qui sont déployés. Le premier changement est déployé le 15 juillet et le dernier le 30 septembre.

L'équipe définit une phase d'analyse du 1er octobre au 15 octobre pour mesurer l'effet combiné des cinq changements. Les résultats préliminaires permettent à l'équipe de surveiller la performance pendant l'inclusion sans attendre octobre.

### Phase d'inclusion des expériences {#experiment-inclusion-phase}

La **période d'inclusion** fixe la date limite pour les déploiements d'expériences.

Pendant la phase d'inclusion des expériences, les expériences incluses dans le groupe témoin se déroulent, les gagnants sont sélectionnés et les changements sont déployés. Ces expériences doivent terminer leurs déploiements avant la fin de cette phase. Les expériences qui ne respectent pas cette échéance peuvent se poursuivre, mais un déploiement ultérieur n'est pas intégré à l'analyse principale de ce groupe témoin.

Les dates d'inclusion déterminent également quelles expériences peuvent rejoindre un groupe témoin global. Les expériences éligibles doivent commencer pendant cette période et après la création du groupe témoin.

Une analyse préliminaire est effectuée pendant la phase d'inclusion. Elle donne une première indication sur l'évolution des performances et aide à identifier les problèmes de données avant le début de l'analyse principale. Ses résultats incluent des données provenant d'une période où le traitement du groupe témoin évolue encore et où tous les changements n'ont pas été déployés. Ils ne mesurent pas le traitement combiné complet.

### Phase d'analyse {#analysis-phase}

La phase d'analyse commence à la fin de la phase d'inclusion ou après celle-ci. Les sujets restent dans leurs groupes témoins pendant tout intervalle entre les deux phases. Pendant la phase d'analyse, tous les changements déployés au plus tard à la date de fin d'inclusion sont disponibles pour le groupe ayant reçu les changements déployés. Le groupe témoin continue de recevoir les expériences d'origine. Chaque sujet ne voit toujours que les composants qu'il utilise et dont il respecte les règles de ciblage.

L'analyse principale utilise les données des métriques de la phase d'analyse pour mesurer l'effet combiné des modifications publiées.

<a id="run-the-experiments"></a>

Maintenez les indicateurs et la journalisation de l'exposition actifs jusqu'à la fin de l'analyse. Le groupe témoin doit continuer à recevoir les expériences d'origine.

Une fois l'analyse d'un groupe témoin terminée, le trafic précédemment affecté à ce groupe témoin suit les règles d'évaluation de l'expérience. Par exemple, si l'expérience a déployé la variante B auprès de 100 % des utilisateurs, le trafic précédemment affecté au groupe témoin reçoit la variante B. La clôture du groupe témoin ne déplace pas le trafic précédemment affecté à ce groupe vers des groupes témoins actifs plus loin dans l'ordre d'évaluation de l'expérience.

## Affectation des sujets {#subject-assignment}

Les sujets éligibles répondent aux règles de ciblage de l'expérience et entrent dans son exposition au trafic actuelle.

L'**exposition au trafic du groupe témoin** est le pourcentage de sujets éligibles réservés à un groupe témoin. Datadog divise cette part équitablement.

Par exemple, un groupe témoin de 10 % affecte environ 5 % des sujets éligibles à chaque groupe. Les 90 % restants suivent les règles d'évaluation de l'expérience. Les sujets du groupe témoin sont exclus de la comparaison de l'expérience individuelle.

Une exposition au trafic du groupe témoin plus faible laisse plus de sujets disponibles pour les expériences individuelles et moins de sujets dans chaque groupe témoin. Choisissez ensemble l'exposition au trafic et la durée de l'analyse afin que le groupe témoin dispose de suffisamment de sujets et de temps pour mesurer les métriques sélectionnées.

Un sujet conserve le même groupe témoin dans toutes les expériences incluses dans ce groupe témoin.

La sélection d'un gagnant ne modifie pas l'expérience en soi. Le déploiement doit d'abord être terminé. Si la variante témoin l'emporte, les deux groupes conservent la variante témoin.

### Ordre d'évaluation des groupes témoins {#holdout-evaluation-order}

Pour chaque expérience associée à un groupe témoin, Datadog évalue les groupes témoins dans cet ordre :

1. Le groupe témoin global éligible, s'il est présent
1. Les groupes témoins sélectifs, dans leur ordre enregistré
1. L'allocation de l'expérience, pour les sujets non affectés à un groupe témoin

L'ordre des groupes témoins sélectifs est enregistré séparément pour chaque expérience.

<div class="alert alert-warning">Pour les périmètres imbriqués, ordonnez les groupes témoins sélectifs du périmètre le plus large au plus étroit. Par exemple : <strong>Organisation (globale) → Département (sélectif) → Équipe (sélective) → Expérience</strong>. Utilisez le même ordre pour chaque expérience incluant ces groupes témoins.</div>

L'affectation à un groupe témoin interrompt les vérifications ultérieures des groupes témoins ainsi que l'allocation de l'expérience pour cette évaluation. Cela s'applique au groupe témoin et au groupe avec modifications publiées. Cela n'exclut pas le sujet des expériences non liées.

L'exposition au trafic de chaque groupe témoin s'applique au trafic éligible qui atteint cette étape. Par exemple, supposons qu'une expérience appartienne à un groupe témoin global de 1 % et à deux groupes témoins sélectifs de 1 %. Les parts attendues du trafic éligible initial sont :

| Étape | Part attendue du trafic éligible initial |
| --- | ---: |
| Groupe de rétention global | 1 % |
| Premier groupe de rétention sélectif | 0,99 % |
| Second groupe de rétention sélectif | 0,9801 % |
| Trafic restant | 97,0299 % |

Les effectifs réels varient en fonction de l'assignation aléatoire. Chaque part de rétention inclut les deux groupes de rétention. La répartition des variantes de l'expérience s'applique au trafic éligible restant.

<a id="holdout-requirements"></a>
<a id="experiment-requirements"></a>

## Exigences pour les Feature Flags Datadog {#requirements-for-datadog-feature-flags}

Pour les groupes de rétention qui utilisent des Feature Flags Datadog, les expériences incluses doivent :

- Utiliser les Feature Flags Datadog pour assigner des sujets de manière aléatoire.
- Utiliser le même type de sujet que le groupe de rétention.
- Utiliser un identifiant de sujet cohérent dans les expériences incluses dans le groupe de rétention. Voir [Types de sujets][1].
- Être des expériences A/B.

Attachez des groupes de rétention sélectifs pendant que les expériences sont à l'état de brouillon. Le groupe de rétention doit être en attente de démarrage ou dans sa période d'inclusion.

## Configurer un groupe de rétention {#set-up-a-holdout}

Créez le groupe de rétention avant de démarrer les expériences :

1. Accédez à {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Holdouts{{< /ui >}} dans Product Analytics et cliquez sur {{< ui >}}Create Holdout{{< /ui >}}.
1. Saisissez un {{< ui >}}Holdout name{{< /ui >}}. Si {{< ui >}}Managed by{{< /ui >}} s'affiche, sélectionnez {{< ui >}}Datadog (Managed){{< /ui >}}.
1. Sous {{< ui >}}Type{{< /ui >}}, sélectionnez {{< ui >}}Global{{< /ui >}} ou {{< ui >}}Selective{{< /ui >}}. Si {{< ui >}}Exposure source{{< /ui >}} s'affiche, sélectionnez {{< ui >}}Datadog{{< /ui >}}.
1. Définissez les dates de début et de fin pour le {{< ui >}}Experiment inclusion phase{{< /ui >}}. Laissez aux expériences incluses dans le groupe de rétention le temps de s'exécuter et de terminer leurs déploiements au cours de cette période.
1. Examinez les dates de début et de fin pour {{< ui >}}Analysis phase{{< /ui >}} et ajustez-les si nécessaire. L'analyse commence à la fin de l'inclusion ou après.
1. Définissez {{< ui >}}Holdout traffic exposure{{< /ui >}}. Cette part inclut les deux groupes de rétention.
1. Sélectionnez le {{< ui >}}Subject type{{< /ui >}} utilisé par les expériences, un {{< ui >}}Primary metric{{< /ui >}} et, éventuellement, {{< ui >}}Secondary metrics{{< /ui >}}. Examinez la [méthode d'analyse][2] sous {{< ui >}}Analysis settings{{< /ui >}}.
1. Cliquez sur {{< ui >}}Create Holdout{{< /ui >}}, examinez les paramètres, puis cliquez sur {{< ui >}}Confirm and Create Holdout{{< /ui >}}.
1. Pour un groupe de rétention sélectif, associez-le à des expériences à l'état de brouillon et définissez son ordre. Voir [Associer et ordonner des groupes de rétention sélectifs](#attach-and-order-selective-holdouts).

<a id="set-selective-holdout-order"></a>

### Associer et ordonner des groupes de rétention sélectifs {#attach-and-order-selective-holdouts}

Avant de démarrer l'expérience :

1. Ouvrez la page de configuration du brouillon d'expérience et localisez {{< ui >}}Holdout{{< /ui >}} dans la section {{< ui >}}Randomization{{< /ui >}}.
1. Utilisez {{< ui >}}Add Selective Holdout{{< /ui >}} pour sélectionner les groupes de rétention pour l'expérience.
1. Faites glisser les groupes de rétention sélectifs pour définir leur [ordre d'évaluation](#holdout-evaluation-order). Les modifications sont enregistrées automatiquement.
1. Examinez l'ordre et la part du trafic restant pour chaque groupe de rétention.

Les paramètres des groupes de rétention suivent ces règles :

- Un groupe de rétention global éligible reste en première position. Vous ne pouvez pas le supprimer ni le réorganiser depuis la configuration de l'expérience.
- Ajoutez, supprimez et réorganisez les groupes de rétention sélectifs pendant que l'expérience est à l'état de brouillon. Effectuez ces modifications avant de demander l'approbation pour la démarrer.

## Critères d'exposition {#exposure-criteria}

Un **enregistrement d'exposition** identifie l'expérience proposée à un sujet.

Pour l'analyse principale, une exposition est retenue à partir du moment où le traitement et le groupe témoin peuvent offrir des expériences différentes à un sujet. Compter les sujets avant ce point inclut des personnes dont les résultats ne peuvent pas encore être affectés par le changement. Cela peut diluer l'effet mesuré et rendre une différence plus difficile à détecter.

Une exposition est qualifiée pour l'analyse principale lorsque l'expérience associée est terminée et qu'une variante autre que le groupe témoin a été déployée. La première interaction d'un sujet avec le composant affecté est alors qualifiée d'exposition au groupe de rétention. Datadog enregistre cette exposition pour les deux groupes. Le groupe ayant reçu les changements déployés reçoit le changement, tandis que le groupe témoin conserve l'expérience témoin.

Par exemple, un groupe de rétention inclut une expérience qui modifie le parcours de commande. Un sujet peut ouvrir le parcours de commande pendant que l'expérience est toujours en cours. Les deux groupes de rétention voient l'ancien parcours de commande, donc cette exposition ne compte pas pour l'analyse principale. Une fois le nouveau parcours de commande déployé, la prochaine exposition du sujet à ce parcours est qualifiée. Les groupes de rétention peuvent recevoir des expériences différentes.

### Enregistrements d'exposition préliminaire et primaire {#preliminary-and-primary-exposure-records}

Datadog enregistre également les expositions aux groupes de rétention pour les expériences en cours. Ces enregistrements aident à confirmer que les données circulent et prennent en charge les vérifications précoces des problèmes d'affectation ou de journalisation.

La propriété d'exposition `holdout.should_include_in_holdout_analysis` est définie pour chaque exposition en fonction de l'état de l'expérience associée à ce moment-là :

- **`true`** : L'expérience associée était terminée et avait déployé une variante non témoin. Cette valeur s'applique aux deux groupes, y compris aux sujets qui restent sous contrôle.
- **`false`** : L'expérience associée ne remplissait pas ces conditions au moment où l'exposition s'est produite. Les deux groupes ont reçu l'expérience témoin de cette expérience.

L'analyse préliminaire utilise toutes les expositions aux groupes de rétention pendant l'inclusion, y compris celles marquées `false`.

L'analyse principale utilise uniquement les expositions avec `should_include_in_holdout_analysis = true`. Elle sélectionne la première exposition qualifiante de chaque sujet et exclut les enregistrements antérieurs où les deux groupes ont reçu l'expérience témoin. Cela concentre la comparaison sur les sujets dont les expériences pourraient différer et améliore la capacité à détecter un effet.

La période d'exposition et la période de mesure de la métrique sont différentes. Une exposition qualifiante peut se produire pendant l'inclusion ou l'analyse. L'analyse principale mesure **les données de la métrique uniquement pendant la phase d'analyse**. Un sujet exposé pour la première fois à un changement déployé en septembre peut donc contribuer aux données de la métrique pour une analyse d'octobre.

### Réduction de la variance {#variance-reduction}

L'analyse principale utilise [CUPED][7] lorsqu'il est activé dans les paramètres d'analyse. L'analyse préliminaire n'utilise pas CUPED.

## Interpréter les résultats {#interpret-results}

Utilisez l'analyse principale pour évaluer les changements combinés pendant la phase d'analyse. Voir [Phases des groupes de rétention](#holdout-phases) pour la distinction entre les résultats préliminaires et principaux.

Sous {{< ui >}}Combined effect of all shipped changes{{< /ui >}}, comparez le groupe ayant reçu les changements déployés avec le groupe témoin. Interprétez les résultats comme vous le feriez pour un résultat d'expérience. Voir [Lecture des résultats d'expérience][5] pour l'effet relatif et les intervalles de confiance, et [Diagnostics d'expérience][6] pour les vérifications de données.

Les résultats principaux deviennent disponibles après le début de la phase d'analyse et lorsqu'une exécution d'analyse traite les données de métriques de cette phase.

## Analyser les groupes de rétention avec vos propres données d'exposition {#analyze-holdouts-with-your-own-exposure-data}

Utilisez un [Modèle SQL d'exposition][3] pour analyser les groupes de rétention lorsque vous gérez la randomisation d'expérience en dehors de Datadog Feature Flags. Cela s'applique également lorsque vous utilisez Datadog Feature Flags avec votre propre journalisation dans l'entrepôt de données. Les phases des groupes de rétention et l'interprétation des résultats sont identiques. Le modèle fournit les enregistrements d'exposition pour l'analyse.

Si {{< ui >}}Ignore Datadog-hosted exposure data{{< /ui >}} est activé, sélectionnez {{< ui >}}Your exposure SQL model{{< /ui >}} lors de la création du groupe de rétention.

Configurez le [modèle d'exposition d'entrepôt](#warehouse-exposure-model), puis créez le groupe de rétention :

1. Accédez à {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Holdouts{{< /ui >}} et cliquez sur {{< ui >}}Create Holdout{{< /ui >}}.
1. Saisissez un {{< ui >}}Holdout name{{< /ui >}} et sélectionnez la manière dont les sujets sont affectés :
   - Pour une randomisation externe, sélectionnez {{< ui >}}Your flagging system (External){{< /ui >}} sous {{< ui >}}Managed by{{< /ui >}}. Saisissez le {{< ui >}}Holdout key{{< /ui >}} utilisé dans vos enregistrements d'exposition.
   - Pour Datadog Feature Flags avec une journalisation dans l'entrepôt de données, sélectionnez {{< ui >}}Datadog (Managed){{< /ui >}}, puis {{< ui >}}Your exposure SQL model{{< /ui >}} sous {{< ui >}}Exposure source{{< /ui >}}. Sélectionnez {{< ui >}}Global{{< /ui >}} ou {{< ui >}}Selective{{< /ui >}}.
1. Définissez les dates d'inclusion et d'analyse. Pour la randomisation externe, saisissez les {{< ui >}}Share of subjects in the holdout{{< /ui >}} et {{< ui >}}Control group share{{< /ui >}} utilisés par votre système. Pour Datadog Feature Flags, définissez {{< ui >}}Holdout traffic exposure{{< /ui >}}.
1. Sélectionnez {{< ui >}}Subject type{{< /ui >}}, puis {{< ui >}}Exposure SQL model{{< /ui >}} et les métriques à analyser. Vérifiez {{< ui >}}Analysis settings{{< /ui >}}.
1. Cliquez sur {{< ui >}}Create Holdout{{< /ui >}}, vérifiez les paramètres, puis cliquez sur {{< ui >}}Confirm and Create Holdout{{< /ui >}}.

Avec la randomisation externe, votre système affecte les sujets aux groupes et leur propose les expériences correspondantes.

Avec Datadog Feature Flags, enregistrez les champs de holdout à chaque exposition. Consultez [Enregistrer les expositions de Feature Flag dans votre propre magasin de données][9]. Si vous avez sélectionné {{< ui >}}Selective{{< /ui >}}, suivez les étapes de [Joindre et ordonner les holdouts sélectifs](#attach-and-order-selective-holdouts).

### Modèle d'exposition de l'entrepôt de données {#warehouse-exposure-model}

Le modèle doit renvoyer des enregistrements pour les groupes de contrôle et de changements déployés, en suivant les règles de [Critères d'exposition](#exposure-criteria). Ajoutez les champs de holdout à votre [Modèle SQL d'exposition][3].

Utilisez une requête sans les variables de modèle `{{experiment_key}}`, `{{experiment_keys}}`, or `{{allocation_key}}`. Datadog sélectionne les expositions de holdout avec les champs de holdout mappés.

Pour Datadog Feature Flags avec journalisation dans l'entrepôt de données, la requête peut renvoyer ces colonnes :

```sql
SELECT
    user_id,
    exposed_at,
    experiment_id,
    variant_id,
    holdout_key,
    holdout_assignment_group,
    should_include_in_holdout_analysis,
    allocation_key
FROM analytics.holdout_exposures
```

Conservez les mappages d'exposition standard et activez {{< ui >}}Add holdouts{{< /ui >}}. Sous {{< ui >}}Where are these experiments randomized?{{< /ui >}}, sélectionnez :

- {{< ui >}}Datadog Feature Flags{{< /ui >}} : Mappez les quatre colonnes de holdout dans le tableau suivant.
- {{< ui >}}Another provider{{< /ui >}} : Mappez {{< ui >}}Holdout key column{{< /ui >}} et {{< ui >}}Holdout assignment group column{{< /ui >}}. La requête doit renvoyer uniquement les [expositions qualifiantes](#exposure-criteria).

| Champ | Exemple de colonne | Valeur |
| --- | --- | --- |
| Colonne de clé de holdout | `holdout_key` | La clé de holdout enregistrée dans les événements d'exposition. |
| Colonne du groupe d'affectation du holdout | `holdout_assignment_group` | `status_quo` ou `all_shipped`. Convertissez les noms de groupe de votre système en ces valeurs dans la requête si nécessaire. |
| Colonne d'inclusion dans l'analyse de holdout | `should_include_in_holdout_analysis` | Requis pour Datadog Feature Flags. Une valeur booléenne : `true` si l'exposition était associée à une expérience terminée ayant déployé une variante autre que la variante de contrôle ; `false` sinon. Appliquez la même règle aux deux groupes. |
| Colonne de clé d'allocation | `allocation_key` | Requis pour Datadog Feature Flags. La clé d'allocation issue de l'événement d'exposition. |

Datadog utilise la clé de holdout et le groupe d'affectation pour identifier les enregistrements d'exposition de chaque groupe de holdout.

[1]: /fr/experiments/concepts/subject_types/
[2]: /fr/experiments/statistics/analysis_methods/
[3]: /fr/experiments/concepts/exposure_sql/
[5]: /fr/experiments/reading_results/
[6]: /fr/experiments/diagnostics/
[7]: /fr/experiments/statistics/cuped/
[8]: /fr/experiments/concepts/cumulative_impact/#why-naive-aggregation-overstates-impact
[9]: /fr/feature_flags/guide/record_exposures_in_your_own_data_store/