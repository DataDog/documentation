---
further_reading:
- link: https://www.datadoghq.com/blog/stream-logs-datadog-dataflow-template/
  tag: Blog
  text: Transmita sus registros de Google Cloud a Datadog con Dataflow
- link: https://learn.datadoghq.com/courses/getting-started-gcp
  tag: Centro de aprendizaje
  text: Introducción a la observabilidad en Google Cloud con Datadog
title: Configuración de Log Forwarding de Google Cloud
---
## Descripción general {#overview}

El reenvío de registros desde su entorno de Google Cloud permite el monitoreo casi en tiempo real de los recursos y actividades que tienen lugar en su organización o carpeta. Puede configurar [monitores de registros][5] para recibir notificaciones sobre problemas, usar [Cloud SIEM][6] para detectar amenazas o aprovechar [Watchdog][7] para identificar problemas desconocidos o comportamiento anómalo.

Los registros se reenvían mediante [Google Cloud Dataflow][4] con la [plantilla de Dataflow de Datadog][3]. Este enfoque permite procesar por lotes y comprimir sus eventos de registro antes de reenviarlos a Datadog, que es la forma más eficiente de reenviar sus registros en términos de uso de la red. Puede especificar qué registros se reenvían con filtros de inclusión y exclusión.

## Configuración {#setup}

{{% collapse-content title="Inicio rápido (recomendado)" level="h3" id="quick-start-log-setup" %}}
#### Elija el método de configuración Quick Start si… {#choose-the-quick-start-setup-method-if}

- Está configurando el reenvío de registros desde Google Cloud por primera vez.
- Prefiere un flujo de trabajo basado en la interfaz de usuario y desea minimizar el tiempo que toma crear y configurar los recursos necesarios.
- Desea automatizar los pasos de configuración en scripts o canalizaciones de CI/CD.

##### Permisos necesarios {#prerequisite-permissions}

{{% google-cloud-logging-setup-permissions %}}

##### Instrucciones {#instructions}

1. En el [mosaico de integración de Google Cloud][100], haga clic en el botón {{< ui >}}Configure Log Collection{{< /ui >}}.
1. Seleccione {{< ui >}}Quick Start{{< /ui >}}. Se genera automáticamente un script de configuración con sus credenciales y su sitio de Datadog.
1. Copie el script de configuración. Puede ejecutar el script localmente o en Google Cloud Shell:
   - Localmente: Puede ser más rápido, pero requiere sus credenciales de Google Cloud y tener [gcloud CLI][101] instalado en su máquina.
   - [Google Cloud Shell][102]: Haga clic en {{< ui >}}Open Google Cloud Shell{{< /ui >}} para ejecutar el script.
1. Después de ejecutar el script, regrese al mosaico de integración de Google Cloud.
1. En la sección {{< ui >}}Select Projects{{< /ui >}}, seleccione las carpetas y proyectos desde los cuales reenviar registros. Si selecciona una carpeta, los registros se reenvían desde todos sus proyectos secundarios.<br>
   **Nota**: Solo las carpetas y los proyectos para los que tiene el acceso y los permisos necesarios aparecen en esta sección. Asimismo, las carpetas y los proyectos sin un nombre para mostrar no aparecen.
1. En la sección {{< ui >}}Dataflow Job Configuration{{< /ui >}}, especifique las opciones de configuración para el trabajo de Dataflow:
   - Seleccione la configuración de implementación (región de Google Cloud y proyecto para alojar los recursos creados---temas y suscripciones de Pub/Sub, un receptor de enrutamiento de registros, una entrada de Secret Manager, una cuenta de servicio, un bucket de Cloud Storage y un trabajo de Dataflow)
   - Seleccione la configuración de escalado (número de trabajadores y número máximo de trabajadores)
   - Seleccione la configuración de rendimiento (número máximo de solicitudes paralelas y tamaño de lote)
   - Seleccione las opciones de ejecución
1. En la sección {{< ui >}}Advanced Configuration{{< /ui >}}, especifique opcionalmente el tipo de máquina para sus máquinas virtuales de trabajador de Dataflow. Si no se selecciona ningún tipo de máquina, Dataflow elige automáticamente un tipo de máquina adecuado según los requisitos de su trabajo. 
1. Opcionalmente, elija especificar filtros de inclusión y exclusión mediante el [lenguaje de consulta de registros][105] de Google Cloud.
1. Revise los pasos que se ejecutarán en la sección {{< ui >}}Complete Setup{{< /ui >}}. Si todo es satisfactorio, haga clic en {{< ui >}}Complete Setup{{< /ui >}}.


