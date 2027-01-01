---
description: Découvrez comment créer des règles de ciblage et des listes réutilisables
  avec des filtres enregistrés et les appliquer à plusieurs indicateurs de fonctionnalité.
further_reading:
- link: /feature_flags/concepts/targeting_rules
  tag: Documentation
  text: Règles de ciblage et filtres
- link: /feature_flags/concepts/traffic_splitting
  tag: Documentation
  text: Répartition et randomisation du trafic
- link: /feature_flags/concepts/environments
  tag: Documentation
  text: Environnements
title: Filtres enregistrés
---
## Présentation {#overview}

Un **filtre enregistré** est un ensemble réutilisable de conditions de ciblage que vous définissez une fois et appliquez aux règles de ciblage de nombreux indicateurs de fonctionnalité. Au lieu de recréer les mêmes conditions sur chaque indicateur, vous gérez la logique à un seul endroit et vous la réutilisez partout où vous en avez besoin.

Lorsque vous mettez à jour un filtre enregistré, la modification se propage à chaque indicateur qui l'utilise. Cela rend les filtres enregistrés utiles pour la logique de ciblage que vous prévoyez de modifier au fil du temps ou de partager entre les équipes, comme une liste d'utilisateurs internes, un ensemble de comptes bêta ou une audience de déploiement régional.

## Types de filtres enregistrés {#saved-filter-types}

Datadog prend en charge ces types de filtres enregistrés :

| Type | Description |
|------|-------------|
| **Saved Rule** | Une règle de ciblage réutilisable construite à partir d'une ou plusieurs conditions, combinées par une logique `AND` ou `OR`. Utilisez cette option pour cibler selon plusieurs attributs, par exemple `country` **is one of** `US`, `CA` **and** `tier` **equals** `premium`. |
| **Saved List** | Une liste réutilisable de valeurs pour un seul attribut, évaluée avec **is one of** ou **is not one of**. Utilisez ceci pour le ciblage de type appartenance, tel qu'une liste d'identifiants utilisateur ou d'adresses e-mail. Vous pouvez importer les valeurs à partir d'un fichier CSV. |

Les filtres enregistrés contiennent uniquement des conditions d'attribut et ne peuvent pas être imbriqués ni référencer d'autres filtres enregistrés.

{{< img src="feature_flags/saved_filters/saved-filters-list.png" alt="La page répertoriant les filtres enregistrés dans les paramètres de Feature Flags, sous Saved Filters." style="width:100%;" >}}

## Créer un filtre enregistré {#create-a-saved-filter}

1. Dans **Feature Flags**, accédez à **Settings > Saved Filters** et cliquez sur **New Saved Filter**.
2. Indiquez un **Name** et une **Description** facultative.
3. Choisissez un **Filter type** :
   - **Saved Rule** : créez vos conditions dans l'éditeur de règles. Chaque condition utilise un attribut provenant du [contexte d'évaluation][1] de votre SDK, un opérateur et une ou plusieurs valeurs.
   - **Saved List** : indiquez l'attribut et ses valeurs. Vous pouvez saisir les valeurs directement ou les importer à partir d'un fichier CSV.
4. Cliquez sur **Save**.

{{< img src="feature_flags/saved_filters/create-saved-filter.png" alt="La fenêtre modale New Saved Filter affichant le sélecteur de type de filtre et l'éditeur de règles." style="width:60%;" >}}

Le filtre enregistré peut être appliqué à n'importe quel indicateur de votre organisation.

## Gérer les filtres enregistrés avec l'API {#manage-saved-filters-with-the-api}

Vous pouvez également créer et gérer des filtres enregistrés via l'API. Cela est utile lorsque vous migrez un grand nombre de conditions existantes depuis un autre système d'indicateurs de fonctionnalité ou de configuration à distance, dans lequel il serait peu pratique de recréer chaque filtre à la main.

| Opération | Requête |
|-----------|---------|
| Créer un filtre enregistré | `POST /api/v2/feature-flags/saved-filters` |
| Lister les filtres enregistrés | `GET /api/v2/feature-flags/saved-filters` |
| Obtenir un filtre enregistré | `GET /api/v2/feature-flags/saved-filters/{saved_filter_id}` |
| Mettre à jour un filtre enregistré | `PATCH /api/v2/feature-flags/saved-filters/{saved_filter_id}` |
| Archiver un filtre enregistré | `POST /api/v2/feature-flags/saved-filters/{saved_filter_id}/archive` |
| Désarchiver un filtre enregistré | `POST /api/v2/feature-flags/saved-filters/{saved_filter_id}/unarchive` |

