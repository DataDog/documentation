---
aliases:
- /es/network_monitoring/devices/sd-wan
description: Conozca qué integraciones son compatibles con Network Device Monitoring
  (NDM)
further_reading:
- link: /network_monitoring/devices/data
  tag: doc
  text: Referencia de métricas de SNMP
- link: https://www.datadoghq.com/blog/monitor-meraki/
  tag: Blog
  text: Haga un seguimiento de Cisco Meraki con Datadog
- link: https://www.datadoghq.com/architecture/network-observability-sd-wan-reference-architecture/
  tag: Centro de arquitectura
  text: Arquitectura de referencia de SD-WAN
title: Integraciones admitidas de NDM
---
## Descripción general {#overview}

Network Device Monitoring (NDM) admite un conjunto creciente de integraciones para routers, switches, firewalls, plataformas SD-WAN e infraestructura virtual. Utilice las tablas a continuación para encontrar qué integraciones admiten la recopilación de NDM y cómo se conecta cada una a Datadog.

<div class="alert alert-info">Más allá de las integraciones que se muestran a continuación, NDM incluye perfiles SNMP integrados para más de 80 <a href="/network_monitoring/devices/supported_devices/">proveedores admitidos</a>.</div>

## Redes definidas por software {#software-defined-networking}

Las siguientes integraciones cubren **plataformas de redes definidas por software y de borde** que admiten la recopilación de NDM. SD-WAN es un tipo de tecnología de red que utiliza principios de redes definidas por software (SDN) para gestionar y optimizar el rendimiento de las redes de área amplia (WAN). Proporcionan visibilidad sobre el estado del enlace, el rendimiento y la conectividad en sitios distribuidos.

{{< card-grid card_width="130px" >}}
  {{< image-card href="/integrations/cisco-aci/" src="integrations_logos/cisco-aci_small.svg" alt="cisco-aci" >}}
  {{< image-card href="/integrations/cisco-sdwan/" src="integrations_logos/cisco-sdwan_small.svg" alt="cisco-sdwan" >}}
  {{< image-card href="/integrations/velocloud-sd-wan/" src="integrations_logos/velocloud-sd-wan_small.svg" alt="velocloud" >}}
  {{< image-card href="/integrations/fortinet-fortimanager/" src="integrations_logos/fortinet-fortimanager_small.svg" alt="fortinet fortimanager" >}}
  {{< image-card href="/integrations/versa/" src="integrations_logos/versa-networks-logo-small.svg" alt="versa" >}}
  {{< image-card href="/integrations/hpe-aruba-edgeconnect/" src="integrations_logos/snmp-aruba_small.svg" alt="hpe aruba edgeconnect" >}}
{{< /card-grid >}}

| Integración | Resumen | Tipo de recopilación |
|---|---|---|
| [Cisco ACI](/integrations/cisco-aci/) | Monitorea la topología de la estructura de Cisco Application Centric Infrastructure (ACI), el estado de los grupos de puntos de conexión y el estado de las políticas de los inquilinos a través de la API REST de APIC. | Basado en Agent |
| [Cisco SD-WAN](/integrations/cisco-sdwan/) | Recopila métricas de estado del dispositivo, estado del túnel y rendimiento del enlace WAN de Cisco Catalyst SD-WAN (vManage) a través de la API REST de vManage. | Basado en Agent |
| [VMware VeloCloud SD-WAN](/integrations/velocloud-sd-wan/) | Monitorea el estado del dispositivo perimetral SD-WAN, la calidad del enlace y el rendimiento de la aplicación desde la API de VMware VeloCloud Orchestrator. | Basado en rastreador |
| [Fortinet FortiManager](/integrations/fortinet-fortimanager/) | Recopila el inventario de dispositivos gestionados, el estado de implementación de políticas y las métricas de estado del sistema de Fortinet FortiManager a través de su API JSON-RPC. | Basado en rastreador |
| [Versa Networks](/integrations/versa/) | Monitorea los dispositivos Versa SD-WAN para conocer el estado del dispositivo, el rendimiento del SLA y las métricas de enrutamiento que tienen en cuenta las aplicaciones a través de la API de Versa Director. | Basado en Agent |
| [HPE Aruba EdgeConnect](/integrations/hpe-aruba-edgeconnect/) | Monitorea los dispositivos EdgeConnect SD-WAN gestionados por Orchestrator para conocer el estado del dispositivo, el rendimiento de las interfaces y los túneles, la QoS y las métricas de SLA de los circuitos a través de las API REST de Orchestrator y de los dispositivos. | Basado en Agent |

## Redes inalámbricas {#wireless-networking}

Las siguientes integraciones cubren **plataformas de redes inalámbricas** que admiten la recopilación de NDM. Estas integraciones proporcionan visibilidad de los puntos de acceso inalámbricos, las conexiones de clientes y el rendimiento de la red en toda su infraestructura inalámbrica.

