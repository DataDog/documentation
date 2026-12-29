---
description: Visualisez comment les services, les conteneurs, les pods, les hosts
  et les chemins réseau sont connectés, puis limitez votre investigation à une ressource
  ou à une connexion précise.
further_reading:
- link: /network_monitoring/cloud_network_monitoring/setup/
  tag: Documentation
  text: Configurer Cloud Network Monitoring
- link: /network_monitoring/network_path/setup/
  tag: Documentation
  text: Configurer Network Path
- link: /network_monitoring/devices/
  tag: Documentation
  text: Network Device Monitoring
- link: /network_monitoring/devices/topology/
  tag: Documentation
  text: Carte de topologie des appareils
- link: /network_monitoring/cloud_network_monitoring/network_map/
  tag: Documentation
  text: CNM Network Map
- link: https://www.datadoghq.com/blog/datadog-l1-to-l7-map/
  tag: Blog
  text: Cartographiez les dépendances de service et identifiez la dégradation avec
    la carte L1 à L7 de Datadog
site_support_id: network_l1_l7_map
title: Carte L1 à L7
---
{{< callout url="https://www.datadoghq.com/product-preview/l1-to-l7-map/" btn_hidden="false" header="Rejoignez la Preview !">}}
La carte L1 à L7 est en préversion. Remplissez le formulaire pour demander l'accès.
{{< /callout >}}

## Présentation {#overview}

{{< img src="network_performance_monitoring/l1_l7_map/l1-to-l7-map-overview.png" alt="La carte L1 à L7 dans la vue Resource View pour un service, avec ses connexions amont et aval, sa pile de composition et son volet de détails." >}}

La carte L1 à L7 rassemble le contexte de l'application, de l'infrastructure et du réseau sur une seule carte. Utilisez-le pour :

- **Examiner une ressource** : voyez sur quoi s'exécute un service, un conteneur, un pod ou un host et avec quelles ressources il communique. Les signaux réseau, tels que les retransmissions et les échecs de connexion, indiquent l'état de santé de chaque connexion.
- **Examiner une connexion** : sélectionnez une source et une destination pour comparer leurs ressources de support, le trafic observé et le Network Path {{< tooltip text="hops" tooltip="Un routeur ou un autre appareil réseau par lequel passe le trafic pour atteindre la destination." >}}. Visualisez la latence de chaque segment le long du chemin.

La carte utilise des données provenant de Cloud Network Monitoring (CNM), de l'APM, de Container Monitoring, de Kubernetes, de Network Path et de Network Device Monitoring (NDM).

La carte L1 à L7 diffère des autres cartes réseau dans Datadog :

- La [CNM Network Map][20] affiche le trafic entre des groupes de ressources dans votre environnement. La carte L1 à L7 affiche une ressource ou une connexion unique à travers les couches application, infrastructure et réseau.
- La [Device Topology Map][13] affiche les connexions physiques entre les appareils réseau. La carte L1 à L7 affiche les appareils réseau sous forme de sauts sur un chemin réseau.

