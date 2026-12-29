---
description: Utilice la superposición del Agent en Cloudcraft para ver dónde está
  instalado el Datadog Agent y qué funciones están habilitadas por servidor.
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: Documentación
  text: Superposición de infraestructura
- link: /datadog_cloudcraft/overlays/security/
  tag: Documentación
  text: Superposición de Security
- link: /datadog_cloudcraft/overlays/ccm/
  tag: Documentación
  text: Superposición de Cloud Cost Management
- link: /agent/fleet_automation/
  tag: Documentación
  text: Fleet Automation
title: Agent
---
## Descripción general {#overview}

<div class="alert alert-info">La superposición del Agent no está disponible para cuentas de vSphere.</div>

La superposición del Agent muestra dónde está instalado el Datadog Agent y qué funciones están habilitadas por servidor, como Application Performance Monitoring (APM), Cloud Network Monitoring (CNM), Log Management y más. Esto le ayuda a evaluar las brechas de visibilidad en todo su entorno.

## Realizar acciones en los servidores {#take-action-on-hosts}

Haga clic en un servidor para abrir un mini panel con su versión del Agent y los productos de Datadog habilitados en él. En el mini panel, haga clic en {{< ui >}}View Full Details{{< /ui >}} para abrir un panel lateral con enlaces directos a Fleet Automation, donde puede implementar una configuración o actualizar el Agent. Para seleccionar varios servidores o grupos de recursos para acciones masivas, mantenga presionada la tecla <kbd>Command</kbd> en Mac o la tecla <kbd>Control</kbd> en Windows mientras hace clic en cada uno.

{{< img src="datadog_cloudcraft/overlays/observability_overlay_with_fleet_4.mp4" alt="Superposición del Agent en Cloudcraft, hacer clic en un servidor para abrir su mini panel y luego abrir el panel lateral para implementar una configuración o actualizar el Agent con Fleet Automation." video=true >}}

## Ver la cobertura de Datadog {#view-datadog-coverage}

Encima del diagrama, seleccione un producto, como APM, Logs o CNM, para ver qué servidores cubre. Seleccione {{< ui >}}Summary{{< /ui >}} para ver dónde está instalado el Agent.

### Leyenda {#legend}

La leyenda en la parte inferior derecha del diagrama muestra cuántos servidores hay en cada estado.

| Color del pin | Descripción                                                                                          |
|-----------|------------------------------------------------------------------------------------------------------|
| Verde     | El Agent está instalado y, si seleccionó un producto, el producto cubre el servidor                   |
| Naranja    | El Agent está instalado, pero el producto seleccionado no cubre el servidor. En la vista de versión del Agent, el Agent está desactualizado. |
| Gris      | El Agent no está instalado                                                                           |

### Funcionalidades rastreadas {#tracked-features}

La superposición del Agent rastrea la cobertura de los siguientes productos:

| Funcionalidad           | Descripción                                                        |
|-------------------|--------------------------------------------------------------------|
| Versión del Agent     | Verifica si el Datadog Agent está instalado y comprueba su versión         |
| GPU Monitoring    | Cobertura de GPU Monitoring                                            |
| APM               | Application Performance Monitoring (trazas recopiladas)              |
| CSPM              | Cobertura de Cloud Security Misconfigurations                          |
| WP                | Cobertura de Workload Protection                                       |
| Logs              | Estado de la recopilación de Log Management                                   |
| CNM               | Cobertura de Cloud Network Monitoring                                  |
| Process           | Monitoreo de procesos habilitado                                         |
| USM               | Cobertura de Universal Service Monitoring                           |
| CSM VM Hosts      | Cobertura de Cloud Security Vulnerabilities en servidores                |
| CSM VM Containers | Cobertura de Cloud Security Vulnerabilities en contenedores           |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}