[100]: https://app.datadoghq.com/integrations/gcp
[101]: https://docs.cloud.google.com/sdk/docs/install
[102]: https://docs.cloud.google.com/shell/docs
[104]: https://docs.cloud.google.com/dataflow/docs/guides/enable-dataflow-prime
[105]: https://cloud.google.com/logging/docs/view/logging-query-language
{{% /collapse-content %}}

{{% collapse-content title="Terraform" level="h3" id="terraform-log-setup" %}}
#### Elija el método de configuración de Terraform si… {#choose-the-terraform-setup-method-if}

- Usted administra la infraestructura como código y desea mantener la integración de Datadog con Google Cloud bajo control de versiones.
- Necesita configurar varias carpetas o proyectos de manera consistente con bloques de proveedor reutilizables.
- Desea un proceso de implementación repetible y auditable que se ajuste a su entorno administrado por Terraform.

##### Permisos necesarios {#prerequisite-permissions-1}

{{% google-cloud-logging-setup-permissions %}}

##### Instrucciones {#instructions-1}

{{< tabs >}}
{{% tab "Configuración basada en la interfaz de usuario de Datadog" %}}

1. En el [mosaico de integración de Google Cloud][200], haga clic en el botón {{< ui >}}Configure Log Collection{{< /ui >}}.
1. Seleccione {{< ui >}}Terraform{{< /ui >}}.
1. En la sección {{< ui >}}Select Projects{{< /ui >}}, seleccione las carpetas y los proyectos desde los cuales reenviar registros. Si selecciona una carpeta, los registros se reenvían desde todos sus proyectos secundarios.<br>
   **Nota**: Solo las carpetas y los proyectos para los que tiene el acceso y los permisos necesarios aparecen en esta sección. Asimismo, las carpetas y los proyectos sin un nombre para mostrar no aparecen.
1. En la sección {{< ui >}}Dataflow Job Configuration{{< /ui >}}, especifique las opciones de configuración para el trabajo de Dataflow:
   - Seleccione la configuración de implementación (región y proyecto de Google Cloud para alojar los recursos creados---temas y suscripciones de Pub/Sub, un receptor de enrutamiento de registros, una entrada de Secret Manager, una cuenta de servicio, un bucket de Cloud Storage y un trabajo de Dataflow)
   - Seleccione la configuración de escalado (máximo de trabajadores)
   - Seleccione la configuración de rendimiento (número máximo de solicitudes paralelas y tamaño de lote)
   - Seleccione las opciones de ejecución (Streaming Engine está habilitado de forma predeterminada; lea más sobre sus [beneficios][201])
1. En la sección {{< ui >}}Advanced Configuration{{< /ui >}}, especifique opcionalmente el tipo de máquina para sus máquinas virtuales de trabajador de Dataflow. Si no se selecciona ningún tipo de máquina, Dataflow elige automáticamente un tipo de máquina adecuado según los requisitos de su trabajo. 
1. Opcionalmente, elija especificar filtros de inclusión y exclusión mediante el [lenguaje de consulta de registros][203] de Google Cloud.


[200]: https://app.datadoghq.com/integrations/gcp
[201]: https://docs.cloud.google.com/dataflow/docs/streaming-engine#benefits
[202]: https://docs.cloud.google.com/dataflow/docs/guides/enable-dataflow-prime
[203]: https://cloud.google.com/logging/docs/view/logging-query-language
{{% /tab %}}

{{% tab "Configuración manual con el módulo de Terraform" %}}
Consulte las instrucciones en el repositorio [`terraform-gcp-datadog-integration`][300] para configurar y administrar la infraestructura necesaria a través de Terraform.

[300]: https://github.com/GoogleCloudPlatform/terraform-gcp-datadog-integration?tab=readme-ov-file#log-collection-integration---google-cloud-platform-to-datadog
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Manual" level="h3" id="manual-logging-setup" %}}
Las instrucciones en esta sección lo guían a través del proceso de:

