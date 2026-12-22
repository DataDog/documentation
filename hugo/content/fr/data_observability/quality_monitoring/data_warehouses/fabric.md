---
description: Connectez Microsoft Fabric Warehouse à Datadog Data Observability pour
  surveiller la qualité des données, suivre l'utilisation et détecter les problèmes.
further_reading:
- link: /data_observability/
  tag: Documentation
  text: Vue d'ensemble de Data Observability
- link: /monitors/types/data_observability/
  tag: Documentation
  text: Monitors Data Observability
- link: /integrations/azure/
  tag: Documentation
  text: Intégration Azure
title: Microsoft Fabric Warehouse
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
Data Observability pour Microsoft Fabric Warehouse est en Preview. Contactez votre représentant Datadog pour l'activer dans votre organisation.
{{< /callout >}}

## Présentation {#overview}

L'intégration Microsoft Fabric Warehouse connecte Datadog à vos entrepôts Fabric pour synchroniser les métadonnées, l'historique des requêtes et les métriques au niveau des tableaux. Utilisez-la pour surveiller la qualité des données, détecter les anomalies et tracer le lignage dans vos entrepôts.

Datadog s'authentifie auprès de Fabric avec l'enregistrement d'application (principal de service) configuré dans votre intégration Azure de Datadog. Datadog utilise l'API REST Fabric pour découvrir les espaces de travail et les entrepôts. Il se connecte ensuite à l'endpoint SQL de chaque entrepôt pour lire les métadonnées, exécuter des requêtes de qualité des données et lire l'historique des requêtes depuis [Query Insights][1].

## Prérequis {#prerequisites}

Avant de commencer, assurez-vous de disposer des éléments suivants :

- L'[intégration Azure de Datadog][2] configurée avec un enregistrement d'application. Le transfert de logs et la collecte de métriques ne sont pas requis pour Data Observability.
- Un administrateur Fabric pouvant afficher et modifier les paramètres du locataire.
- Le rôle Admin ou Member sur chaque espace de travail Fabric que vous souhaitez surveiller.
- Des entrepôts qui s'exécutent sur une capacité active et acceptent les connexions depuis l'Internet public.

## Accorder l'accès à Datadog dans Fabric {#grant-datadog-access-in-fabric}

### Étape 1 : Vérifier le paramètre du locataire {#step-1-check-the-tenant-setting}

1. Dans Fabric, ouvrez les [paramètres du locataire][3].
2. Sous {{< ui >}}Developer settings{{< /ui >}}, développez {{< ui >}}Service principals can call Fabric public APIs{{< /ui >}}.
3. Assurez-vous que le paramètre est activé. Il est activé par défaut pour les nouveaux locataires Fabric.
4. Si le paramètre s'applique à {{< ui >}}Specific security groups{{< /ui >}}, ajoutez l'enregistrement d'application de l'intégration Azure de Datadog à l'un de ces groupes.

### Étape 2 : Ajouter l'enregistrement d'application à vos espaces de travail {#step-2-add-the-app-registration-to-your-workspaces}

Pour chaque espace de travail que vous souhaitez surveiller :

1. Dans Fabric, ouvrez l'espace de travail et cliquez sur {{< ui >}}Manage access{{< /ui >}}.
2. Cliquez sur {{< ui >}}Add people or groups{{< /ui >}}.
3. Saisissez le nom de l'enregistrement d'application utilisé par l'intégration Azure de Datadog.
4. Sélectionnez {{< ui >}}Contributor{{< /ui >}} ou {{< ui >}}Viewer{{< /ui >}}, puis cliquez sur {{< ui >}}Add{{< /ui >}}.

Choisissez un rôle en fonction des fonctionnalités dont vous avez besoin :

{{< tabs >}}
{{% tab "Contributor (recommandé)" %}}

Le rôle Contributor prend en charge toutes les fonctionnalités de Data Observability pour Fabric Warehouse, y compris l'historique des requêtes et le lignage. Microsoft exige le rôle Contributor ou supérieur pour lire [Query Insights][101].

**Remarque** : Le rôle Contributor accorde `CONTROL` sur chaque entrepôt de l'espace de travail, ce qui inclut un accès en écriture. Datadog exécute uniquement des requêtes en lecture.

[101]: https://learn.microsoft.com/fabric/data-warehouse/query-insights

{{% /tab %}}
{{% tab "Viewer" %}}

