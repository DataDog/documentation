---
aliases:
- /es/integrations/guide/storage-monitoring-setup
further_reading:
- link: https://www.datadoghq.com/blog/datadog-storage-monitoring/
  tag: Blog
  text: Optimice y solucione problemas de almacenamiento en la nube a escala con Storage
    Monitoring
- link: https://www.datadoghq.com/blog/storage-monitoring-recommendations/
  tag: Blog
  text: Reduzca los costos de almacenamiento en la nube y mejore la eficiencia operativa
    con Datadog Storage Monitoring
private: true
title: Gestión de almacenamiento
---
## Descripción general {#overview}

Storage Management para Amazon S3, Google Cloud Storage y Azure Blob Storage proporciona análisis detallados a nivel de prefijo para ayudarle a entender exactamente cómo se utiliza su almacenamiento. Con Storage Management puede:
- **Identifique de dónde proviene el gasto en su bucket**: Desglose el costo de almacenamiento por prefijo para que sepa qué cargas de trabajo, equipos o entornos impulsan el crecimiento.
- **Identifique datos fríos**: Detecte buckets con prefijos a los que rara vez se accede y mueva los datos fríos a niveles de menor costo.
- **Ajuste las reglas de retención y ciclo de vida con datos**: Las métricas de lectura/escritura y antigüedad muestran cuándo se utilizaron los objetos por última vez, para que pueda trasladar los prefijos no utilizados a Glacier, Intelligent-Tiering y otras clases de bajo costo.
- **Monitoree si los datos están actualizados**: Las métricas de antigüedad muestran cuándo se actualizó cada prefijo por última vez, para que pueda confirmar que las copias de seguridad y otros datos que deben estar disponibles a tiempo lleguen a los prefijos cuando corresponde.

Puede acceder a Storage Management en Datadog navegando a **Infrastructure** > [**Storage Management**][1].

Utilice las guías a continuación para configurar Storage Management en Datadog para su servicio de almacenamiento en la nube.

{{< card-grid card_width="225px" >}}
  {{< image-card href="/infrastructure/storage_management/amazon_s3" src="integrations_logos/amazon_s3.png" alt="Amazon S3" >}}
  {{< image-card href="/infrastructure/storage_management/google_cloud_storage" src="integrations_logos/google_cloud_storage.png" alt="Almacenamiento de Google Cloud" >}}
  {{< image-card href="/infrastructure/storage_management/azure_blob_storage" src="integrations_logos/azure_blob_storage.png" alt="Azure Blob Storage" >}}
{{< /card-grid >}}

[1]: https://app.datadoghq.com/storage-management