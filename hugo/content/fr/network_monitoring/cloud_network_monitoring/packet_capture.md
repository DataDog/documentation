---
description: Exécutez des captures de paquets limitées aux en-têtes sur les hosts
  d'une connexion Cloud Network Monitoring, puis examinez un résumé Bits ou téléchargez
  le fichier `.pcapng` brut.
further_reading:
- link: /network_monitoring/cloud_network_monitoring/network_analytics/
  tag: Documentation
  text: Network Analytics
- link: /network_monitoring/cloud_network_monitoring/setup/
  tag: Documentation
  text: Configuration de Cloud Network Monitoring
- link: https://www.datadoghq.com/blog/on-demand-packet-capture/
  tag: Blog
  text: Étudier les problèmes réseau avec la capture de paquets à la demande
title: On-Demand Packet Capture
---
{{< callout url="#" btn_hidden="true" header="Rejoignez la Preview !">}}
On-Demand Packet Capture est en Preview. Contactez votre responsable de compte pour y accéder.
{{< /callout >}}

## Présentation {#overview}

Cloud Network Monitoring (CNM) indique lorsqu'une connexion est dégradée via des métriques telles que le débit, la latence, les retransmissions TCP et les réinitialisations. Pour découvrir pourquoi une connexion s'est dégradée au niveau des paquets, vous pouvez exécuter une capture de paquets (PCAP) à la demande sur les hosts de cette connexion directement dans Datadog. Une fois la capture terminée, Datadog fournit un [résumé Bits](#bits-summary) de ce qu'il a observé. Vous pouvez également télécharger une archive du fichier `.pcapng` brut pour vérifier le résumé ou poursuivre votre enquête dans des outils tels que Wireshark.

### Limitations {#limitations}

La capture de paquets présente les limitations suivantes :

- Chaque capture dure 30 secondes. Vous ne pouvez pas configurer la durée ni filtrer les paquets avec des expressions Berkeley Packet Filter (BPF).
- Chaque demande de capture peut inclure jusqu'à 25 hosts de la connexion sélectionnée.
- Chaque host est limité à 100 Mo de données capturées. Si un host atteint cette limite, les données de capture sont tronquées.
- Seuls les hosts Linux sont pris en charge.

## Démarrer une capture de paquets {#start-a-packet-capture}

Pour démarrer une capture de paquets sur une connexion :

1. Accédez à [Network Analytics][1].
1. Filtrez, regroupez et triez les connexions agrégées pour trouver la connexion que vous souhaitez examiner.

    Par exemple, regroupez par `client_service` et `server_service` et triez par latence ou temps d'aller-retour (RTT) pour voir les connexions de service à service présentant la latence la plus élevée.
1. Ouvrez le panneau de configuration de la capture de paquets en utilisant l'une de ces options :
    - Cliquez sur le menu kebab sur la ligne de connexion agrégée et sélectionnez {{< ui >}}Packet Capture{{< /ui >}}.
    - Cliquez sur la connexion agrégée pour ouvrir son panneau latéral, puis cliquez sur {{< ui >}}Configure Packet Capture{{< /ui >}}.
1. Examinez les hosts sélectionnés. Jusqu'à 25 hosts sont listés et sélectionnés par défaut. Consultez la section [Sélection de hosts](#host-selection) pour savoir comment Datadog les choisit.
    - Triez par nom de host, rôle, réinitialisations, échecs ou retransmissions.
    - Décochez la case de tout host que vous ne souhaitez pas inclure.
1. Cliquez sur {{< ui >}}Start Packet Capture{{< /ui >}}.

Datadog envoie une commande à distance aux Agents sur les hosts sélectionnés, et les Agents exécutent la capture. Une capture de paquets prend généralement 1 à 2 minutes, incluant les 30 secondes de capture et le temps de traitement, mais peut prendre jusqu'à 10 minutes avant d'expirer. La capture s'exécute en arrière-plan, vous pouvez donc fermer le panneau. Pour consulter les résultats, reportez-vous à la section [Voir les résultats de la capture de paquets](#view-packet-capture-results).

### Sélection de hosts {#host-selection}

Une connexion réseau dans CNM est une agrégation basée sur les tags selon lesquels vous effectuez le regroupement ; une seule connexion peut donc représenter des centaines ou des milliers de hosts. Pour concentrer la capture sur les hosts les plus susceptibles de présenter le problème, Datadog échantillonne jusqu'à 25 hosts de la connexion réseau en fonction de :

- Nombre de réinitialisations le plus élevé
- Taux d'échec le plus élevé
- Nombre de retransmissions le plus élevé
- Un échantillon aléatoire des hosts restants

Datadog sélectionne les hosts pour chaque critère séparément. Par exemple, Datadog pourrait sélectionner les 25 hosts suivants :
- 6 hosts avec le plus grand nombre de réinitialisations
- 6 hosts avec les taux d'échec les plus élevés
- 6 hosts avec le plus grand nombre de retransmissions
- 7 hosts sélectionnés au hasard

Datadog ne classe pas les hosts selon un score combiné basé sur les trois critères et n'affiche pas de hosts en double dans la liste.

Les hosts sont étiquetés selon leur rôle dans la connexion : client, serveur ou les deux, en fonction des tags utilisés pour définir la connexion.

## Voir les résultats de la capture de paquets {#view-packet-capture-results}

Pour voir les résultats de la capture de paquets :

1. Accédez à [Network Analytics][1].
1. Cliquez sur l'onglet {{< ui >}}Packet Capture{{< /ui >}} pour voir une liste des demandes de capture de paquets.
1. Cliquez sur une demande pour ouvrir le panneau latéral et obtenir les détails de la capture.
1. (Facultatif) Pour télécharger les données brutes des paquets (en-têtes uniquement), cliquez sur {{< ui >}}Download .pcap{{< /ui >}} dans le panneau latéral de capture. Le téléchargement est un fichier `.gz` qui contient un seul fichier `.pcapng` avec les résultats de tous les hosts de la demande de capture de paquets.

### Statut de la demande de capture de paquets {#packet-capture-request-status}

Les demandes de capture de paquets ont l'un des états suivants :

| Status     | Description                                                                                     |
|------------|-------------------------------------------------------------------------------------------------|
| Queued     | La demande de capture est en attente d'exécution.                                                          |
| Running    | Les Agents capturent des paquets.                                                               |
| Processing | La capture est terminée et les résultats sont en cours de traitement.                                    |
| Complete   | La capture s'est terminée avec succès sur tous les hosts sélectionnés.                                       |
| Partial    | Un ou plusieurs hosts sélectionnés n'ont pas réussi à capturer les paquets.                                           |
| Failed     | Aucun des hosts sélectionnés n'a réussi à capturer des paquets.                                                   |
| Canceled   | Un utilisateur a arrêté manuellement la demande de capture de paquets.                                             |
| Expired    | La période de conservation des résultats est dépassée. Consultez la section [Conservation des données](#data-retention). |

Une capture peut échouer pour plusieurs raisons, notamment :

- Le host s'est arrêté après avoir été observé par CNM.
- Les autorisations sur le host ne permettent pas la capture de paquets.

### Détails des résultats de la capture de paquets {#packet-capture-result-details}

Les résultats de chaque capture incluent :

- **Métadonnées** : les tags client et serveur de la connexion, le nombre de hosts, l'heure de fin et d'autres détails de capture.
- **Résumé Bits** : une analyse en langage clair de la capture. Consultez la section [Résumé Bits](#bits-summary).
- **Répartition par host** : les détails de chaque host inclus dans la capture.
- **`.pcapng` file** : un fichier `.zip` contenant le fichier `.pcapng` de tous les hosts de la capture. Utilisez les fichiers pour analyser les paquets bruts dans un outil tiers tel que Wireshark, ou partagez-les avec d'autres utilisateurs.

#### Résumé Bits {#bits-summary}

Le résumé Bits décrit les résultats de la capture et indique quels constats sont directement observés et lesquels sont déduits. Chaque constat inclut le host auquel il s'applique et les éléments qui l'étayent.

Sur la base des données d'en-tête des paquets, le résumé peut identifier :

- Tentatives de connexion sans réponse ou refusées
- Tentatives de connexion répétées (nouvelles tentatives SYN)
- Connexions fermées avec FIN ou réinitialisées avec RST, ainsi que le côté ayant envoyé le paquet
- Durée de l'établissement de la connexion vue depuis le client
- Différences de TTL suggérant un routage asymétrique
- Instabilité des connexions (nombreuses connexions de courte durée)

## Security et traitement des données {#security-and-data-handling}

### Données capturées {#captured-data}

La capture de paquets enregistre uniquement les métadonnées d'en-tête des paquets, telles que les adresses IP, les ports, les indicateurs TCP, les numéros de séquence et d'accusé de réception, la taille de la fenêtre et la durée de vie (TTL). L'Agent utilise une longueur de capture dynamique pour ne lire chaque paquet que jusqu'à la fin de ses en-têtes. Les données de charge utile ne sont pas capturées et ne sont incluses ni dans le fichier `.pcapng` ni dans le résumé.

### Accès et audit {#access-and-auditing}

- À des fins d'audit, chaque demande de capture de paquets enregistre l'utilisateur qui l'a initiée.
- Les captures de paquets sont visibles par tous les membres de l'organisation.
- Les utilisateurs ont besoin de l'autorisation `network_connections_read` pour accéder aux pages CNM, y compris l'onglet {{< ui >}}Packet Capture{{< /ui >}} et le panneau latéral de configuration de capture de paquets.

### Rétention des données {#data-retention}

Datadog conserve les données de capture de paquets pendant les périodes suivantes :

| Données                                 | Conservation |
|--------------------------------------|-----------|
| `.pcapng` fichier                        | 15 jours   |
| Résumé des bits et métadonnées de capture    | 90 jours   |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/network