---
description: Utilice la capa de Security en Cloudcraft para identificar exposiciones
  de seguridad, configuraciones incorrectas y vulnerabilidades en su arquitectura.
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: Documentación
  text: Superposición de infraestructura
- link: /datadog_cloudcraft/overlays/observability/
  tag: Documentación
  text: Capa de Agent
- link: /datadog_cloudcraft/overlays/ccm/
  tag: Documentación
  text: Superposición de Cloud Cost Management
- link: /security/
  tag: Documentación
  text: Cloud Security
title: Security
---
## Descripción general {#overview}

<div class="alert alert-info">La capa de Security no está disponible para cuentas de vSphere.</div>

La capa de Security resalta posibles exposiciones de seguridad en su arquitectura y agrupa los recursos por Region, VPC y Security Group. Muestra los hallazgos de seguridad detectados por Cloud Security, ayudándole a:

- Identificar problemas de seguridad directamente en los diagramas de infraestructura
- Analizar hallazgos en contexto, para que pueda priorizar la remediación:
  - Configuraciones incorrectas
  - Riesgos de identidad
  - Datos sensibles (solo buckets de S3)
- Evaluar su postura de seguridad antes de implementar aplicaciones

Esta vista es ideal para mapear superficies de ataque durante pruebas de penetración o auditorías de seguridad. Para mantener el diagrama enfocado, se excluyen componentes como volúmenes EBS y puertas de enlace NAT. 

## Investigue configuraciones incorrectas y riesgos de identidad {#investigate-misconfigurations-and-identity-risks}

De forma predeterminada, la capa de Security muestra configuraciones incorrectas o riesgos de identidad de gravedad crítica, alta y media, que puede filtrar en la leyenda en la parte inferior derecha del diagrama. Utilice los botones {{< ui >}}Misconfigurations{{< /ui >}}, {{< ui >}}Vulnerabilities{{< /ui >}}, {{< ui >}}Identity Risks{{< /ui >}} y {{< ui >}}Sensitive Data{{< /ui >}} en la parte superior del diagrama para cambiar entre los tipos de hallazgos.

Puede hacer clic en cualquier recurso que tenga hallazgos para abrir un mini panel y luego hacer clic en {{< ui >}}View Full Details{{< /ui >}} para abrir un panel lateral con más detalles, lo que permite investigar más a fondo sin salir del diagrama. Haga clic en {{< ui >}}Investigate{{< /ui >}} para obtener más contexto sobre el hallazgo y aprender cómo remediarlo.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_overlay_misconfigurations_4.png" alt="Capa de Security en Cloudcraft con Misconfigurations seleccionado y un panel lateral de recursos abierto, con el botón Security overlay y el botón Investigate resaltados" style="width:100%;" >}}

## Investigue datos sensibles {#investigate-sensitive-data}

**Nota**: La visualización de datos sensibles está disponible solo para cuentas de AWS.

Puede ver las coincidencias de datos sensibles de sus buckets de S3. Haga clic en un bucket con coincidencias para abrir un mini panel con el número de coincidencias y luego haga clic en {{< ui >}}View Full Details{{< /ui >}} para abrir un panel lateral que enumera los archivos del bucket con coincidencias de datos sensibles. Pase el cursor sobre un nombre de archivo y haga clic en su botón {{< ui >}}Inspect in AWS{{< /ui >}}.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_overlay_sensitive_data_4.png" alt="Capa de Security en Cloudcraft con Sensitive Data seleccionado y el panel lateral de un bucket de S3 abierto, con la pestaña Sensitive Data y el botón Inspect in AWS resaltados." style="width:100%;" >}}

## Investigue las vulnerabilidades {#investigate-vulnerabilities}

Vea las coincidencias de vulnerabilidades de seguridad asociadas con sus instancias de EC2. Haga clic en una instancia que tenga una vulnerabilidad coincidente para abrir un mini panel con el número de vulnerabilidades por gravedad y luego haga clic en {{< ui >}}View Full Details{{< /ui >}} para abrir un panel lateral con datos detallados de las vulnerabilidades, incluidos la gravedad, los paquetes afectados y el estado de explotación. Para un análisis más profundo, haga clic en {{< ui >}}Investigate{{< /ui >}} para obtener más contexto sobre la vulnerabilidad y aprender cómo remediarla.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_vuln_4.png" alt="Capa de Security en Cloudcraft con Vulnerabilities seleccionado y el panel lateral de una instancia de EC2 abierto, con el botón Vulnerabilities y el botón Investigate resaltados." style="width:100%;" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}