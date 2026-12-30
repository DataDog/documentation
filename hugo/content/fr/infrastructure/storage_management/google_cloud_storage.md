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
title: Storage Management pour Google Cloud Storage
---
{{< callout url="https://www.datadoghq.com/product-preview/storage-monitoring/" >}}
  Storage Management est en Preview. Demandez l'accès pour commencer à surveiller votre stockage d'objets.
{{< /callout >}}

## Configuration {#setup}

### Étape 1 : Installez l'intégration Google Cloud et activez la collecte de ressources {#step-1-install-the-google-cloud-integration-and-enable-resource-collection}

Pour collecter les métriques Google Cloud Storage depuis votre projet Google Cloud, installez l'intégration Google Cloud dans Datadog. Activez Resource Collection pour le projet contenant les buckets que vous souhaitez surveiller. Resource Collection permet à Datadog d'associer les libellés de vos buckets aux métriques collectées via Storage Management.

**Remarque** : Bien que vous puissiez désactiver des espaces de noms de métriques spécifiques, gardez l'espace de noms Cloud Storage (gcp.storage) activé.

### Étape 2 : Activez l'API Storage Insights {#step-2-enable-the-storage-insights-api}

Activez l'API [Storage Insights][2] dans votre projet Google Cloud.

### Étape 3 : Accordez les autorisations d'agent de service {#step-3-grant-service-agent-permissions}

Après avoir activé l'API Storage Insights, un agent de service au niveau du projet est créé automatiquement avec le format suivant : `service-PROJECT_NUMBER@gcp-sa-storageinsights.iam.gserviceaccount.com`

L'agent de service nécessite les rôles IAM suivants :

