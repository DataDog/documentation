---
further_reading:
- link: https://www.datadoghq.com/blog/datadog-storage-monitoring/
  tag: Blog
  text: Optimisez et dépannez le stockage cloud à grande échelle avec Storage Monitoring
- link: https://www.datadoghq.com/blog/storage-monitoring-recommendations/
  tag: Blog
  text: Réduisez les coûts de stockage cloud et améliorez l'efficacité opérationnelle
    avec Datadog Storage Monitoring
private: true
title: Storage Management pour Microsoft Azure Blob Storage
---
{{< callout url="https://www.datadoghq.com/product-preview/storage-monitoring/" >}}
  Storage Management est en Preview. Demandez l'accès pour commencer à surveiller votre stockage d'objets.
{{< /callout >}}

## Configuration {#setup}

<div class="alert alert-info">L'intégration Azure Marketplace n'est pas prise en charge avec Storage Management. Vous devez utiliser une <a href="/integrations/azure">App Registration</a> pour connecter Azure à Datadog.</div>

{{< tabs >}}

{{% tab "Azure CLI" %}}

1. Accédez à **Storage Management** > **Azure Blob Storage** > [**Enable buckets**][304].
2. Sélectionnez les comptes de stockage que vous souhaitez activer pour Storage Management.
3. Exécutez les commandes CLI dans votre [Azure Cloud Shell][301] générées au bas du tableau. Avant d'exécuter le script, définissez votre environnement shell sur Bash. 
4. Après avoir exécuté le script, cliquez sur **Confirm** et attendez 24 à 48 heures que les métriques de Storage Management soient disponibles.

[301]: https://shell.azure.com
[302]: /fr/integrations/azure/#setup
[303]: https://learn.microsoft.com/en-us/azure/cloud-shell/get-started/classic?tabs=azurecli#select-your-shell-environment
[304]: https://app.datadoghq.com/storage-management?mConfigure=true&mView=azure

{{% /tab %}}

{{% tab "Portail Azure" %}}

Pour chaque compte de stockage que vous souhaitez surveiller, suivez ces étapes :

{{% collapse-content title="1. Créer une stratégie d'inventaire d'objets blob" level="h4" expanded=false id="azure-portal-step1" %}}

1. Dans le portail Azure, accédez à votre compte de stockage.
2. Accédez à **Data management** > **Blob inventory**.
3. Cliquez sur **Add**.
4. Configurez la stratégie :
   - Name: **datadog-storage-monitoring**
   - Destination container:
      - Cliquez sur **Create new** et saisissez le nom `datadog-storage-monitoring`.
   - Object type to inventory: **Blob**
   - Planning : **Daily**
   - Blob types: sélectionnez **Block blobs**, **Append blobs** et **Page blobs**.
   - Subtypes: sélectionnez **Include blob versions**
   - Schema fields: sélectionnez All ou assurez-vous qu'au moins les champs suivants sont sélectionnés :
      - **Name**
      - **Access tier**
      - **Last modified**
      - **Content length**
      - **Server encrypted**
      - **Current version status**
      - **Version ID**
   - Exclude prefix: datadog-storage-monitoring
5. Cliquez sur **Add**.

{{% /collapse-content %}}

{{% collapse-content title="2. Ajouter l'attribution de rôle" level="h4" expanded=false id="azure-portal-step2" %}}

1. Dans le portail Azure, accédez à votre compte de stockage.
2. Accédez à **Data storage** > **Containers**.
3. Cliquez sur le conteneur **datadog-storage-monitoring**.
4. Cliquez sur **Access control (IAM)** dans le menu de gauche.
5. Cliquez sur **Add** > **Add role assignment**.
6. Remplissez l'attribution de rôle :
    - Role: sélectionnez **Storage Blob Data Reader**. Cliquez sur **Next**.
    - Assign access to: **User, group, or service principal**.
    - Members: cliquez sur **+ Select members**, recherchez votre App Registration par son nom et sélectionnez-la.
    - **Remarque** : Il doit s'agir d'une App Registration configurée dans l'intégration Azure de Datadog. Notez le Client ID pour plus tard.
