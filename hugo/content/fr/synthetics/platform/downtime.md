---
description: Suspendez l'exécution des tests Synthetic pendant les fenêtres de maintenance
  planifiées pour maintenir la précision des métriques de disponibilité et réduire
  les exécutions de tests inutiles.
further_reading:
- link: /synthetics/platform/settings/
  tag: Documentation
  text: Paramètres de Synthetic Monitoring
- link: /synthetics/browser_tests/
  tag: Documentation
  text: Configurer un test de navigateur
- link: /synthetics/api_tests/
  tag: Documentation
  text: Configurer un test API
- link: /synthetics/test_suites/
  tag: Documentation
  text: Collections de tests
- link: /api/latest/synthetics/#list-synthetics-downtimes
  tag: API
  text: API des downtimes Synthetics
title: Downtime planifié
---
## Présentation {#overview}

Le downtime planifié de Synthetic Monitoring vous permet de suspendre l'exécution des tests Synthetic pendant les fenêtres de maintenance planifiées. Contrairement à la [fonctionnalité de downtime pour les moniteurs][1], qui désactive les alertes mais permet aux tests de continuer à s'exécuter, le downtime planifié de Synthetic Monitoring arrête complètement l'exécution des tests. Cela permet de maintenir la précision de vos métriques de disponibilité et de performance et d'éviter les exécutions de tests inutiles ainsi que les coûts associés pendant les pannes prévues.

**Remarque** : toutes les références aux downtimes sur cette page s'appliquent uniquement à Synthetic Monitoring. Pour le fonctionnement des downtimes au niveau des moniteurs, consultez [Downtimes][1].

{{< img src="synthetics/settings/synthetics_downtimes_updated.png" alt="La page Downtimes dans Synthetic Monitoring Settings affichant une liste des downtimes configurés à gauche et une vue mensuelle du calendrier de leurs créneaux horaires planifiés à droite" style="width:100%;" >}}

Avec le downtime planifié de Synthetic Monitoring, vous pouvez :

- Suspendre les tests pendant les déploiements, les mises à jour d'infrastructure ou les pannes de services tiers.
- Empêcher les métriques de disponibilité et de performance d'être faussées par la maintenance planifiée.
- Réduire les coûts en arrêtant les exécutions de tests pendant les fenêtres de downtime connues.
- Appliquer un downtime à un test, à plusieurs tests ou à plusieurs suites de tests à la fois.
- Reprendre automatiquement les tests à la fin de la fenêtre de downtime.

## Créer un downtime {#create-a-downtime}