{{< card-grid card_width="200px">}}
  {{< image-card href="/integrations/meraki/" src="integrations_logos/meraki.png" alt="meraki" >}}
  {{< image-card href="/integrations/juniper-mist/" src="integrations_logos/juniper-mist_small.svg" alt="juniper-mist" >}}
  {{< image-card href="/integrations/aruba-central/" src="integrations_logos/aruba-central_small.svg" alt="aruba-central" >}}
  {{< image-card href="/integrations/cisco-catalyst-center/" src="integrations_logos/cisco_small.svg" alt="cisco catalyst center" >}}
{{< /card-grid >}}

| Integración | Resumen | Tipo de recopilación |
|---|---|---|
| [Cisco Meraki](/integrations/meraki/) | Recopila el estado de los dispositivos de red, el recuento de clientes y el rendimiento del enlace ascendente de las redes gestionadas en la nube de Cisco Meraki a través de la API de Meraki Dashboard. | Basado en rastreador |
| [Juniper Mist](/integrations/juniper-mist/) | Proporciona visibilidad de extremo a extremo de la infraestructura de red inalámbrica, cableada y WAN de Juniper Mist gestionada en la nube, incluidos puntos de acceso, switches y gateways a través de la API de Juniper Mist. | Basado en rastreador |
| [Aruba Central](/integrations/aruba-central/) | Monitorea dispositivos de red administrados por Aruba Central, incluidos puntos de acceso y switches, para obtener métricas de estado y rendimiento a través de la API de Aruba Central. | Basado en rastreador |
| [Cisco Catalyst Center](/integrations/cisco-catalyst-center/) | Monitorea switches, routers, controladores inalámbricos y puntos de acceso administrados por Cisco Catalyst Center, incluyendo inventario de dispositivos, puntajes de estado de sitios y clientes, y problemas de Assurance, a través de la API REST de Catalyst Center. | Basado en Agent |

## Gestión de red y seguridad {#network-and-security-management}

Las siguientes integraciones cubren **plataformas de gestión de firewall** que admiten la recopilación de NDM. Estas integraciones proporcionan visibilidad del inventario, el estado y el rendimiento del firewall en toda su infraestructura de seguridad.

{{< card-grid card_width="130px" >}}
  {{< image-card href="/integrations/pan-firewall/" src="integrations_logos/palo-alto-panorama_small.svg" alt="palo alto networks panorama" >}}
{{< /card-grid >}}

| Integración | Resumen | Tipo de recopilación |
|---|---|---|
| [Palo Alto Networks Panorama](/integrations/pan-firewall/#metrics) | Detecta firewalls administrados por Panorama y recopila métricas de inventario, alta disponibilidad, interfaz, túnel, enrutamiento y recursos de cada firewall a través de la API XML de PAN-OS. | Basado en Agent |

## Virtualización {#virtualization}

NDM también puede monitorear **entornos virtualizados** que exponen telemetría de red a través de integraciones basadas en SNMP o API. Estas integraciones le ayudan a correlacionar el rendimiento a nivel de servidor con las métricas de red física.

{{< card-grid card_width="200px">}}
  {{< image-card href="/integrations/vsphere/" src="integrations_logos/vsphere.png" alt="vsphere" >}}
  {{< image-card href="/integrations/openstack/" src="integrations_logos/openstack.png" alt="openstack" >}}
  {{< image-card href="/integrations/proxmox/" src="integrations_logos/proxmox_small.svg" alt="proxmox" >}}
{{< /card-grid >}}

| Integración | Resumen | Tipo de recopilación |
|---|---|---|
| [VMware vSphere](/integrations/vsphere/) | Monitorea servidores, máquinas virtuales, almacenes de datos y clústeres de vSphere para obtener métricas de utilización de recursos y rendimiento de red a través de la API de vCenter. | Basado en Agent |
| [OpenStack](/integrations/openstack/) | Recopila métricas de hipervisor, VM y red virtual de los servicios de OpenStack, incluidos Nova, Neutron y Cinder. | Basado en Agent |
| [Proxmox VE](/integrations/proxmox/) | Monitorea nodos, VM y contenedores de Proxmox Virtual Environment para obtener métricas de uso de recursos y estado del clúster a través de la API REST de Proxmox. | Basado en Agent |

## Próximos pasos {#next-steps}

- Revise la lista de [dispositivos NDM compatibles][1] para obtener una vista completa de los perfiles disponibles de forma predeterminada.
- Aprenda a [agregar perfiles SNMP personalizados][2] para extender NDM a dispositivos que no aparecen aquí.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/network_monitoring/devices/supported_devices
[2]: /es/network_monitoring/devices/profiles/