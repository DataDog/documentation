---
aliases:
- /fr/llm_observability/improve/access_control/
description: Utilisez Data Access Control pour restreindre les projets Agent Observability,
  les configurations d'évaluateur et les prompts gérés associés aux applications à
  des équipes ou des rôles spécifiques.
further_reading:
- link: /account_management/rbac/data_access/
  tag: Documentation
  text: Data Access Control
- link: /llm_observability/data_governance/
  tag: Documentation
  text: Gouvernance des données
- link: /account_management/rbac/permissions/#access-management
  tag: Documentation
  text: Autorisations de gestion des accès
title: Data Access Control dans Agent Observability
---
## Présentation {#overview}

Les projets Agent Observability peuvent contenir des éléments sensibles, notamment des prompts de jeux de données et les sorties attendues, des traces issues d'exécutions d'expériences, des résultats d'évaluation et des traces en cours d'examen dans les files d'attente d'annotation. [Data Access Control][1] vous permet de restreindre un projet afin que seules les équipes ou les rôles que vous spécifiez puissent le voir.

Lorsqu'un projet est restreint, les utilisateurs en dehors des équipes ou des rôles auxquels vous avez accordé l'accès ne peuvent pas :

- Voir le projet, ou ses expériences hors ligne, jeux de données et files d'attente d'annotation, dans n'importe quelle vue de liste ou résultat de recherche
- Lire les enregistrements du jeu de données du projet, y compris les entrées et les sorties attendues
- Lire les métriques d'évaluation produites par les exécutions d'expériences du projet
- Lire les spans produits par ces exécutions, à l'exception des expériences hors ligne exécutées via le SDK (voir [Limitations](#limitations))
- Lire les files d'attente d'annotation du projet, y compris les traces en cours d'examen et les étiquettes qui leur sont appliquées
- Créer, modifier ou supprimer tout élément à l'intérieur du projet, même avec un ID obtenu précédemment

Les utilisateurs en dehors de ces équipes ou rôles reçoivent une réponse *non trouvé* lorsqu'ils ouvrent un lien direct vers le projet ou vers tout élément à l'intérieur de celui-ci.