Toutes les requêtes s'authentifient avec une clé d'API et une clé d'application. Les opérations d'écriture nécessitent un accès en écriture aux indicateurs de fonctionnalité. Les corps de requête et de réponse utilisent le format de document JSON:API, avec les champs du filtre sous `data.attributes`. Pour les schémas complets, consultez la [référence de l'API Feature Flags][4].

Pour créer une règle enregistrée :

```shell
curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v2/feature-flags/saved-filters" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{
    "data": {
      "type": "saved-filters",
      "attributes": {
        "name": "Premium users",
        "description": "Accounts on the premium tier",
        "creation_type": "RULES",
        "targeting_rules": [
          {
            "conditions": [
              {
                "operator": "ONE_OF",
                "attribute": "user.tier",
                "value": ["premium"]
              }
            ]
          }
        ]
      }
    }
  }'
```

Utilisez `"creation_type": "LIST"` pour créer une liste enregistrée au lieu d'une règle enregistrée. Une requête réussie renvoie `201` avec le nouveau filtre, notamment le `id` auquel vous faites référence dans les règles de ciblage d'un indicateur.

### Importer des filtres en masse {#import-filters-in-bulk}

Lorsque vous automatisez par script l'importation de nombreux filtres, prévoyez ce qui suit :

- **Les noms des filtres doivent être uniques.** La création d'un filtre dont le nom est déjà utilisé renvoie `409`. Si une importation partielle échoue en cours de route, listez les filtres existants et ignorez ceux qui ont déjà été créés plutôt que de réessayer chaque requête.
- **Utilisez `migration_metadata` pour rendre les imports répétables.** Cet attribut facultatif accepte du JSON arbitraire et est renvoyé par les opérations de création et de liste. Stockez l'identifiant utilisé par votre système source pour chaque condition, puis faites correspondre celui-ci pour détecter ce que vous avez déjà importé.
- **Les filtres enregistrés ne peuvent pas faire référence à d'autres filtres enregistrés.** L'inclusion d'une référence de filtre enregistré dans les conditions d'un autre filtre renvoie `400`. Si votre système source compose des conditions à partir d'autres conditions, aplatissez-les en conditions d'attribut avant l'importation. Un filtre enregistré peut être référencé à partir des règles de ciblage d'un indicateur de fonctionnalité et des règles de ciblage du protocole d'expérience.

## Réutiliser un filtre enregistré dans une règle de ciblage {#reuse-a-saved-filter-in-a-targeting-rule}

Après avoir créé un filtre enregistré, référencez-le lors de la configuration des règles de ciblage d'un indicateur :

1. Accédez à **Feature Flags** et sélectionnez votre flag.
2. Sélectionnez l'environnement dont vous souhaitez modifier les règles.
3. Ajoutez ou modifiez une règle de ciblage, puis cliquez sur **Add > Add Saved Filter**.
4. Sélectionnez le filtre enregistré que vous souhaitez appliquer.

{{< img src="feature_flags/saved_filters/add-saved-filter-to-rule-2.png" alt="Le menu Add dans une règle de ciblage, affichant l'option Add Saved Filter." style="width:75%;" >}}

Vous pouvez combiner un filtre enregistré avec d'autres conditions dans la même règle. Pour plus de détails sur la façon dont les règles de ciblage sont évaluées, consultez [Règles de ciblage et filtres][2].

## Modifier un filtre enregistré et appliquer les modifications {#edit-a-saved-filter-and-apply-changes}

Pour modifier un filtre enregistré, ouvrez-le depuis **Settings > Saved Filters** et mettez à jour son nom, sa description ou ses conditions.

Lorsque vous enregistrez des modifications apportées aux conditions d'un filtre, la mise à jour s'applique à chaque indicateur activé qui utilise le filtre. Ces indicateurs commencent immédiatement à utiliser la logique mise à jour pour les évaluations. Pour voir quels indicateurs sont affectés, examinez la liste **Flags** dans le panneau du filtre avant d'enregistrer.

{{< img src="feature_flags/saved_filters/saved-filter-panel.png" alt="Le panneau latéral du filtre enregistré affichant ses conditions et la liste des indicateurs qui l'utilisent." style="width:85%;" >}}

<div class="alert alert-info">
Une seule modification peut changer le comportement de ciblage sur de nombreux indicateurs à la fois.
</div>

## Autorisations et approbations {#permissions-and-approvals}

La modification des filtres enregistrés nécessite un accès en écriture aux indicateurs de fonctionnalité. Les paramètres de gouvernance sur les indicateurs qui utilisent un filtre peuvent bloquer certaines modifications :

- **Restrictions d'autorisation sur les indicateurs et environnements en aval** : pour modifier les conditions d'un filtre enregistré, vous avez besoin d'un accès Editor à chaque indicateur qui utilise le filtre, y compris les indicateurs archivés. Vous avez également besoin d'un accès Editor à chaque environnement où ces indicateurs l'utilisent. Pour plus d'informations, consultez [Autorisations d'environnement][3].
- **Approbations des modifications des indicateurs en aval** : si un filtre enregistré est utilisé par des indicateurs dont les modifications nécessitent une approbation, les modifications apportées au filtre sont bloquées jusqu'à ce que ces exigences soient satisfaites. Cela permet d'éviter qu'une modification de filtre en amont ne contourne l'approbation sur les indicateurs qui en dépendent.

## Archiver un filtre enregistré {#archive-a-saved-filter}

Lorsqu'un filtre enregistré n'est plus nécessaire, archivez-le depuis son panneau. Un filtre archivé :

- Est masqué de la liste Saved Filters par défaut.
- Ne peut plus être modifié.
- Ne peut être associé à aucun indicateur supplémentaire.

Les indicateurs qui utilisent déjà le filtre continuent de fonctionner. Vous pouvez désarchiver un filtre à tout moment pour le modifier ou le réutiliser.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/concepts/targeting_rules/#filters-and-evaluation-context
[2]: /fr/feature_flags/concepts/targeting_rules/
[3]: /fr/feature_flags/concepts/permissions/#environment-permissions
[4]: /fr/api/latest/feature-flags/