Pour commencer à utiliser la carte, consultez la section [Naviguer dans la carte L1 à L7](#navigate-the-l1-to-l7-map). Pour des workflows étape par étape, consultez la section [Étudier un problème avec la carte L1 à L7](#investigate-an-issue-with-the-l1-to-l7-map).

## Prérequis {#prerequisites}

La carte L1 à L7 n'impose aucune exigence particulière concernant la version de l'Agent. Elle utilise les données collectées par les produits Datadog suivants. Respectez les exigences relatives à l'Agent et à la plateforme pour chaque produit que vous utilisez.

| Produit | Requis | Ce qu'il ajoute à la carte |
|---|---|---|
| [Cloud Network Monitoring][1] | Oui | Le trafic réseau entre les ressources, ainsi que les conteneurs, pods et hosts sur lesquels chaque ressource s'exécute (sa pile de composition). Sans données CNM, la carte affiche une vue partielle qui omet la pile de composition et le trafic observé. Les données de Network Path s'affichent lorsqu'elles sont disponibles. |
| [APM][2] | Non | Services dans la pile de composition. |
| [Container Monitoring][3] | Non | Conteneurs dans la pile de composition, pour les charges de travail exécutées dans des conteneurs. |
| [Kubernetes][4] | Non | Pods dans la pile de composition, pour les charges de travail exécutées sur Kubernetes. |
| [Network Path][5] | Non | Le chemin réseau saut par saut entre une source et une destination, avec la latence de bout en bout, la perte de sonde et les exécutions de test sans réponse. |
| [Network Device Monitoring][6] | Non | Le panneau latéral pour les appareils réseau qui apparaissent comme des sauts sur un chemin réseau. |

Avant d'utiliser la carte, ouvrez [CNM][14] et vérifiez que le trafic apparaît pour les ressources que vous souhaitez étudier. Si ce n'est pas le cas, [configurez Cloud Network Monitoring][8] avant de continuer. Si vous utilisez Network Path, ouvrez également [Network Path][15] et vérifiez qu'il existe un chemin entre la source et la destination que vous souhaitez étudier.

## Fonctionnement de la carte L1 à L7 {#how-the-l1-to-l7-map-works}

### Mise en page de la carte {#map-layout}

La carte montre deux types de relations entre les ressources :

- **Composition** : où une ressource s'exécute. Par exemple, un service s'exécute sur des conteneurs, les conteneurs s'exécutent dans des pods, et les pods s'exécutent sur des hosts. La composition n'est pas du trafic réseau.
- **Connexions** : Communication réseau entre les ressources. CNM montre le trafic réel entre les ressources, tel que le Datadog Agent l'observe. Network Path montre l'itinéraire que ses tests empruntent, saut par saut.

La carte montre la composition sous forme de pile verticale, appelée _pile de composition_, dans l'ordre suivant de haut en bas : **Services**, **Containers**, **Pods** et **Hosts**. La carte ignore les couches qui ne s'appliquent pas à une ressource.

Pour garder la carte lisible, chaque groupe de ressources et chaque ligne de connexion affiche un nombre limité d'éléments. Le reste est regroupé dans un élément **+N more**.

Le reste de la disposition dépend de la vue : Resource View ou Connection View.

#### Disposition de la vue Resource View {#resource-view-layout}

Dans la vue Resource View, la carte se centre sur la ressource sélectionnée, appelée _ressource explorée_, et la met en évidence. Sa pile de composition apparaît au milieu de la carte. Lorsque vous explorez un service, la pile affiche les conteneurs, les pods et les hosts sur lesquels le service s'exécute. Lorsque vous explorez un conteneur, un pod ou un host, la pile affiche également les services qui s'y exécutent.

{{< img src="network_performance_monitoring/l1_l7_map/resource-view-layout.png" alt="Vue Resource View pour un host, avec ses services, conteneurs et pods au-dessus, ainsi que ses connexions amont et aval." style="width:60%;" >}}

Les connexions de la ressource explorée apparaissent de chaque côté de la pile :

- Les ressources qui envoient du trafic vers la ressource explorée apparaissent sur la gauche, sous **Upstream**.
- Les ressources qui en reçoivent du trafic apparaissent à droite, sous **Downstream**.

Les ressources en amont et en aval sont du même type que la ressource explorée, comme des services pour un service ou des pods pour un pod. L'exception est {{< tooltip text="external endpoints" tooltip="Une destination identifiée par une adresse IP ou un nom de host et un port, plutôt que par un service, un conteneur, un pod ou un host." >}}, qui peut apparaître en aval de tout type de ressource. Lorsque CNM et Network Path disposent tous deux de données pour la même connexion, la carte combine les données en une seule ligne.

#### Disposition de la vue Connection View {#connection-view-layout}

Dans la vue Connection View, la carte affiche la pile de composition de la source à gauche et celle de la destination à droite. Lorsque la destination est un endpoint, la carte affiche uniquement la pile de la source.

{{< img src="network_performance_monitoring/l1_l7_map/connection-view-two-stacks-centered.png" alt="Vue Connection View pour deux services, avec la pile de composition de chaque service en dessous et une ligne de connexion CNM entre eux." style="width:60%;" >}}

La source et la destination doivent être du même type de ressource, comme deux services ou deux pods. La seule exception est un {{< tooltip text="external endpoint" tooltip="Une destination identifiée par une adresse IP ou un nom de host et un port, plutôt que par un service, un conteneur, un pod ou un host." >}}, qui peut être la destination pour tout type de source.

Entre les deux piles, la carte affiche les données CNM et Network Path sous forme de lignes distinctes :

- **Connexions réseau** : Trafic que CNM observe entre la source et la destination.
- **Network Path** : L'itinéraire depuis un host sur lequel la source s'exécute vers un host sur lequel la destination s'exécute, ou vers un endpoint de destination. La carte affiche chaque {{< tooltip text="hop" tooltip="Un routeur ou un autre appareil réseau que le trafic traverse en route vers la destination." >}} le long de l'itinéraire, qui est basé sur Network Path {{< tooltip text="test results" tooltip="Network Path exécute des tests depuis un host vers une destination et enregistre l'itinéraire que chaque test emprunte. La carte utilise les résultats des tests de la période sélectionnée." >}}.

{{< img src="network_performance_monitoring/l1_l7_map/connection-view-network-path.png" alt="Un chemin réseau d'un host vers un endpoint à travers deux groupes AS, avec les latences de segment et une ligne de connexion CNM au-dessus." >}}

Lorsque la source et la destination sont des services, des conteneurs ou des pods, la carte n'affiche un chemin que lorsque la destination du test est un host sur lequel la destination s'exécute. Les chemins vers d'autres destinations, comme un équilibreur de charge devant la destination, n'apparaissent pas.

Lorsque Network Path teste plus d'une paire de hosts, la carte affiche le chemin le moins sain. Les autres chemins se réduisent en un élément **+N more**. Le chemin le moins sain ne passe pas nécessairement entre les hosts les moins sains des deux piles.

La carte regroupe les sauts dans le même {{< tooltip text="autonomous system (AS)" tooltip="Un réseau exploité par une organisation, tel qu'un fournisseur d'accès Internet ou un fournisseur cloud." >}}. Chaque ligne entre deux sauts ou groupes AS est un _segment de chemin réseau_.

### État de la carte et signaux réseau {#map-status-and-network-signals}

Chaque ressource et connexion sur la carte possède un état : **Healthy**, **Degraded**, **Critical** ou **Unknown**. La carte utilise les signaux CNM et Network Path pour déterminer l'état sur la période sélectionnée. CNM évalue les signaux de connexion TCP, tels que les échecs d'établissement de connexion, les réinitialisations et les retransmissions. Network Path évalue les exécutions de tests TCP pour détecter des signaux tels que la perte de sondes et les tests sans réponse. Les tests UDP et ICMP n'affectent pas l'état.

#### État de la ressource {#resource-status}

La carte calcule l'état d'une ressource à partir des observations réseau pertinentes pour cette ressource dans la vue actuelle. Par exemple, l'état d'une ressource en amont ou en aval ne couvre que son trafic avec la ressource explorée. Dans Connection View, les états ne couvrent que le trafic de la source vers la destination. L'état d'une ressource peut changer lorsque vous l'explorez.

CNM détermine l'état de la ressource lorsque l'état CNM est connu. Si l'état CNM est Unknown, Network Path détermine l'état. Si aucun des deux produits ne dispose de suffisamment de données, l'état est Unknown.

#### État de la relation {#relationship-status}

Chaque ligne entre deux ressources représente une relation. Son état dépend du type de relation :

- **Connexion CNM** : l'état est basé sur les signaux CNM pour la connexion.
- **Chemin réseau** : l'état est basé sur les signaux Network Path pour les tests du chemin.
- **Connexion combinée** : dans Resource View, une ligne qui combine les données CNM et Network Path reçoit un état de chaque produit. CNM détermine l'état de la ligne lorsque l'état CNM est connu. Sinon, Network Path le détermine.
- **Composition** : aucun état. Une ligne de composition représente une relation structurelle, telle qu'un service s'exécutant sur un conteneur.

#### Couleurs d'état {#status-colors}

La couleur du contour d'une ressource et la couleur d'une ligne de connexion indiquent leur état :

- **Rouge** : Critical
- **Orange** : Degraded
- **Vert** : une connexion avec l'état Healthy
- **Aucune couleur** : une ressource avec l'état Healthy, ou une ressource ou une connexion avec l'état Unknown. Pour distinguer une ressource saine d'une ressource inconnue, survolez-la ou recherchez-la dans la liste **Related resources** du volet de détails.

Au sein de chaque groupe, les ressources dont l'état est le plus critique apparaissent en premier.

**Remarque** : Les segments de chemin réseau ne sont pas colorés selon leur état. Un segment où tous {{< tooltip text="probes" tooltip="Paquets qu'un test Network Path envoie à la destination pour mesurer la latence et la perte." >}} ont échoué affiche **FAILED** sur une ligne pointillée.

#### Signaux réseau {#network-signals}

Les signaux suivants apparaissent sur la carte. Certains signaux déterminent l'état, les autres fournissent uniquement du contexte :

| Signal | Source | Ce qu'il mesure | Effet sur l'état |
|---|---|---|---|
| Taux d'échec d'établissement | CNM | Le pourcentage de connexions TCP qui n'ont pas pu être ouvertes, comme les connexions refusées ou ayant expiré. | Peut attribuer l'état Critical ou Degraded |
| Taux de réinitialisation | CNM | Le pourcentage de connexions TCP qui ont été réinitialisées. | Peut attribuer l'état Critical |
| Taux de retransmission | CNM | Le pourcentage de paquets TCP qui ont été retransmis. | Peut attribuer l'état Degraded |
| Envoyé | CNM | Le débit moyen envoyé par le client. | Aucun |
| Taux d'exécutions sans réponse | Network Path | Le pourcentage d'exécutions de test n'ayant reçu aucune réponse. | Peut attribuer l'état Critical |
| Taux de perte de sondes | Network Path | Le pourcentage de sondes qui n'ont pas atteint la destination. | Peut attribuer l'état Degraded |
| Latence de bout en bout | Network Path | Le temps aller-retour moyen entre la source et la destination. | Aucun |

## Naviguer dans la carte L1 à L7 {#navigate-the-l1-to-l7-map}

### Ouvrir la carte {#open-the-map}

Pour ouvrir la carte, accédez à [**Network Monitoring > L1 to L7**][7].

{{< img src="network_performance_monitoring/l1_l7_map/landing-page.png" alt="La page L1 to L7 Map, avec un bouton bascule pour sélectionner Resource View ou Connection View et un champ de recherche." style="width:70%;" >}}

Sur la page L1 to L7 Map, sélectionnez une vue :

- **Resource View** : Commencez avec un service, un conteneur, un pod ou un host. Dans le champ de recherche, sélectionnez un type de ressource (**Service**, **Container**, **Pod** ou **Host**) et recherchez la ressource. Vous pouvez également sélectionner une ressource dans la liste **Popular across your network**.
- **Connection View** : Recherchez et sélectionnez une **Source** et une **Destination**.

#### Ouvrir la carte depuis un autre produit {#open-the-map-from-another-product}

Vous pouvez également ouvrir la carte depuis d'autres produits Datadog, avec une ressource ou une connexion sélectionnée. **Explore Relationships** ouvre la ressource dans Resource View, et **Explore connection** ouvre la connexion dans Connection View.

| Depuis | Où trouver le lien |
|---|---|
| Cloud Network Monitoring | Dans le tableau d'analyse CNM, ouvrez le menu d'action d'une ligne ou ouvrez le panneau latéral d'une connexion. Cliquez sur **Explore connection**. L'action n'apparaît que lorsque chaque côté de la ligne est un service, un conteneur, un pod ou un host unique, et que les deux côtés sont du même type. |
| APM | Dans l'onglet **Network** d'un span dans une trace, cliquez sur **Explore Relationships**. |
| Kubernetes Explorer | Dans l'onglet **Network** du panneau latéral d'un pod, cliquez sur **Explore Relationships**. |
| Containers | Dans l'onglet **Network** du panneau latéral d'un conteneur, cliquez sur **Explore Relationships**. |
| Infrastructure List | Dans l'onglet **Network** du panneau latéral d'un host, cliquez sur **Explore Relationships**. |

### Utiliser le volet de détails {#use-the-details-pane}

Le volet de détails, à droite de la carte, affiche des informations sur la ressource explorée, la ressource filtrée ou la connexion entre une source et une destination.

#### Volet de détails dans Resource View {#details-pane-in-resource-view}

Dans Resource View, le volet de détails affiche les éléments suivants pour la ressource explorée ou filtrée :

- Le statut de la ressource, tel que **HEALTHY** ou **CRITICAL**.
- **View details**, qui ouvre le panneau latéral de la ressource au-dessus de la carte pour afficher plus de données, telles que les logs et les traces.
- Un lien pour ouvrir la ressource dans son produit, tel que **View in APM** pour un service ou **View in Kubernetes** pour un pod. Utilisez le menu déroulant à côté du lien pour ouvrir la ressource dans un autre produit.
- Contexte de l'infrastructure, tel que l'environnement, la zone de disponibilité, le VPC, le centre de données et les groupes de sécurité.
- Les métriques de la ressource provenant de CNM, Network Path et d'autres produits, tels qu'APM et Infrastructure, avec des graphiques sur la période sélectionnée.
- **Related resources**, une liste consultable des ressources sur la carte, triée par statut.

{{< img src="network_performance_monitoring/l1_l7_map/details-pane-resource-view-context.png" alt="Le volet de détails à côté de la carte dans Resource View, avec le statut du service, les boutons View details et View in APM, les tags et un graphique." >}}

#### Volet de détails dans Connection View {#details-pane-in-connection-view}

Dans Connection View, le volet de détails affiche les éléments suivants pour la connexion entre la source et la destination :

- Le statut de la source et de la destination, tel que **HEALTHY** ou **CRITICAL**.
- **View connection in CNM**, qui ouvre la connexion dans CNM. Lorsque la destination est un endpoint, le bouton est **View network path**. Utilisez la liste déroulante à côté du bouton pour ouvrir la connexion dans un autre produit.
- Les métriques de la connexion provenant de CNM et de Network Path, avec des graphiques sur la période sélectionnée. Les graphiques utilisent les données propres à chaque produit, leurs valeurs peuvent donc différer des valeurs figurant dans les résumés au survol de la carte.
- **Related resources**, une liste consultable des ressources des deux côtés de la connexion, triées par statut.

{{< img src="network_performance_monitoring/l1_l7_map/details-pane-connection-view-context.png" alt="Le volet de détails à côté de la carte dans Connection View, avec les statuts de la source et de la destination et un bouton View connection in CNM." >}}

### Modifier ce que la carte affiche {#change-what-the-map-shows}

Une fois la carte chargée, vous pouvez modifier ce qu'elle affiche :

- Pour ajouter une destination, cliquez sur **Add destination** à côté du champ de recherche en haut de la carte. La carte bascule vers Connection View.
- Pour supprimer la source ou la destination, cliquez sur le **X** sur sa carte dans le volet de détails. Lorsque vous supprimez la destination, la carte revient à Resource View pour la source. Lorsque vous supprimez la source, la destination devient la ressource explorée. Si la destination est un endpoint, vous ne pouvez pas supprimer la source.
- Pour explorer une autre ressource ou connexion, survolez-la et cliquez sur **Explore** ou **Explore connection**.
- Pour voir les ressources d'un groupe réduit, cliquez sur **+N more** en bas du groupe. Le volet de détails répertorie les ressources du groupe et la carte ne change pas.

#### Filtrer par groupe {#filter-by-group}

Utilisez le panneau **Groups**, dans le coin inférieur gauche de la carte, pour limiter l'affichage aux ressources de groupes d'infrastructure spécifiques. Par exemple, affichez uniquement les ressources dans un environnement ou une zone de disponibilité. Le panneau comporte les facettes suivantes :

- **Environment**
- **Availability zone (AZ)**
- **Virtual private clouds (VPC)**
- **Data centers**
- **Security groups**

Pour filtrer la carte :

1. Développez le panneau **Groups**.
1. Trouvez une valeur dans une facette ou utilisez **Search groups**.
1. Incluez ou excluez la valeur, ou sélectionnez **only** pour afficher cette valeur seule. La carte, le volet de détails et les nombres de groupes se mettent à jour en conséquence.

Les filtres de groupe restent appliqués lorsque vous explorez une ressource ou une connexion différente et ils limitent les suggestions dans le champ de recherche. Un nombre associé à une facette affiché sous la forme **≥ N** est approximatif et **—** signifie que ce nombre est indisponible. Survolez un nombre pour obtenir des détails.

### Survoler les ressources et les connexions {#hover-over-resources-and-connections}

Survolez n'importe quel élément sur la carte pour voir son résumé. Les actions disponibles à partir du résumé dépendent du type d'élément.

#### Résumés des ressources {#resource-summaries}

Le résumé d'une ressource affiche son type, son état et les métriques disponibles. Le résumé indique un statut Healthy par **OK** et un statut Degraded par **WARNING**.

{{< img src="network_performance_monitoring/l1_l7_map/resource-summary-hover.png" alt="Résumé au survol d'un conteneur avec un statut WARNING, ses taux d'échec de configuration, de réinitialisation et de retransmission, ainsi que les boutons Filter et Explore." style="width:50%;" >}}

À partir du résumé, vous pouvez :

- Cliquez sur **Filter** pour restreindre l'affichage de la carte. La ressource explorée reste au centre de la carte.
    - Pour une ressource dans la pile de composition, la carte se restreint à cette ressource, appelée _ressource filtrée_, et à ses ressources associées, telles que le pod et le host sur lesquels elle s'exécute. Le volet de détails affiche la ressource filtrée.
    - Pour une ressource en amont ou en aval, la carte se restreint à sa connexion avec la ressource explorée. Le volet de détails affiche cette connexion.
    - Pour effacer le filtre, cliquez sur le **X** à côté de **Filtered to** en haut de la carte.
- Cliquez sur **Explore** pour faire de cette ressource la ressource explorée. La carte se redessine autour d'elle.
- Pour une ressource en amont, cliquez sur **Add as source**. Pour une ressource en aval, cliquez sur **Add as destination**. La carte bascule vers Connection View pour la connexion entre cette ressource et la ressource explorée.

**Remarque** : Les endpoints ne disposent pas de l'action **Explore**. Pour étudier une connexion vers un endpoint, cliquez sur **Add as destination**.

#### Résumés des connexions réseau {#network-connection-summaries}

Le résumé d'une connexion réseau affiche ses métriques **Failed setup rate**, **Reset rate**, **Retransmit rate** et son débit **Sent** issus de CNM. Dans Resource View, si Network Path teste également la connexion, le résumé ajoute les métriques **End-to-end latency**, **Probe loss rate** et **Unanswered run rate**.

{{< img src="network_performance_monitoring/l1_l7_map/connection-summary-hover.png" alt="Résumé au survol d'une connexion dans Resource View, avec les signaux CNM et Network Path et les boutons pour l'explorer ou l'ouvrir." >}}

À partir du résumé, cliquez sur **Explore connection** pour ouvrir la connexion dans Connection View, ou cliquez sur **View in CNM**. Lorsque Network Path teste la connexion, vous pouvez également cliquer sur **View in Network Path**.

#### Résumés des segments de chemin réseau {#network-path-segment-summaries}

Le résumé d'un segment de chemin réseau affiche les signaux de l'ensemble du chemin : **End-to-end latency**, **Probe loss rate** et **Unanswered run rate**. Chaque segment du chemin affiche les mêmes valeurs. Pour comparer les segments, utilisez l'étiquette de latence sur la ligne de chaque segment. Un segment où toutes les sondes ont échoué affiche **FAILED** sur une ligne en pointillés.

{{< img src="network_performance_monitoring/l1_l7_map/path-segment-summary-hover.png" alt="Résumé au survol d'un segment de chemin réseau, avec le taux de perte de sonde, le taux d'exécution sans réponse, la latence de bout en bout et un bouton View in Network Path." >}}

Depuis le résumé, cliquez sur **View in Network Path** pour ouvrir l'explorateur Network Path, filtré sur les hosts aux extrémités du chemin. Lorsque la source et la destination sont des services, des conteneurs ou des pods, vous pouvez également cliquer sur **Explore connection** pour ouvrir Connection View pour les hosts aux extrémités du chemin.

#### Résumés des sauts de chemin réseau {#network-path-hop-summaries}

Le résumé d'un saut affiche son adresse IP, le nom de l'AS, le numéro de l'AS, la ville, le pays et la métrique **Hop RTT Latency** (le temps aller-retour vers ce saut).

{{< img src="network_performance_monitoring/l1_l7_map/path-hop-summary-hover-wide.png" alt="Résumé au survol d'un saut de chemin réseau, avec son adresse IP, le nom et le numéro de l'AS, l'emplacement, la latence du saut et le nombre de traversées." style="width:70%;" >}}

Pour un saut qui est un appareil réseau surveillé par NDM, le résumé renvoie également aux détails de l'appareil. Cliquez sur le saut pour ouvrir le panneau latéral de l'appareil.

### Cliquer sur les éléments de la carte {#click-items-on-the-map}

Lorsque vous cliquez sur une ressource, son panneau latéral s'ouvre au-dessus de la carte. Par exemple, cliquer sur un host ouvre le panneau latéral du host. Lorsque vous cliquez sur un saut qui est un appareil réseau, le panneau latéral de l'appareil provenant de NDM s'ouvre.

{{< img src="network_performance_monitoring/l1_l7_map/resource-side-panel.png" alt="Le panneau latéral APM d'un service, ouvert au-dessus de L1 to L7 Map après avoir cliqué sur le service sur la carte." >}}

Lorsque vous cliquez sur un élément **+N more**, le volet des détails affiche une liste consultable des ressources, connexions ou chemins réseau que l'élément représente.

Cliquer sur une seule ligne de connexion, un segment de chemin réseau ou un groupe AS ne modifie pas la carte ni le volet des détails. Pour voir les sauts dans un groupe AS, survolez le groupe et cliquez sur **Expand**.

## Étudier un problème avec L1 to L7 Map {#investigate-an-issue-with-the-l1-to-l7-map}

### Trouver la cause d'une ressource dégradée {#find-the-cause-of-a-degraded-resource}

Utilisez ce workflow lorsqu'une ressource, telle qu'un service, est lente ou défaillante. Il vous aide à déterminer si la cause se trouve dans les dépendances, l'infrastructure ou les connexions de la ressource.

1. Dans Resource View, sélectionnez la ressource dégradée, telle qu'un service avec une latence élevée dans APM.
1. Définissez la période de manière à inclure le début du problème.
1. Examinez les ressources en amont et en aval ainsi que la pile de composition. Survolez toute ressource ou connexion rouge (Critical) ou orange (Degraded) pour voir ses signaux.

    **Remarque** : La ressource à partir de laquelle vous avez commencé peut ne pas être rouge, car l'état de la carte est basé uniquement sur les signaux réseau.
1. Pour vérifier si le problème provient de l'infrastructure sur laquelle la ressource s'exécute, survolez un conteneur, un pod ou un host dégradé, puis cliquez sur **Explore**. La carte se redessine autour de cet élément et indique quels autres services s'y exécutent et avec quelles ressources il communique.
1. Pour vérifier si le problème se situe au niveau d'une connexion, survolez une connexion dégradée et cliquez sur **Explore connection**. La carte bascule vers Connection View. Pour continuer, suivez le workflow [Trouver où une connexion se dégrade](#find-where-a-connection-degrades).
1. Lorsque vous trouvez une cause probable, continuez à partir du volet des détails. Cliquez sur **View details** pour ouvrir le panneau latéral de la ressource. Pour ouvrir la ressource dans son produit, cliquez sur le lien du produit, tel que **View in APM**.

### Trouver où une connexion se dégrade {#find-where-a-connection-degrades}

Utilisez ce workflow lorsque deux ressources ne peuvent pas communiquer ou communiquent lentement. Cela vous aide à vérifier les signaux réseau de la connexion et la latence de chaque segment le long du chemin.

1. Ouvrez Connection View pour les deux ressources. Sélectionnez-les sur la page L1 to L7 Map, cliquez sur **Add destination** alors que la source est la ressource explorée, ou cliquez sur **Explore connection** sur la connexion entre elles.
1. Définissez la période de manière à inclure le début du problème.
1. Survolez les connexions réseau entre les deux piles pour vérifier leurs taux d'échec de configuration, de réinitialisation et de retransmission.
1. Vérifiez le chemin réseau entre les deux piles. L'étiquette sur la ligne de chaque segment indique la latence de ce segment, et **FAILED** signale un segment où toutes les sondes ont échoué. Pour voir les sauts dans un groupe AS, survolez le groupe et cliquez sur **Expand**. Survolez un saut pour voir sa latence.
1. Si un saut est un appareil réseau surveillé par NDM, cliquez sur le saut pour ouvrir le panneau latéral de l'appareil.
1. Pour examiner le trafic sous-jacent dans CNM, cliquez sur **View connection in CNM** dans le volet des détails.
1. Pour examiner les tests Network Path, survolez un segment de chemin réseau et cliquez sur **View in Network Path**. L'explorateur Network Path s'ouvre, filtré sur les hosts aux extrémités du chemin.

## Dépannage {#troubleshooting}

### La carte n'est pas disponible {#the-map-is-not-available}

Si la carte L1 à L7 n'apparaît pas sous **Network Monitoring**, vérifiez que votre organisation a accès à la Preview. Si votre organisation n'utilise pas CNM, la page indique que la carte n'est pas disponible, avec un lien pour configurer CNM. La carte L1 à L7 n'est pas disponible sur les sites Datadog for Government. Si vous ne pouvez pas accéder à la carte, contactez le [support Datadog][12].

### La carte affiche une vue partielle ou est vide {#the-map-shows-a-partial-view-or-is-empty}

Lorsque CNM ne dispose d'aucune donnée de trafic pour la ressource ou la connexion sélectionnée pendant la période choisie, la carte affiche seulement une partie des données, ou aucune ressource connectée. Sans données CNM, la carte ne peut pas afficher la pile de composition ou le trafic entre les ressources. Les données Network Path s'affichent lorsqu'elles sont disponibles.

Les données manquantes peuvent signifier que CNM n'est pas configuré pour la ressource, ou que la ressource n'avait aucun trafic. La carte ne fait pas la distinction entre ces cas.

1. Si CNM n'est pas configuré pour les charges de travail, [configurez Cloud Network Monitoring][8].
1. Si CNM est configuré, ouvrez la ressource ou la connexion dans [CNM][14] et trouvez une période avec du trafic. Sélectionnez la même période sur la carte.
1. Si CNM affiche du trafic mais que la carte affiche une vue partielle, contactez le [support Datadog][12]. Incluez les noms des ressources et la période.

### Un service, un conteneur ou un pod est manquant {#a-service-container-or-pod-is-missing}

Vérifiez que la charge de travail apparaît dans le produit correspondant, tel que [APM][2], [Containers Explorer][18] ou [Kubernetes Explorer][16]. Si des services sont manquants, commencez l'investigation à partir du host, du pod ou du conteneur. Pour les produits qui ajoutent chaque couche, consultez la section [Prérequis](#prerequisites).

### Un host apparaît sous forme d'adresse IP {#a-host-appears-as-an-ip-address}

Le Datadog Agent n'est peut-être pas installé sur le host. [Installez l'Agent][9] sur le host pour voir sa pile de composition.

