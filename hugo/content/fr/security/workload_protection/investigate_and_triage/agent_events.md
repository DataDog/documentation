---
aliases:
- /fr/security/threats/investigate_agent_events
- /fr/security/workload_protection/investigate_agent_events
description: Recherchez et analysez l'activité d'exécution que Datadog Agent envoie
  à Datadog en tant qu'événements d'Agent.
disable_toc: false
further_reading:
- link: /security/workload_protection/detect_and_monitor/detection_and_finding_rules/detection_rules
  tag: Documentation
  text: Explorez les règles de détection de Workload Protection
- link: /security/notifications/
  tag: Documentation
  text: En savoir plus sur les notifications de sécurité
- link: https://www.datadoghq.com/blog/check-ec2-workloads-imdsv2-readiness/
  tag: Blog
  text: Comment vérifier si vos charges de travail EC2 sont prêtes pour IMDSv2
title: Événements d'agent
---
Datadog Agent évalue l'activité système sur le host de l'Agent. Lorsqu'une activité correspond à une expression de règle d'agent, l'agent génère un événement et le transmet au backend Datadog.

Avec [Agent Events Explorer][13], vous pouvez examiner les événements d'agent séparément des signaux. Examinez ce qui s'est passé, où cela s'est produit et quelle règle d'agent correspondait en utilisant le panneau latéral de l'événement. Vous pouvez également explorer le graphe d'investigation, l'arborescence des événements, les sessions d'accès distant et la charge utile JSON brute, et consulter les instructions de triage et de réponse pour la règle correspondante.

## Examinez les événements d'agent {#investigate-agent-events}

Pour examiner un événement d'agent :

