---
description: 'Activez Data Observability: Jobs Monitoring pour les pipelines Azure
  Data Factory avec Datadog.'
further_reading:
- link: /data_jobs
  tag: Documentation
  text: 'Data Observability : Jobs Monitoring'
- link: /integrations/azure/
  tag: Documentation
  text: Intégration Azure
- link: /data_observability/lineage/
  tag: Documentation
  text: 'Data Observability : Lineage'
- link: /monitors/types/data_observability/
  tag: Documentation
  text: Monitor Data Observability
title: Jobs Monitoring pour Azure Data Factory
---
## Présentation {#overview}

[Data Observability: Jobs Monitoring][1] offre une visibilité sur les performances et la fiabilité de vos pipelines Azure Data Factory. Datadog lit l'historique des exécutions de pipelines et d'activités à partir de l'API de gestion Data Factory. Chaque exécution de pipeline apparaît comme une exécution de job avec ses activités détaillées, ainsi que le message d'erreur pour les exécutions ayant échoué.

Datadog déduit également le lignage des jeux de données à partir des activités de vos pipelines, en reliant chaque pipeline aux tableaux et aux fichiers qu'il lit et écrit.

## Prérequis {#prerequisites}

Avant de commencer, assurez-vous de disposer des éléments suivants :

- Un abonnement Azure contenant les instances Azure Data Factory que vous souhaitez surveiller.
- L'[intégration Datadog Azure][2] installée, avec une inscription d'application ayant accès à cet abonnement.
- Autorisation de créer des attributions de rôle sur l'abonnement ou sur des instances Azure Data Factory individuelles.

{{% site-region region="us3" %}}
**Remarque** : si vous utilisez le site US3 et configurez l'[intégration native Azure][1] via une ressource Datadog dans le portail Azure, vous devez également [configurer l'intégration Azure avec une inscription d'application][2] pour utiliser Jobs Monitoring pour Azure Data Factory.

[1]: /fr/integrations/guide/azure-native-integration/
[2]: /fr/integrations/azure/?tab=azurecliv20#setup
{{% /site-region %}}

## Ajouter les autorisations Azure requises {#add-required-azure-permissions}

L'intégration Datadog Azure attribue le rôle **Monitoring Reader**. Ce rôle permet de lire les métadonnées des fabriques de données, mais pas l'historique des exécutions. Azure enregistre les points de terminaison de l'historique des exécutions en tant qu'*actions* plutôt qu'en tant que *lectures*, et le caractère générique du rôle Monitoring Reader ne couvre que les lectures.

Accordez les trois actions suivantes à l'inscription d'application utilisée par votre intégration Datadog Azure :

- `Microsoft.DataFactory/factories/querypipelineruns/action`
- `Microsoft.DataFactory/factories/pipelineruns/queryactivityruns/action`
- `Microsoft.DataFactory/factories/querytriggerruns/action`

Sans ces autorisations, Datadog peut répertorier vos instances Azure Data Factory et vos pipelines, mais ne collecte aucune exécution.

{{< tabs >}}
{{% tab "Rôle personnalisé (recommandé)" %}}

Un rôle personnalisé n'accorde que les autorisations utilisées par Datadog. Enregistrez la définition suivante sous `datadog-adf-reader.json`, en remplaçant `<SUBSCRIPTION_ID>` par votre ID d'abonnement :

```json
{
  "Name": "Datadog Data Observability - ADF Reader",
  "Description": "Read-only access to Azure Data Factory metadata and run history for Datadog Data Observability.",
  "IsCustom": true,
  "Actions": [
    "Microsoft.DataFactory/factories/read",
    "Microsoft.DataFactory/factories/*/read",
    "Microsoft.DataFactory/factories/querypipelineruns/action",
    "Microsoft.DataFactory/factories/querytriggerruns/action",
    "Microsoft.DataFactory/factories/pipelineruns/queryactivityruns/action"
  ],
  "NotActions": [],
  "DataActions": [],
  "NotDataActions": [],
  "AssignableScopes": ["/subscriptions/<SUBSCRIPTION_ID>"]
}
```

Créez le rôle, puis attribuez-le à l'inscription d'application :

```shell
az role definition create --role-definition ./datadog-adf-reader.json

az role assignment create \
  --assignee <APP_REGISTRATION_CLIENT_ID> \
  --role "Datadog Data Observability - ADF Reader" \
  --scope /subscriptions/<SUBSCRIPTION_ID>
```