1. Creación de un [tema][401] y una [suscripción de extracción][402] de Pub/Sub para recibir registros de un receptor de registros configurado
2. Creación de una cuenta de servicio de trabajador de Dataflow personalizada para proporcionar [privilegios mínimos][403] a los trabajadores de su canalización de Dataflow
3. Creación de un [receptor de registros][404] para publicar registros en el tema de Pub/Sub
4. Creación de un trabajo de Dataflow mediante la [plantilla de Datadog][400] para transmitir registros desde la suscripción de Pub/Sub a Datadog

Usted tiene control total sobre qué registros se envían a Datadog a través de los filtros de registro que crea en el receptor de registros, incluidos los registros de GCE y GKE. Consulte la [página del lenguaje de consulta de Logging][405] de Google para obtener información sobre cómo escribir filtros. Para un examen detallado de la arquitectura creada, consulte [Transmitir registros de Google Cloud a Datadog][406] en el Cloud Architecture Center.

**Nota**: Debe habilitar la **Dataflow API** para usar Google Cloud Dataflow. Consulte [Habilitación de API][407] en la documentación de Google Cloud para obtener más información.

Para recopilar registros de aplicaciones que se ejecutan en GCE o GKE, también puede usar el [Datadog Agent][408].

#### 1. Cree un tema y una suscripción de Cloud Pub/Sub {#1-create-a-cloud-pubsub-topic-and-subscription}

1. Vaya a la [consola de Cloud Pub/Sub][409] y cree un tema nuevo. Seleccione la opción **Add a default subscription** para simplificar la configuración.

   **Nota**: También puede configurar manualmente una [suscripción de Cloud Pub/Sub][410] con el tipo de entrega **Pull**. Si crea manualmente su suscripción de Pub/Sub, deje la casilla `Enable dead lettering` **sin marcar**. Para obtener más detalles, consulte [Funciones de Pub/Sub no admitidas][411].

{{< img src="integrations/google_cloud_platform/create_a_topic.png" alt="La página Create a topic de Google Cloud Console con la casilla Add a default subscription seleccionada" style="width:80%;">}}

2. Asigne a ese tema un nombre explícito como `export-logs-to-datadog` y haga clic en **Create**.

3. Cree un tema adicional y una suscripción predeterminada para manejar cualquier mensaje de registro rechazado por Datadog API. El nombre de este tema se utiliza dentro de la plantilla de Dataflow de Datadog como parte de la configuración de ruta para el `outputDeadletterTopic` [parámetro de plantilla][412]. Cuando haya inspeccionado y corregido cualquier problema en los mensajes fallidos, envíelos de vuelta al tema `export-logs-to-datadog` original ejecutando un trabajo de [plantilla de Pub/Sub a Pub/Sub][413].

4. Datadog recomienda crear un secreto en [Secret Manager][414] con el valor de su clave de API de Datadog válida para su uso posterior en la plantilla de Dataflow de Datadog.

<div class="alert alert-danger">
Los recursos de Cloud Pub/Sub están sujetos a <a href="https://cloud.google.com/pubsub/quotas#quotas">cuotas y limitaciones de Google Cloud</a>. Si la cantidad de registros que tiene supera esas limitaciones, Datadog recomienda que divida sus registros en varios temas. Consulte la sección <a href="#monitor-the-cloud-pubsub-log-forwarding">Supervisar Log Forwarding de Pub/Sub</a> para obtener información sobre cómo configurar notificaciones de supervisión si se acerca a esos límites.
</div>

#### 2. Cree una cuenta de servicio de trabajador de Dataflow personalizada {#2-create-a-custom-dataflow-worker-service-account}

El comportamiento predeterminado para los trabajadores de canalización de Dataflow es utilizar la [cuenta de servicio predeterminada de Compute Engine][416] de su proyecto, la cual otorga permisos a todos los recursos del proyecto. Si está reenviando registros desde un entorno de **producción**, debería crear en su lugar una cuenta de servicio de trabajador personalizada solo con los roles y permisos necesarios, y asignar esta cuenta de servicio a sus trabajadores de canalización de Dataflow.

1. Vaya a la página [Service Accounts][417] en la consola de Google Cloud y seleccione su proyecto.
2. Haga clic en {{< ui >}}CREATE SERVICE ACCOUNT{{< /ui >}} y asigne a la cuenta de servicio un nombre descriptivo. Haga clic en {{< ui >}}CREATE AND CONTINUE{{< /ui >}}.
3. Agregue los roles del proyecto en la tabla de permisos requeridos y haga clic en {{< ui >}}DONE{{< /ui >}}.
4. Vaya al bucket de Cloud Storage que utiliza para los archivos temporales de Dataflow y [otorgue a la cuenta de servicio][431] el rol `roles/storage.objectAdmin` en ese bucket.