1. Accédez à [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Synthetic Monitoring & Testing{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][2] et cliquez sur {{< ui >}}Downtimes{{< /ui >}} dans la barre latérale gauche.
2. Cliquez sur {{< ui >}}\+ New Downtime{{< /ui >}}.
3. Saisissez un nom pour le downtime.
4. Définissez un ou plusieurs créneaux horaires pour prendre en charge des planifications récurrentes ou comportant plusieurs créneaux.
5. Sélectionnez les tests Synthetic auxquels le downtime s'applique.
6. Vous pouvez éventuellement attribuer des tags, un environnement ou des métadonnées d'équipe.
7. Cliquez sur {{< ui >}}Save{{< /ui >}}.

Les downtimes peuvent être enregistrés à l'état activé ou désactivé et modifiés à tout moment.

## Gérer les downtimes {#manage-downtimes}

La page {{< ui >}}Downtimes{{< /ui >}} fournit une vue sous forme de liste et de calendrier de tous les downtimes configurés. Utilisez le calendrier pour voir comment les créneaux horaires planifiés sont répartis sur le mois.

{{< img src="synthetics/settings/synthetics_downtimes_updated.png" alt="La page Downtimes dans Synthetic Monitoring Settings affichant une liste des downtimes configurés à gauche et une vue mensuelle du calendrier de leurs créneaux horaires planifiés à droite" style="width:90%;" >}}

Utilisez les filtres en haut de la page pour trouver des downtimes spécifiques :

- {{< ui >}}Tag{{< /ui >}} : Filtrer par tags associés.
- {{< ui >}}Environment{{< /ui >}} : Filtrer par environnement.
- {{< ui >}}Team{{< /ui >}} : Filtrer par équipe.
- {{< ui >}}Status{{< /ui >}} : Filtrer par état activé ou désactivé.

Pour modifier ou désactiver un downtime sans le supprimer, cliquez sur le menu à trois points à côté de la ligne correspondante.

## Appliquer un downtime aux tests {#apply-downtime-to-tests}

### Lors de la création d'un test {#during-test-creation}

Lors de la création d'un nouveau test Synthetic, vous pouvez associer un downtime existant depuis le formulaire de configuration du test :

1. Dans le formulaire de création de test, accédez à la section {{< ui >}}Downtimes{{< /ui >}}.
2. Cliquez sur {{< ui >}}Select downtimes{{< /ui >}} et choisissez un downtime existant.

Le test est automatiquement mis en pause pendant les créneaux horaires planifiés du downtime.

**Remarque** : vous ne pouvez pas créer de downtime depuis le formulaire de création de test. Pour en créer un, accédez à [{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Downtimes{{< /ui >}}][2].

{{< img src="synthetics/settings/add_downtime_to_test_2.png" alt="La section Downtimes dans le formulaire de création de test affichant le menu déroulant Select downtimes ouvert, avec la liste des downtimes disponibles et un lien Manage downtimes" style="width:90%;" >}}

### Depuis la page Tests ou Test Suites {#from-the-tests-or-test-suites-page}

Pour appliquer un downtime existant à plusieurs tests ou suites de tests à la fois :

1. Accédez à [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Synthetic Monitoring & Testing{{< /ui >}}][3].
2. Sélectionnez un ou plusieurs tests ou suites de tests à l'aide des cases à cocher.
3. Cliquez sur {{< ui >}}Add to Downtime{{< /ui >}} dans la barre d'actions groupées.
4. Sélectionnez un downtime existant dans la liste.

{{< img src="synthetics/settings/bulk_add_downtimes.png" alt="La page Tests de Synthetic Monitoring avec deux tests sélectionnés et le bouton Add to Downtime mis en surbrillance dans la barre d'actions groupées" style="width:90%;" >}}

## Autorisations {#permissions}

<!-- vale Datadog.words_case_sensitive = NO -->

Les downtimes possèdent leurs propres autorisations, distinctes des tests Synthetic et des paramètres par défaut :

- **Synthetics Downtime Read** (`synthetics_downtime_read`) : afficher les downtimes.
- **Synthetics Downtime Write** (`synthetics_downtime_write`) : créer, modifier et supprimer des downtimes.

Les [rôles gérés par Datadog][5] incluent les autorisations relatives aux downtimes :

| Rôle | Synthetics Downtime Read | Synthetics Downtime Write |
|------|--------------------------|---------------------------|
| Datadog Admin Role | {{< X >}} | {{< X >}} |
| Datadog Standard Role | {{< X >}} | {{< X >}} |
| Datadog Read Only Role | {{< X >}} | |

Si vous utilisez des [rôles personnalisés][6], ajoutez **Synthetics Downtime Read** et **Synthetics Downtime Write** aux rôles qui ont besoin d'accéder aux downtimes.

L'autorisation **Synthetics Downtime Read** donne également accès à la page {{< ui >}}Settings{{< /ui >}} de Synthetic Monitoring, où vous gérez les downtimes.

<div class="alert alert-warning">À partir du 31 janvier 2027, seules les autorisations <strong>Synthetics Downtime Read</strong> et <strong>Synthetics Downtime Write</strong> accorderont l'accès aux downtimes. D'ici là, les autorisations <strong>Synthetics Read</strong> et <strong>Synthetics Write</strong> accordent également l'accès. Si votre organisation utilise des rôles personnalisés, ajoutez-y les autorisations relatives aux downtimes avant le 31 janvier 2027 pour conserver l'accès aux downtimes.</div>

<!-- vale Datadog.words_case_sensitive = YES -->

### Restreindre l'accès {#restrict-access}

Utilisez le [contrôle d'accès granulaire][7] pour limiter les personnes pouvant consulter ou modifier un downtime en fonction des rôles, des équipes ou des utilisateurs individuels. Les downtimes prennent en charge deux niveaux d'accès :

- {{< ui >}}Viewer{{< /ui >}} : afficher le downtime et l'ajouter aux tests que vous pouvez modifier.
- {{< ui >}}Editor{{< /ui >}} : modifier ou supprimer le downtime, et y ajouter des tests ou en supprimer. Ces actions nécessitent également un accès {{< ui >}}Editor{{< /ui >}} à chaque test associé au downtime.

Les downtimes auxquels vous n'avez pas d'accès {{< ui >}}Viewer{{< /ui >}} vous sont masqués.

Pour restreindre l'accès à un downtime :

1. Ouvrez la section des autorisations du formulaire de downtime.
2. Cliquez sur {{< ui >}}Edit Access{{< /ui >}}.
  {{< img src="synthetics/settings/grace_2.png" alt="La section Permissions d'un formulaire affichant Unrestricted access, avec la description Everyone in my org has full access et un bouton Edit Access" style="width:100%;" >}}
3. Cliquez sur {{< ui >}}Restrict Access{{< /ui >}}.
4. Sélectionnez des équipes, des rôles ou des utilisateurs.
5. Cliquez sur {{< ui >}}Add{{< /ui >}}.
6. Sélectionnez le niveau d'accès que vous souhaitez associer à chacun d'eux.
7. Cliquez sur {{< ui >}}Done{{< /ui >}}.

### Accès requis pour chaque action {#access-required-for-each-action}

Les downtimes et les tests ont chacun leurs propres paramètres d'accès. Le tableau suivant répertorie l'accès requis pour chaque action, en plus des autorisations RBAC ci-dessus.

| Action | Accès au downtime | Accès au test |
|--------|-----------------|-------------|
| Afficher un downtime | Viewer | Aucun |
| Créer un downtime avec des tests | Aucun (nécessite `synthetics_downtime_write`) | Editor sur chaque test sélectionné |
| Modifier ou supprimer un downtime | Editor | Editor sur chaque test associé |
| Ajouter un test depuis le formulaire de downtime | Editor | Editor sur le test que vous ajoutez et sur chaque test associé |
| Supprimer un test depuis le formulaire de downtime | Editor | Editor sur chaque test associé |
| Ajouter un downtime depuis le formulaire de test | Viewer | Editor |
| Supprimer un downtime depuis le formulaire de test | None | Editor |

L'ajout d'un downtime à votre test ne nécessite pas d'accès aux autres tests déjà associés à ce downtime.

**Remarque** : La modification d'un downtime change le moment où ses tests associés s'exécutent. Si vous ne pouvez pas modifier l'un des tests associés, vous ne pouvez pas modifier ou supprimer le downtime. Demandez à un utilisateur disposant d'un accès {{< ui >}}Editor{{< /ui >}} à ce test de le supprimer du downtime, puis effectuez votre modification.

## Bonnes pratiques {#best-practices}

- Utilisez un étiquetage cohérent pour simplifier l'application des downtimes à des groupes de tests.
- Lorsque vous consultez le calendrier avec plusieurs downtimes configurés, filtrez les résultats selon un downtime spécifique pour éviter une vue surchargée.
- Pour les modèles de récurrence complexes, divisez les exigences en plusieurs créneaux horaires au sein du même downtime.

## Gérer les downtimes par programmation {#manage-downtimes-programmatically}

Vous pouvez créer, mettre à jour, lister et supprimer des downtimes de Synthetic Monitoring via la [Synthetics API][4]. Utilisez l'API pour intégrer la gestion des downtimes dans vos pipelines de déploiement ou vos scripts d'automatisation.

Pour gérer l'accès à un downtime par programmation, utilisez la [Restriction Policies API][8] avec le type de ressource `synthetics-downtime`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/monitors/downtimes/
[2]: https://app.datadoghq.com/synthetics/settings/downtimes
[3]: https://app.datadoghq.com/synthetics/tests
[4]: /fr/api/latest/synthetics/#list-synthetics-downtimes
[5]: /fr/account_management/rbac/#datadog-default-roles
[6]: /fr/account_management/rbac/#custom-roles
[7]: /fr/account_management/rbac/granular_access/
[8]: /fr/api/latest/restriction-policies/