1. `roles/storage.insightsCollectorService` sur le bucket source (inclut les autorisations storage.buckets.getObjectInsights et storage.buckets.get)
2. `roles/storage.objectCreator` sur le bucket de destination (inclut l'autorisation storage.objects.create)

### Étape 4 : Créez une configuration de rapport d'inventaire {#step-4-create-an-inventory-report-configuration}

Vous pouvez créer une configuration de rapport d'inventaire de plusieurs manières. Les méthodes les plus rapides utilisent l'interface de ligne de commande Google Cloud ou des modèles Terraform. Quelle que soit la méthode, assurez-vous que la configuration :

1. Inclut ces champs de métadonnées : `"bucket", "name", "project", "size", "updated", "storageClass"`
2. Génère des rapports CSV avec `'\n'` comme délimiteur et `','` comme séparateur
3. Utilise ce format de chemin de destination : `<BUCKET>/{{date}}`, where `<BUCKET> est le nom du bucket surveillé

{{< tabs >}}
{{% tab "Google Cloud CLI" %}}

Utilisez la [Google Cloud CLI][301] pour exécuter la commande suivante :

```
gcloud storage insights inventory-reports create <SOURCE_BUCKET_URL> \
  --no-csv-header \
  --display-name=datadog-storage-monitoring \
  --destination=gs://<DESTINATION_BUCKET>/<SOURCE_BUCKET>/{{date}}> \
  --metadata-fields=project,bucket,name,size,updated,storageClass \
  --schedule-starts=<YYYY-MM-DD> \
  --schedule-repeats=<DAILY|WEEKLY> \
  --schedule-repeats-until=<YYYY-MM-DD>
```

[301]: https://cloud.google.com/storage/docs/insights/using-inventory-reports#create-config-cli

{{% /tab %}}
{{% tab "Terraform" %}}

Copiez le modèle Terraform suivant, remplacez les arguments nécessaires et appliquez-le dans le projet Google Cloud qui contient votre bucket.

<!-- vale off -->
{{% collapse-content title="Configuration Terraform pour les rapports d'inventaire" level="h4" expanded=true %}}

```hcl
locals {
  source_bucket      = "" # The name of the bucket you want to monitor
  destination_bucket = "" # The bucket where inventory reports are written
  frequency          = "" # Possible values: Daily, Weekly (report generation frequency)
  location           = "" # The location of your source and destination buckets
}

data "google_project" "project" {
}

resource "google_storage_insights_report_config" "config" {
  display_name = "datadog-storage-monitoring"
  location     = local.location
  frequency_options {
    frequency = local.frequency
    start_date {
      day   = "" # Fill in the day
      month = "" # Fill in the month
      year  = "" # Fill in the year
    }
    end_date {
      day   = "" # Fill in the day
      month = "" # Fill in the month
      year  = "" # Fill in the year
    }
  }
  csv_options {
    record_separator = "\n"
    delimiter        = ","
    header_required  = false
  }
  object_metadata_report_options {
    metadata_fields = ["bucket", "name", "project", "size", "updated", "storageClass"]
    storage_filters {
      bucket = local.source_bucket
    }
    storage_destination_options {
      bucket           = google_storage_bucket.report_bucket.name
      destination_path = "${local.source_bucket}/{{date}}"
    }
  }

  depends_on = [
    google_storage_bucket_iam_member.admin
  ]
}

resource "google_storage_bucket" "report_bucket" {
  name                        = local.destination_bucket
  location                    = local.location
  force_destroy               = true
  uniform_bucket_level_access = true
}

resource "google_storage_bucket_iam_member" "admin" {
  bucket = google_storage_bucket.report_bucket.name
  role   = "roles/storage.admin"
  member = "serviceAccount:service-${data.google_project.project.number}@gcp-sa-storageinsights.iam.gserviceaccount.com"
}
```

{{% /collapse-content %}}
<!-- vale on -->

{{% /tab %}}
{{% tab "Autoriser Datadog à créer la configuration en votre nom" %}}

Vous pouvez autoriser Datadog à gérer la configuration du rapport d'inventaire en fournissant les autorisations appropriées à votre compte de service :

1. Accédez à IAM & Admin -> Service accounts
2. Recherchez votre compte de service Datadog et ajoutez le rôle `roles/storageinsights.Admin`
3. Accédez au bucket source que vous souhaitez surveiller et accordez ces autorisations :
   - `roles/storage.insightsCollectorService`
   - `roles/storage.ObjectViewer`
4. Accédez au bucket de destination et accordez ces autorisations :
   - `roles/storage.objectCreator`
   - `roles/storage.insightsCollectorService`

Vous pouvez également créer un rôle personnalisé spécifiquement pour Datadog avec les autorisations requises suivantes :

```
storage.buckets.get
storage.objects.list
storage.buckets.getObjectInsights
storage.buckets.get
storage.objects.create
storageinsights.reportConfigs.get
storageinsights.reportConfigs.create
storageinsights.reportConfigs.list
storageinsights.reportConfigs.update
storage.objects.get
storageinsights.reportDetails.get
storageinsights.reportDetails.list
```

Après avoir accordé les autorisations nécessaires, Datadog peut créer la configuration du rapport d'inventaire avec les détails de votre configuration.

{{% /tab %}}
{{< /tabs >}}

### Étape 5 : Ajoutez le rôle Storage Object Viewer à votre compte de service Datadog {#step-5-add-the-storage-object-viewer-role-to-your-datadog-service-account}

Accordez à Datadog l'autorisation d'accéder aux rapports d'inventaire générés par Google et de les extraire. Cette autorisation doit être appliquée au bucket de destination où les rapports d'inventaire sont stockés.

1. Sélectionnez le bucket de destination pour vos rapports d'inventaire
2. Sur la page des détails du bucket, cliquez sur l'onglet Permissions
3. Sous Permissions, cliquez sur Grant Access pour ajouter un nouveau principal
4. Principal : Saisissez l'adresse e-mail du compte de service Datadog
5. Role : Sélectionnez Storage Object Viewer (`roles/storage.objectViewer`)

### Étapes après la configuration {#post-setup-steps}

Une fois les étapes de configuration terminées, remplissez le formulaire [post-setup][3] avec les informations requises suivantes :
1. Nom du bucket de destination contenant les fichiers d'inventaire
2. Nom du compte de service disposant des autorisations accordées
3. Préfixe sous lequel les fichiers sont stockés dans le bucket de destination (le cas échéant)
4. Nom du bucket source que vous souhaitez surveiller (le bucket produisant les fichiers d'inventaire)
5. Emplacement Google Cloud du bucket de destination contenant les fichiers d'inventaire
6. ID du projet Google Cloud contenant les buckets
7. Nom de l'organisation Datadog

### Validation {#validation}

Pour vérifier votre configuration :
1. Attendez la génération du premier rapport d'inventaire (jusqu'à 24 heures pour les rapports quotidiens ou 7 jours pour les rapports hebdomadaires).
2. Vérifiez la présence des fichiers d'inventaire dans le bucket de destination.
3. Confirmez que l'intégration Datadog peut accéder aux fichiers.
4. Accédez à **Infrastructure** > **Storage Management** > **Installation Recommendations** pour voir si votre bucket configuré apparaît dans la liste.

### Dépannage {#troubleshooting}

Si vous rencontrez des problèmes ou avez besoin d'aide :
- Utilisez un seul bucket de destination pour tous les fichiers d'inventaire par projet Google Cloud.
- Vérifiez que toutes les autorisations sont correctement configurées.
- Si les problèmes persistent, [contactez Datadog][1] en indiquant les détails de votre bucket, l'ID de votre projet Google Cloud et le nom de votre organisation Datadog.

[1]: mailto:storage-monitoring@datadoghq.com
[2]: https://cloud.google.com/storage/docs/insights/using-inventory-reports#enable_the_api
[3]: https://forms.gle/c7b8JiLENDaUEqGk8