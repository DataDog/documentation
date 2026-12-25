---
description: Revise los propietarios de servicio y las ubicaciones de código recomendados
  para mantener su Catálogo completo y actualizado.
further_reading:
- link: /internal_developer_portal/catalog/set_up/
  tag: Documentación
  text: Configurar Catalog
- link: /internal_developer_portal/catalog/set_up/ownership/
  tag: Documentación
  text: Defina quién es responsable de las entidades del Catálogo
title: Catalog Manager
---
{{< callout url="https://www.datadoghq.com/product-preview/catalog-manager-preview/" btn_hidden="false" header="¡Únase a la vista previa!" >}}
Catalog Manager está en versión preliminar. Utilice este formulario para solicitar acceso.
{{< /callout >}}

Catalog Manager reduce el trabajo manual de mantener su Catálogo completo y actualizado al detectar ubicaciones de código y recomendar propietarios de servicio. Con un solo clic, puede completar los metadatos faltantes en lugar de editar las definiciones de las entidades manualmente.

Tener responsables y ubicaciones de código precisos ayuda a sus equipos a:

- **Identificar y resolver problemas**: Vaya de un problema en producción al código que hay detrás.
- **Responder a incidentes más rápido**: Dirija las alertas e incidentes al equipo responsable del servicio afectado.
- **Dejar claro quién es responsable**: Asigne a cada servicio un equipo responsable de su estado y estándares.

{{< img src="/internal_developer_portal/manager/catalog-manager.png" alt="La página de Catalog Manager en Datadog." style="width:60%;">}}

## Requisitos previos {#prerequisites}

- La integración de código fuente de [GitHub][1] o [GitLab][2], configurada con permisos de lectura habilitados.
- [Datadog Teams][3] configurado para su organización, para que las recomendaciones puedan asignarse a los equipos existentes.

## Revisar recomendaciones {#review-recommendations}

1. En Datadog, vaya a {{< ui >}}IDP{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}} > [{{< ui >}}Catalog Manager{{< /ui >}}][4].
1. (Opcional) Cambie la vista de la lista para mostrar las recomendaciones relevantes para sus equipos de Datadog:
   - Entidades de las que su equipo ya es responsable
   - Entidades de las que Datadog recomienda que su equipo sea responsable
1. Elija una acción:
   - {{< ui >}}Accept{{< /ui >}}: Guarde el valor en la entidad en el Catálogo.
   - {{< ui >}}Dismiss{{< /ui >}}: Rechace una recomendación incorrecta.

Las recomendaciones también aparecen en la tabla del Catálogo y en el panel lateral de cada servicio.

### Actualice las entidades gestionadas como código {#update-entities-managed-as-code}

Aceptar una recomendación guarda el valor en el Catálogo. Si gestiona la entidad con un archivo YAML, Datadog también abre automáticamente una solicitud de extracción para añadir el valor a ese archivo. Integre la solicitud de extracción para evitar que sincronizaciones posteriores sobrescriban el valor aceptado.

Para abrir solicitudes de extracción automáticamente, Datadog necesita:
  - La [integración de GitHub][1] configurada para su organización
  - Una cuenta de GitHub conectada a Datadog para el usuario que realiza el cambio
  - Acceso de escritura para ese usuario en el repositorio que contiene el archivo YAML

Puede desactivar las solicitudes de extracción automáticas en [configuración][5]. Si lo hace, actualice el archivo YAML manualmente después de aceptar una recomendación.

## Cómo funcionan las recomendaciones {#how-recommendations-work}

### Recomendaciones sobre propietarios de servicios {#service-owner-recommendations}

Datadog utiliza las siguientes señales para recomendar a un propietario de servicio:

| Señal | Descripción |
|---|---|
| **CODEOWNERS de GitHub** | El código del servicio reside en una ruta que su archivo `CODEOWNERS` de GitHub asigna a este equipo. |
| **CODEOWNERS de GitLab** | El código del servicio reside en una ruta que su archivo `CODEOWNERS` de GitLab asigna a este equipo. |
| **Enrutamiento de notificaciones de monitor** | Las notificaciones de monitor del servicio se enrutan a este equipo de guardia. |
| **Etiquetas de monitor** | Los monitores del servicio tienen una etiqueta `team` para este equipo. |

### Recomendaciones de ubicación de código {#code-location-recommendations}

Datadog utiliza las siguientes señales para encontrar dónde reside el código de un servicio. Cada recomendación muestra las señales en las que se basa:

| Señal | Descripción |
|---|---|
| **Enlace manual** | El servicio se vinculó manualmente a este repositorio en la [configuración de Source Code Integration][6]. |
| **Reportado por el SDK de APM** | El SDK de APM del servicio [reporta este repositorio][7]. |
| **Coincidencia de commit** | Los spans de APM del servicio incluyen un ID de commit de este repositorio (por ejemplo, en la etiqueta `version`). |
| **Coincidencia de imagen de contenedor** | El servicio ejecuta una imagen de contenedor que CI creó a partir de este repositorio. |
| **Punto de entrada del servicio** | Datadog encontró el archivo en el repositorio donde se inicia el servicio. |
| **Coincidencia de nombre** | El nombre del repositorio es similar al nombre del servicio. Revise antes de aceptar. |

La mayoría de las señales detectan solo el repositorio. **El punto de entrada del servicio** también puede detectar la ruta del archivo.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/github/configuration
[2]: https://app.datadoghq.com/integrations/gitlab-source-code?subPath=configuration
[3]: /es/account_management/teams/
[4]: https://app.datadoghq.com/software?selectedComponent=suggestionsTable
[5]: https://app.datadoghq.com/software/settings/code-sync
[6]: https://app.datadoghq.com/source-code/setup/apm
[7]: /es/source_code/service-mapping/