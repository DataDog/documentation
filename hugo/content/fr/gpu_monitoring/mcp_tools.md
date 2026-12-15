---
description: Connectez des agents IA à vos données de GPU Monitoring à l'aide du Datadog
  MCP Server.
further_reading:
- link: /mcp_server
  tag: Documentation
  text: Datadog MCP Server
- link: /mcp_server/setup
  tag: Documentation
  text: Configurez le Datadog MCP Server
- link: /mcp_server/tools/#gpu-monitoring
  tag: Documentation
  text: Référence des outils de GPU Monitoring
- link: /gpu_monitoring/inference
  tag: Documentation
  text: Surveillez les charges de travail d'inférence avec GPU Monitoring
- link: /gpu_monitoring/setup
  tag: Documentation
  text: Configurez GPU Monitoring
title: Outils MCP de GPU Monitoring
---
{{< callout url="#" btn_hidden="true" >}}
Les outils MCP de GPU Monitoring sont en Early Access Preview. Contactez votre Customer Success Manager pour y accéder.
{{< /callout >}}

## Présentation {#overview}

Le [Datadog MCP Server][1] permet aux agents IA d'accéder à vos données de [GPU Monitoring][2] via le Model Context Protocol (MCP). L'ensemble d'outils `gpu-monitoring` permet aux agents de lister les déploiements d'inférence LLM auto-hébergés, de mesurer leurs performances de service, d'inspecter leur configuration, de profiler leurs passes avant, ainsi que de classer et de suivre les noyaux GPU. Utilisez ces outils dans des clients compatibles MCP tels que Claude Code, Codex CLI, Cursor ou Claude Desktop.

## Configuration {#setup}

Connectez un client compatible MCP au Datadog MCP Server avec l'ensemble d'outils `gpu-monitoring` activé.

<div class="alert alert-info">Pour obtenir des instructions de configuration complètes, y compris pour d'autres clients, consultez <a href="/mcp_server/setup/">Configurer le Datadog MCP Server</a>.</div>

### Prérequis {#prerequisites}

- Votre organisation a accès à la version Preview des outils MCP de GPU Monitoring.
- Votre organisation utilise [GPU Monitoring][3].
- Votre utilisateur Datadog peut accéder au serveur MCP et dispose des [autorisations][4] `timeseries_query` et `apm_read`.
- Un client compatible MCP (par exemple, Claude Code, Codex CLI, Cursor ou Claude Desktop).

### Endpoint {#endpoint}

L'endpoint du serveur MCP dépend de votre [site Datadog][5]. Utilisez le sélecteur {{< ui >}}Datadog Site{{< /ui >}} pour afficher l'endpoint de votre site.

L'ensemble d'outils `gpu-monitoring` n'est pas activé par défaut, vous devez donc le nommer dans le paramètre de requête `toolsets`. Ajoutez `?toolsets=core,gpu-monitoring` pour conserver les outils Datadog principaux et ajouter les outils de GPU Monitoring.

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Endpoint pour votre site sélectionné ({{< region-param key="dd_site_name" >}}) :
<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring</code></pre>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Ce produit n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Si le Datadog MCP Server est déjà configuré, ajoutez `gpu-monitoring` au paramètre `toolsets` dans l'URL du serveur existant au lieu d'ajouter un second serveur.

### Connectez-vous {#connect}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
**Claude Code** (ligne de commande) :

<pre><code>claude mcp add --transport http datadog "{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring"</code></pre>

Ensuite, démarrez Claude Code, exécutez `/mcp` et terminez la connexion Datadog dans votre navigateur.

**Codex CLI** (ligne de commande) :

<pre><code>codex mcp add datadog --url "{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring"
codex mcp login datadog</code></pre>

**Cursor, Claude Desktop et autres clients configurés en JSON** :

<pre><code>{
  "mcpServers": {
    "datadog": {
      "type": "http",
      "url": "{{< region-param key="mcp_server_endpoint" >}}?toolsets=core,gpu-monitoring"
    }
  }
}
</code></pre>

Redémarrez le client et connectez-vous à Datadog lorsque vous y êtes invité.
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Ce produit n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### Vérifier la connexion {#verify-the-connection}