##### Permisos requeridos {#required-permissions}

Roles del proyecto:

[Dataflow Worker][419]
: `roles/dataflow.worker` <br> Permite que esta cuenta de servicio realice operaciones de trabajos de Dataflow.

[Pub/Sub Viewer][420]
: `roles/pubsub.viewer` <br> Permite que esta cuenta de servicio visualice mensajes de la suscripción de Pub/Sub con sus registros de Google Cloud.

[Pub/Sub Subscriber][421]
: `roles/pubsub.subscriber` <br> Permite que esta cuenta de servicio consuma mensajes de la suscripción de Pub/Sub con sus registros de Google Cloud.

[Pub/Sub Publisher][422]
: `roles/pubsub.publisher`<br> Permite que esta cuenta de servicio publique mensajes fallidos en una suscripción separada, lo que permite analizar o reenviar los registros.

[Secret Manager Secret Accessor][423]
: `roles/secretmanager.secretAccessor` <br> Permite que esta cuenta de servicio acceda a la clave de API de Datadog en Secret Manager.

Rol del bucket, otorgado solo en el bucket de archivos temporales:

[Storage Object Admin][424]
: `roles/storage.objectAdmin`<br> Permite que esta cuenta de servicio lea y escriba los archivos temporales de Dataflow. Otorgar este rol en el proyecto en su lugar le da a la cuenta de servicio acceso a todos los buckets del proyecto.

**Nota**: La cuenta de servicio no necesita `roles/dataflow.admin`. El usuario que crea el trabajo de Dataflow necesita [permiso para iniciarlo][432], incluido `roles/iam.serviceAccountUser` en la cuenta de servicio del trabajador.

**Nota**: Si no crea una cuenta de servicio personalizada para los trabajadores de la canalización de Dataflow, asegúrese de que la cuenta de servicio predeterminada de Compute Engine tenga los permisos requeridos anteriormente.

#### 3. Exporte registros del tema de Google Cloud Pub/Sub {#3-export-logs-from-google-cloud-pubsub-topic}

1. Vaya a [la página de Logs Explorer][425] en la consola de Google Cloud.
2. Desde la pestaña {{< ui >}}Log Router{{< /ui >}}, seleccione {{< ui >}}Create Sink{{< /ui >}}.
3. Proporcione un nombre para el receptor.
4. Elija _Cloud Pub/Sub_ como destino y seleccione el tema de Cloud Pub/Sub que se creó para ese propósito. **Nota**: El tema de Cloud Pub/Sub puede estar ubicado en un proyecto diferente.
   {{< img src="integrations/google_cloud_pubsub/creating_sink2.png" alt="Exportar registros de Google Cloud Pub/Sub a Pub/Sub" >}}
5. Elija los registros que desea incluir en el receptor con un filtro de inclusión o exclusión opcional. Puede filtrar los registros con una consulta de búsqueda o utilizar la [función de muestra][426]. Por ejemplo, para incluir solo el 10% de los registros con un nivel `severity` de `ERROR`, cree un filtro de inclusión con `severity="ERROR" AND sample(insertId, 0.1)`.
   {{< img src="integrations/google_cloud_platform/sink_inclusion_filter_2.png" alt="El filtro de inclusión para un receptor de registros de Google Cloud con una consulta de severity=ERROR y sample(insertId, 0.1)" >}}
6. Haga clic en {{< ui >}}Create Sink{{< /ui >}}.

**Nota**: Es posible crear varias exportaciones desde Google Cloud Logging al mismo tema de Cloud Pub/Sub con diferentes receptores.

#### 4. Cree y ejecute el trabajo de Dataflow {#4-create-and-run-the-dataflow-job}