Vous pouvez également restreindre les configurations d'évaluateur qui s'exécutent sur les traces d'une application et les prompts gérés associés à cette application. Voir [Restreindre les données à portée d'application](#restrict-application-scoped-data).

Les restrictions s'appliquent dans l'interface utilisateur Datadog et dans l'API. Les clés d'application sont soumises aux mêmes restrictions que l'utilisateur qui les possède.

## Prérequis {#prerequisites}

- Data Access Control est configuré pour votre organisation. Voir [Data Access Control][1].
- Vous disposez du rôle Datadog Admin, ou d'un autre rôle comportant l'autorisation [`user_access_manage` permission][2].
- Le projet ou l'application que vous souhaitez restreindre existe déjà dans Agent Observability.

## Restreindre un projet dans l'interface utilisateur {#restrict-a-project-in-the-ui}


1. Accédez à [Organization Settings > Access Control][3].
2. Dans la section {{< ui >}}Restricted Datasets{{< /ui >}}, cliquez sur {{< ui >}}New Policy{{< /ui >}}. Sur la page {{< ui >}}New Policy{{< /ui >}}, sélectionnez l'onglet {{< ui >}}Restricted Datasets{{< /ui >}}.
3. Sous {{< ui >}}Choose Data Scope{{< /ui >}}, sélectionnez {{< ui >}}Agent Observability{{< /ui >}} comme produit, puis sélectionnez le projet dans la liste des valeurs. La liste comporte deux groupes : vos projets et les applications qui envoient des traces à Agent Observability. Sélectionnez dans le groupe des projets.

    <div class="alert alert-warning"><ul><li>Saisir le nom du projet, même partiellement ou avec une faute de frappe, ne correspond à aucune donnée Offline Experiments. Le projet reste visible pour tout le monde et la restriction semble fonctionner.</li><li>Les projets déjà couverts par un autre Restricted Dataset n'apparaissent pas dans la liste. Un projet ne peut appartenir qu'à un seul Restricted Dataset à la fois.</li></ul></div>

4. Sous {{< ui >}}Designate Users with Access{{< /ui >}}, ajoutez les équipes ou les rôles qui doivent conserver l'accès au projet. Un maximum de 50 équipes ou rôles peut être associé à un seul Restricted Dataset.
5. Sous {{< ui >}}Name Policy{{< /ui >}}, saisissez un nom qui identifie le projet qu'il protège, par exemple `Offline Experiments - Fraud Detection`.
6. Enregistrez le jeu de données restreint.

**Remarque** : La clé de filtre peut être verrouillée. Agent Observability utilise une clé de tag, `ml_app`, pour les applications et les projets, et Data Access Control autorise une clé de tag par type de télémétrie. Si votre organisation possède déjà un jeu de données restreint pour Agent Observability, les nouveaux jeux de données réutilisent la même clé.

La restriction prend effet dès son enregistrement. Le projet ainsi que ses expériences hors ligne, jeux de données, enregistrements de jeux de données et files d'attente d'annotation sont immédiatement masqués, quelle que soit leur date de création. Les spans issus d'expériences hors ligne exécutées via le SDK constituent une exception. Voir [Limitations](#limitations).

## Restreindre un projet via l'API {#restrict-a-project-through-the-api}

Vous pouvez également créer une restriction avec l'[API Datasets][5] de Data Access Control. Le filtre de produit `ml_obs` utilise l'ID de projet comme valeur `ml_app` :

```json
{
  "data": {
    "type": "dataset",
    "attributes": {
      "name": "Offline Experiments - Fraud Detection",
      "product_filters": [
        {
          "product": "ml_obs",
          "filters": ["ml_app:3547f4ac-3af4-4733-9a70-8fe596e1e76d"]
        }
      ],
      "principals": ["team:f771276e-0847-4c24-a277-6744f8520bb4"]
    }
  }
}
```

## Restreindre les données à portée d'application {#restrict-application-scoped-data}

Les configurations d'évaluateur et les prompts gérés sont restreints par application plutôt que par projet. Pour les restreindre, créez un Restricted Dataset avec un filtre `ml_app` Agent Observability dont la valeur est le nom de l'application :

- Sur la page Access Control, sélectionnez l'application dans le groupe d'applications de la liste des valeurs.
- Sur la page Data Access Controls ou dans l'API Datasets, saisissez le nom de l'application comme valeur `ml_app`. La correspondance sur le nom de l'application n'est pas sensible à la casse.

Accordez l'accès aux équipes ou aux rôles qui doivent pouvoir accéder aux données de l'application, puis enregistrez le Restricted Dataset.

## Files d'attente d'annotation {#annotation-queues}

Une file d'attente d'annotation appartenant à un projet hérite de la restriction de ce projet. La restriction d'un projet masque ses files d'attente, les traces qu'elles contiennent pour examen, les étiquettes appliquées par les examinateurs et le schéma d'étiquetage de chaque file d'attente. Les utilisateurs extérieurs aux équipes ou aux rôles autorisés ne peuvent pas annoter, modifier ou supprimer une file d'attente, et ne peuvent pas exporter ses interactions annotées vers un jeu de données ou au format CSV.

Les [paramètres d'accès][7] propres à une file d'attente sont distincts : les restrictions sur l'examinateur et le responsable contrôlent qui peut annoter une file d'attente qu'un utilisateur peut déjà voir. Data Access Control détermine qui peut voir la file d'attente.

Chaque file d'attente d'annotation que vous créez doit appartenir à un projet. Les files d'attente créées avant l'entrée en vigueur de cette exigence peuvent ne pas avoir de projet. Voir [Limitations](#limitations).

## Configurations d'évaluateur {#evaluator-configs}

Les [configurations d'évaluateur][8], y compris les configurations personnalisées LLM-as-a-judge et les configurations d'évaluateur gérées, sont restreintes par application plutôt que par projet. Chaque configuration d'évaluateur cible une application et suit le Restricted Dataset dont la valeur `ml_app` est le nom de cette application. La correspondance sur le nom de l'application n'est pas sensible à la casse.

Les utilisateurs ne faisant pas partie des équipes ou des rôles autorisés ne peuvent pas afficher, modifier ou créer des configurations d'évaluateur qui ciblent un `ml_app` ou un projet restreint.

## Prompts gérés {#managed-prompts}

Les [prompts gérés][9] promus depuis [Prompt Tracking][11] conservent le nom de l'application issu de leurs spans suivis. Ils suivent le Restricted Dataset dont la valeur `ml_app` est ce nom d'application.

Les utilisateurs ne faisant pas partie des équipes ou des rôles autorisés ne peuvent pas lister, afficher, récupérer, résoudre, mettre à jour ou supprimer le prompt géré ou ses versions. Cette restriction s'applique dans l'interface utilisateur Datadog ainsi qu'aux opérations de l'API et du SDK Prompt Management. Un prompt restreint ne peut pas non plus être utilisé comme source dans une [composition de prompt][10] sans accès à ce prompt.

Les prompts créés directement dans l'interface utilisateur, l'API ou le SDK Prompt Management ne sont pas associés à une application. Ils ne peuvent pas être restreints avec Data Access Control. Pour créer un prompt géré associé à une application, commencez par suivre le prompt dans une application instrumentée, puis promouvez-le vers le registre des prompts gérés.

## Trouver l'ID d'un projet {#find-a-projects-id}

L'API Datasets utilise un ID de projet comme valeur `ml_app`, et non un nom de projet. Récupérez l'ID de projet depuis l'URL du projet dans Offline Experiments, ou depuis le champ `id` renvoyé par l'[Offline Experiments API][4] lorsque vous listez les projets.

## Accorder et révoquer l'accès {#grant-and-revoke-access}

Accordez l'accès en modifiant les équipes ou les rôles sur le Restricted Dataset. La suppression d'une équipe ou d'un rôle prend effet immédiatement. La suppression du Restricted Dataset supprime entièrement la restriction, et le projet redevient visible pour tous les membres de l'organisation ayant un accès en lecture à Agent Observability.

Être administrateur ne vous dispense pas d'une restriction. L'autorisation `user_access_manage` vous permet de créer et de modifier des Restricted Datasets, mais l'accès à un projet restreint suit uniquement l'appartenance aux équipes et aux rôles. Un administrateur qui ne fait pas partie d'une équipe ou d'un rôle autorisé voit le projet comme introuvable, exactement comme n'importe quel autre utilisateur.

## Limitations {#limitations}

- **Les spans provenant d'une exécution d'expérience via le SDK ne sont pas restreints par un Restricted Dataset sur le projet.** Ces spans sont attribués à l'application qui a exécuté l'expérience, et non au projet. Un Restricted Dataset sur le projet masque le projet et ses jeux de données, enregistrements de jeux de données et métriques d'évaluation, mais pas les entrées et sorties de ces spans. Pour restreindre également ces spans, ajoutez un second filtre pour la valeur `ml_app` de l'application au même Restricted Dataset.
- **Les configurations d'évaluateur suivent uniquement les jeux de données restreints qui filtrent sur `ml_app`.** Un filtre de Restricted Dataset sur toute autre clé de tag ne restreint pas les configurations d'évaluateur, même s'il restreint les traces de l'application.
- **Seuls les prompts gérés associés à une application peuvent être restreints.** Les prompts créés directement dans Prompt Management n'ont aucune valeur `ml_app` et restent visibles par toute personne disposant des autorisations Agent Observability requises, y compris lorsque les données Agent Observability en dehors des Restricted Datasets sont définies sur [Restricted][6].
- **Une file d'attente d'annotation qui n'appartient pas à un projet est visible par tous** ceux ayant un accès en lecture à Agent Observability, et aucun Restricted Dataset ne peut la masquer. Déplacez la file d'attente dans un projet, ou recréez-la dans un projet, pour la soumettre à une restriction.
- **Un projet sans Restricted Dataset est visible par tout le monde** disposant d'un accès en lecture à Agent Observability. Data Access Control est permissif par défaut, sauf si votre organisation attribue aux données d'Agent Observability situées en dehors des Restricted Datasets la mention [Restricted][6]. Un Restricted Dataset dont la valeur ne correspond à aucun projet ne restreint rien silencieusement. Confirmez chaque nouvelle restriction auprès d'un utilisateur extérieur aux équipes ou aux rôles autorisés.
- **Lorsque Agent Observability est configuré sur [Restricted][6], un projet n'est visible que si un Restricted Dataset indique son ID de projet.** Une valeur `ml_app` qui est un nom d'application n'accorde rien dans Offline Experiments, de sorte que le projet reste masqué pour tout le monde, y compris pour les équipes et les rôles sur vos autres Restricted Datasets. Consultez [Trouver l'ID d'un projet](#find-a-projects-id).
- **Les Restricted Datasets ne peuvent pas restreindre les métriques `ml_obs.*`.** Agent Observability génère des [métriques `ml_obs.*`][12], telles que des métriques de coût des spans, de jetons et d'évaluation, à partir de vos spans. Il s'agit de métriques standard, et [Data Access Control][1] ne prend en charge que les métriques personnalisées ; par conséquent, ni un Restricted Dataset Agent Observability ni un Restricted Dataset sur des métriques personnalisées ne les restreignent. Elles sont distinctes des métriques d'évaluation affichées pour les exécutions d'expériences d'un projet. Les utilisateurs qui peuvent interroger des métriques peuvent interroger les métriques `ml_obs.*` pour un `ml_app` restreint via l'API de métriques, les dashboards et les moniteurs.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/rbac/data_access/
[2]: /fr/account_management/rbac/permissions/#access-management
[3]: https://app.datadoghq.com/organization-settings/access-controls
[4]: /fr/llm_observability/guide/offline_experiments_api/
[5]: /fr/api/latest/datasets/
[6]: /fr/account_management/rbac/data_access/#strict-mode
[7]: /fr/llm_observability/investigate/annotation_queues/#managing-queue-access
[8]: /fr/llm_observability/investigate/evaluations/
[9]: /fr/llm_observability/configure/prompt_management/
[10]: /fr/llm_observability/configure/prompt_management/#reuse-prompts-with-composition
[11]: /fr/llm_observability/instrument/prompt_tracking/
[12]: /fr/llm_observability/investigate/metrics/