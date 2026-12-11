---
description: Définir un jeu de données restreint pour le contrôle d'accès
further_reading:
- link: /data_security/
  tag: Documentation
  text: Réduction des risques liés à vos données
is_public: true
title: Data Access Control
---
## Présentation {#overview}

Vos données dans Datadog peuvent contenir des données sensibles et doivent être traitées avec précaution. Si vous ingérez des données sensibles dans Datadog, Data Access Control permet aux administrateurs et aux gestionnaires d'accès au sein d'une organisation Datadog de réguler l'accès à ces données. Utilisez Data Access Control pour identifier les données sensibles avec une requête et en réserver l'accès à des [Teams][1], des [Roles][2] ou des [agents Bits AI](#agents) pris en charge spécifiques.

Lorsque vous définissez un _jeu de données restreint_, toutes les données situées dans la limite de ce jeu de données sont restreintes. Les données situées en dehors de tout jeu de données restreint restent non restreintes et accessibles aux utilisateurs disposant des autorisations appropriées. Data Access Control fournit une interface intuitive qui permet aux gestionnaires d'accès d'accorder l'accès aux données sensibles contenues dans les jeux de données uniquement aux utilisateurs autorisés.

## Prérequis {#prerequisites}

### Configurer les contrôles d'accès {#configure-access-controls}

Data Access Control s'appuie sur la configuration de contrôle d'accès Datadog existante de votre organisation. Configurez d'abord les [Access Controls][3] avant de configurer Data Access Control.

### Taguer les données entrantes {#tag-incoming-data}

Data Access Control repose sur des tags et des attributs dans vos données qui peuvent être utilisés pour définir une limite d'accès. Si vous n'avez pas défini de tags, consultez la section [Débuter avec les tags][4] avant de configurer Data Access Control.

## Configurer l'accès aux données {#configure-data-access}

Data Access Control vous permet de créer un jeu de données restreint, en spécifiant les données auxquelles seules les équipes, les rôles ou les agents désignés peuvent accéder.

Pour afficher tous vos jeux de données restreints, accédez à [Organization Settings][6]. Dans le volet de gauche, sous l'en-tête {{< ui >}}Access{{< /ui >}}, sélectionnez [Access Control][7]. Cette action ouvre l'onglet {{< ui >}}Data Access Control{{< /ui >}}, qui comporte trois sections :

- {{< ui >}}Restricted Datasets{{< /ui >}} : les jeux de données restreints de votre organisation, avec les équipes ou les rôles qui peuvent accéder à chacun d'eux et les données que chacun couvre.
- {{< ui >}}Unrestricted User Groups{{< /ui >}} : les équipes et les rôles disposant d'un [accès sans restriction](#unrestricted-user-groups) à un type de télémétrie.
- {{< ui >}}Data Hidden by Default{{< /ui >}} : les types de télémétrie pour lesquels les [données en dehors d'un jeu de données restreint](#strict-mode) sont masquées par défaut.

### Créer un jeu de données restreint {#create-a-restricted-dataset}

Vous pouvez créer jusqu'à 100 jeux de données restreints avec le forfait Enterprise et jusqu'à 10 avec les autres forfaits. Les clients Enterprise qui définissent un type de télémétrie sur [Restricted](#strict-mode) peuvent créer jusqu'à 1 000 jeux de données restreints.

Pour créer un jeu de données restreint :

1. Connectez-vous en tant qu'utilisateur disposant du rôle Datadog Admin ou d'un rôle doté de l'[`user_access_manage` autorisation][5].
1. Accédez à [Organization Settings][6].
1. Dans le volet de gauche, sous {{< ui >}}Access{{< /ui >}}, sélectionnez [Access Control][7].
1. Dans la section {{< ui >}}Restricted Datasets{{< /ui >}}, cliquez sur {{< ui >}}New Policy{{< /ui >}}.

    {{< img src="/account_management/rbac/restricted_dataset-4.png" alt="La page New Policy avec l'onglet Restricted Datasets sélectionné et un onglet Unrestricted User Groups à côté, affichant les champs Choose Data Scope, Designate Users with Access et Name Policy.">}}

1. Sous {{< ui >}}Choose Data Scope{{< /ui >}}, définissez les données à restreindre :
    1. À côté de {{< ui >}}In Product{{< /ui >}}, sélectionnez un produit. Voir [Types de télémétrie pris en charge](#supported-telemetry).
    1. À côté de {{< ui >}}Tagged{{< /ui >}}, sélectionnez une clé de tag et une ou plusieurs valeurs. Un jeu de données restreint peut inclure jusqu'à 10 paires clé:valeur. Si vous en avez besoin de plus, créez un jeu de données restreint supplémentaire.
    1. (Facultatif) Pour ajouter un autre produit au même jeu de données, cliquez sur {{< ui >}}New Product{{< /ui >}}.
1. Sous {{< ui >}}Designate Users with Access{{< /ui >}}, sélectionnez les équipes, les rôles ou les agents qui peuvent accéder aux données. Les agents sont répertoriés sous Agents and Automated Processes. Les utilisateurs qui ne sont pas membres de ces groupes ne peuvent pas accéder aux données. Vous pouvez ajouter jusqu'à 50 équipes, rôles ou agents à un jeu de données restreint.
1. Sous {{< ui >}}Name Policy{{< /ui >}}, saisissez un nom descriptif qui aide les utilisateurs à comprendre quelles données le jeu de données contient.
1. Enregistrez la politique.

### Types de télémétrie pris en charge {#supported-telemetry}

- Traces Agent Observability, Experiments, Datasets, Annotation Queues, Evaluator Configs et prompts gérés
- Traces APM
- Coûts du cloud
- Métriques personnalisées
    - **Remarque :** Les métriques standard ne sont pas prises en charge.
- Problèmes de Error Tracking
- Event Management
- Logs
- Sessions RUM
- Signaux de sécurité (signaux Cloud SIEM et Workload Protection)
- Informations sur le référentiel Software Delivery (dans les pipelines CI Visibility)
- Événements de l'agent Workload Protection

Les éléments suivants sont disponibles en préversion sur demande :
- Database Monitoring
- Hosts
- Processes
- Containers
- Résultats de sécurité (résultats Cloud Security, Code Security, Workload Protection et App and API Protection)
- Serverless

## Configuration avancée {#advanced-configuration}

### Données ne figurant pas dans un jeu de données restreint {#strict-mode}

Chaque type de télémétrie dispose d'un paramètre qui contrôle qui peut consulter les données en dehors d'un jeu de données restreint. Les types de télémétrie définis sur {{< ui >}}Restricted{{< /ui >}} apparaissent dans la section {{< ui >}}Data Hidden by Default{{< /ui >}} de la page [Access Control][7]. Si aucun type de télémétrie n'est défini sur {{< ui >}}Restricted{{< /ui >}}, la section affiche {{< ui >}}All Products Unrestricted{{< /ui >}}.

{{< ui >}}Unrestricted{{< /ui >}} (par défaut)
: Les données qui ne figurent pas dans un jeu de données restreint, ainsi que les données non taguées, sont visibles par tous les utilisateurs disposant des autorisations appropriées.

{{< ui >}}Restricted{{< /ui >}}
: Les données en dehors d'un jeu de données restreint ne sont visibles que par les utilisateurs ayant un accès explicite. Les utilisateurs ne peuvent voir les données de ce type de télémétrie que s'ils ont accès à un jeu de données restreint ou s'ils disposent d'un [accès sans restriction](#unrestricted-user-groups).

Le paramètre {{< ui >}}Restricted{{< /ui >}} aide à protéger les données sensibles lorsque :
- Un étiquetage incohérent de la télémétrie pourrait laisser des enregistrements sensibles visibles avec le paramètre {{< ui >}}Unrestricted{{< /ui >}}.
- De nouvelles valeurs de tag sont ajoutées fréquemment, et vous ne pouvez pas garantir qu'un jeu de données restreint existant correspond à chaque nouvelle valeur.
- La posture de Compliance nécessite une position de refus par défaut pour un type de télémétrie.

Un type de télémétrie doit avoir au moins un jeu de données restreint avant que vous puissiez le définir sur {{< ui >}}Restricted{{< /ui >}}. Cela évite toute perte d'accès involontaire. Si vous supprimez tous les jeux de données restreints pour un type de télémétrie défini sur {{< ui >}}Restricted{{< /ui >}}, seules les équipes, les rôles et les agents disposant d'un [accès sans restriction](#unrestricted-user-groups) conservent l'accès. Pour restaurer l'accès pour d'autres utilisateurs, accordez-leur l'accès via un nouveau jeu de données restreint ou rétablissez le type de télémétrie sur {{< ui >}}Unrestricted{{< /ui >}}.

Les jeux de données restreints ne peuvent pas être partagés entre les paramètres {{< ui >}}Unrestricted{{< /ui >}} et {{< ui >}}Restricted{{< /ui >}}. Chaque jeu de données appartient à un seul paramètre.

**Avant de définir un type de télémétrie sur {{< ui >}}Restricted{{< /ui >}}**, identifiez toutes les données de ce type de télémétrie qui ne sont _pas_ dans un jeu de données restreint. Après avoir enregistré la modification, ces données sont masquées pour les utilisateurs ne disposant pas d'un [accès sans restriction](#unrestricted-user-groups). Consultez la section {{< ui >}}Restricted Datasets{{< /ui >}} sur la page [Access Control][7] pour confirmer la couverture.

Pour modifier le paramètre d'un type de télémétrie, vous devez disposer de l'[`user_access_manage` autorisation][5].

1. Accédez à [Access Control][7].
1. Dans la section {{< ui >}}Data Hidden by Default{{< /ui >}}, cliquez sur {{< ui >}}Add New{{< /ui >}}.

### Accès sans restriction {#unrestricted-user-groups}

Certains utilisateurs, tels que les administrateurs à privilèges élevés ou les équipes d'observabilité centrale ayant accès aux données de toute l'organisation, ont besoin d'une visibilité complète sur un type de télémétrie, indépendamment des jeux de données restreints. Plutôt que d'ajouter ces utilisateurs individuellement à chaque jeu de données restreint, vous pouvez accorder à leur équipe ou à leur rôle un _unrestricted access_ pour un type de télémétrie spécifique. Vous pouvez également accorder un accès sans restriction à un agent Bits AI pris en charge.

Une équipe, un rôle ou un agent disposant d'un accès sans restriction pour un type de télémétrie voit toutes les données de ce type de télémétrie, indépendamment des limites des jeux de données restreints ou du paramètre pour les données ne figurant pas dans un jeu de données restreint. L'accès sans restriction est accordé aux équipes, aux rôles ou aux agents (et non aux utilisateurs individuels) et est configuré par type de télémétrie. Par exemple, un rôle peut avoir un unrestricted access aux Logs sans affecter l'accès à RUM. Pour accorder à un agent un accès sans restriction à plusieurs types de télémétrie, ajoutez-le séparément à chaque type de télémétrie.

Pour accorder un accès sans restriction :

1. Accédez à [Access Control][7].
1. Cliquez sur {{< ui >}}New Policy{{< /ui >}}, puis sélectionnez l'onglet {{< ui >}}Unrestricted User Groups{{< /ui >}}.
1. Sous {{< ui >}}Designate User Groups{{< /ui >}}, ajoutez les équipes, les rôles ou les agents.
1. Sous {{< ui >}}Choose Content Scope{{< /ui >}}, sélectionnez {{< ui >}}Data{{< /ui >}}, {{< ui >}}Assets{{< /ui >}} ou {{< ui >}}Infrastructure{{< /ui >}}. À côté de {{< ui >}}Users can always view{{< /ui >}}, sélectionnez un ou plusieurs types de télémétrie.
1. Enregistrez la politique. 

La section {{< ui >}}Unrestricted User Groups{{< /ui >}} répertorie ces équipes, rôles et agents, ainsi que les types de télémétrie qu'ils peuvent consulter.

**Remarque :** Un accès sans restriction permet à un agent de lire toutes les données de ce type de télémétrie, y compris les données des jeux de données restreints créés ultérieurement. Lorsqu'un agent n'a besoin que de certaines données restreintes, ajoutez-le plutôt aux jeux de données restreints spécifiques. Réservez l'accès sans restriction aux agents dont le travail nécessite chaque enregistrement d'un type de télémétrie, et examinez régulièrement la section {{< ui >}}Unrestricted User Groups{{< /ui >}}.

L'accès sans restriction fonctionne particulièrement bien avec le paramètre {{< ui >}}Restricted{{< /ui >}} car il permet aux administrateurs désignés de continuer à travailler sans être ajoutés à chaque jeu de données.

**Remarque :** D'autres méthodes de contrôle d'accès (telles que les [Logs Restriction Queries][11] et les [autorisations][3]) s'appliquent toujours aux équipes, rôles et agents disposant d'un accès sans restriction.

## Contraintes d'utilisation {#usage-constraints}

Après avoir activé Data Access Control, Datadog désactive ou limite d'autres fonctionnalités pour contrôler l'accès aux données sensibles. Consultez la liste des fonctionnalités affectées ci-dessous pour voir comment elles sont restreintes.

### Real User Monitoring (RUM) {#real-user-monitoring-rum}

#### Session Replay : Rétention étendue{#session-replay-extended-retention}
Par défaut, les données Session Replay sont conservées pendant 30 jours. Pour étendre la rétention à 15 mois, vous pouvez activer la rétention étendue sur des sessions Replay individuelles. Lorsque vous créez un jeu de données restreint pour RUM, Datadog désactive l'option de rétention étendue.

#### Session Replay : Playlists{#session-replay-playlists}

Les playlists sont des collections de Session Replays que vous pouvez agréger dans une structure de type dossier. Lorsque vous créez un jeu de données restreint pour RUM, Datadog désactive les playlists Session Replay.

### Logs {#logs}
Data Access Control est distinct de la fonctionnalité [Logs RBAC permissions][11] existante, également appelée requêtes de restriction de logs. Datadog recommande d'utiliser une solution unique pour restreindre les données de logs. Si vous limitez l'accès des utilisateurs à l'aide de Data Access Control et des requêtes de restriction de logs, les deux ensembles de restrictions s'appliquent.

### Monitors {#monitors}
Les utilisateurs peuvent créer monitors qui interrogent et alertent sur la télémétrie active. Bien que l'utilisateur ne puisse interroger directement que les données auxquelles il est autorisé à accéder, le monitor fonctionne en tant qu'utilisateur système ayant un accès complet aux données.

Si vous êtes préoccupé par l'accès non autorisé aux données via les monitors, Datadog vous recommande de suivre les monitors créés par vos utilisateurs. Ensuite, restreignez l'accès à la création de monitors qui lisent des données sensibles.

### Informations sur le dépôt Software Delivery (pipelines CI Visibility) {#software-delivery-repository-info-ci-visibility-pipelines}

* **Télémétrie prise en charge** : Seuls les CI Visibility pipelines sont pris en charge. Les tests Test Optimization ne sont pas pris en charge.
* **CI Logs** : Les CI Logs sont stockés dans le produit Log Management. Pour restreindre l'accès aux CI Logs, créez un jeu de données Logs.
* **Tags de jeu de données pris en charge** : Seuls les tags suivants sont pris en charge :
  * `@git.repository_url`
  * `@git.repository.id`
  * `@git.repository.id_v2`
  * `@gitlab.groups`

### Agent Observability {#agent-observability}

* **Télémétrie prise en charge** :
  * Traces, avec n'importe quel tag.
  * Expériences, jeux de données et files d'attente d'annotation, restreints par projet. Un filtre `ml_app` défini sur un ID de projet masque ce projet ainsi que ses expériences, jeux de données, enregistrements de jeux de données, spans, métriques d'évaluation et files d'attente d'annotation des vues de liste, de la recherche et des liens directs. Une file d'attente d'annotation qui n'appartient pas à un projet ne peut pas être restreinte. Consultez [Data Access Control in Agent Observability][14].
  * Configurations d'évaluateur, restreintes par application. Un filtre `ml_app` défini sur un nom d'application empêche les utilisateurs en dehors des équipes ou des rôles autorisés de visualiser, modifier ou créer des configurations d'évaluateur ciblant cette application. Les filtres sur d'autres clés de tag ne restreignent pas les configurations d'évaluateur. Consultez [Data Access Control in Agent Observability][14].
  * Prompts gérés, restreints par application. Un filtre `ml_app` défini sur un nom d'application empêche les utilisateurs en dehors des équipes ou des rôles autorisés d'accéder aux prompts gérés associés à cette application ou de les modifier. Les prompts créés directement dans la gestion des prompts n'ont aucune association d'application et ne peuvent pas être restreints. Consultez [Data Access Control in Agent Observability][14].
* **Non pris en charge** : un jeu de données restreint Agent Observability ne restreint pas les métriques `ml_obs.*`, telles que les métriques de coût des spans, de jetons et d'évaluation. Comme il s'agit de métriques standard plutôt que de Custom Metrics, un jeu de données restreint portant sur les Custom Metrics ne peut pas non plus les restreindre. Elles sont distinctes des métriques d'évaluation des exécutions d'expériences, qu'une restriction de projet masque. Les utilisateurs qui peuvent effectuer des requêtes sur les métriques peuvent aussi effectuer des requêtes sur les métriques `ml_obs.*` d'un `ml_app` restreint via l'API des métriques, les dashboards et les moniteurs. Consultez [Data Access Control in Agent Observability][14].
* **OpenTelemetry** : Lors de l'utilisation de [l'instrumentation OpenTelemetry][13], certaines données envoyées à Agent Observability peuvent également être écrites dans les APM traces, ainsi que dans les métriques et les monitors. Si vous protégez des données sensibles avec un jeu de données restreint sur Agent Observability, envisagez également de configurer des jeux de données restreints sur APM, métriques ou monitors avec des limites de données correspondantes.


## Sélectionnez des tags pour l'accès {#select-tags-for-access}

Chaque jeu de données restreint peut contrôler l'accès à plusieurs types de données, comme les métriques. Vous êtes libre d'utiliser les mêmes tags ou des tags différents pour plusieurs types de télémétrie. Au sein de chaque type de télémétrie, vous devez utiliser un _seul_ tag ou attribut pour définir votre stratégie d'accès.

Si vous avez trop de combinaisons de tags ou d'attributs pour respecter ces contraintes, envisagez de [revisiter votre tagging][4] afin de définir un nouveau tag qui reflète mieux votre stratégie d'accès.

### Exemple pris en charge {#supported-example}

#### jeu de données restreint 1 {#restricted-dataset-1}
- Type de télémétrie : RUM
   - Filtres : `@application.id:ABCD`

#### jeu de données restreint 2 {#restricted-dataset-2}
* Type de télémétrie : RUM
    * Filtres : `@application.id:EFGH`
* Télémétrie type: Custom Metrics
    * Filtres : `env:prod`

### Exemple non pris en charge {#not-supported-example}

#### jeu de données restreint 1: {#restricted-dataset-1-1}
* Type de télémétrie : RUM
    * Filtres : `@application.id:ABCD`

#### jeu de données restreint 2: {#restricted-dataset-2-1}
* Type de télémétrie : RUM
    * Filtres : `env:prod`

Jeu de données restreint 1 utilise `@application.id` comme tag pour les données RUM, ainsi un nouveau jeu de données restreint ne peut pas changer pour un tag différent. Envisagez plutôt de reconfigurer le jeu de données restreint 2 pour qu'il utilise `@application.id`, ou de modifier tous vos jeux de données restreints contenant des données RUM afin qu'ils utilisent un autre tag.

### Exemple non pris en charge {#not-supported-example-1}

#### Jeu de données restreint 1 : {#restricted-dataset-1-2}
* Type de télémétrie : RUM
    * Filtres : `@application.id:ABCD`

#### Jeu de données restreint 2 : {#restricted-dataset-2-2}
* Type de télémétrie : RUM
    * Filtres : `@application.id:IJKL` `env:prod`

Cet exemple utilise correctement le tag `@application.id` pour RUM, comme cela a été fait pour le jeu de données restreint 1. Cependant, la règle veut qu'il n'y ait qu'un seul tag par type de télémétrie. Envisagez plutôt de créer un jeu de données restreint avec _soit_ `application.id` soit `env`, ou identifiez un tag différent qui combine mieux ces attributs.

## Bonnes pratiques {#best-practices}

### Stratégie d'accès {#access-strategy}

Avant de configurer Data Access Control, il est important d'évaluer votre stratégie d'accès. Pensez à consulter [Réduire les risques liés aux données][8] lorsque vous réfléchissez à votre stratégie d'accès. Supprimer ou réduire les données inutiles ou sensibles avant qu'elles n'atteignent Datadog réduit le besoin de configuration d'accès supplémentaire.

#### Protéger les données sensibles connues {#protecting-known-sensitive-data}

Si vous avez déjà identifié les données qui doivent être protégées, vous pouvez élaborer votre configuration de Data Access Control uniquement autour de ces données spécifiques. Cela garantit que les données non sensibles sont généralement accessibles à vos utilisateurs, leur permettant de collaborer et de comprendre les problèmes ou incidents en cours.

Par exemple, si vous avez une seule application instrumentée avec Real User Monitoring (RUM) et capturant des entrées sensibles des utilisateurs, envisagez de créer un jeu de données restreint uniquement pour cette application :
* {{< ui >}}Name dataset:{{< /ui >}} Restricted RUM data
* {{< ui >}}Select data to be included in this Dataset:{{< /ui >}}
    * Type de télémétrie : RUM
        * Filtres : `@application.id:<rum-app-id>`
* {{< ui >}}Grant access:{{< /ui >}}
    * Équipes ou rôles des utilisateurs pouvant voir ces données RUM

Cet exemple de configuration protégerait les données RUM de cette application et maintiendrait les autres données de cette application accessibles aux utilisateurs existants de votre organisation.

#### Protéger toutes les données d'un service {#protecting-all-data-from-a-service}

Si vous cherchez plutôt à protéger les données d'un service spécifique, vous pouvez élaborer votre configuration de Data Access Control autour du `service:` tag.

Par exemple, si vous avez un service `NewService` instrumenté avec Real User Monitoring (RUM) et capturant des entrées sensibles des utilisateurs, envisagez de créer un jeu de données restreint uniquement pour cette application :

* {{< ui >}}Name Dataset:{{< /ui >}} Restricted NewService data
* {{< ui >}}Select data to be included in this Dataset:{{< /ui >}}
    * Type de télémétrie : RUM
        * Filtres : `@service:NewService`
    * Télémétrie type: Custom Metrics
        * Filtres : `@service:NewService`
    * Type de télémétrie: APM
        * Filtres : `@service:NewService`
    * Type de télémétrie: Logs
        * Filtres : `@service:NewService`
* {{< ui >}}Grant access:{{< /ui >}}
    * Équipe propriétaire du service

Cet exemple de configuration protège toutes les données prises en charge de `NewService`.

### Équipes et rôles {#teams-and-roles}

Data Access Control permet d'accorder des droits d'accès aux utilisateurs via les rôles ou les équipes Datadog, ainsi qu'aux [agents](#agents). Lorsque vous accordez un accès, tenez compte de votre configuration de contrôle d'accès et de votre stratégie d'accès actuelles. Si vous adoptez une approche basée sur les services et que vous [personnalisez déjà le catalogue][9], tirez parti du modèle de propriété des services en utilisant Teams dans le cadre de votre configuration Data Access Control.

**Remarque** : Les équipes utilisées pour Data Access Control doivent être configurées de manière à ce que l'ajout ou la suppression d'utilisateurs ne puisse être effectué que par les membres de l'équipe ou par un administrateur, et non `Anyone in the organization`.

### Agents {#agents}

Les agents IA autonomes Bits AI, tels que Bits AI Security Analyst, possèdent leur propre identité dans Datadog. Ils ne peuvent pas voir les données d'un jeu de données restreint à moins que vous ne leur en accordiez l'accès. Pour permettre à un agent de travailler avec des données restreintes, accordez-lui l'accès de la même manière que pour une équipe ou un rôle : ajoutez l'agent aux jeux de données restreints dont il a besoin. Par exemple, ajoutez Bits AI Security Analyst à un jeu de données restreint pour les logs de sécurité afin que ses investigations puissent effectuer des requêtes sur ces logs.

Seuls les agents prenant en charge la configuration des accès apparaissent dans le sélecteur d'accès, sous {{< ui >}}Agents and Automated Processes{{< /ui >}}. N'accordez un [accès sans restriction](#unrestricted-user-groups) à un agent que s'il a besoin de chaque enregistrement d'un type de télémétrie.

**Remarque :** Tout utilisateur pouvant utiliser ou interagir avec un agent peut être en mesure de voir les données d'un jeu de données restreint si l'agent affiche ces données. Avant d'accorder à un agent l'accès à un jeu de données restreint, vérifiez qui peut utiliser cet agent.

## Application du contrôle d'accès {#access-enforcement}

Les utilisateurs d'une organisation Datadog pour laquelle le Data Access Control est activé ne peuvent voir que les résultats de requête pour les données auxquelles ils ont accès, par exemple dans un Dashboard, dans un Explorer, ou via l'API. Un jeu de données restreint supprime l'accès aux données définies dans le jeu de données restreint pour les utilisateurs qui ne sont pas autorisés, dans toutes les expériences et tous les points d'entrée Datadog.

### Explorateurs de données {#data-explorers}

Lors de l'exploration de Datadog avec des restrictions activées, les utilisateurs sans autorisation peuvent toujours parcourir la liste des noms d'actifs (applications ou métriques), mais ils ne peuvent pas voir les résultats de requête, les tags principaux ou les détails de facettes restreints par les jeux de données. Par exemple, l'interrogation d'une métrique avec des données restreintes renvoie un graphique vide, donnant l'impression que la requête ne correspond à aucune donnée.

### Dashboards et notebooks {#dashboards-and-notebooks}

De même que pour l'exploration de données dans un explorateur de données tel que RUM Explorer ou Metrics Explorer, la visualisation de données dans des dashboards au sein d'une organisation ayant activé les jeux de données restreints n'affiche que les données auxquelles l'utilisateur peut accéder. Comme les dashboards sont des objets partagés accessibles par d'autres, il est possible que deux utilisateurs ayant des accès différents consultent le même dashboard ou notebook en même temps et voient des données différentes.

**Remarque** : Les personnes consultant des [Dashboards partagés][12] voient toutes les données de télémétrie affichées dans le Dashboard conformément aux autorisations du créateur. Examinez le contenu de votre dashboard avant de le partager afin de vous assurer qu'aucune donnée sensible ou confidentielle n'est exposée.

### Les API {#apis}

Lorsqu'ils effectuent des requêtes sur des données via les Datadog API avec les restrictions activées, les utilisateurs ne disposant **pas** des autorisations nécessaires ne voient pas les résultats de requête qui ont été limités par des jeux de données restreints.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/account_management/teams/
[2]: /fr/account_management/rbac/?tab=datadogapplication#role-based-access-control
[3]: /fr/account_management/rbac/
[4]: /fr/getting_started/tagging/
[5]: /fr/account_management/rbac/permissions/#access-management
[6]: https://app.datadoghq.com/organization-settings/
[7]: https://app.datadoghq.com/organization-settings/access-controls
[8]: /fr/data_security/
[9]: /fr/internal_developer_portal/catalog/set_up/
[11]: /fr/logs/guide/logs-rbac/?tab=ui#restrict-access-to-logs
[12]: /fr/dashboards/sharing/shared_dashboards/
[13]: /fr/llm_observability/instrument/otel_instrumentation/
[14]: /fr/llm_observability/data_governance/access_control/