1. Confirmez que les outils sont répertoriés :
   - Dans Claude Code, exécutez `/mcp`, sélectionnez le serveur `datadog` et affichez ses outils.
   - Dans d'autres clients, ouvrez la liste des outils du serveur MCP.

   Les outils de GPU Monitoring commencent par `gpu_monitoring_`. Vous pouvez également demander à l'agent : « Listez les outils Datadog dont les noms commencent par gpu_monitoring. »

2. Exécutez un appel de test. Demandez à l'agent :

   ```
   Use gpu_monitoring_list_inference_deployments to list my inference deployments from the last hour.
   ```

   Une liste de déploiements avec le débit, la latence et un verdict d'état signifie que la connexion fonctionne. Une liste vide est également un résultat positif. Cela signifie qu'aucun déploiement vLLM, SGLang ou Dynamo auto-hébergé n'a rapporté de données au cours de cette heure.

## Outils disponibles {#available-tools}

L'ensemble d'outils `gpu-monitoring` comprend les outils suivants. Pour les autorisations requises et des exemples d'invites, consultez la [section GPU Monitoring des outils du Datadog MCP Server][6].

`gpu_monitoring_list_inference_deployments`
: Répertorie les déploiements d'inférence LLM auto-hébergés (vLLM, SGLang et NVIDIA Dynamo) avec le débit, la latence, le taux d'erreur, l'utilisation du cache KV et un verdict d'état, du pire au meilleur. Les fournisseurs de modèles hébergés ne sont pas couverts.

`gpu_monitoring_get_inference_perf_summary`
: Mesure les performances de service d'une charge de travail d'inférence sur une fenêtre temporelle: requêtes, temps jusqu'au premier jeton et latence inter-jetons, débit, succès du cache de préfixe, mise en file d'attente et utilisation du cache KV. Utilise le périmètre de `gpu_monitoring_list_inference_deployments`.

`gpu_monitoring_get_inference_configuration`
: Indique comment les moteurs d'un déploiement d'inférence (vLLM, SGLang) sont configurés: modèle, parallélisme, cache KV, traitement par lots et planification, avec la source de chaque valeur.

`gpu_monitoring_get_inference_forward_pass_profile`
: Montre comment un moteur d'inférence utilise ses passes avant: la répartition entre décodage et pré-remplissage, comment le temps de passe augmente avec la taille du lot et les jetons planifiés, et si le décodage spéculatif est exécuté.

`gpu_monitoring_find_inference_forward_pass_traces`
: Trouve les passes avant individuelles d'un moteur d'inférence (vLLM, SGLang), filtrées par phase, taille de lot et jetons planifiés, du plus récent au plus ancien ou du plus lent au plus rapide.

`gpu_monitoring_rank_gpu_kernels`
: Classe les noyaux GPU exécutés par une charge de travail d'entraînement ou d'inférence selon leur durée totale, à partir des segments de noyau profilés au niveau des noyaux.

`gpu_monitoring_get_gpu_kernel_trend`
: Suit un noyau GPU d'une charge de travail d'entraînement ou d'inférence au fil du temps, via les traces profilées au niveau du noyau. Utilise un noyau provenant de `gpu_monitoring_rank_gpu_kernels`.
## Dépannage {#troubleshooting}

| Problème | Cause probable |
|-------|--------------|
| Aucun outil `gpu_monitoring_` n'est répertorié. | `gpu-monitoring` est manquant dans le paramètre `toolsets` de l'URL du serveur, ou la Preview n'est pas activée pour votre organisation. |
| Une erreur indique que l'organisation n'est pas intégrée à GPU Monitoring. | GPU Monitoring n'est pas configuré pour votre organisation. Voir [Configurer GPU Monitoring][3]. |
| Une erreur mentionne une autorisation manquante. | Votre utilisateur Datadog ne dispose pas de cette autorisation. Demandez à votre administrateur Datadog de vous l'accorder. |
| Vous voyez des invites de connexion répétées. | Relancez la connexion : `/mcp` dans Claude Code ou `codex mcp login datadog` dans Codex CLI. |

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/mcp_server/
[2]: /fr/gpu_monitoring/
[3]: /fr/gpu_monitoring/setup/
[4]: /fr/account_management/rbac/permissions/
[5]: /fr/getting_started/site/
[6]: /fr/mcp_server/tools/#gpu-monitoring