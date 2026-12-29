---
aliases:
- /fr/integrations/guide/storage-monitoring-setup
further_reading:
- link: https://www.datadoghq.com/blog/datadog-storage-monitoring/
  tag: Blog
  text: Optimisez et dépannez le stockage cloud à grande échelle avec Storage Monitoring
- link: https://www.datadoghq.com/blog/storage-monitoring-recommendations/
  tag: Blog
  text: Réduisez les coûts de stockage cloud et améliorez l'efficacité opérationnelle
    avec Datadog Storage Monitoring
private: true
title: Gestion du stockage
---
## Présentation {#overview}

Storage Management pour Amazon S3, Google Cloud Storage et Azure Blob Storage fournit des analyses approfondies au niveau des préfixes pour vous aider à comprendre exactement comment votre stockage est utilisé. Avec Storage Management, vous pouvez :
- **Identifier l'origine des dépenses dans votre bucket** : ventilez les coûts de stockage par préfixe afin de savoir quelles charges de travail, équipes ou environnements sont à l'origine de la croissance.
- **Identifier les données froides** : repérez les buckets contenant des préfixes rarement consultés et déplacez les données froides vers des niveaux de stockage moins coûteux.
- **Ajuster les règles de rétention et de cycle de vie grâce aux données** : les métriques de lecture/écriture et d'ancienneté indiquent quand les objets ont été utilisés pour la dernière fois, ce qui vous permet de transférer les préfixes inutilisés vers Glacier, Intelligent-Tiering et d'autres classes à faible coût.
- **Surveiller la fraîcheur des données** : les métriques d'ancienneté indiquent la date de la dernière mise à jour de chaque préfixe, vous permettant ainsi de confirmer que les sauvegardes et autres données sensibles au facteur temps sont bien enregistrées dans les préfixes au moment voulu.

Vous pouvez accéder à Storage Management dans Datadog en accédant à **Infrastructure** > [**Storage Management**][1].

Utilisez les guides ci-dessous pour configurer Storage Management dans Datadog pour votre service de stockage cloud.

{{< card-grid card_width="225px" >}}
  {{< image-card href="/infrastructure/storage_management/amazon_s3" src="integrations_logos/amazon_s3.png" alt="Amazon S3" >}}
  {{< image-card href="/infrastructure/storage_management/google_cloud_storage" src="integrations_logos/google_cloud_storage.png" alt="Google Cloud Storage" >}}
  {{< image-card href="/infrastructure/storage_management/azure_blob_storage" src="integrations_logos/azure_blob_storage.png" alt="Stockage Blob Azure" >}}
{{< /card-grid >}}

[1]: https://app.datadoghq.com/storage-management