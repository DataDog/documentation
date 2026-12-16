---
aliases:
- /fr/network_monitoring/devices/sd-wan
description: Découvrez quelles intégrations sont prises en charge par Network Device
  Monitoring (NDM)
further_reading:
- link: /network_monitoring/devices/data
  tag: doc
  text: Référence des métriques SNMP
- link: https://www.datadoghq.com/blog/monitor-meraki/
  tag: Blog
  text: Surveiller Cisco Meraki avec Datadog
- link: https://www.datadoghq.com/architecture/network-observability-sd-wan-reference-architecture/
  tag: Architecture Center
  text: Architecture de référence SD-WAN
title: Intégrations prises en charge par NDM
---
## Présentation {#overview}

Network Device Monitoring (NDM) prend en charge un ensemble croissant d'intégrations pour les routeurs, les commutateurs, les pare-feux, les plateformes SD-WAN et l'infrastructure virtuelle. Utilisez les tableaux ci-dessous pour savoir quelles intégrations prennent en charge la collecte NDM et comment chacune se connecte à Datadog.

<div class="alert alert-info">Au-delà des intégrations présentées ci-dessous, NDM inclut des profils SNMP intégrés pour plus de 80 <a href="/network_monitoring/devices/supported_devices/">fournisseurs pris en charge</a>.</div>

## Réseautage défini par logiciel {#software-defined-networking}

Les intégrations suivantes couvrent les **plateformes de réseautage défini par logiciel et de périphérie** qui prennent en charge la collecte NDM. Le SD-WAN est un type de technologie réseau qui utilise les principes du réseautage défini par logiciel (SDN) pour gérer et optimiser les performances des réseaux étendus (WAN). Elles offrent une visibilité sur l'état des liens, le débit et la connectivité entre les sites distribués.

{{< card-grid card_width="130px" >}}
  {{< image-card href="/integrations/cisco-aci/" src="integrations_logos/cisco-aci_small.svg" alt="cisco-aci" >}}
  {{< image-card href="/integrations/cisco-sdwan/" src="integrations_logos/cisco-sdwan_small.svg" alt="cisco-sdwan" >}}
  {{< image-card href="/integrations/velocloud-sd-wan/" src="integrations_logos/velocloud-sd-wan_small.svg" alt="velocloud" >}}
  {{< image-card href="/integrations/fortinet-fortimanager/" src="integrations_logos/fortinet-fortimanager_small.svg" alt="fortinet fortimanager" >}}
  {{< image-card href="/integrations/versa/" src="integrations_logos/versa-networks-logo-small.svg" alt="versa" >}}
  {{< image-card href="/integrations/hpe-aruba-edgeconnect/" src="integrations_logos/snmp-aruba_small.svg" alt="hpe aruba edgeconnect" >}}
{{< /card-grid >}}

| Intégration | Résumé | Type de collecte |
|---|---|---|
| [Cisco ACI](/integrations/cisco-aci/) | Surveille la topologie de la fabric Cisco Application Centric Infrastructure (ACI), l'état des groupes d'endpoints et le statut des politiques des locataires via l'API REST APIC. | Via un Agent |
| [Cisco SD-WAN](/integrations/cisco-sdwan/) | Collecte les métriques de santé des appareils, de statut des tunnels et de performance des liaisons WAN depuis Cisco Catalyst SD-WAN (vManage) via l'API REST vManage. | Via un Agent |
| [VMware VeloCloud SD-WAN](/integrations/velocloud-sd-wan/) | Surveille l'état des appareils de périphérie SD-WAN, la qualité des liaisons et les performances des applications à partir de l'API VMware VeloCloud Orchestrator. | Par exploration |
| [Fortinet FortiManager](/integrations/fortinet-fortimanager/) | Collecte l'inventaire des appareils gérés, le statut de déploiement des politiques et les métriques de santé du système depuis Fortinet FortiManager via son API JSON-RPC. | Par exploration |
| [Versa Networks](/integrations/versa/) | Surveille les appliances Versa SD-WAN pour la santé des appareils, les performances SLA et les métriques de routage tenant compte des applications via l'API Versa Director. | Via un Agent |
| [HPE Aruba EdgeConnect](/integrations/hpe-aruba-edgeconnect/) | Surveille les appliances EdgeConnect SD-WAN gérées par Orchestrator pour la santé des appareils, les performances des interfaces et des tunnels, la QoS et les métriques SLA des circuits via les API REST d'Orchestrator et de l'appareil. | Via un Agent |

## Réseautage sans fil {#wireless-networking}

Les intégrations suivantes couvrent les **plateformes de réseautage sans fil** qui prennent en charge la collecte NDM. Ces intégrations offrent une visibilité sur les points d'accès sans fil, les connexions clients et les performances réseau sur l'ensemble de votre infrastructure sans fil.

