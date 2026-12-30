---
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
title: Storage Management para Google Cloud Storage
---
{{< callout url="https://www.datadoghq.com/product-preview/storage-monitoring/" >}}
  Storage Management está en versión preliminar. Solicite acceso para comenzar a monitorear su almacenamiento de objetos.
{{< /callout >}}

## Configuración {#setup}

### Paso 1: Instale la integración de Google Cloud y habilite la recopilación de recursos {#step-1-install-the-google-cloud-integration-and-enable-resource-collection}

Para recopilar métricas de Google Cloud Storage de su proyecto de Google Cloud, instale la integración de Google Cloud en Datadog. Habilite Resource Collection para el proyecto que contiene los buckets que desea monitorear. Resource Collection permite a Datadog asociar las etiquetas de sus buckets con las métricas recopiladas mediante Storage Management.

**Nota**: Aunque puede deshabilitar espacios de nombres de métricas específicos, mantenga habilitado el espacio de nombres de Cloud Storage (gcp.storage).

### Paso 2: Habilite la API de Storage Insights {#step-2-enable-the-storage-insights-api}

Habilite la API de [Storage Insights][2] en su proyecto de Google Cloud.

### Paso 3: Otorgue permisos al agente de servicio {#step-3-grant-service-agent-permissions}

Después de habilitar la API de Storage Insights, se crea automáticamente un agente de servicio a nivel de proyecto con el siguiente formato: `service-PROJECT_NUMBER@gcp-sa-storageinsights.iam.gserviceaccount.com`

El agente de servicio requiere estos roles de IAM:

1. `roles/storage.insightsCollectorService` en el bucket fuente (incluye los permisos storage.buckets.getObjectInsights y storage.buckets.get)
2. `roles/storage.objectCreator` en el bucket de destino (incluye el permiso storage.objects.create)

### Paso 4: Cree una configuración de informe de inventario {#step-4-create-an-inventory-report-configuration}

Puede crear una configuración de informe de inventario de varias maneras. Los métodos más rápidos utilizan la CLI de Google Cloud o plantillas de Terraform. Independientemente del método, asegúrese de que la configuración:

1. Incluya estos campos de metadatos: `"bucket", "name", "project", "size", "updated", "storageClass"`
2. Genera informes CSV con `'\n'` como delimitador y `','` como separador
3. Usa este formato de ruta de destino: `<BUCKET>/{{date}}`, where `<BUCKET>` es el nombre del bucket monitoreado

{{< tabs >}}
{{% tab "Google Cloud CLI" %}}

Use la [Google Cloud CLI][301] para ejecutar el siguiente comando:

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

Copie la siguiente plantilla de Terraform, sustituya los argumentos necesarios y aplíquela en el proyecto de Google Cloud que contiene su bucket.

<!-- vale off -->
{{% collapse-content title="Configuración de Terraform para informes de inventario" level="h4" expanded=true %}}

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
{{% tab "Permita que Datadog cree la configuración en su nombre" %}}

Puede permitir que Datadog maneje la configuración del informe de inventario proporcionando los permisos adecuados a su cuenta de servicio:

1. Vaya a IAM & Admin -> Service accounts
2. Busque su cuenta de servicio de Datadog y agregue el rol `roles/storageinsights.Admin`
3. Vaya al bucket fuente que desea monitorear y otorgue estos permisos:
   - `roles/storage.insightsCollectorService`
   - `roles/storage.ObjectViewer`
4. Vaya al bucket de destino y otorgue estos permisos:
   - `roles/storage.objectCreator`
   - `roles/storage.insightsCollectorService`

Como alternativa, puede crear un rol personalizado específicamente para Datadog con estos permisos requeridos:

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

Después de otorgar los permisos necesarios, Datadog puede crear la configuración del informe de inventario con los detalles de su configuración.

{{% /tab %}}
{{< /tabs >}}

### Paso 5: Agregue el rol Storage Object Viewer a su cuenta de servicio de Datadog {#step-5-add-the-storage-object-viewer-role-to-your-datadog-service-account}

Otorgue a Datadog permiso para acceder y extraer los informes de inventario generados desde Google. Este permiso debe estar en el bucket de destino donde se almacenan los informes de inventario.

1. Seleccione el bucket de destino para sus informes de inventario
2. En la página de detalles del bucket, haga clic en la pestaña Permissions
3. En Permissions, haga clic en Grant Access para agregar un nuevo principal
4. Principal: Ingrese el correo electrónico de la cuenta de servicio de Datadog
5. Role: Seleccione Storage Object Viewer (`roles/storage.objectViewer`)

### Pasos posteriores a la configuración {#post-setup-steps}

Después de completar los pasos de configuración, complete el formulario [posterior a la configuración][3] con la siguiente información requerida:
1. Nombre del bucket de destino que contiene los archivos de inventario
2. Nombre de la cuenta de servicio con los permisos otorgados
3. Prefijo donde se almacenan los archivos en el bucket de destino (si existe)
4. Nombre del bucket fuente que desea monitorear (el bucket que genera los archivos de inventario)
5. Ubicación en Google Cloud del bucket de destino que contiene los archivos de inventario
6. ID del proyecto de Google Cloud que contiene los buckets
7. Nombre de la organización de Datadog

### Validación {#validation}

Para verificar su configuración:
1. Espere a que se genere el primer informe de inventario (hasta 24 horas para informes diarios o 7 días para informes semanales).
2. Revise el bucket de destino para ver si hay archivos de inventario.
3. Confirme que la integración de Datadog pueda acceder a los archivos.
4. Vaya a **Infrastructure** > **Storage Management** > **Installation Recommendations** para ver si el bucket que configuró aparece en la lista.

### Solución de problemas {#troubleshooting}

Si encuentra algún problema o necesita asistencia:
- Utilice solo un bucket de destino para todos los archivos de inventario por proyecto de Google Cloud.
- Verifique que todos los permisos estén configurados correctamente.
- Si los problemas persisten, [contacte a Datadog][1] con los detalles de su bucket, el ID del proyecto de Google Cloud y el nombre de su organización de Datadog.

[1]: mailto:storage-monitoring@datadoghq.com
[2]: https://cloud.google.com/storage/docs/insights/using-inventory-reports#enable_the_api
[3]: https://forms.gle/c7b8JiLENDaUEqGk8