1. Vaya a la página [Create job from template][427] en la consola de Google Cloud.
2. Asigne un nombre al trabajo y seleccione un punto de conexión regional de Dataflow.
3. Seleccione `Pub/Sub to Datadog` en el menú desplegable {{< ui >}}Dataflow template{{< /ui >}}, y aparecerá la sección {{< ui >}}Required parameters{{< /ui >}}.
   1. Seleccione la suscripción de entrada en el menú desplegable {{< ui >}}Pub/Sub input subscription{{< /ui >}}.
   1. Ingrese lo siguiente en el campo {{< ui >}}Datadog Logs API URL{{< /ui >}}:
      <pre>https://{{< region-param key="http_endpoint" code="true" >}}</pre>

      **Note**: Ensure that the Datadog site selector on the right of the page is set to your [Datadog site][428] before copying the URL above.

   1. Seleccione el tema creado para recibir los mensajes fallidos en el menú desplegable {{< ui >}}Output deadletter Pub/Sub topic{{< /ui >}}.
   1. Especifique una ruta para los archivos temporales en su bucket de almacenamiento en el campo {{< ui >}}Temporary location{{< /ui >}}.

      {{< img src="integrations/google_cloud_platform/dataflow_parameters.png" alt="Parámetros obligatorios en la plantilla de Dataflow de Datadog" style="width:80%;">}}

4. En {{< ui >}}Optional Parameters{{< /ui >}}, marque {{< ui >}}Include full Pub/Sub message in the payload{{< /ui >}}.

