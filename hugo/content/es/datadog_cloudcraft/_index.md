---
description: Visualice y analice la infraestructura de AWS, Azure, GCP, OCI y vSphere
  con diagramas de Cloudcraft en tiempo real en Datadog para la resolución de problemas,
  el análisis de seguridad y la optimización de costos.
further_reading:
- link: https://www.datadoghq.com/blog/cloud-architecture-diagrams-cost-compliance-cloudcraft-datadog/
  tag: Blog
  text: Planifique nuevas arquitecturas y realice un seguimiento de su huella en la
    nube con Cloudcraft (Standalone)
- link: https://www.datadoghq.com/blog/introducing-cloudcraft/
  tag: Blog
  text: Cree visualizaciones enriquecidas y actualizadas de su infraestructura de
    AWS con Cloudcraft en Datadog
- link: https://www.datadoghq.com/blog/cloudcraft-security/
  tag: Blog
  text: Identifique y priorice visualmente los riesgos de seguridad mediante Cloudcraft
title: Cloudcraft en Datadog
---
## Descripción general {#overview}

Cloudcraft ofrece una herramienta de visualización de solo lectura potente y en tiempo real para la arquitectura en la nube, lo que le permite explorar, analizar y administrar su infraestructura con facilidad. Esta guía, que no debe confundirse con la [documentación de Cloudcraft independiente][1], describe la funcionalidad, la configuración y los casos de uso de Cloudcraft *en Datadog*, detalla sus beneficios para distintos tipos de usuarios y destaca sus características y capacidades clave.

<div class="alert alert-info">Esta documentación se aplica al producto Cloudcraft <em>en Datadog</em>. Para obtener información sobre el producto independiente Cloudcraft, consulte la documentación de <a href="/cloudcraft">Cloudcraft (Standalone)</a>.</div>

La funcionalidad principal de Cloudcraft es su capacidad para generar diagramas de arquitectura detallados. Estos diagramas representan visualmente los recursos de AWS, Azure, GCP, OCI y vSphere, lo que le permite explorar y analizar sus entornos. Los diagramas de Cloudcraft están optimizados para ofrecer claridad y rendimiento, proporcionando una interfaz intuitiva para navegar por implementaciones a gran escala. Esto ayuda a los equipos a:

- Rastrear incidentes hasta sus causas raíz a través de las dependencias de la infraestructura.
- Determinar si la infraestructura es la causa de un incidente, como el tráfico entre regiones que provoca latencia o mayores costos. 
- Analizar y abordar las configuraciones de seguridad incorrectas más relevantes.
- Incorporar a nuevos miembros del equipo.
- Acelerar el MTTR de incidentes y las tareas de gobernanza proactiva simplificando la navegación por la infraestructura.

{{< img src="datadog_cloudcraft/cloudcraft_with_gcp_tab_2.mp4" alt="Video que muestra un diagrama de Cloudcraft con la capa Security. Se selecciona una instancia de EC2, lo que abre un mini panel, y View Full Details abre el panel lateral. En la sección Security del panel lateral, se enumeran las configuraciones incorrectas. Se hace clic en el botón Investigate junto a una de las configuraciones incorrectas, lo que abre un panel con detalles de la configuración incorrecta, una sección Next Steps con opciones de corrección y un Context Graph" video=true >}}

## Requisitos previos {#prerequisites}

{{< tabs >}}
{{% tab "AWS" %}}