{{< card-grid card_width="200px">}}
  {{< image-card href="/integrations/meraki/" src="integrations_logos/meraki.png" alt="meraki" >}}
  {{< image-card href="/integrations/juniper-mist/" src="integrations_logos/juniper-mist_small.svg" alt="juniper-mist" >}}
  {{< image-card href="/integrations/aruba-central/" src="integrations_logos/aruba-central_small.svg" alt="aruba-central" >}}
  {{< image-card href="/integrations/cisco-catalyst-center/" src="integrations_logos/cisco_small.svg" alt="cisco catalyst center" >}}
{{< /card-grid >}}

| Intégration | Résumé | Type de collecte |
|---|---|---|
| [Cisco Meraki](/integrations/meraki/) | Collecte le statut des appareils réseau, le nombre de clients et les performances de liaison montante depuis les réseaux gérés par le cloud Cisco Meraki via l'API Meraki Dashboard. | Par exploration |
| [Juniper Mist](/integrations/juniper-mist/) | Fournit une visibilité de bout en bout sur l'infrastructure réseau sans fil, filaire et WAN Juniper Mist gérée par le cloud, y compris les points d'accès, les commutateurs et les passerelles via l'API Juniper Mist. | Par exploration |
| [Aruba Central](/integrations/aruba-central/) | Surveille les appareils réseau gérés par Aruba Central, y compris les points d'accès et les commutateurs, pour obtenir des métriques de santé et de performance via l'API Aruba Central. | Par exploration |
| [Cisco Catalyst Center](/integrations/cisco-catalyst-center/) | Surveille les commutateurs, les routeurs, les contrôleurs sans fil et les points d'accès gérés par Cisco Catalyst Center, y compris l'inventaire des appareils, les scores de santé des sites et des clients, ainsi que les problèmes d'Assurance, via l'API REST Catalyst Center. | Via un Agent |

## Gestion du réseau et de la sécurité {#network-and-security-management}

Les intégrations suivantes couvrent **les plateformes de gestion de pare-feu** qui prennent en charge la collecte NDM. Ces intégrations offrent une visibilité sur l'inventaire, la santé et les performances des pare-feu dans l'ensemble de votre infrastructure de sécurité.

{{< card-grid card_width="130px" >}}
  {{< image-card href="/integrations/pan-firewall/" src="integrations_logos/palo-alto-panorama_small.svg" alt="palo alto networks panorama" >}}
{{< /card-grid >}}

| Intégration | Résumé | Type de collecte |
|---|---|---|
| [Palo Alto Networks Panorama](/integrations/pan-firewall/#metrics) | Découvre les pare-feu gérés par Panorama et collecte l'inventaire, les données de haute disponibilité, les métriques d'interface, de tunnel, de routage et de ressources de chaque pare-feu via l'API XML PAN-OS. | Via un Agent |

## Virtualisation {#virtualization}

NDM peut également surveiller **des environnements virtualisés** qui exposent la télémétrie réseau via SNMP ou des intégrations basées sur une API. Ces intégrations vous aident à corréler les performances des hosts avec les métriques du réseau physique.

{{< card-grid card_width="200px">}}
  {{< image-card href="/integrations/vsphere/" src="integrations_logos/vsphere.png" alt="vsphere" >}}
  {{< image-card href="/integrations/openstack/" src="integrations_logos/openstack.png" alt="openstack" >}}
  {{< image-card href="/integrations/proxmox/" src="integrations_logos/proxmox_small.svg" alt="proxmox" >}}
{{< /card-grid >}}

| Intégration | Résumé | Type de collecte |
|---|---|---|
| [VMware vSphere](/integrations/vsphere/) | Surveille l'utilisation des ressources et les performances réseau des hosts vSphere, des machines virtuelles, des banques de données et des clusters via l'API vCenter. | Via un Agent |
| [OpenStack](/integrations/openstack/) | Collecte les métriques de l'hyperviseur, des VM et du réseau virtuel à partir des services OpenStack, notamment Nova, Neutron et Cinder. | Via un Agent |
| [Proxmox VE](/integrations/proxmox/) | Surveille les nœuds, les VM et les conteneurs de Proxmox Virtual Environment pour l'utilisation des ressources et l'état du cluster via l'API REST Proxmox. | Via un Agent |

## Étapes suivantes {#next-steps}

- Consultez la liste des [appareils NDM pris en charge][1] pour obtenir une vue complète des profils disponibles prêts à l'emploi.
- Découvrez comment [ajouter des profils SNMP personnalisés][2] pour étendre NDM aux appareils non répertoriés ici.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/network_monitoring/devices/supported_devices
[2]: /fr/network_monitoring/devices/profiles/