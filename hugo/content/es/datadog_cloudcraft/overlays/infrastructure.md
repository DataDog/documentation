---
description: Utilice la superposición Infrastructure en Cloudcraft para ver los recursos
  agrupados según una jerarquía específica del proveedor en diagramas de arquitectura
  y al solucionar problemas.
further_reading:
- link: /datadog_cloudcraft/overlays/observability/
  tag: Documentación
  text: Superposición Agent
- link: /datadog_cloudcraft/overlays/security/
  tag: Documentación
  text: Superposición de Security
- link: /datadog_cloudcraft/overlays/ccm/
  tag: Documentación
  text: Superposición de Cloud Cost Management
title: Infraestructura
---
## Descripción general {#overview}

La superposición Infrastructure proporciona una visión general amplia de su entorno en la nube al agrupar los recursos en una jerarquía específica del proveedor. Esta es la vista predeterminada al abrir un diagrama de Cloudcraft.

{{< img src="datadog_cloudcraft/infra_overlay_6.png" alt="Superposición Infrastructure en Cloudcraft." style="width:100%;" >}}

## Casos de uso {#use-cases}

La superposición Infrastructure es ideal para:

- Generar diagramas de arquitectura para documentación o presentaciones
- Solucionar problemas de conectividad y relaciones de recursos
- Realizar revisiones de arquitectura de alto nivel
- Incorporar a miembros del equipo a su entorno en la nube

## Agrupación de recursos {#resource-grouping}

Los recursos se agrupan mediante una jerarquía específica del proveedor. Utilice los controles **Group by** en **Full Map Controls** en la parte inferior del diagrama para personalizar la agrupación.

## Interactuar con los recursos {#interact-with-resources}

Haga clic en cualquier recurso para abrir un mini panel y, luego, haga clic en **View Full Details** para abrir un panel lateral con detalles adicionales, que incluyen:

- Tipo y nombre del recurso
- Etiquetas asociadas
- Enlaces a vistas relacionadas de Datadog

## Componentes excluidos {#excluded-components}

Para reducir el desorden visual y resaltar las partes más importantes de su arquitectura, la superposición Infrastructure excluye ciertos componentes de forma predeterminada:

**AWS**
- Volúmenes de EBS
- NAT Gateways
- Transit Gateways

**GCP**
- Compute Disk
- Cronjob de GKE
- Daemonset de GKE
- GKE Deployment
- Trabajo de GKE
- Pod de GKE
- GKE Statefulset

Estos componentes siguen siendo parte de su infraestructura, pero están ocultos para mantener el diagrama enfocado en los recursos principales.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}