### Une connexion n'a pas de chemin saut par saut {#a-connection-has-no-hop-by-hop-path}

Si Network Path n'est pas configuré pour la source et la destination, [configurez Network Path][10] et créez des tests entre elles.

Vérifiez que Network Path a des résultats pour la source et la destination pendant la période sélectionnée. Ouvrez la source et la destination dans [Network Path][15] pour confirmer. Le trafic dans CNM ne garantit pas qu'un test Network Path ou un itinéraire complet existe pour la même source et la même destination. Lorsque la source et la destination sont des services, des conteneurs ou des pods, la carte n'affiche un chemin que lorsque la destination du test est un host sur lequel la destination s'exécute. Les chemins vers d'autres destinations, comme un équilibreur de charge devant la destination, n'apparaissent pas.

### Un saut apparaît sous la forme d'une adresse IP au lieu d'un appareil {#a-hop-appears-as-an-ip-address-instead-of-a-device}

Vérifiez si NDM surveille l'appareil. Si ce n'est pas le cas, le saut apparaît sous la forme d'une adresse IP, avec toute information disponible sur l'AS ou l'emplacement. Pour ouvrir le panneau latéral de l'appareil à partir du saut, [configurez NDM][11] pour cet appareil.

### Un état ou une métrique est différent dans un autre produit {#a-status-or-metric-is-different-in-another-product}