Le rôle Viewer accorde un accès en lecture seule à chaque entrepôt de l'espace de travail. Il prend en charge la synchronisation des métadonnées et les moniteurs de qualité des données, mais pas l'historique des requêtes ni le lignage. Laissez {{< ui >}}Collect query history{{< /ui >}} désactivé lorsque vous [configurez l'intégration][1].

Les restrictions au niveau SQL telles que les instructions `DENY`, la sécurité au niveau des lignes, la sécurité au niveau des colonnes et le masquage dynamique des données s'appliquent à l'enregistrement d'application. Les tableaux et les colonnes que le rôle ne peut pas lire n'apparaissent pas dans Datadog, et les moniteurs associés échouent.

[1]: #configure-the-integration-in-datadog
{{% /tab %}}
{{< /tabs >}}

Le rôle d'espace de travail s'applique à chaque entrepôt de l'espace de travail, y compris les entrepôts créés ultérieurement. Vous n'avez pas besoin de partager des entrepôts individuels ou d'exécuter des instructions `GRANT`.

Vous pouvez également attribuer le rôle à un groupe de sécurité Microsoft Entra qui contient l'enregistrement d'application. Les attributions de rôle via un groupe peuvent prendre jusqu'à une heure pour prendre effet.

## Configurer l'intégration dans Datadog {#configure-the-integration-in-datadog}

1. Dans Datadog, accédez à {{< ui >}}Datadog Data Observability{{< /ui >}} > [{{< ui >}}Settings{{< /ui >}}][4].
2. Dans la section {{< ui >}}Microsoft Fabric Warehouse{{< /ui >}}, cliquez sur {{< ui >}}Configure{{< /ui >}}.

   {{< img src="data_observability/fabric/data_obs_fabric_on_integrations_page.png" alt="La ligne Microsoft Fabric Warehouse sur la page Data Observability Settings, avec un bouton Configure." style="width:100%;" >}}

   Si la section affiche {{< ui >}}Install Azure integration{{< /ui >}}, configurez d'abord l'[intégration Azure de Datadog][2] avec un enregistrement d'application.

3. Sélectionnez l'enregistrement d'application que vous avez ajouté à vos espaces de travail, puis cliquez sur {{< ui >}}Configure{{< /ui >}}.

   {{< img src="data_observability/fabric/data_obs_fabric_select_app_registration.png" alt="La liste des enregistrements d'application Azure pour Microsoft Fabric Warehouse, avec un bouton Configure pour chacun." style="width:100%;" >}}

4. Activez {{< ui >}}Monitor Fabric Warehouses{{< /ui >}}.
5. Ajoutez éventuellement {{< ui >}}Warehouse filters{{< /ui >}}. Laissez le champ vide pour surveiller chaque entrepôt auquel l'enregistrement d'application peut accéder, ou saisissez un filtre par entrepôt :
   - `<WAREHOUSE_NAME>` : correspond à un entrepôt portant ce nom dans n'importe quel espace de travail.
   - `<WORKSPACE_ID>/<WAREHOUSE_NAME>` : correspond à un entrepôt dans un espace de travail. L'ID de l'espace de travail apparaît dans l'URL de l'espace de travail après `/groups/`.
6. Activez éventuellement {{< ui >}}Collect query history{{< /ui >}} pour collecter l'historique des requêtes depuis Query Insights pour le lignage et l'analyse des requêtes. Cette option nécessite le rôle Contributor ou supérieur.

   {{< img src="data_observability/fabric/data_obs_fabric_configure.png" alt="Les commutateurs Monitor Fabric Warehouses et Collect query history, avec un champ optionnel de filtres d'entrepôt." style="width:100%;" >}}

7. Cliquez sur {{< ui >}}Save{{< /ui >}}.

## Étapes suivantes {#next-steps}

Une fois que vous avez configuré l'intégration, Datadog synchronise les métadonnées de votre entrepôt toutes les heures. Prévoyez jusqu'à une heure pour la première synchronisation. Les requêtes peuvent mettre jusqu'à 15 minutes à apparaître dans Query Insights avant que Datadog ne les collecte.

Une fois la synchronisation initiale terminée, créez un [moniteur Data Observability][5] pour commencer à recevoir des alertes sur le nombre de lignes, les métriques au niveau des colonnes et les métriques SQL personnalisées. Fabric n'expose pas d'horodatage de dernière modification au niveau du tableau ; pour surveiller la fraîcheur, créez donc un moniteur de fraîcheur sur une colonne d'horodatage.

## Dépannage {#troubleshooting}

Les modifications apportées aux rôles d'espace de travail peuvent prendre jusqu'à une heure pour s'appliquer dans Fabric. Si vous avez récemment ajouté, modifié ou supprimé un rôle, attendez avant de procéder au dépannage.

Si des entrepôts ou des tableaux sont manquants, vérifiez les points suivants :

- L'enregistrement d'application possède un rôle sur l'espace de travail qui contient l'entrepôt.
- L'entrepôt correspond à l'un des filtres d'entrepôt configurés.
- La capacité de l'entrepôt est active.
- Pour le rôle Viewer, aucune restriction au niveau SQL ne masque le tableau à l'enregistrement d'application.

Si Datadog signale des identifiants non valides, vérifiez l'ID client, l'ID de locataire et le secret client dans l'intégration Azure de Datadog.

Si Datadog signale un échec de connexion SQL, vérifiez que l'enregistrement d'application possède un rôle sur l'espace de travail. Fabric rejette les connexions SQL provenant d'identités sans rôle sur l'espace de travail.

Si la collecte de l'historique des requêtes échoue en raison d'une erreur d'autorisations, attribuez à l'enregistrement d'application le rôle Contributor ou supérieur sur l'espace de travail.

## Limitations {#limitations}

- Seuls les éléments Fabric Warehouse sont pris en charge. Les endpoints d'analyse SQL des lakehouses, les bases de données SQL dans Fabric et les autres types d'éléments Fabric ne sont pas pris en charge.
- Les espaces de travail qui restreignent l'accès public entrant, tels que ceux utilisant des liens privés, ne sont pas pris en charge.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://learn.microsoft.com/fabric/data-warehouse/query-insights
[2]: /fr/integrations/azure/
[3]: https://learn.microsoft.com/fabric/admin/about-tenant-settings#how-to-get-to-the-tenant-settings
[4]: https://app.datadoghq.com/data-obs/settings/integrations
[5]: /fr/monitors/types/data_observability/