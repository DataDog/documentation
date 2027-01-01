---
further_reading:
- link: https://www.datadoghq.com/blog/datadog-security-graph/
  tag: Blog
  text: Visualisez les relations de sécurité du cloud avec Datadog Security Graph
- link: https://www.datadoghq.com/blog/security-graph-attack-paths
  tag: Blog
  text: Tracez les routes d'exposition entre les ressources avec Datadog Cloud Security
title: Étudier les chemins d'attaque avec Security Graph
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Security Graph n'est pas disponible sur le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

L'un des défis les plus persistants de la sécurité cloud est de comprendre les ressources et les relations associées aux résultats de détection des chemins d'attaque. Avec Security Graph, qui prend en charge AWS et Azure, vous pouvez utiliser le **Context Graph** dans le panneau latéral d'un résultat de détection pour comprendre comment l'exposition, les vulnérabilités et les autorisations contribuent au risque détecté.

Le graphe montre le contexte du résultat de détection sélectionné. Les ressources et les relations affichées dépendent de la règle de détection et des données cloud disponibles.

{{< img src="security/csm/security_graph.png" alt="Graphe montrant les relations entre les instances AWS EC2, les rôles IAM et les compartiments S3" width="100%">}}

## Ouvrir le Context Graph d'un chemin d'attaque {#open-an-attack-paths-context-graph}

1. Dans Datadog, accédez à **Security** > [**Inbox**][1].
1. Dans la liste **Finding Type**, à côté de **attack_path**, cliquez sur **Only** pour filtrer les résultats de détection de Security Inbox.
1. Cliquez sur un résultat de détection pour l'afficher dans un panneau latéral. Si les résultats de Security Inbox sont regroupés, ouvrez un groupe, puis cliquez sur un résultat de détection du groupe pour l'afficher.
1. Faites défiler jusqu'à **Context Graph** pour inspecter les ressources et les relations associées au résultat de détection.
1. Cliquez sur une ressource dans le graphe pour afficher ses détails.

## Étudier le risque détecté {#investigate-the-detected-risk}

Suivez les relations affichées dans le graphe pour comprendre le résultat de détection. Par exemple, un chemin d'attaque AWS peut identifier une instance EC2 accessible publiquement, présentant des vulnérabilités de gravité élevée ou critique et pouvant lire des données sensibles dans un compartiment S3. Le graphe associé fournit des informations contextuelles sur l'exposition et les relations d'accès liées à ce résultat de détection.

Examinez la description du résultat de détection et les recommandations de remédiation en parallèle du graphe pour déterminer quelle configuration de ressource, quelle autorisation ou quelle vulnérabilité traiter.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/issues