- Para acceder a Cloudcraft en Datadog, necesita el `cloudcraft_read` [permiso](#permissions).
- [Recopilación de recursos][2] debe estar habilitada para sus cuentas de AWS.
- Para obtener la mejor experiencia, Datadog recomienda encarecidamente utilizar la política administrada por AWS [`SecurityAudit`][5] o la política más permisiva [`ReadOnlyAccess`][6].

- Ver contenido en la [superposición de Security][10] requiere que se habiliten productos adicionales:
  - Para ver las configuraciones de seguridad incorrectas y los riesgos de identidad, [Cloud Security][3] debe estar habilitado.
  - Para ver datos confidenciales, [Sensitive Data Scanner][12] debe estar habilitado. Para que un usuario pueda activar la capa, debe tener el permiso [`data_scanner_read`][13].

**Nota**: Cloudcraft se adapta a los permisos restrictivos excluyendo los recursos inaccesibles. Por ejemplo, si no otorga permiso para enumerar depósitos de S3, el diagrama excluye esos depósitos. Si los permisos bloquean ciertos recursos, se muestra una alerta en la interfaz de usuario.

<div class="alert alert-warning">
Habilitar la recopilación de recursos puede afectar sus costos de AWS CloudWatch. Para evitar estos cargos, deshabilite las métricas {{< ui >}}Usage{{< /ui >}} en la pestaña {{< ui >}}Metric Collection{{< /ui >}} de <a href="https://app.datadoghq.com/integrations/amazon-web-services">Datadog AWS Integration</a>.
</div>

{{< img src="/infrastructure/resource_catalog/aws_usage_toggle.png" alt="El servicio Usage resaltado en la pestaña Metric Collection del mosaico de integración de AWS" style="width:100%;" >}}

[2]: /es/integrations/amazon_web_services/#resource-collection
[3]: /es/security/cloud_security_management
[5]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/SecurityAudit.html
[6]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/ReadOnlyAccess.html
[10]: /es/datadog_cloudcraft/overlays#security
[12]: /es/security/sensitive_data_scanner
[13]: /es/account_management/rbac/permissions/#compliance

{{% /tab %}}
{{% tab "Azure" %}}

- Para acceder a Cloudcraft en Datadog, necesita el `cloudcraft_read` [permiso](#permissions).
- Necesita el Datadog Admin Role o cualquier rol con el permiso `azure_configurations_manage`. Consulte las instrucciones de [configuración de Azure][16] para obtener más información.  

- Habilite la [recopilación de recursos][14] para sus cuentas de Azure:
  1. Navegue a [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Azure{{< /ui >}}][15].
  2. Agregue su suscripción de Azure seleccionando {{< ui >}}\+ Add New App Registration{{< /ui >}} si aún no se ha agregado.
  3. Seleccione la App Registration que contiene su suscripción de Azure.
  4. En la pestaña {{< ui >}}Resource Collection{{< /ui >}}, asegúrese de que el interruptor {{< ui >}}Enable Resource Collection{{< /ui >}} esté habilitado.

- Ver contenido en la [superposición de Security][10] requiere que se habiliten productos adicionales:
  - Para ver las configuraciones de seguridad incorrectas y los riesgos de identidad, debe habilitar [Cloud Security][3].

[3]: /es/security/cloud_security_management
[10]: /es/datadog_cloudcraft/overlays#security
[14]: /es/getting_started/integrations/azure/
[15]: https://app.datadoghq.com/integrations/azure
[16]: /es/integrations/guide/azure-manual-setup/?tab=azurecli#setup

{{% /tab %}}
{{% tab "GCP" %}}

- Para acceder a Cloudcraft en Datadog, necesita el `cloudcraft_read` [permiso](#permissions).
- Habilite la [recopilación de recursos][17] para sus cuentas de GCP:
  1. En Datadog, navegue a {{< ui >}}Datadog Setup{{< /ui >}} > {{< ui >}}Integration Catalog{{< /ui >}} > {{< ui >}}Google Cloud{{< /ui >}}.
  2. Haga clic en el nombre de su proyecto y, luego, seleccione {{< ui >}}Resource Collection{{< /ui >}}.
  3. Habilite el interruptor {{< ui >}}Enable Resource Collection{{< /ui >}}.

- Ver contenido en la [superposición de Security][10] requiere que se habiliten productos adicionales:
  - Para ver las configuraciones de seguridad incorrectas y los riesgos de identidad, debe habilitar [Cloud Security][3].

**Nota**: La vista de costos de [Cloud Cost Management][11] y los datos confidenciales en la superposición de Security no están disponibles para las cuentas de GCP. La vista CCM Recommendations es compatible.

[3]: /es/security/cloud_security_management
[10]: /es/datadog_cloudcraft/overlays#security
[11]: /es/datadog_cloudcraft/overlays/ccm/
[17]: /es/integrations/google_cloud_platform/#resource-changes-collection
[18]: https://app.datadoghq.com/integrations/google-cloud-platform
[19]: /es/datadog_cloudcraft/overlays#observability

{{% /tab %}}
{{% tab "OCI" %}}

- Para acceder a Cloudcraft en Datadog, necesita el `cloudcraft_read` [permiso](#permissions).
- Agregue su tenencia de OCI a la [integración de Oracle Cloud Infrastructure][20] y habilite la [recopilación de recursos][21].

- Para ver contenido en la [superposición de Security][10] se requiere habilitar productos adicionales:
  - Para ver las configuraciones de seguridad incorrectas y los riesgos de identidad, debe habilitar [Cloud Security][3].

[3]: /es/security/cloud_security_management
[10]: /es/datadog_cloudcraft/overlays#security
[20]: /es/integrations/oracle_cloud_infrastructure/
[21]: /es/integrations/oracle_cloud_infrastructure/#resource-collection

{{% /tab %}}
{{% tab "vSphere" %}}

- Para acceder a Cloudcraft en Datadog, necesita el `cloudcraft_read` [permiso](#permissions).
- El Datadog Agent debe estar instalado en su entorno de vSphere. La comprobación de vSphere se incluye en el paquete del Datadog Agent.
- La [integración de vSphere][22] debe estar habilitada y configurada.

**Nota**: Solo las superposiciones de Infrastructure y Monitors están disponibles para las cuentas de vSphere.

[22]: /es/integrations/vsphere/

{{% /tab %}}
{{< /tabs >}}

## Primeros pasos {#getting-started}

Para comenzar a usar Cloudcraft, siga estos pasos:
1. Navegue a [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Resources{{< /ui >}} > {{< ui >}}Cloudcraft{{< /ui >}}][7]. 
2. Se muestra un diagrama en tiempo real de los recursos en su entorno.

**Nota**: Si su entorno tiene más de 10 000 recursos, filtre el diagrama por cuenta, región o etiquetas para visualizarlo.

{{< img src="datadog_cloudcraft/getting_started_5.png" alt="Primeros pasos en Cloudcraft, mostrando una lista de recursos para la cuenta y región seleccionadas" style="width:100%;" >}}

<div class="alert alert-tip">Los nombres de las cuentas de proveedor en los menús desplegables provienen de sus respectivos mosaicos de integración:
<ul>
<li><strong>AWS</strong>: El nombre {{< ui >}}Account{{< /ui >}} proviene de las etiquetas de su cuenta de AWS en el mosaico de integración de AWS.</li>
<li><strong>Azure</strong>: El nombre {{< ui >}}Subscription{{< /ui >}} proviene del nombre de la suscripción en la lista de suscripciones administradas del mosaico de integración de Azure.</li>
<li><strong>GCP</strong>: El menú desplegable {{< ui >}}Project{{< /ui >}} muestra los ID de sus proyectos de GCP del mosaico de integración de Google Cloud.</li>
<li><strong>OCI</strong>: El nombre {{< ui >}}Tenancy{{< /ui >}} proviene de su tenancy en el mosaico de integración de Oracle Cloud Infrastructure.</li>
</ul>
</div>

### Group By {#group-by}

Con Group By, Cloudcraft divide su diagrama en secciones distintas según el tipo de grupo. Esta función ofrece una perspectiva clara y organizada de sus recursos, lo que la hace especialmente útil para visualizar entornos de nube complejos.

Haga clic en {{< ui >}}Full Map Controls{{< /ui >}} en la parte inferior del diagrama para mostrar las opciones de {{< ui >}}Group by{{< /ui >}} disponibles. Haga clic en el icono de ojo de una agrupación, como VPC o Region, para mostrarla u ocultarla, incluidas las capas Network ACL (Network Access Control List), Security Group y Subnet. Para agrupar por una etiqueta, haga clic en {{< ui >}}\+ Tags{{< /ui >}}.

{{< img src="datadog_cloudcraft/cloudcraft_group_by_with_network_acl_3.png" alt="Función Group by en Cloudcraft, con el menú Group By resaltado." >}}

#### Agrupar por etiquetas {#group-by-tags}

Puede agrupar recursos por etiquetas de AWS y Azure, como aplicación, servicio, equipo o centro de costos, para organizar su vista por equipo o carga de trabajo. Al agrupar por etiquetas, se muestran etiquetas codificadas por colores en cada grupo. Al agrupar por la etiqueta `service`, se muestra un bloque elevado para indicar visualmente la agrupación de servicios.

**Nota**: La agrupación por etiquetas es compatible con etiquetas de AWS, etiquetas de Azure, labels de GCP, etiquetas de OCI y etiquetas de vSphere. Las etiquetas del Datadog Agent (por ejemplo, etiquetas `env` o `team` configuradas localmente) no son compatibles.

{{< img src="datadog_cloudcraft/cloudcraft_group_by_with_team_tags_3.png" alt="Página de inicio de Cloudcraft con Group by resaltado y agrupación por Team" >}}

### Vistas guardadas {#saved-views}

Las vistas guardadas le permiten guardar los filtros específicos de su diagrama que más le importan, lo que facilita la resolución de problemas mediante consultas limitadas a sus cuentas, regiones, entornos y recursos.

Para aplicar una vista guardada a su diagrama:

- Navegue a [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Resources{{< /ui >}} > {{< ui >}}Cloudcraft{{< /ui >}}][7]. Seleccione una o más cuentas, regiones y recursos. Aplique los filtros deseados a su vista guardada y luego haga clic en {{< ui >}}\+Save as new view{{< /ui >}}.
- Haga clic en {{< ui >}}Views{{< /ui >}} en la parte superior izquierda de la vista del diagrama y seleccione la vista guardada deseada. El diagrama se actualiza automáticamente para reflejar la vista elegida.

{{< img src="datadog_cloudcraft/saved_views_2.png" alt="Captura de pantalla de las vistas guardadas" style="width:50%;" >}}

### Explorar recursos {#explore-resources}

Utilice la función de zoom para identificar los recursos más críticos. A medida que amplía el diagrama, aparecen más nombres de recursos. Al hacer clic en un recurso se abre un mini panel con información básica. En el mini panel, haga clic en {{< ui >}}View Full Details{{< /ui >}} para abrir un panel lateral con datos de observabilidad, costos y seguridad, junto con enlaces cruzados a otros productos relevantes de Datadog.

{{< img src="datadog_cloudcraft/cloudcraft_with_security_4.mp4" alt="Video que muestra cómo acercar un diagrama de Cloudcraft, hacer clic en un bucket de S3 para abrir su mini panel y hacer clic en View Full Details para abrir el panel lateral con los hallazgos de seguridad del bucket" video=true >}}

#### Selector de proyección {#projection-toggle}

Cambie la proyección de 3D (predeterminada) a 2D para visualizar sus recursos desde arriba.

{{< img src="datadog_cloudcraft/cloudcraft_2D_4.png" alt="Página de inicio de Cloudcraft con el interruptor 2D habilitado" >}}

### Filtrado y búsqueda {#filtering-and-search}

Los diagramas se pueden filtrar por etiquetas, como equipo, aplicación o servicio, lo que le permite concentrarse en los recursos relevantes mientras mantiene el contexto a través de los recursos conectados. Además, Cloudcraft proporciona una potente función de búsqueda y resaltado, lo que facilita la ubicación de recursos específicos o grupos de recursos.

En {{< ui >}}Full Map Controls{{< /ui >}}, haga clic en el menú {{< ui >}}\+ Filter{{< /ui >}} para filtrar sus recursos por etiquetas de uso común como servicio, equipo, región y más. Además, haga clic en la opción {{< ui >}}More Filters{{< /ui >}} para filtrar por etiquetas de AWS y Azure, etiquetas personalizadas y etiquetas de Terraform. La opción de filtro recarga el diagrama para mostrar solo la infraestructura que coincide con los criterios de filtro.

### Buscar y resaltar {#search-and-highlight}

Utilice la barra de búsqueda para localizar recursos en el diagrama por nombre, ID o etiqueta. Esta función es eficaz para encontrar recursos específicos dentro de su arquitectura en la nube. Resalta los recursos que coinciden con los criterios de búsqueda en el diagrama, sin crear un nuevo diagrama, y atenúa los elementos que no coinciden.

{{< img src="datadog_cloudcraft/search_highlight_6.mp4" alt="Video que muestra la función de búsqueda y resaltado en Cloudcraft" video=true >}}

## Permisos {#permissions}

Para acceder a Cloudcraft en Datadog, necesita el permiso `cloudcraft_read`. Este permiso se incluye de forma predeterminada en el rol Datadog Read Only. Si su organización utiliza roles personalizados, agregue este permiso al rol correspondiente. Para obtener más información sobre la administración de permisos, consulte la [documentación de RBAC][14].

## Próximos pasos {#next-steps}

Aprenda a navegar entre [superposiciones integradas][4] para ver su arquitectura desde diferentes perspectivas. Cada superposición está diseñada para respaldar objetivos operativos específicos, tales como:

- [Infrastructure][8]: Vista de alto nivel de servicios y recursos.
- [Agent][9]: Indica qué hosts tienen instalado el Agent y qué funciones de observabilidad están habilitadas.
- [Security][10]: Visibilidad de IAM, firewall y grupos de seguridad.
- [Cloud Cost Management][11]: Realice un seguimiento y optimice el gasto en recursos.
- [APM][15]: Visualice trazas distribuidas entre recursos en la nube (solo AWS, Preview).

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/cloudcraft
[2]: /es/integrations/amazon_web_services/#resource-collection
[3]: /es/security/cloud_security_management
[4]: /es/datadog_cloudcraft/overlays
[5]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/SecurityAudit.html
[6]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/ReadOnlyAccess.html
[7]: https://app.datadoghq.com/cloud-maps
[8]: /es/datadog_cloudcraft/overlays#infrastructure
[9]: /es/datadog_cloudcraft/overlays#observability
[10]: /es/datadog_cloudcraft/overlays#security
[11]: /es/datadog_cloudcraft/overlays/ccm/
[12]: /es/security/sensitive_data_scanner
[13]: /es/account_management/rbac/permissions/#compliance
[14]: /es/account_management/rbac/permissions/#infrastructure
[15]: /es/datadog_cloudcraft/overlays/apm/