7.  Cliquez sur **Review + assign**.

{{% /collapse-content %}}

### Activer les comptes de stockage dans Datadog {#enable-storage-accounts-in-datadog}

Une fois la stratégie d'inventaire des objets blob et l'attribution de rôle configurées, activez chaque compte de stockage dans Datadog. Utilisez l'interface utilisateur Datadog ou l'API.

#### Datadog UI {#datadog-ui}

Accédez à **Datadog** > **Storage Management** > **Azure Blob Storage** > [**Enable buckets**][401]. Sélectionnez les comptes de stockage pour lesquels vous avez activé l'inventaire et cliquez sur **Confirm**.

#### API {#api}

Enregistrez chaque compte de stockage auprès de Storage Management en appelant l'endpoint [Enable Storage Management for a bucket][402]. L'App Registration doit être connectée à Datadog via l'[intégration Azure][403].

Avant d'exécuter la commande `curl` suivante, définissez ces variables d'environnement :
- `DD_SITE` : Votre [site Datadog][404], {{< region-param key="dd_site" code="true" >}}. Pour afficher la valeur d'un site différent, utilisez le sélecteur de site sur cette page.
- `DD_API_KEY` : Une [clé d'API Datadog][405].
- `DD_APP_KEY` : Une [clé d'application Datadog][406] avec la [permission][407] **Cloud Inventory Write**.

```bash
curl -X PUT "https://api.${DD_SITE}/api/v2/cloudinventoryservice/syncconfigs" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{
    "data": {
      "id": "azure",
      "type": "cloud_provider",
      "attributes": {
        "azure": {
          "client_id": "<CLIENT_ID>",
          "tenant_id": "<TENANT_ID>",
          "subscription_id": "<SUBSCRIPTION_ID>",
          "resource_group": "<RESOURCE_GROUP>",
          "storage_account": "<STORAGE_ACCOUNT>",
          "container": "<INVENTORY_CONTAINER>"
        }
      }
    }
  }'
```

Pour utiliser la commande `curl` précédente :
- Remplacez `<CLIENT_ID>` par l'**Application (client) ID** de l'App Registration qui possède le rôle **Storage Blob Data Reader** sur le conteneur d'inventaire.
- Remplacez `<TENANT_ID>` par le **Directory (tenant) ID** de cette App Registration.
- Remplacez `<SUBSCRIPTION_ID>` par l'ID de l'abonnement Azure qui contient le compte de stockage.
- Remplacez `<RESOURCE_GROUP>` par le nom du groupe de ressources qui contient le compte de stockage.
- Remplacez `<STORAGE_ACCOUNT>` par le nom du compte de stockage sur lequel la stratégie d'inventaire des objets blob est configurée.
- Remplacez `<INVENTORY_CONTAINER>` par le nom du conteneur de destination pour les rapports d'inventaire des blobs, par exemple `datadog-storage-monitoring`. Datadog lit les rapports d'inventaire depuis l'intégralité du conteneur.

Tous les champs sont obligatoires. Effectuez une requête par compte de stockage. Une réponse `200` confirme que Storage Management est activé pour le compte de stockage.

[401]: https://app.datadoghq.com/storage-management?mConfigure=true&mView=azure
[402]: /fr/api/latest/storage-management/#enable-storage-management-for-a-bucket
[403]: /fr/integrations/azure/#setup
[404]: /fr/getting_started/site/
[405]: /fr/account_management/api-app-keys/#api-keys
[406]: /fr/account_management/api-app-keys/#application-keys
[407]: /fr/account_management/rbac/permissions/

{{% /tab %}}
{{< /tabs >}}

### Validation {#validation}

Pour vérifier votre configuration :
1. Attendez que le premier rapport d'inventaire soit généré. Les métriques de Storage Management peuvent mettre 24 à 48 heures à devenir disponibles.
2. Accédez à **Infrastructure** > [**Storage Management**][1], sélectionnez **Monitored buckets** et vérifiez que les comptes de stockage que vous avez configurés apparaissent dans la liste de l'explorateur.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/storage-management