1. Accédez à [Agent Events Explorer][13]. Les événements d'agent sont interrogés et affichés à l'aide des contrôles d'explorateur standard dans l'[Explorateur d'événements][14] de Datadog.
2. Sélectionnez un événement d'agent. Le panneau latéral s'ouvre avec des onglets qui vous aident à examiner l'événement.

### Overview {#overview}

L'onglet {{< ui >}}Overview{{< /ui >}} résume l'événement et constitue souvent le meilleur point de départ pour votre enquête.

{{< img src="security/workload_protection/investigate_and_triage/agent_events/agent_event_overview_2.png" alt="Onglet Vue d'ensemble du panneau latéral des événements d'agent montrant les sections Quoi, Où, Règle d'agent et Graphe d'investigation" width="100%">}}

L'onglet Vue d'ensemble comprend les sections suivantes :

- {{< ui >}}What{{< /ui >}} : Une description en langage clair de l'activité détectée. Par exemple, *Un utilisateur a exécuté la commande clang sur le host i-0d85f97942d947ca9*.
- {{< ui >}}Where{{< /ui >}} : Le contexte de l'infrastructure où l'événement s'est produit, incluant le fournisseur cloud, le compte, la région, le host, le cluster Kubernetes, l'espace de noms, le pod, le conteneur et l'image.
- {{< ui >}}Agent rule{{< /ui >}} : La règle d'agent correspondant à l'événement, incluant le nom de la règle, le nom de l'événement, les politiques de déploiement, la version de la politique et l'expression de la règle.
- {{< ui >}}Investigation graph{{< /ui >}} : Un aperçu du graphe d'investigation en bas de l'onglet Vue d'ensemble.
- {{< ui >}}Event Tree{{< /ui >}} : La lignée d'exécution, l'infrastructure affectée et l'activité de processus, de fichier, réseau ou de noyau associée à l'événement.

#### Graphe d'investigation {#investigation-graph}

Le {{< ui >}}Investigation graph{{< /ui >}} est une visualisation interactive qui cartographie l'infrastructure et les processus impliqués dans l'événement. Il fournit une vue d'ensemble compacte de la chaîne d'attaque en mettant en évidence les entités et les processus les plus pertinents.

{{< img src="security/workload_protection/investigate_and_triage/agent_events/agent_event_investigation_graph.png" alt="Graphe d'investigation montrant le host, le pod Kubernetes, le conteneur, l'image et le chemin d'exécution du processus principal" width="100%">}}

Le graphe retrace l'événement depuis le host à travers l'infrastructure environnante — telle que le pod Kubernetes, le replica set, le conteneur et l'image de conteneur — et jusqu'au chemin d'exécution du processus. Les processus principaux impliqués dans l'événement sont affichés individuellement, tandis que les processus moins pertinents sont agrégés dans des nœuds groupés (par exemple, **+7 processus**) pour garder la vue concentrée sur l'activité suspecte.

Utilisez le graphe d'investigation pour comprendre comment l'activité détectée s'inscrit dans le contexte d'exécution plus large sans avoir à examiner chaque processus sur le host.

#### Event tree {#event-tree}

Le {{< ui >}}Event Tree{{< /ui >}} retrace l'exécution depuis le processus init du système via des processus intermédiaires jusqu'au processus, fichier, activité réseau ou noyau correspondant. Utilisez-le pour reconstruire le chemin d'exécution qui a conduit à l'événement et identifier l'infrastructure affectée.

{{< img src="security/workload_protection/investigate_and_triage/agent_events/agent_event_tree.png" alt="Arborescence des événements montrant le host, le pod, le conteneur, la lignée de processus et l'activité de fichier affectés pour un événement Agent" width="100%">}}

Chaque entrée de processus affiche :

- {{< ui >}}Path{{< /ui >}} : Le chemin de l'exécutable et les arguments de la ligne de commande.
- {{< ui >}}PID{{< /ui >}} : L'identifiant du processus.
- {{< ui >}}User{{< /ui >}} : Le contexte utilisateur sous lequel le processus a été exécuté.

Développez une entrée de processus pour afficher sa commande, ses informations d'identification et les métadonnées de l'exécutable. Développez une entrée d'infrastructure pour afficher les informations spécifiques à la ressource, telles que le statut, les balises, les détails de sécurité ou les actions associées.

Utilisez le bouton bascule {{< ui >}}Show infrastructure entries{{< /ui >}} pour afficher ou masquer le host, le pod et le conteneur affectés.

Utilisez des attributs tels que le chemin de l'exécutable, les arguments, le PID et l'utilisateur pour filtrer les événements Agent associés. Sélectionnez {{< ui >}}View in JSON{{< /ui >}} sur une entrée de processus ou d'activité pour ouvrir l'emplacement correspondant dans le JSON brut de l'événement.

### Remote access {#remote-access}

Lorsqu'un événement Agent se produit au sein d'une session d'accès distant, l'onglet {{< ui >}}Remote Access{{< /ui >}} affiche la session complète à laquelle appartient l'événement. Utilisez-le pour définir le périmètre de l'activité environnante au lieu d'examiner un événement de manière isolée. Une session d'accès distant est une session SSH ou une session Kubernetes `kubectl exec`, ou les deux.

{{< img src="security/workload_protection/investigate_and_triage/agent_events/agent_event_remote_access.png" alt="Onglet Remote Access affichant les détails d'une session Kubernetes, le host sur lequel elle a été exécutée, ainsi qu'une chronologie et un tableau des événements Agent dans la session" width="100%">}}

L'onglet prend en charge les types de session suivants :

- {{< ui >}}SSH{{< /ui >}} : Sessions SSH interactives. Les détails de la session incluent l'ID de session, l'IP du client, le port du client, la méthode d'authentification et la clé d'authentification.
- {{< ui >}}Kubernetes{{< /ui >}} : Sessions `kubectl exec`. Les détails de la session incluent le nom d'utilisateur, les groupes, l'ID de session et l'UID.

Pour chaque session, l'onglet affiche également le host sur lequel elle a été exécutée, une chronologie de ses événements Agent et un tableau de ces événements. La chronologie indique quand les événements associés se sont produits, ce qui vous permet de repérer les pics d'activité au cours de la session. Faites glisser pour sélectionner une plage sur la chronologie afin de restreindre le tableau à cette fenêtre. Sélectionnez un événement dans le tableau pour l'ouvrir dans son propre panneau latéral et poursuivre votre investigation sans quitter la vue de session. Pour continuer dans l'explorateur complet [Agent Events Explorer][13], sélectionnez {{< ui >}}Investigate all events in this session{{< /ui >}}. Cela ouvre l'explorateur filtré sur la session, afin que vous puissiez interroger et regrouper chaque événement qu'elle contient à l'aide des commandes standard de l'explorateur.

### JSON {#json}

L'onglet {{< ui >}}JSON{{< /ui >}} affiche la charge utile brute de l'événement avec l'ensemble complet des attributs d'événement collectés par l'Agent. Utilisez le format JSON lorsque vous avez besoin de la vue la plus détaillée des données d'événement, par exemple pour rédiger des requêtes avancées dans [Agent Events Explorer][13], ou pour partager la charge utile complète de l'événement lors d'une enquête. Pour inclure ou exclure n'importe quel champ par filtrage, vous pouvez cliquer dessus depuis le JSON.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[13]: https://app.datadoghq.com/security/agent-events
[14]: /fr/events/explorer/