Pour limiter l'accès à des fabriques spécifiques, répétez l'attribution avec un périmètre de fabrique au lieu du périmètre de l'abonnement :

```shell
--scope /subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.DataFactory/factories/<FACTORY_NAME>
```

Pour attribuer le rôle à plusieurs abonnements, définissez `AssignableScopes` sur un groupe d'administration, tel que `/providers/Microsoft.Management/managementGroups/<MANAGEMENT_GROUP_ID>`.

**Remarque** : La création d'une définition de rôle nécessite le rôle **Owner** ou **User Access Administrator** au niveau du périmètre attribuable.

{{% /tab %}}
{{% tab "Rôle intégré" %}}

Si votre organisation n'autorise pas les rôles personnalisés, attribuez le rôle intégré **Data Factory Contributor**, qui inclut les trois actions suivantes :

```shell
az role assignment create \
  --assignee <APP_REGISTRATION_CLIENT_ID> \
  --role "Data Factory Contributor" \
  --scope /subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.DataFactory/factories/<FACTORY_NAME>
```

Vous pouvez également l'attribuer dans le portail Azure sous **Data Factory** > **Access control (IAM)** > **Add role assignment**.

Ce rôle accorde également des droits d'accès en écriture et en suppression sur les fabriques, les pipelines, les jeux de données et les services liés. Datadog utilise uniquement les autorisations de lecture et de requête. Définissez le périmètre de l'attribution au niveau de chaque fabrique plutôt que de l'ensemble de l'abonnement pour limiter ce que couvre le rôle.

{{% /tab %}}
{{< /tabs >}}

## Configurer l'intégration{#configure-the-integration}

1. Accédez à [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][3].
2. Cliquez sur {{< ui >}}Configure{{< /ui >}} à côté d'Azure Data Factory.

   {{< img src="data_observability/azure_data_factory/settings-integrations.png" alt="Entrée Azure Data Factory sur la page Integrations des paramètres Data Observability, développée pour afficher un compte connecté" style="width:100%;" >}}

3. Sélectionnez l'inscription d'application qui a accès aux abonnements hébergeant vos fabriques de données.

   {{< img src="data_observability/azure_data_factory/app-registration-selection.png" alt="Étape de sélection de l'inscription d'application affichant l'ID client, le locataire et le nombre d'abonnements disponibles pour chaque inscription" style="width:100%;" >}}

4. Sélectionnez les abonnements à surveiller, puis cliquez sur {{< ui >}}Save{{< /ui >}}.

   {{< img src="data_observability/azure_data_factory/subscription-selection.png" alt="Étape de sélection des abonnements avec une case à cocher pour chaque abonnement disponible sur l'inscription d'application" style="width:100%;" >}}

Datadog surveille chaque fabrique de données dans les abonnements que vous sélectionnez.

## Ce que Datadog collecte {#what-datadog-collects}

Après la configuration, Datadog collecte les nouvelles exécutions de pipeline et d'activité toutes les quelques minutes. Les exécutions d'un pipeline que vous créez après la configuration sont collectées selon la même cadence.

Pour chaque exécution de pipeline, Datadog rapporte :

- L'exécution du pipeline et chacune de ses exécutions d'activité, avec l'heure de début, l'heure de fin et la durée.
- Le statut de l'exécution et le message d'erreur pour les exécutions ayant échoué.
- Le déclencheur qui a lancé l'exécution.
- Un tag `env` défini sur le nom de la fabrique de données.
- Les annotations sur le pipeline et les propriétés utilisateur sur chaque activité, en tant que tags. Les tags que vous définissez dans Data Factory sont disponibles pour le filtrage et le regroupement dans Datadog.

## Lignage des jeux de données {#dataset-lineage}

Datadog déduit le lignage des jeux de données à partir des activités de chaque exécution de pipeline, en utilisant les valeurs d'exécution des jeux de données et des services liés que l'activité a résolus. Comme le lignage provient de l'exécution plutôt que de la définition du pipeline, les jeux de données paramétrés sont résolus en fonction des ressources utilisées lors de chaque exécution.