Comparez la même ressource ou connexion sur la même période, et vérifiez quel signal chaque produit affiche. L'état de la carte repose sur les signaux réseau et peut donc différer de l'état de santé de la ressource dans [APM][2] ou [Infrastructure List][17]. Pour plus d'informations, consultez la section [État de la carte et signaux réseau](#map-status-and-network-signals).

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/network_monitoring/cloud_network_monitoring/
[2]: /fr/tracing/
[3]: /fr/containers/
[4]: /fr/containers/kubernetes/
[5]: /fr/network_monitoring/network_path/
[6]: /fr/network_monitoring/devices/
[7]: https://app.datadoghq.com/network/l1-to-l7-map
[8]: /fr/network_monitoring/cloud_network_monitoring/setup/
[9]: /fr/agent/
[10]: /fr/network_monitoring/network_path/setup/
[11]: /fr/network_monitoring/devices/setup/
[12]: /fr/help/
[13]: /fr/network_monitoring/devices/topology/
[14]: https://app.datadoghq.com/network
[15]: https://app.datadoghq.com/network/path
[16]: /fr/containers/monitoring/kubernetes_explorer/
[17]: /fr/infrastructure/list/
[18]: /fr/containers/monitoring/containers_explorer/
[20]: /fr/network_monitoring/cloud_network_monitoring/network_map/