5. Si creó un secreto en Secret Manager con el valor de su clave de API de Datadog como se menciona en el [paso 1](#1-create-a-cloud-pubsub-topic-and-subscription), ingrese el **nombre del recurso** del secreto en el campo {{< ui >}}Google Cloud Secret Manager ID{{< /ui >}}.

   {{< img src="integrations/google_cloud_platform/dataflow_template_optional_parameters.png" alt="Parámetros opcionales en la plantilla de Dataflow de Datadog, con los campos Google Cloud Secret Manager ID y Source of the API key passed resaltados" style="width:80%;">}}

   Consulte [Parámetros de plantilla][412] en la plantilla de Dataflow para obtener detalles sobre el uso de las otras opciones disponibles:

      - `apiKeySource=KMS` with `apiKeyKMSEncryptionKey` set to your [Cloud KMS][429] key ID and `apiKey` set to the encrypted API key
      - **Not recommended**: `apiKeySource=PLAINTEXT` with `apiKey` set to the plaintext API key

6. Si creó una cuenta de servicio personalizada para los trabajadores, selecciónela en el menú desplegable {{< ui >}}Service account email{{< /ui >}}.

   {{< img src="integrations/google_cloud_platform/dataflow_template_service_account.png" alt="Parámetros opcionales en la plantilla de Dataflow de Datadog con el menú desplegable de correo electrónico de la cuenta de servicio resaltado" style="width:80%;">}}

7. Haga clic en {{< ui >}}RUN JOB{{< /ui >}}.

**Nota**: Si tiene una VPC compartida, consulte la página [Especificar una red y una subred][430] en la documentación de Dataflow para obtener pautas sobre cómo especificar los parámetros `Network` y `Subnetwork`.

[400]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-datadog
[401]: https://cloud.google.com/pubsub/docs/create-topic
[402]: https://cloud.google.com/pubsub/docs/create-subscription
[403]: https://cloud.google.com/iam/docs/using-iam-securely#least_privilege
[404]: https://cloud.google.com/logging/docs/export/configure_export_v2#creating_sink
[405]: https://cloud.google.com/logging/docs/view/logging-query-language
[406]: https://cloud.google.com/architecture/partners/stream-cloud-logs-to-datadog
[407]: https://cloud.google.com/apis/docs/getting-started#enabling_apis
[408]: https://docs.datadoghq.com/es/agent/
[409]: https://console.cloud.google.com/cloudpubsub/topicList
[410]: https://console.cloud.google.com/cloudpubsub/subscription/
[411]: https://cloud.google.com/dataflow/docs/concepts/streaming-with-cloud-pubsub#unsupported-features
[412]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-datadog#template-parameters
[413]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-pubsub
[414]: https://console.cloud.google.com/security/secret-manager
[415]: https://cloud.google.com/pubsub/quotas#quotas
[416]: https://cloud.google.com/compute/docs/access/service-accounts#default_service_account
[417]: https://console.cloud.google.com/iam-admin/serviceaccounts
[419]: https://cloud.google.com/dataflow/docs/concepts/access-control#dataflow.worker
[420]: https://cloud.google.com/pubsub/docs/access-control#pubsub.viewer
[421]: https://cloud.google.com/pubsub/docs/access-control#pubsub.subscriber
[422]: https://cloud.google.com/pubsub/docs/access-control#pubsub.publisher
[423]: https://cloud.google.com/secret-manager/docs/access-control#secretmanager.secretAccessor
[424]: https://cloud.google.com/storage/docs/access-control/iam-roles/
[425]: https://console.cloud.google.com/logs/viewer
[426]: https://cloud.google.com/logging/docs/view/logging-query-language#sample
[427]: https://console.cloud.google.com/dataflow/createjob
[428]: https://docs.datadoghq.com/es/getting_started/site/
[429]: https://cloud.google.com/kms/docs
[430]: https://cloud.google.com/dataflow/docs/guides/specifying-networks#shared
[431]: https://cloud.google.com/storage/docs/access-control/using-iam-permissions
[432]: https://cloud.google.com/dataflow/docs/concepts/security-and-permissions#user-managed
{{% /collapse-content %}}

{{% collapse-content title="Suscripción Push de Pub/Sub (heredada)" level="h3" id="pub-sub-push-logging-setup" %}}
<a href="https://docs.datadoghq.com/logs/guide/collect-google-cloud-logs-with-push/" target="_blank">La recopilación de registros de Google Cloud con una suscripción Push de Pub/Sub</a> está en proceso de **desuso**.

La documentación anterior para la suscripción **Push** solo se mantiene para la resolución de problemas o la modificación de configuraciones heredadas.

Datadog recomienda usar en su lugar una suscripción **Pull** con la plantilla de Dataflow de Datadog, como se describe en las secciones de configuración de [Inicio rápido](#quick-start-log-setup) y [Terraform](#terraform-log-setup).
{{% /collapse-content %}}

Consulte la guía [Transmitir registros de Google Cloud a Datadog][1] en el centro de arquitectura de Google Cloud para obtener una explicación más detallada de los pasos y la arquitectura involucrados en el reenvío de registros. Para profundizar en los beneficios de la plantilla de Pub/Sub a Datadog, lea [Transmita sus registros de Google Cloud a Datadog con Dataflow][2] en el blog de Datadog.

## Validación {#validation}

Los nuevos eventos de registro enviados al tópico de Cloud Pub/Sub aparecen en [Datadog Log Explorer][8].

**Nota**: Puede usar la [Calculadora de precios de Google Cloud][9] para calcular los costos potenciales.

## Monitoree el reenvío de registros de Cloud Pub/Sub {#monitor-the-cloud-pubsub-log-forwarding}

La [integración de Google Cloud Pub/Sub][10] proporciona métricas útiles para monitorear el estado del reenvío de registros:

   - `gcp.pubsub.subscription.num_undelivered_messages` para la cantidad de mensajes pendientes de entrega
   - `gcp.pubsub.subscription.oldest_unacked_message_age` para la antigüedad del mensaje no reconocido más antiguo en una suscripción

Use las métricas anteriores con un [monitor de métricas][11] para recibir alertas sobre los mensajes en sus suscripciones de entrada y deadletter.

## Monitoree la canalización de Dataflow {#monitor-the-dataflow-pipeline}

Utilice la [integración de Google Cloud Dataflow][12] de Datadog para monitorear todos los aspectos de sus canalizaciones de Dataflow. Puede ver todas sus métricas clave de Dataflow en el panel predeterminado, enriquecido con datos contextuales como información sobre las instancias de GCE que ejecutan sus cargas de trabajo de Dataflow y su rendimiento de Pub/Sub.

También puede utilizar un [Recommended Monitor][13] preconfigurado para configurar notificaciones sobre aumentos en el tiempo de acumulación en su canalización. Para obtener más información, lea [Monitoree sus canalizaciones de Dataflow con Datadog][14] en el blog de Datadog.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://cloud.google.com/architecture/partners/stream-cloud-logs-to-datadog
[2]: https://www.datadoghq.com/blog/stream-logs-datadog-dataflow-template/
[3]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-datadog
[4]: https://cloud.google.com/dataflow
[5]: /es/monitors/types/log/
[6]: /es/security/cloud_siem/
[7]: /es/watchdog/
[8]: https://app.datadoghq.com/logs
[9]: https://cloud.google.com/products/calculator
[10]: /es/integrations/google-cloud-pubsub/
[11]: /es/monitors/types/metric/
[12]: /es/integrations/google-cloud-dataflow/
[13]: https://www.datadoghq.com/blog/datadog-recommended-monitors/
[14]: https://www.datadoghq.com/blog/monitor-dataflow-pipelines-with-datadog/