Pour les activités qui déplacent des données, telles qu'une copie, Datadog indique les jeux de données source et de destination. Pour les activités qui exécutent du SQL, Datadog indique les tableaux que l'instruction a lus et dans lesquels elle a écrit.

Datadog résout les jeux de données à travers les principaux connecteurs d'entrepôt de données, de base de données et de stockage d'objets, notamment :

- Snowflake
- Google BigQuery
- Amazon Redshift
- SQL Server et Azure SQL
- Azure Databricks Delta Lake
- Amazon S3
- Azure Blob Storage
- Azure Data Lake Storage

Les ressources correspondent aux mêmes entités que celles rapportées par les autres intégrations de Data Observability de Datadog, de sorte que le lignage se connecte à travers vos plateformes de données.

Les activités pour lesquelles Datadog ne peut pas résoudre les jeux de données apparaissent comme des exécutions de jobs sans lignage de jeu de données.

Pour voir le lignage d'un pipeline, ouvrez [Lineage][4] et définissez le pipeline comme point d'ancrage. Le graphique affiche les tableaux que le pipeline a lus en amont et les tableaux dans lesquels il a écrit en aval.

{{< img src="data_observability/azure_data_factory/adf-lineage-graph.png" alt="Le graphique Lineage ancré sur un pipeline Azure Data Factory, avec le tableau qu'il lit à gauche et les trois tableaux dans lesquels il écrit à droite" style="width:100%;" >}}

## Validez {#validate}

Ouvrez [Data Observability: Jobs Monitoring][1] et réglez le sélecteur de type de job sur {{< ui >}}ADF Pipelines{{< /ui >}}. Vos pipelines apparaissent avec leur nombre d'exécutions, leurs taux d'échec et leurs durées, tagués avec le nom de leur fabrique de données.

{{< img src="data_observability/azure_data_factory/adf-pipelines-jobs-list.png" alt="Vue d'ensemble de Data Observability Jobs Monitoring filtrée sur ADF Pipelines, listant les pipelines avec leurs moniteurs, leur dernier statut, leur durée et leur taux d'échec" style="width:100%;" >}}

Cliquez sur un pipeline pour voir ses performances au fil des exécutions, puis cliquez sur une exécution pour l'ouvrir. Le graphique en flammes affiche l'exécution du pipeline avec chacune de ses activités imbriquées en dessous, afin que vous puissiez voir quelle activité a pris le plus de temps. L'onglet {{< ui >}}Overview{{< /ui >}} liste les métadonnées de l'exécution, y compris le déclencheur qui l'a lancée, et le message d'erreur pour les exécutions ayant échoué.

{{< img src="data_observability/azure_data_factory/adf-pipeline-run.png" alt="Graphique en flammes pour une seule exécution de pipeline Azure Data Factory, montrant le span de pipeline avec ses spans d'activité imbriqués en dessous, et l'onglet Overview du span listant le déclencheur qui a lancé l'exécution" style="width:100%;" >}}

## Dépannage {#troubleshooting}

### Aucune exécution n'apparaît, mais les pipelines sont listés {#no-runs-appear-but-pipelines-are-listed}

Datadog peut lire les métadonnées de votre fabrique de données, mais pas son historique d'exécution. Confirmez que l'enregistrement de l'application dispose des trois autorisations `action` décrites dans [Ajouter les autorisations Azure requises](#add-required-azure-permissions). Les attributions de rôle peuvent prendre quelques minutes pour prendre effet.

### Rien ne s'affiche du tout {#nothing-appears-at-all}

Confirmez que les abonnements hébergeant vos fabriques de données sont sélectionnés dans la configuration de l'intégration, et que l'enregistrement de l'application que vous avez sélectionné y a accès. La page Data Observability Settings signale les erreurs de connexion et les avertissements du compte.

### Les Pipelines s'affichent sans lignage de jeu de données {#pipelines-appear-without-dataset-lineage}

Toutes les activités ne contiennent pas les informations dont Datadog a besoin pour résoudre les jeux de données qu'elles ont lus et écrits. Consultez [Lignage de jeu de données](#dataset-lineage) pour savoir ce que Datadog résout. Les Pipelines créés à partir d'activités qu'il ne peut pas résoudre apparaissent comme des exécutions de jobs sans arêtes de lignage.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/data-jobs/
[2]: /fr/integrations/azure/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: /fr/data_observability/lineage/